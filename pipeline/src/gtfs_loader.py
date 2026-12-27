"""ODPT GTFS zip loader for real Greater Tokyo timetable ingestion (`--mode real`).

Parses `stops.txt`, `routes.txt`, `trips.txt`, and `stop_times.txt` from one or
more GTFS zip archives, computes per-route headways in the target timeslot
(08:00-09:00 for `morning`, 13:00-14:00 for `daytime`), and returns a
line-expanded NetworkX DiGraph plus station/line metadata compatible with
`calculator.py`.
"""

from __future__ import annotations

import io
import zipfile
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Tuple

import networkx as nx
import pandas as pd

from .config import DEFAULT_TRANSFER_PENALTY_MIN, TRANSFER_WALK_MIN

TIMESLOT_WINDOWS: Dict[str, Tuple[int, int]] = {
    "morning": (8 * 3600, 9 * 3600),
    "daytime": (13 * 3600, 14 * 3600),
}


def _parse_gtfs_time(time_str: str) -> int:
    """Convert GTFS HH:MM:SS (may exceed 24h) to seconds since midnight."""
    parts = str(time_str).strip().split(":")
    if len(parts) != 3:
        return -1
    return int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])


def _read_csv_from_zip(zf: zipfile.ZipFile, name: str) -> pd.DataFrame:
    matches = [m for m in zf.namelist() if m.endswith(name)]
    if not matches:
        raise FileNotFoundError(f"{name} not found in GTFS archive {zf.filename}")
    with zf.open(matches[0]) as fh:
        return pd.read_csv(io.TextIOWrapper(fh, encoding="utf-8-sig"), dtype=str)


def load_gtfs_graph(
    gtfs_zip_paths: List[Path],
    timeslot: str,
    transfer_penalty_min: float = DEFAULT_TRANSFER_PENALTY_MIN,
) -> Tuple[nx.DiGraph, Dict[str, Dict[str, Any]], List[Dict[str, Any]]]:
    """Load one or more ODPT GTFS zips into a line-expanded DiGraph."""
    if timeslot not in TIMESLOT_WINDOWS:
        raise ValueError(f"Unsupported timeslot: {timeslot}")
    win_start, win_end = TIMESLOT_WINDOWS[timeslot]

    graph = nx.DiGraph()
    stations: Dict[str, Dict[str, Any]] = {}
    lines_meta: List[Dict[str, Any]] = []

    for zip_path in gtfs_zip_paths:
        with zipfile.ZipFile(zip_path, "r") as zf:
            stops = _read_csv_from_zip(zf, "stops.txt")
            routes = _read_csv_from_zip(zf, "routes.txt")
            trips = _read_csv_from_zip(zf, "trips.txt")
            stop_times = _read_csv_from_zip(zf, "stop_times.txt")

        stop_name_map = dict(zip(stops["stop_id"], stops["stop_name"]))
        stops["stop_lat"] = stops["stop_lat"].astype(float)
        stops["stop_lon"] = stops["stop_lon"].astype(float)
        for _, row in stops.iterrows():
            sname = str(row["stop_name"])
            if sname not in stations:
                stations[sname] = {
                    "name": sname,
                    "lat": float(row["stop_lat"]),
                    "lng": float(row["stop_lon"]),
                    "line_ids": [],
                }

        stop_times["dep_sec"] = stop_times["departure_time"].map(_parse_gtfs_time)
        stop_times["stop_sequence"] = stop_times["stop_sequence"].astype(int)
        trip_route_map = dict(zip(trips["trip_id"], trips["route_id"]))
        stop_times["route_id"] = stop_times["trip_id"].map(trip_route_map)

        # Estimate departures per hour in target window per route
        in_window = stop_times[(stop_times["dep_sec"] >= win_start) & (stop_times["dep_sec"] < win_end)]
        trips_per_route = in_window.groupby("route_id")["trip_id"].nunique().to_dict()

        # Estimate median segment ride durations per route
        stop_times_sorted = stop_times.sort_values(["trip_id", "stop_sequence"])
        edge_samples: Dict[Tuple[str, str, str], List[float]] = defaultdict(list)
        for trip_id, grp in stop_times_sorted.groupby("trip_id"):
            rid = trip_route_map.get(trip_id)
            if not rid:
                continue
            rows = list(grp.itertuples(index=False))
            for a, b in zip(rows, rows[1:]):
                sa = stop_name_map.get(a.stop_id)
                sb = stop_name_map.get(b.stop_id)
                if not sa or not sb or sa == sb:
                    continue
                dt = (b.dep_sec - a.dep_sec) / 60.0
                if 0.5 <= dt <= 45.0:
                    edge_samples[(rid, sa, sb)].append(dt)

        for _, r in routes.iterrows():
            rid = str(r["route_id"])
            rname = str(r.get("route_long_name") or r.get("route_short_name") or rid)
            rcolor = str(r.get("route_color") or "3B82F6")
            if not rcolor.startswith("#"):
                rcolor = f"#{rcolor}"
            # Divide by 2 for directional estimate
            freq = max(1.0, float(trips_per_route.get(rid, 6)) / 2.0)
            wait_min = 30.0 / freq

            lines_meta.append(
                {
                    "id": rid,
                    "name": rname,
                    "operator": str(r.get("agency_id") or "GTFS"),
                    "freq_morning": round(freq, 1) if timeslot == "morning" else 0,
                    "freq_daytime": round(freq, 1) if timeslot == "daytime" else 0,
                    "color": rcolor,
                    "station_count": 0,
                    "coordinates": [],
                }
            )

            seen_stations: set[str] = set()
            for (erid, sa, sb), dts in edge_samples.items():
                if erid != rid:
                    continue
                ride_min = sum(dts) / len(dts)
                na = (sa, rid)
                nb = (sb, rid)
                graph.add_edge(na, nb, weight=ride_min, ride_min=ride_min, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=rid)
                seen_stations.update([sa, sb])

            for sname in seen_stations:
                if rid not in stations[sname]["line_ids"]:
                    stations[sname]["line_ids"].append(rid)
                hub = ("__HUB__", sname)
                lnode = (sname, rid)
                # Initial boarding edge (wait only; transfer penalty applied on hub entry from another line)
                graph.add_edge(hub, lnode, weight=wait_min, ride_min=0.0, wait_min=wait_min, transfer_min=0.0, kind="board", line_id=rid)
                # Alighting edge carries transfer walk + penalty for subsequent re-boarding
                graph.add_edge(
                    lnode,
                    hub,
                    weight=TRANSFER_WALK_MIN + transfer_penalty_min,
                    ride_min=0.0,
                    wait_min=0.0,
                    transfer_min=TRANSFER_WALK_MIN + transfer_penalty_min,
                    kind="alight",
                    line_id=rid,
                )

    return graph, stations, lines_meta
