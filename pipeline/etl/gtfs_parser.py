"""Unified GTFS parser shared by registration-free gtfs-data.jp feeds and future ODPT rail GTFS."""

from __future__ import annotations

import io
import zipfile
from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, List, Set, Tuple

import pandas as pd

TIMESLOT_WINDOWS: Dict[str, Tuple[int, int]] = {
    "morning": (8 * 3600, 9 * 3600),
    "daytime": (13 * 3600, 14 * 3600),
}

RAIL_ROUTE_TYPES: Set[int] = {0, 1, 2, 12}


@dataclass
class GTFSEdge:
    route_id: str
    from_stop_id: str
    to_stop_id: str
    ride_min: float


@dataclass
class GTFSRouteInfo:
    route_id: str
    name: str
    operator: str
    mode: str  # "rail" or "bus"
    color: str
    freq_morning: float
    freq_daytime: float
    stop_count: int


@dataclass
class GTFSStopInfo:
    stop_id: str
    name: str
    lat: float
    lng: float


@dataclass
class ParsedGTFSFeed:
    feed_id: str
    source_path: str
    stops: Dict[str, GTFSStopInfo] = field(default_factory=dict)
    routes: Dict[str, GTFSRouteInfo] = field(default_factory=dict)
    edges: List[GTFSEdge] = field(default_factory=list)


def _parse_gtfs_time(val: object) -> int:
    s = str(val).strip()
    parts = s.split(":")
    if len(parts) != 3:
        return -1
    try:
        return int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])
    except ValueError:
        return -1


def _read_gtfs_csv(zf: zipfile.ZipFile, filename: str) -> pd.DataFrame | None:
    matches = [n for n in zf.namelist() if n.split("/")[-1] == filename and not n.startswith("__MACOSX")]
    if not matches:
        return None
    with zf.open(matches[0]) as fh:
        raw = fh.read()
    for enc in ("utf-8-sig", "utf-8", "cp932"):
        try:
            return pd.read_csv(io.StringIO(raw.decode(enc)), dtype=str, keep_default_na=False)
        except Exception:
            continue
    return None


class UnifiedGTFSParser:
    """Reusable GTFS static archive parser for both bus and rail feeds."""

    def parse_zip(self, zip_path: Path, feed_id: str | None = None) -> ParsedGTFSFeed:
        fid = feed_id or zip_path.stem
        parsed = ParsedGTFSFeed(feed_id=fid, source_path=str(zip_path))

        with zipfile.ZipFile(zip_path, "r") as zf:
            stops_df = _read_gtfs_csv(zf, "stops.txt")
            routes_df = _read_gtfs_csv(zf, "routes.txt")
            trips_df = _read_gtfs_csv(zf, "trips.txt")
            stop_times_df = _read_gtfs_csv(zf, "stop_times.txt")
            calendar_df = _read_gtfs_csv(zf, "calendar.txt")
            agency_df = _read_gtfs_csv(zf, "agency.txt")

        if stops_df is None or routes_df is None or trips_df is None or stop_times_df is None:
            return parsed

        agency_name = fid
        if agency_df is not None and len(agency_df) > 0 and "agency_name" in agency_df.columns:
            agency_name = str(agency_df.iloc[0]["agency_name"]).strip() or fid

        # Weekday service IDs (Monday = 1) when calendar.txt is available
        weekday_services: Set[str] | None = None
        if calendar_df is not None and "service_id" in calendar_df.columns and "monday" in calendar_df.columns:
            wd = calendar_df[calendar_df["monday"].astype(str).str.strip() == "1"]["service_id"]
            if len(wd) > 0:
                weekday_services = set(wd.astype(str))

        if weekday_services is not None and "service_id" in trips_df.columns:
            trips_wd = trips_df[trips_df["service_id"].isin(weekday_services)]
            if len(trips_wd) > 0:
                trips_df = trips_wd

        # Stops
        for row in stops_df.itertuples(index=False):
            sid = f"{fid}:{getattr(row, 'stop_id', '')}"
            try:
                lat = float(getattr(row, "stop_lat"))
                lng = float(getattr(row, "stop_lon"))
            except (ValueError, TypeError):
                continue
            if not (35.0 <= lat <= 36.3 and 138.8 <= lng <= 140.8):
                continue
            sname = str(getattr(row, "stop_name", "")).strip() or sid
            parsed.stops[sid] = GTFSStopInfo(stop_id=sid, name=sname, lat=lat, lng=lng)

        if not parsed.stops:
            return parsed

        # Map trips -> routes
        trip_route: Dict[str, str] = dict(zip(trips_df["trip_id"], trips_df["route_id"]))
        st = stop_times_df[stop_times_df["trip_id"].isin(trip_route)].copy()
        if len(st) == 0:
            return parsed

        st["dep_sec"] = st["departure_time"].map(_parse_gtfs_time)
        st["stop_seq"] = pd.to_numeric(st["stop_sequence"], errors="coerce").fillna(0).astype(int)
        st["route_id"] = st["trip_id"].map(trip_route)
        st["g_stop_id"] = fid + ":" + st["stop_id"].astype(str)
        st = st[st["g_stop_id"].isin(parsed.stops) & (st["dep_sec"] >= 0)]

        # Frequencies per route in morning (08:00-09:00) and daytime (13:00-14:00)
        freq_by_slot: Dict[str, Dict[str, float]] = {}
        for slot, (w_start, w_end) in TIMESLOT_WINDOWS.items():
            sub = st[(st["dep_sec"] >= w_start) & (st["dep_sec"] < w_end)]
            # Divide unique trip departures in window by 2 to approximate directional headway
            counts = sub.groupby("route_id")["trip_id"].nunique().to_dict()
            freq_by_slot[slot] = {k: max(0.5, round(v / 2.0, 1)) for k, v in counts.items()}

        # Median inter-stop travel times per route (sample up to 40 trips per route for speed)
        st_sorted = st.sort_values(["trip_id", "stop_seq"])
        edge_samples: Dict[Tuple[str, str, str], List[float]] = defaultdict(list)
        route_stops: Dict[str, Set[str]] = defaultdict(set)
        trips_per_route_seen: Dict[str, int] = defaultdict(int)

        for trip_id, grp in st_sorted.groupby("trip_id", sort=False):
            rid = trip_route.get(str(trip_id))
            if not rid:
                continue
            if trips_per_route_seen[rid] >= 40:
                continue
            trips_per_route_seen[rid] += 1
            stops_arr = grp["g_stop_id"].tolist()
            deps_arr = grp["dep_sec"].tolist()
            for a_sid, b_sid, a_dep, b_dep in zip(stops_arr, stops_arr[1:], deps_arr, deps_arr[1:]):
                if a_sid == b_sid:
                    continue
                route_stops[rid].add(a_sid)
                route_stops[rid].add(b_sid)
                dt = (b_dep - a_dep) / 60.0
                if 0.3 <= dt <= 35.0:
                    edge_samples[(rid, a_sid, b_sid)].append(dt)

        # Build route infos
        for row in routes_df.itertuples(index=False):
            rid = str(getattr(row, "route_id", ""))
            if not route_stops.get(rid):
                continue
            raw_type = str(getattr(row, "route_type", "3")).strip()
            try:
                rtype = int(raw_type)
            except ValueError:
                rtype = 3
            mode = "rail" if rtype in RAIL_ROUTE_TYPES else "bus"

            rname = (
                str(getattr(row, "route_long_name", "")).strip()
                or str(getattr(row, "route_short_name", "")).strip()
                or rid
            )
            color = str(getattr(row, "route_color", "")).strip() or "F59E0B"
            if not color.startswith("#"):
                color = f"#{color}"

            f_morn = freq_by_slot["morning"].get(rid, 1.5)
            f_day = freq_by_slot["daytime"].get(rid, 1.0)
            parsed.routes[f"{fid}:{rid}"] = GTFSRouteInfo(
                route_id=f"{fid}:{rid}",
                name=rname,
                operator=agency_name,
                mode=mode,
                color=color,
                freq_morning=f_morn,
                freq_daytime=f_day,
                stop_count=len(route_stops[rid]),
            )

        for (rid, a_sid, b_sid), dts in edge_samples.items():
            full_rid = f"{fid}:{rid}"
            if full_rid not in parsed.routes:
                continue
            dts_sorted = sorted(dts)
            med = dts_sorted[len(dts_sorted) // 2]
            parsed.edges.append(
                GTFSEdge(
                    route_id=full_rid,
                    from_stop_id=a_sid,
                    to_stop_id=b_sid,
                    ride_min=round(max(0.5, med), 2),
                )
            )

        return parsed
