"""Download and aggregate MLIT KSJ L01 (地価公示) open data for Greater Tokyo (1都3県).

Registration-free source:
  https://nlftp.mlit.go.jp/ksj/gml/data/L01/L01-{YY}/L01-{YY}_{PREF}_GML.zip
"""

from __future__ import annotations

import json
import math
import re
import time
import unicodedata
import zipfile
from collections import defaultdict
from pathlib import Path
from typing import Dict, List, Tuple

import geopandas as gpd
import h3
import numpy as np
import pandas as pd
import requests

PREFECTURES = ["11", "12", "13", "14"]  # 埼玉, 千葉, 東京, 神奈川
PREF_NAMES = {"11": "埼玉", "12": "千葉", "13": "東京", "14": "神奈川"}
TARGET_YEARS = [2016, 2018, 2020, 2022, 2023, 2024, 2025, 2026]
ALL_TIMELINE_YEARS = list(range(2016, 2027))

H3_RESOLUTION = 8
CENTRAL_TOKYO_LAT = 35.6812
CENTRAL_TOKYO_LNG = 139.7671
MAX_METRO_RADIUS_KM = 46.0

USER_AGENT = "UDC2026-OpenData-Pipeline/1.0 (+https://nlftp.mlit.go.jp/ksj/)"


def _haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _url_candidates(year: int, pref: str) -> List[str]:
    yy = f"{year % 100:02d}"
    return [
        f"https://nlftp.mlit.go.jp/ksj/gml/data/L01/L01-{yy}/L01-{yy}_{pref}_GML.zip",
        f"https://nlftp.mlit.go.jp/ksj/gml/data/L01/L01-{yy}/L01-{yy}_{pref}.zip",
    ]


def download_l01_archive(
    raw_dir: Path,
    year: int,
    pref: str,
    skip_download: bool = False,
    sleep_sec: float = 1.2,
) -> Path | None:
    """Download and extract a single (year, pref) L01 archive with caching and polite delay."""
    yy = f"{year % 100:02d}"
    year_dir = raw_dir / str(year)
    zip_path = year_dir / f"L01-{yy}_{pref}_GML.zip"
    extract_dir = year_dir / f"L01-{yy}_{pref}"

    if extract_dir.exists() and any(extract_dir.rglob("*.geojson")) or (
        extract_dir.exists() and any(extract_dir.rglob("*.shp"))
    ):
        return extract_dir

    if zip_path.exists() and zip_path.stat().st_size > 10_000:
        extract_dir.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(zip_path, "r") as zf:
            zf.extractall(extract_dir)
        return extract_dir

    if skip_download:
        return None

    year_dir.mkdir(parents=True, exist_ok=True)
    headers = {"User-Agent": USER_AGENT}
    for url in _url_candidates(year, pref):
        try:
            resp = requests.get(url, headers=headers, timeout=45)
            if resp.status_code == 200 and len(resp.content) > 10_000:
                zip_path.write_bytes(resp.content)
                extract_dir.mkdir(parents=True, exist_ok=True)
                with zipfile.ZipFile(zip_path, "r") as zf:
                    zf.extractall(extract_dir)
                time.sleep(sleep_sec)
                return extract_dir
        except Exception as exc:
            print(f"  [L01] warn {year} pref={pref} ({url}): {exc}")
        time.sleep(sleep_sec)

    print(f"  [L01] skip {year} pref={pref} (not downloaded)")
    return None


def _detect_l01_price_column(gdf: gpd.GeoDataFrame, year: int) -> str:
    """Handle MLIT L01 v2.x (2016-2023: L01_006) vs v3.x (2024-2026: L01_008) schemas."""
    if "L01_007" in gdf.columns and "L01_008" in gdf.columns:
        sample_yr = pd.to_numeric(gdf["L01_007"], errors="coerce").dropna()
        if len(sample_yr) > 0 and int(sample_yr.median()) == year:
            return "L01_008"
    if "L01_005" in gdf.columns and "L01_006" in gdf.columns:
        sample_yr = pd.to_numeric(gdf["L01_005"], errors="coerce").dropna()
        if len(sample_yr) > 0 and int(sample_yr.median()) == year:
            return "L01_006"
    # Fallback heuristic
    for col in ("L01_008", "L01_006"):
        if col in gdf.columns:
            s = pd.to_numeric(gdf[col], errors="coerce").dropna()
            if len(s) > 0 and 10_000 <= s.median() <= 50_000_000:
                return col
    raise ValueError(f"Could not detect L01 price column for year {year}")


_PREF_PREFIX_RE = re.compile(r"^(東京都|神奈川県|埼玉県|千葉県)[\s\u3000]*")
_MUNI_NAME_RE = re.compile(r"^((?:[^\s]+?市[^\s]+?区)|(?:[^\s]+?郡[^\s]+?[町村])|(?:[^\s]+?[市区町村]))")
_CHOME_RE = re.compile(r"^(.*?\d+丁目)")
_LOT_SUFFIX_RE = re.compile(r"(?:\d+番.*|\d+-\d+.*|字[^\d]+.*|外.*)$")


def _normalize_l01_address(raw_addr: str) -> Tuple[str, str]:
    """Normalize MLIT L01_025 (所在及び地番) to (short_address, municipality_name).

    Examples:
      '東京都　渋谷区笹塚１丁目４３番５' -> ('渋谷区笹塚1丁目', '渋谷区')
      '東京都　千代田区三番町６番２５' -> ('千代田区三番町', '千代田区')
      '埼玉県　さいたま市西区大字二ツ宮字後谷７５８番１' -> ('さいたま市西区二ツ宮', 'さいたま市西区')
      '神奈川県　横浜市鶴見区東寺尾北台１３４９番３外' -> ('横浜市鶴見区東寺尾北台', '横浜市鶴見区')
    """
    s = unicodedata.normalize("NFKC", str(raw_addr or "")).strip()
    if not s or s == "_":
        return "", ""
    s = _PREF_PREFIX_RE.sub("", s)
    s = re.sub(r"[\s\u3000]+", "", s)

    m_muni = _MUNI_NAME_RE.match(s)
    muni_name = m_muni.group(1) if m_muni else ""
    rest = s[len(muni_name):] if muni_name else s

    m_chome = _CHOME_RE.match(rest)
    if m_chome:
        town = m_chome.group(1)
    else:
        town = _LOT_SUFFIX_RE.sub("", rest)
        town = town.replace("大字", "")
        town = re.sub(r"[外地先]+$", "", town)

    town = re.sub(r"[\s\u3000]+", "", town).strip()
    if not muni_name and not town:
        return "", ""
    return f"{muni_name}{town}", muni_name


def _classify_land_use(use_code: str, zoning: str) -> str:
    """Classify MLIT L01 point into compact code: 'r' (住宅地), 'c' (商業地), 'i' (工業・その他)."""
    code = str(use_code or "").strip().zfill(3) if str(use_code or "").strip().isdigit() else str(use_code or "").strip()
    zone = str(zoning or "").strip()
    if code == "000" or any(k in zone for k in ("住", "低専", "中専")):
        return "r"
    if code == "005" or "商" in zone:
        return "c"
    return "i"


def load_l01_points(extract_dir: Path, year: int) -> pd.DataFrame:
    """Read extracted L01 GeoJSON/Shapefile into normalized rows including address & dist_to_center."""
    geojsons = sorted(extract_dir.rglob("*.geojson"))
    shps = sorted(extract_dir.rglob("*.shp"))

    if geojsons:
        gdf = gpd.read_file(geojsons[0])
    elif shps:
        try:
            gdf = gpd.read_file(shps[0], encoding="cp932")
        except Exception:
            gdf = gpd.read_file(shps[0])
    else:
        return pd.DataFrame(
            columns=["h3_index", "year", "price", "muni_code", "land_use", "address", "muni_name", "dist_to_center"]
        )

    if gdf.crs is None:
        gdf = gdf.set_crs(epsg=4326)
    else:
        gdf = gdf.to_crs(epsg=4326)

    price_col = _detect_l01_price_column(gdf, year)
    prices = pd.to_numeric(gdf[price_col], errors="coerce")
    # L01_001: muni code, L01_002: use code, L01_025: 所在及び地番, L01_051: zoning in v3.x (2024-2026)
    has_v3 = price_col == "L01_008"
    has_muni = "L01_001" in gdf.columns and has_v3
    muni_series = gdf["L01_001"].astype(str).str.strip().str.zfill(5) if has_muni else [""] * len(gdf)
    has_use_code = "L01_002" in gdf.columns and has_v3
    has_zoning = "L01_051" in gdf.columns and has_v3
    use_code_series = gdf["L01_002"].astype(str).str.strip() if has_use_code else [""] * len(gdf)
    zoning_series = gdf["L01_051"].astype(str).str.strip() if has_zoning else [""] * len(gdf)
    has_addr = "L01_025" in gdf.columns and has_v3
    addr_series = gdf["L01_025"].astype(str).tolist() if has_addr else [""] * len(gdf)
    lons = gdf.geometry.x
    lats = gdf.geometry.y

    rows: List[Tuple[str, int, float, str, str, str, str, float]] = []
    for lat, lng, price, muni, ucode, zone, raw_addr in zip(
        lats, lons, prices, muni_series, use_code_series, zoning_series, addr_series
    ):
        if not (math.isfinite(lat) and math.isfinite(lng) and math.isfinite(price)):
            continue
        if price < 10_000 or price > 80_000_000:
            continue
        # Mainland Greater Tokyo filter (excludes remote Izu/Ogasawara islands)
        if not (35.18 <= lat <= 36.06 and 139.12 <= lng <= 140.42):
            continue
        if _haversine_km(lat, lng, CENTRAL_TOKYO_LAT, CENTRAL_TOKYO_LNG) > MAX_METRO_RADIUS_KM:
            continue
        m_val = muni if (len(muni) == 5 and muni.isdigit()) else ""
        lu_val = _classify_land_use(ucode, zone) if (has_use_code or has_zoning) else ""
        short_addr, muni_name = _normalize_l01_address(raw_addr) if has_addr else ("", "")
        h3_idx = h3.latlng_to_cell(lat, lng, H3_RESOLUTION)
        c_lat, c_lng = h3.cell_to_latlng(h3_idx)
        dist_center = _haversine_km(lat, lng, c_lat, c_lng)
        rows.append((h3_idx, year, float(price), m_val, lu_val, short_addr, muni_name, dist_center))

    return pd.DataFrame(
        rows,
        columns=["h3_index", "year", "price", "muni_code", "land_use", "address", "muni_name", "dist_to_center"],
    )


def fetch_and_aggregate_land_prices(
    raw_dir: Path,
    skip_download: bool = False,
) -> Dict[str, object]:
    """Download L01 across 1都3県 & 2016-2026 and aggregate to H3 res-7 annual series."""
    cache_file = raw_dir / "h3_land_prices_r8.json"
    print(f"[L01] Fetching MLIT 地価公示 ({len(PREFECTURES)} prefs x {len(TARGET_YEARS)} years)...")

    all_dfs: List[pd.DataFrame] = []
    download_ok = 0
    for year in TARGET_YEARS:
        yr_points = 0
        for pref in PREFECTURES:
            ext = download_l01_archive(raw_dir, year, pref, skip_download=skip_download)
            if ext is None:
                continue
            df = load_l01_points(ext, year)
            if len(df) > 0:
                all_dfs.append(df)
                yr_points += len(df)
                download_ok += 1
        print(f"  [L01] {year}: {yr_points} metro survey points")

    if not all_dfs:
        raise RuntimeError("No MLIT L01 land price points could be loaded.")

    combined = pd.concat(all_dfs, ignore_index=True)
    observed_years = sorted(combined["year"].unique().tolist())
    grouped = combined.groupby(["h3_index", "year"])["price"].agg(["mean", "count"]).reset_index()

    # Modal 5-digit JIS municipality code & land use code per H3 cell (from latest v3.x L01 records)
    muni_df = combined[combined["muni_code"].astype(str).str.len() == 5]
    muni_codes: Dict[str, str] = {}
    if len(muni_df) > 0:
        for h3_idx, grp in muni_df.groupby("h3_index"):
            muni_codes[str(h3_idx)] = str(grp["muni_code"].value_counts().index[0])

    lu_df = combined[combined["land_use"].isin(["r", "c", "i"])]
    land_use_by_h3: Dict[str, str] = {}
    if len(lu_df) > 0:
        # Prefer latest year points when available for modal land use
        latest_lu_df = lu_df[lu_df["year"] == lu_df["year"].max()]
        for h3_idx, grp in lu_df.groupby("h3_index"):
            l_sub = latest_lu_df[latest_lu_df["h3_index"] == h3_idx]
            src = l_sub if len(l_sub) > 0 else grp
            land_use_by_h3[str(h3_idx)] = str(src["land_use"].value_counts().index[0])

    # Closest-to-center short address per H3 cell (preferring latest year)
    addr_df = combined[combined["address"].astype(str).str.len() > 0]
    address_by_h3: Dict[str, str] = {}
    if len(addr_df) > 0:
        addr_sorted = addr_df.sort_values(["h3_index", "year", "dist_to_center"], ascending=[True, False, True])
        for h3_idx, grp in addr_sorted.groupby("h3_index", sort=False):
            address_by_h3[str(h3_idx)] = str(grp.iloc[0]["address"])

    # 5-digit JIS municipality code -> municipality name map (for GSI reverse geocoding fallback)
    muni_name_df = combined[
        (combined["muni_code"].astype(str).str.len() == 5)
        & (combined["muni_name"].astype(str).str.len() > 0)
    ]
    muni_names: Dict[str, str] = {}
    if len(muni_name_df) > 0:
        for mcode, grp in muni_name_df.groupby("muni_code"):
            muni_names[str(mcode)] = str(grp["muni_name"].value_counts().index[0])

    # Compute metro-wide median price index per observed year for gentle backfill/forward-fill
    year_medians: Dict[int, float] = (
        grouped.groupby("year")["mean"].median().to_dict()
    )
    latest_year = max(observed_years)

    by_cell: Dict[str, Dict[int, int]] = defaultdict(dict)
    counts_latest: Dict[str, int] = {}
    for row in grouped.itertuples(index=False):
        yr = int(row.year)
        h3_idx = str(row.h3_index)
        by_cell[h3_idx][yr] = int(round(float(row.mean) / 100.0) * 100)
        if yr == latest_year:
            counts_latest[h3_idx] = int(row.count)

    # Interpolate annual 2016..2026 series for cells present in at least 1 observed year
    series_by_h3: Dict[str, List[int]] = {}
    latest_price_by_h3: Dict[str, int] = {}

    for h3_idx, yr_map in by_cell.items():
        if latest_year not in yr_map and max(yr_map.keys()) < latest_year - 2:
            # Skip defunct cells with no recent observations
            continue
        obs_ys = sorted(yr_map.keys())
        # Fill missing observed anchors using metro median index ratio relative to nearest anchor
        anchors: Dict[int, float] = {}
        for y in ALL_TIMELINE_YEARS:
            if y in yr_map:
                anchors[y] = float(yr_map[y])
        # Linearly interpolate between known anchors
        known_ys = sorted(anchors.keys())
        vals: List[int] = []
        for y in ALL_TIMELINE_YEARS:
            if y in anchors:
                v = anchors[y]
            elif y < known_ys[0]:
                y0 = known_ys[0]
                ref_y = year_medians.get(y, year_medians.get(y0, 1.0))
                ref_y0 = year_medians.get(y0, 1.0)
                v = anchors[y0] * (ref_y / max(ref_y0, 1.0))
            elif y > known_ys[-1]:
                y1 = known_ys[-1]
                ref_y = year_medians.get(y, year_medians.get(y1, 1.0))
                ref_y1 = year_medians.get(y1, 1.0)
                v = anchors[y1] * (ref_y / max(ref_y1, 1.0))
            else:
                # Find bracketing known years
                lo = max(k for k in known_ys if k < y)
                hi = min(k for k in known_ys if k > y)
                frac = (y - lo) / float(hi - lo)
                v = anchors[lo] + (anchors[hi] - anchors[lo]) * frac
            vals.append(int(round(max(20_000.0, v) / 100.0) * 100))

        series_by_h3[h3_idx] = vals
        latest_price_by_h3[h3_idx] = vals[-1]

    result = {
        "latest_year": latest_year,
        "observed_years": observed_years,
        "timeline_years": ALL_TIMELINE_YEARS,
        "download_ok_archives": download_ok,
        "total_points": int(len(combined)),
        "h3_count": len(series_by_h3),
        "latest_prices": latest_price_by_h3,
        "point_counts_latest": counts_latest,
        "muni_codes": muni_codes,
        "muni_names": muni_names,
        "address_by_h3": address_by_h3,
        "land_use_by_h3": land_use_by_h3,
        "series": series_by_h3,
    }
    raw_dir.mkdir(parents=True, exist_ok=True)
    cache_file.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    lu_counts = {k: sum(1 for v in land_use_by_h3.values() if v == k) for k in ("r", "c", "i")}
    print(
        f"[L01] Done: {download_ok} archives OK, {len(combined)} points, "
        f"{len(series_by_h3)} H3 cells cached (land_use={lu_counts}, addresses={len(address_by_h3)}, munis={len(muni_names)}) -> {cache_file}"
    )
    return result


if __name__ == "__main__":
    fetch_and_aggregate_land_prices(Path(__file__).resolve().parent.parent / "raw" / "land_price")
