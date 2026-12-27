"""Download registration-free transit open data:
  1. MLIT KSJ N02 (鉄道データ) latest nationwide GeoJSON -> Greater Tokyo rail topology
  2. GTFS-data.jp API -> Greater Tokyo public bus GTFS feeds parsed via UnifiedGTFSParser
"""

from __future__ import annotations

import heapq
import json
import math
import time
import zipfile
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Set, Tuple

import geopandas as gpd
import requests
from shapely.geometry import LineString, MultiLineString

from .gtfs_parser import ParsedGTFSFeed, UnifiedGTFSParser

USER_AGENT = "UDC2026-OpenData-Pipeline/1.0"
N02_URLS = [
    ("N02-25", "https://nlftp.mlit.go.jp/ksj/gml/data/N02/N02-25/N02-25_GML.zip"),
    ("N02-24", "https://nlftp.mlit.go.jp/ksj/gml/data/N02/N02-24/N02-24_GML.zip"),
]

# Curated mainland Greater Tokyo urban bus feeds on gtfs-data.jp (no registration required)
TARGET_GTFS_FEEDS: Set[Tuple[str, str]] = {
    ("arakawacity", "sakura"),
    ("katsushikacity", "sakura"),
    ("tachikawacity", "kururinbus"),
    ("kunitachicity", "kunikko"),
    ("akishimacity", "Abus"),
    ("keisei-transitbus", "keiseitransitbus"),
    ("matsudocity", "matsudo"),
    ("nagareyamacity", "nagareyamagreenbus"),
    ("saitamacity", "minamikucommunitybus"),
    ("saitamacity", "sakurakucommunitybus"),
    ("saitamacity", "nisikucommunitybus"),
    ("daishinto", "Radiant-City"),
}

METRO_BBOX = (35.15, 36.12, 139.05, 140.48)  # (lat_min, lat_max, lng_min, lng_max)


def haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6_371_000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _load_rail_defaults(config_path: Path) -> Dict[str, Any]:
    return json.loads(config_path.read_text(encoding="utf-8"))


_CUSTOM_LINE_DISPLAY: Dict[Tuple[str, str], str] = {
    ("横浜市", "1号線"): "横浜市営ブルーライン(1号線)",
    ("横浜市", "3号線"): "横浜市営ブルーライン(3号線)",
    ("横浜市", "4号線"): "横浜市営グリーンライン(4号線)",
    ("千葉都市モノレール", "1号線"): "千葉モノレール1号線",
    ("千葉都市モノレール", "2号線"): "千葉モノレール2号線",
    ("東京都", "荒川線"): "都電荒川線",
    ("ゆりかもめ", "東京臨海新交通臨海線"): "ゆりかもめ",
    ("埼玉新都市交通", "伊奈線"): "ニューシャトル(伊奈線)",
    ("小田急箱根", "鉄道線"): "箱根登山線",
    ("湘南モノレール", "江の島線"): "湘南モノレール",
    ("京成電鉄", "成田空港線"): "成田スカイアクセス線",
    ("東武鉄道", "野田線"): "東武アーバンパークライン",
}

_OPERATOR_PREFIX: Dict[str, str] = {
    "東日本旅客鉄道": "JR",
    "東海旅客鉄道": "JR",
    "京浜急行電鉄": "京急",
    "京成電鉄": "京成",
    "東武鉄道": "東武",
    "京王電鉄": "京王",
    "小田急電鉄": "小田急",
    "東急電鉄": "東急",
    "西武鉄道": "西武",
}


def _format_line_display_name(operator: str, line_name: str) -> str:
    exact = _CUSTOM_LINE_DISPLAY.get((operator, line_name))
    if exact:
        return exact
    prefix = _OPERATOR_PREFIX.get(operator)
    if prefix:
        if line_name.startswith(prefix):
            return line_name
        return f"{prefix}{line_name}"
    if line_name in ("本線", "空港線", "鉄道線", "1号線", "2号線", "3号線", "4号線"):
        return f"{operator} {line_name}"
    return line_name


def _resolve_line_params(
    operator: str,
    line_name: str,
    defaults: Dict[str, Any],
) -> Dict[str, Any]:
    overrides = defaults.get("line_overrides", {})
    if line_name in overrides:
        ov = overrides[line_name]
        return {
            "display_name": ov.get("display_name", line_name),
            "freq_morning": float(ov["freq_morning"]),
            "freq_daytime": float(ov["freq_daytime"]),
            "speed_kmh": float(ov["speed_kmh"]),
            "color": str(ov["color"]),
        }
    display_name = _format_line_display_name(operator, line_name)
    op_defs = defaults.get("operator_defaults", {})
    if operator in op_defs:
        op = op_defs[operator]
        return {
            "display_name": display_name,
            "freq_morning": float(op["freq_morning"]),
            "freq_daytime": float(op["freq_daytime"]),
            "speed_kmh": float(op["speed_kmh"]),
            "color": str(op["color"]),
        }
    fb = defaults.get("default_fallback", {})
    return {
        "display_name": display_name,
        "freq_morning": float(fb.get("freq_morning", 10)),
        "freq_daytime": float(fb.get("freq_daytime", 6)),
        "speed_kmh": float(fb.get("speed_kmh", 32)),
        "color": str(fb.get("color", "#64748B")),
    }


def _slug_line_id(operator: str, line_name: str) -> str:
    return f"n02_{operator}_{line_name}".replace(" ", "_").replace("・", "_")


def _iter_linestrings(geom: Any) -> List[LineString]:
    if isinstance(geom, LineString):
        return [geom]
    if isinstance(geom, MultiLineString):
        return list(geom.geoms)
    return []


def _quantize(lng: float, lat: float, step: float = 0.00025) -> Tuple[int, int]:
    return (int(round(lng / step)), int(round(lat / step)))


def download_and_extract_n02(raw_dir: Path, skip_download: bool = False) -> Path:
    """Download MLIT N02 railway GeoJSON/Shapefile archive and return extract directory."""
    for tag, url in N02_URLS:
        extract_dir = raw_dir / tag
        zip_path = raw_dir / f"{tag}_GML.zip"
        if extract_dir.exists() and any(extract_dir.rglob("*Station.geojson")):
            return extract_dir
        if zip_path.exists() and zip_path.stat().st_size > 1_000_000:
            extract_dir.mkdir(parents=True, exist_ok=True)
            with zipfile.ZipFile(zip_path, "r") as zf:
                zf.extractall(extract_dir)
            return extract_dir
        if skip_download:
            continue
        raw_dir.mkdir(parents=True, exist_ok=True)
        print(f"[N02] Downloading {tag} from {url} ...")
        resp = requests.get(url, headers={"User-Agent": USER_AGENT}, timeout=90)
        if resp.status_code == 200 and len(resp.content) > 1_000_000:
            zip_path.write_bytes(resp.content)
            extract_dir.mkdir(parents=True, exist_ok=True)
            with zipfile.ZipFile(zip_path, "r") as zf:
                zf.extractall(extract_dir)
            time.sleep(1.2)
            return extract_dir
    raise RuntimeError("Could not download or locate MLIT N02 railway data.")


def _reconstruct_line_edges(
    stations_for_line: List[Dict[str, Any]],
    sections_geoms: List[Any],
) -> Tuple[List[Tuple[int, int, float]], List[Tuple[int, int]]]:
    """Build exact station-to-station adjacency list using N02 RailroadSection track graph.

    Returns list of (idx_a, idx_b, dist_m) edges.
    """
    n = len(stations_for_line)
    if n < 2:
        return [], []

    # 1. Build quantized spatial track graph
    track_adj: Dict[Tuple[int, int], List[Tuple[Tuple[int, int], float]]] = defaultdict(list)
    v_coords: Dict[Tuple[int, int], Tuple[float, float]] = {}

    for geom in sections_geoms:
        for ls in _iter_linestrings(geom):
            coords = list(ls.coords)
            for a, b in zip(coords, coords[1:]):
                qa = _quantize(a[0], a[1])
                qb = _quantize(b[0], b[1])
                if qa == qb:
                    continue
                v_coords[qa] = (a[1], a[0])
                v_coords[qb] = (b[1], b[0])
                d = haversine_m(a[1], a[0], b[1], b[0])
                track_adj[qa].append((qb, d))
                track_adj[qb].append((qa, d))

    # 2. Snap each station centroid to nearest track vertex within 500m
    vertices = list(v_coords.items())
    station_to_v: Dict[int, Tuple[int, int]] = {}
    v_to_stations: Dict[Tuple[int, int], List[int]] = defaultdict(list)

    if vertices:
        for idx, st in enumerate(stations_for_line):
            slat, slng = st["lat"], st["lng"]
            best_v = None
            best_d = 500.0
            for qv, (vlat, vlng) in vertices:
                if abs(vlat - slat) > 0.006 or abs(vlng - slng) > 0.006:
                    continue
                d = haversine_m(slat, slng, vlat, vlng)
                if d < best_d:
                    best_d = d
                    best_v = qv
            if best_v is not None:
                station_to_v[idx] = best_v
                v_to_stations[best_v].append(idx)

    # 3. Bounded Dijkstra from each snapped station, stopping when hitting another station
    edge_map: Dict[Tuple[int, int], float] = {}
    for start_idx, start_v in station_to_v.items():
        # Direct co-snapped stations
        for other in v_to_stations[start_v]:
            if other != start_idx:
                pair = (min(start_idx, other), max(start_idx, other))
                edge_map[pair] = min(edge_map.get(pair, 1e9), 200.0)

        pq: List[Tuple[float, Tuple[int, int]]] = [(0.0, start_v)]
        visited: Dict[Tuple[int, int], float] = {start_v: 0.0}
        while pq:
            dist, u = heapq.heappop(pq)
            if dist > 20_000.0 or dist > visited.get(u, 1e12):
                continue
            if u != start_v and u in v_to_stations:
                for hit_idx in v_to_stations[u]:
                    if hit_idx != start_idx:
                        pair = (min(start_idx, hit_idx), max(start_idx, hit_idx))
                        if dist < edge_map.get(pair, 1e12):
                            edge_map[pair] = dist
                # Stop expanding past an intermediate station
                continue
            for nxt, w in track_adj[u]:
                nd = dist + w
                if nd < visited.get(nxt, 1e12):
                    visited[nxt] = nd
                    heapq.heappush(pq, (nd, nxt))

    # 4. Stitch disconnected components (gaps < 5km) via Union-Find MST
    parent = list(range(n))

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: int, b: int) -> None:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb

    for (a, b) in edge_map:
        union(a, b)

    # Candidate fallback pairs for remaining components
    if len({find(i) for i in range(n)}) > 1:
        candidates: List[Tuple[float, int, int]] = []
        for i in range(n):
            for j in range(i + 1, n):
                if find(i) == find(j):
                    continue
                d = haversine_m(
                    stations_for_line[i]["lat"],
                    stations_for_line[i]["lng"],
                    stations_for_line[j]["lat"],
                    stations_for_line[j]["lng"],
                )
                if d <= 5_500.0:
                    candidates.append((d, i, j))
        candidates.sort()
        for d, i, j in candidates:
            if find(i) != find(j):
                union(i, j)
                edge_map[(i, j)] = d

    edges = [(a, b, dist_m) for (a, b), dist_m in edge_map.items()]
    return edges, [(a, b) for a, b, _ in edges]


def _order_line_stations(n: int, adj_pairs: List[Tuple[int, int]]) -> List[int]:
    """Order stations linearly for clean polyline rendering in lines.json."""
    if n <= 2 or not adj_pairs:
        return list(range(n))
    adj: Dict[int, List[int]] = defaultdict(list)
    for a, b in adj_pairs:
        adj[a].append(b)
        adj[b].append(a)

    # Start from a degree-1 endpoint (or vertex 0 for loops)
    start = next((i for i in range(n) if len(adj[i]) == 1), 0)
    visited: Set[int] = set()
    order: List[int] = []
    stack = [start]
    while stack:
        u = stack.pop()
        if u in visited:
            continue
        visited.add(u)
        order.append(u)
        for v in adj[u]:
            if v not in visited:
                stack.append(v)
    # Append any isolated nodes
    for i in range(n):
        if i not in visited:
            order.append(i)
    return order


def load_n02_rail_network(
    raw_dir: Path,
    rail_defaults_path: Path,
    skip_download: bool = False,
) -> Dict[str, Any]:
    """Download, filter, and reconstruct Greater Tokyo N02 rail network."""
    extract_dir = download_and_extract_n02(raw_dir, skip_download=skip_download)
    defaults = _load_rail_defaults(rail_defaults_path)

    # Prefer UTF-8 GeoJSON files (verified zero mojibake)
    station_files = sorted(extract_dir.rglob("UTF-8/*Station.geojson")) or sorted(
        extract_dir.rglob("*Station.geojson")
    )
    section_files = sorted(extract_dir.rglob("UTF-8/*RailroadSection.geojson")) or sorted(
        extract_dir.rglob("*RailroadSection.geojson")
    )
    if not station_files or not section_files:
        raise FileNotFoundError(f"N02 GeoJSON files missing under {extract_dir}")

    st_gdf = gpd.read_file(station_files[0]).to_crs(epsg=4326)
    sec_gdf = gpd.read_file(section_files[0]).to_crs(epsg=4326)

    lat_min, lat_max, lng_min, lng_max = METRO_BBOX

    # Exclude Shinkansen (N02_002 == '1' or 新幹線 in name) and cable cars/ropeways
    def _keep_row(df: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
        m = df["N02_002"].astype(str).isin(["2", "3", "4", "5"])
        m &= ~df["N02_003"].astype(str).str.contains("新幹線|ケーブル|ロープウェイ|鋼索|リフト", na=False)
        m &= ~df["N02_004"].astype(str).str.contains("貨物", na=False)
        return df[m].copy()

    st_gdf = _keep_row(st_gdf)
    sec_gdf = _keep_row(sec_gdf)

    # Compute centroids cleanly using local projected CRS (EPSG:6677 Japan Plane Rectangular IX)
    st_centroids = st_gdf.geometry.to_crs(epsg=6677).centroid.to_crs(epsg=4326)
    st_gdf["lat"] = st_centroids.y
    st_gdf["lng"] = st_centroids.x
    st_gdf = st_gdf[
        (st_gdf["lat"] >= lat_min)
        & (st_gdf["lat"] <= lat_max)
        & (st_gdf["lng"] >= lng_min)
        & (st_gdf["lng"] <= lng_max)
    ].copy()

    # Clip sections to metro bbox using geometry bounds
    sec_bounds = sec_gdf.geometry.bounds
    sec_gdf = sec_gdf[
        (sec_bounds["maxy"] >= lat_min)
        & (sec_bounds["miny"] <= lat_max)
        & (sec_bounds["maxx"] >= lng_min)
        & (sec_bounds["minx"] <= lng_max)
    ].copy()

    # Group stations by (operator, line_name, station_group_id N02_005g, station_name)
    # Using N02_005g prevents same-name station collisions (e.g., 霞ヶ関 Tokyo vs Kawagoe, 小川町 Tokyo vs Saitama, 入谷 Taito vs Zama)
    st_gdf["group_id"] = st_gdf["N02_005g"].astype(str)
    st_grouped = (
        st_gdf.groupby(["N02_004", "N02_003", "group_id", "N02_005"], as_index=False)
        .agg({"lat": "mean", "lng": "mean"})
    )

    sec_by_line: Dict[Tuple[str, str], List[Any]] = defaultdict(list)
    for row in sec_gdf.itertuples(index=False):
        sec_by_line[(str(row.N02_004), str(row.N02_003))].append(row.geometry)

    featured_names = set(defaults.get("featured_lines", []))
    lines_data: List[Dict[str, Any]] = []
    all_stations_agg: Dict[str, Dict[str, Any]] = {}

    for (operator, line_name), grp in st_grouped.groupby(["N02_004", "N02_003"]):
        if len(grp) < 2:
            continue
        params = _resolve_line_params(str(operator), str(line_name), defaults)
        line_id = _slug_line_id(str(operator), str(line_name))
        stations_list = [
            {
                "gid": str(r.group_id),
                "name": str(r.N02_005),
                "lat": float(r.lat),
                "lng": float(r.lng),
            }
            for r in grp.itertuples(index=False)
        ]

        edges, adj_pairs = _reconstruct_line_edges(
            stations_list, sec_by_line.get((str(operator), str(line_name)), [])
        )
        if not edges:
            continue

        speed_kmh = params["speed_kmh"]
        line_edges = []
        for a_idx, b_idx, dist_m in edges:
            ride_min = round(max(1.2, (dist_m / 1000.0) / speed_kmh * 60.0), 2)
            line_edges.append(
                {
                    "from": stations_list[a_idx]["gid"],
                    "to": stations_list[b_idx]["gid"],
                    "dist_m": round(dist_m, 1),
                    "ride_min": ride_min,
                }
            )

        order = _order_line_stations(len(stations_list), adj_pairs)
        ordered_stations = [stations_list[i] for i in order]

        for st in ordered_stations:
            sgid = st["gid"]
            sname = st["name"]
            if sgid not in all_stations_agg:
                all_stations_agg[sgid] = {
                    "gid": sgid,
                    "name": sname,
                    "lats": [st["lat"]],
                    "lngs": [st["lng"]],
                    "line_ids": [line_id],
                }
            else:
                all_stations_agg[sgid]["lats"].append(st["lat"])
                all_stations_agg[sgid]["lngs"].append(st["lng"])
                if line_id not in all_stations_agg[sgid]["line_ids"]:
                    all_stations_agg[sgid]["line_ids"].append(line_id)

        lines_data.append(
            {
                "id": line_id,
                "raw_name": str(line_name),
                "name": params["display_name"],
                "operator": str(operator),
                "freq_morning": params["freq_morning"],
                "freq_daytime": params["freq_daytime"],
                "speed_kmh": speed_kmh,
                "color": params["color"],
                "is_featured": str(line_name) in featured_names,
                "stations": ordered_stations,
                "edges": line_edges,
            }
        )

    # Ensure zero duplicate display names across all loaded lines
    name_counts: Dict[str, int] = defaultdict(int)
    for l in lines_data:
        name_counts[l["name"]] += 1
    for l in lines_data:
        if name_counts[l["name"]] > 1:
            l["name"] = f"{l['name']}({l['operator']})"

    stations_out = {
        sgid: {
            "gid": sgid,
            "name": v["name"],
            "lat": round(sum(v["lats"]) / len(v["lats"]), 5),
            "lng": round(sum(v["lngs"]) / len(v["lngs"]), 5),
            "line_ids": v["line_ids"],
        }
        for sgid, v in all_stations_agg.items()
    }

    print(
        f"[N02] Loaded {len(lines_data)} Greater Tokyo rail lines, "
        f"{len(stations_out)} unique stations, "
        f"{sum(len(l['edges']) for l in lines_data)} track edges."
    )
    return {
        "lines": lines_data,
        "stations": stations_out,
        "major_express_hubs": list(defaults.get("major_express_hubs", [])),
    }


def download_and_parse_gtfs_feeds(
    raw_gtfs_dir: Path,
    skip_download: bool = False,
) -> List[ParsedGTFSFeed]:
    """Download registration-free Greater Tokyo GTFS feeds from gtfs-data.jp and parse all zips."""
    raw_gtfs_dir.mkdir(parents=True, exist_ok=True)
    parser = UnifiedGTFSParser()

    if not skip_download:
        for pref in (13, 14, 11, 12):
            try:
                resp = requests.get(
                    f"https://api.gtfs-data.jp/v2/files?pref={pref}",
                    headers={"User-Agent": USER_AGENT},
                    timeout=15,
                )
                if resp.status_code != 200:
                    continue
                items = resp.json().get("body", [])
                for item in items:
                    org = str(item.get("organization_id", ""))
                    fid = str(item.get("feed_id", ""))
                    url = str(item.get("file_url", ""))
                    if (org, fid) not in TARGET_GTFS_FEEDS or not url:
                        continue
                    out_zip = raw_gtfs_dir / f"{org}_{fid}.zip"
                    if out_zip.exists() and out_zip.stat().st_size > 1_000:
                        continue
                    r_zip = requests.get(url, headers={"User-Agent": USER_AGENT}, timeout=30)
                    if r_zip.status_code == 200 and len(r_zip.content) > 1_000:
                        out_zip.write_bytes(r_zip.content)
                        print(f"  [GTFS] Downloaded {out_zip.name} ({len(r_zip.content)//1024} KB)")
                    time.sleep(1.0)
                time.sleep(1.0)
            except Exception as exc:
                print(f"  [GTFS] warn pref={pref}: {exc}")

    # Parse every GTFS zip in raw_gtfs_dir (also automatically picks up future ODPT rail GTFS zips!)
    feeds: List[ParsedGTFSFeed] = []
    for zp in sorted(raw_gtfs_dir.glob("*.zip")):
        try:
            feed = parser.parse_zip(zp, feed_id=zp.stem)
            if feed.routes and feed.stops:
                feeds.append(feed)
        except Exception as exc:
            print(f"  [GTFS] parse error {zp.name}: {exc}")

    total_routes = sum(len(f.routes) for f in feeds)
    total_stops = sum(len(f.stops) for f in feeds)
    print(f"[GTFS] Parsed {len(feeds)} feed(s): {total_routes} routes, {total_stops} stops.")
    return feeds
