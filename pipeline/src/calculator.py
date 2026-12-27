"""Effective travel time routing, OLS regression, and H3 isochrone generation."""

from __future__ import annotations

import math
from typing import Any, Dict, List, Set, Tuple

import h3
import networkx as nx
import numpy as np
from scipy.interpolate import griddata
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from shapely.geometry import LineString
from sklearn.linear_model import LinearRegression

from .config import (
    DEFAULT_TRANSFER_PENALTY_MIN,
    ISOCHRONE_THRESHOLDS,
    TRANSFER_WALK_MIN,
    WALK_DETOUR_FACTOR,
    WALK_SPEED_M_PER_MIN,
)


def build_reference_graph(
    rail_lines: List[Dict[str, Any]],
    timeslot: str,
    transfer_penalty_min: float = DEFAULT_TRANSFER_PENALTY_MIN,
) -> nx.DiGraph:
    """Build a line-expanded directed graph for accurate wait & transfer tracking.

    Node types:
      - ("__START__", station_name): virtual origin node; boarding has NO transfer penalty
      - ("__END__", station_name): virtual destination node; alighting has NO transfer penalty
      - (station_name, line_id): riding on `line_id` at `station_name`
      - ("__HUB__", station_name): inter-line transfer hub; entering applies walk + penalty
    """
    freq_key = "freq_morning" if timeslot == "morning" else "freq_daytime"
    graph = nx.DiGraph()

    for line in rail_lines:
        lid = line["id"]
        freq = float(line[freq_key])
        wait_min = 30.0 / max(freq, 0.5)
        stations = line["stations"]

        # In-vehicle ride edges (bidirectional)
        for i in range(1, len(stations)):
            prev_name, _, _, _ = stations[i - 1]
            curr_name, _, _, ride_min = stations[i]
            na = (prev_name, lid)
            nb = (curr_name, lid)
            graph.add_edge(na, nb, weight=ride_min, ride_min=ride_min, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=lid)
            graph.add_edge(nb, na, weight=ride_min, ride_min=ride_min, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=lid)

        # Close loop for circular lines (e.g. JR Yamanote)
        if line.get("is_loop") and len(stations) > 2:
            first_name = stations[0][0]
            last_name = stations[-1][0]
            close_min = float(line.get("loop_close_min", 3.0))
            na = (last_name, lid)
            nb = (first_name, lid)
            graph.add_edge(na, nb, weight=close_min, ride_min=close_min, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=lid)
            graph.add_edge(nb, na, weight=close_min, ride_min=close_min, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=lid)

        # Connect stations to start, end, and transfer hubs
        for name, _, _, _ in stations:
            lnode = (name, lid)
            start_node = ("__START__", name)
            end_node = ("__END__", name)
            hub_node = ("__HUB__", name)

            # Initial boarding: expected wait only
            graph.add_edge(
                start_node,
                lnode,
                weight=wait_min,
                ride_min=0.0,
                wait_min=wait_min,
                transfer_min=0.0,
                kind="board_start",
                line_id=lid,
            )
            # Final alighting: zero penalty
            graph.add_edge(
                lnode,
                end_node,
                weight=0.0,
                ride_min=0.0,
                wait_min=0.0,
                transfer_min=0.0,
                kind="alight_end",
                line_id=lid,
            )
            # Transfer exit from line to hub
            graph.add_edge(
                lnode,
                hub_node,
                weight=TRANSFER_WALK_MIN + transfer_penalty_min,
                ride_min=0.0,
                wait_min=0.0,
                transfer_min=TRANSFER_WALK_MIN + transfer_penalty_min,
                kind="transfer_exit",
                line_id=lid,
            )
            # Transfer entry from hub to new line: adds destination line expected wait
            graph.add_edge(
                hub_node,
                lnode,
                weight=wait_min,
                ride_min=0.0,
                wait_min=0.0,
                transfer_min=wait_min,
                kind="transfer_enter",
                line_id=lid,
            )

    return graph


def compute_station_routes_to_destination(
    graph: nx.DiGraph,
    dest_station: str,
    station_names: List[str],
) -> Dict[str, Dict[str, Any]]:
    """Compute shortest effective transit route from every station to `dest_station`.

    Uses a single reverse Dijkstra from `("__END__", dest_station)` for speed and exactness.
    """
    target = ("__END__", dest_station)
    if target not in graph:
        raise ValueError(f"Destination station '{dest_station}' not found in transit graph.")

    rev = graph.reverse(copy=False)
    lengths, paths = nx.single_source_dijkstra(rev, target, weight="weight")

    results: Dict[str, Dict[str, Any]] = {}
    for sname in station_names:
        if sname == dest_station:
            results[sname] = {
                "t_wait": 0.0,
                "t_ride": 0.0,
                "t_transfer": 0.0,
                "transfer_count": 0,
                "used_lines": [],
            }
            continue

        start_node = ("__START__", sname)
        if start_node not in paths:
            continue

        # Reverse path back to origin -> destination
        fwd_path = list(reversed(paths[start_node]))
        t_wait = 0.0
        t_ride = 0.0
        t_transfer = 0.0
        transfer_count = 0
        used_lines: List[str] = []

        for u, v in zip(fwd_path, fwd_path[1:]):
            edge = graph.edges[u, v]
            kind = edge["kind"]
            lid = edge["line_id"]
            if kind == "board_start":
                t_wait += edge["wait_min"]
                if lid not in used_lines:
                    used_lines.append(lid)
            elif kind == "ride":
                t_ride += edge["ride_min"]
                if lid not in used_lines:
                    used_lines.append(lid)
            elif kind == "transfer_exit":
                t_transfer += edge["transfer_min"]
                transfer_count += 1
            elif kind == "transfer_enter":
                t_transfer += edge["transfer_min"]
                if lid not in used_lines:
                    used_lines.append(lid)

        results[sname] = {
            "t_wait": round(t_wait, 1),
            "t_ride": round(t_ride, 1),
            "t_transfer": round(t_transfer, 1),
            "transfer_count": transfer_count,
            "used_lines": used_lines,
        }
    return results


def compute_walk_time_min(distance_m: float) -> float:
    """Walk time in minutes = distance / 80m/min * 1.3 detour factor."""
    return round((distance_m / WALK_SPEED_M_PER_MIN) * WALK_DETOUR_FACTOR, 1)


def fit_regression_and_score(cells: List[Dict[str, Any]]) -> Tuple[Dict[str, float], List[Dict[str, Any]]]:
    """Fit OLS ln(Price) = alpha + beta * T_eff and annotate cells."""
    x = np.array([[c["t_eff"]] for c in cells], dtype=float)
    y = np.log(np.array([c["land_price"] for c in cells], dtype=float))

    model = LinearRegression()
    model.fit(x, y)
    alpha = float(model.intercept_)
    beta = float(model.coef_[0])
    r2 = float(model.score(x, y))

    for c in cells:
        theo = math.exp(alpha + beta * c["t_eff"])
        theo_rounded = int(round(theo / 100.0) * 100)
        score = ((theo - c["land_price"]) / theo) * 100.0
        c["theoretical_price"] = theo_rounded
        c["undervalued_score"] = round(score, 1)

    regression = {
        "alpha": round(alpha, 4),
        "beta": round(beta, 5),
        "r2": round(r2, 4),
    }
    return regression, cells


def _chaikin_smooth(pts: List[Tuple[float, float]], iterations: int = 2) -> List[Tuple[float, float]]:
    if len(pts) < 3:
        return pts
    is_closed = math.hypot(pts[0][0] - pts[-1][0], pts[0][1] - pts[-1][1]) < 1e-6
    cur = pts[:-1] if is_closed else list(pts)
    for _ in range(iterations):
        n = len(cur)
        if n < 3:
            break
        nxt: List[Tuple[float, float]] = []
        if not is_closed:
            nxt.append(cur[0])
        for i in range(n if is_closed else n - 1):
            p0 = cur[i]
            p1 = cur[(i + 1) % n]
            nxt.append((0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]))
            nxt.append((0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]))
        if not is_closed:
            nxt.append(cur[-1])
        cur = nxt
    if is_closed and cur:
        cur.append(cur[0])
    return cur


def _marching_squares_segments(
    grid: np.ndarray,
    xs: np.ndarray,
    ys: np.ndarray,
    level: float,
) -> List[Tuple[Tuple[float, float], Tuple[float, float]]]:
    """Pure-NumPy/Python Marching Squares segment extractor."""
    ny, nx_ = grid.shape
    segs: List[Tuple[Tuple[float, float], Tuple[float, float]]] = []

    def interp(v0: float, v1: float, c0: float, c1: float) -> float:
        denom = v1 - v0
        if abs(denom) < 1e-9:
            return 0.5 * (c0 + c1)
        t = (level - v0) / denom
        if t < 0.0:
            t = 0.0
        elif t > 1.0:
            t = 1.0
        return c0 + t * (c1 - c0)

    # Edge table mapping 4-bit mask (bl=1, br=2, tr=4, tl=8) to pairs of edges (0=B,1=R,2=T,3=L)
    edge_table: Dict[int, List[Tuple[int, int]]] = {
        1: [(3, 0)],
        2: [(0, 1)],
        3: [(3, 1)],
        4: [(1, 2)],
        5: [(3, 2), (0, 1)],
        6: [(0, 2)],
        7: [(3, 2)],
        8: [(2, 3)],
        9: [(2, 0)],
        10: [(2, 1), (0, 3)],
        11: [(2, 1)],
        12: [(1, 3)],
        13: [(1, 0)],
        14: [(0, 3)],
    }

    for j in range(ny - 1):
        y0 = float(ys[j])
        y1 = float(ys[j + 1])
        row0 = grid[j]
        row1 = grid[j + 1]
        for i in range(nx_ - 1):
            vbl = float(row0[i])
            vbr = float(row0[i + 1])
            vtr = float(row1[i + 1])
            vtl = float(row1[i])
            # Skip unmasked boundary cells touching fill value
            if vbl >= 900.0 or vbr >= 900.0 or vtr >= 900.0 or vtl >= 900.0:
                continue
            mask = 0
            if vbl <= level:
                mask |= 1
            if vbr <= level:
                mask |= 2
            if vtr <= level:
                mask |= 4
            if vtl <= level:
                mask |= 8
            if mask == 0 or mask == 15:
                continue
            x0 = float(xs[i])
            x1 = float(xs[i + 1])
            pts = (
                (interp(vbl, vbr, x0, x1), y0),  # 0: bottom
                (x1, interp(vbr, vtr, y0, y1)),  # 1: right
                (interp(vtl, vtr, x0, x1), y1),  # 2: top
                (x0, interp(vbl, vtl, y0, y1)),  # 3: left
            )
            for ea, eb in edge_table[mask]:
                segs.append((pts[ea], pts[eb]))
    return segs


def _chain_segments(
    segs: List[Tuple[Tuple[float, float], Tuple[float, float]]],
    tol: float = 1e-5,
) -> List[List[Tuple[float, float]]]:
    """Chain disconnected line segments into continuous polylines."""
    if not segs:
        return []

    def qkey(pt: Tuple[float, float]) -> Tuple[int, int]:
        return (int(round(pt[0] / tol)), int(round(pt[1] / tol)))

    adj: Dict[Tuple[int, int], List[Tuple[int, int]]] = {}
    for idx, (a, b) in enumerate(segs):
        ka, kb = qkey(a), qkey(b)
        adj.setdefault(ka, []).append((idx, 0))
        adj.setdefault(kb, []).append((idx, 1))

    used = [False] * len(segs)
    polylines: List[List[Tuple[float, float]]] = []

    for start_idx in range(len(segs)):
        if used[start_idx]:
            continue
        used[start_idx] = True
        a, b = segs[start_idx]
        line = [a, b]

        # Extend forward
        while True:
            tail_k = qkey(line[-1])
            found = None
            for s_idx, end_flag in adj.get(tail_k, ()):
                if not used[s_idx]:
                    found = (s_idx, end_flag)
                    break
            if found is None:
                break
            s_idx, end_flag = found
            used[s_idx] = True
            sa, sb = segs[s_idx]
            line.append(sb if end_flag == 0 else sa)

        # Extend backward
        while True:
            head_k = qkey(line[0])
            found = None
            for s_idx, end_flag in adj.get(head_k, ()):
                if not used[s_idx]:
                    found = (s_idx, end_flag)
                    break
            if found is None:
                break
            s_idx, end_flag = found
            used[s_idx] = True
            sa, sb = segs[s_idx]
            line.insert(0, sb if end_flag == 0 else sa)

        polylines.append(line)
    return polylines


def build_isochrones_geojson(cells: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Build smooth topographic contour LineStrings (15, 30, 45, 60 min) via grid interpolation + Marching Squares."""
    valid = [
        c for c in cells
        if "lat" in c and "lng" in c and math.isfinite(float(c["t_eff"]))
    ]
    if len(valid) < 10:
        return {"type": "FeatureCollection", "features": []}

    lngs = np.array([float(c["lng"]) for c in valid], dtype=float)
    lats = np.array([float(c["lat"]) for c in valid], dtype=float)
    vals = np.array([float(c["t_eff"]) for c in valid], dtype=float)

    pad = 0.025
    x_min, x_max = float(lngs.min()) - pad, float(lngs.max()) + pad
    y_min, y_max = float(lats.min()) - pad, float(lats.max()) + pad

    grid_n = 140
    xs = np.linspace(x_min, x_max, grid_n)
    ys = np.linspace(y_min, y_max, grid_n)
    gx, gy = np.meshgrid(xs, ys)

    # Linear interpolation inside convex hull, nearest fill outside for smooth Gaussian filtering
    zi_lin = griddata((lngs, lats), vals, (gx, gy), method="linear")
    zi_near = griddata((lngs, lats), vals, (gx, gy), method="nearest")
    zi = np.where(np.isnan(zi_lin), zi_near, zi_lin)
    zi = gaussian_filter(zi, sigma=0.95)

    # Mask far-from-data grid nodes (e.g. Tokyo Bay / outside Greater Tokyo coverage)
    tree = cKDTree(np.column_stack((lngs, lats)))
    dists, _ = tree.query(np.column_stack((gx.ravel(), gy.ravel())))
    far_mask = dists.reshape(gx.shape) > 0.024
    zi[far_mask] = 999.0

    features: List[Dict[str, Any]] = []
    for minutes in ISOCHRONE_THRESHOLDS:
        qualifying_count = int(np.sum(vals <= minutes))
        if qualifying_count == 0:
            continue
        segs = _marching_squares_segments(zi, xs, ys, float(minutes))
        polylines = _chain_segments(segs)
        for line in polylines:
            if len(line) < 4:
                continue
            ls_raw = LineString(line)
            min_len = 0.008 if minutes <= 15 else 0.015
            if ls_raw.length < min_len:
                continue
            smoothed_pts = _chaikin_smooth(line, iterations=2)
            ls_simp = LineString(smoothed_pts).simplify(0.0007, preserve_topology=False)
            coords = [[round(float(x), 4), round(float(y), 4)] for x, y in ls_simp.coords]
            if len(coords) < 4:
                continue
            features.append(
                {
                    "type": "Feature",
                    "properties": {
                        "minutes": minutes,
                        "label": f"{minutes}分",
                        "cell_count": qualifying_count,
                    },
                    "geometry": {
                        "type": "LineString",
                        "coordinates": coords,
                    },
                }
            )
    return {"type": "FeatureCollection", "features": features}


def _round_coords(obj: Any, digits: int) -> Any:
    if isinstance(obj, (int, float)):
        return round(float(obj), digits)
    if isinstance(obj, (list, tuple)):
        return [_round_coords(item, digits) for item in obj]
    return obj
