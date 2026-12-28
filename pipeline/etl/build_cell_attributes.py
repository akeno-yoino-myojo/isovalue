#!/usr/bin/env python3
"""
Build enriched cell attributes (Population, Demographics, Ridership, Elevation, Flood Hazard)
from registration-free Japanese official open data sources for all H3 Res-8 cells.

Sources:
1. 国土数値情報 500mメッシュ別将来推計人口（H30推計）: m500h30-18 (pref 11, 12, 13, 14)
2. 国土数値情報 駅別乗降客数（S12-24、令和6年公開）: S12-24_GML.zip
3. 国土地理院 公式標高タイル（DEM dem_png, zoom 12）
4. 国土地理院 重ねるハザードマップ 洪水浸水想定 L2（01_flood_l2_shinsuishin_data, zoom 12）

Output:
  frontend/public/data/cell_attributes.json
"""

from __future__ import annotations

import concurrent.futures
import json
import math
import re
import struct
import time
import urllib.error
import urllib.request
import zipfile
import zlib
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import geopandas as gpd
import h3
import numpy as np
import requests
from scipy.spatial import cKDTree

ROOT = Path(__file__).resolve().parents[2]
RAW_DIR = ROOT / "pipeline" / "raw"
POP_DIR = RAW_DIR / "population"
RIDERSHIP_DIR = RAW_DIR / "ridership"
DEM_DIR = RAW_DIR / "gsi_dem_z12"
FLOOD_DIR = RAW_DIR / "gsi_flood_z12"
GRID_JSON = ROOT / "frontend" / "public" / "data" / "grid_tokyo_morning.json"
OUT_JSON = ROOT / "frontend" / "public" / "data" / "cell_attributes.json"

PREFECTURES = ["11", "12", "13", "14"]
POP_URL_TMPL = (
    "https://nlftp.mlit.go.jp/ksj/gml/data/m500h30/m500h30-18/"
    "500m_mesh_suikei_2018_shape_{pref}.zip"
)
S12_URL = "https://nlftp.mlit.go.jp/ksj/gml/data/S12/S12-24/S12-24_GML.zip"
GSI_DEM_URL_TMPL = "https://cyberjapandata.gsi.go.jp/xyz/dem_png/{z}/{x}/{y}.png"
GSI_FLOOD_URL_TMPL = (
    "https://disaportaldata.gsi.go.jp/raster/01_flood_l2_shinsuishin_data/{z}/{x}/{y}.png"
)

METRO_BBOX = (35.15, 36.12, 139.05, 140.48)
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; IsoValueUDC2026/1.0)"}

# Official GSI Flood Depth L2 Palette (rank 1..5)
FLOOD_PALETTE = np.array(
    [
        [247, 245, 169],  # 1: <0.5m (#F7F5A9)
        [255, 216, 192],  # 2: 0.5-3.0m (#FFD8C0)
        [255, 183, 183],  # 3: 3.0-5.0m (#FFB7B7)
        [255, 145, 145],  # 4: 5.0-10.0m (#FF9191)
        [242, 133, 201],  # 5: >=10.0m (#F285C9)
    ],
    dtype=np.float32,
)
FLOOD_PALETTE_ALT5 = np.array([220, 122, 220], dtype=np.float32)  # #DC7ADC >=20m


# ---------------------------------------------------------------------------
# Pure-Python PNG Decoder (no Pillow dependency)
# ---------------------------------------------------------------------------
def _paeth(a: np.ndarray, b: np.ndarray, c: np.ndarray) -> np.ndarray:
    a_i = a.astype(np.int16)
    b_i = b.astype(np.int16)
    c_i = c.astype(np.int16)
    p = a_i + b_i - c_i
    pa = np.abs(p - a_i)
    pb = np.abs(p - b_i)
    pc = np.abs(p - c_i)
    out = np.where((pa <= pb) & (pa <= pc), a, np.where(pb <= pc, b, c))
    return out.astype(np.uint8)


def decode_png_rgba(raw_bytes: bytes) -> Optional[np.ndarray]:
    """Decode non-interlaced 8-bit PNG (RGB/RGBA/Palette/Gray) into (H, W, 4) uint8 RGBA."""
    if not raw_bytes or raw_bytes[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    pos = 8
    width = height = bit_depth = color_type = interlace = 0
    idat = bytearray()
    plte = None
    trns = None
    while pos + 8 <= len(raw_bytes):
        length = struct.unpack(">I", raw_bytes[pos : pos + 4])[0]
        ctype = raw_bytes[pos + 4 : pos + 8]
        cdata = raw_bytes[pos + 8 : pos + 8 + length]
        pos += 12 + length
        if ctype == b"IHDR":
            width, height, bit_depth, color_type, _comp, _flt, interlace = struct.unpack(
                ">IIBBBBB", cdata
            )
            if bit_depth != 8 or interlace != 0:
                return None
        elif ctype == b"PLTE":
            plte = np.frombuffer(cdata, dtype=np.uint8).reshape(-1, 3)
        elif ctype == b"tRNS":
            trns = np.frombuffer(cdata, dtype=np.uint8)
        elif ctype == b"IDAT":
            idat.extend(cdata)
        elif ctype == b"IEND":
            break

    if width == 0 or height == 0:
        return None

    channels = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}.get(color_type)
    if channels is None:
        return None

    decompressed = zlib.decompress(bytes(idat))
    stride = width * channels
    expected = height * (1 + stride)
    if len(decompressed) < expected:
        return None

    raw = np.frombuffer(decompressed[:expected], dtype=np.uint8).reshape(height, 1 + stride)
    img = np.zeros((height, stride), dtype=np.uint8)
    bpp = channels

    for y in range(height):
        flt = raw[y, 0]
        row = raw[y, 1:].astype(np.uint16)
        prev = img[y - 1].astype(np.uint16) if y > 0 else np.zeros(stride, dtype=np.uint16)
        if flt == 0:
            img[y] = row.astype(np.uint8)
        elif flt == 1:  # Sub
            out = np.empty(stride, dtype=np.uint8)
            for i in range(stride):
                left = int(out[i - bpp]) if i >= bpp else 0
                out[i] = (int(row[i]) + left) & 0xFF
            img[y] = out
        elif flt == 2:  # Up
            img[y] = ((row + prev) & 0xFF).astype(np.uint8)
        elif flt == 3:  # Average
            out = np.empty(stride, dtype=np.uint8)
            for i in range(stride):
                left = int(out[i - bpp]) if i >= bpp else 0
                up = int(prev[i])
                out[i] = (int(row[i]) + ((left + up) >> 1)) & 0xFF
            img[y] = out
        elif flt == 4:  # Paeth
            out = np.empty(stride, dtype=np.uint8)
            for i in range(stride):
                a = int(out[i - bpp]) if i >= bpp else 0
                b = int(prev[i])
                c = int(prev[i - bpp]) if i >= bpp else 0
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                pr = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                out[i] = (int(row[i]) + pr) & 0xFF
            img[y] = out
        else:
            return None

    arr = img.reshape(height, width, channels)
    rgba = np.empty((height, width, 4), dtype=np.uint8)
    if color_type == 6:
        return arr
    if color_type == 2:
        rgba[:, :, :3] = arr
        rgba[:, :, 3] = 255
        return rgba
    if color_type == 3 and plte is not None:
        idx = arr[:, :, 0]
        rgba[:, :, :3] = plte[idx]
        if trns is not None:
            alpha_lut = np.full(len(plte), 255, dtype=np.uint8)
            alpha_lut[: len(trns)] = trns
            rgba[:, :, 3] = alpha_lut[idx]
        else:
            rgba[:, :, 3] = 255
        return rgba
    if color_type == 0:
        rgba[:, :, 0] = arr[:, :, 0]
        rgba[:, :, 1] = arr[:, :, 0]
        rgba[:, :, 2] = arr[:, :, 0]
        rgba[:, :, 3] = 255
        return rgba
    if color_type == 4:
        rgba[:, :, 0] = arr[:, :, 0]
        rgba[:, :, 1] = arr[:, :, 0]
        rgba[:, :, 2] = arr[:, :, 0]
        rgba[:, :, 3] = arr[:, :, 1]
        return rgba
    return None


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def download_file(url: str, dest: Path, sleep_sec: float = 0.0) -> bool:
    if dest.exists() and dest.stat().st_size > 0:
        return True
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        r = requests.get(url, headers=HEADERS, timeout=60, stream=True)
        if r.status_code == 404:
            return False
        r.raise_for_status()
        tmp = dest.with_suffix(dest.suffix + ".tmp")
        with open(tmp, "wb") as f:
            for chunk in r.iter_content(chunk_size=131072):
                if chunk:
                    f.write(chunk)
        tmp.replace(dest)
        if sleep_sec > 0:
            time.sleep(sleep_sec)
        return True
    except Exception as exc:
        print(f"  [WARN] Download failed for {url}: {exc}")
        return False


def safe_unzip(zip_path: Path, out_dir: Path) -> None:
    marker = out_dir / ".extracted"
    if marker.exists():
        return
    out_dir.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(zip_path, "r") as zf:
        for info in zf.infolist():
            name = info.filename
            if info.flag_bits & 0x800 == 0:
                try:
                    name = name.encode("cp437").decode("cp932")
                except Exception:
                    pass
            target = out_dir / name
            if info.is_dir():
                target.mkdir(parents=True, exist_ok=True)
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                with zf.open(info) as src, open(target, "wb") as dst:
                    dst.write(src.read())
    marker.write_text("ok", encoding="utf-8")


def latlng_to_tile_px(lat: float, lng: float, z: int) -> Tuple[int, int, int, int]:
    n = 2 ** z
    x_float = (lng + 180.0) / 360.0 * n
    lat_rad = math.radians(lat)
    y_float = (1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n
    tx = int(x_float)
    ty = int(y_float)
    px = min(255, max(0, int((x_float - tx) * 256)))
    py = min(255, max(0, int((y_float - ty) * 256)))
    return tx, ty, px, py


def normalize_station_name(name: str) -> str:
    s = str(name or "").strip().replace("　", " ")
    s = re.sub(r"\(.*?\)|（.*?）", "", s).strip()
    s = re.sub(r"駅$", "", s).strip()
    return s


# ---------------------------------------------------------------------------
# 1. Population & Demographics (MLIT 500m Mesh H30)
# ---------------------------------------------------------------------------
def build_population(cells: List[dict]) -> Dict[str, dict]:
    print("[1/4] Building population & demographics from MLIT 500m mesh (H30)...")
    POP_DIR.mkdir(parents=True, exist_ok=True)

    mesh_rows: List[Tuple[float, float, float, float, float, float]] = []
    # (lat, lng, ptn2025, ptn2040, ptb2025, ptc2025)
    for pref in PREFECTURES:
        zpath = POP_DIR / f"500m_mesh_suikei_2018_shape_{pref}.zip"
        ext_dir = POP_DIR / f"pref_{pref}"
        if not zpath.exists():
            print(f"  Downloading pref {pref} population mesh...")
            ok = download_file(POP_URL_TMPL.format(pref=pref), zpath, sleep_sec=1.0)
            if not ok:
                continue
        safe_unzip(zpath, ext_dir)
        shps = sorted(ext_dir.rglob("*.shp"))
        if not shps:
            print(f"  [WARN] No shapefile in {ext_dir}")
            continue
        gdf = gpd.read_file(shps[0])
        if gdf.crs is not None and gdf.crs.to_epsg() != 4326:
            gdf = gdf.to_crs(epsg=4326)
        cols = set(gdf.columns)
        c_ptn25 = "PTN_2025" if "PTN_2025" in cols else ("PTN_2020" if "PTN_2020" in cols else None)
        c_ptn40 = "PTN_2040" if "PTN_2040" in cols else ("PTN_2035" if "PTN_2035" in cols else c_ptn25)
        c_ptb25 = "PTB_2025" if "PTB_2025" in cols else ("PTB_2020" if "PTB_2020" in cols else None)
        c_ptc25 = "PTC_2025" if "PTC_2025" in cols else ("PTC_2020" if "PTC_2020" in cols else None)
        if not c_ptn25:
            print(f"  [WARN] Missing PTN column in {shps[0]}: {sorted(cols)[:20]}")
            continue
        print(f"  Pref {pref}: {len(gdf):,} meshes (using {c_ptn25}, {c_ptn40}, {c_ptb25}, {c_ptc25})")

        cents = gdf.geometry.centroid
        lats = cents.y.to_numpy(dtype=np.float64)
        lngs = cents.x.to_numpy(dtype=np.float64)
        v25 = gdf[c_ptn25].fillna(0).astype(float).to_numpy()
        v40 = gdf[c_ptn40].fillna(0).astype(float).to_numpy() if c_ptn40 else v25
        vb = gdf[c_ptb25].fillna(0).astype(float).to_numpy() if c_ptb25 else np.zeros(len(gdf))
        vc = gdf[c_ptc25].fillna(0).astype(float).to_numpy() if c_ptc25 else np.zeros(len(gdf))

        for lat, lng, p25, p40, pb, pc in zip(lats, lngs, v25, v40, vb, vc):
            if math.isnan(lat) or math.isnan(lng):
                continue
            mesh_rows.append((float(lat), float(lng), float(p25), float(p40), float(pb), float(pc)))

    if not mesh_rows:
        print("  [WARN] No population mesh rows loaded.")
        return {}

    agg: Dict[str, List[float]] = {}
    pts = np.empty((len(mesh_rows), 2), dtype=np.float64)
    vals = np.empty((len(mesh_rows), 4), dtype=np.float64)
    for i, (lat, lng, p25, p40, pb, pc) in enumerate(mesh_rows):
        pts[i, 0] = lat
        pts[i, 1] = lng
        vals[i, 0] = p25
        vals[i, 1] = p40
        vals[i, 2] = pb
        vals[i, 3] = pc
        idx = h3.latlng_to_cell(lat, lng, 8)
        cur = agg.get(idx)
        if cur is None:
            agg[idx] = [p25, p40, pb, pc]
        else:
            cur[0] += p25
            cur[1] += p40
            cur[2] += pb
            cur[3] += pc

    # Build KD-tree for fallback (meters approx via cos(lat))
    lat0 = 35.68
    scale_lat = 111_000.0
    scale_lng = 111_000.0 * math.cos(math.radians(lat0))
    pts_m = np.column_stack([pts[:, 0] * scale_lat, pts[:, 1] * scale_lng])
    tree = cKDTree(pts_m)

    out: Dict[str, dict] = {}
    direct_hits = 0
    fallback_hits = 0
    for c in cells:
        h3_idx = c["h3_index"]
        area_km2 = max(0.01, h3.cell_area(h3_idx, unit="km^2"))
        cur = agg.get(h3_idx)
        if cur is not None and cur[0] > 0:
            p25, p40, pb, pc = cur
            direct_hits += 1
        else:
            # Nearest 500m mesh within 600m
            q = [c["lat"] * scale_lat, c["lng"] * scale_lng]
            dist, nn = tree.query(q)
            if dist <= 600.0 and vals[nn, 0] > 0:
                # Scale single 500m mesh (~0.25km2) to cell area (~0.74km2)
                ratio = min(3.0, area_km2 / 0.25)
                p25 = vals[nn, 0] * ratio
                p40 = vals[nn, 1] * ratio
                pb = vals[nn, 2] * ratio
                pc = vals[nn, 3] * ratio
                fallback_hits += 1
            else:
                p25 = p40 = pb = pc = 0.0

        pop = int(round(p25))
        pop_d = int(round(pop / area_km2)) if pop > 0 else 0
        pop_chg40 = round((p40 - p25) / p25 * 100.0, 1) if p25 > 0 else 0.0
        work_pct = round(pb / p25 * 100.0, 1) if p25 > 0 else 0.0
        old_pct = round(pc / p25 * 100.0, 1) if p25 > 0 else 0.0
        out[h3_idx] = {
            "pop": pop,
            "pop_d": pop_d,
            "pop_chg40": pop_chg40,
            "work_pct": work_pct,
            "old_pct": old_pct,
        }

    total_pop = sum(v["pop"] for v in out.values())
    nonzero = sum(1 for v in out.values() if v["pop"] > 0)
    print(
        f"  Population coverage: {nonzero}/{len(cells)} ({nonzero/len(cells)*100:.1f}%) "
        f"[direct={direct_hits}, nn_fallback={fallback_hits}, total_pop={total_pop:,}]"
    )
    return out


# ---------------------------------------------------------------------------
# 2. Station Ridership (MLIT S12-24)
# ---------------------------------------------------------------------------
def build_station_ridership() -> Dict[str, int]:
    print("[2/4] Building station ridership from MLIT S12-24...")
    RIDERSHIP_DIR.mkdir(parents=True, exist_ok=True)
    zpath = RIDERSHIP_DIR / "S12-24_GML.zip"
    ext_dir = RIDERSHIP_DIR / "s12_24"
    if not zpath.exists():
        ok = download_file(S12_URL, zpath, sleep_sec=0.5)
        if not ok:
            print("  [WARN] Failed to download S12-24.")
            return {}
    safe_unzip(zpath, ext_dir)

    shps = sorted(ext_dir.rglob("*.shp"))
    geojsons = sorted(ext_dir.rglob("*.geojson"))
    src = shps[0] if shps else (geojsons[0] if geojsons else None)
    if src is None:
        print(f"  [WARN] No shapefile/geojson found in {ext_dir}")
        return {}

    gdf = gpd.read_file(src)
    if gdf.crs is not None and gdf.crs.to_epsg() != 4326:
        gdf = gdf.to_crs(epsg=4326)

    cols = list(gdf.columns)
    name_col = "S12_001" if "S12_001" in cols else next((c for c in cols if c.endswith("001")), None)
    # Find latest passenger count column (S12_053 -> 2023, S12_052, ..., etc. numeric cols)
    # In S12-24, passenger count fields appear at regular strides (e.g. S12_009, 013, 017, ..., 049, 053)
    # Identify candidates with max > 100000 (excluding coordinates/IDs)
    num_candidates: List[Tuple[int, str]] = []
    for c in cols:
        m = re.match(r"S12_(\d+)$", c)
        if not m:
            continue
        num = int(m.group(1))
        if num < 9:
            continue
        try:
            vals = gdf[c].astype(str).str.replace(",", "", regex=False)
            parsed = np.array([float(v) if re.match(r"^\d+(\.\d+)?$", v.strip()) else np.nan for v in vals])
            mx = float(np.nanmax(parsed)) if not np.all(np.isnan(parsed)) else 0.0
            med = float(np.nanmedian(parsed[parsed > 0])) if np.any(parsed > 0) else 0.0
            if mx > 50_000 and med > 100:
                num_candidates.append((num, c))
        except Exception:
            continue
    num_candidates.sort(reverse=True)
    if not name_col or not num_candidates:
        print(f"  [WARN] Could not identify S12 columns. cols={cols[:25]}")
        return {}

    val_col = num_candidates[0][1]
    print(f"  Using S12 columns: name={name_col}, ridership={val_col} (candidates={num_candidates[:4]})")

    lat_min, lat_max, lng_min, lng_max = METRO_BBOX
    cents = gdf.geometry.centroid
    counts: Dict[str, int] = {}
    for st_name, raw_val, pt in zip(gdf[name_col], gdf[val_col], cents):
        if pt is None or pt.is_empty:
            continue
        lat, lng = float(pt.y), float(pt.x)
        if not (lat_min <= lat <= lat_max and lng_min <= lng <= lng_max):
            continue
        try:
            v = int(round(float(str(raw_val).replace(",", "").strip())))
        except Exception:
            continue
        if v <= 0:
            continue
        norm = normalize_station_name(st_name)
        if not norm:
            continue
        counts[norm] = counts.get(norm, 0) + v

    top5 = sorted(counts.items(), key=lambda kv: -kv[1])[:5]
    print(f"  Ridership stations matched: {len(counts):,} | Top5={top5}")
    return counts


# ---------------------------------------------------------------------------
# 3 & 4. GSI Elevation (DEM) & Flood Risk L2 (z=12 tiles)
# ---------------------------------------------------------------------------
def _fetch_tile(args: Tuple[str, Path]) -> bool:
    url, dest = args
    if dest.exists():
        return True
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        r = requests.get(url, headers=HEADERS, timeout=20)
        if r.status_code == 404:
            # Write empty marker so we don't re-request 404 tiles
            dest.write_bytes(b"")
            return False
        r.raise_for_status()
        dest.write_bytes(r.content)
        return True
    except Exception:
        return False


def _classify_flood_pixel(rgb: np.ndarray, alpha: int) -> int:
    if alpha < 30:
        return 0
    r = rgb.astype(np.float32)
    dists = np.sum((FLOOD_PALETTE - r) ** 2, axis=1)
    d_alt5 = float(np.sum((FLOOD_PALETTE_ALT5 - r) ** 2))
    best_idx = int(np.argmin(dists))
    best_dist = float(dists[best_idx])
    if d_alt5 < best_dist:
        return 5
    return best_idx + 1


def build_elevation_and_flood(cells: List[dict]) -> Tuple[Dict[str, Optional[float]], Dict[str, int]]:
    z = 12
    print(f"[3/4] Downloading GSI DEM & Flood Hazard L2 tiles (z={z})...")
    tile_coords = set()
    cell_px: List[Tuple[str, int, int, int, int]] = []
    for c in cells:
        tx, ty, px, py = latlng_to_tile_px(c["lat"], c["lng"], z)
        tile_coords.add((tx, ty))
        cell_px.append((c["h3_index"], tx, ty, px, py))
    print(f"  Unique z={z} tiles covering {len(cells)} cells: {len(tile_coords)}")

    dem_tasks = [(GSI_DEM_URL_TMPL.format(z=z, x=tx, y=ty), DEM_DIR / f"{tx}_{ty}.png") for tx, ty in sorted(tile_coords)]
    flood_tasks = [(GSI_FLOOD_URL_TMPL.format(z=z, x=tx, y=ty), FLOOD_DIR / f"{tx}_{ty}.png") for tx, ty in sorted(tile_coords)]

    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        list(ex.map(_fetch_tile, dem_tasks))
        list(ex.map(_fetch_tile, flood_tasks))

    # Decode tiles & sample pixels
    dem_imgs: Dict[Tuple[int, int], Optional[np.ndarray]] = {}
    flood_imgs: Dict[Tuple[int, int], Optional[np.ndarray]] = {}
    for tx, ty in tile_coords:
        dp = DEM_DIR / f"{tx}_{ty}.png"
        if dp.exists() and dp.stat().st_size > 0:
            dem_imgs[(tx, ty)] = decode_png_rgba(dp.read_bytes())
        else:
            dem_imgs[(tx, ty)] = None

        fp = FLOOD_DIR / f"{tx}_{ty}.png"
        if fp.exists() and fp.stat().st_size > 0:
            flood_imgs[(tx, ty)] = decode_png_rgba(fp.read_bytes())
        else:
            flood_imgs[(tx, ty)] = None

    elev_out: Dict[str, Optional[float]] = {}
    flood_out: Dict[str, int] = {}
    elev_valid = 0
    flood_counts = [0, 0, 0, 0, 0, 0]

    for h3_idx, tx, ty, px, py in cell_px:
        # Elevation
        di = dem_imgs.get((tx, ty))
        elev: Optional[float] = None
        if di is not None:
            r, g, b, a = [int(v) for v in di[py, px]]
            if a > 0:
                x = r * 65536 + g * 256 + b
                if x != 8388608:
                    elev = round((x * 0.01) if x < 8388608 else ((x - 16777216) * 0.01), 1)
                    elev_valid += 1
        elev_out[h3_idx] = elev

        # Flood (3x3 max neighborhood)
        fi = flood_imgs.get((tx, ty))
        rank = 0
        if fi is not None:
            for dy in (-1, 0, 1):
                ny = min(255, max(0, py + dy))
                for dx in (-1, 0, 1):
                    nx = min(255, max(0, px + dx))
                    pix = fi[ny, nx]
                    rk = _classify_flood_pixel(pix[:3], int(pix[3]))
                    if rk > rank:
                        rank = rk
        flood_out[h3_idx] = rank
        flood_counts[rank] += 1

    print(
        f"  Elevation coverage: {elev_valid}/{len(cells)} ({elev_valid/len(cells)*100:.1f}%)"
    )
    print(f"  Flood rank distribution (0..5): {flood_counts}")
    return elev_out, flood_out


def main() -> None:
    if not GRID_JSON.exists():
        raise FileNotFoundError(f"Missing grid dataset: {GRID_JSON}")
    grid = json.loads(GRID_JSON.read_text(encoding="utf-8"))
    cells = grid["cells"]
    print(f"[INFO] Loaded {len(cells):,} H3 Res-8 cells from {GRID_JSON.name}")

    pop_map = build_population(cells)
    ridership_map = build_station_ridership()
    elev_map, flood_map = build_elevation_and_flood(cells)

    print("[4/4] Writing compact sidecar JSON...")
    out_cells: Dict[str, dict] = {}
    for c in cells:
        h3_idx = c["h3_index"]
        pm = pop_map.get(
            h3_idx,
            {"pop": 0, "pop_d": 0, "pop_chg40": 0.0, "work_pct": 0.0, "old_pct": 0.0},
        )
        out_cells[h3_idx] = {
            "pop": pm["pop"],
            "pop_d": pm["pop_d"],
            "pop_chg40": pm["pop_chg40"],
            "work_pct": pm["work_pct"],
            "old_pct": pm["old_pct"],
            "elev": elev_map.get(h3_idx),
            "flood": flood_map.get(h3_idx, 0),
        }

    payload = {
        "meta": {
            "sources": {
                "population": "国土数値情報 500mメッシュ別将来推計人口（H30推計）",
                "ridership": "国土数値情報 駅別乗降客数（S12-24、令和6年公開）",
                "elevation": "国土地理院 標高タイル（dem_png, z=12）",
                "flood": "国土地理院 重ねるハザードマップ 洪水浸水想定 L2（z=12）",
            },
            "cell_count": len(out_cells),
            "station_ridership_count": len(ridership_map),
        },
        "cells": out_cells,
        "station_ridership": ridership_map,
    }

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    size_kb = OUT_JSON.stat().st_size / 1024
    print(f"[DONE] Wrote {OUT_JSON} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
