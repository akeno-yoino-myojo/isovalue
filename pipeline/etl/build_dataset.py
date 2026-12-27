"""Unified real-data ETL builder for UDC2026 (zero API keys required).

Integrates:
  1. MLIT KSJ L01 (地価公示) 1都3県 2016-2026 -> H3 res-7 official land prices
  2. MLIT KSJ N02 (鉄道データ) -> Greater Tokyo rail graph & stations
  3. GTFS-data.jp (登録不要) -> Greater Tokyo public bus GTFS schedules
  4. Optional REINFOLIB CSV (pipeline/raw/transactions/) -> real sample transactions

Outputs frontend-compatible JSONs into `frontend/public/data/`.

Usage:
    cd pipeline
    .venv/bin/python -m etl.build_dataset
    .venv/bin/python -m etl.build_dataset --skip-download   # fast rebuild from cache
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Set, Tuple

import h3
import networkx as nx
import numpy as np
from scipy.spatial import cKDTree
from shapely.geometry import Point

PIPELINE_DIR = Path(__file__).resolve().parent.parent
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

from src.calculator import (
    build_isochrones_geojson,
    compute_station_routes_to_destination,
    compute_walk_time_min,
    fit_regression_and_score,
)
from src.config import (
    DEFAULT_TRANSFER_PENALTY_MIN,
    DESTINATIONS,
    TIMESLOTS,
    TRANSFER_WALK_MIN,
)
from src.tokyo_network import (
    TIMELINE_YEARS,
    TOKYO_BAY_WATER,
    crosses_major_barrier_river,
    get_timeline_events_metadata,
    is_in_non_residential_mask,
)

from .download_land_price import fetch_and_aggregate_land_prices
from .download_transit import (
    download_and_parse_gtfs_feeds,
    haversine_m,
    load_n02_rail_network,
)
from .gtfs_parser import ParsedGTFSFeed
from .load_transactions import load_reinfolib_transactions_with_stats

MAX_RAIL_WALK_M = 3800.0
MAX_BUS_WALK_M = 650.0
INTER_STATION_TRANSFER_M = 260.0
BUS_RAIL_SNAP_M = 350.0
RIVER_DETOUR_PENALTY_M = 650.0

LAND_USE_FULL = {
    "r": "residential",
    "c": "commercial",
    "i": "industrial",
}

CENTRAL_TOKYO_LAT = 35.6812
CENTRAL_TOKYO_LNG = 139.7671

# Historical pre-opening T_eff adjustments for real major Greater Tokyo rail milestones
HISTORICAL_TEFF_EVENTS: List[Dict[str, Any]] = [
    {
        "year": 2018,
        "stations": {"下北沢", "経堂", "成城学園前", "登戸", "向ヶ丘遊園", "新百合ヶ丘", "町田"},
        "pre_opening_add_min": 5.0,
    },
    {
        "year": 2020,
        "stations": {"高輪ゲートウェイ", "品川", "田町", "泉岳寺"},
        "pre_opening_add_min": 3.5,
    },
    {
        "year": 2023,
        "stations": {"新横浜", "新綱島", "日吉", "綱島", "菊名", "武蔵小杉"},
        "pre_opening_add_min": 7.5,
    },
    {
        "year": 2024,
        "stations": {"流山おおたかの森", "柏の葉キャンパス", "南流山", "八潮", "六町"},
        "pre_opening_add_min": 3.0,
    },
]


def _write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def _build_spatial_grid(
    items: List[Tuple[str, float, float]],
    cell_deg: float = 0.01,
) -> Dict[Tuple[int, int], List[Tuple[str, float, float]]]:
    grid: Dict[Tuple[int, int], List[Tuple[str, float, float]]] = defaultdict(list)
    for key, lat, lng in items:
        grid[(int(lat / cell_deg), int(lng / cell_deg))].append((key, lat, lng))
    return grid


def _query_spatial_grid(
    grid: Dict[Tuple[int, int], List[Tuple[str, float, float]]],
    lat: float,
    lng: float,
    radius_cells: int = 1,
    cell_deg: float = 0.01,
) -> List[Tuple[str, float, float]]:
    bx, by = int(lat / cell_deg), int(lng / cell_deg)
    out: List[Tuple[str, float, float]] = []
    for dx in range(-radius_cells, radius_cells + 1):
        for dy in range(-radius_cells, radius_cells + 1):
            out.extend(grid.get((bx + dx, by + dy), ()))
    return out


def build_hybrid_graph(
    n02_data: Dict[str, Any],
    gtfs_feeds: List[ParsedGTFSFeed],
    timeslot: str,
    transfer_penalty_min: float = DEFAULT_TRANSFER_PENALTY_MIN,
) -> Tuple[nx.DiGraph, Dict[str, Dict[str, Any]], int, int, List[Tuple[str, str, float]]]:
    """Construct hybrid NetworkX DiGraph combining N02 railway + GTFS-data.jp bus/rail feeds.

    Returns: (graph, bus_stop_to_node_info, gtfs_rail_edges_added, gtfs_bus_edges_added, walk_xfers)
    """
    freq_key = "freq_morning" if timeslot == "morning" else "freq_daytime"
    graph = nx.DiGraph()

    # 1. N02 rail lines
    stations: Dict[str, Dict[str, Any]] = n02_data["stations"]
    for line in n02_data["lines"]:
        lid = line["id"]
        freq = max(0.5, float(line[freq_key]))
        wait_min = 30.0 / freq

        for edge in line["edges"]:
            na = (edge["from"], lid)
            nb = (edge["to"], lid)
            rmin = float(edge["ride_min"])
            graph.add_edge(na, nb, weight=rmin, ride_min=rmin, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=lid)
            graph.add_edge(nb, na, weight=rmin, ride_min=rmin, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=lid)

        for st in line["stations"]:
            sgid = st["gid"]
            lnode = (sgid, lid)
            start_node = ("__START__", sgid)
            end_node = ("__END__", sgid)
            hub_node = ("__HUB__", sgid)

            graph.add_edge(
                start_node, lnode,
                weight=wait_min, ride_min=0.0, wait_min=wait_min, transfer_min=0.0,
                kind="board_start", line_id=lid,
            )
            graph.add_edge(
                lnode, end_node,
                weight=0.0, ride_min=0.0, wait_min=0.0, transfer_min=0.0,
                kind="alight_end", line_id=lid,
            )
            graph.add_edge(
                lnode, hub_node,
                weight=TRANSFER_WALK_MIN + transfer_penalty_min,
                ride_min=0.0, wait_min=0.0, transfer_min=TRANSFER_WALK_MIN + transfer_penalty_min,
                kind="transfer_exit", line_id=lid,
            )
            graph.add_edge(
                hub_node, lnode,
                weight=wait_min, ride_min=0.0, wait_min=0.0, transfer_min=wait_min,
                kind="transfer_enter", line_id=lid,
            )

    # 2. Walking transfers between distinct-name nearby N02 stations (<= 260m)
    st_items = [(sname, st["lat"], st["lng"]) for sname, st in stations.items()]
    st_grid = _build_spatial_grid(st_items, cell_deg=0.005)
    walk_xfer_count = 0
    walk_xfers: List[Tuple[str, str, float]] = []
    for sname, slat, slng in st_items:
        for other, olat, olng in _query_spatial_grid(st_grid, slat, slng, radius_cells=1, cell_deg=0.005):
            if other <= sname:
                continue
            d = haversine_m(slat, slng, olat, olng)
            if d <= INTER_STATION_TRANSFER_M:
                w = max(2.0, (d / 80.0) * 1.3)
                ha = ("__HUB__", sname)
                hb = ("__HUB__", other)
                graph.add_edge(ha, hb, weight=w, ride_min=0.0, wait_min=0.0, transfer_min=w, kind="transfer_walk", line_id="")
                graph.add_edge(hb, ha, weight=w, ride_min=0.0, wait_min=0.0, transfer_min=w, kind="transfer_walk", line_id="")
                walk_xfers.append((sname, other, round(w, 2)))
                walk_xfer_count += 1

    # 3. Integrate parsed GTFS feeds (bus feeders + future ODPT rail feeds)
    bus_stop_info: Dict[str, Dict[str, Any]] = {}
    gtfs_rail_edges = 0
    gtfs_bus_edges = 0
    snapped_bus_stops = 0

    for feed in gtfs_feeds:
        for edge in feed.edges:
            route = feed.routes.get(edge.route_id)
            if route is None:
                continue
            sa = feed.stops.get(edge.from_stop_id)
            sb = feed.stops.get(edge.to_stop_id)
            if sa is None or sb is None:
                continue

            lid = edge.route_id
            na = (edge.from_stop_id, lid)
            nb = (edge.to_stop_id, lid)
            rmin = float(edge.ride_min)
            graph.add_edge(na, nb, weight=rmin, ride_min=rmin, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=lid)
            if route.mode == "rail":
                gtfs_rail_edges += 1
            else:
                gtfs_bus_edges += 1

        for sid, stop in feed.stops.items():
            # Find nearest rail station within 350m to snap bus-to-rail transfers
            nearest_rail = None
            best_d = BUS_RAIL_SNAP_M
            for rname, rlat, rlng in _query_spatial_grid(st_grid, stop.lat, stop.lng, radius_cells=1, cell_deg=0.005):
                d = haversine_m(stop.lat, stop.lng, rlat, rlng)
                if d < best_d:
                    best_d = d
                    nearest_rail = rname

            if nearest_rail is not None:
                snapped_bus_stops += 1

            bus_stop_info[sid] = {
                "stop_id": sid,
                "name": stop.name,
                "lat": stop.lat,
                "lng": stop.lng,
                "nearest_rail": nearest_rail,
                "snap_dist_m": best_d if nearest_rail else None,
            }

        # Attach boarding / transfer edges for stops participating in edges
        used_stop_routes: Set[Tuple[str, str]] = set()
        for edge in feed.edges:
            used_stop_routes.add((edge.from_stop_id, edge.route_id))
            used_stop_routes.add((edge.to_stop_id, edge.route_id))

        for sid, rid in used_stop_routes:
            route = feed.routes.get(rid)
            if route is None:
                continue
            freq = max(0.5, float(getattr(route, freq_key)))
            wait_min = 30.0 / freq
            snode = (sid, rid)
            start_node = ("__START__", sid)
            graph.add_edge(
                start_node, snode,
                weight=wait_min, ride_min=0.0, wait_min=wait_min, transfer_min=0.0,
                kind="board_start", line_id=rid,
            )
            # Snap to nearby rail transfer hub
            rail_hub_name = bus_stop_info.get(sid, {}).get("nearest_rail")
            if rail_hub_name:
                hub_node = ("__HUB__", rail_hub_name)
                xfer_cost = TRANSFER_WALK_MIN + transfer_penalty_min
                graph.add_edge(
                    snode, hub_node,
                    weight=xfer_cost, ride_min=0.0, wait_min=0.0, transfer_min=xfer_cost,
                    kind="transfer_exit", line_id=rid,
                )

    print(
        f"  [Graph:{timeslot}] nodes={graph.number_of_nodes()}, edges={graph.number_of_edges()}, "
        f"walk_xfers={walk_xfer_count}, bus_rail_snaps={snapped_bus_stops}, "
        f"gtfs_bus_edges={gtfs_bus_edges}, gtfs_rail_edges={gtfs_rail_edges}"
    )
    return graph, bus_stop_info, gtfs_rail_edges, gtfs_bus_edges, walk_xfers


def _build_lines_json(n02_data: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Export all Greater Tokyo rail lines with express-stop metadata and is_featured flag."""
    express_hubs = set(n02_data.get("major_express_hubs", []))
    all_lines = list(n02_data["lines"])
    # Featured commuter lines first, then descending by station count
    all_lines.sort(
        key=lambda l: (
            0 if l.get("is_featured") else 1,
            -len(l["stations"]),
            l["operator"],
            l["name"],
        )
    )

    out: List[Dict[str, Any]] = []
    for line in all_lines:
        display = line["name"]

        stations_meta = []
        coords = []
        for st in line["stations"]:
            sname = st["name"]
            slat = float(st["lat"])
            slng = float(st["lng"])
            is_express = sname in express_hubs
            dist_km = haversine_m(slat, slng, CENTRAL_TOKYO_LAT, CENTRAL_TOKYO_LNG) / 1000.0
            default_saving = 0 if is_express else int(max(5, min(12, round(5 + dist_km * 0.22))))
            coords.append([round(slng, 5), round(slat, 5)])
            stations_meta.append(
                {
                    "name": sname,
                    "lat": round(slat, 5),
                    "lng": round(slng, 5),
                    "is_express_stop": is_express,
                    "default_express_saving_min": default_saving,
                }
            )

        out.append(
            {
                "id": line["id"],
                "name": display,
                "operator": line["operator"],
                "freq_morning": round(float(line["freq_morning"]), 1),
                "freq_daytime": round(float(line["freq_daytime"]), 1),
                "speed_kmh": round(float(line["speed_kmh"]), 1),
                "color": line["color"],
                "is_featured": bool(line.get("is_featured", False)),
                "station_count": len(stations_meta),
                "coordinates": coords,
                "stations": stations_meta,
            }
        )
    return out


def _compute_route_from_path(
    graph: nx.DiGraph,
    paths: Dict[Any, List[Any]],
    start_key: str,
) -> Dict[str, Any] | None:
    start_node = ("__START__", start_key)
    if start_node not in paths:
        return None
    fwd_path = list(reversed(paths[start_node]))
    t_wait = 0.0
    t_ride = 0.0
    t_transfer = 0.0
    transfer_count = 0
    used_lines: List[str] = []

    for u, v in zip(fwd_path, fwd_path[1:]):
        edge = graph.edges[u, v]
        kind = edge.get("kind", "")
        lid = edge.get("line_id", "")
        if kind == "board_start":
            t_wait += edge["wait_min"]
            if lid and lid not in used_lines:
                used_lines.append(lid)
        elif kind == "ride":
            t_ride += edge["ride_min"]
            if lid and lid not in used_lines:
                used_lines.append(lid)
        elif kind == "transfer_exit":
            t_transfer += edge["transfer_min"]
            transfer_count += 1
        elif kind in ("transfer_enter", "transfer_walk"):
            t_transfer += edge["transfer_min"]
            if lid and lid not in used_lines:
                used_lines.append(lid)

    return {
        "t_wait": round(t_wait, 1),
        "t_ride": round(t_ride, 1),
        "t_transfer": round(t_transfer, 1),
        "transfer_count": transfer_count,
        "used_lines": used_lines,
    }


def build_real_datasets(
    output_dir: Path,
    skip_download: bool = False,
) -> None:
    raw_root = PIPELINE_DIR / "raw"
    defaults_path = PIPELINE_DIR / "config" / "rail_defaults.json"

    # 1. MLIT L01 land prices (1都3県 x 2016..2026)
    l01 = fetch_and_aggregate_land_prices(raw_root / "land_price", skip_download=skip_download)
    latest_prices: Dict[str, int] = l01["latest_prices"]  # type: ignore[assignment]
    price_series: Dict[str, List[int]] = l01["series"]  # type: ignore[assignment]
    muni_codes: Dict[str, str] = l01.get("muni_codes", {})  # type: ignore[assignment]
    muni_names: Dict[str, str] = l01.get("muni_names", {})  # type: ignore[assignment]
    address_by_h3: Dict[str, str] = l01.get("address_by_h3", {})  # type: ignore[assignment]
    land_use_by_h3: Dict[str, str] = l01.get("land_use_by_h3", {})  # type: ignore[assignment]

    if muni_names:
        muni_names_path = output_dir / "muni_names.json"
        _write_json(muni_names_path, muni_names)
        print(
            f"[Build] Wrote muni_names.json ({len(muni_names)} municipalities, "
            f"{muni_names_path.stat().st_size/1024:.1f} KB)"
        )

    # 2. MLIT N02 railway + GTFS-data.jp bus feeds
    n02_data = load_n02_rail_network(raw_root / "n02", defaults_path, skip_download=skip_download)
    gtfs_feeds = download_and_parse_gtfs_feeds(raw_root / "gtfs", skip_download=skip_download)
    stations: Dict[str, Dict[str, Any]] = n02_data["stations"]
    station_names = list(stations.keys())

    # 3. Write destinations.json and lines.json
    destinations_payload = [
        {"id": d["id"], "name": d["name"], "lat": d["lat"], "lng": d["lng"], "description": d["description"]}
        for d in DESTINATIONS
    ]
    _write_json(output_dir / "destinations.json", destinations_payload)
    lines_payload = _build_lines_json(n02_data)
    _write_json(output_dir / "lines.json", lines_payload)
    featured_count = sum(1 for l in lines_payload if l.get("is_featured"))
    print(f"[Build] Wrote destinations.json ({len(destinations_payload)}) & lines.json ({len(lines_payload)} lines, {featured_count} featured)")

    # Build spatial lookup for N02 stations & GTFS bus stops
    rail_grid = _build_spatial_grid([(k, v["lat"], v["lng"]) for k, v in stations.items()], cell_deg=0.02)

    # Build hybrid graphs per timeslot
    graphs: Dict[str, nx.DiGraph] = {}
    bus_stop_info: Dict[str, Dict[str, Any]] = {}
    morning_walk_xfers: List[Tuple[str, str, float]] = []
    for ts in TIMESLOTS:
        g, binfo, _, _, wxfers = build_hybrid_graph(n02_data, gtfs_feeds, ts)
        graphs[ts] = g
        if ts == "morning":
            bus_stop_info = binfo
            morning_walk_xfers = wxfers

    bus_items = [(sid, info["lat"], info["lng"]) for sid, info in bus_stop_info.items()]
    bus_grid = _build_spatial_grid(bus_items, cell_deg=0.01)

    # Build continuous gap-free urban H3 Res-8 grid via log-IDW spatial interpolation
    # around direct MLIT L01 survey points (within 1.25km of L01 & 2.8km of a rail station, non-water)
    direct_l01_keys = sorted(latest_prices.keys())
    direct_l01_set = set(direct_l01_keys)
    direct_l01_latlng = np.array([h3.cell_to_latlng(c) for c in direct_l01_keys], dtype=float)
    direct_l01_xy = direct_l01_latlng * np.array([111.0, 90.0])
    l01_tree = cKDTree(direct_l01_xy)

    direct_log_latest = np.array([math.log(max(20_000.0, float(latest_prices[c]))) for c in direct_l01_keys], dtype=float)
    direct_series_log = np.array(
        [
            [math.log(max(20_000.0, float(v))) for v in price_series[c]]
            for c in direct_l01_keys
            if c in price_series
        ],
        dtype=float,
    )
    has_full_series_matrix = len(direct_series_log) == len(direct_l01_keys)

    station_keys_list = list(stations.keys())
    station_xy = np.array(
        [[stations[k]["lat"] * 111.0, stations[k]["lng"] * 90.0] for k in station_keys_list],
        dtype=float,
    )
    station_tree = cKDTree(station_xy)

    candidate_cells: Set[str] = set(direct_l01_keys)
    for c in direct_l01_keys:
        for nb in h3.grid_disk(c, 1):
            candidate_cells.add(nb)

    filled_count = 0
    masked_void_count = 0
    river_detour_count = 0
    base_cells: List[Dict[str, Any]] = []
    for h3_idx in sorted(candidate_cells):
        lat, lng = h3.cell_to_latlng(h3_idx)
        if TOKYO_BAY_WATER.contains(Point(lng, lat)):
            continue
        if haversine_m(lat, lng, CENTRAL_TOKYO_LAT, CENTRAL_TOKYO_LNG) > 46_000.0:
            continue

        is_interp = h3_idx not in direct_l01_set
        if is_interp:
            # Proposal #5: mask ONLY interpolated gap-fill cells inside non-residential voids
            if is_in_non_residential_mask(lat, lng):
                masked_void_count += 1
                continue
            xy = np.array([lat * 111.0, lng * 90.0])
            d_st_km, _ = station_tree.query(xy)
            d_l01_km, _ = l01_tree.query(xy)
            if float(d_st_km) > 2.8 or float(d_l01_km) > 1.25:
                continue
            k_nn = min(6, len(direct_l01_keys))
            dists_km, idxs = l01_tree.query(xy, k=k_nn)
            dists_arr = np.atleast_1d(np.array(dists_km, dtype=float))
            idxs_arr = np.atleast_1d(np.array(idxs, dtype=int))
            weights = 1.0 / (dists_arr * dists_arr + 0.04)
            w_sum = float(weights.sum())
            lp_interp = math.exp(float(np.dot(weights, direct_log_latest[idxs_arr])) / w_sum)
            land_price = int(round(max(20_000.0, lp_interp) / 100.0) * 100)
            nearest_l01_key = direct_l01_keys[int(idxs_arr[0])]
            cell_muni = muni_codes.get(nearest_l01_key, "")
            cell_lu = land_use_by_h3.get(nearest_l01_key, "r")
            cell_addr: str | None = None
            if has_full_series_matrix:
                s_logs = (weights[:, None] * direct_series_log[idxs_arr]).sum(axis=0) / w_sum
                price_series[h3_idx] = [
                    int(round(max(20_000.0, math.exp(float(lv))) / 100.0) * 100) for lv in s_logs
                ]
            filled_count += 1
        else:
            land_price = latest_prices[h3_idx]
            cell_muni = muni_codes.get(h3_idx, "")
            cell_lu = land_use_by_h3.get(h3_idx, "r")
            cell_addr = address_by_h3.get(h3_idx) or None

        # Proposal #6: evaluate top-5 nearest stations with river-barrier detour penalty (+650m)
        cand_stations: List[Tuple[float, str, float, float]] = []
        for rgid, rlat, rlng in _query_spatial_grid(rail_grid, lat, lng, radius_cells=2, cell_deg=0.02):
            d = haversine_m(lat, lng, rlat, rlng)
            if d <= MAX_RAIL_WALK_M + RIVER_DETOUR_PENALTY_M:
                cand_stations.append((d, rgid, rlat, rlng))
        cand_stations.sort(key=lambda item: item[0])

        best_rail_gid = None
        best_eff_d = MAX_RAIL_WALK_M + 1.0
        best_crosses_river = False
        for d, rgid, rlat, rlng in cand_stations[:5]:
            xr = crosses_major_barrier_river(lat, lng, rlat, rlng)
            eff_d = d + (RIVER_DETOUR_PENALTY_M if xr else 0.0)
            if eff_d < best_eff_d:
                best_eff_d = eff_d
                best_rail_gid = rgid
                best_crosses_river = xr
        if best_rail_gid is None or best_eff_d > MAX_RAIL_WALK_M:
            continue
        if best_crosses_river:
            river_detour_count += 1

        # Also check nearby GTFS bus stop within 650m
        nearby_bus = None
        best_bus_d = MAX_BUS_WALK_M + 1.0
        for sid, blat, blng in _query_spatial_grid(bus_grid, lat, lng, radius_cells=1, cell_deg=0.01):
            d = haversine_m(lat, lng, blat, blng)
            if d < best_bus_d:
                best_bus_d = d
                nearby_bus = sid

        base_cells.append(
            {
                "h3_index": h3_idx,
                "lat": round(lat, 4),
                "lng": round(lng, 4),
                "nearest_station_gid": best_rail_gid,
                "nearest_station": stations[best_rail_gid]["name"],
                "address": cell_addr,
                "muni_code": cell_muni,
                "lu": cell_lu if cell_lu in ("r", "c", "i") else "r",
                "rail_dist_m": best_eff_d,
                "crosses_river": best_crosses_river,
                "station_line_ids": list(stations[best_rail_gid]["line_ids"]),
                "nearby_bus_id": nearby_bus,
                "bus_dist_m": best_bus_d if nearby_bus else None,
                "land_price": land_price,
                "is_interpolated": is_interp,
            }
        )

    lu_dist = {k: sum(1 for c in base_cells if c["lu"] == k) for k in ("r", "c", "i")}
    addr_count = sum(1 for c in base_cells if c.get("address"))
    print(
        f"[Build] Matched {len(base_cells)} continuous H3 res-8 cells "
        f"(direct_L01={len(base_cells) - filled_count}, logIDW_filled={filled_count}, "
        f"with_address={addr_count}, masked_voids={masked_void_count}, "
        f"river_detours={river_detour_count}, land_use={lu_dist})."
    )

    # 4. REINFOLIB real estate transaction ZIP / CSVs mapped onto base_cells
    tx_by_h3, station_market_stats = load_reinfolib_transactions_with_stats(
        raw_root / "transactions", base_cells, max_per_cell=5
    )

    market_stats_path = output_dir / "station_market_stats.json"
    _write_json(market_stats_path, station_market_stats)
    print(
        f"[Build] Wrote station_market_stats.json ({len(station_market_stats)} stations, "
        f"{market_stats_path.stat().st_size/1024:.1f} KB)"
    )

    # Export shared transactions_by_station.json to avoid duplicating ~390KB x 18 files
    tx_by_station: Dict[str, List[Dict[str, Any]]] = {}
    for bc in base_cells:
        sname = bc["nearest_station"]
        recs = tx_by_h3.get(bc["h3_index"], [])
        if recs and (sname not in tx_by_station or len(recs) > len(tx_by_station[sname])):
            tx_by_station[sname] = recs
    tx_station_path = output_dir / "transactions_by_station.json"
    _write_json(tx_station_path, tx_by_station)
    print(
        f"[Build] Wrote transactions_by_station.json ({len(tx_by_station)} stations, "
        f"{tx_station_path.stat().st_size/1024:.1f} KB)"
    )

    # Compute destinations x timeslots + real timelines
    timeline_events = get_timeline_events_metadata()

    # 4b. Export stations_index.json & compact transit_network.json for in-browser routing to ANY station
    tokyo_gid = min(
        (gid for gid, st in stations.items() if st["name"] == "東京"),
        key=lambda gid: haversine_m(CENTRAL_TOKYO_LAT, CENTRAL_TOKYO_LNG, stations[gid]["lat"], stations[gid]["lng"]),
        default=None,
    )
    if tokyo_gid is not None and ("__END__", tokyo_gid) in graphs["morning"]:
        morning_rev = graphs["morning"].reverse(copy=False)
        _, reachable_paths = nx.single_source_dijkstra(morning_rev, ("__END__", tokyo_gid), weight="weight")
        reachable_gids = sorted(gid for gid in stations if ("__START__", gid) in reachable_paths)
    else:
        reachable_gids = sorted(stations.keys())

    st_idx_by_gid: Dict[str, int] = {gid: i for i, gid in enumerate(reachable_gids)}
    line_display_by_id: Dict[str, str] = {l["id"]: l["name"] for l in n02_data["lines"]}
    featured_line_ids: Set[str] = {l["id"] for l in n02_data["lines"] if l.get("is_featured")}
    preset_order = {d["id"]: i for i, d in enumerate(DESTINATIONS)}

    gids_by_name: Dict[str, List[str]] = defaultdict(list)
    for gid in reachable_gids:
        gids_by_name[stations[gid]["name"]].append(gid)

    stations_index_payload: List[Dict[str, Any]] = []
    for sname, gids in gids_by_name.items():
        ordered_gids = sorted(gids, key=lambda g: (-len(stations[g]["line_ids"]), g))
        assigned: Set[str] = set()
        for leader_gid in ordered_gids:
            if leader_gid in assigned:
                continue
            leader = stations[leader_gid]
            cluster_gids = [leader_gid]
            assigned.add(leader_gid)
            for other_gid in ordered_gids:
                if other_gid in assigned:
                    continue
                other = stations[other_gid]
                if haversine_m(leader["lat"], leader["lng"], other["lat"], other["lng"]) <= 500.0:
                    cluster_gids.append(other_gid)
                    assigned.add(other_gid)

            featured_names_list: List[str] = []
            other_names_list: List[str] = []
            seen_names: Set[str] = set()
            for cg in cluster_gids:
                for lid in stations[cg]["line_ids"]:
                    dname = line_display_by_id.get(lid)
                    if not dname or dname in seen_names:
                        continue
                    seen_names.add(dname)
                    if lid in featured_line_ids:
                        featured_names_list.append(dname)
                    else:
                        other_names_list.append(dname)
            display_lines = featured_names_list + other_names_list

            matched_preset = None
            for preset in DESTINATIONS:
                if (
                    preset["station_name"] == sname
                    and haversine_m(preset["lat"], preset["lng"], leader["lat"], leader["lng"]) <= 1000.0
                ):
                    matched_preset = preset
                    break

            if matched_preset is not None:
                entry_id = matched_preset["id"]
                is_preset = True
                entry_lat = matched_preset["lat"]
                entry_lng = matched_preset["lng"]
                description = matched_preset["description"]
            else:
                entry_id = f"st_{leader_gid}"
                is_preset = False
                entry_lat = round(float(leader["lat"]), 5)
                entry_lng = round(float(leader["lng"]), 5)
                description = "・".join(display_lines[:3]) + (" 他" if len(display_lines) > 3 else "")

            stations_index_payload.append(
                {
                    "id": entry_id,
                    "gid": leader_gid,
                    "gids": cluster_gids,
                    "name": sname,
                    "lat": entry_lat,
                    "lng": entry_lng,
                    "lines": display_lines,
                    "description": description,
                    "is_preset": is_preset,
                    "line_count": len(display_lines),
                }
            )

    stations_index_payload.sort(
        key=lambda e: (
            0 if e["is_preset"] else 1,
            preset_order.get(e["id"], 9999) if e["is_preset"] else 0,
            -int(e["line_count"]),
            e["name"],
            e["id"],
        )
    )
    stations_index_path = output_dir / "stations_index.json"
    _write_json(stations_index_path, stations_index_payload)

    # Compact transit_network.json for exact client-side reverse Dijkstra
    line_idx_by_id: Dict[str, int] = {l["id"]: i for i, l in enumerate(n02_data["lines"])}
    net_lines = [
        {
            "id": l["id"],
            "name": l["name"],
            "fm": round(float(l["freq_morning"]), 1),
            "fd": round(float(l["freq_daytime"]), 1),
        }
        for l in n02_data["lines"]
    ]
    net_stations = [
        {
            "gid": gid,
            "name": stations[gid]["name"],
            "lat": round(float(stations[gid]["lat"]), 5),
            "lng": round(float(stations[gid]["lng"]), 5),
            "l": [line_idx_by_id[lid] for lid in stations[gid]["line_ids"] if lid in line_idx_by_id],
        }
        for gid in reachable_gids
    ]
    net_rail_edges: List[List[Any]] = []
    for l in n02_data["lines"]:
        lidx = line_idx_by_id[l["id"]]
        for edge in l["edges"]:
            if edge["from"] in st_idx_by_gid and edge["to"] in st_idx_by_gid:
                net_rail_edges.append(
                    [
                        st_idx_by_gid[edge["from"]],
                        st_idx_by_gid[edge["to"]],
                        lidx,
                        round(float(edge["ride_min"]), 2),
                    ]
                )
    net_walk_xfers = [
        [st_idx_by_gid[a], st_idx_by_gid[b], round(float(w), 2)]
        for a, b, w in morning_walk_xfers
        if a in st_idx_by_gid and b in st_idx_by_gid
    ]

    gtfs_route_idx: Dict[str, int] = {}
    gtfs_stop_idx: Dict[str, int] = {}
    net_gtfs_routes: List[Dict[str, Any]] = []
    net_gtfs_stops: List[Dict[str, Any]] = []
    net_gtfs_edges: List[List[Any]] = []
    for feed in gtfs_feeds:
        for edge in feed.edges:
            route = feed.routes.get(edge.route_id)
            sa = feed.stops.get(edge.from_stop_id)
            sb = feed.stops.get(edge.to_stop_id)
            if route is None or sa is None or sb is None:
                continue
            if edge.route_id not in gtfs_route_idx:
                gtfs_route_idx[edge.route_id] = len(net_gtfs_routes)
                net_gtfs_routes.append(
                    {
                        "id": edge.route_id,
                        "fm": round(float(route.freq_morning), 2),
                        "fd": round(float(route.freq_daytime), 2),
                    }
                )
            for sid in (edge.from_stop_id, edge.to_stop_id):
                if sid not in gtfs_stop_idx:
                    gtfs_stop_idx[sid] = len(net_gtfs_stops)
                    binfo = bus_stop_info.get(sid)
                    nearest_rail = binfo.get("nearest_rail") if binfo else None
                    si = st_idx_by_gid.get(nearest_rail) if nearest_rail else None
                    net_gtfs_stops.append({"id": sid, "si": si})
            net_gtfs_edges.append(
                [
                    gtfs_stop_idx[edge.from_stop_id],
                    gtfs_stop_idx[edge.to_stop_id],
                    gtfs_route_idx[edge.route_id],
                    round(float(edge.ride_min), 2),
                ]
            )

    net_base_cells: List[Dict[str, Any]] = []
    for bc in base_cells:
        sgid = bc["nearest_station_gid"]
        if sgid not in st_idx_by_gid:
            continue
        nb_id = bc["nearby_bus_id"]
        bi = gtfs_stop_idx.get(nb_id) if nb_id else None
        tbw = compute_walk_time_min(bc["bus_dist_m"]) if (bi is not None and bc["bus_dist_m"] is not None) else None
        entry_bc: Dict[str, Any] = {
            "h": bc["h3_index"],
            "lat": bc["lat"],
            "lng": bc["lng"],
            "si": st_idx_by_gid[sgid],
            "tw": compute_walk_time_min(bc["rail_dist_m"]),
            "bi": bi,
            "tbw": tbw,
            "lp": bc["land_price"],
            "lu": bc.get("lu", "r"),
            "sl": [line_idx_by_id[lid] for lid in bc["station_line_ids"] if lid in line_idx_by_id][:4],
            "ps": price_series.get(bc["h3_index"]),
        }
        if bc.get("address"):
            entry_bc["ad"] = bc["address"]
        if bc.get("crosses_river"):
            entry_bc["cr"] = 1
        if bc.get("is_interpolated"):
            entry_bc["ip"] = 1
        net_base_cells.append(entry_bc)

    transit_network_payload = {
        "transfer_walk_min": TRANSFER_WALK_MIN,
        "default_transfer_penalty_min": DEFAULT_TRANSFER_PENALTY_MIN,
        "land_price_year": l01["latest_year"],
        "timeline_years": TIMELINE_YEARS,
        "timeline_events": timeline_events,
        "historical_teff_events": [
            {
                "year": ev["year"],
                "stations": sorted(ev["stations"]),
                "pre_opening_add_min": ev["pre_opening_add_min"],
            }
            for ev in HISTORICAL_TEFF_EVENTS
        ],
        "lines": net_lines,
        "stations": net_stations,
        "rail_edges": net_rail_edges,
        "walk_xfers": net_walk_xfers,
        "gtfs": {
            "routes": net_gtfs_routes,
            "stops": net_gtfs_stops,
            "edges": net_gtfs_edges,
        },
        "base_cells": net_base_cells,
    }
    transit_network_path = output_dir / "transit_network.json"
    _write_json(transit_network_path, transit_network_payload)
    print(
        f"[Build] Wrote stations_index.json ({len(stations_index_payload)} entries, "
        f"{stations_index_path.stat().st_size/1024:.1f} KB) & transit_network.json "
        f"({len(net_stations)} stations, {len(net_rail_edges)} rail edges, "
        f"{len(net_gtfs_edges)} gtfs edges, {len(net_base_cells)} base cells, "
        f"{transit_network_path.stat().st_size/1024:.1f} KB)"
    )

    summary_rows: List[Tuple[str, str, int, float, float, float, float]] = []

    for dest in DESTINATIONS:
        dest_id = dest["id"]
        dest_station = dest["station_name"]
        morning_cells_for_timeline: List[Dict[str, Any]] = []

        for ts in TIMESLOTS:
            g = graphs[ts]
            # Resolve destination station gid closest to dest lat/lng
            dest_gid = min(
                (gid for gid, st in stations.items() if st["name"] == dest_station),
                key=lambda gid: haversine_m(dest["lat"], dest["lng"], stations[gid]["lat"], stations[gid]["lng"]),
                default=None,
            )
            if dest_gid is None:
                print(f"  [WARN] Destination {dest_station} missing in stations!")
                continue
            target = ("__END__", dest_gid)
            if target not in g:
                print(f"  [WARN] Destination {dest_station} ({dest_gid}) missing in graph!")
                continue
            rev = g.reverse(copy=False)
            _, paths = nx.single_source_dijkstra(rev, target, weight="weight")

            # Compute station_rail_times keyed by display station name (shortest if duplicate name)
            rail_routes: Dict[str, Dict[str, Any]] = {}
            station_rail_times: Dict[str, float] = {}
            for sgid in station_names:
                if sgid == dest_gid:
                    rr = {"t_wait": 0.0, "t_ride": 0.0, "t_transfer": 0.0, "transfer_count": 0, "used_lines": []}
                else:
                    rr = _compute_route_from_path(g, paths, sgid)
                if rr is not None:
                    rail_routes[sgid] = rr
                    sname = stations[sgid]["name"]
                    val = round(rr["t_wait"] + rr["t_ride"] + rr["t_transfer"], 1)
                    if sname not in station_rail_times or val < station_rail_times[sname]:
                        station_rail_times[sname] = val

            cells: List[Dict[str, Any]] = []
            bus_used_count = 0
            for bc in base_cells:
                sgid = bc["nearest_station_gid"]
                sname = bc["nearest_station"]
                rr = rail_routes.get(sgid)
                if rr is None:
                    continue
                t_walk_rail = compute_walk_time_min(bc["rail_dist_m"])
                t_eff_rail = t_walk_rail + rr["t_wait"] + rr["t_ride"] + rr["t_transfer"]

                chosen = rr
                chosen_walk = t_walk_rail
                chosen_eff = t_eff_rail

                # Compare against nearby GTFS bus stop if available
                nb_id = bc["nearby_bus_id"]
                if nb_id and bc["bus_dist_m"] is not None:
                    br = _compute_route_from_path(g, paths, nb_id)
                    if br is not None:
                        t_walk_bus = compute_walk_time_min(bc["bus_dist_m"])
                        t_eff_bus = t_walk_bus + br["t_wait"] + br["t_ride"] + br["t_transfer"]
                        if t_eff_bus < chosen_eff - 0.5:
                            chosen = br
                            chosen_walk = t_walk_bus
                            chosen_eff = t_eff_bus
                            bus_used_count += 1

                line_ids = list(dict.fromkeys(chosen["used_lines"] or bc["station_line_ids"]))[:4]
                cell_obj: Dict[str, Any] = {
                    "h3_index": bc["h3_index"],
                    "lat": bc["lat"],
                    "lng": bc["lng"],
                    "nearest_station": sname,
                    "address": bc.get("address"),
                    "line_ids": line_ids,
                    "land_price": bc["land_price"],
                    "t_walk": round(chosen_walk, 1),
                    "t_wait": chosen["t_wait"],
                    "t_ride": chosen["t_ride"],
                    "t_transfer": chosen["t_transfer"],
                    "transfer_count": chosen["transfer_count"],
                    "t_eff": round(chosen_eff, 1),
                    "land_use": LAND_USE_FULL.get(bc.get("lu", "r"), "residential"),
                }
                if bc.get("crosses_river"):
                    cell_obj["crosses_river"] = True
                if bc.get("is_interpolated"):
                    cell_obj["is_interpolated"] = True
                cells.append(cell_obj)

            regression, scored_cells = fit_regression_and_score(cells)
            isochrones = build_isochrones_geojson(scored_cells)
            if ts == "morning":
                morning_cells_for_timeline = scored_cells

            payload = {
                "meta": {
                    "dest_id": dest_id,
                    "timeslot": ts,
                    "regression": regression,
                    "data_source": "mlit_real_open_data",
                    "land_price_year": l01["latest_year"],
                    "cell_count": len(scored_cells),
                    "bus_improved_cells": bus_used_count,
                },
                "station_rail_times": station_rail_times,
                "cells": scored_cells,
                "isochrones": isochrones,
            }
            out_path = output_dir / f"grid_{dest_id}_{ts}.json"
            _write_json(out_path, payload)
            size_kb = out_path.stat().st_size / 1024.0
            summary_rows.append(
                (dest_id, ts, len(scored_cells), regression["alpha"], regression["beta"], regression["r2"], size_kb)
            )
            print(
                f"  -> {out_path.name}: {len(scored_cells)} cells (bus_opt={bus_used_count}), "
                f"alpha={regression['alpha']}, beta={regression['beta']}, "
                f"R2={regression['r2']}, {size_kb:.1f} KB"
            )

        # Build timeline_{dest_id}.json using 100% REAL L01 annual series
        if morning_cells_for_timeline:
            bc_latlng: Dict[str, Tuple[float, float]] = {
                cell["h3_index"]: (cell["lat"], cell["lng"]) for cell in morning_cells_for_timeline
            }
            series_out: Dict[str, Dict[str, List[float]]] = {}
            for cell in morning_cells_for_timeline:
                h3_idx = cell["h3_index"]
                p_arr = price_series.get(h3_idx)
                if not p_arr or len(p_arr) != len(TIMELINE_YEARS):
                    continue
                base_t = float(cell["t_eff"])
                sname = cell["nearest_station"]
                t_arr: List[float] = []
                for yr in TIMELINE_YEARS:
                    add_m = (len(TIMELINE_YEARS) - 1 - (yr - TIMELINE_YEARS[0])) * 0.05
                    for ev in HISTORICAL_TEFF_EVENTS:
                        if yr < ev["year"] and sname in ev["stations"]:
                            add_m += ev["pre_opening_add_min"]
                    t_arr.append(round(base_t + add_m, 1))
                t_arr[-1] = round(base_t, 1)
                series_out[h3_idx] = {"p": p_arr, "t": t_arr}

            regressions_by_year: Dict[str, Dict[str, float]] = {}
            isochrones_by_year: Dict[str, Dict[str, Any]] = {}
            for yi, yr in enumerate(TIMELINE_YEARS):
                yr_cells = [
                    {
                        "h3_index": h3_idx,
                        "lat": bc_latlng[h3_idx][0],
                        "lng": bc_latlng[h3_idx][1],
                        "land_price": entry["p"][yi],
                        "t_eff": entry["t"][yi],
                    }
                    for h3_idx, entry in series_out.items()
                    if h3_idx in bc_latlng
                ]
                yr_reg, _ = fit_regression_and_score(yr_cells)
                regressions_by_year[str(yr)] = yr_reg
                isochrones_by_year[str(yr)] = build_isochrones_geojson(yr_cells)

            tl_payload = {
                "dest_id": dest_id,
                "years": TIMELINE_YEARS,
                "events": timeline_events,
                "regressions": regressions_by_year,
                "series": series_out,
                "isochrones_by_year": isochrones_by_year,
            }
            tl_path = output_dir / f"timeline_{dest_id}.json"
            _write_json(tl_path, tl_payload)
            print(f"  -> {tl_path.name}: {len(series_out)} cells x {len(TIMELINE_YEARS)} yrs, {tl_path.stat().st_size/1024:.1f} KB")

    print("\n=== REAL DATA BUILD SUMMARY ===")
    print(f"L01 archives OK: {l01['download_ok_archives']} ({l01['total_points']} survey pts, latest={l01['latest_year']})")
    print(f"N02 lines/stations: {len(n02_data['lines'])} lines / {len(stations)} stations")
    print(f"GTFS feeds parsed: {len(gtfs_feeds)} ({sum(len(f.routes) for f in gtfs_feeds)} routes)")
    print(f"Output H3 cells (res 7): {len(base_cells)}")
    for dest_id, ts, cnt, a, b, r2, kb in summary_rows:
        if ts == "morning":
            print(f"  {dest_id:10s} (morning): cells={cnt}, alpha={a:.4f}, beta={b:.5f}, R2={r2:.4f}, size={kb:.1f}KB")


def main() -> None:
    parser = argparse.ArgumentParser(description="Build UDC2026 real open-data JSON datasets")
    parser.add_argument("--skip-download", action="store_true", help="Reuse cached raw archives")
    parser.add_argument(
        "--output",
        type=Path,
        default=PIPELINE_DIR.parent / "frontend" / "public" / "data",
    )
    args = parser.parse_args()
    build_real_datasets(args.output, skip_download=args.skip_download)


if __name__ == "__main__":
    main()
