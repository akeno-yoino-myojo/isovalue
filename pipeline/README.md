# UDC2026 Data Pipeline (`pipeline/`)

ODPT・不動産情報ライブラリのAPIキーを使わず、**登録不要のオープンデータのみ**で首都圏（東京・神奈川・埼玉・千葉）の実データJSON（`frontend/public/data/*.json`）を生成します。

## セットアップ

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## 実データETLパイプライン（推奨・登録不要）

```bash
cd pipeline
.venv/bin/python -m etl.build_dataset --output ../frontend/public/data
```

2回目以降はキャッシュ済みの生データを再利用できます：

```bash
.venv/bin/python -m etl.build_dataset --skip-download --output ../frontend/public/data
```

### 使用データソース
1. **国土数値情報 地価公示（L01）**: 1都3県（11, 12, 13, 14）× 2016〜2026年（`pipeline/etl/download_land_price.py`）
2. **国土数値情報 鉄道データ（N02）**: 首都圏鉄道路線・駅座標（`pipeline/etl/download_transit.py` + `pipeline/config/rail_defaults.json`）
3. **GTFSデータリポジトリ（`gtfs-data.jp`）**: 首都圏公開バスGTFS（`pipeline/etl/gtfs_parser.py` 共通パーサー。将来ODPTの鉄道GTFSを `pipeline/raw/gtfs/` に配置すると自動で取り込まれます）
4. **不動産情報ライブラリ 取引価格CSV（任意）**: 手動ダウンロードしたCSV（Shift-JIS / UTF-8 自動判別）を `pipeline/raw/transactions/` に配置すると `sample_transactions` に反映されます（`pipeline/etl/load_transactions.py`）

## モック/リファレンスデータ生成（オフライン検証用）

```bash
pipeline/.venv/bin/python pipeline/generate_mock_data.py
```
