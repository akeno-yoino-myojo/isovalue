"""CLI entrypoint to generate UDC2026 static JSON datasets.

Usage:
    # Built-in geographically accurate Greater Tokyo reference network (no downloads needed)
    python -m src.generate_data --mode reference --output ../frontend/public/data

    # Real ODPT GTFS zips + MLIT L01 GeoJSON/Shapefile
    python -m src.generate_data --mode real --gtfs-dir ./raw_data/gtfs \
        --land-price-file ./raw_data/L01-25_13.geojson --output ../frontend/public/data
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any, Dict, List

from .calculator import (
    build_isochrones_geojson,
    build_reference_graph,
    compute_station_routes_to_destination,
    compute_walk_time_min,
    fit_regression_and_score,
)
from .config import DESTINATIONS, TIMESLOTS
from .gtfs_loader import load_gtfs_graph
from .land_price_loader import load_mlit_land_prices
from .tokyo_network import (
    RAIL_LINES,
    TIMELINE_YEARS,
    collect_stations,
    estimate_land_price_jpy_per_sqm,
    generate_cell_timeline,
    generate_reference_h3_cells,
    generate_sample_transactions,
    get_lines_metadata,
    get_timeline_events_metadata,
)


def _write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, separators=(",", ":"))


def run_reference_mode(output_dir: Path) -> None:
    stations = collect_stations()
    station_names = list(stations.keys())
    base_cells = generate_reference_h3_cells(stations)
    print(f"[reference] Stations: {len(stations)}, H3 cells (res 7): {len(base_cells)}")

    # Write destinations.json and lines.json
    destinations_payload = [
        {"id": d["id"], "name": d["name"], "lat": d["lat"], "lng": d["lng"], "description": d["description"]}
        for d in DESTINATIONS
    ]
    _write_json(output_dir / "destinations.json", destinations_payload)
    _write_json(output_dir / "lines.json", get_lines_metadata())

    # Pre-build morning & daytime transit graphs
    graphs = {ts: build_reference_graph(RAIL_LINES, ts) for ts in TIMESLOTS}

    # Reference routes for calibrated Tokyo land price generation (consistent across timeslots)
    tokyo_ref_routes = compute_station_routes_to_destination(graphs["morning"], "東京", station_names)
    shinjuku_ref_routes = compute_station_routes_to_destination(graphs["morning"], "新宿", station_names)

    # Precompute consistent land prices and sample transactions per H3 cell
    price_by_h3: Dict[str, int] = {}
    tx_by_h3: Dict[str, List[Dict[str, Any]]] = {}
    for bc in base_cells:
        sname = bc["nearest_station"]
        t_walk = compute_walk_time_min(bc["station_dist_m"])
        rt_tok = tokyo_ref_routes[sname]
        rt_shj = shinjuku_ref_routes[sname]
        t_eff_tok = t_walk + rt_tok["t_wait"] + rt_tok["t_ride"] + rt_tok["t_transfer"]
        t_eff_shj = t_walk + rt_shj["t_wait"] + rt_shj["t_ride"] + rt_shj["t_transfer"]
        price = estimate_land_price_jpy_per_sqm(
            bc["h3_index"], bc["lat"], bc["lng"], bc["station_dist_m"], t_eff_tok, t_eff_shj
        )
        price_by_h3[bc["h3_index"]] = price
        tx_by_h3[bc["h3_index"]] = generate_sample_transactions(bc["h3_index"], price)

    # Generate all destination x timeslot JSON files + per-destination timeline JSON
    timeline_events = get_timeline_events_metadata()
    for dest in DESTINATIONS:
        dest_id = dest["id"]
        dest_station = dest["station_name"]
        morning_cells_for_timeline: List[Dict[str, Any]] = []
        for ts in TIMESLOTS:
            routes = compute_station_routes_to_destination(graphs[ts], dest_station, station_names)
            station_rail_times: Dict[str, float] = {
                sname: round(rt["t_wait"] + rt["t_ride"] + rt["t_transfer"], 1)
                for sname, rt in routes.items()
            }
            cells: List[Dict[str, Any]] = []
            for bc in base_cells:
                sname = bc["nearest_station"]
                route = routes.get(sname)
                if route is None:
                    continue
                t_walk = compute_walk_time_min(bc["station_dist_m"])
                t_wait = route["t_wait"]
                t_ride = route["t_ride"]
                t_transfer = route["t_transfer"]
                t_eff = round(t_walk + t_wait + t_ride + t_transfer, 1)

                # Include all lines used on the shortest path so planner simulations affect corridor riders
                line_ids = list(dict.fromkeys(route["used_lines"] or bc["station_line_ids"]))

                cells.append(
                    {
                        "h3_index": bc["h3_index"],
                        "lat": bc["lat"],
                        "lng": bc["lng"],
                        "nearest_station": sname,
                        "line_ids": line_ids,
                        "land_price": price_by_h3[bc["h3_index"]],
                        "t_walk": t_walk,
                        "t_wait": t_wait,
                        "t_ride": t_ride,
                        "t_transfer": t_transfer,
                        "transfer_count": route["transfer_count"],
                        "t_eff": t_eff,
                        "sample_transactions": tx_by_h3[bc["h3_index"]],
                    }
                )

            regression, scored_cells = fit_regression_and_score(cells)
            isochrones = build_isochrones_geojson(scored_cells)
            if ts == "morning":
                morning_cells_for_timeline = scored_cells

            payload = {
                "meta": {
                    "dest_id": dest_id,
                    "timeslot": ts,
                    "regression": regression,
                    "data_source": "reference",
                    "cell_count": len(scored_cells),
                },
                "station_rail_times": station_rail_times,
                "cells": scored_cells,
                "isochrones": isochrones,
            }
            out_path = output_dir / f"grid_{dest_id}_{ts}.json"
            _write_json(out_path, payload)
            size_kb = out_path.stat().st_size / 1024.0
            print(
                f"  -> {out_path.name}: {len(scored_cells)} cells, "
                f"alpha={regression['alpha']}, beta={regression['beta']}, "
                f"R2={regression['r2']}, {size_kb:.1f} KB"
            )

        # Build timeline_{dest_id}.json (2016-2026) anchored on morning baseline
        series: Dict[str, Dict[str, List[float]]] = {}
        for cell in morning_cells_for_timeline:
            series[cell["h3_index"]] = generate_cell_timeline(
                cell["h3_index"],
                cell["lat"],
                cell["lng"],
                cell["nearest_station"],
                int(cell["land_price"]),
                float(cell["t_eff"]),
            )

        regressions_by_year: Dict[str, Dict[str, float]] = {}
        isochrones_by_year: Dict[str, Dict[str, Any]] = {}
        for yi, yr in enumerate(TIMELINE_YEARS):
            yr_cells = [
                {
                    "h3_index": cell["h3_index"],
                    "land_price": series[cell["h3_index"]]["p"][yi],
                    "t_eff": series[cell["h3_index"]]["t"][yi],
                }
                for cell in morning_cells_for_timeline
            ]
            yr_reg, _ = fit_regression_and_score(yr_cells)
            regressions_by_year[str(yr)] = yr_reg
            isochrones_by_year[str(yr)] = build_isochrones_geojson(yr_cells)

        timeline_payload = {
            "dest_id": dest_id,
            "years": TIMELINE_YEARS,
            "events": timeline_events,
            "regressions": regressions_by_year,
            "series": series,
            "isochrones_by_year": isochrones_by_year,
        }
        tl_path = output_dir / f"timeline_{dest_id}.json"
        _write_json(tl_path, timeline_payload)
        tl_kb = tl_path.stat().st_size / 1024.0
        print(f"  -> {tl_path.name}: {len(series)} cells x {len(TIMELINE_YEARS)} yrs, {tl_kb:.1f} KB")


def run_real_mode(gtfs_dir: Path, land_price_file: Path, output_dir: Path) -> None:
    gtfs_zips = sorted(gtfs_dir.glob("*.zip"))
    if not gtfs_zips:
        raise FileNotFoundError(f"No GTFS .zip files found in {gtfs_dir}")
    print(f"[real] Loading {len(gtfs_zips)} GTFS archive(s) and {land_price_file}...")
    price_map = load_mlit_land_prices(land_price_file)
    print(f"[real] Loaded land prices for {len(price_map)} H3 cells.")

    destinations_payload = [
        {"id": d["id"], "name": d["name"], "lat": d["lat"], "lng": d["lng"], "description": d["description"]}
        for d in DESTINATIONS
    ]
    _write_json(output_dir / "destinations.json", destinations_payload)

    combined_lines: Dict[str, Dict[str, Any]] = {}
    import h3
    from .tokyo_network import haversine_m

    for ts in TIMESLOTS:
        graph, stations, lines_meta = load_gtfs_graph(gtfs_zips, ts)
        for lm in lines_meta:
            if lm["id"] not in combined_lines:
                combined_lines[lm["id"]] = lm
            else:
                if ts == "morning":
                    combined_lines[lm["id"]]["freq_morning"] = lm["freq_morning"]
                else:
                    combined_lines[lm["id"]]["freq_daytime"] = lm["freq_daytime"]

        station_names = list(stations.keys())
        station_list = list(stations.values())

        for dest in DESTINATIONS:
            dest_station = dest["station_name"]
            if ("__END__", dest_station) not in graph:
                continue
            routes = compute_station_routes_to_destination(graph, dest_station, station_names)
            cells: List[Dict[str, Any]] = []
            for h3_idx, land_price in price_map.items():
                lat, lng = h3.cell_to_latlng(h3_idx)
                best_st = min(station_list, key=lambda s: haversine_m(lat, lng, s["lat"], s["lng"]))
                dist_m = haversine_m(lat, lng, best_st["lat"], best_st["lng"])
                route = routes.get(best_st["name"])
                if route is None or dist_m > 5000:
                    continue
                t_walk = compute_walk_time_min(dist_m)
                t_eff = round(t_walk + route["t_wait"] + route["t_ride"] + route["t_transfer"], 1)
                cells.append(
                    {
                        "h3_index": h3_idx,
                        "lat": round(lat, 5),
                        "lng": round(lng, 5),
                        "nearest_station": best_st["name"],
                        "line_ids": list(dict.fromkeys(route["used_lines"] or best_st["line_ids"])),
                        "land_price": land_price,
                        "t_walk": t_walk,
                        "t_wait": route["t_wait"],
                        "t_ride": route["t_ride"],
                        "t_transfer": route["t_transfer"],
                        "transfer_count": route["transfer_count"],
                        "t_eff": t_eff,
                        "sample_transactions": generate_sample_transactions(h3_idx, land_price),
                    }
                )
            if len(cells) < 5:
                continue
            regression, scored_cells = fit_regression_and_score(cells)
            isochrones = build_isochrones_geojson(scored_cells)
            payload = {
                "meta": {
                    "dest_id": dest["id"],
                    "timeslot": ts,
                    "regression": regression,
                    "data_source": "real_gtfs_mlit",
                    "cell_count": len(scored_cells),
                },
                "cells": scored_cells,
                "isochrones": isochrones,
            }
            _write_json(output_dir / f"grid_{dest['id']}_{ts}.json", payload)

    _write_json(output_dir / "lines.json", list(combined_lines.values()))


def main() -> None:
    parser = argparse.ArgumentParser(description="UDC2026 GTFS x Land Price data pipeline")
    parser.add_argument("--mode", choices=["reference", "real"], default="reference")
    parser.add_argument("--gtfs-dir", type=Path, default=Path("raw_data/gtfs"))
    parser.add_argument("--land-price-file", type=Path, default=Path("raw_data/L01-25.geojson"))
    parser.add_argument("--output", type=Path, default=Path("../frontend/public/data"))
    args = parser.parse_args()

    if args.mode == "reference":
        run_reference_mode(args.output)
    else:
        run_real_mode(args.gtfs_dir, args.land_price_file, args.output)


if __name__ == "__main__":
    main()
