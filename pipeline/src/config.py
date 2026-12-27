"""Configuration constants and target destinations for the UDC2026 pipeline."""

from __future__ import annotations

from typing import Dict, List, TypedDict

H3_RESOLUTION = 7
WALK_SPEED_M_PER_MIN = 80.0
WALK_DETOUR_FACTOR = 1.3
TRANSFER_WALK_MIN = 4.0
DEFAULT_TRANSFER_PENALTY_MIN = 5.0
ISOCHRONE_THRESHOLDS = [15, 30, 45, 60]

# Maximum distance from any station centroid to include an H3 cell (meters)
MAX_STATION_DIST_M = 3600.0
# Maximum distance from central Tokyo hub (meters)
MAX_METRO_RADIUS_M = 39000.0
CENTRAL_TOKYO_LAT = 35.6812
CENTRAL_TOKYO_LNG = 139.7671

TIMESLOTS: List[str] = ["morning", "daytime"]


class DestinationDict(TypedDict):
    id: str
    name: str
    lat: float
    lng: float
    station_name: str
    description: str


DESTINATIONS: List[DestinationDict] = [
    {
        "id": "tokyo",
        "name": "東京",
        "lat": 35.6812,
        "lng": 139.7671,
        "station_name": "東京",
        "description": "丸の内・八重洲ビジネス中枢",
    },
    {
        "id": "shinjuku",
        "name": "新宿",
        "lat": 35.6896,
        "lng": 139.7006,
        "station_name": "新宿",
        "description": "副都心・世界最大級ターミナル",
    },
    {
        "id": "shibuya",
        "name": "渋谷",
        "lat": 35.6580,
        "lng": 139.7016,
        "station_name": "渋谷",
        "description": "IT・クリエイティブ集積拠点",
    },
    {
        "id": "shinagawa",
        "name": "品川",
        "lat": 35.6284,
        "lng": 139.7387,
        "station_name": "品川",
        "description": "東海道新幹線・リニア玄関口",
    },
    {
        "id": "otemachi",
        "name": "大手町",
        "lat": 35.6867,
        "lng": 139.7638,
        "station_name": "大手町",
        "description": "日本最大級の金融・オフィス街",
    },
    {
        "id": "yokohama",
        "name": "横浜",
        "lat": 35.4658,
        "lng": 139.6223,
        "station_name": "横浜",
        "description": "神奈川最大の商業・業務拠点",
    },
    {
        "id": "ikebukuro",
        "name": "池袋",
        "lat": 35.7295,
        "lng": 139.7109,
        "station_name": "池袋",
        "description": "城北・埼玉方面ターミナル",
    },
    {
        "id": "roppongi",
        "name": "六本木",
        "lat": 35.6628,
        "lng": 139.7314,
        "station_name": "六本木",
        "description": "国際ビジネス・文化エリア",
    },
    {
        "id": "akihabara",
        "name": "秋葉原",
        "lat": 35.6984,
        "lng": 139.7731,
        "station_name": "秋葉原",
        "description": "東東京・つくば方面結節点",
    },
]

DESTINATION_MAP: Dict[str, DestinationDict] = {d["id"]: d for d in DESTINATIONS}
