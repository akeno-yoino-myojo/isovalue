"""Geographically accurate Greater Tokyo reference rail network & land price model.

Provides 22 major Greater Tokyo rail lines with real station coordinates,
realistic morning (08:00-09:00) and daytime (13:00-14:00) frequencies,
Tokyo Bay water mask, calibrated 2025/2026 land prices, and sample transactions.
Used in `--mode reference` when raw ODPT GTFS / MLIT L01 downloads are not yet staged.
"""

from __future__ import annotations

import hashlib
import math
import random
from typing import Any, Dict, List, Set, Tuple

import h3
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

from .config import (
    CENTRAL_TOKYO_LAT,
    CENTRAL_TOKYO_LNG,
    H3_RESOLUTION,
    MAX_METRO_RADIUS_M,
    MAX_STATION_DIST_M,
)

# Each station entry: (station_name, lat, lng, ride_min_from_prev)
StationTuple = Tuple[str, float, float, float]


def haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Great-circle distance in meters between two WGS84 points."""
    r = 6371000.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)
    a = math.sin(dphi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2.0) ** 2
    return 2.0 * r * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))


# 22 major Greater Tokyo rail lines (circular line marked with `is_loop: True`)
RAIL_LINES: List[Dict[str, Any]] = [
    {
        "id": "jr_yamanote",
        "name": "JR山手線",
        "operator": "JR東日本",
        "freq_morning": 24,
        "freq_daytime": 15,
        "color": "#80C241",
        "is_loop": True,
        "loop_close_min": 3.0,
        "stations": [
            ("東京", 35.6812, 139.7671, 0),
            ("有楽町", 35.6751, 139.7631, 2),
            ("新橋", 35.6664, 139.7583, 2),
            ("浜松町", 35.6556, 139.7571, 3),
            ("田町", 35.6457, 139.7476, 3),
            ("高輪ゲートウェイ", 35.6355, 139.7407, 2),
            ("品川", 35.6284, 139.7387, 2),
            ("大崎", 35.6197, 139.7286, 3),
            ("五反田", 35.6264, 139.7234, 2),
            ("目黒", 35.6340, 139.7158, 3),
            ("恵比寿", 35.6467, 139.7101, 3),
            ("渋谷", 35.6580, 139.7016, 3),
            ("原宿", 35.6702, 139.7027, 3),
            ("代々木", 35.6831, 139.7020, 3),
            ("新宿", 35.6896, 139.7006, 2),
            ("新大久保", 35.7013, 139.7001, 2),
            ("高田馬場", 35.7123, 139.7038, 3),
            ("目白", 35.7212, 139.7066, 2),
            ("池袋", 35.7295, 139.7109, 3),
            ("大塚", 35.7314, 139.7287, 3),
            ("巣鴨", 35.7335, 139.7393, 2),
            ("駒込", 35.7365, 139.7469, 2),
            ("田端", 35.7381, 139.7608, 3),
            ("西日暮里", 35.7321, 139.7669, 2),
            ("日暮里", 35.7278, 139.7710, 2),
            ("上野", 35.7138, 139.7773, 4),
            ("御徒町", 35.7074, 139.7747, 2),
            ("秋葉原", 35.6984, 139.7731, 2),
            ("神田", 35.6917, 139.7709, 2),
        ],
    },
    {
        "id": "jr_chuo",
        "name": "JR中央線快速",
        "operator": "JR東日本",
        "freq_morning": 24,
        "freq_daytime": 12,
        "color": "#F15A22",
        "stations": [
            ("東京", 35.6812, 139.7671, 0),
            ("神田", 35.6917, 139.7709, 2),
            ("御茶ノ水", 35.6996, 139.7652, 3),
            ("四ツ谷", 35.6860, 139.7302, 5),
            ("新宿", 35.6896, 139.7006, 5),
            ("中野", 35.7058, 139.6658, 5),
            ("高円寺", 35.7053, 139.6497, 3),
            ("阿佐ケ谷", 35.7049, 139.6359, 3),
            ("荻窪", 35.7044, 139.6201, 3),
            ("吉祥寺", 35.7031, 139.5798, 6),
            ("三鷹", 35.7027, 139.5608, 3),
            ("武蔵境", 35.7021, 139.5439, 3),
            ("国分寺", 35.7001, 139.4801, 7),
            ("立川", 35.6980, 139.4137, 8),
        ],
    },
    {
        "id": "jr_keihin_tohoku",
        "name": "JR京浜東北線",
        "operator": "JR東日本",
        "freq_morning": 20,
        "freq_daytime": 12,
        "color": "#00B2E5",
        "stations": [
            ("大宮", 35.9063, 139.6239, 0),
            ("さいたま新都心", 35.8939, 139.6339, 3),
            ("浦和", 35.8590, 139.6572, 6),
            ("南浦和", 35.8477, 139.6691, 3),
            ("蕨", 35.8280, 139.6902, 5),
            ("川口", 35.8015, 139.7176, 5),
            ("赤羽", 35.7777, 139.7210, 4),
            ("王子", 35.7559, 139.7381, 5),
            ("田端", 35.7381, 139.7608, 4),
            ("上野", 35.7138, 139.7773, 6),
            ("秋葉原", 35.6984, 139.7731, 4),
            ("東京", 35.6812, 139.7671, 4),
            ("新橋", 35.6664, 139.7583, 4),
            ("高輪ゲートウェイ", 35.6355, 139.7407, 5),
            ("品川", 35.6284, 139.7387, 2),
            ("大井町", 35.6064, 139.7347, 4),
            ("蒲田", 35.5625, 139.7160, 7),
            ("川崎", 35.5314, 139.6969, 5),
            ("鶴見", 35.5085, 139.6763, 4),
            ("東神奈川", 35.4779, 139.6334, 7),
            ("横浜", 35.4658, 139.6223, 3),
            ("桜木町", 35.4508, 139.6311, 3),
            ("磯子", 35.3999, 139.6181, 9),
        ],
    },
    {
        "id": "jr_joban",
        "name": "JR常磐線",
        "operator": "JR東日本",
        "freq_morning": 16,
        "freq_daytime": 10,
        "color": "#00B261",
        "stations": [
            ("品川", 35.6284, 139.7387, 0),
            ("新橋", 35.6664, 139.7583, 5),
            ("東京", 35.6812, 139.7671, 3),
            ("上野", 35.7138, 139.7773, 5),
            ("日暮里", 35.7278, 139.7710, 4),
            ("北千住", 35.7495, 139.8050, 8),
            ("綾瀬", 35.7623, 139.8250, 4),
            ("亀有", 35.7666, 139.8473, 4),
            ("金町", 35.7695, 139.8705, 3),
            ("松戸", 35.7844, 139.9006, 5),
            ("柏", 35.8621, 139.9708, 11),
            ("我孫子", 35.8726, 140.0108, 6),
        ],
    },
    {
        "id": "jr_sobu",
        "name": "JR総武線快速",
        "operator": "JR東日本",
        "freq_morning": 16,
        "freq_daytime": 10,
        "color": "#0074BE",
        "stations": [
            ("東京", 35.6812, 139.7671, 0),
            ("馬喰町", 35.6934, 139.7822, 4),
            ("錦糸町", 35.6968, 139.8144, 4),
            ("新小岩", 35.7168, 139.8580, 5),
            ("市川", 35.7289, 139.9080, 6),
            ("船橋", 35.7017, 139.9854, 7),
            ("津田沼", 35.6914, 140.0203, 4),
            ("稲毛", 35.6371, 140.0928, 10),
            ("千葉", 35.6133, 140.1136, 4),
        ],
    },
    {
        "id": "jr_saikyo",
        "name": "JR埼京線",
        "operator": "JR東日本",
        "freq_morning": 16,
        "freq_daytime": 9,
        "color": "#00AC9A",
        "stations": [
            ("大宮", 35.9063, 139.6239, 0),
            ("武蔵浦和", 35.8458, 139.6470, 9),
            ("戸田公園", 35.8077, 139.6780, 6),
            ("浮間舟渡", 35.7913, 139.6914, 3),
            ("赤羽", 35.7777, 139.7210, 5),
            ("十条", 35.7606, 139.7224, 3),
            ("板橋", 35.7453, 139.7195, 3),
            ("池袋", 35.7295, 139.7109, 3),
            ("新宿", 35.6896, 139.7006, 5),
            ("渋谷", 35.6580, 139.7016, 5),
            ("恵比寿", 35.6467, 139.7101, 2),
            ("大崎", 35.6197, 139.7286, 4),
            ("国際展示場", 35.6305, 139.7918, 10),
            ("新木場", 35.6458, 139.8266, 6),
        ],
    },
    {
        "id": "jr_keiyo",
        "name": "JR京葉線",
        "operator": "JR東日本",
        "freq_morning": 14,
        "freq_daytime": 8,
        "color": "#C9252F",
        "stations": [
            ("東京", 35.6812, 139.7671, 0),
            ("八丁堀", 35.6752, 139.7782, 3),
            ("越中島", 35.6678, 139.7924, 3),
            ("潮見", 35.6589, 139.8172, 3),
            ("新木場", 35.6458, 139.8266, 3),
            ("舞浜", 35.6360, 139.8837, 6),
            ("新浦安", 35.6499, 139.9125, 3),
            ("南船橋", 35.6818, 139.9958, 9),
            ("海浜幕張", 35.6484, 140.0419, 6),
            ("蘇我", 35.5819, 140.1306, 12),
        ],
    },
    {
        "id": "jr_tokaido",
        "name": "JR東海道線",
        "operator": "JR東日本",
        "freq_morning": 15,
        "freq_daytime": 8,
        "color": "#F68B1E",
        "stations": [
            ("東京", 35.6812, 139.7671, 0),
            ("新橋", 35.6664, 139.7583, 3),
            ("品川", 35.6284, 139.7387, 5),
            ("川崎", 35.5314, 139.6969, 9),
            ("横浜", 35.4658, 139.6223, 8),
            ("戸塚", 35.4008, 139.5342, 10),
            ("大船", 35.3540, 139.5312, 6),
        ],
    },
    {
        "id": "jr_musashino",
        "name": "JR武蔵野線",
        "operator": "JR東日本",
        "freq_morning": 10,
        "freq_daytime": 6,
        "color": "#F15A22",
        "stations": [
            ("府中本町", 35.6662, 139.4773, 0),
            ("西国分寺", 35.6997, 139.4660, 4),
            ("新秋津", 35.7782, 139.4932, 9),
            ("北朝霞", 35.8154, 139.5872, 9),
            ("武蔵浦和", 35.8458, 139.6470, 7),
            ("南浦和", 35.8477, 139.6691, 3),
            ("東川口", 35.8753, 139.7440, 7),
            ("南越谷", 35.8761, 139.7905, 5),
            ("新松戸", 35.8253, 139.9209, 13),
            ("西船橋", 35.7073, 139.9592, 13),
            ("南船橋", 35.6818, 139.9958, 5),
        ],
    },
    {
        "id": "metro_tozai",
        "name": "東京メトロ東西線",
        "operator": "東京メトロ",
        "freq_morning": 24,
        "freq_daytime": 12,
        "color": "#009BBF",
        "stations": [
            ("中野", 35.7058, 139.6658, 0),
            ("高田馬場", 35.7123, 139.7038, 6),
            ("飯田橋", 35.7021, 139.7449, 6),
            ("大手町", 35.6867, 139.7638, 5),
            ("日本橋", 35.6824, 139.7736, 2),
            ("門前仲町", 35.6720, 139.7958, 4),
            ("東陽町", 35.6695, 139.8178, 4),
            ("西葛西", 35.6646, 139.8594, 5),
            ("葛西", 35.6635, 139.8726, 2),
            ("浦安", 35.6658, 139.8935, 3),
            ("南行徳", 35.6726, 139.9022, 2),
            ("行徳", 35.6825, 139.9142, 2),
            ("妙典", 35.6911, 139.9242, 2),
            ("西船橋", 35.7073, 139.9592, 5),
        ],
    },
    {
        "id": "metro_chiyoda",
        "name": "東京メトロ千代田線",
        "operator": "東京メトロ",
        "freq_morning": 22,
        "freq_daytime": 12,
        "color": "#00BB85",
        "stations": [
            ("代々木上原", 35.6691, 139.6797, 0),
            ("表参道", 35.6652, 139.7123, 5),
            ("赤坂", 35.6722, 139.7364, 5),
            ("霞ケ関", 35.6736, 139.7510, 4),
            ("日比谷", 35.6745, 139.7595, 2),
            ("大手町", 35.6867, 139.7638, 3),
            ("新御茶ノ水", 35.6970, 139.7647, 2),
            ("西日暮里", 35.7321, 139.7669, 6),
            ("町屋", 35.7429, 139.7810, 3),
            ("北千住", 35.7495, 139.8050, 4),
            ("綾瀬", 35.7623, 139.8250, 4),
        ],
    },
    {
        "id": "metro_marunouchi",
        "name": "東京メトロ丸ノ内線",
        "operator": "東京メトロ",
        "freq_morning": 26,
        "freq_daytime": 15,
        "color": "#F62E36",
        "stations": [
            ("荻窪", 35.7044, 139.6201, 0),
            ("新高円寺", 35.6978, 139.6484, 5),
            ("中野坂上", 35.6971, 139.6825, 5),
            ("新宿", 35.6896, 139.7006, 4),
            ("新宿三丁目", 35.6904, 139.7048, 2),
            ("四ツ谷", 35.6860, 139.7302, 5),
            ("赤坂見附", 35.6770, 139.7370, 3),
            ("銀座", 35.6719, 139.7640, 5),
            ("東京", 35.6812, 139.7671, 3),
            ("大手町", 35.6867, 139.7638, 2),
            ("御茶ノ水", 35.6996, 139.7652, 4),
            ("本郷三丁目", 35.7068, 139.7599, 2),
            ("後楽園", 35.7077, 139.7519, 2),
            ("池袋", 35.7295, 139.7109, 8),
        ],
    },
    {
        "id": "metro_hibiya",
        "name": "東京メトロ日比谷線",
        "operator": "東京メトロ",
        "freq_morning": 20,
        "freq_daytime": 12,
        "color": "#B5B5AC",
        "stations": [
            ("中目黒", 35.6443, 139.6991, 0),
            ("恵比寿", 35.6467, 139.7101, 3),
            ("六本木", 35.6628, 139.7314, 5),
            ("神谷町", 35.6629, 139.7451, 3),
            ("日比谷", 35.6745, 139.7595, 5),
            ("銀座", 35.6719, 139.7640, 2),
            ("八丁堀", 35.6752, 139.7782, 5),
            ("秋葉原", 35.6984, 139.7731, 6),
            ("上野", 35.7138, 139.7773, 4),
            ("南千住", 35.7336, 139.7990, 5),
            ("北千住", 35.7495, 139.8050, 3),
        ],
    },
    {
        "id": "toei_oedo",
        "name": "都営大江戸線",
        "operator": "東京都交通局",
        "freq_morning": 18,
        "freq_daytime": 10,
        "color": "#B6007A",
        "stations": [
            ("光が丘", 35.7586, 139.6285, 0),
            ("練馬", 35.7378, 139.6540, 5),
            ("中野坂上", 35.6971, 139.6825, 8),
            ("新宿", 35.6896, 139.7006, 4),
            ("六本木", 35.6628, 139.7314, 9),
            ("大門", 35.6567, 139.7549, 6),
            ("築地市場", 35.6648, 139.7677, 4),
            ("勝どき", 35.6591, 139.7768, 2),
            ("月島", 35.6645, 139.7848, 2),
            ("門前仲町", 35.6720, 139.7958, 3),
            ("両国", 35.6960, 139.7932, 6),
            ("上野御徒町", 35.7076, 139.7735, 4),
            ("本郷三丁目", 35.7068, 139.7599, 2),
            ("飯田橋", 35.7021, 139.7449, 4),
            ("東新宿", 35.6977, 139.7076, 6),
        ],
    },
    {
        "id": "tokyu_denentoshi",
        "name": "東急田園都市線",
        "operator": "東急電鉄",
        "freq_morning": 24,
        "freq_daytime": 12,
        "color": "#20A288",
        "stations": [
            ("渋谷", 35.6580, 139.7016, 0),
            ("三軒茶屋", 35.6437, 139.6713, 5),
            ("駒沢大学", 35.6329, 139.6612, 3),
            ("桜新町", 35.6320, 139.6448, 3),
            ("二子玉川", 35.6115, 139.6267, 5),
            ("溝の口", 35.5997, 139.6104, 3),
            ("鷺沼", 35.5798, 139.5736, 6),
            ("たまプラーザ", 35.5772, 139.5586, 2),
            ("あざみ野", 35.5686, 139.5535, 2),
            ("青葉台", 35.5428, 139.5174, 5),
            ("長津田", 35.5318, 139.4945, 5),
        ],
    },
    {
        "id": "tokyu_toyoko",
        "name": "東急東横線",
        "operator": "東急電鉄",
        "freq_morning": 20,
        "freq_daytime": 12,
        "color": "#DA0442",
        "stations": [
            ("渋谷", 35.6580, 139.7016, 0),
            ("中目黒", 35.6443, 139.6991, 4),
            ("学芸大学", 35.6290, 139.6852, 4),
            ("自由が丘", 35.6075, 139.6686, 4),
            ("田園調布", 35.5968, 139.6673, 2),
            ("武蔵小杉", 35.5766, 139.6596, 4),
            ("日吉", 35.5532, 139.6468, 4),
            ("綱島", 35.5370, 139.6347, 3),
            ("菊名", 35.5094, 139.6311, 5),
            ("横浜", 35.4658, 139.6223, 6),
        ],
    },
    {
        "id": "odakyu_odawara",
        "name": "小田急小田原線",
        "operator": "小田急電鉄",
        "freq_morning": 24,
        "freq_daytime": 12,
        "color": "#0085CE",
        "stations": [
            ("新宿", 35.6896, 139.7006, 0),
            ("代々木上原", 35.6691, 139.6797, 5),
            ("下北沢", 35.6616, 139.6670, 2),
            ("経堂", 35.6512, 139.6363, 4),
            ("成城学園前", 35.6400, 139.5993, 5),
            ("登戸", 35.6209, 139.5698, 5),
            ("向ヶ丘遊園", 35.6177, 139.5646, 2),
            ("新百合ヶ丘", 35.6037, 139.5076, 6),
            ("町田", 35.5425, 139.4455, 8),
        ],
    },
    {
        "id": "keio_line",
        "name": "京王線",
        "operator": "京王電鉄",
        "freq_morning": 22,
        "freq_daytime": 12,
        "color": "#DD0077",
        "stations": [
            ("新宿", 35.6896, 139.7006, 0),
            ("笹塚", 35.6736, 139.6669, 4),
            ("明大前", 35.6684, 139.6505, 3),
            ("千歳烏山", 35.6680, 139.6011, 5),
            ("調布", 35.6521, 139.5441, 6),
            ("府中", 35.6722, 139.4801, 6),
            ("聖蹟桜ヶ丘", 35.6507, 139.4470, 6),
        ],
    },
    {
        "id": "seibu_ikebukuro",
        "name": "西武池袋線",
        "operator": "西武鉄道",
        "freq_morning": 20,
        "freq_daytime": 11,
        "color": "#003399",
        "stations": [
            ("池袋", 35.7295, 139.7109, 0),
            ("練馬", 35.7378, 139.6540, 7),
            ("石神井公園", 35.7440, 139.6075, 4),
            ("大泉学園", 35.7495, 139.5867, 3),
            ("ひばりヶ丘", 35.7514, 139.5457, 4),
            ("所沢", 35.7867, 139.4730, 8),
        ],
    },
    {
        "id": "tx_line",
        "name": "つくばエクスプレス",
        "operator": "首都圏新都市鉄道",
        "freq_morning": 18,
        "freq_daytime": 10,
        "color": "#004694",
        "stations": [
            ("秋葉原", 35.6984, 139.7731, 0),
            ("新御徒町", 35.7069, 139.7813, 2),
            ("浅草", 35.7145, 139.7927, 2),
            ("北千住", 35.7495, 139.8050, 5),
            ("六町", 35.7811, 139.8211, 5),
            ("八潮", 35.8065, 139.8444, 3),
            ("三郷中央", 35.8226, 139.8768, 3),
            ("南流山", 35.8382, 139.9036, 3),
            ("流山おおたかの森", 35.8717, 139.9255, 4),
            ("柏の葉キャンパス", 35.8935, 139.9524, 3),
        ],
    },
    {
        "id": "tobu_skytree",
        "name": "東武スカイツリーライン",
        "operator": "東武鉄道",
        "freq_morning": 20,
        "freq_daytime": 11,
        "color": "#0F6EB8",
        "stations": [
            ("浅草", 35.7145, 139.7927, 0),
            ("とうきょうスカイツリー", 35.7105, 139.8091, 3),
            ("曳舟", 35.7186, 139.8165, 3),
            ("北千住", 35.7495, 139.8050, 6),
            ("西新井", 35.7764, 139.7907, 4),
            ("竹ノ塚", 35.7944, 139.7906, 4),
            ("草加", 35.8282, 139.8035, 5),
            ("新越谷", 35.8761, 139.7905, 7),
            ("越谷", 35.8878, 139.7859, 3),
        ],
    },
    {
        "id": "keikyu_main",
        "name": "京急本線",
        "operator": "京浜急行電鉄",
        "freq_morning": 18,
        "freq_daytime": 10,
        "color": "#00A1E9",
        "stations": [
            ("泉岳寺", 35.6386, 139.7402, 0),
            ("品川", 35.6284, 139.7387, 2),
            ("青物横丁", 35.6095, 139.7429, 4),
            ("平和島", 35.5787, 139.7351, 5),
            ("京急蒲田", 35.5608, 139.7239, 4),
            ("京急川崎", 35.5326, 139.6994, 4),
            ("鶴見", 35.5085, 139.6763, 4),
            ("横浜", 35.4658, 139.6223, 8),
            ("上大岡", 35.4087, 139.5964, 9),
        ],
    },
    {
        "id": "tokyu_shinyokohama",
        "name": "東急新横浜線",
        "operator": "東急電鉄",
        "freq_morning": 14,
        "freq_daytime": 8,
        "color": "#890D84",
        "stations": [
            ("日吉", 35.5532, 139.6468, 0),
            ("新綱島", 35.5369, 139.6358, 2),
            ("新横浜", 35.5074, 139.6175, 4),
        ],
    },
]

# Approximate Tokyo Bay water polygons (lng, lat) to exclude open water H3 cells
TOKYO_BAY_WATER = unary_union(
    [
        # Main open Tokyo Bay south of Odaiba/Shin-Kiba/Urayasu/Funabashi/Makuhari
        Polygon(
            [
                (139.766, 35.615),
                (139.788, 35.605),
                (139.812, 35.616),
                (139.835, 35.622),
                (139.875, 35.615),
                (139.920, 35.628),
                (139.960, 35.655),
                (140.008, 35.662),
                (140.045, 35.635),
                (140.092, 35.600),
                (140.115, 35.555),
                (140.105, 35.450),
                (139.900, 35.300),
                (139.640, 35.300),
                (139.655, 35.410),
                (139.662, 35.455),
                (139.698, 35.485),
                (139.725, 35.515),
                (139.768, 35.545),
                (139.772, 35.580),
                (139.766, 35.615),
            ]
        ),
    ]
)

# Realistic area brand-premium (positive) or undervalued pocket (negative) multipliers in log-space
AREA_MULTIPLIERS: List[Tuple[str, float, float, float, float]] = [
    # (label, lat, lng, radius_km, log_delta)
    # Premium / Branded Areas (tend to score overvalued / negative undervalued_score)
    ("Ginza-Marunouchi", 35.676, 139.764, 2.2, 0.55),
    ("Minami-Aoyama-Omotesando", 35.665, 139.713, 2.0, 0.48),
    ("Roppongi-Azabu", 35.658, 139.733, 2.1, 0.42),
    ("Shibuya-Daikanyama-Ebisu", 35.650, 139.704, 2.0, 0.34),
    ("Shinjuku-CBD", 35.690, 139.700, 1.8, 0.32),
    ("Jiyugaoka-Denenchofu", 35.603, 139.668, 2.5, 0.30),
    ("Futako-Tamagawa", 35.612, 139.627, 2.2, 0.24),
    ("Kichijoji", 35.703, 139.580, 2.5, 0.28),
    ("Seijo", 35.640, 139.599, 2.0, 0.25),
    ("Shimokitazawa", 35.662, 139.667, 1.8, 0.22),
    ("Musashi-Kosugi", 35.577, 139.660, 2.0, 0.16),
    ("Yokohama-Minatomirai", 35.458, 139.632, 2.4, 0.22),
    # Undervalued Pockets (good transit access relative to land price -> positive undervalued_score)
    ("Kita-Senju-Ayase", 35.756, 139.818, 3.8, -0.32),
    ("Kameari-Kanamachi-Matsudo", 35.775, 139.878, 4.5, -0.30),
    ("Akabane-Oji-Kawaguchi", 35.785, 139.722, 3.8, -0.24),
    ("Warabi-NishiKawaguchi", 35.825, 139.692, 3.2, -0.25),
    ("Nishi-Funabashi-Gyotoku", 35.692, 139.935, 4.2, -0.26),
    ("Kasai-NishiKasai", 35.664, 139.868, 3.0, -0.20),
    ("Shinkoiwa-Ichikawa", 35.722, 139.882, 3.8, -0.22),
    ("Soka-Takenotsuka", 35.815, 139.800, 4.0, -0.28),
    ("Yashio-Misato", 35.816, 139.860, 3.8, -0.27),
    ("Tsurumi-Kawasaki", 35.518, 139.688, 3.5, -0.21),
    ("Kamata", 35.562, 139.718, 2.8, -0.18),
    ("Nerima-Hikarigaoka", 35.750, 139.640, 3.2, -0.16),
    ("Chofu-Fuchu", 35.662, 139.512, 4.0, -0.15),
    ("Kashiwa-Abiko", 35.865, 139.985, 4.5, -0.26),
    ("Makuhari-Chiba", 35.635, 140.075, 5.0, -0.22),
]


EXPRESS_HUB_STATIONS: Set[str] = {
    "東京", "有楽町", "新橋", "浜松町", "品川", "大崎", "目黒", "恵比寿", "渋谷", "新宿",
    "池袋", "上野", "秋葉原", "神田", "大手町", "日本橋", "銀座", "日比谷", "霞ケ関",
    "赤坂見附", "四ツ谷", "御茶ノ水", "飯田橋", "六本木", "大門", "表参道", "中目黒",
    "北千住", "錦糸町", "赤羽", "川崎", "横浜", "新横浜", "武蔵小杉", "浦和", "大宮",
    "中野", "荻窪", "吉祥寺", "三鷹", "国分寺", "立川", "西船橋", "船橋", "津田沼", "千葉",
    "松戸", "柏", "自由が丘", "二子玉川", "溝の口", "下北沢", "登戸", "新百合ヶ丘", "町田",
    "明大前", "調布", "府中", "練馬", "所沢", "浅草", "南流山", "流山おおたかの森",
}

TIMELINE_YEARS: List[int] = list(range(2016, 2027))

TIMELINE_EVENTS: List[Dict[str, Any]] = [
    {
        "year": 2018,
        "title": "小田急複々線完成",
        "short_label": "小田急複々線",
        "description": "代々木上原〜登戸間の複々線化が完了し、朝ラッシュの速達性と運行本数が大幅改善。",
        "stations": ["下北沢", "経堂", "成城学園前", "登戸", "向ヶ丘遊園", "新百合ヶ丘", "町田"],
        "t_eff_drop_range": (4.0, 6.0),
        "price_boost_range": (0.07, 0.11),
        "lag_start": 1,
        "lag_years": 3,
    },
    {
        "year": 2020,
        "title": "高輪GW開業",
        "short_label": "高輪GW開業",
        "description": "山手線・京浜東北線に高輪ゲートウェイ駅が開業。周辺再開発により品川〜田町圏の地価が上昇。",
        "stations": ["高輪ゲートウェイ", "品川", "田町", "泉岳寺"],
        "t_eff_drop_range": (3.0, 5.0),
        "price_boost_range": (0.12, 0.18),
        "lag_start": 1,
        "lag_years": 4,
    },
    {
        "year": 2023,
        "title": "相鉄・東急直通開業",
        "short_label": "相鉄・東急直通",
        "description": "東急新横浜線の開業により新横浜・新綱島エリアの実質到達時間が大幅短縮。1〜2年のラグを伴い地価へ波及。",
        "stations": ["新横浜", "新綱島", "日吉", "綱島", "菊名", "武蔵小杉"],
        "t_eff_drop_range": (6.0, 11.0),
        "price_boost_range": (0.11, 0.18),
        "lag_start": 1,
        "lag_years": 3,
    },
    {
        "year": 2024,
        "title": "TX増発・沿線成長",
        "short_label": "TX増発",
        "description": "つくばエクスプレス沿線での増発と駅周辺開発の進展で利便性・資産価値ともに上昇。",
        "stations": ["流山おおたかの森", "柏の葉キャンパス", "南流山", "八潮", "六町"],
        "t_eff_drop_range": (3.0, 4.5),
        "price_boost_range": (0.06, 0.10),
        "lag_start": 1,
        "lag_years": 2,
    },
]


def get_timeline_events_metadata() -> List[Dict[str, Any]]:
    """Return frontend-ready timeline event markers without internal shock parameters."""
    return [
        {
            "year": ev["year"],
            "title": ev["title"],
            "short_label": ev["short_label"],
            "description": ev["description"],
            "stations": ev["stations"],
        }
        for ev in TIMELINE_EVENTS
    ]


def generate_cell_timeline(
    h3_idx: str,
    lat: float,
    lng: float,
    nearest_station: str,
    base_2026_price: int,
    base_2026_teff: float,
) -> Dict[str, List[float]]:
    """Generate 11-year (2016..2026) yearly land_price and t_eff arrays for an H3 cell.

    Ends at `base_2026_price` and `base_2026_teff` while working backwards with:
      - Macro Greater Tokyo land price trend (~+1.6%/yr, mild 2020-2021 COVID plateau)
      - Specific transit event T_eff drops and 1-2 year lagged land price appreciation
    """
    rng = _deterministic_rng(f"timeline:{h3_idx}")
    n = len(TIMELINE_YEARS)

    # Identify matching events for this station (strongest if exact match, partial if nearby <= 2.5km)
    teff_steps = [0.0] * n
    price_log_boost = [0.0] * n

    for ev in TIMELINE_EVENTS:
        ev_year = int(ev["year"])
        strength = 0.0
        if nearest_station in ev["stations"]:
            strength = 1.0
        else:
            # Check subtle proximity spillover (e.g., adjacent H3 cell to Shin-Yokohama/Takanawa GW)
            if ev_year == 2023 and haversine_m(lat, lng, 35.515, 139.625) < 3200:
                strength = 0.55
            elif ev_year == 2020 and haversine_m(lat, lng, 35.6355, 139.7407) < 2200:
                strength = 0.55

        if strength <= 0:
            continue

        drop_lo, drop_hi = ev["t_eff_drop_range"]
        boost_lo, boost_hi = ev["price_boost_range"]
        drop_total = rng.uniform(drop_lo, drop_hi) * strength
        boost_total = rng.uniform(boost_lo, boost_hi) * strength
        lag_start = int(ev["lag_start"])
        lag_years = int(ev["lag_years"])

        for i, yr in enumerate(TIMELINE_YEARS):
            # Step-down in T_eff right when line opens (slightly higher in years before ev_year)
            if yr >= ev_year:
                teff_steps[i] += drop_total
            # Lagged land price response (S-curve ramp starting ev_year + lag_start)
            if yr >= ev_year + lag_start:
                prog = min(1.0, (yr - (ev_year + lag_start) + 1) / float(max(1, lag_years)))
                # Smooth ease-in-out feel so year+1 rises noticeably, year+2 accelerates
                eased = prog * prog * (3.0 - 2.0 * prog)
                price_log_boost[i] += boost_total * eased

    # Anchor T_eff at 2026 = base_2026_teff
    teff_2026_shift = teff_steps[-1]
    t_series: List[float] = []
    for i in range(n):
        # Mild historical baseline improvement (0.1 min/yr network smoothing)
        years_ago = (n - 1) - i
        hist_t = base_2026_teff + (teff_2026_shift - teff_steps[i]) + years_ago * 0.08
        t_series.append(round(max(2.0, hist_t), 1))
    t_series[-1] = round(base_2026_teff, 1)

    # Macro log-price index relative to 2026 (2026 = 0.0)
    # Reflects steady Greater Tokyo growth 2016-2019, COVID plateau 2020-2021, strong recovery 2022-2026
    annual_macro_rates = [0.015, 0.017, 0.019, 0.002, 0.004, 0.022, 0.028, 0.030, 0.026, 0.022]
    macro_cum = [0.0] * n
    for i in range(n - 2, -1, -1):
        macro_cum[i] = macro_cum[i + 1] - annual_macro_rates[i]

    # Small idiosyncratic growth factor per cell (slightly stronger near urban core)
    dist_core_km = haversine_m(lat, lng, CENTRAL_TOKYO_LAT, CENTRAL_TOKYO_LNG) / 1000.0
    local_growth_bias = max(-0.004, min(0.006, (18.0 - dist_core_km) * 0.00025 + rng.gauss(0.0, 0.0022)))

    log_base_2026 = math.log(max(base_2026_price, 100000))
    boost_2026 = price_log_boost[-1]
    p_series: List[int] = []
    for i in range(n):
        years_ago = (n - 1) - i
        noise = 0.0 if i == n - 1 else rng.gauss(0.0, 0.009)
        log_p = (
            log_base_2026
            + macro_cum[i]
            - local_growth_bias * years_ago
            - (boost_2026 - price_log_boost[i])
            + noise
        )
        p_val = int(round(max(85000.0, math.exp(log_p)) / 1000.0) * 1000)
        p_series.append(p_val)
    p_series[-1] = base_2026_price

    return {"p": p_series, "t": t_series}


def get_lines_metadata() -> List[Dict[str, Any]]:
    """Return frontend-ready lines.json payload with polylines and station express metadata."""
    result: List[Dict[str, Any]] = []
    for line in RAIL_LINES:
        coords = [[round(lng, 5), round(lat, 5)] for _, lat, lng, _ in line["stations"]]
        if line.get("is_loop") and coords:
            coords.append(coords[0])
        stations_meta: List[Dict[str, Any]] = []
        for sname, slat, slng, _ in line["stations"]:
            is_express = sname in EXPRESS_HUB_STATIONS
            dist_km = haversine_m(slat, slng, CENTRAL_TOKYO_LAT, CENTRAL_TOKYO_LNG) / 1000.0
            default_saving = 0 if is_express else int(max(5, min(12, round(5 + dist_km * 0.22))))
            stations_meta.append(
                {
                    "name": sname,
                    "lat": round(slat, 5),
                    "lng": round(slng, 5),
                    "is_express_stop": is_express,
                    "default_express_saving_min": default_saving,
                }
            )
        result.append(
            {
                "id": line["id"],
                "name": line["name"],
                "operator": line["operator"],
                "freq_morning": line["freq_morning"],
                "freq_daytime": line["freq_daytime"],
                "color": line["color"],
                "station_count": len(line["stations"]),
                "coordinates": coords,
                "stations": stations_meta,
            }
        )
    return result


def collect_stations() -> Dict[str, Dict[str, Any]]:
    """Aggregate unique stations with averaged coordinates and serving lines."""
    station_acc: Dict[str, Dict[str, Any]] = {}
    for line in RAIL_LINES:
        lid = line["id"]
        for name, lat, lng, _ in line["stations"]:
            if name not in station_acc:
                station_acc[name] = {
                    "name": name,
                    "lats": [lat],
                    "lngs": [lng],
                    "line_ids": [lid],
                }
            else:
                station_acc[name]["lats"].append(lat)
                station_acc[name]["lngs"].append(lng)
                if lid not in station_acc[name]["line_ids"]:
                    station_acc[name]["line_ids"].append(lid)
    stations: Dict[str, Dict[str, Any]] = {}
    for name, info in station_acc.items():
        stations[name] = {
            "name": name,
            "lat": sum(info["lats"]) / len(info["lats"]),
            "lng": sum(info["lngs"]) / len(info["lngs"]),
            "line_ids": info["line_ids"],
        }
    return stations


def generate_reference_h3_cells(stations: Dict[str, Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Generate land-only H3 resolution-7 cells near the Greater Tokyo rail network."""
    candidate_cells: Set[str] = set()
    station_list = list(stations.values())

    for st in station_list:
        center = h3.latlng_to_cell(st["lat"], st["lng"], H3_RESOLUTION)
        # k=1 around res-7 (~1.4km edge) covers ~3.5km around stations
        for c in h3.grid_disk(center, 1):
            candidate_cells.add(c)

    cells: List[Dict[str, Any]] = []
    for h3_idx in sorted(candidate_cells):
        lat, lng = h3.cell_to_latlng(h3_idx)
        # Radius filter from Tokyo Station
        dist_tokyo = haversine_m(lat, lng, CENTRAL_TOKYO_LAT, CENTRAL_TOKYO_LNG)
        if dist_tokyo > MAX_METRO_RADIUS_M:
            continue
        # Exclude Tokyo Bay open water
        if TOKYO_BAY_WATER.contains(Point(lng, lat)):
            continue
        # Find nearest station
        best_st = None
        best_dist = float("inf")
        for st in station_list:
            d = haversine_m(lat, lng, st["lat"], st["lng"])
            if d < best_dist:
                best_dist = d
                best_st = st
        if best_st is None or best_dist > MAX_STATION_DIST_M:
            continue
        cells.append(
            {
                "h3_index": h3_idx,
                "lat": round(lat, 5),
                "lng": round(lng, 5),
                "nearest_station": best_st["name"],
                "station_dist_m": best_dist,
                "station_line_ids": list(best_st["line_ids"]),
            }
        )
    return cells


def _deterministic_rng(seed_str: str) -> random.Random:
    digest = hashlib.sha256(seed_str.encode("utf-8")).hexdigest()
    return random.Random(int(digest[:12], 16))


def estimate_land_price_jpy_per_sqm(
    h3_idx: str,
    lat: float,
    lng: float,
    station_dist_m: float,
    reference_t_eff_tokyo: float,
    reference_t_eff_shinjuku: float,
) -> int:
    """Calibrated Greater Tokyo land price model (JPY/m²).

    Driven primarily by blended effective accessibility to Tokyo & Shinjuku
    plus realistic area brand premiums / undervalued pockets and station-walk decay,
    yielding realistic OLS R² ~ 0.65-0.78 against individual destination T_eff.
    """
    rng = _deterministic_rng(f"price:{h3_idx}")
    # Weighted accessibility index to core business hubs
    eff_core = 0.52 * reference_t_eff_tokyo + 0.34 * reference_t_eff_shinjuku + 0.14 * min(
        reference_t_eff_tokyo, reference_t_eff_shinjuku
    )
    # Distance decay from central Tokyo (km)
    dist_core_km = min(
        haversine_m(lat, lng, 35.6812, 139.7671),
        haversine_m(lat, lng, 35.6896, 139.7006),
        haversine_m(lat, lng, 35.6580, 139.7016),
    ) / 1000.0

    # Base log price (JPY/m²): ~14.7 (~2.4M JPY/m²) at T_eff=10, decaying ~ -0.028/min
    log_price = 14.55 - 0.0275 * eff_core - 0.011 * dist_core_km
    # Local station walkability decay
    log_price -= 0.08 * min(station_dist_m / 1000.0, 2.5)

    # Apply geographic brand premiums and undervalued pockets
    for _, plat, plng, radius_km, delta in AREA_MULTIPLIERS:
        dkm = haversine_m(lat, lng, plat, plng) / 1000.0
        if dkm < radius_km * 1.8:
            weight = math.exp(-((dkm / radius_km) ** 2))
            log_price += delta * weight

    # Deterministic idiosyncratic neighborhood noise
    log_price += rng.gauss(0.0, 0.14)

    # Clamp to realistic Greater Tokyo land price range (110k to 5.8M JPY/m²)
    price = math.exp(log_price)
    price = max(110000.0, min(5800000.0, price))
    return int(round(price / 1000.0) * 1000)


def generate_sample_transactions(
    h3_idx: str,
    land_price_per_sqm: int,
) -> List[Dict[str, Any]]:
    """Generate 2-3 realistic recent real estate transactions for a cell."""
    rng = _deterministic_rng(f"tx:{h3_idx}")
    quarters = ["2025Q3", "2025Q4", "2026Q1"]
    count = 3 if rng.random() < 0.65 else 2
    txs: List[Dict[str, Any]] = []

    types = ["中古マンション", "戸建", "土地"]
    for i in range(count):
        tx_type = types[0] if i == 0 else rng.choice(types)
        quarter = rng.choice(quarters)
        if tx_type == "中古マンション":
            area = rng.choice([35, 45, 55, 62, 68, 72, 78, 85])
            built_year = rng.randint(1998, 2024)
            age = max(0, 2026 - built_year)
            # Condo unit price correlates with land price, discounted mildly by building age
            unit_factor = max(0.62, 1.38 - age * 0.018) * rng.uniform(0.88, 1.14)
            price = int(round((land_price_per_sqm * area * unit_factor) / 100000.0) * 100000)
            price = max(14000000, price)
        elif tx_type == "戸建":
            area = rng.choice([85, 92, 98, 105, 112, 120])
            built_year = rng.randint(2002, 2025)
            unit_factor = rng.uniform(0.78, 1.10)
            price = int(round((land_price_per_sqm * area * unit_factor) / 100000.0) * 100000)
            price = max(22000000, price)
        else:
            area = rng.choice([80, 95, 110, 125, 140, 165])
            built_year = 0
            unit_factor = rng.uniform(0.90, 1.12)
            price = int(round((land_price_per_sqm * area * unit_factor) / 100000.0) * 100000)
            price = max(15000000, price)

        tx: Dict[str, Any] = {
            "type": tx_type,
            "area_sqm": area,
            "price_jpy": price,
            "built_year": built_year,
            "year_quarter": quarter,
        }
        txs.append(tx)
    return txs


# Major pedestrian barrier rivers across Greater Tokyo (simplified (lng, lat) polylines)
MAJOR_BARRIER_RIVERS: List[Tuple[str, List[Tuple[float, float]]]] = [
    (
        "多摩川",
        [
            (139.260, 35.755),
            (139.325, 35.710),
            (139.380, 35.690),
            (139.420, 35.675),
            (139.475, 35.650),
            (139.535, 35.625),
            (139.585, 35.610),
            (139.625, 35.605),
            (139.665, 35.580),
            (139.685, 35.565),
            (139.708, 35.545),
            (139.740, 35.535),
            (139.780, 35.525),
        ],
    ),
    (
        "荒川",
        [
            (139.520, 35.930),
            (139.565, 35.870),
            (139.615, 35.830),
            (139.665, 35.795),
            (139.715, 35.790),
            (139.755, 35.775),
            (139.795, 35.755),
            (139.830, 35.720),
            (139.845, 35.690),
            (139.855, 35.645),
        ],
    ),
    (
        "江戸川",
        [
            (139.875, 35.950),
            (139.890, 35.880),
            (139.900, 35.825),
            (139.892, 35.775),
            (139.892, 35.735),
            (139.898, 35.705),
            (139.875, 35.665),
            (139.870, 35.635),
        ],
    ),
    (
        "隅田川",
        [
            (139.735, 35.785),
            (139.750, 35.760),
            (139.785, 35.740),
            (139.805, 35.720),
            (139.800, 35.700),
            (139.790, 35.680),
            (139.778, 35.660),
            (139.768, 35.645),
        ],
    ),
    (
        "鶴見川",
        [
            (139.500, 35.565),
            (139.545, 35.548),
            (139.585, 35.535),
            (139.615, 35.515),
            (139.645, 35.525),
            (139.675, 35.515),
            (139.690, 35.495),
        ],
    ),
]

_BARRIER_RIVER_LINES: List[Tuple[str, LineString]] = [
    (name, LineString(coords)) for name, coords in MAJOR_BARRIER_RIVERS
]

# Non-residential uninhabitable zones (used to mask ONLY interpolated gap-fill cells)
NON_RESIDENTIAL_MASK_POLYGONS: List[Tuple[str, Polygon]] = [
    (
        "皇居",
        Polygon([(139.744, 35.694), (139.761, 35.694), (139.762, 35.676), (139.744, 35.676)]),
    ),
    (
        "明治神宮・代々木公園",
        Polygon([(139.687, 35.680), (139.705, 35.680), (139.705, 35.667), (139.687, 35.667)]),
    ),
    (
        "新宿御苑",
        Polygon([(139.704, 35.689), (139.719, 35.689), (139.719, 35.681), (139.704, 35.681)]),
    ),
    (
        "上野恩賜公園",
        Polygon([(139.768, 35.720), (139.779, 35.720), (139.779, 35.710), (139.768, 35.710)]),
    ),
    (
        "昭和記念公園",
        Polygon([(139.383, 35.721), (139.410, 35.721), (139.410, 35.702), (139.383, 35.702)]),
    ),
    (
        "葛西臨海公園",
        Polygon([(139.852, 35.647), (139.874, 35.647), (139.874, 35.636), (139.852, 35.636)]),
    ),
    (
        "羽田空港",
        Polygon([(139.742, 35.573), (139.812, 35.573), (139.812, 35.524), (139.742, 35.524)]),
    ),
    (
        "横田基地",
        Polygon([(139.330, 35.768), (139.365, 35.768), (139.365, 35.725), (139.330, 35.725)]),
    ),
]

_NON_RES_UNION = unary_union(
    [poly for _, poly in NON_RESIDENTIAL_MASK_POLYGONS]
    + [
        LineString(coords).buffer(0.0022)
        for name, coords in MAJOR_BARRIER_RIVERS
        if name in ("多摩川", "荒川", "江戸川")
    ]
)


def is_in_non_residential_mask(lat: float, lng: float) -> bool:
    """Return True if (lat, lng) falls in major parks, Imperial Palace, airports, or wide riverbeds."""
    return bool(_NON_RES_UNION.contains(Point(lng, lat)))


def crosses_major_barrier_river(lat1: float, lng1: float, lat2: float, lng2: float) -> bool:
    """Return True if the straight segment between two WGS84 points crosses any major barrier river."""
    seg = LineString([(lng1, lat1), (lng2, lat2)])
    for _, river in _BARRIER_RIVER_LINES:
        if seg.intersects(river):
            return True
    return False
