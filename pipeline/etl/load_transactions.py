"""Loader for MLIT REINFOLIB (不動産情報ライブラリ) transaction price ZIP / CSV archives.

Features:
  - Auto-extracts all `*.zip` files placed in `pipeline/raw/transactions/`
    with safe CP437->CP932 Japanese filename decoding and zip-slip protection.
  - Also loads any pre-extracted `*.csv` files directly in `pipeline/raw/transactions/`.
  - Auto-detects `cp932` / `utf-8-sig` / `shift_jis` / `utf-8` CSV encoding.
  - Normalizes station names (NFKC, parentheticals, 駅 suffix, ケ/ヶ/が/ツ/ノ variants)
    and disambiguates duplicate station names across prefectures using `市区町村コード`.
  - Falls back to 5-digit JIS `市区町村コード` when a cell's station has no direct match.
  - Selects up to 5 representative recent transactions per H3 cell.
"""

from __future__ import annotations

import random
import re
import unicodedata
import zipfile
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Tuple

import pandas as pd

PREF_NAME_TO_CODE: Dict[str, str] = {
    "埼玉県": "11",
    "千葉県": "12",
    "東京都": "13",
    "神奈川県": "14",
}

HINT_TO_PREF_CODE: Dict[str, str] = {
    "埼玉": "11",
    "千葉": "12",
    "東京": "13",
    "神奈川": "14",
    "横浜": "14",
    "川崎": "14",
}

WALK_SPEED_M_PER_MIN = 80.0
WALK_DETOUR_FACTOR = 1.3


def _decode_zip_filename(info: zipfile.ZipInfo) -> str:
    """Safely decode ZIP entry names (handling CP437->CP932 mojibake on Japanese Windows zips)."""
    raw = info.filename
    if info.flag_bits & 0x800:
        return raw
    try:
        return raw.encode("cp437").decode("cp932")
    except Exception:
        return raw


def _sanitize_filename(name: str) -> str:
    base = Path(name.replace("\\", "/")).name
    base = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", base).strip()
    return base or "transactions.csv"


def extract_transaction_zips(tx_dir: Path) -> Tuple[int, List[Path]]:
    """Extract all ZIP archives under `tx_dir` into `tx_dir/extracted/` and list all CSVs."""
    if not tx_dir.exists():
        return 0, []

    extract_dir = tx_dir / "extracted"
    zip_files = sorted(tx_dir.glob("*.zip"))
    extracted_zips = 0
    csv_paths: List[Path] = []
    seen_resolved: set[Path] = set()

    for zp in zip_files:
        try:
            with zipfile.ZipFile(zp, "r") as zf:
                found_csv = False
                for info in zf.infolist():
                    if info.is_dir():
                        continue
                    decoded = _decode_zip_filename(info)
                    if not decoded.lower().endswith(".csv") or "__MACOSX" in decoded:
                        continue
                    found_csv = True
                    extract_dir.mkdir(parents=True, exist_ok=True)
                    safe_member = _sanitize_filename(decoded)
                    out_path = extract_dir / f"{zp.stem}__{safe_member}"
                    if not out_path.exists() or out_path.stat().st_size == 0:
                        with zf.open(info, "r") as src, out_path.open("wb") as dst:
                            while True:
                                chunk = src.read(1024 * 1024)
                                if not chunk:
                                    break
                                dst.write(chunk)
                    res = out_path.resolve()
                    if res not in seen_resolved:
                        seen_resolved.add(res)
                        csv_paths.append(out_path)
                if found_csv:
                    extracted_zips += 1
        except Exception as exc:
            print(f"  [Transactions] warn extracting {zp.name}: {exc}")

    # Also include any pre-extracted CSVs sitting directly in tx_dir
    for cp in sorted(tx_dir.glob("*.csv")):
        res = cp.resolve()
        if res not in seen_resolved:
            seen_resolved.add(res)
            csv_paths.append(cp)

    return extracted_zips, csv_paths


def _read_csv_auto_encoding(csv_path: Path) -> pd.DataFrame:
    for enc in ("cp932", "utf-8-sig", "shift_jis", "utf-8"):
        try:
            return pd.read_csv(csv_path, encoding=enc, dtype=str, keep_default_na=False, low_memory=False)
        except UnicodeDecodeError:
            continue
    return pd.read_csv(csv_path, encoding="cp932", errors="replace", dtype=str, keep_default_na=False, low_memory=False)


def _normalize_station_key(raw: str) -> Tuple[str, str]:
    """Normalize station name into (canonical_key, optional_pref_hint_code)."""
    s = unicodedata.normalize("NFKC", str(raw)).strip()
    if not s:
        return "", ""

    pref_hint = ""
    for m in re.finditer(r"\(([^)]+)\)", s):
        hint = m.group(1).strip()
        for token, pcode in HINT_TO_PREF_CODE.items():
            if token in hint:
                pref_hint = pcode
                break

    s = re.sub(r"\([^)]*\)", "", s)
    s = re.sub(r"駅$", "", s)
    s = re.sub(r"\s+", "", s)
    # Harmonize common Japanese orthographic variants between MLIT N02 & REINFOLIB
    s = s.replace("ヶ", "ケ").replace("ヵ", "ケ").replace("が", "ケ")
    s = s.replace("ッ", "ツ").replace("つ", "ツ")
    s = s.replace("の", "ノ")
    return s, pref_hint


def _parse_area_sqm(raw: str) -> int:
    s = unicodedata.normalize("NFKC", str(raw)).strip()
    if not s:
        return 0
    m = re.search(r"(\d+(?:\.\d+)?)", s.replace(",", ""))
    if not m:
        return 0
    try:
        val = int(round(float(m.group(1))))
        return val if val > 0 else 0
    except ValueError:
        return 0


def _parse_price_jpy(raw: str) -> int:
    digits = re.sub(r"[^\d]", "", unicodedata.normalize("NFKC", str(raw)))
    if not digits:
        return 0
    try:
        val = int(digits)
        return val if val > 0 else 0
    except ValueError:
        return 0


def _parse_built_year(raw: str) -> int:
    s = unicodedata.normalize("NFKC", str(raw)).strip()
    if not s or "戦前" in s:
        return 0
    m = re.search(r"(令和|平成|昭和)\s*(\d+|元)\s*年", s)
    if m:
        era, yr_s = m.group(1), m.group(2)
        yr = 1 if yr_s == "元" else int(yr_s)
        if era == "令和":
            return 2018 + yr
        if era == "平成":
            return 1988 + yr
        if era == "昭和":
            return 1925 + yr
    m_west = re.search(r"(19\d{2}|20\d{2})", s)
    return int(m_west.group(1)) if m_west else 0


def _parse_quarter(raw: str) -> Tuple[str, int]:
    s = unicodedata.normalize("NFKC", str(raw)).strip()
    m = re.search(r"(20\d{2})年第([1-4])四半期", s)
    if m:
        yr, q = int(m.group(1)), int(m.group(2))
        return f"{yr}Q{q}", yr * 10 + q
    m2 = re.search(r"(20\d{2})Q([1-4])", s, re.IGNORECASE)
    if m2:
        yr, q = int(m2.group(1)), int(m2.group(2))
        return f"{yr}Q{q}", yr * 10 + q
    return s or "", 0


def _parse_walk_min(raw: str) -> float | None:
    s = unicodedata.normalize("NFKC", str(raw)).strip()
    if not s:
        return None
    if re.fullmatch(r"\d+", s):
        return float(int(s))
    if "30分" in s and "60分" in s:
        return 45.0
    if "1H30" in s and "2H" in s:
        return 105.0
    if "1H" in s and "1H30" in s:
        return 75.0
    if "2H" in s:
        return 120.0
    return None


def _normalize_tx_type(raw: str) -> str | None:
    s = str(raw).strip()
    if "中古マンション" in s:
        return "中古マンション"
    if "宅地(土地と建物)" in s:
        return "戸建"
    if "宅地(土地)" in s:
        return "土地"
    return None


def _select_representative(
    candidates: List[Dict[str, Any]],
    target_walk_min: float,
    max_per_cell: int,
) -> List[Dict[str, Any]]:
    """Pick up to `max_per_cell` newest, valid, locally representative records."""
    if not candidates:
        return []

    def sort_key(rec: Dict[str, Any]) -> Tuple[int, int, float]:
        has_built = 1 if (rec["type"] == "土地" or rec["built_year"] > 0) else 0
        walk_diff = (
            abs(rec["walk_min"] - target_walk_min)
            if rec["walk_min"] is not None
            else 18.0
        )
        # Newer quarter first, then records with built_year, then closest walk time
        return (-rec["q_sort"], -has_built, walk_diff)

    ranked = sorted(candidates, key=sort_key)
    selected: List[Dict[str, Any]] = []
    seen_sig: set[Tuple[Any, ...]] = set()
    for rec in ranked:
        sig = (rec["type"], rec["area_sqm"], rec["price_jpy"], rec["built_year"], rec["year_quarter"])
        if sig in seen_sig:
            continue
        seen_sig.add(sig)
        selected.append(
            {
                "type": rec["type"],
                "area_sqm": rec["area_sqm"],
                "price_jpy": rec["price_jpy"],
                "built_year": rec["built_year"],
                "year_quarter": rec["year_quarter"],
            }
        )
        if len(selected) >= max_per_cell:
            break
    return selected


def load_reinfolib_transactions(
    tx_dir: Path,
    base_cells: List[Dict[str, Any]],
    max_per_cell: int = 5,
) -> Dict[str, List[Dict[str, Any]]]:
    tx_by_h3, _ = load_reinfolib_transactions_with_stats(tx_dir, base_cells, max_per_cell=max_per_cell)
    return tx_by_h3


def load_reinfolib_transactions_with_stats(
    tx_dir: Path,
    base_cells: List[Dict[str, Any]],
    max_per_cell: int = 5,
) -> Tuple[Dict[str, List[Dict[str, Any]]], Dict[str, Dict[str, int]]]:
    """Auto-extract ZIPs & load REINFOLIB CSVs, returning (tx_by_h3, station_market_stats)."""
    zip_count, csv_files = extract_transaction_zips(tx_dir)
    if not csv_files:
        print(f"[Transactions] No ZIP/CSV found in {tx_dir} — falling back to empty transaction lists.")
        return {}, {}

    print(
        f"[Transactions] Extracted/found {zip_count} ZIP(s), {len(csv_files)} CSV file(s): "
        f"{[p.name for p in csv_files]}"
    )

    by_pref_station: Dict[Tuple[str, str], List[Dict[str, Any]]] = defaultdict(list)
    by_station: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    by_muni: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    condo_units_by_pref_station: Dict[Tuple[str, str], List[float]] = defaultdict(list)
    condo_units_by_station: Dict[str, List[float]] = defaultdict(list)
    house_prices_by_pref_station: Dict[Tuple[str, str], List[int]] = defaultdict(list)
    house_prices_by_station: Dict[str, List[int]] = defaultdict(list)

    raw_rows = 0
    valid_rows = 0

    for csv_path in csv_files:
        df = _read_csv_auto_encoding(csv_path)
        raw_rows += len(df)

        cols = {
            "type": "種類",
            "pref": "都道府県名",
            "muni_code": "市区町村コード",
            "station": "最寄駅：名称",
            "dist": "最寄駅：距離（分）",
            "price": "取引価格（総額）",
            "area": "面積（㎡）",
            "built": "建築年",
            "quarter": "取引時期",
        }
        if not all(c in df.columns for c in ("種類", "取引価格（総額）", "面積（㎡）", "取引時期")):
            print(f"  [Transactions] skip {csv_path.name} (unexpected headers)")
            continue

        # Vectorized column extracts for fast iteration across ~150k rows
        t_types = df[cols["type"]].tolist()
        t_prefs = df[cols["pref"]].tolist() if cols["pref"] in df.columns else [""] * len(df)
        t_munis = df[cols["muni_code"]].tolist() if cols["muni_code"] in df.columns else [""] * len(df)
        t_stations = df[cols["station"]].tolist() if cols["station"] in df.columns else [""] * len(df)
        t_dists = df[cols["dist"]].tolist() if cols["dist"] in df.columns else [""] * len(df)
        t_prices = df[cols["price"]].tolist()
        t_areas = df[cols["area"]].tolist()
        t_builts = df[cols["built"]].tolist() if cols["built"] in df.columns else [""] * len(df)
        t_quarters = df[cols["quarter"]].tolist()

        for raw_t, raw_pref, raw_muni, raw_st, raw_d, raw_p, raw_a, raw_b, raw_q in zip(
            t_types, t_prefs, t_munis, t_stations, t_dists, t_prices, t_areas, t_builts, t_quarters
        ):
            tx_type = _normalize_tx_type(raw_t)
            if tx_type is None:
                continue
            price_jpy = _parse_price_jpy(raw_p)
            area_sqm = _parse_area_sqm(raw_a)
            if price_jpy <= 0 or area_sqm <= 0:
                continue
            yq_label, q_sort = _parse_quarter(raw_q)
            if not yq_label or q_sort == 0:
                continue

            built_year = 0 if tx_type == "土地" else _parse_built_year(raw_b)
            walk_min = _parse_walk_min(raw_d)

            muni_code = str(raw_muni).strip().zfill(5) if str(raw_muni).strip().isdigit() else ""
            pref_code = PREF_NAME_TO_CODE.get(str(raw_pref).strip(), muni_code[:2] if len(muni_code) == 5 else "")
            st_key, st_hint = _normalize_station_key(raw_st)
            if not pref_code and st_hint:
                pref_code = st_hint

            rec = {
                "type": tx_type,
                "area_sqm": area_sqm,
                "price_jpy": price_jpy,
                "built_year": built_year,
                "year_quarter": yq_label,
                "q_sort": q_sort,
                "walk_min": walk_min,
            }
            valid_rows += 1

            if st_key:
                if pref_code:
                    by_pref_station[(pref_code, st_key)].append(rec)
                by_station[st_key].append(rec)
                if tx_type == "中古マンション" and area_sqm >= 15:
                    unit_p = price_jpy / float(area_sqm)
                    if 150_000.0 <= unit_p <= 8_000_000.0:
                        if pref_code:
                            condo_units_by_pref_station[(pref_code, st_key)].append(unit_p)
                        condo_units_by_station[st_key].append(unit_p)
                elif tx_type == "戸建" and 5_000_000 <= price_jpy <= 500_000_000:
                    if pref_code:
                        house_prices_by_pref_station[(pref_code, st_key)].append(price_jpy)
                    house_prices_by_station[st_key].append(price_jpy)
            if len(muni_code) == 5:
                by_muni[muni_code].append(rec)

    # Pre-sort municipality pools once (keep newest 200 per municipality for speed)
    muni_top: Dict[str, List[Dict[str, Any]]] = {}
    for mcode, recs in by_muni.items():
        recs.sort(key=lambda r: (-r["q_sort"], -r["built_year"]))
        muni_top[mcode] = recs[:200]

    # Map every H3 cell
    result: Dict[str, List[Dict[str, Any]]] = {}
    station_market_stats: Dict[str, Dict[str, int]] = {}
    matched_pref_station = 0
    matched_station = 0
    matched_muni = 0
    unmatched_stations: List[str] = []

    for cell in base_cells:
        h3_idx = cell["h3_index"]
        sname = cell["nearest_station"]
        muni_code = str(cell.get("muni_code", ""))
        pref_code = muni_code[:2] if len(muni_code) == 5 else ""
        t_walk = (float(cell.get("rail_dist_m", 600.0)) / WALK_SPEED_M_PER_MIN) * WALK_DETOUR_FACTOR
        st_key, _ = _normalize_station_key(sname)

        if sname not in station_market_stats and st_key:
            c_units = condo_units_by_pref_station.get((pref_code, st_key)) if pref_code else None
            if not c_units:
                c_units = condo_units_by_station.get(st_key)
            h_prices = house_prices_by_pref_station.get((pref_code, st_key)) if pref_code else None
            if not h_prices:
                h_prices = house_prices_by_station.get(st_key)
            stat_entry: Dict[str, int] = {}
            if c_units:
                s_cu = sorted(c_units)
                mid = len(s_cu) // 2
                med_u = s_cu[mid] if len(s_cu) % 2 == 1 else (s_cu[mid - 1] + s_cu[mid]) / 2.0
                stat_entry["condo_unit_jpy"] = int(round(med_u / 1000.0) * 1000)
                stat_entry["condo_n"] = len(s_cu)
            if h_prices:
                s_hp = sorted(h_prices)
                mid = len(s_hp) // 2
                med_h = s_hp[mid] if len(s_hp) % 2 == 1 else (s_hp[mid - 1] + s_hp[mid]) / 2.0
                stat_entry["house_median_jpy"] = int(round(med_h / 100_000.0) * 100_000)
                stat_entry["house_n"] = len(s_hp)
            if stat_entry:
                station_market_stats[sname] = stat_entry

        chosen: List[Dict[str, Any]] = []
        if pref_code and (pref_code, st_key) in by_pref_station:
            chosen = _select_representative(by_pref_station[(pref_code, st_key)], t_walk, max_per_cell)
            if chosen:
                matched_pref_station += 1
        elif st_key in by_station:
            chosen = _select_representative(by_station[st_key], t_walk, max_per_cell)
            if chosen:
                matched_station += 1
        elif muni_code in muni_top:
            chosen = _select_representative(muni_top[muni_code], t_walk, max_per_cell)
            if chosen:
                matched_muni += 1
        else:
            unmatched_stations.append(sname)

        result[h3_idx] = chosen

    total_cells = len(base_cells)
    total_matched = matched_pref_station + matched_station + matched_muni
    pct = (total_matched / total_cells * 100.0) if total_cells > 0 else 0.0
    print(
        f"[Transactions] Rows: raw={raw_rows:,}, valid_urban={valid_rows:,}\n"
        f"[Transactions] H3 coverage: {total_matched}/{total_cells} ({pct:.1f}%) "
        f"[pref+station={matched_pref_station}, station={matched_station}, muni_fallback={matched_muni}]\n"
        f"[Transactions] Market stats: {len(station_market_stats)} stations with REINFOLIB condo/house medians"
    )
    if unmatched_stations:
        sample_unmatched = sorted(set(unmatched_stations))[:10]
        print(f"  [Transactions] Unmatched sample ({len(set(unmatched_stations))} unique): {sample_unmatched}")

    # Log 3 random sample cells
    populated = [c for c in base_cells if result.get(c["h3_index"])]
    if populated:
        rng = random.Random(2026)
        samples = rng.sample(populated, k=min(3, len(populated)))
        print("[Transactions] Random 3 H3 cell samples:")
        for c in samples:
            h3_i = c["h3_index"]
            print(f"  * {c['nearest_station']} ({h3_i}, muni={c.get('muni_code', '')}):")
            for tx in result[h3_i]:
                print(f"      {tx}")

    return result, station_market_stats
