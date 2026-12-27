# IsoValue

GTFS×地価データによる「実質交通利便性」と不動産価値の可視化Webアプリ（UDC2026）

Urban Data Challenge 2026（UDC2026）提出用のWebアプリケーションです。  
乗車時間だけでなく、公共交通の運行頻度（期待待ち時間）・乗換待ち時間・徒歩時間（河川横断迂回を考慮）を含めた **実質到達時間（$T_{\text{eff}}$）** を算出し、公示地価・実取引データと掛け合わせることで、首都圏（東京・神奈川・埼玉・千葉）を対象とした以下2つのユースケースを1つのアプリで実現します。

1. **物件選びモード（一般ユーザー向け）**:
   - **任意駅検索 & 複数目的地（最大3駅）**: 首都圏1,485駅すべてを検索・指定でき、平均（`avg`）・最長（`max`）で統合評価
   - **出発時刻プロファイル（05:00〜23:00）**: プリセット（早朝・朝ラッシュ・日中・夕帰宅・夜間・終電帯）および時間スライダーで時刻別ヘッドウェイを反映
   - **同時レンジ絞り込み & 用途区分フィルタ**: 地価レンジ・所要時間レンジ（上下限数値入力＋デュアルスライダー）・用途区分（住宅地／商業地／工業・他）・全124路線フィルタでリアルタイム抽出
   - **マルチ解像度H3（Res 7 ↔ 8 ↔ 9）& 滑らかな等時線**: ズーム連動の動的集約／細分化（Res 9 徒歩スケール＋河川横断迂回ペナルティ）と 15/30/45/60分 等時線
   - **具体的な住所表示 & 物件総額・家賃目安**: 国交省L01の町丁目住所を表示（補間セルはクリック時に国土地理院逆ジオコーディングAPIで取得・キャッシュ）、REINFOLIB実取引ベースで `65㎡中古マンション目安` / `1R・2LDK推計月額家賃` を提示
   - **地価分布・推移グラフ & 外部ポータル連携**: エリア詳細の2016–2026地価推移チャート、下部ドロワーの散布図／地価帯ヒストグラム／推移トレンド、SUUMO・at home・LIFULL HOME'S 検索リンク
   - **URL共有 & CSV出力**: 表示条件・フィルタをURLクエリへ同期し、ワンクリックで共有URLコピー・UTF-8 BOM付きCSVダウンロードが可能
2. **事業者・計画者モード（鉄道・不動産・自治体向け）**:
   - 既存路線の **運行本数／平均運転間隔（分）同期編集**・**表定速度（km/h）比例調整**・**駅別の介入設定（駅アクセス改善／乗換改善／急行停車・速達化）**
   - **新規バス路線作成シミュレーター**（地図クリックでバス停・ポリライン描画、最寄駅自動スナップ、800m徒歩圏評価、複数路線対応）
   - **案A / 案B シナリオ比較 & CSV出力**: 2案を保存し、影響エリア数・平均時間変化・平均地価上昇率・沿線インパクト総額（億円）の `B−A` 差分を表で比較
3. **過去データ・タイムライン変遷機能（2016〜2026年）**:
   - 11年間の地価と実質到達時間 $T_{\text{eff}}$ の推移をスライダー・自動再生（1x / 2x）で可視化
   - 主要イベント（2018年小田急複々線、2020年高輪GW開業、2023年相鉄・東急直通開業、2024年TX増発）をマーカー表示
   - 「基準年比の地価変化率（%）」「時間変化（分）」表示および散布図上の選択エリア軌跡表示

---

## テスト・ビルド

```bash
cd frontend
npm test          # 単体テスト（calc / transitRouter / h3Lod / timeProfile / housingEstimate / csvExport / reverseGeocode）
npm run typecheck # tsc --noEmit
npm run lint
npm run build
```

## 実データETLパイプライン（登録不要・APIキー不要）

現在の `frontend/public/data/` には、以下すべて**登録不要の公式オープンデータ**から生成した実データを格納済みです。

- **国土数値情報 地価公示（L01）**: 1都3県（11, 12, 13, 14）× 2016〜2026年（32アーカイブ・46,948地点、用途区分・町丁目住所付き）
- **国土数値情報 鉄道データ（N02）**: 首都圏124路線・1,485駅（`stations_index.json` / `lines.json` / `transit_network.json`）
- **GTFSデータリポジトリ（`gtfs-data.jp`）**: 首都圏公開バスGTFS 12フィード（41路線・884停留所）
- **不動産情報ライブラリ 取引価格ZIP/CSV**: `pipeline/raw/transactions/` から自動解凍・集計（`transactions_by_station.json` / `station_market_stats.json`）

```bash
cd pipeline
.venv/bin/python -m etl.build_dataset --output ../frontend/public/data
# 2回目以降（キャッシュ再利用）:
.venv/bin/python -m etl.build_dataset --skip-download --output ../frontend/public/data
```

---

## ディレクトリ構成

```text
.
├── frontend/                      # Next.js 15 (App Router) + TypeScript + Tailwind + MapLibre + Deck.gl
│   ├── public/data/               # 事前計算済み静的JSON（destinations, stations_index, lines, grid_*, timeline_*, transit_network, transactions_by_station, station_market_stats, muni_names）
│   └── src/
│       ├── app/                   # layout.tsx / page.tsx / globals.css
│       ├── components/            # AppShell, TopHeader, BuyerSidebar, PlannerSidebar, TransitMap, CellInspector, AnalyticsDrawer, DualRangeSlider, StationSearchCombobox, LineSearchCombobox, TimelineBar, MapLegend, MethodologyModal
│       └── lib/
│           ├── dataProvider/      # 疎結合データ取得層（StaticJSON / FastAPI両対応）
│           ├── calc.ts            # OLS回帰・乗換ペナルティ・鉄道/バス/駅別介入シミュレーション・タイムライン（動的H3解像度対応）
│           ├── transitRouter.ts   # ブラウザ内 reverse Dijkstra・時刻別ヘッドウェイ・滑らかな等時線生成
│           ├── h3Lod.ts           # マルチ解像度H3（Res 7 ↔ 8 ↔ 9）集約・細分化・河川横断迂回判定
│           ├── multiDest.ts       # 複数目的地（最大3駅）の avg / max 統合
│           ├── timeProfile.ts     # 出発時刻プロファイル（05:00〜23:00）
│           ├── housingEstimate.ts # REINFOLIB実取引ベースの65㎡中古マンション・1R/2LDK家賃目安推計
│           ├── reverseGeocode.ts  # 国土地理院逆ジオコーディングAPIフォールバック（キャッシュ・漢数字丁目正規化）
│           ├── csvExport.ts       # UTF-8 BOM付きCSV出力・URLクエリ同期
│           ├── stationSearch.ts   # 駅名・路線名インクリメンタル検索（かな折畳み・重複駅区別）
│           ├── portalLinks.ts     # 外部物件サイト（SUUMO / at home / LIFULL HOME'S）検索リンク生成
│           └── colors.ts          # Deck.gl RGBAカラースケール・日本円フォーマッタ
└── pipeline/                      # Python 3.11+ データ生成パイプライン
    ├── requirements.txt
    ├── config/
    │   └── rail_defaults.json     # 路線標準頻度・表定速度マスター
    ├── etl/                       # 登録不要オープンデータETLパイプライン
    │   ├── download_land_price.py # 国土数値情報 L01 取得・用途区分・住所正規化・H3 Res-8集約
    │   ├── download_transit.py    # 国土数値情報 N02 取得・GTFS取得
    │   ├── gtfs_parser.py         # 共通GTFSパーサー
    │   ├── load_transactions.py   # 不動産情報ライブラリ ZIP/CSV 自動解凍・駅別集計
    │   └── build_dataset.py       # 統合ビルド（非居住地マスク・河川迂回・回帰・等時線・JSON出力）
    └── src/
        ├── config.py              # 定数・主要9拠点定義
        ├── tokyo_network.py       # 東京湾マスク・非居住地マスク・主要河川ポリライン・イベント定義
        ├── gtfs_loader.py         # ODPT GTFS zip 読み込みモジュール
        ├── land_price_loader.py   # 国土数値情報 L01 読み込みモジュール
        ├── calculator.py          # 路線拡張Dijkstra・OLS回帰・等値線生成
        └── generate_data.py       # レガシー/リファレンス生成CLI
```

---

## 数理モデル

### 1. 実質到達時間 ($T_{\text{eff}}$)
$$T_{\text{eff}} = T_{\text{walk}} + T_{\text{wait}} + T_{\text{ride}} + T_{\text{transfer}}$$
- $T_{\text{walk}}$: 最寄駅までの直線距離（主要5河川横断時は `+650m` の迂回ペナルティ加算）÷ 80m/分 × 迂回率 1.3
- $T_{\text{wait}}$: 期待待ち時間 = 平均運行間隔 ÷ 2 = $30 / f(t)$（$f(t)$: 出発時刻ごとの本/時）
- $T_{\text{ride}}$: 路線拡張グラフ上の最短実質経路の乗車時間
- $T_{\text{transfer}}$: 乗換徒歩（4分）+ 乗換先期待待ち時間 + 心理ペナルティ（既定5分/回、UIでON/OFF・変更可能）

### 2. 理論地価と穴場スコア（OLS残差分析）
$$\ln(\text{Price}_i) = \alpha + \beta \cdot T_{\text{eff}, i} + \varepsilon_i$$
- 理論地価: $\widehat{\text{Price}}_i = \exp(\alpha + \beta \cdot T_{\text{eff}, i})$
- 穴場スコア（割安率 %）: $(\widehat{\text{Price}}_i - \text{Price}_i) / \widehat{\text{Price}}_i \times 100$

### 3. 路線再編シミュレーション（事業者モード）
- $\Delta T_{\text{wait}} = \frac{30}{f_{\text{new}}} - \frac{30}{f_{\text{old}}}$
- $T_{\text{eff, new}} = T_{\text{eff, old}} + \Delta T_{\text{wait}} + \Delta T_{\text{ride}}$
- 理論地価上昇率: $\exp(\beta \cdot (T_{\text{eff, new}} - T_{\text{eff, old}})) - 1$

---

## ローカル起動方法

### フロントエンド
```bash
cd frontend
npm install
npm run dev
```
ブラウザで `http://localhost:3000` を開きます。

---

## FastAPIバックエンドへの移行

フロントエンドのデータ取得層（`frontend/src/lib/dataProvider/`）は `TransitDataProvider` インターフェースで疎結合化されています。環境変数を設定するだけで同一スキーマのFastAPIへ切り替え可能です。

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000 npm run dev
```

想定エンドポイント:
- `GET /destinations`
- `GET /lines`
- `GET /grid/{dest_id}/{timeslot}?hour={departureHour}`
- `GET /timeline/{dest_id}`
- `GET /market-stats`
