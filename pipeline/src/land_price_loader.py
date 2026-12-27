"""MLIT National Land Numerical Information (国土数値情報 L01 地価公示) loader."""

from __future__ import annotations

from pathlib import Path
from typing import Dict

import geopandas as gpd
import h3
import pandas as pd

from .config import H3_RESOLUTION


def _detect_price_column(gdf: gpd.GeoDataFrame) -> str:
    """Detect the official land price column (JPY/m²) across L01 schema versions."""
    candidates = ["L01_006", "L01_008", "price", "land_price", "official_price"]
    for col in candidates:
        if col in gdf.columns:
            return col
    # Fallback: first numeric column containing plausible land price values
    for col in gdf.columns:
        if col == "geometry":
            continue
        series = pd.to_numeric(gdf[col], errors="coerce").dropna()
        if len(series) > 0 and 10000 <= series.median() <= 50000000:
            return col
    raise ValueError("Could not detect land price column in MLIT L01 dataset.")


def load_mlit_land_prices(path: Path, resolution: int = H3_RESOLUTION) -> Dict[str, int]:
    """Read MLIT L01 GeoJSON/Shapefile and return median JPY/m² per H3 cell."""
    gdf = gpd.read_file(path)
    if gdf.crs is None:
        gdf = gdf.set_crs(epsg=4326)
    else:
        gdf = gdf.to_crs(epsg=4326)

    price_col = _detect_price_column(gdf)
    gdf = gdf.copy()
    gdf["_price"] = pd.to_numeric(gdf[price_col], errors="coerce")
    gdf = gdf.dropna(subset=["_price", "geometry"])
    gdf = gdf[gdf["_price"] > 0]

    gdf["_h3"] = gdf.geometry.apply(lambda geom: h3.latlng_to_cell(geom.y, geom.x, resolution))
    grouped = gdf.groupby("_h3")["_price"].median()
    return {str(k): int(round(v)) for k, v in grouped.items()}
