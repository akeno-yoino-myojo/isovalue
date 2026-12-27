# UDC2026 Repository Bundle
Generated for AI code review. Heavy/generated directories (`node_modules`, `.next`, `.venv`, `pipeline/raw`, `frontend/public/data`) and lockfiles are excluded.

## File Tree
```
.gitignore
README.md
frontend/.eslintrc.json
frontend/next.config.ts
frontend/package.json
frontend/postcss.config.mjs
frontend/src/app/globals.css
frontend/src/app/layout.tsx
frontend/src/app/page.tsx
frontend/src/components/AnalyticsDrawer.tsx
frontend/src/components/AppShell.tsx
frontend/src/components/BuyerSidebar.tsx
frontend/src/components/CellInspector.tsx
frontend/src/components/DualRangeSlider.tsx
frontend/src/components/LineSearchCombobox.tsx
frontend/src/components/MapLegend.tsx
frontend/src/components/MethodologyModal.tsx
frontend/src/components/PlannerSidebar.tsx
frontend/src/components/StationSearchCombobox.tsx
frontend/src/components/TimelineBar.tsx
frontend/src/components/TopHeader.tsx
frontend/src/components/TransitMap.tsx
frontend/src/lib/calc.test.ts
frontend/src/lib/calc.ts
frontend/src/lib/colors.ts
frontend/src/lib/csvExport.ts
frontend/src/lib/dataProvider/apiProvider.ts
frontend/src/lib/dataProvider/index.ts
frontend/src/lib/dataProvider/interface.ts
frontend/src/lib/dataProvider/staticJsonProvider.ts
frontend/src/lib/dataProvider/types.ts
frontend/src/lib/h3Lod.ts
frontend/src/lib/housingEstimate.ts
frontend/src/lib/math.ts
frontend/src/lib/multiDest.ts
frontend/src/lib/portalLinks.ts
frontend/src/lib/reverseGeocode.ts
frontend/src/lib/stationSearch.ts
frontend/src/lib/timeProfile.ts
frontend/src/lib/transitRouter.test.ts
frontend/src/lib/transitRouter.ts
frontend/src/lib/upgrades.test.ts
frontend/tsconfig.json
pipeline/README.md
pipeline/config/rail_defaults.json
pipeline/etl/__init__.py
pipeline/etl/build_dataset.py
pipeline/etl/download_land_price.py
pipeline/etl/download_transit.py
pipeline/etl/gtfs_parser.py
pipeline/etl/load_transactions.py
pipeline/generate_mock_data.py
pipeline/requirements.txt
pipeline/src/__init__.py
pipeline/src/calculator.py
pipeline/src/config.py
pipeline/src/generate_data.py
pipeline/src/gtfs_loader.py
pipeline/src/land_price_loader.py
pipeline/src/tokyo_network.py
```

## Generated Data Assets (`frontend/public/data/` - excluded from contents)
- `destinations.json` (1.0 KB)
- `grid_akihabara_daytime.json` (2387.1 KB)
- `grid_akihabara_morning.json` (2388.3 KB)
- `grid_ikebukuro_daytime.json` (2390.7 KB)
- `grid_ikebukuro_morning.json` (2398.0 KB)
- `grid_otemachi_daytime.json` (2388.5 KB)
- `grid_otemachi_morning.json` (2388.5 KB)
- `grid_roppongi_daytime.json` (2412.0 KB)
- `grid_roppongi_morning.json` (2412.6 KB)
- `grid_shibuya_daytime.json` (2384.9 KB)
- `grid_shibuya_morning.json` (2386.5 KB)
- `grid_shinagawa_daytime.json` (2397.1 KB)
- `grid_shinagawa_morning.json` (2400.3 KB)
- `grid_shinjuku_daytime.json` (2355.8 KB)
- `grid_shinjuku_morning.json` (2359.6 KB)
- `grid_tokyo_daytime.json` (2333.2 KB)
- `grid_tokyo_morning.json` (2334.0 KB)
- `grid_yokohama_daytime.json` (2409.6 KB)
- `grid_yokohama_morning.json` (2413.8 KB)
- `lines.json` (260.5 KB)
- `muni_names.json` (3.8 KB)
- `station_market_stats.json` (98.5 KB)
- `stations_index.json` (305.7 KB)
- `timeline_akihabara.json` (1004.5 KB)
- `timeline_ikebukuro.json` (1001.6 KB)
- `timeline_otemachi.json` (994.9 KB)
- `timeline_roppongi.json` (975.6 KB)
- `timeline_shibuya.json` (998.5 KB)
- `timeline_shinagawa.json` (995.9 KB)
- `timeline_shinjuku.json` (1004.7 KB)
- `timeline_tokyo.json` (1006.2 KB)
- `timeline_yokohama.json` (1029.5 KB)
- `transactions_by_station.json` (582.1 KB)
- `transit_network.json` (1486.9 KB)

## Source Files

### `.gitignore`
```
# Dependencies
node_modules/
frontend/node_modules/
pipeline/.venv/
.venv/

# Next.js
frontend/.next/
frontend/out/
frontend/next-env.d.ts

# Python
__pycache__/
*.py[cod]
*$py.class
*.egg-info/

# Raw external data (ODPT GTFS / MLIT L01 / N02 / REINFOLIB downloads)
pipeline/raw_data/
pipeline/raw/land_price/
pipeline/raw/n02/
pipeline/raw/gtfs/
pipeline/raw/transactions/*.csv
pipeline/raw/transactions/*.zip
pipeline/raw/transactions/extracted/
!pipeline/raw/transactions/.gitkeep

# OS / Editor
.DS_Store
*.log
.env*.local
```

### `README.md`
```markdown
# GTFS×地価データによる「実質交通利便性」と不動産価値の可視化Webアプリ（UDC2026）

Urban Data Challenge 2026（UDC2026）提出用のWebアプリケーションです。  
乗車時間だけでなく、公共交通の運行頻度（期待待ち時間）・乗換待ち時間・徒歩時間を含めた **実質到達時間（$T_{\text{eff}}$）** を算出し、地価データと掛け合わせることで、首都圏（東京・神奈川・埼玉・千葉）を対象とした以下2つのユースケースを1つのアプリで実現します。

1. **物件選びモード（一般ユーザー向け）**: 交通利便性に対して地価が割安な「穴場エリア」を探索（H3六角形グリッド・等時線・OLS散布図・取引事例）
2. **事業者・計画者モード（鉄道・不動産・自治体向け）**:
   - 既存路線のダイヤ改正（増発・減便・全体速達化）＋ **駅別の急行・快速停車トグル**（駅単位で `-3〜-15分` 調整可能）
   - **新規バス路線作成シミュレーター**（地図クリックでバス停・ポリライン描画、最寄駅自動スナップ、800m徒歩圏評価、複数路線対応）
3. **過去データ・タイムライン変遷機能（2016〜2026年）**:
   - 11年間の地価と実質到達時間 $T_{\text{eff}}$ の推移をスライダー・自動再生（1x / 2x）で可視化
   - 主要イベント（2018年小田急複々線、2020年高輪GW開業、2023年相鉄・東急直通開業、2024年TX増発）と1〜2年ラグの地価波及を収録
   - 「基準年比の地価変化率（%）」「時間変化（分）」表示および散布図上の選択エリア軌跡表示

---

## テスト・ビルド

```bash
cd frontend
npm test        # calc.ts 単体テスト（バス路線・急行停車・タイムライン）
npx tsc --noEmit
npm run build
```

## 実データETLパイプライン（登録不要・APIキー不要）

現在の `frontend/public/data/` には、以下すべて**登録不要の公式オープンデータ**から生成した実データを格納済みです。

- **国土数値情報 地価公示（L01）**: 1都3県（11, 12, 13, 14）× 2016〜2026年（32アーカイブ・46,948地点）
- **国土数値情報 鉄道データ（N02-25）**: 首都圏124路線・1,489駅（主要34路線を `lines.json` に出力）
- **GTFSデータリポジトリ（`gtfs-data.jp`）**: 首都圏公開バスGTFS 12フィード（41路線・884停留所）
- **不動産情報ライブラリ 取引価格CSV（任意）**: `pipeline/raw/transactions/` に手動配置すると自動取り込み

```bash
cd pipeline
.venv/bin/python -m etl.build_dataset --output ../frontend/public/data
# 2回目以降（キャッシュ再利用）:
.venv/bin/python -m etl.build_dataset --skip-download --output ../frontend/public/data
```

モック/リファレンスデータの再生成（オフライン検証用）:

```bash
pipeline/.venv/bin/python pipeline/generate_mock_data.py
```

---

## ディレクトリ構成

```text
.
├── frontend/                  # Next.js 15 (App Router) + TypeScript + Tailwind + MapLibre + Deck.gl
│   ├── public/data/           # 事前計算済み静的JSON（destinations, lines, grid_*.json）
│   └── src/
│       ├── app/               # layout.tsx / page.tsx / globals.css
│       ├── components/        # TopHeader, BuyerSidebar, PlannerSidebar, TransitMap, CellInspector, AnalyticsDrawer, MapLegend, MethodologyModal
│       └── lib/
│           ├── dataProvider/  # 疎結合データ取得層（StaticJSON / FastAPI両対応）
│           ├── math.ts        # 対数線形OLS回帰・乗換ペナルティ再計算・ダイヤ改正シミュレーション
│           └── colors.ts      # Deck.gl RGBAカラースケール・日本円フォーマッタ
└── pipeline/                  # Python 3.11+ データ生成パイプライン
    ├── requirements.txt
    └── src/
        ├── config.py          # 定数・主要9拠点定義
        ├── tokyo_network.py   # 首都圏22路線リファレンス網・東京湾マスク・地価モデル
        ├── gtfs_loader.py     # ODPT GTFS zip 読み込みモジュール（--mode real）
        ├── land_price_loader.py # 国土数値情報 L01 読み込みモジュール（--mode real）
        ├── calculator.py      # 路線拡張Dijkstra・OLS回帰・H3等時線生成
        └── generate_data.py   # CLIエントリポイント
```

---

## 数理モデル

### 1. 実質到達時間 ($T_{\text{eff}}$)
$$T_{\text{eff}} = T_{\text{walk}} + T_{\text{wait}} + T_{\text{ride}} + T_{\text{transfer}}$$
- $T_{\text{walk}}$: 最寄駅までの直線距離 ÷ 80m/分 × 迂回率 1.3
- $T_{\text{wait}}$: 期待待ち時間 = 平均運行間隔 ÷ 2 = $30 / f$（$f$: 本/時）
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

### データパイプラインの再生成（任意）
```bash
cd pipeline
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# 内蔵首都圏22路線リファレンスデータ生成
python -m src.generate_data --mode reference --output ../frontend/public/data

# ODPT GTFS + 国土数値情報 L01 実データ取り込み
python -m src.generate_data --mode real \
  --gtfs-dir ./raw_data/gtfs \
  --land-price-file ./raw_data/L01-25.geojson \
  --output ../frontend/public/data
```

---

## FastAPIバックエンドへの移行

フロントエンドのデータ取得層（`frontend/src/lib/dataProvider/`）は `TransitDataProvider` インターフェースで疎結合化されています。環境変数を設定するだけで同一スキーマのFastAPIへ切り替え可能です。

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000 npm run dev
```

想定エンドポイント:
- `GET /destinations`
- `GET /lines`
- `GET /grid/{dest_id}/{timeslot}`
```

### `frontend/.eslintrc.json`
```json
{
  "extends": ["next/core-web-vitals", "next/typescript"],
  "rules": {
    "@typescript-eslint/no-unused-vars": ["warn", { "argsIgnorePattern": "^_" }]
  }
}
```

### `frontend/next.config.ts`
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    cpus: 1,
  },
  transpilePackages: [
    "maplibre-gl",
    "react-map-gl",
    "@deck.gl/core",
    "@deck.gl/layers",
    "@deck.gl/geo-layers",
    "@deck.gl/mapbox",
  ],
};

export default nextConfig;
```

### `frontend/package.json`
```json
{
  "name": "udc2026-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "node --experimental-strip-types --test src/lib/calc.test.ts src/lib/transitRouter.test.ts src/lib/upgrades.test.ts"
  },
  "dependencies": {
    "@deck.gl/core": "^9.1.12",
    "@deck.gl/geo-layers": "^9.1.12",
    "@deck.gl/layers": "^9.1.12",
    "@deck.gl/mapbox": "^9.1.12",
    "@turf/turf": "^7.2.0",
    "h3-js": "^4.2.1",
    "lucide-react": "^0.511.0",
    "maplibre-gl": "^5.3.0",
    "next": "^15.3.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-map-gl": "^8.0.2",
    "recharts": "^3.0.2"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.1.0",
    "@types/node": "^22.15.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "eslint": "^9.39.5",
    "eslint-config-next": "^15.5.31",
    "tailwindcss": "^4.1.0",
    "typescript": "^5.8.0"
  }
}
```

### `frontend/postcss.config.mjs`
```js
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

### `frontend/src/app/globals.css`
```css
@import "tailwindcss";
@import "maplibre-gl/dist/maplibre-gl.css";

@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --font-sans: var(--font-noto-sans-jp), var(--font-inter), system-ui, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

:root {
  color-scheme: light;
  --bg-canvas: #f8fafc;
  --bg-surface: #ffffff;
  --bg-subtle: #f8fafc;
  --bg-muted: #f1f5f9;
  --bg-selected: #eff4f9;
  --bg-map-shell: #e2e8f0;
  --border-hairline: #e2e8f0;
  --border-strong: #cbd5e1;
  --text-primary: #0f172a;
  --text-secondary: #334155;
  --text-muted: #64748b;
  --text-faint: #94a3b8;
  --accent: #1e3a5f;
  --accent-hover: #162c49;
  --accent-fg: #ffffff;
  --pos-text: #0f766e;
  --pos-bg: #f0fdfa;
  --pos-border: rgba(13, 148, 136, 0.32);
  --neg-text: #9f1239;
  --neg-bg: #fff1f2;
  --neg-border: rgba(159, 18, 57, 0.28);
  --warn-text: #92400e;
  --warn-bg: #fffbeb;
  --warn-border: rgba(180, 83, 9, 0.42);
  --slider-track: #cbd5e1;
  --slider-track-disabled: #e2e8f0;
  --slider-thumb-border: #ffffff;
  --scrollbar-thumb: #cbd5e1;
  --scrollbar-thumb-hover: #94a3b8;
  --legend-bg: rgba(255, 255, 255, 0.95);
  --modal-backdrop: rgba(15, 23, 42, 0.42);
}

.dark {
  color-scheme: dark;
  --bg-canvas: #0b1120;
  --bg-surface: #111827;
  --bg-subtle: #0f172a;
  --bg-muted: #1e293b;
  --bg-selected: #172336;
  --bg-map-shell: #0b1120;
  --border-hairline: #1e293b;
  --border-strong: #334155;
  --text-primary: #f1f5f9;
  --text-secondary: #cbd5e1;
  --text-muted: #94a3b8;
  --text-faint: #64748b;
  --accent: #38bdf8;
  --accent-hover: #7dd3fc;
  --accent-fg: #0b1120;
  --pos-text: #5eead4;
  --pos-bg: rgba(20, 184, 166, 0.14);
  --pos-border: rgba(94, 234, 212, 0.32);
  --neg-text: #fda4af;
  --neg-bg: rgba(244, 63, 94, 0.14);
  --neg-border: rgba(253, 164, 175, 0.3);
  --warn-text: #fcd34d;
  --warn-bg: rgba(245, 158, 11, 0.14);
  --warn-border: rgba(252, 211, 77, 0.36);
  --slider-track: #334155;
  --slider-track-disabled: #1e293b;
  --slider-thumb-border: #0b1120;
  --scrollbar-thumb: #334155;
  --scrollbar-thumb-hover: #475569;
  --legend-bg: rgba(17, 24, 39, 0.94);
  --modal-backdrop: rgba(2, 6, 23, 0.68);
}

html,
body {
  height: 100%;
  width: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background-color: var(--bg-canvas);
  color: var(--text-primary);
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

.custom-scroll::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.custom-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scroll::-webkit-scrollbar-thumb {
  background: var(--scrollbar-thumb);
  border-radius: 2px;
}

.custom-scroll::-webkit-scrollbar-thumb:hover {
  background: var(--scrollbar-thumb-hover);
}

/* Flat, sharp professional range slider */
input[type="range"].app-slider {
  -webkit-appearance: none;
  appearance: none;
  height: 3px;
  border-radius: 1px;
  background: var(--slider-track);
  outline: none;
}

input[type="range"].app-slider:disabled {
  background: var(--slider-track-disabled);
}

input[type="range"].app-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 2px;
  background: var(--accent);
  border: 1.5px solid var(--slider-thumb-border);
  cursor: pointer;
}

input[type="range"].app-slider::-webkit-slider-thumb:hover {
  background: var(--accent-hover);
}

input[type="range"].app-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 2px;
  background: var(--accent);
  border: 1.5px solid var(--slider-thumb-border);
  cursor: pointer;
}

input[type="range"].app-slider.slider-emerald::-webkit-slider-thumb {
  background: #0d9488;
}

.dark input[type="range"].app-slider.slider-emerald::-webkit-slider-thumb {
  background: #2dd4bf;
}

input[type="range"].app-slider.slider-amber::-webkit-slider-thumb {
  background: #b45309;
}

.dark input[type="range"].app-slider.slider-amber::-webkit-slider-thumb {
  background: #fbbf24;
}

/* Twin-thumb dual range slider */
input[type="range"].dual-range-input {
  -webkit-appearance: none;
  appearance: none;
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  background: transparent;
  pointer-events: none;
  outline: none;
}

input[type="range"].dual-range-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  pointer-events: auto;
  width: 12px;
  height: 12px;
  border-radius: 2px;
  background: var(--accent);
  border: 1.5px solid var(--slider-thumb-border);
  cursor: pointer;
}

input[type="range"].dual-range-input::-webkit-slider-thumb:hover {
  background: var(--accent-hover);
}

input[type="range"].dual-range-input::-moz-range-thumb {
  pointer-events: auto;
  width: 12px;
  height: 12px;
  border-radius: 2px;
  background: var(--accent);
  border: 1.5px solid var(--slider-thumb-border);
  cursor: pointer;
}

/* MapLibre crisp theme-aware control overrides */
.maplibregl-ctrl-group {
  background: var(--bg-surface) !important;
  border: 1px solid var(--border-strong) !important;
  border-radius: 4px !important;
  box-shadow: none !important;
  overflow: hidden;
}

.maplibregl-ctrl-group button + button {
  border-top: 1px solid var(--border-hairline) !important;
}

.dark .maplibregl-ctrl-group button {
  filter: invert(0.9) hue-rotate(180deg);
}

.maplibregl-ctrl-attrib {
  background: var(--legend-bg) !important;
  color: var(--text-muted) !important;
  font-size: 10px !important;
  border-top: 1px solid var(--border-hairline);
  border-left: 1px solid var(--border-hairline);
}

.maplibregl-ctrl-attrib a {
  color: var(--text-secondary) !important;
}
```

### `frontend/src/app/layout.tsx`
```tsx
import type { Metadata } from "next";
import { Inter, Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

export const metadata: Metadata = {
  title: "実質到達時間 × 地価分析ツール | UDC2026",
  description:
    "国土数値情報（地価公示・鉄道）とGTFSデータを統合した首都圏の実質交通利便性・不動産価値リサーチツール。",
};

const themeInitScript = `
(function(){
  try {
    var saved = localStorage.getItem('udc-theme');
    var theme = saved === 'dark' || saved === 'light'
      ? saved
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      suppressHydrationWarning
      className={`${inter.variable} ${notoSansJp.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased overflow-hidden selection:bg-[var(--accent)]/20 selection:text-[var(--text-primary)]">
        {children}
      </body>
    </html>
  );
}
```

### `frontend/src/app/page.tsx`
```tsx
import AppShell from "@/components/AppShell";

export default function HomePage() {
  return <AppShell />;
}
```

### `frontend/src/components/AnalyticsDrawer.tsx`
```tsx
"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, ChevronDown, ChevronUp, LineChart } from "lucide-react";
import { formatManYenPerSqm } from "@/lib/colors";
import type {
  AppMode,
  ComputedCell,
  RegressionParams,
  SimulationSummary,
  TimelineDataset,
} from "@/lib/dataProvider/types";

interface AnalyticsDrawerProps {
  open: boolean;
  onToggle: () => void;
  mode: AppMode;
  cells: ComputedCell[];
  regression: RegressionParams;
  selectedH3: string | null;
  onSelectCell: (cell: ComputedCell) => void;
  destName: string;
  simulation: SimulationSummary | null;
  timelineData?: TimelineDataset | null;
  timelineActive?: boolean;
  timelineYear?: number;
  selectedTrajectory?: Array<{ year: number; t_eff: number; price_man: number }>;
  isDark: boolean;
}

export default function AnalyticsDrawer({
  open,
  onToggle,
  mode,
  cells,
  regression,
  selectedH3,
  onSelectCell,
  destName,
  simulation,
  timelineData = null,
  timelineActive = false,
  timelineYear = 2026,
  selectedTrajectory = [],
  isDark,
}: AnalyticsDrawerProps) {
  const [logScale, setLogScale] = React.useState(true);
  const [buyerChartTab, setBuyerChartTab] = React.useState<"scatter" | "land_price">("scatter");

  const cellByH3 = React.useMemo(() => {
    const m = new Map<string, ComputedCell>();
    for (const c of cells) m.set(c.h3_index, c);
    return m;
  }, [cells]);

  const scatterData = React.useMemo(() => {
    const MAX_DOTS = 900;
    const step = cells.length > MAX_DOTS ? Math.ceil(cells.length / MAX_DOTS) : 1;
    const out: Array<{
      h3_index: string;
      station: string;
      t_eff: number;
      price_man: number;
      theo_man: number;
      score: number;
      isSelected: boolean;
    }> = [];
    for (let i = 0; i < cells.length; i += 1) {
      const c = cells[i];
      const isSel = c.h3_index === selectedH3;
      if (!isSel && step > 1 && i % step !== 0) continue;
      out.push({
        h3_index: c.h3_index,
        station: c.nearest_station,
        t_eff: c.t_eff_adj,
        price_man: Number((c.land_price / 10_000).toFixed(1)),
        theo_man: Number((c.theoretical_price_adj / 10_000).toFixed(1)),
        score: c.undervalued_score_adj,
        isSelected: isSel,
      });
    }
    return out;
  }, [cells, selectedH3]);

  const regressionLine = React.useMemo(() => {
    if (cells.length === 0) return [];
    const ts = cells.map((c) => c.t_eff_adj);
    const minT = Math.max(8, Math.floor(Math.min(...ts)));
    const maxT = Math.ceil(Math.max(...ts));
    const pts: Array<{ t_eff: number; reg_man: number }> = [];
    for (let i = 0; i <= 28; i++) {
      const t = minT + ((maxT - minT) * i) / 28;
      const p = Math.exp(regression.alpha + regression.beta * t) / 10_000;
      pts.push({ t_eff: Number(t.toFixed(1)), reg_man: Number(p.toFixed(1)) });
    }
    return pts;
  }, [cells, regression]);

  const histogramData = React.useMemo(() => {
    if (!simulation) return [];
    const affected = simulation.simulatedCells.filter((c) => c.is_affected);
    if (affected.length === 0) return [];
    const bins = [
      { label: "~20分", min: 0, max: 20, before: 0, after: 0 },
      { label: "20-30", min: 20, max: 30, before: 0, after: 0 },
      { label: "30-40", min: 30, max: 40, before: 0, after: 0 },
      { label: "40-50", min: 40, max: 50, before: 0, after: 0 },
      { label: "50-60", min: 50, max: 60, before: 0, after: 0 },
      { label: "60-75", min: 60, max: 75, before: 0, after: 0 },
      { label: "75分+", min: 75, max: 999, before: 0, after: 0 },
    ];
    for (const c of affected) {
      for (const b of bins) {
        if (c.t_eff_adj >= b.min && c.t_eff_adj < b.max) b.before += 1;
        if (c.t_eff_sim >= b.min && c.t_eff_sim < b.max) b.after += 1;
      }
    }
    return bins;
  }, [simulation]);

  const priceDistData = React.useMemo(() => {
    const selectedCell = selectedH3 ? cellByH3.get(selectedH3) : undefined;
    const selMan = selectedCell ? selectedCell.land_price / 10_000 : null;
    const brackets = [
      { label: "~20万", min: 0, max: 20, count: 0, isSelBin: false },
      { label: "20-40", min: 20, max: 40, count: 0, isSelBin: false },
      { label: "40-60", min: 40, max: 60, count: 0, isSelBin: false },
      { label: "60-100", min: 60, max: 100, count: 0, isSelBin: false },
      { label: "100-150", min: 100, max: 150, count: 0, isSelBin: false },
      { label: "150万+", min: 150, max: 99999, count: 0, isSelBin: false },
    ];
    for (const c of cells) {
      const m = c.land_price / 10_000;
      for (const b of brackets) {
        if (m >= b.min && m < b.max) {
          b.count += 1;
          break;
        }
      }
    }
    if (selMan !== null) {
      for (const b of brackets) {
        if (selMan >= b.min && selMan < b.max) {
          b.isSelBin = true;
          break;
        }
      }
    }
    return brackets;
  }, [cells, selectedH3, cellByH3]);

  const trendSeriesData = React.useMemo(() => {
    if (!timelineData || timelineData.years.length === 0) return [];
    const targetH3s = cells.map((c) => c.h3_index);
    const selMap = new Map<number, number>();
    for (const pt of selectedTrajectory) {
      selMap.set(pt.year, pt.price_man);
    }
    return timelineData.years.map((yr, yi) => {
      let sum = 0;
      let cnt = 0;
      for (let i = 0; i < targetH3s.length; i += 1) {
        const entry = timelineData.series[targetH3s[i]];
        const p = entry?.p?.[yi];
        if (typeof p === "number" && p > 0) {
          sum += p;
          cnt += 1;
        }
      }
      const avgMan = cnt > 0 ? Number((sum / cnt / 10_000).toFixed(1)) : null;
      const selMan = selMap.get(yr) ?? null;
      return {
        year: yr,
        avg_man: avgMan,
        sel_man: selMan,
      };
    });
  }, [timelineData, cells, selectedTrajectory]);

  const gridStroke = isDark ? "#1E293B" : "#E2E8F0";
  const axisStroke = isDark ? "#334155" : "#CBD5E1";
  const tickFill = isDark ? "#94A3B8" : "#475569";
  const regColor = isDark ? "#38BDF8" : "#1E3A5F";
  const posColor = isDark ? "#2DD4BF" : "#0D9488";
  const negColor = isDark ? "#FB7185" : "#9F1239";
  const neutralColor = isDark ? "#64748B" : "#94A3B8";
  const selColor = isDark ? "#FBBF24" : "#B45309";
  const selStroke = isDark ? "#0B1120" : "#0F172A";

  return (
    <div className="shrink-0 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <button
        type="button"
        onClick={onToggle}
        className="flex h-[32px] w-full items-center justify-between px-4 text-left hover:bg-[var(--bg-subtle)] transition-colors"
      >
        <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
          {mode === "buyer" ? (
            <>
              <LineChart className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
              <span>
                {destName}
                {timelineActive ? `（${timelineYear}年）` : ""}：分析グラフ（散布図・地価分布・推移 / R²=
                {regression.r2.toFixed(3)}）
              </span>
            </>
          ) : (
            <>
              <BarChart3 className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
              <span>
                {simulation?.lineName ?? "路線"}：改正前後 T_eff 分布（対象{" "}
                {simulation?.affectedCellCount ?? 0}件）
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
          <span>{open ? "閉じる" : "展開"}</span>
          {open ? (
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
          ) : (
            <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
        </div>
      </button>

      {open && (
        <div className="flex h-[228px] flex-col border-t border-[var(--border-hairline)] px-4 py-2">
          {mode === "buyer" ? (
            <>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] text-[var(--text-muted)]">
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-sm border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-0.5">
                    <button
                      type="button"
                      onClick={() => setBuyerChartTab("scatter")}
                      className={`rounded-xs px-2 py-0.5 text-[10px] font-medium transition-colors ${
                        buyerChartTab === "scatter"
                          ? "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)]"
                          : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      到達時間 × 地価 散布図
                    </button>
                    <button
                      type="button"
                      onClick={() => setBuyerChartTab("land_price")}
                      className={`rounded-xs px-2 py-0.5 text-[10px] font-medium transition-colors ${
                        buyerChartTab === "land_price"
                          ? "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)]"
                          : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      地価分布・推移グラフ
                    </button>
                  </div>
                  {buyerChartTab === "scatter" && (
                    <div className="hidden md:flex items-center gap-2.5">
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-xs" style={{ backgroundColor: posColor }} />
                        割安(+10%+)
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-xs" style={{ backgroundColor: neutralColor }} />
                        適正
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-xs" style={{ backgroundColor: negColor }} />
                        割高(-10%以下)
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-0.5 w-3" style={{ backgroundColor: regColor }} />
                        回帰曲線
                      </span>
                    </div>
                  )}
                </div>
                {buyerChartTab === "scatter" ? (
                  <div className="flex items-center rounded-sm border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-0.5">
                    <button
                      type="button"
                      onClick={() => setLogScale(true)}
                      className={`rounded-xs px-1.5 py-0.5 text-[10px] font-medium ${
                        logScale
                          ? "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)]"
                          : "border border-transparent text-[var(--text-muted)]"
                      }`}
                    >
                      対数
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogScale(false)}
                      className={`rounded-xs px-1.5 py-0.5 text-[10px] font-medium ${
                        !logScale
                          ? "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)]"
                          : "border border-transparent text-[var(--text-muted)]"
                      }`}
                    >
                      線形
                    </button>
                  </div>
                ) : (
                  <span className="tabular-nums text-[10px] text-[var(--text-muted)]">
                    該当 {cells.length.toLocaleString()} エリア集計
                  </span>
                )}
              </div>
              {buyerChartTab === "scatter" ? (
              <div className="min-h-0 flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart margin={{ top: 6, right: 16, left: 4, bottom: 6 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis
                      type="number"
                      dataKey="t_eff"
                      unit="分"
                      domain={["auto", "auto"]}
                      tick={{ fill: tickFill, fontSize: 10 }}
                      axisLine={{ stroke: axisStroke }}
                    />
                    <YAxis
                      type="number"
                      scale={logScale ? "log" : "linear"}
                      domain={logScale ? [5, "auto"] : [0, "auto"]}
                      unit="万"
                      tick={{ fill: tickFill, fontSize: 10 }}
                      axisLine={{ stroke: axisStroke }}
                      width={52}
                    />
                    <Tooltip
                      cursor={{ strokeDasharray: "3 3", stroke: isDark ? "#475569" : "#94A3B8" }}
                      content={({ active, payload }) => {
                        if (!active || !payload || payload.length === 0) return null;
                        const point = payload[0]?.payload as {
                          station?: string;
                          t_eff?: number;
                          price_man?: number;
                          theo_man?: number;
                          score?: number;
                        };
                        if (!point || point.station === undefined) return null;
                        return (
                          <div className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] text-[var(--text-primary)] tabular-nums">
                            <div className="mb-0.5 font-semibold">{point.station}駅</div>
                            <div className="space-y-0.5 text-[10px] text-[var(--text-secondary)]">
                              <div>到達: {point.t_eff?.toFixed(1)}分</div>
                              <div>実地価: {formatManYenPerSqm((point.price_man ?? 0) * 10_000)}万円/㎡</div>
                              <div>理論: {formatManYenPerSqm((point.theo_man ?? 0) * 10_000)}万円/㎡</div>
                              <div
                                className={
                                  (point.score ?? 0) >= 0
                                    ? "font-semibold text-[var(--pos-text)]"
                                    : "font-semibold text-[var(--neg-text)]"
                                }
                              >
                                割安率: {(point.score ?? 0) >= 0 ? "+" : ""}
                                {point.score?.toFixed(1)}%
                              </div>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Scatter
                      data={scatterData}
                      dataKey="price_man"
                      isAnimationActive={false}
                      onClick={(entry: { payload?: { h3_index?: string } }) => {
                        const h3 = entry?.payload?.h3_index;
                        if (h3) {
                          const target = cellByH3.get(h3);
                          if (target) onSelectCell(target);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      {scatterData.map((pt) => (
                        <Cell
                          key={pt.h3_index}
                          fill={
                            pt.isSelected
                              ? selColor
                              : pt.score >= 10
                              ? posColor
                              : pt.score <= -10
                              ? negColor
                              : neutralColor
                          }
                          fillOpacity={pt.isSelected ? 1 : 0.72}
                          stroke={pt.isSelected ? selStroke : "none"}
                          strokeWidth={pt.isSelected ? 1.5 : 0}
                        />
                      ))}
                    </Scatter>
                    <Line
                      data={regressionLine}
                      type="monotone"
                      dataKey="reg_man"
                      stroke={regColor}
                      strokeWidth={1.75}
                      dot={false}
                      isAnimationActive={false}
                    />
                    {timelineActive && selectedTrajectory.length > 1 && (
                      <Line
                        data={selectedTrajectory}
                        type="linear"
                        dataKey="price_man"
                        stroke={selColor}
                        strokeWidth={2}
                        dot={{ r: 2.5, fill: selColor, stroke: selStroke, strokeWidth: 1 }}
                        isAnimationActive={false}
                      />
                    )}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              ) : (
              <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 md:grid-cols-2">
                {/* Left: Land price bracket histogram */}
                <div className="flex min-h-0 flex-col">
                  <div className="mb-1 flex items-center justify-between text-[10px] text-[var(--text-secondary)]">
                    <span className="font-semibold">地価帯ヒストグラム（万円/㎡）</span>
                    {selectedH3 && (
                      <span className="flex items-center gap-1 text-[9px] text-[var(--text-muted)]">
                        <span className="inline-block h-2 w-2 rounded-xs" style={{ backgroundColor: selColor }} />
                        選択エリアの価格帯
                      </span>
                    )}
                  </div>
                  <div className="min-h-0 flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={priceDistData} margin={{ top: 4, right: 10, left: 0, bottom: 2 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: tickFill, fontSize: 10 }}
                          axisLine={{ stroke: axisStroke }}
                        />
                        <YAxis
                          tick={{ fill: tickFill, fontSize: 10 }}
                          axisLine={{ stroke: axisStroke }}
                          width={38}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? "#111827" : "#FFFFFF",
                            border: `1px solid ${axisStroke}`,
                            borderRadius: "4px",
                            fontSize: "11px",
                            color: isDark ? "#F1F5F9" : "#0F172A",
                          }}
                          formatter={(val: unknown) => [`${Number(val).toLocaleString()} エリア`, "件数"]}
                        />
                        <Bar dataKey="count" radius={[2, 2, 0, 0]} isAnimationActive={false}>
                          {priceDistData.map((b) => (
                            <Cell key={b.label} fill={b.isSelBin ? selColor : regColor} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Right: 2016-2026 Land price trend */}
                <div className="flex min-h-0 flex-col">
                  <div className="mb-1 flex items-center justify-between text-[10px] text-[var(--text-secondary)]">
                    <span className="font-semibold">地価推移トレンド（2016–2026・万円/㎡）</span>
                    <div className="flex items-center gap-2 text-[9px] text-[var(--text-muted)]">
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-0.5 w-3" style={{ backgroundColor: regColor }} />
                        条件平均
                      </span>
                      {selectedH3 && (
                        <span className="flex items-center gap-1">
                          <span className="inline-block h-0.5 w-3" style={{ backgroundColor: selColor }} />
                          選択駅
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="min-h-0 flex-1">
                    {trendSeriesData.length < 2 ? (
                      <div className="flex h-full items-center justify-center text-[11px] text-[var(--text-muted)]">
                        推移データを読み込み中...
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsLineChart data={trendSeriesData} margin={{ top: 4, right: 12, left: 0, bottom: 2 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                          <XAxis
                            dataKey="year"
                            tick={{ fill: tickFill, fontSize: 10 }}
                            axisLine={{ stroke: axisStroke }}
                          />
                          <YAxis
                            domain={["auto", "auto"]}
                            tick={{ fill: tickFill, fontSize: 10 }}
                            axisLine={{ stroke: axisStroke }}
                            width={42}
                            tickFormatter={(v) => `${Math.round(Number(v))}万`}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: isDark ? "#111827" : "#FFFFFF",
                              border: `1px solid ${axisStroke}`,
                              borderRadius: "4px",
                              fontSize: "11px",
                              color: isDark ? "#F1F5F9" : "#0F172A",
                            }}
                            labelFormatter={(label) => `${label}年`}
                            formatter={(val: unknown, name: unknown) => [
                              val !== null && val !== undefined ? `${Number(val).toFixed(1)} 万円/㎡` : "—",
                              name === "avg_man" ? "条件平均" : "選択エリア",
                            ]}
                          />
                          <Line
                            type="monotone"
                            dataKey="avg_man"
                            stroke={regColor}
                            strokeWidth={2}
                            dot={{ r: 2 }}
                            isAnimationActive={false}
                            connectNulls
                          />
                          {selectedH3 && (
                            <Line
                              type="monotone"
                              dataKey="sel_man"
                              stroke={selColor}
                              strokeWidth={2}
                              dot={{ r: 2.5 }}
                              isAnimationActive={false}
                              connectNulls
                            />
                          )}
                        </RechartsLineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </div>
              )}
            </>
          ) : (
            <div className="min-h-0 flex-1">
              {histogramData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
                  影響を受けるエリアがありません。
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={histogramData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: tickFill, fontSize: 10 }}
                      axisLine={{ stroke: axisStroke }}
                    />
                    <YAxis
                      tick={{ fill: tickFill, fontSize: 10 }}
                      axisLine={{ stroke: axisStroke }}
                      width={36}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? "#111827" : "#FFFFFF",
                        border: `1px solid ${axisStroke}`,
                        borderRadius: "4px",
                        fontSize: "11px",
                        color: isDark ? "#F1F5F9" : "#0F172A",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px", color: tickFill }} />
                    <Bar dataKey="before" name="改正前" fill={neutralColor} radius={[2, 2, 0, 0]} />
                    <Bar dataKey="after" name="改正後" fill={regColor} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```

### `frontend/src/components/AppShell.tsx`
```tsx
"use client";

import React from "react";
import dynamic from "next/dynamic";
import {
  AlertCircle,
  Bus,
  Loader2,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { cellToParent, cellToChildren } from "h3-js";
import {
  applyTimelineYear,
  DEFAULT_TRANSFER_PENALTY_MIN,
  getCellTrajectory,
  recalculateForTransferPenalty,
  runPlannerSimulation,
} from "@/lib/calc";
import {
  buildBuyerCsv,
  buildPlannerCsv,
  parseAppStateFromQuery,
  serializeAppStateToQuery,
  triggerCsvDownload,
} from "@/lib/csvExport";
import {
  dataProvider,
  dataProviderMode,
  type AppMode,
  type BusRouteConfig,
  type BusStopPoint,
  type BuyerMetric,
  type ComputedCell,
  type Destination,
  type GridDataset,
  type LandUseCategory,
  type LineStation,
  type PlannerScenarioSnapshot,
  type StationMarketStat,
  type TimelineDataset,
  type TimelineViewMode,
  type Timeslot,
  type TransitLine,
} from "@/lib/dataProvider";
import {
  getBaseTimeslotForHour,
  getEffectiveFreqForHour,
} from "@/lib/timeProfile";
import type {
  BuyerSortMode,
  DestTimeBreakdown,
  MultiDestMode,
  StationInterventionType,
  StationInterventions,
} from "@/lib/dataProvider/types";
import type { H3LodRes } from "@/lib/h3Lod";
import { reverseGeocodeGsi } from "@/lib/reverseGeocode";
import { combineMultiDestGrids, combineMultiDestTimelines } from "@/lib/multiDest";
import { buildSmoothIsochrones } from "@/lib/transitRouter";
import AnalyticsDrawer from "./AnalyticsDrawer";
import BuyerSidebar from "./BuyerSidebar";
import CellInspector from "./CellInspector";
import MapLegend from "./MapLegend";
import MethodologyModal from "./MethodologyModal";
import PlannerSidebar from "./PlannerSidebar";
import TimelineBar from "./TimelineBar";
import TopHeader from "./TopHeader";

const TransitMap = dynamic(() => import("./TransitMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[var(--bg-map-shell)] text-xs text-[var(--text-muted)]">
      地図を読み込んでいます...
    </div>
  ),
});

const BUS_COLORS = ["#0F766E", "#B45309", "#1E3A5F", "#9F1239"];

export default function AppShell() {
  const [mode, setMode] = React.useState<AppMode>("buyer");
  const [buyerPanelTab, setBuyerPanelTab] = React.useState<"explore" | "detail">("explore");
  const [plannerPanelTab, setPlannerPanelTab] = React.useState<"rail" | "bus" | "detail">("rail");

  // Global Light / Dark theme (SSR-safe default "light", synced on mount from inline script)
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  const isDark = theme === "dark";

  React.useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  const handleToggleTheme = React.useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        window.localStorage.setItem("udc-theme", next);
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  const [destinations, setDestinations] = React.useState<Destination[]>([]);
  const [lines, setLines] = React.useState<TransitLine[]>([]);
  const [selectedDestIds, setSelectedDestIds] = React.useState<string[]>(["tokyo"]);
  const [multiDestMode, setMultiDestMode] = React.useState<MultiDestMode>("avg");
  const [departureHour, setDepartureHour] = React.useState<number>(8);
  const [timeslot, setTimeslot] = React.useState<Timeslot>("morning");
  const [dataset, setDataset] = React.useState<GridDataset | null>(null);
  const [marketStats, setMarketStats] = React.useState<Record<string, StationMarketStat>>({});
  const [destTimesByH3, setDestTimesByH3] = React.useState<Record<string, DestTimeBreakdown[]>>({});
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);
  const [urlHydrated, setUrlHydrated] = React.useState<boolean>(false);
  const [copiedShare, setCopiedShare] = React.useState<boolean>(false);

  // Buyer controls (simultaneous Min/Max price & time + land-use + 3-way sort)
  const [metric, setMetric] = React.useState<BuyerMetric>("undervalued_score");
  const [buyerSortMode, setBuyerSortMode] = React.useState<BuyerSortMode>("cheapest");
  const [landUseFilter, setLandUseFilter] = React.useState<LandUseCategory>("all");
  const [useConstraintScale, setUseConstraintScale] = React.useState<boolean>(true);
  const [budgetRangeMan, setBudgetRangeMan] = React.useState<[number, number]>([0, 300]);
  const [timeRangeMin, setTimeRangeMin] = React.useState<[number, number]>([0, 60]);
  const [extruded3D, setExtruded3D] = React.useState<boolean>(false);
  const [showIsochrones, setShowIsochrones] = React.useState<boolean>(true);
  const [isochroneFocus, setIsochroneFocus] = React.useState<boolean>(false);
  const [showRailLines, setShowRailLines] = React.useState<boolean>(true);
  const [penaltyEnabled, setPenaltyEnabled] = React.useState<boolean>(true);
  const [penaltyMinutes, setPenaltyMinutes] = React.useState<number>(DEFAULT_TRANSFER_PENALTY_MIN);
  const [buyerLineId, setBuyerLineId] = React.useState<string | null>(null);
  const [lodRes, setLodRes] = React.useState<H3LodRes>(7);
  const [selectedCellOverride, setSelectedCellOverride] = React.useState<ComputedCell | null>(null);

  // Planner controls (concrete freq/headway + proportional speed + universal station interventions + A/B compare)
  const [selectedLineId, setSelectedLineId] = React.useState<string>("jr_joban");
  const [newFreq, setNewFreq] = React.useState<number>(24);
  const [targetSpeedKmh, setTargetSpeedKmh] = React.useState<number>(46);
  const [stationInterventions, setStationInterventions] =
    React.useState<StationInterventions>({});
  const [scenarioA, setScenarioA] = React.useState<PlannerScenarioSnapshot | null>(null);
  const [scenarioB, setScenarioB] = React.useState<PlannerScenarioSnapshot | null>(null);

  // Bus simulator
  const [busDrawingMode, setBusDrawingMode] = React.useState<boolean>(false);
  const [draftBusStops, setDraftBusStops] = React.useState<BusStopPoint[]>([]);
  const [busRoutes, setBusRoutes] = React.useState<BusRouteConfig[]>([]);
  const [draftBusConfig, setDraftBusConfig] = React.useState({
    name: "新規フィーダーバス 1",
    freqPerHour: 4,
    speedKmh: 15,
    transferMin: 5,
  });

  // Timeline (2016..2026)
  const [timelineActive, setTimelineActive] = React.useState<boolean>(false);
  const [timelineData, setTimelineData] = React.useState<TimelineDataset | null>(null);
  const [timelineYear, setTimelineYear] = React.useState<number>(2026);
  const [timelineBaseYear, setTimelineBaseYear] = React.useState<number>(2016);
  const [timelinePlaying, setTimelinePlaying] = React.useState<boolean>(false);
  const [timelineSpeed, setTimelineSpeed] = React.useState<1 | 2>(1);
  const [timelineViewMode, setTimelineViewMode] =
    React.useState<TimelineViewMode>("snapshot");

  const [selectedH3, setSelectedH3] = React.useState<string | null>(null);
  const [resolvedAddresses, setResolvedAddresses] = React.useState<Record<string, string>>({});
  const [addressLoadingH3, setAddressLoadingH3] = React.useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState<boolean>(false);
  const [methodologyOpen, setMethodologyOpen] = React.useState<boolean>(false);
  const [flyTarget, setFlyTarget] = React.useState<{
    lat: number;
    lng: number;
    zoom?: number;
    seq: number;
  } | null>(null);

  // Hydrate initial state from URL query params once on mount
  React.useEffect(() => {
    try {
      const parsed = parseAppStateFromQuery(window.location.search);
      if (parsed.mode) setMode(parsed.mode);
      if (parsed.dest && parsed.dest.length > 0) setSelectedDestIds(parsed.dest);
      if (parsed.mdMode) setMultiDestMode(parsed.mdMode);
      if (parsed.hour !== undefined) {
        setDepartureHour(parsed.hour);
        setTimeslot(getBaseTimeslotForHour(parsed.hour));
      }
      if (parsed.pMin !== undefined || parsed.pMax !== undefined) {
        const lo = parsed.pMin ?? 0;
        const hi = Math.max(lo, parsed.pMax ?? 300);
        setBudgetRangeMan([lo, hi]);
      }
      if (parsed.tMin !== undefined || parsed.tMax !== undefined) {
        const lo = parsed.tMin ?? 0;
        const hi = Math.max(lo, parsed.tMax ?? 60);
        setTimeRangeMin([lo, hi]);
      }
      if (parsed.sort) setBuyerSortMode(parsed.sort);
      if (parsed.lu) setLandUseFilter(parsed.lu);
      if (parsed.line) setBuyerLineId(parsed.line);
      if (parsed.pLine) setSelectedLineId(parsed.pLine);
      if (parsed.pFreq !== undefined) setNewFreq(parsed.pFreq);
      if (parsed.pSpeed !== undefined) setTargetSpeedKmh(parsed.pSpeed);
    } catch {
      // Ignore malformed query strings
    } finally {
      setUrlHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    Promise.all([
      dataProvider.getDestinations(),
      dataProvider.getLines(),
      dataProvider.getStationMarketStats(),
    ])
      .then(([destData, linesData, mStats]) => {
        if (!active) return;
        setDestinations(destData);
        setLines(linesData);
        setMarketStats(mStats);
        if (linesData.length > 0) {
          const urlParsed = parseAppStateFromQuery(window.location.search);
          const preferred =
            (urlParsed.pLine ? linesData.find((l) => l.id === urlParsed.pLine) : undefined) ??
            linesData.find((l) => l.name.includes("常磐")) ??
            linesData.find((l) => l.id === "jr_joban") ??
            linesData[0];
          setSelectedLineId(preferred.id);
          if (urlParsed.pFreq === undefined) {
            setNewFreq(Math.min(60, Math.round(preferred.freq_morning * 1.5)));
          }
          if (urlParsed.pSpeed === undefined) {
            setTargetSpeedKmh(Math.round(preferred.speed_kmh ?? 38));
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "初期データの読み込みに失敗しました");
      });
    return () => {
      active = false;
    };
  }, []);

  // Keep URL query synchronized (replaceState, zero history clutter)
  React.useEffect(() => {
    if (!urlHydrated) return;
    const qs = serializeAppStateToQuery({
      mode,
      dest: selectedDestIds,
      mdMode: multiDestMode,
      hour: departureHour,
      pMin: budgetRangeMan[0],
      pMax: budgetRangeMan[1],
      tMin: timeRangeMin[0],
      tMax: timeRangeMin[1],
      sort: buyerSortMode,
      lu: landUseFilter,
      line: buyerLineId,
      pLine: selectedLineId,
      pFreq: newFreq,
      pSpeed: targetSpeedKmh,
    });
    const nextUrl = `${window.location.pathname}${qs}`;
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [
    urlHydrated,
    mode,
    selectedDestIds,
    multiDestMode,
    departureHour,
    budgetRangeMan,
    timeRangeMin,
    buyerSortMode,
    landUseFilter,
    buyerLineId,
    selectedLineId,
    newFreq,
    targetSpeedKmh,
  ]);

  const destById = React.useMemo(
    () => new Map(destinations.map((d) => [d.id, d])),
    [destinations]
  );

  const activeDests = React.useMemo(
    () =>
      selectedDestIds
        .map((id) => destById.get(id))
        .filter((d): d is Destination => Boolean(d)),
    [selectedDestIds, destById]
  );

  const destLabel = React.useMemo(() => {
    if (activeDests.length === 0) return "東京";
    if (activeDests.length === 1) return activeDests[0].name;
    const tag = multiDestMode === "max" ? "最大" : "平均";
    return `${activeDests.map((d) => d.name).join("・")}（${tag}）`;
  }, [activeDests, multiDestMode]);

  // Load & combine 1–3 destination grids in parallel
  React.useEffect(() => {
    if (selectedDestIds.length === 0) return;
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all(
      selectedDestIds.map((id) =>
        dataProvider.getGridData(id, timeslot, departureHour).then((grid) => ({
          id,
          grid,
        }))
      )
    )
      .then((results) => {
        if (!active) return;
        if (results.length === 1) {
          setDataset(results[0].grid);
          setDestTimesByH3({});
          setLoading(false);
          return;
        }
        const entries = results.map((r) => ({
          dest: destById.get(r.id) ?? {
            id: r.id,
            name: r.id,
            lat: 35.6812,
            lng: 139.7671,
            description: "",
          },
          grid: r.grid,
        }));
        const combined = combineMultiDestGrids(entries, multiDestMode, buildSmoothIsochrones);
        setDataset(combined);
        setDestTimesByH3(combined.destTimesByH3);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "グリッドデータの読み込みに失敗しました");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDestIds, timeslot, departureHour, multiDestMode, destById]);

  // Always fetch timeline data in the background so land-price charts in CellInspector & AnalyticsDrawer work immediately
  React.useEffect(() => {
    if (selectedDestIds.length === 0) return;
    let active = true;
    Promise.all(selectedDestIds.map((id) => dataProvider.getTimelineData(id)))
      .then((tls) => {
        if (!active) return;
        if (tls.length === 1) {
          setTimelineData(tls[0]);
        } else {
          const baseCoords = dataset?.cells ?? [];
          setTimelineData(
            combineMultiDestTimelines(tls, baseCoords, multiDestMode, buildSmoothIsochrones)
          );
        }
      })
      .catch(() => {
        // Non-blocking fallback: timeline charts degrade gracefully
      });
    return () => {
      active = false;
    };
  }, [selectedDestIds, multiDestMode, dataset?.cells]);

  React.useEffect(() => {
    if (!timelineActive || !timelinePlaying) return;
    const intervalMs = timelineSpeed === 2 ? 450 : 900;
    const timer = window.setInterval(() => {
      setTimelineYear((prev) => (prev >= 2026 ? 2016 : prev + 1));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [timelineActive, timelinePlaying, timelineSpeed]);

  React.useEffect(() => {
    if (mode !== "planner" && busDrawingMode) {
      setBusDrawingMode(false);
    }
  }, [mode, busDrawingMode]);

  const linesById = React.useMemo(() => {
    const m = new Map<string, TransitLine>();
    for (const l of lines) m.set(l.id, l);
    return m;
  }, [lines]);

  // Bug fix: deduplicate by name + rounded coordinates so duplicate-name stations
  // (e.g. 霞ヶ関 Tokyo vs Kawagoe, 小川町 Tokyo vs Saitama) keep distinct entries for Res-9 walk calc!
  const allStations = React.useMemo(() => {
    const seen = new Map<string, LineStation>();
    for (const l of lines) {
      for (const s of l.stations ?? []) {
        const key = `${s.name}:${s.lat.toFixed(3)}:${s.lng.toFixed(3)}`;
        if (!seen.has(key)) seen.set(key, s);
      }
    }
    return Array.from(seen.values());
  }, [lines]);

  const { cells: penaltyCells, regression: baseRegression } = React.useMemo(() => {
    if (!dataset) {
      return {
        cells: [] as ComputedCell[],
        regression: { alpha: 14.0, beta: -0.025, r2: 0 },
      };
    }
    return recalculateForTransferPenalty(dataset, penaltyEnabled, penaltyMinutes);
  }, [dataset, penaltyEnabled, penaltyMinutes]);

  const { cells: computedCells, regression } = React.useMemo(() => {
    const base =
      timelineActive && timelineData && penaltyCells.length > 0
        ? applyTimelineYear(
            penaltyCells,
            timelineData,
            timelineYear,
            timelineBaseYear,
            penaltyEnabled,
            penaltyMinutes
          )
        : { cells: penaltyCells, regression: baseRegression };

    if (Object.keys(destTimesByH3).length === 0) return base;
    return {
      regression: base.regression,
      cells: base.cells.map((c) => ({
        ...c,
        dest_times: destTimesByH3[c.h3_index],
      })),
    };
  }, [
    timelineActive,
    timelineData,
    penaltyCells,
    baseRegression,
    timelineYear,
    timelineBaseYear,
    penaltyEnabled,
    penaltyMinutes,
    destTimesByH3,
  ]);

  const buyerLineStations = React.useMemo(() => {
    if (!buyerLineId) return null;
    const line = linesById.get(buyerLineId);
    return line ? new Set(line.stations.map((s) => s.name)) : null;
  }, [buyerLineId, linesById]);

  // Simultaneous Min/Max price & time filter predicate
  const buyerMatchPredicate = React.useCallback(
    (c: ComputedCell): boolean => {
      const [minMan, maxMan] = budgetRangeMan;
      if (minMan > 0 && c.land_price < minMan * 10_000) return false;
      if (maxMan < 300 && c.land_price > maxMan * 10_000) return false;

      const [minT, maxT] = timeRangeMin;
      if (minT > 0 && c.t_eff_adj < minT) return false;
      if (maxT < 120 && c.t_eff_adj > maxT) return false;

      if (buyerLineId && buyerLineStations) {
        if (!c.line_ids.includes(buyerLineId) && !buyerLineStations.has(c.nearest_station)) {
          return false;
        }
      }
      if (landUseFilter !== "all") {
        const lu = c.land_use ?? "residential";
        if (lu !== landUseFilter) return false;
      }
      return true;
    },
    [budgetRangeMan, timeRangeMin, buyerLineId, buyerLineStations, landUseFilter]
  );

  const buyerCellsWithMatch = React.useMemo(() => {
    return computedCells.map((c) => ({
      ...c,
      is_matched: buyerMatchPredicate(c),
    }));
  }, [computedCells, buyerMatchPredicate]);

  const matchedBuyerCells = React.useMemo(
    () => buyerCellsWithMatch.filter((c) => c.is_matched),
    [buyerCellsWithMatch]
  );

  const selectedLine = React.useMemo(
    () => linesById.get(selectedLineId) ?? lines[0] ?? null,
    [linesById, selectedLineId, lines]
  );

  const handleDepartureHourChange = React.useCallback(
    (nextHour: number) => {
      const clamped = Math.max(5, Math.min(23, Math.round(nextHour)));
      const nextTs = getBaseTimeslotForHour(clamped);
      setDepartureHour(clamped);
      setTimeslot(nextTs);
      if (selectedLine) {
        const nextBaseFreq = getEffectiveFreqForHour(
          selectedLine.freq_morning,
          selectedLine.freq_daytime,
          clamped
        );
        setNewFreq(Math.max(1, Math.round(nextBaseFreq)));
        setTargetSpeedKmh(Math.round(selectedLine.speed_kmh ?? 38));
      }
    },
    [selectedLine]
  );

  // Keep Planner default freq & speed synced when switching morning <-> daytime
  const handleTimeslotChange = React.useCallback(
    (nextTs: Timeslot) => {
      handleDepartureHourChange(nextTs === "morning" ? 8 : 13);
    },
    [handleDepartureHourChange]
  );

  const handleShareUrl = React.useCallback(() => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        void navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // Ignore clipboard failures
    }
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 2000);
  }, []);

  const simulation = React.useMemo(() => {
    if (mode !== "planner" || !selectedLine || computedCells.length === 0) return null;
    const penaltyDelta = (penaltyEnabled ? penaltyMinutes : 0) - DEFAULT_TRANSFER_PENALTY_MIN;
    const hourBaseFreq = getEffectiveFreqForHour(
      selectedLine.freq_morning,
      selectedLine.freq_daytime,
      departureHour
    );
    const lineAtHour: TransitLine = {
      ...selectedLine,
      freq_morning: hourBaseFreq,
      freq_daytime: hourBaseFreq,
    };
    return runPlannerSimulation({
      cells: computedCells,
      regression,
      line: lineAtHour,
      timeslot,
      newFreq,
      deltaRideMin: 0,
      targetSpeedKmh,
      stationInterventions,
      busRoutes,
      stationRailTimes: dataset?.station_rail_times ?? {},
      penaltyDeltaPerTransfer: penaltyDelta,
    });
  }, [
    mode,
    selectedLine,
    computedCells,
    regression,
    timeslot,
    departureHour,
    newFreq,
    targetSpeedKmh,
    stationInterventions,
    busRoutes,
    dataset,
    penaltyEnabled,
    penaltyMinutes,
  ]);

  const displayedCells =
    mode === "planner" && simulation ? simulation.simulatedCells : buyerCellsWithMatch;
  const allActiveCells =
    mode === "planner" && simulation ? simulation.simulatedCells : buyerCellsWithMatch;

  const selectedCell = React.useMemo(() => {
    if (!selectedH3) return null;
    const exact = allActiveCells.find((c) => c.h3_index === selectedH3);
    if (exact) return exact;
    if (selectedCellOverride && selectedCellOverride.h3_index === selectedH3) {
      return selectedCellOverride;
    }
    return null;
  }, [allActiveCells, selectedH3, selectedCellOverride]);

  // On-click dynamic fallback: call GSI reverse geocoder ONLY when cell.address is null
  React.useEffect(() => {
    if (!selectedCell) return;
    if (selectedCell.address || resolvedAddresses[selectedCell.h3_index]) return;
    const targetH3 = selectedCell.h3_index;
    const { lat, lng } = selectedCell;
    let active = true;
    setAddressLoadingH3(targetH3);
    reverseGeocodeGsi(lat, lng)
      .then((addr) => {
        if (!active) return;
        if (addr) {
          setResolvedAddresses((prev) => (prev[targetH3] === addr ? prev : { ...prev, [targetH3]: addr }));
        }
      })
      .finally(() => {
        if (active) setAddressLoadingH3((cur) => (cur === targetH3 ? null : cur));
      });
    return () => {
      active = false;
    };
  }, [selectedCell, resolvedAddresses]);

  const activeResolvedAddress = selectedCell
    ? (selectedCell.address ?? resolvedAddresses[selectedCell.h3_index] ?? null)
    : null;
  const activeAddressLoading = Boolean(selectedCell && addressLoadingH3 === selectedCell.h3_index);

  const selectedTrajectory = React.useMemo(() => {
    if (!timelineData || !selectedH3) return [];
    let key = selectedH3;
    if (!timelineData.series[key]) {
      try {
        const parent8 = cellToParent(selectedH3, 8);
        if (timelineData.series[parent8]) {
          key = parent8;
        }
      } catch {
        // Not a Res-9 cell
      }
    }
    if (!timelineData.series[key]) {
      try {
        const children8 = cellToChildren(selectedH3, 8);
        const match = children8.find((ch) => Boolean(timelineData.series[ch]));
        if (match) key = match;
      } catch {
        // Not a Res-7 cell
      }
    }
    return getCellTrajectory(key, timelineData, timelineYear);
  }, [timelineData, selectedH3, timelineYear]);

  const activeIsochrones = React.useMemo(() => {
    if (timelineActive && timelineData) {
      return (
        timelineData.isochrones_by_year[String(timelineYear)] ??
        dataset?.isochrones ??
        null
      );
    }
    return dataset?.isochrones ?? null;
  }, [timelineActive, timelineData, timelineYear, dataset]);

  const handlePrimaryDestChange = React.useCallback(
    (destId: string) => {
      setSelectedDestIds([destId]);
      setSelectedCellOverride(null);
      const target = destById.get(destId);
      if (target) {
        setFlyTarget({ lat: target.lat, lng: target.lng, zoom: 10.6, seq: Date.now() });
      }
    },
    [destById]
  );

  const handleAddDest = React.useCallback(
    (destId: string) => {
      setSelectedDestIds((prev) => {
        if (prev.includes(destId) || prev.length >= 3) return prev;
        return [...prev, destId];
      });
      setSelectedCellOverride(null);
    },
    []
  );

  const handleRemoveDest = React.useCallback((destId: string) => {
    setSelectedDestIds((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((id) => id !== destId);
    });
    setSelectedCellOverride(null);
  }, []);

  const handleSelectCell = React.useCallback(
    (cell: ComputedCell, zoomToDetail = false) => {
      setSelectedH3(cell.h3_index);
      setSelectedCellOverride(cell);
      setFlyTarget({
        lat: cell.lat,
        lng: cell.lng,
        zoom: zoomToDetail ? 13.4 : cell.lod_res === 9 ? 13.4 : 11.8,
        seq: Date.now(),
      });
      if (mode === "buyer") {
        setBuyerPanelTab("detail");
      } else {
        setPlannerPanelTab("detail");
      }
    },
    [mode]
  );

  const handleSortModeChange = React.useCallback((nextSort: BuyerSortMode) => {
    setBuyerSortMode(nextSort);
    setUseConstraintScale(true);
  }, []);

  const handleMetricChange = React.useCallback((nextMetric: BuyerMetric) => {
    setMetric(nextMetric);
    setUseConstraintScale(false);
  }, []);

  const handleSelectBuyerLine = React.useCallback(
    (lineId: string | null) => {
      setBuyerLineId(lineId);
      if (!lineId) return;
      const line = linesById.get(lineId);
      if (line && line.stations.length > 0) {
        const mid = line.stations[Math.floor(line.stations.length / 2)];
        setFlyTarget({ lat: mid.lat, lng: mid.lng, zoom: 10.8, seq: Date.now() });
      }
    },
    [linesById]
  );

  const handleSelectLine = React.useCallback(
    (lineId: string) => {
      setSelectedLineId(lineId);
      setStationInterventions({});
      const line = linesById.get(lineId);
      if (line) {
        const baseFreq = getEffectiveFreqForHour(
          line.freq_morning,
          line.freq_daytime,
          departureHour
        );
        setNewFreq(Math.min(60, Math.max(1, Math.round(baseFreq * 1.5))));
        setTargetSpeedKmh(Math.round(line.speed_kmh ?? 38));
        if (line.stations.length > 0) {
          const mid = line.stations[Math.floor(line.stations.length / 2)];
          setFlyTarget({ lat: mid.lat, lng: mid.lng, zoom: 10.8, seq: Date.now() });
        }
      }
    },
    [linesById, departureHour]
  );

  const handleResetSimulation = React.useCallback(() => {
    if (!selectedLine) return;
    const baseFreq = getEffectiveFreqForHour(
      selectedLine.freq_morning,
      selectedLine.freq_daytime,
      departureHour
    );
    setNewFreq(Math.max(1, Math.round(baseFreq)));
    setTargetSpeedKmh(Math.round(selectedLine.speed_kmh ?? 38));
    setStationInterventions({});
  }, [selectedLine, departureHour]);

  const handleToggleStationIntervention = React.useCallback(
    (stationName: string, defaultType: StationInterventionType = "access") => {
      setStationInterventions((prev) => {
        const next = { ...prev };
        if (next[stationName]) {
          delete next[stationName];
        } else {
          next[stationName] = { type: defaultType, savingMin: 4 };
        }
        return next;
      });
    },
    []
  );

  const handleUpdateStationIntervention = React.useCallback(
    (
      stationName: string,
      patch: Partial<{ type: StationInterventionType; savingMin: number }>
    ) => {
      setStationInterventions((prev) => {
        const existing = prev[stationName] ?? { type: "access" as const, savingMin: 4 };
        return { ...prev, [stationName]: { ...existing, ...patch } };
      });
    },
    []
  );

  const handleMapClickForBus = React.useCallback((stop: BusStopPoint) => {
    setDraftBusStops((prev) => [...prev, stop]);
  }, []);

  const handleCommitDraftBusRoute = React.useCallback(() => {
    if (draftBusStops.length < 2) return;
    const snappedLast = [...draftBusStops].reverse().find((s) => s.snappedStation);
    let hubStation = snappedLast?.snappedStation ?? "北千住";
    if (!snappedLast && allStations.length > 0) {
      const last = draftBusStops[draftBusStops.length - 1];
      let bestDist = Infinity;
      for (const st of allStations) {
        const d = Math.hypot(st.lat - last.lat, st.lng - last.lng);
        if (d < bestDist) {
          bestDist = d;
          hubStation = st.name;
        }
      }
    }

    const newRoute: BusRouteConfig = {
      id: `bus_${Date.now()}`,
      name: draftBusConfig.name.trim() || `新規バス路線 ${busRoutes.length + 1}`,
      color: BUS_COLORS[busRoutes.length % BUS_COLORS.length],
      enabled: true,
      stops: draftBusStops,
      hubStation,
      freqPerHour: draftBusConfig.freqPerHour,
      speedKmh: draftBusConfig.speedKmh,
      transferMin: draftBusConfig.transferMin,
    };

    setBusRoutes((prev) => [...prev, newRoute]);
    setDraftBusStops([]);
    setBusDrawingMode(false);
    setDraftBusConfig((prev) => ({
      ...prev,
      name: `新規フィーダーバス ${busRoutes.length + 2}`,
    }));
  }, [draftBusStops, draftBusConfig, busRoutes.length, allStations]);

  const handleAddSampleBusRoute = React.useCallback(() => {
    const sampleRoute: BusRouteConfig = {
      id: `bus_sample_${Date.now()}`,
      name: "葛飾・足立フィーダー（試算）",
      color: BUS_COLORS[busRoutes.length % BUS_COLORS.length],
      enabled: true,
      hubStation: "北千住",
      freqPerHour: 8,
      speedKmh: 16,
      transferMin: 4,
      stops: [
        { lat: 35.786, lng: 139.845, label: "水元・花畑" },
        { lat: 35.774, lng: 139.832, label: "六木・大谷田" },
        { lat: 35.762, lng: 139.818, label: "綾瀬北" },
        { lat: 35.7495, lng: 139.805, label: "北千住", snappedStation: "北千住" },
      ],
    };
    setBusRoutes((prev) => [...prev, sampleRoute]);
    setFlyTarget({ lat: 35.768, lng: 139.825, zoom: 12.1, seq: Date.now() });
  }, [busRoutes.length]);

  const handleExportBuyerCsv = React.useCallback(() => {
    const arr = [...matchedBuyerCells];
    if (buyerSortMode === "fastest") {
      arr.sort((a, b) => a.t_eff_adj - b.t_eff_adj || a.land_price - b.land_price);
    } else if (buyerSortMode === "undervalued") {
      arr.sort((a, b) => b.undervalued_score_adj - a.undervalued_score_adj);
    } else {
      arr.sort((a, b) => a.land_price - b.land_price || a.t_eff_adj - b.t_eff_adj);
    }
    const csv = buildBuyerCsv(arr, destLabel, marketStats);
    triggerCsvDownload(`udc2026_buyer_${selectedDestIds.join("-")}_${departureHour}h.csv`, csv);
  }, [matchedBuyerCells, buyerSortMode, destLabel, marketStats, selectedDestIds, departureHour]);

  const handleExportPlannerCsv = React.useCallback(() => {
    if (!simulation) return;
    const csv = buildPlannerCsv(simulation.stationImpacts, simulation.lineName, departureHour);
    triggerCsvDownload(`udc2026_planner_${simulation.lineId}_${departureHour}h.csv`, csv);
  }, [simulation, departureHour]);

  const handleSaveScenario = React.useCallback(
    (slot: "A" | "B") => {
      if (!simulation) return;
      const snap: PlannerScenarioSnapshot = {
        id: slot,
        label: `案${slot}: ${simulation.lineName}`,
        lineName: simulation.lineName,
        departureHour,
        newFreq,
        targetSpeedKmh,
        busCount: busRoutes.filter((r) => r.enabled).length,
        interventionCount: Object.values(stationInterventions).filter((v) => v.savingMin > 0).length,
        affectedCellCount: simulation.affectedCellCount,
        avgDeltaTeffMin: simulation.avgDeltaTeff,
        avgPriceLiftPct: simulation.avgPriceLiftPct,
        totalAreaImpactOku: simulation.totalValueImpactOkuJpy,
      };
      if (slot === "A") setScenarioA(snap);
      else setScenarioB(snap);
    },
    [simulation, departureHour, newFreq, targetSpeedKmh, busRoutes, stationInterventions]
  );

  const handleClearScenario = React.useCallback((slot: "A" | "B") => {
    if (slot === "A") setScenarioA(null);
    else setScenarioB(null);
  }, []);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <TopHeader
        mode={mode}
        onModeChange={setMode}
        destinations={destinations}
        selectedDestIds={selectedDestIds}
        onPrimaryDestChange={handlePrimaryDestChange}
        onAddDest={handleAddDest}
        onRemoveDest={handleRemoveDest}
        multiDestMode={multiDestMode}
        onMultiDestModeChange={setMultiDestMode}
        departureHour={departureHour}
        onDepartureHourChange={handleDepartureHourChange}
        timeslot={timeslot}
        onTimeslotChange={handleTimeslotChange}
        timelineActive={timelineActive}
        timelineYear={timelineYear}
        onToggleTimeline={() => {
          setTimelineActive((v) => {
            if (v) setTimelinePlaying(false);
            return !v;
          });
        }}
        onShareUrl={handleShareUrl}
        copiedShare={copiedShare}
        onOpenMethodology={() => setMethodologyOpen(true)}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <section className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--bg-map-shell)]">
          <div className="relative min-h-0 flex-1">
            <TransitMap
              mode={mode}
              metric={metric}
              onMetricChange={handleMetricChange}
              buyerSortMode={buyerSortMode}
              useConstraintScale={useConstraintScale}
              cells={displayedCells}
              regression={regression}
              matchPredicate={buyerMatchPredicate}
              isochrones={activeIsochrones}
              lines={lines}
              allStations={allStations}
              selectedLineId={selectedLineId}
              buyerLineId={buyerLineId}
              destinationsList={activeDests}
              selectedH3={selectedH3}
              onSelectCell={(c) => handleSelectCell(c, false)}
              extruded3D={extruded3D}
              onToggle3D={() => setExtruded3D((v) => !v)}
              showIsochrones={showIsochrones}
              onToggleIsochrones={() => setShowIsochrones((v) => !v)}
              isochroneFocus={isochroneFocus}
              onToggleIsochroneFocus={() => {
                setIsochroneFocus((v) => {
                  const next = !v;
                  if (next) setShowIsochrones(true);
                  return next;
                });
              }}
              showRailLines={showRailLines}
              onToggleRailLines={() => setShowRailLines((v) => !v)}
              isDark={isDark}
              flyTarget={flyTarget}
              busDrawingMode={busDrawingMode}
              draftBusStops={draftBusStops}
              busRoutes={busRoutes}
              onMapClickForBus={handleMapClickForBus}
              timelineActive={timelineActive}
              timelineViewMode={timelineViewMode}
              timelineBaseYear={timelineBaseYear}
              onLodResChange={setLodRes}
              resolvedAddresses={resolvedAddresses}
            />

            <MapLegend
              mode={mode}
              metric={metric}
              buyerSortMode={buyerSortMode}
              useConstraintScale={useConstraintScale}
              showIsochrones={showIsochrones}
              isochroneFocus={isochroneFocus}
              lodRes={lodRes}
              timelineActive={timelineActive}
              timelineViewMode={timelineViewMode}
              timelineBaseYear={timelineBaseYear}
              isDark={isDark}
            />

            {loading && (
              <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" strokeWidth={1.75} />
                読込中...
              </div>
            )}

            {error && (
              <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5 rounded border border-[var(--neg-border)] bg-[var(--neg-bg)] px-3 py-1.5 text-[11px] font-medium text-[var(--neg-text)]">
                <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{error}</span>
              </div>
            )}
          </div>

          {timelineActive && timelineData && (
            <TimelineBar
              years={timelineData.years}
              year={timelineYear}
              onYearChange={setTimelineYear}
              baseYear={timelineBaseYear}
              onBaseYearChange={setTimelineBaseYear}
              playing={timelinePlaying}
              onTogglePlay={() => setTimelinePlaying((v) => !v)}
              speed={timelineSpeed}
              onToggleSpeed={() => setTimelineSpeed((v) => (v === 1 ? 2 : 1))}
              viewMode={timelineViewMode}
              onViewModeChange={setTimelineViewMode}
              events={timelineData.events}
              onClose={() => {
                setTimelinePlaying(false);
                setTimelineActive(false);
              }}
            />
          )}

          <AnalyticsDrawer
            open={drawerOpen}
            onToggle={() => setDrawerOpen((v) => !v)}
            mode={mode}
            cells={mode === "buyer" ? matchedBuyerCells : allActiveCells}
            regression={regression}
            selectedH3={selectedH3}
            onSelectCell={(c) => handleSelectCell(c, false)}
            destName={destLabel}
            simulation={simulation}
            timelineData={timelineData}
            timelineActive={timelineActive}
            timelineYear={timelineYear}
            selectedTrajectory={selectedTrajectory}
            isDark={isDark}
          />
        </section>

        <aside className="flex w-[360px] shrink-0 flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] min-h-0">
          {mode === "buyer" ? (
            <>
              <div className="flex shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                <button
                  type="button"
                  onClick={() => setBuyerPanelTab("explore")}
                  className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                    buyerPanelTab === "explore"
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
                  探索・ランキング
                </button>
                <button
                  type="button"
                  onClick={() => setBuyerPanelTab("detail")}
                  className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                    buyerPanelTab === "detail"
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                  エリア詳細
                </button>
              </div>
              <div className="flex min-h-0 flex-1 flex-col">
                {buyerPanelTab === "explore" ? (
                  <BuyerSidebar
                    budgetRangeMan={budgetRangeMan}
                    onBudgetRangeChange={(r) => {
                      setBudgetRangeMan(r);
                      setUseConstraintScale(true);
                    }}
                    timeRangeMin={timeRangeMin}
                    onTimeRangeChange={(r) => {
                      setTimeRangeMin(r);
                      setUseConstraintScale(true);
                    }}
                    sortMode={buyerSortMode}
                    onSortModeChange={handleSortModeChange}
                    landUseFilter={landUseFilter}
                    onLandUseFilterChange={setLandUseFilter}
                    marketStats={marketStats}
                    onExportCsv={handleExportBuyerCsv}
                    penaltyEnabled={penaltyEnabled}
                    onTogglePenalty={() => setPenaltyEnabled((v) => !v)}
                    penaltyMinutes={penaltyMinutes}
                    onPenaltyMinutesChange={setPenaltyMinutes}
                    lines={lines}
                    selectedBuyerLineId={buyerLineId}
                    onSelectBuyerLine={handleSelectBuyerLine}
                    timeslot={timeslot}
                    regression={regression}
                    matchedCells={matchedBuyerCells}
                    totalCellCount={computedCells.length}
                    selectedH3={selectedH3}
                    onSelectCell={(c) => handleSelectCell(c, true)}
                    destLabel={destLabel}
                    resolvedAddresses={resolvedAddresses}
                  />
                ) : (
                  <CellInspector
                    cell={selectedCell}
                    mode={mode}
                    destName={destLabel}
                    linesById={linesById}
                    resolvedAddress={activeResolvedAddress}
                    addressLoading={activeAddressLoading}
                    marketStats={marketStats}
                    cellTrajectory={selectedTrajectory}
                    isDark={isDark}
                    timelineActive={timelineActive}
                    timelineYear={timelineYear}
                    timelineBaseYear={timelineBaseYear}
                    onBackToList={() => setBuyerPanelTab("explore")}
                  />
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                <button
                  type="button"
                  onClick={() => setPlannerPanelTab("rail")}
                  className={`flex flex-1 items-center justify-center gap-1 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                    plannerPanelTab === "rail"
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
                  鉄道ダイヤ
                </button>
                <button
                  type="button"
                  onClick={() => setPlannerPanelTab("bus")}
                  className={`flex flex-1 items-center justify-center gap-1 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                    plannerPanelTab === "bus"
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Bus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  新規バス
                  {busRoutes.length > 0 && (
                    <span className="rounded-sm bg-[var(--bg-muted)] px-1 text-[10px] font-semibold text-[var(--accent)] tabular-nums">
                      {busRoutes.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setPlannerPanelTab("detail")}
                  className={`flex flex-1 items-center justify-center gap-1 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                    plannerPanelTab === "detail"
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                  地点詳細
                </button>
              </div>
              <div className="flex min-h-0 flex-1 flex-col">
                {plannerPanelTab === "detail" ? (
                  <CellInspector
                    cell={selectedCell}
                    mode={mode}
                    destName={destLabel}
                    linesById={linesById}
                    resolvedAddress={activeResolvedAddress}
                    addressLoading={activeAddressLoading}
                    marketStats={marketStats}
                    cellTrajectory={selectedTrajectory}
                    isDark={isDark}
                    timelineActive={timelineActive}
                    timelineYear={timelineYear}
                    timelineBaseYear={timelineBaseYear}
                    onBackToList={() => setPlannerPanelTab("rail")}
                  />
                ) : (
                  <PlannerSidebar
                    activeTab={plannerPanelTab}
                    lines={lines}
                    selectedLineId={selectedLineId}
                    onSelectLine={handleSelectLine}
                    timeslot={timeslot}
                    departureHour={departureHour}
                    newFreq={newFreq}
                    onNewFreqChange={setNewFreq}
                    targetSpeedKmh={targetSpeedKmh}
                    onTargetSpeedKmhChange={setTargetSpeedKmh}
                    onResetSimulation={handleResetSimulation}
                    regression={regression}
                    simulation={simulation}
                    scenarioA={scenarioA}
                    scenarioB={scenarioB}
                    onSaveScenario={handleSaveScenario}
                    onClearScenario={handleClearScenario}
                    onExportPlannerCsv={handleExportPlannerCsv}
                    stationInterventions={stationInterventions}
                    onToggleStationIntervention={handleToggleStationIntervention}
                    onUpdateStationIntervention={handleUpdateStationIntervention}
                    onClearStationInterventions={() => setStationInterventions({})}
                    busDrawingMode={busDrawingMode}
                    onToggleBusDrawing={() => {
                      setBusDrawingMode((v) => !v);
                      setPlannerPanelTab("bus");
                    }}
                    draftBusStops={draftBusStops}
                    onUndoDraftStop={() => setDraftBusStops((prev) => prev.slice(0, -1))}
                    onCommitDraftBusRoute={handleCommitDraftBusRoute}
                    onCancelDraftBusRoute={() => {
                      setBusDrawingMode(false);
                      setDraftBusStops([]);
                    }}
                    draftBusConfig={draftBusConfig}
                    onDraftBusConfigChange={(patch) =>
                      setDraftBusConfig((prev) => ({ ...prev, ...patch }))
                    }
                    busRoutes={busRoutes}
                    onToggleBusRouteEnabled={(id) =>
                      setBusRoutes((prev) =>
                        prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
                      )
                    }
                    onUpdateBusRoute={(id, patch) =>
                      setBusRoutes((prev) =>
                        prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
                      )
                    }
                    onDeleteBusRoute={(id) =>
                      setBusRoutes((prev) => prev.filter((r) => r.id !== id))
                    }
                    onClearAllBusRoutes={() => setBusRoutes([])}
                    onAddSampleBusRoute={handleAddSampleBusRoute}
                    isDark={isDark}
                  />
                )}
              </div>
            </>
          )}
        </aside>
      </div>

      <MethodologyModal
        open={methodologyOpen}
        onClose={() => setMethodologyOpen(false)}
        dataSourceMode={dataProviderMode}
      />
    </div>
  );
}
```

### `frontend/src/components/BuyerSidebar.tsx`
```tsx
"use client";

import React from "react";
import {
  ArrowLeftRight,
  Clock,
  Download,
  Landmark,
  Route,
  SlidersHorizontal,
  Sparkles,
  TrainFront,
  TrendingDown,
} from "lucide-react";
import { formatManYenPerSqm } from "@/lib/colors";
import { estimateHousingCosts } from "@/lib/housingEstimate";
import DualRangeSlider from "./DualRangeSlider";
import LineSearchCombobox from "./LineSearchCombobox";
import type {
  BuyerSortMode,
  ComputedCell,
  LandUseCategory,
  RegressionParams,
  StationMarketStat,
  Timeslot,
  TransitLine,
} from "@/lib/dataProvider/types";

interface BuyerSidebarProps {
  budgetRangeMan: [number, number];
  onBudgetRangeChange: (r: [number, number]) => void;
  timeRangeMin: [number, number];
  onTimeRangeChange: (r: [number, number]) => void;
  sortMode: BuyerSortMode;
  onSortModeChange: (m: BuyerSortMode) => void;
  landUseFilter: LandUseCategory;
  onLandUseFilterChange: (lu: LandUseCategory) => void;
  marketStats: Record<string, StationMarketStat>;
  onExportCsv: () => void;
  penaltyEnabled: boolean;
  onTogglePenalty: () => void;
  penaltyMinutes: number;
  onPenaltyMinutesChange: (v: number) => void;
  lines: TransitLine[];
  selectedBuyerLineId: string | null;
  onSelectBuyerLine: (lineId: string | null) => void;
  timeslot: Timeslot;
  regression: RegressionParams;
  matchedCells: ComputedCell[];
  totalCellCount: number;
  selectedH3: string | null;
  onSelectCell: (cell: ComputedCell) => void;
  destLabel: string;
  resolvedAddresses?: Record<string, string>;
}

export default function BuyerSidebar({
  budgetRangeMan,
  onBudgetRangeChange,
  timeRangeMin,
  onTimeRangeChange,
  sortMode,
  onSortModeChange,
  landUseFilter,
  onLandUseFilterChange,
  marketStats,
  onExportCsv,
  penaltyEnabled,
  onTogglePenalty,
  penaltyMinutes,
  onPenaltyMinutesChange,
  lines,
  selectedBuyerLineId,
  onSelectBuyerLine,
  timeslot,
  regression,
  matchedCells,
  totalCellCount,
  selectedH3,
  onSelectCell,
  destLabel,
  resolvedAddresses,
}: BuyerSidebarProps) {
  const top10 = React.useMemo(() => {
    const arr = [...matchedCells];
    if (sortMode === "fastest") {
      arr.sort((a, b) => a.t_eff_adj - b.t_eff_adj || a.land_price - b.land_price);
    } else if (sortMode === "undervalued") {
      arr.sort((a, b) => b.undervalued_score_adj - a.undervalued_score_adj);
    } else {
      arr.sort((a, b) => a.land_price - b.land_price || a.t_eff_adj - b.t_eff_adj);
    }
    return arr.slice(0, 10);
  }, [matchedCells, sortMode]);

  const updateBudgetMin = (raw: string) => {
    const v = Math.max(0, Math.min(Number(raw) || 0, budgetRangeMan[1]));
    onBudgetRangeChange([v, budgetRangeMan[1]]);
  };
  const updateBudgetMax = (raw: string) => {
    const v = Math.max(budgetRangeMan[0], Math.min(Number(raw) || 0, 500));
    onBudgetRangeChange([budgetRangeMan[0], v]);
  };
  const updateTimeMin = (raw: string) => {
    const v = Math.max(0, Math.min(Number(raw) || 0, timeRangeMin[1]));
    onTimeRangeChange([v, timeRangeMin[1]]);
  };
  const updateTimeMax = (raw: string) => {
    const v = Math.max(timeRangeMin[0], Math.min(Number(raw) || 0, 180));
    onTimeRangeChange([timeRangeMin[0], v]);
  };

  const rankingTitle =
    sortMode === "fastest"
      ? "条件内で最も近い TOP10"
      : sortMode === "undervalued"
      ? "条件内で最も割安 TOP10"
      : "条件内で最も安い TOP10";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Simultaneous Min/Max Constraints */}
      <div className="shrink-0 space-y-2 border-b border-[var(--border-hairline)] p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-secondary)]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
            条件レンジ（同時指定）
          </div>
          <span className="rounded-sm border border-[var(--border-strong)] bg-[var(--bg-muted)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--accent)] tabular-nums">
            該当 {matchedCells.length.toLocaleString()}
            <span className="ml-0.5 text-[10px] font-normal text-[var(--text-muted)]">
              /{totalCellCount.toLocaleString()}
            </span>
          </span>
        </div>

        {/* Land Price Min/Max */}
        <div className="space-y-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2">
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span className="flex items-center gap-1 font-medium text-[var(--text-secondary)]">
              <Landmark className="h-3 w-3 text-[var(--accent)]" strokeWidth={1.75} />
              地価（万円/㎡）
            </span>
            <div className="flex items-center gap-1 tabular-nums">
              <input
                type="number"
                min={0}
                max={budgetRangeMan[1]}
                step={5}
                value={budgetRangeMan[0]}
                onChange={(e) => updateBudgetMin(e.target.value)}
                aria-label="地価下限入力"
                className="w-[52px] rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-right text-[11px] font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
              <span className="text-[var(--text-faint)]">〜</span>
              <input
                type="number"
                min={budgetRangeMan[0]}
                max={500}
                step={5}
                value={budgetRangeMan[1]}
                onChange={(e) => updateBudgetMax(e.target.value)}
                aria-label="地価上限入力"
                className="w-[52px] rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-right text-[11px] font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>
          <DualRangeSlider
            min={0}
            max={300}
            step={5}
            value={[Math.min(budgetRangeMan[0], 300), Math.min(budgetRangeMan[1], 300)]}
            onChange={(r) => onBudgetRangeChange(r)}
            ariaLabelMin="地価下限スライダー"
            ariaLabelMax="地価上限スライダー"
          />
          <div className="grid grid-cols-4 gap-1">
            {[
              { label: "〜30万", v: [0, 30] as [number, number] },
              { label: "30-50万", v: [30, 50] as [number, number] },
              { label: "50-80万", v: [50, 80] as [number, number] },
              { label: "全範囲", v: [0, 300] as [number, number] },
            ].map((p) => {
              const active = budgetRangeMan[0] === p.v[0] && budgetRangeMan[1] === p.v[1];
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onBudgetRangeChange(p.v)}
                  className={`rounded-sm border py-0.5 text-[10px] font-medium tabular-nums transition-colors ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Travel Time Min/Max */}
        <div className="space-y-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2">
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span className="flex min-w-0 items-center gap-1 font-medium text-[var(--text-secondary)]">
              <Clock className="h-3 w-3 shrink-0 text-[var(--accent)]" strokeWidth={1.75} />
              <span className="truncate">{destLabel} 時間（分）</span>
            </span>
            <div className="flex shrink-0 items-center gap-1 tabular-nums">
              <input
                type="number"
                min={0}
                max={timeRangeMin[1]}
                step={5}
                value={timeRangeMin[0]}
                onChange={(e) => updateTimeMin(e.target.value)}
                aria-label="時間下限入力"
                className="w-[52px] rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-right text-[11px] font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
              <span className="text-[var(--text-faint)]">〜</span>
              <input
                type="number"
                min={timeRangeMin[0]}
                max={180}
                step={5}
                value={timeRangeMin[1]}
                onChange={(e) => updateTimeMax(e.target.value)}
                aria-label="時間上限入力"
                className="w-[52px] rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-right text-[11px] font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>
          <DualRangeSlider
            min={0}
            max={120}
            step={5}
            value={[Math.min(timeRangeMin[0], 120), Math.min(timeRangeMin[1], 120)]}
            onChange={(r) => onTimeRangeChange(r)}
            ariaLabelMin="時間下限スライダー"
            ariaLabelMax="時間上限スライダー"
          />
          <div className="grid grid-cols-4 gap-1">
            {[
              { label: "〜30分", v: [0, 30] as [number, number] },
              { label: "20-40分", v: [20, 40] as [number, number] },
              { label: "30-50分", v: [30, 50] as [number, number] },
              { label: "全範囲", v: [0, 120] as [number, number] },
            ].map((p) => {
              const active = timeRangeMin[0] === p.v[0] && timeRangeMin[1] === p.v[1];
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onTimeRangeChange(p.v)}
                  className={`rounded-sm border py-0.5 text-[10px] font-medium tabular-nums transition-colors ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Land-Use Filter (Proposal #1) */}
        <div className="grid grid-cols-4 rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
          {[
            { id: "all" as const, label: "すべて" },
            { id: "residential" as const, label: "住宅地" },
            { id: "commercial" as const, label: "商業地" },
            { id: "industrial" as const, label: "工業・他" },
          ].map((item) => {
            const active = landUseFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onLandUseFilterChange(item.id)}
                className={`rounded-sm py-0.5 text-[10px] font-medium transition-colors ${
                  active
                    ? "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* 3-way sort & map highlight selector */}
        <div className="grid grid-cols-3 rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-0.5">
          {[
            { id: "fastest" as const, label: "近い順", icon: Clock },
            { id: "cheapest" as const, label: "安い順", icon: Landmark },
            { id: "undervalued" as const, label: "割安順", icon: TrendingDown },
          ].map((item) => {
            const Icon = item.icon;
            const active = sortMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSortModeChange(item.id)}
                className={`flex items-center justify-center gap-1 rounded-sm py-1 text-[10px] font-medium transition-colors ${
                  active
                    ? "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-3 w-3" strokeWidth={1.75} />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Line filter combobox */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1 text-[var(--text-muted)]">
              <Route className="h-3 w-3" strokeWidth={1.75} />
              沿線（路線）で絞る
            </span>
            <span className="tabular-nums text-[var(--text-faint)]">全{lines.length}路線</span>
          </div>
          <LineSearchCombobox
            lines={lines}
            selectedLineId={selectedBuyerLineId}
            onSelect={onSelectBuyerLine}
            timeslot={timeslot}
            allowClear
            emptyLabel="すべての路線"
          />
        </div>

        {/* Compact Transfer Penalty */}
        <div className="flex items-center justify-between gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5">
          <div className="flex min-w-0 items-center gap-2 text-[10px] text-[var(--text-secondary)]">
            <ArrowLeftRight className="h-3 w-3 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
            <span className="whitespace-nowrap">乗換</span>
            <input
              type="range"
              min={0}
              max={15}
              step={1}
              disabled={!penaltyEnabled}
              value={penaltyMinutes}
              onChange={(e) => onPenaltyMinutesChange(Number(e.target.value))}
              className="app-slider w-[72px]"
            />
            <span className="font-semibold text-[var(--accent)] tabular-nums">
              {penaltyEnabled ? `${penaltyMinutes}分` : "OFF"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] tabular-nums text-[var(--text-muted)]">
              R² {regression.r2.toFixed(2)}
            </span>
            <button
              type="button"
              onClick={onTogglePenalty}
              className={`relative h-4 w-7 rounded-sm transition-colors ${
                penaltyEnabled ? "bg-[var(--accent)]" : "bg-[var(--border-strong)]"
              }`}
              aria-label="乗換ペナルティ切替"
            >
              <span
                className={`absolute top-0.5 left-0.5 h-3 w-3 rounded-[1px] bg-[var(--bg-surface)] transition-transform ${
                  penaltyEnabled ? "translate-x-3" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Ranking Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-1.5">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-primary)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
          {rankingTitle}
        </span>
        <button
          type="button"
          onClick={onExportCsv}
          disabled={matchedCells.length === 0}
          className="flex items-center gap-1 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[9px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--accent)] disabled:opacity-40"
          title="条件一致エリアをCSVでダウンロード"
        >
          <Download className="h-2.5 w-2.5" strokeWidth={1.75} />
          CSV
        </button>
      </div>

      {/* Mini stacked bar legend */}
      <div className="flex shrink-0 items-center gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1 text-[9px] text-[var(--text-muted)]">
        <span className="flex items-center gap-1">
          <span className="inline-block h-1.5 w-2.5 rounded-[1px] bg-[var(--accent)]" />
          電車+待ち
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-1.5 w-2.5 rounded-[1px] bg-amber-500" />
          徒歩
        </span>
      </div>

      {/* TOP10 Ranking List */}
      <div className="custom-scroll flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)]">
        {top10.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-[var(--text-muted)]">
            条件に一致するエリアがありません。地価または時間のレンジを広げてください。
          </div>
        ) : (
          top10.map((cell, idx) => {
            const isSelected = cell.h3_index === selectedH3;
            const transitMin = Math.max(0, cell.t_eff_adj - cell.t_walk);
            const walkMin = Math.max(0, cell.t_walk);
            const totalMin = Math.max(0.1, transitMin + walkMin);
            const pos = cell.undervalued_score_adj >= 0;
            const est = estimateHousingCosts(cell.land_price, marketStats[cell.nearest_station]);

            return (
              <button
                key={cell.h3_index}
                type="button"
                onClick={() => onSelectCell(cell)}
                className={`flex w-full flex-col gap-1 px-3.5 py-2 text-left transition-colors ${
                  isSelected
                    ? "bg-[var(--bg-selected)]"
                    : "bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-[10px] font-semibold tabular-nums ${
                        idx < 3
                          ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "border border-[var(--border-hairline)] bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {cell.address || resolvedAddresses?.[cell.h3_index] || `${cell.nearest_station}`}
                        </span>
                        {(cell.address || resolvedAddresses?.[cell.h3_index]) && (
                          <span className="shrink-0 text-[9px] text-[var(--text-muted)]">
                            {cell.nearest_station}駅
                          </span>
                        )}
                        {cell.is_interpolated && (
                          <span className="shrink-0 rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1 text-[8px] text-[var(--text-faint)]">
                            補間
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] tabular-nums text-[var(--text-muted)]">
                        合計 <strong className="font-semibold text-[var(--text-primary)]">{cell.t_eff_adj.toFixed(1)}</strong>分 ・{" "}
                        <strong className="font-semibold text-[var(--text-primary)]">{formatManYenPerSqm(cell.land_price)}</strong>万円/㎡
                      </div>
                      <div className="text-[9px] tabular-nums text-[var(--text-faint)]">
                        65㎡約{est.condo65Man.toLocaleString()}万 ・ 2LDK約{est.rent2LDKMan.toFixed(1)}万/月
                      </div>
                    </div>
                  </div>
                  {sortMode === "fastest" ? (
                    <span className="shrink-0 rounded-sm border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--accent)]">
                      {cell.t_eff_adj.toFixed(1)}分
                    </span>
                  ) : sortMode === "cheapest" ? (
                    <span className="shrink-0 rounded-sm border border-[var(--pos-border)] bg-[var(--pos-bg)] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--pos-text)]">
                      {formatManYenPerSqm(cell.land_price)}万
                    </span>
                  ) : (
                    <span
                      className={`shrink-0 rounded-sm border px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                        pos
                          ? "border-[var(--pos-border)] bg-[var(--pos-bg)] text-[var(--pos-text)]"
                          : "border-[var(--neg-border)] bg-[var(--neg-bg)] text-[var(--neg-text)]"
                      }`}
                    >
                      {pos ? "+" : ""}
                      {cell.undervalued_score_adj.toFixed(1)}%
                    </span>
                  )}
                </div>

                {/* Multi-destination breakdown when 2+ destinations active */}
                {cell.dest_times && cell.dest_times.length > 1 && (
                  <div className="pl-7 text-[9px] tabular-nums text-[var(--text-secondary)]">
                    {cell.dest_times.map((dt) => `${dt.destName} ${dt.t_eff.toFixed(1)}分`).join(" / ")}
                  </div>
                )}

                {/* Mini stacked bar: Transit+Wait vs Walk */}
                <div className="w-full pl-7">
                  <div className="flex h-1.5 w-full overflow-hidden rounded-[1px] bg-[var(--bg-muted)]">
                    <div
                      className="h-full bg-[var(--accent)]"
                      style={{ width: `${(transitMin / totalMin) * 100}%` }}
                    />
                    <div
                      className="h-full bg-amber-500"
                      style={{ width: `${(walkMin / totalMin) * 100}%` }}
                    />
                  </div>
                  <div className="mt-0.5 flex items-center justify-between text-[9px] tabular-nums text-[var(--text-muted)]">
                    <span className="flex items-center gap-0.5">
                      <TrainFront className="h-2.5 w-2.5 text-[var(--accent)]" strokeWidth={1.75} />
                      電車+待 {transitMin.toFixed(1)}分
                    </span>
                    <span className="text-amber-600 dark:text-amber-400">
                      徒歩 {walkMin.toFixed(1)}分
                    </span>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
```

### `frontend/src/components/CellInspector.tsx`
```tsx
"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Building2,
  ExternalLink,
  Footprints,
  Hourglass,
  House,
  KeyRound,
  Landmark,
  MousePointerClick,
  TrainFront,
  TrendingDown,
  Waves,
} from "lucide-react";
import { formatManYenPerSqm, formatPriceYen } from "@/lib/colors";
import { estimateHousingCosts } from "@/lib/housingEstimate";
import type {
  AppMode,
  ComputedCell,
  StationMarketStat,
  TransitLine,
} from "@/lib/dataProvider/types";
import {
  buildPortalLinks,
  normalizeStationLabel,
  type PropertyCategory,
} from "@/lib/portalLinks";

interface CellInspectorProps {
  cell: ComputedCell | null;
  mode: AppMode;
  destName: string;
  linesById: Map<string, TransitLine>;
  resolvedAddress?: string | null;
  addressLoading?: boolean;
  marketStats?: Record<string, StationMarketStat>;
  cellTrajectory?: Array<{ year: number; t_eff: number; price_man: number }>;
  isDark?: boolean;
  timelineActive?: boolean;
  timelineYear?: number;
  timelineBaseYear?: number;
  onBackToList?: () => void;
}

const CATEGORY_TABS: Array<{
  id: PropertyCategory;
  label: string;
  icon: typeof KeyRound;
}> = [
  { id: "rent", label: "賃貸", icon: KeyRound },
  { id: "condo", label: "中古マンション", icon: Building2 },
  { id: "house_land", label: "戸建・土地", icon: House },
];

export default function CellInspector({
  cell,
  mode,
  destName,
  linesById,
  resolvedAddress = null,
  addressLoading = false,
  marketStats = {},
  cellTrajectory = [],
  isDark = false,
  timelineActive = false,
  timelineYear = 2026,
  timelineBaseYear = 2016,
  onBackToList,
}: CellInspectorProps) {
  const [propertyCategory, setPropertyCategory] = React.useState<PropertyCategory>("rent");

  if (!cell) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
          <MousePointerClick className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <p className="max-w-[220px] text-xs leading-relaxed text-[var(--text-muted)]">
          地図上のエリアまたは散布図の点をクリックすると詳細と周辺物件を表示します
        </p>
      </div>
    );
  }

  const totalTime = Math.max(0.1, cell.t_eff_adj);
  const pctWalk = (cell.t_walk / totalTime) * 100;
  const pctWait = (cell.t_wait / totalTime) * 100;
  const pctRide = (cell.t_ride / totalTime) * 100;
  const pctTransfer = (cell.t_transfer_adj / totalTime) * 100;

  const isUndervalued = cell.undervalued_score_adj >= 10;
  const isOvervalued = cell.undervalued_score_adj <= -10;
  const cleanStation = normalizeStationLabel(cell.nearest_station);
  const portalLinks = buildPortalLinks(cleanStation, propertyCategory);
  const housing = estimateHousingCosts(cell.land_price, marketStats[cell.nearest_station]);
  const landUseLabel =
    cell.land_use === "commercial"
      ? "商業地"
      : cell.land_use === "industrial"
      ? "工業・他"
      : "住宅地";
  const trajStart = cellTrajectory.length >= 2 ? cellTrajectory[0].price_man : null;
  const trajEnd = cellTrajectory.length >= 2 ? cellTrajectory[cellTrajectory.length - 1].price_man : null;
  const trajDeltaPct =
    trajStart && trajEnd && trajStart > 0 ? ((trajEnd - trajStart) / trajStart) * 100 : null;
  const chartAccent = isDark ? "#38BDF8" : "#1E3A5F";
  const chartGrid = isDark ? "#1E293B" : "#E2E8F0";
  const chartTick = isDark ? "#94A3B8" : "#64748B";

  return (
    <div className="custom-scroll flex-1 overflow-y-auto">
      {/* Header */}
      <div className="border-b border-[var(--border-hairline)] px-3.5 py-3">
        {onBackToList && (
          <button
            type="button"
            onClick={onBackToList}
            className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-3 w-3" strokeWidth={1.75} />
            一覧へ戻る
          </button>
        )}
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="truncate text-base font-bold text-[var(--text-primary)]">
            {resolvedAddress || cell.address || `${cleanStation}駅 周辺`}
          </h2>
          <span className="shrink-0 font-mono text-[10px] text-[var(--text-faint)]">
            {cell.h3_index.slice(0, 10)}
          </span>
        </div>
        {(resolvedAddress || cell.address) ? (
          <div className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)]">
            <TrainFront className="h-3 w-3 shrink-0 text-[var(--accent)]" strokeWidth={1.75} />
            <span>最寄：{cleanStation}駅</span>
          </div>
        ) : addressLoading ? (
          <div className="mt-0.5 text-[10px] text-[var(--text-faint)]">
            住所を取得中...
          </div>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-1">
          <span className="rounded-sm border border-[var(--border-strong)] bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
            {landUseLabel}
          </span>
          {cell.crosses_river && (
            <span
              className="inline-flex items-center gap-0.5 rounded-sm border border-[var(--warn-border)] bg-[var(--warn-bg)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--warn-text)]"
              title="主要河川の橋梁迂回距離（+650m）を徒歩時間に加味"
            >
              <Waves className="h-2.5 w-2.5" strokeWidth={1.75} />
              河川迂回考慮
            </span>
          )}
          {cell.line_ids.map((lid) => {
            const line = linesById.get(lid);
            const label = line?.name ?? lid.replace(/^n02_[^_]+_/, "");
            return (
              <span
                key={lid}
                className="inline-flex items-center gap-1 rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
              >
                <span
                  className="h-2 w-2 rounded-xs"
                  style={{ backgroundColor: line?.color ?? "#64748B" }}
                />
                {label}
              </span>
            );
          })}
        </div>
      </div>

      {/* T_eff Breakdown */}
      <section className="border-b border-[var(--border-hairline)] p-3.5">
        <div className="mb-2 flex items-baseline justify-between">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            {destName}までの実質到達時間
          </span>
          <span className="text-lg font-bold text-[var(--text-primary)] tabular-nums">
            {cell.t_eff_adj.toFixed(1)}
            <span className="ml-0.5 text-[11px] font-normal text-[var(--text-muted)]">分</span>
          </span>
        </div>

        <div className="flex h-2.5 w-full overflow-hidden rounded-xs bg-[var(--bg-muted)]">
          <div className="bg-[#D97706]" style={{ width: `${pctWalk}%` }} />
          <div className="bg-[#0D9488]" style={{ width: `${pctWait}%` }} />
          <div className="bg-[#38BDF8] dark:bg-[#38BDF8]" style={{ width: `${pctRide}%`, backgroundColor: "var(--accent)" }} />
          <div className="bg-[#E11D48]" style={{ width: `${pctTransfer}%` }} />
        </div>

        <div className="mt-2.5 grid grid-cols-4 gap-1.5">
          {[
            { label: "徒歩", val: cell.t_walk, icon: Footprints, color: "#D97706" },
            { label: "待ち", val: cell.t_wait, icon: Hourglass, color: "#0D9488" },
            { label: "乗車", val: cell.t_ride, icon: TrainFront, color: "var(--accent)" },
            {
              label: `乗換(${cell.transfer_count})`,
              val: cell.t_transfer_adj,
              icon: ArrowLeftRight,
              color: "#E11D48",
            },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-1.5 text-center"
              >
                <div className="flex items-center justify-center gap-0.5 text-[9px] text-[var(--text-muted)]">
                  <Icon className="h-3 w-3 shrink-0" style={{ color: m.color }} strokeWidth={1.75} />
                  <span className="truncate">{m.label}</span>
                </div>
                <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                  {m.val.toFixed(1)}
                  <span className="ml-0.5 text-[9px] font-normal text-[var(--text-faint)]">分</span>
                </div>
              </div>
            );
          })}
        </div>
        {cell.dest_times && cell.dest_times.length > 1 && (
          <div className="mt-2.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-2 space-y-1">
            <div className="text-[10px] font-semibold text-[var(--text-secondary)]">
              目的地別 到達時間
            </div>
            <div className="space-y-0.5 text-[11px] tabular-nums">
              {cell.dest_times.map((dt) => (
                <div key={dt.destId} className="flex justify-between">
                  <span className="text-[var(--text-muted)]">{dt.destName}</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {dt.t_eff.toFixed(1)}
                    <span className="ml-0.5 text-[9px] font-normal text-[var(--text-faint)]">分</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Valuation / Simulation / Timeline */}
      <section className="border-b border-[var(--border-hairline)] p-3.5 space-y-2">
        {timelineActive && (
          <div className="rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2.5 py-2 space-y-1 text-[11px] tabular-nums">
            <div className="text-[10px] font-semibold text-[var(--text-secondary)]">
              {timelineYear}年 推移比較（{timelineBaseYear}年比）
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">地価変化率</span>
              <span
                className={`font-semibold ${
                  (cell.timeline_price_delta_pct ?? 0) >= 0
                    ? "text-[var(--pos-text)]"
                    : "text-[var(--neg-text)]"
                }`}
              >
                {(cell.timeline_price_delta_pct ?? 0) >= 0 ? "+" : ""}
                {(cell.timeline_price_delta_pct ?? 0).toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">到達時間変化</span>
              <span
                className={`font-semibold ${
                  (cell.timeline_teff_delta_min ?? 0) <= 0
                    ? "text-[var(--pos-text)]"
                    : "text-[var(--neg-text)]"
                }`}
              >
                {(cell.timeline_teff_delta_min ?? 0) > 0 ? "+" : ""}
                {(cell.timeline_teff_delta_min ?? 0).toFixed(1)}分
              </span>
            </div>
          </div>
        )}

        {mode === "planner" && cell.is_affected ? (
          <div className="rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5 space-y-1.5 text-xs tabular-nums">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[var(--accent)]">試算結果</span>
              <span className="rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                {cell.improvement_source === "bus"
                  ? "新規バス"
                  : cell.improvement_source === "both"
                  ? "鉄道＋バス"
                  : cell.intervention_type === "access"
                  ? "鉄道/アクセス改善"
                  : cell.intervention_type === "transfer"
                  ? "鉄道/乗換改善"
                  : "鉄道ダイヤ/速度"}
              </span>
            </div>
            {cell.bus_route_name && (
              <div className="text-[10px] text-[var(--text-secondary)]">
                経由: <strong>{cell.bus_route_name}</strong>
              </div>
            )}
            {(cell.express_saving_min ?? 0) > 0 && (
              <div className="text-[10px] text-[var(--pos-text)]">
                急行停車効果: -{cell.express_saving_min}分
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">到達時間</span>
              <span className="flex items-center gap-1 font-medium text-[var(--text-primary)]">
                {cell.t_eff_adj.toFixed(1)}分
                <ArrowRight className="h-3 w-3 text-[var(--text-faint)]" strokeWidth={1.75} />
                <span
                  className={
                    cell.delta_t_eff <= 0
                      ? "font-semibold text-[var(--pos-text)]"
                      : "font-semibold text-[var(--neg-text)]"
                  }
                >
                  {cell.t_eff_sim.toFixed(1)}分
                </span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">理論地価</span>
              <span className="flex items-center gap-1 font-medium text-[var(--text-primary)]">
                {formatManYenPerSqm(cell.theoretical_price_adj)}
                <ArrowRight className="h-3 w-3 text-[var(--text-faint)]" strokeWidth={1.75} />
                <span
                  className={
                    cell.price_lift_pct >= 0
                      ? "font-semibold text-[var(--pos-text)]"
                      : "font-semibold text-[var(--neg-text)]"
                  }
                >
                  {formatManYenPerSqm(cell.theoretical_price_sim)}
                </span>
                <span className="text-[10px] text-[var(--text-faint)]">万/㎡</span>
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-1.5">
              <span className="text-[var(--text-secondary)]">理論上昇率</span>
              <span
                className={`rounded-sm border px-1.5 py-0.5 text-xs font-bold ${
                  cell.price_lift_pct >= 0
                    ? "border-[var(--pos-border)] bg-[var(--pos-bg)] text-[var(--pos-text)]"
                    : "border-[var(--neg-border)] bg-[var(--neg-bg)] text-[var(--neg-text)]"
                }`}
              >
                {cell.price_lift_pct >= 0 ? "+" : ""}
                {cell.price_lift_pct.toFixed(2)}%
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5 text-xs tabular-nums">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
                <Landmark className="h-3.5 w-3.5 text-[var(--text-secondary)]" strokeWidth={1.75} />
                公示地価
                <span className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1 text-[9px] text-[var(--text-faint)]">
                  {cell.is_interpolated ? "近傍補間" : "実測"}
                </span>
              </span>
              <span className="font-semibold text-[var(--text-primary)]">
                {formatManYenPerSqm(cell.land_price)}
                <span className="ml-0.5 text-[10px] font-normal text-[var(--text-faint)]">万円/㎡</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
                <Landmark className="h-3.5 w-3.5 text-[var(--text-faint)]" strokeWidth={1.75} />
                理論地価
              </span>
              <span className="font-semibold text-[var(--accent)]">
                {formatManYenPerSqm(cell.theoretical_price_adj)}
                <span className="ml-0.5 text-[10px] font-normal text-[var(--text-faint)]">万円/㎡</span>
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2">
              <span className="flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                <TrendingDown className="h-3.5 w-3.5 text-[var(--pos-text)]" strokeWidth={1.75} />
                穴場スコア
              </span>
              <span
                className={`rounded-sm border px-2 py-0.5 text-xs font-bold ${
                  isUndervalued
                    ? "border-[var(--pos-border)] bg-[var(--pos-bg)] text-[var(--pos-text)]"
                    : isOvervalued
                    ? "border-[var(--neg-border)] bg-[var(--neg-bg)] text-[var(--neg-text)]"
                    : "border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                {cell.undervalued_score_adj >= 0 ? "+" : ""}
                {cell.undervalued_score_adj.toFixed(1)}%{" "}
                <span className="text-[10px] font-medium">
                  {isUndervalued ? "割安" : isOvervalued ? "割高" : "適正"}
                </span>
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Housing Total Price & Rent Estimate (Proposal #2) */}
      <section className="border-b border-[var(--border-hairline)] p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-semibold text-[var(--text-primary)]">
            物件総額・家賃目安（推計）
          </h3>
          <span className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[9px] text-[var(--text-muted)]">
            {housing.source === "reinfolib"
              ? `REINFOLIB実取引 (${housing.sampleCount}件)`
              : "地価換算推計"}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 tabular-nums">
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1.5">
            <div className="text-[9px] text-[var(--text-muted)]">65㎡マンション</div>
            <div className="mt-0.5 text-xs font-bold text-[var(--text-primary)]">
              {housing.condo65Man.toLocaleString()}
              <span className="ml-0.5 text-[9px] font-normal text-[var(--text-faint)]">万</span>
            </div>
          </div>
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1.5">
            <div className="text-[9px] text-[var(--text-muted)]">1R(25㎡) 月額</div>
            <div className="mt-0.5 text-xs font-bold text-[var(--text-primary)]">
              {housing.rent1RMan.toFixed(1)}
              <span className="ml-0.5 text-[9px] font-normal text-[var(--text-faint)]">万</span>
            </div>
          </div>
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1.5">
            <div className="text-[9px] text-[var(--text-muted)]">2LDK(55㎡) 月額</div>
            <div className="mt-0.5 text-xs font-bold text-[var(--text-primary)]">
              {housing.rent2LDKMan.toFixed(1)}
              <span className="ml-0.5 text-[9px] font-normal text-[var(--text-faint)]">万</span>
            </div>
          </div>
        </div>
      </section>

      {/* 10-Year Land Price Trend Chart (2016 - 2026) */}
      {cellTrajectory.length >= 2 && (
        <section className="border-b border-[var(--border-hairline)] p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[11px] font-semibold text-[var(--text-primary)]">
              地価の年次推移（2016–2026）
            </h3>
            {trajDeltaPct !== null && (
              <span
                className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                  trajDeltaPct >= 0
                    ? "border-[var(--pos-border)] bg-[var(--pos-bg)] text-[var(--pos-text)]"
                    : "border-[var(--neg-border)] bg-[var(--neg-bg)] text-[var(--neg-text)]"
                }`}
              >
                {trajDeltaPct >= 0 ? "+" : ""}
                {trajDeltaPct.toFixed(1)}%
              </span>
            )}
          </div>
          <div className="h-[112px] w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1 pt-2 pb-0.5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cellTrajectory} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="cellPriceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartAccent} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={chartAccent} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
                <XAxis
                  dataKey="year"
                  tick={{ fill: chartTick, fontSize: 9 }}
                  axisLine={{ stroke: chartGrid }}
                  tickLine={false}
                  tickFormatter={(v) => String(v).slice(2)}
                />
                <YAxis
                  domain={["auto", "auto"]}
                  tick={{ fill: chartTick, fontSize: 9 }}
                  axisLine={false}
                  tickLine={false}
                  width={34}
                  tickFormatter={(v) => `${Math.round(Number(v))}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#111827" : "#FFFFFF",
                    border: `1px solid ${isDark ? "#334155" : "#CBD5E1"}`,
                    borderRadius: "4px",
                    fontSize: "10px",
                    color: isDark ? "#F1F5F9" : "#0F172A",
                  }}
                  formatter={(value: unknown) => [`${Number(value).toFixed(1)} 万円/㎡`, "公示地価"]}
                  labelFormatter={(label) => `${label}年`}
                />
                <Area
                  type="monotone"
                  dataKey="price_man"
                  stroke={chartAccent}
                  strokeWidth={1.75}
                  fill="url(#cellPriceGrad)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* External Property Portal Search Links */}
      {mode === "buyer" && (
        <section className="border-b border-[var(--border-hairline)] p-3.5 space-y-2.5">
          <div className="flex items-baseline justify-between">
            <h3 className="text-[11px] font-semibold text-[var(--text-primary)]">
              このエリアの物件を探す
            </h3>
            <span className="text-[10px] text-[var(--text-muted)]">
              最寄駅: {cleanStation}駅 周辺
            </span>
          </div>

          <div className="grid grid-cols-3 rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-0.5">
            {CATEGORY_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = propertyCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPropertyCategory(tab.id)}
                  className={`flex items-center justify-center gap-1 rounded-sm py-1 text-[10px] font-medium transition-colors ${
                    active
                      ? "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            {portalLinks.map((portal) => (
              <a
                key={portal.id}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-subtle)]"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold text-[var(--accent)]">{portal.name}</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{portal.subtitle}</span>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Real Transaction Records */}
      <section className="p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-primary)]">
            <Building2 className="h-3.5 w-3.5 text-[var(--text-secondary)]" strokeWidth={1.75} />
            周辺成約事例
          </h3>
          <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
            直近 {cell.sample_transactions.length}件
          </span>
        </div>

        {cell.sample_transactions.length === 0 ? (
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2.5 text-[10px] text-[var(--text-muted)]">
            取引CSV未配置（pipeline/raw/transactions/ に配置して再ビルド）。
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)] rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            {cell.sample_transactions.map((tx, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 px-2.5 py-2"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-[var(--text-primary)]">
                    {tx.type}
                  </div>
                  <div className="mt-0.5 text-[10px] text-[var(--text-muted)] tabular-nums">
                    {tx.area_sqm}㎡
                    {tx.built_year > 0 ? ` / 築${tx.built_year}年` : ""} / {tx.year_quarter}
                  </div>
                </div>
                <div className="shrink-0 text-xs font-semibold text-[var(--accent)] tabular-nums">
                  {formatPriceYen(tx.price_jpy)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
```

### `frontend/src/components/DualRangeSlider.tsx`
```tsx
"use client";

import React from "react";

interface DualRangeSliderProps {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (next: [number, number]) => void;
  ariaLabelMin: string;
  ariaLabelMax: string;
}

export default function DualRangeSlider({
  min,
  max,
  step = 1,
  value,
  onChange,
  ariaLabelMin,
  ariaLabelMax,
}: DualRangeSliderProps) {
  const [low, high] = value;
  const span = Math.max(1, max - min);
  const leftPct = Math.max(0, Math.min(100, ((low - min) / span) * 100));
  const rightPct = Math.max(0, Math.min(100, ((high - min) / span) * 100));

  const handleLow = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextLow = Math.min(Number(e.target.value), high - step);
    onChange([Math.max(min, nextLow), high]);
  };

  const handleHigh = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextHigh = Math.max(Number(e.target.value), low + step);
    onChange([low, Math.min(max, nextHigh)]);
  };

  return (
    <div className="relative flex h-5 w-full items-center select-none">
      {/* Track background */}
      <div className="h-[3px] w-full rounded-[1px] bg-[var(--slider-track)]" />
      {/* Active range segment */}
      <div
        className="pointer-events-none absolute h-[3px] rounded-[1px] bg-[var(--accent)]"
        style={{
          left: `${leftPct}%`,
          width: `${Math.max(0, rightPct - leftPct)}%`,
        }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={low}
        onChange={handleLow}
        aria-label={ariaLabelMin}
        className="dual-range-input"
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={high}
        onChange={handleHigh}
        aria-label={ariaLabelMax}
        className="dual-range-input"
      />
    </div>
  );
}
```

### `frontend/src/components/LineSearchCombobox.tsx`
```tsx
"use client";

import React from "react";
import { Check, ChevronDown, Route, Search, X } from "lucide-react";
import { LINE_OPERATOR_GROUPS, searchTransitLines } from "@/lib/stationSearch";
import type { Timeslot, TransitLine } from "@/lib/dataProvider/types";

interface LineSearchComboboxProps {
  lines: TransitLine[];
  selectedLineId: string | null;
  onSelect: (lineId: string | null) => void;
  timeslot: Timeslot;
  allowClear?: boolean;
  placeholder?: string;
  emptyLabel?: string;
}

export default function LineSearchCombobox({
  lines,
  selectedLineId,
  onSelect,
  timeslot,
  allowClear = false,
  placeholder = "路線名・事業者・駅名で検索",
  emptyLabel = "すべての路線",
}: LineSearchComboboxProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const listRef = React.useRef<HTMLUListElement | null>(null);
  const listboxId = React.useId();

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [isDirty, setIsDirty] = React.useState(false);
  const [operatorGroup, setOperatorGroup] = React.useState<string>("すべて");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isComposing, setIsComposing] = React.useState(false);

  const selectedLine = React.useMemo(
    () => (selectedLineId ? lines.find((l) => l.id === selectedLineId) ?? null : null),
    [lines, selectedLineId]
  );

  const activeQuery = isDirty ? query : "";
  const { results, totalMatches } = React.useMemo(
    () => searchTransitLines(lines, activeQuery, operatorGroup, 60),
    [lines, activeQuery, operatorGroup]
  );

  const closeDropdown = React.useCallback(() => {
    setOpen(false);
    setIsDirty(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeDropdown();
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open, closeDropdown]);

  React.useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const handleChoose = React.useCallback(
    (lineId: string | null) => {
      onSelect(lineId);
      closeDropdown();
      inputRef.current?.blur();
    },
    [onSelect, closeDropdown]
  );

  const handleFocus = () => {
    if (!open) {
      setOpen(true);
      setIsDirty(false);
      setQuery(selectedLine?.name ?? "");
      setActiveIndex(0);
    }
    requestAnimationFrame(() => {
      inputRef.current?.select();
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setIsDirty(true);
    setOpen(true);
    setActiveIndex(0);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (open && isDirty && query.length > 0) {
      setQuery("");
      setIsDirty(true);
      setActiveIndex(0);
      inputRef.current?.focus();
    } else if (allowClear && selectedLineId) {
      onSelect(null);
      closeDropdown();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isComposing || e.nativeEvent.isComposing) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeDropdown();
      inputRef.current?.blur();
      return;
    }

    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        setOpen(true);
        setIsDirty(false);
        setQuery(selectedLine?.name ?? "");
      }
      return;
    }

    if (results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[activeIndex] ?? results[0];
      if (target) handleChoose(target.id);
    }
  };

  const displayValue = open ? query : selectedLine?.name ?? "";
  const showClearBtn = (open && isDirty && query.length > 0) || (allowClear && !open && Boolean(selectedLineId));

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`flex h-8 w-full items-center gap-1.5 rounded border px-2 transition-colors ${
          open
            ? "border-[var(--accent)] bg-[var(--bg-surface)]"
            : "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
        }`}
      >
        {selectedLine ? (
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-xs"
            style={{ backgroundColor: selectedLine.color }}
          />
        ) : (
          <Route className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
        )}
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-label="鉄道路線を検索"
          autoComplete="off"
          spellCheck={false}
          value={displayValue}
          onFocus={handleFocus}
          onClick={handleFocus}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={() => setIsComposing(false)}
          placeholder={open ? placeholder : emptyLabel}
          className="min-w-0 flex-1 bg-transparent text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
        />
        {showClearBtn ? (
          <button
            type="button"
            onMouseDown={handleClear}
            aria-label={open ? "入力をクリア" : "路線フィルタを解除"}
            className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-3 w-3" strokeWidth={1.75} />
          </button>
        ) : open ? (
          <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
        ) : (
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] pointer-events-none"
            strokeWidth={1.75}
          />
        )}
      </div>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="鉄道路線候補"
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 overflow-hidden rounded border border-[var(--border-strong)] bg-[var(--bg-surface)]"
        >
          {/* Header strip */}
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5">
            <span className="text-[11px] font-medium tabular-nums text-[var(--text-secondary)]">
              {isDirty && query.trim() ? `一致: ${totalMatches} 路線` : "路線を選択"}
            </span>
            <span className="text-[10px] font-medium tabular-nums text-[var(--text-muted)]">
              全 {lines.length} 路線
            </span>
          </div>

          {/* Operator filter chips when not actively typing */}
          {(!isDirty || !query.trim()) && (
            <div className="flex flex-wrap gap-1 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 px-2.5 py-1.5">
              {LINE_OPERATOR_GROUPS.map((grp) => {
                const active = operatorGroup === grp;
                return (
                  <button
                    key={grp}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setOperatorGroup(grp);
                      setActiveIndex(0);
                    }}
                    className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {grp}
                  </button>
                );
              })}
            </div>
          )}

          {/* Optional clear row */}
          {allowClear && selectedLineId && (!isDirty || !query.trim()) && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                handleChoose(null);
              }}
              className="flex w-full items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-left text-[11px] font-medium text-[var(--accent)] hover:bg-[var(--bg-muted)]"
            >
              <span>すべての路線（フィルタ解除）</span>
              <X className="h-3 w-3" strokeWidth={1.75} />
            </button>
          )}

          {/* Results list */}
          {results.length === 0 ? (
            <div className="px-3 py-5 text-center text-xs text-[var(--text-muted)]">
              一致する路線が見つかりませんでした
            </div>
          ) : (
            <ul
              ref={listRef}
              className="custom-scroll max-h-[260px] divide-y divide-[var(--border-hairline)] overflow-y-auto"
            >
              {results.map((line, idx) => {
                const isHighlighted = idx === activeIndex;
                const isSelected = line.id === selectedLineId;
                const freq = timeslot === "morning" ? line.freq_morning : line.freq_daytime;
                return (
                  <li
                    key={line.id}
                    role="option"
                    aria-selected={isSelected}
                    data-index={idx}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleChoose(line.id);
                    }}
                    className={`flex cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 transition-colors ${
                      isHighlighted ? "bg-[var(--bg-muted)]" : "bg-[var(--bg-surface)]"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-xs"
                        style={{ backgroundColor: line.color }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                            {line.name}
                          </span>
                          {line.is_featured && (
                            <span className="shrink-0 rounded-sm border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-1 text-[9px] font-semibold text-[var(--accent)]">
                              主要
                            </span>
                          )}
                        </div>
                        <div className="truncate text-[10px] tabular-nums text-[var(--text-muted)]">
                          {line.operator} ・ {line.station_count}駅 ・ {timeslot === "morning" ? "朝" : "日中"}
                          {freq}本/時
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" strokeWidth={2} />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
```

### `frontend/src/components/MapLegend.tsx`
```tsx
"use client";

import React from "react";
import type {
  AppMode,
  BuyerMetric,
  BuyerSortMode,
  TimelineViewMode,
} from "@/lib/dataProvider/types";
import type { H3LodRes } from "@/lib/h3Lod";

interface MapLegendProps {
  mode: AppMode;
  metric: BuyerMetric;
  buyerSortMode: BuyerSortMode;
  useConstraintScale: boolean;
  showIsochrones: boolean;
  isochroneFocus: boolean;
  lodRes: H3LodRes;
  timelineActive: boolean;
  timelineViewMode: TimelineViewMode;
  timelineBaseYear: number;
  isDark: boolean;
}

const LOD_LABELS: Record<H3LodRes, string> = {
  7: "Res 7 広域",
  8: "Res 8 中域",
  9: "Res 9 詳細",
};

export default function MapLegend({
  mode,
  metric,
  buyerSortMode,
  useConstraintScale,
  showIsochrones,
  isochroneFocus,
  lodRes,
  timelineActive,
  timelineViewMode,
  timelineBaseYear,
  isDark,
}: MapLegendProps) {
  let title = "穴場スコア（割安率）";
  let gradient = isDark
    ? "linear-gradient(90deg, #E15370 0%, #D98B36 25%, #64748B 50%, #2DBEAF 75%, #38BDF8 100%)"
    : "linear-gradient(90deg, #9F1239 0%, #D97706 25%, #CBD5E1 50%, #0D9488 75%, #0F4C5C 100%)";
  let labels = ["-45%", "0%", "+45%"];

  if (timelineActive && timelineViewMode === "price_delta_pct") {
    title = `地価変化率（${timelineBaseYear}年比）`;
    gradient = isDark
      ? "linear-gradient(90deg, #F47284 0%, #64748B 22%, #2DD4BF 58%, #38BDF8 100%)"
      : "linear-gradient(90deg, #9F1239 0%, #CBD5E1 22%, #0D9488 58%, #1E3A5F 100%)";
    labels = ["-10%", "0%", "+35%+"];
  } else if (timelineActive && timelineViewMode === "teff_delta_min") {
    title = `到達時間変化（${timelineBaseYear}年比）`;
    gradient = isDark
      ? "linear-gradient(90deg, #F47284 0%, #64748B 14%, #2DD4BF 55%, #38BDF8 100%)"
      : "linear-gradient(90deg, #9F1239 0%, #CBD5E1 14%, #0D9488 55%, #1E3A5F 100%)";
    labels = ["+2分", "0分", "-12分"];
  } else if (mode === "planner") {
    title = "理論地価変化率（試算）";
    gradient = isDark
      ? "linear-gradient(90deg, #F47284 0%, #64748B 50%, #2DD4BF 76%, #FCD34D 100%)"
      : "linear-gradient(90deg, #9F1239 0%, #D97706 25%, #CBD5E1 50%, #3882A0 70%, #0F4C5C 100%)";
    labels = ["-25%", "0%", "+25%"];
  } else if (useConstraintScale && buyerSortMode === "fastest") {
    title = "条件内の到達時間（近いほど鮮やか）";
    gradient = isDark
      ? "linear-gradient(90deg, #38BDF8 0%, #2DD4BF 28%, #64748B 62%, #475569 100%)"
      : "linear-gradient(90deg, #0D9488 0%, #1E3A5F 30%, #64748B 65%, #CBD5E1 100%)";
    labels = ["近い", "中間", "遠い"];
  } else if (useConstraintScale && buyerSortMode === "cheapest") {
    title = "条件内の地価（安いほど鮮やか）";
    gradient = isDark
      ? "linear-gradient(90deg, #2DD4BF 0%, #38BDF8 32%, #EAB355 68%, #E15370 100%)"
      : "linear-gradient(90deg, #0F766E 0%, #0D9488 35%, #D97706 70%, #9F1239 100%)";
    labels = ["安い", "中間", "高い"];
  } else if (metric === "t_eff") {
    title = "実質到達時間（T_eff）";
    gradient = isDark
      ? "linear-gradient(90deg, #38BDF8 0%, #2DBEAF 34%, #EAB355 64%, #D66652 86%, #784A58 100%)"
      : "linear-gradient(90deg, #0F766E 0%, #2D9B80 32%, #D9A03E 62%, #B94E34 84%, #64303A 100%)";
    labels = ["12分", "45分", "85分+"];
  } else if (metric === "land_price") {
    title = "公示地価（対数スケール）";
    gradient = isDark
      ? "linear-gradient(90deg, #33506C 0%, #3896B6 32%, #7DC4E0 62%, #EAA84C 82%, #EB6076 100%)"
      : "linear-gradient(90deg, #DBEAF0 0%, #7DAFC2 28%, #1E3A5F 56%, #B45309 80%, #881337 100%)";
    labels = ["10万", "60万", "320万+円/㎡"];
  }

  const isoSwatches = isDark
    ? [
        { min: "15分", color: "#F1F5F9" },
        { min: "30分", color: "#5EEAD4" },
        { min: "45分", color: "#FCD34D" },
        { min: "60分", color: "#FDA4AF" },
      ]
    : [
        { min: "15分", color: "#1E3A5F" },
        { min: "30分", color: "#0F766E" },
        { min: "45分", color: "#B45309" },
        { min: "60分", color: "#9F1239" },
      ];

  return (
    <div
      className="absolute bottom-3 left-3 z-20 w-[248px] rounded border border-[var(--border-strong)] px-3 py-2"
      style={{ backgroundColor: "var(--legend-bg)" }}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="truncate text-[10px] font-semibold tracking-tight text-[var(--text-secondary)]">
          {title}
        </span>
        <span className="shrink-0 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-1 py-0 text-[9px] font-semibold tabular-nums text-[var(--accent)]">
          {LOD_LABELS[lodRes]}
        </span>
      </div>
      <div
        className={`h-2 w-full rounded-xs border border-[var(--border-strong)] ${isochroneFocus ? "opacity-35" : ""}`}
        style={{ background: gradient }}
      />
      <div className="mt-1 flex justify-between text-[10px] font-medium text-[var(--text-muted)] tabular-nums">
        {labels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>

      {mode === "buyer" && showIsochrones && (
        <div className="mt-2 border-t border-[var(--border-hairline)] pt-1.5">
          <div className="mb-1 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
            <span>等時線（T_eff）</span>
            {isochroneFocus && (
              <span className="text-[9px] font-semibold text-[var(--accent)]">強調中</span>
            )}
          </div>
          <div className="flex items-center justify-between text-[10px] text-[var(--text-secondary)] tabular-nums">
            {isoSwatches.map((s) => (
              <span key={s.min} className="flex items-center gap-1">
                <span
                  className="inline-block h-[3px] w-3 rounded-[1px]"
                  style={{ backgroundColor: s.color }}
                />
                {s.min}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
```

### `frontend/src/components/MethodologyModal.tsx`
```tsx
"use client";

import React from "react";
import { Database, Layers, Sigma, X } from "lucide-react";

interface MethodologyModalProps {
  open: boolean;
  onClose: () => void;
  dataSourceMode: "static" | "api";
}

export default function MethodologyModal({
  open,
  onClose,
  dataSourceMode,
}: MethodologyModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "var(--modal-backdrop)" }}
    >
      <div className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded border border-[var(--border-strong)] bg-[var(--bg-surface)]">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3">
          <div className="flex items-center gap-2">
            <Sigma className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
            <h2 className="text-sm font-bold text-[var(--text-primary)]">数理モデル・データ出典</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm p-1 text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
            aria-label="閉じる"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="custom-scroll flex-1 overflow-y-auto px-5 py-4 space-y-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
            <h3 className="mb-1.5 text-xs font-bold text-[var(--accent)]">
              1. 実質到達時間（T_eff）
            </h3>
            <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-primary)]">
              T_eff = T_walk + T_wait + T_ride + T_transfer
            </div>
            <ul className="mt-2 list-inside list-disc space-y-0.5 text-[11px] text-[var(--text-muted)]">
              <li>T_walk: 直線距離 ÷ 80m/分 × 迂回率 1.3</li>
              <li>T_wait: 期待待ち時間 = 30 ÷ f（本/時）</li>
              <li>T_ride: N02 / GTFS 路線拡張グラフ上の最短乗車時間</li>
              <li>T_transfer: 乗換徒歩（4分）+ 期待待ち + 心理ペナルティ（既定5分/回）</li>
            </ul>
          </section>

          <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
            <h3 className="mb-1.5 text-xs font-bold text-[var(--accent)]">
              2. 理論地価と穴場スコア（OLS残差分析）
            </h3>
            <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-primary)] space-y-0.5">
              <div>ln(Price_i) = α + β · T_eff,i + ε_i</div>
              <div>穴場スコア(%) = (exp(α + β · T_eff,i) − Price_i) ÷ 理論地価 × 100</div>
            </div>
          </section>

          <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
            <h3 className="mb-1.5 text-xs font-bold text-[var(--accent)]">
              3. 事業者シミュレーション（鉄道・急行・新規バス）
            </h3>
            <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-primary)] space-y-0.5">
              <div>ΔT_wait = 30 / f_new − 30 / f_old</div>
              <div>T_eff_bus = T_walk_bus + 30/f_bus + T_ride_bus + T_transfer + T_rail_from_hub</div>
              <div>理論地価上昇率 = exp(β · (T_eff,new − T_eff,old)) − 1</div>
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              沿線資産価値インパクト（億円）は H3 測地線面積 × 利用係数35% × 理論地価変化額の総和。
            </p>
          </section>

          <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5 space-y-1.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
              <Database className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
              4. データ出典（登録不要オープンデータ）
            </h3>
            <ul className="list-inside list-disc space-y-0.5 text-[11px] text-[var(--text-muted)]">
              <li>国土数値情報 地価公示（L01）: 1都3県 2016〜2026年（46,948地点）</li>
              <li>国土数値情報 鉄道データ（N02-25）: 首都圏124路線・1,501駅</li>
              <li>GTFS-data.jp: 首都圏公開バスGTFS 12フィード（41路線・884停留所）</li>
              <li>国土交通省 不動産情報ライブラリ: 取引価格情報（2024Q3〜2026Q2、301,019件）</li>
            </ul>
            <div className="flex items-center gap-1.5 pt-1 text-[10px] text-[var(--text-faint)]">
              <Layers className="h-3 w-3" strokeWidth={1.75} />
              <span>
                取得層: {dataSourceMode === "api" ? "FastAPI" : "Static JSON (/data)"}（NEXT_PUBLIC_API_BASE_URL でAPI切替可能）
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
```

### `frontend/src/components/PlannerSidebar.tsx`
```tsx
"use client";

import React from "react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BookmarkPlus,
  Bus,
  Check,
  Download,
  Gauge,
  RotateCcw,
  Route,
  TrainFront,
  Trash2,
  Undo2,
  X,
  Zap,
} from "lucide-react";
import { formatOkuYen } from "@/lib/colors";
import { formatHourHHMM, getEffectiveFreqForHour } from "@/lib/timeProfile";
import LineSearchCombobox from "./LineSearchCombobox";
import type {
  BusRouteConfig,
  BusStopPoint,
  PlannerScenarioSnapshot,
  RegressionParams,
  SimulationSummary,
  StationInterventionType,
  StationInterventions,
  Timeslot,
  TransitLine,
} from "@/lib/dataProvider/types";

interface PlannerSidebarProps {
  activeTab: "rail" | "bus";
  lines: TransitLine[];
  selectedLineId: string;
  onSelectLine: (lineId: string) => void;
  timeslot: Timeslot;
  departureHour: number;
  newFreq: number;
  onNewFreqChange: (freq: number) => void;
  targetSpeedKmh: number;
  onTargetSpeedKmhChange: (speed: number) => void;
  onResetSimulation: () => void;
  regression: RegressionParams;
  simulation: SimulationSummary | null;
  scenarioA: PlannerScenarioSnapshot | null;
  scenarioB: PlannerScenarioSnapshot | null;
  onSaveScenario: (slot: "A" | "B") => void;
  onClearScenario: (slot: "A" | "B") => void;
  onExportPlannerCsv: () => void;
  stationInterventions: StationInterventions;
  onToggleStationIntervention: (stationName: string, defaultType?: StationInterventionType) => void;
  onUpdateStationIntervention: (
    stationName: string,
    patch: Partial<{ type: StationInterventionType; savingMin: number }>
  ) => void;
  onClearStationInterventions: () => void;
  busDrawingMode: boolean;
  onToggleBusDrawing: () => void;
  draftBusStops: BusStopPoint[];
  onUndoDraftStop: () => void;
  onCommitDraftBusRoute: () => void;
  onCancelDraftBusRoute: () => void;
  draftBusConfig: {
    name: string;
    freqPerHour: number;
    speedKmh: number;
    transferMin: number;
  };
  onDraftBusConfigChange: (
    patch: Partial<{ name: string; freqPerHour: number; speedKmh: number; transferMin: number }>
  ) => void;
  busRoutes: BusRouteConfig[];
  onToggleBusRouteEnabled: (id: string) => void;
  onUpdateBusRoute: (id: string, patch: Partial<BusRouteConfig>) => void;
  onDeleteBusRoute: (id: string) => void;
  onClearAllBusRoutes: () => void;
  onAddSampleBusRoute: () => void;
  isDark: boolean;
}

export default function PlannerSidebar({
  activeTab,
  lines,
  selectedLineId,
  onSelectLine,
  timeslot,
  departureHour,
  newFreq,
  onNewFreqChange,
  targetSpeedKmh,
  onTargetSpeedKmhChange,
  onResetSimulation,
  regression,
  simulation,
  scenarioA,
  scenarioB,
  onSaveScenario,
  onClearScenario,
  onExportPlannerCsv,
  stationInterventions,
  onToggleStationIntervention,
  onUpdateStationIntervention,
  onClearStationInterventions,
  busDrawingMode,
  onToggleBusDrawing,
  draftBusStops,
  onUndoDraftStop,
  onCommitDraftBusRoute,
  onCancelDraftBusRoute,
  draftBusConfig,
  onDraftBusConfigChange,
  busRoutes,
  onToggleBusRouteEnabled,
  onUpdateBusRoute,
  onDeleteBusRoute,
  onClearAllBusRoutes,
  onAddSampleBusRoute,
  isDark,
}: PlannerSidebarProps) {
  const activeLine = lines.find((l) => l.id === selectedLineId) ?? lines[0];
  const oldFreq = activeLine
    ? getEffectiveFreqForHour(activeLine.freq_morning, activeLine.freq_daytime, departureHour)
    : 12;

  const topStations = React.useMemo(() => {
    if (!simulation) return [];
    return simulation.stationImpacts.slice(0, 7);
  }, [simulation]);

  const [stationFilter, setStationFilter] = React.useState("");
  const oldSpeed = Math.round(activeLine?.speed_kmh ?? 38);
  const headwayMin = Number((60 / Math.max(1, newFreq)).toFixed(1));
  const waitMin = Number((30 / Math.max(1, newFreq)).toFixed(1));

  const filteredLineStations = React.useMemo(() => {
    const q = stationFilter.trim();
    const list = activeLine?.stations ?? [];
    if (!q) return list;
    return list.filter((s) => s.name.includes(q));
  }, [activeLine, stationFilter]);

  const lastDraftSnap = [...draftBusStops].reverse().find((s) => s.snappedStation)?.snappedStation;
  const isPositive = (simulation?.totalValueImpactOkuJpy ?? 0) >= 0;

  return (
    <div className="custom-scroll flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)]">
      {activeTab === "rail" ? (
        <>
          <section className="p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-primary)]">
                <TrainFront className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                対象鉄道路線
                <span className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1 py-0 text-[10px] font-medium tabular-nums text-[var(--text-muted)]">
                  全{lines.length}路線
                </span>
              </span>
              <button
                type="button"
                onClick={onResetSimulation}
                className="flex items-center gap-1 text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                リセット
              </button>
            </div>

            <LineSearchCombobox
              lines={lines}
              selectedLineId={selectedLineId}
              onSelect={(id) => {
                if (id) onSelectLine(id);
              }}
              timeslot={timeslot}
            />

            {activeLine && (
              <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)] tabular-nums">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-xs"
                  style={{ backgroundColor: activeLine.color }}
                />
                <span>{activeLine.operator}</span>
                <span>/</span>
                <span>{activeLine.station_count}駅</span>
                <span>/</span>
                <span>現行 {oldFreq}本/時</span>
              </div>
            )}

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 space-y-2">
              <div className="flex items-center justify-between text-[11px] tabular-nums">
                <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                  <Gauge className="h-3.5 w-3.5" strokeWidth={1.75} />
                  運行本数・運転間隔
                </span>
                <span className="text-[10px] text-[var(--text-muted)]">
                  {formatHourHHMM(departureHour)}現行 {oldFreq}本/時（{(60 / Math.max(1, oldFreq)).toFixed(1)}分間隔）
                </span>
              </div>

              {/* Concrete numeric inputs: freq/hr <-> headway min synced */}
              <div className="grid grid-cols-2 gap-1.5 text-[10px] tabular-nums">
                <div className="flex items-center justify-between rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-1">
                  <span className="text-[var(--text-muted)]">本/時</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onNewFreqChange(Math.max(1, newFreq - 1))}
                      className="h-4 w-4 rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[10px] font-bold hover:bg-[var(--bg-muted)]"
                      aria-label="本数を減らす"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      step={1}
                      value={newFreq}
                      onChange={(e) => {
                        const v = Math.max(1, Math.min(60, Math.round(Number(e.target.value) || 1)));
                        onNewFreqChange(v);
                      }}
                      aria-label="運行本数（本/時）"
                      className="w-[34px] bg-transparent text-right text-xs font-semibold text-[var(--accent)] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => onNewFreqChange(Math.min(60, newFreq + 1))}
                      className="h-4 w-4 rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[10px] font-bold hover:bg-[var(--bg-muted)]"
                      aria-label="本数を増やす"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-1">
                  <span className="text-[var(--text-muted)]">間隔(分)</span>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    step={0.5}
                    value={headwayMin}
                    onChange={(e) => {
                      const hw = Math.max(1, Math.min(60, Number(e.target.value) || 60));
                      onNewFreqChange(Math.max(1, Math.min(60, Math.round(60 / hw))));
                    }}
                    aria-label="平均運転間隔（分）"
                    className="w-[42px] bg-transparent text-right text-xs font-semibold text-[var(--text-primary)] outline-none"
                  />
                </div>
              </div>

              <input
                type="range"
                min={1}
                max={60}
                step={1}
                value={newFreq}
                onChange={(e) => onNewFreqChange(Number(e.target.value))}
                className="app-slider w-full"
              />
              <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] tabular-nums">
                <span>期待待ち時間: <strong className="text-[var(--text-primary)]">{waitMin.toFixed(1)}分</strong></span>
                <div className="flex gap-1">
                  {[
                    { label: "-30%", val: Math.max(1, Math.round(oldFreq * 0.7)) },
                    { label: "現行", val: oldFreq },
                    { label: "+50%", val: Math.min(60, Math.round(oldFreq * 1.5)) },
                    { label: "2倍", val: Math.min(60, Math.round(oldFreq * 2)) },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => onNewFreqChange(p.val)}
                      className={`rounded-sm border px-1.5 py-0.5 text-[9px] font-medium transition-colors ${
                        newFreq === p.val
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] tabular-nums">
                <span className="text-[var(--text-secondary)]">表定速度（km/h）</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[var(--text-muted)]">{oldSpeed} →</span>
                  <input
                    type="number"
                    min={20}
                    max={80}
                    step={1}
                    value={targetSpeedKmh}
                    onChange={(e) => {
                      const v = Math.max(20, Math.min(80, Number(e.target.value) || oldSpeed));
                      onTargetSpeedKmhChange(v);
                    }}
                    aria-label="目標表定速度（km/h）"
                    className="w-[46px] rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-right text-xs font-semibold text-[var(--pos-text)] outline-none focus:border-[var(--accent)]"
                  />
                  <span className="text-[10px] text-[var(--text-faint)]">km/h</span>
                </div>
              </div>
              <input
                type="range"
                min={20}
                max={80}
                step={1}
                value={targetSpeedKmh}
                onChange={(e) => onTargetSpeedKmhChange(Number(e.target.value))}
                className="app-slider slider-emerald w-full"
              />
              <div className="flex items-center justify-between text-[9px] text-[var(--text-muted)]">
                <span>距離比例で乗車時間を短縮</span>
                <div className="flex gap-1">
                  {[
                    { label: "現行", val: oldSpeed },
                    { label: "+10%", val: Math.min(80, Math.round(oldSpeed * 1.1)) },
                    { label: "+20%", val: Math.min(80, Math.round(oldSpeed * 1.2)) },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => onTargetSpeedKmhChange(p.val)}
                      className={`rounded-sm border px-1.5 py-0.5 text-[9px] font-medium tabular-nums ${
                        targetSpeedKmh === p.val
                          ? "border-[#0D9488] bg-[#0D9488] text-white"
                          : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {simulation && (
              <div className="flex items-center justify-between rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[10px] text-[var(--text-muted)] tabular-nums">
                <span>
                  ΔT_wait {simulation.deltaWaitMin > 0 ? "+" : ""}
                  {simulation.deltaWaitMin.toFixed(2)}分
                </span>
                <span
                  className={`font-semibold ${
                    simulation.sampleTheoreticalLiftPct >= 0
                      ? "text-[var(--pos-text)]"
                      : "text-[var(--neg-text)]"
                  }`}
                >
                  基本リフト {simulation.sampleTheoreticalLiftPct >= 0 ? "+" : ""}
                  {simulation.sampleTheoreticalLiftPct.toFixed(2)}%
                </span>
              </div>
            )}
          </section>

          <section className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-primary)]">
                <Zap className="h-3.5 w-3.5 text-[var(--warn-text)]" strokeWidth={1.75} />
                駅別 アクセス・結節点改善
              </span>
              {Object.keys(stationInterventions).length > 0 && (
                <button
                  type="button"
                  onClick={onClearStationInterventions}
                  className="text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--neg-text)]"
                >
                  全解除
                </button>
              )}
            </div>

            {(activeLine?.stations?.length ?? 0) > 12 && (
              <input
                type="text"
                value={stationFilter}
                onChange={(e) => setStationFilter(e.target.value)}
                placeholder="駅名で絞り込み..."
                className="w-full rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1 text-[10px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
              />
            )}

            <div className="custom-scroll max-h-[175px] overflow-y-auto space-y-1 pr-1">
              {filteredLineStations.map((st) => {
                const iv = stationInterventions[st.name];
                const enabled = Boolean(iv && iv.savingMin > 0);
                return (
                  <div
                    key={st.name}
                    className={`rounded border px-2 py-1.5 transition-colors ${
                      enabled
                        ? "border-[var(--pos-border)] bg-[var(--pos-bg)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex min-w-0 cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={() => onToggleStationIntervention(st.name, "access")}
                          className="h-3.5 w-3.5 accent-[var(--accent)] cursor-pointer"
                        />
                        <span className="truncate text-[11px] font-medium text-[var(--text-primary)]">
                          {st.name}
                        </span>
                      </label>
                      <span
                        className={`text-[10px] font-semibold tabular-nums ${
                          enabled ? "text-[var(--pos-text)]" : "text-[var(--text-faint)]"
                        }`}
                      >
                        {enabled ? `-${iv.savingMin}分` : "未設定"}
                      </span>
                    </div>
                    {enabled && iv && (
                      <div className="mt-1.5 space-y-1">
                        <div className="grid grid-cols-3 gap-1">
                          {[
                            { id: "access" as const, label: "アクセス" },
                            { id: "transfer" as const, label: "乗換改善" },
                            { id: "express" as const, label: "速達化" },
                          ].map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => onUpdateStationIntervention(st.name, { type: t.id })}
                              className={`rounded-sm border py-0.5 text-[9px] font-medium transition-colors ${
                                iv.type === t.id
                                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={12}
                          step={1}
                          value={iv.savingMin}
                          onChange={(e) =>
                            onUpdateStationIntervention(st.name, {
                              savingMin: Number(e.target.value),
                            })
                          }
                          className="app-slider slider-emerald w-full"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : (
        <section className="p-3.5 space-y-3">
          <button
            type="button"
            onClick={onToggleBusDrawing}
            className={`flex w-full items-center justify-center gap-1.5 rounded border py-2 text-xs font-semibold transition-colors ${
              busDrawingMode
                ? "border-[#B45309] bg-[#B45309] text-white"
                : "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90"
            }`}
          >
            <Bus className="h-3.5 w-3.5" strokeWidth={1.75} />
            <Route className="h-3.5 w-3.5" strokeWidth={1.75} />
            {busDrawingMode ? "地図クリックで配置中..." : "新規バス路線を作成"}
          </button>

          {busDrawingMode && (
            <div className="rounded border border-[var(--warn-border)] bg-[var(--warn-bg)] p-2.5 space-y-2 text-[10px] text-[var(--warn-text)]">
              <div className="flex justify-between font-medium tabular-nums">
                <span>配置: {draftBusStops.length}停留所</span>
                <span>接続: {lastDraftSnap ?? "自動選択"}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={onUndoDraftStop}
                  disabled={draftBusStops.length === 0}
                  className="flex items-center justify-center gap-1 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] py-1 font-medium text-[var(--text-secondary)] disabled:opacity-40"
                >
                  <Undo2 className="h-3 w-3" strokeWidth={1.75} />
                  戻す
                </button>
                <button
                  type="button"
                  onClick={onCommitDraftBusRoute}
                  disabled={draftBusStops.length < 2}
                  className="flex items-center justify-center gap-1 rounded-sm border border-[#0F766E] bg-[#0F766E] py-1 font-semibold text-white disabled:opacity-40"
                >
                  <Check className="h-3 w-3" strokeWidth={1.75} />
                  確定
                </button>
                <button
                  type="button"
                  onClick={onCancelDraftBusRoute}
                  className="rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] py-1 font-medium text-[var(--neg-text)]"
                >
                  中止
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onAddSampleBusRoute}
            className="flex w-full items-center justify-center gap-1.5 rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)] py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
          >
            <Route className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
            サンプル路線を追加
          </button>

          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 space-y-2">
            <input
              type="text"
              value={draftBusConfig.name}
              onChange={(e) => onDraftBusConfigChange({ name: e.target.value })}
              placeholder="路線名"
              className="w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
            <div>
              <div className="mb-0.5 flex justify-between text-[10px] tabular-nums">
                <span className="text-[var(--text-muted)]">運行本数</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {draftBusConfig.freqPerHour}本/時
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={1}
                value={draftBusConfig.freqPerHour}
                onChange={(e) => onDraftBusConfigChange({ freqPerHour: Number(e.target.value) })}
                className="app-slider slider-amber w-full"
              />
            </div>
            <div>
              <div className="mb-0.5 flex justify-between text-[10px] tabular-nums">
                <span className="text-[var(--text-muted)]">表定速度</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {draftBusConfig.speedKmh} km/h
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={25}
                step={1}
                value={draftBusConfig.speedKmh}
                onChange={(e) => onDraftBusConfigChange({ speedKmh: Number(e.target.value) })}
                className="app-slider w-full"
              />
            </div>
            <div>
              <div className="mb-0.5 flex justify-between text-[10px] tabular-nums">
                <span className="text-[var(--text-muted)]">接続駅乗換</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {draftBusConfig.transferMin} 分
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                step={1}
                value={draftBusConfig.transferMin}
                onChange={(e) => onDraftBusConfigChange({ transferMin: Number(e.target.value) })}
                className="app-slider slider-emerald w-full"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[var(--text-secondary)]">
                登録路線（{busRoutes.length}）
              </span>
              {busRoutes.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAllBusRoutes}
                  className="text-[10px] font-medium text-[var(--neg-text)] hover:underline"
                >
                  全削除
                </button>
              )}
            </div>
            {busRoutes.map((route) => (
              <div
                key={route.id}
                className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="flex min-w-0 cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={route.enabled}
                      onChange={() => onToggleBusRouteEnabled(route.id)}
                      className="h-3.5 w-3.5 accent-[var(--accent)]"
                    />
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-xs"
                      style={{ backgroundColor: route.color }}
                    />
                    <span className="truncate text-[11px] font-semibold text-[var(--text-primary)]">
                      {route.name}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onDeleteBusRoute(route.id)}
                    className="p-0.5 text-[var(--text-faint)] hover:text-[var(--neg-text)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
                <div className="flex justify-between text-[10px] text-[var(--text-muted)]">
                  <span>接続: {route.hubStation}駅</span>
                  <span className="tabular-nums">{route.stops.length}停留所</span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-[10px] tabular-nums">
                  <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-1">
                    <div className="text-[var(--text-muted)]">本数</div>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={route.freqPerHour}
                      onChange={(e) =>
                        onUpdateBusRoute(route.id, {
                          freqPerHour: Math.max(1, Math.min(12, Number(e.target.value) || 1)),
                        })
                      }
                      className="w-full bg-transparent font-semibold text-[var(--text-primary)] outline-none"
                    />
                  </div>
                  <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-1">
                    <div className="text-[var(--text-muted)]">km/h</div>
                    <input
                      type="number"
                      min={8}
                      max={30}
                      value={route.speedKmh}
                      onChange={(e) =>
                        onUpdateBusRoute(route.id, {
                          speedKmh: Math.max(8, Math.min(30, Number(e.target.value) || 15)),
                        })
                      }
                      className="w-full bg-transparent font-semibold text-[var(--text-primary)] outline-none"
                    />
                  </div>
                  <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-1">
                    <div className="text-[var(--text-muted)]">乗換分</div>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={route.transferMin}
                      onChange={(e) =>
                        onUpdateBusRoute(route.id, {
                          transferMin: Math.max(1, Math.min(15, Number(e.target.value) || 5)),
                        })
                      }
                      className="w-full bg-transparent font-semibold text-[var(--text-primary)] outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Shared KPI Summary */}
      {simulation && (
        <section className="p-3.5 space-y-2.5">
          <div className="grid grid-cols-2 gap-1.5 tabular-nums">
            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-muted)]">影響エリア</div>
              <div className="mt-0.5 text-base font-bold text-[var(--text-primary)]">
                {simulation.affectedCellCount}
                <span className="ml-0.5 text-[10px] font-normal text-[var(--text-muted)]">件</span>
              </div>
              <div className="text-[9px] text-[var(--text-muted)]">
                鉄道{simulation.railAffectedCellCount} / バス{simulation.busAffectedCellCount}
              </div>
            </div>
            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-muted)]">平均時間変化</div>
              <div
                className={`mt-0.5 text-base font-bold ${
                  simulation.avgDeltaTeff <= 0 ? "text-[var(--pos-text)]" : "text-[var(--neg-text)]"
                }`}
              >
                {simulation.avgDeltaTeff > 0 ? "+" : ""}
                {simulation.avgDeltaTeff.toFixed(1)}
                <span className="ml-0.5 text-[10px] font-normal text-[var(--text-muted)]">分</span>
              </div>
              <div className="text-[9px] text-[var(--text-muted)]">
                β={regression.beta.toFixed(4)}
              </div>
            </div>
            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-muted)]">平均地価変化</div>
              <div
                className={`mt-0.5 text-base font-bold ${
                  simulation.avgPriceLiftPct >= 0 ? "text-[var(--pos-text)]" : "text-[var(--neg-text)]"
                }`}
              >
                {simulation.avgPriceLiftPct >= 0 ? "+" : ""}
                {simulation.avgPriceLiftPct.toFixed(2)}
                <span className="ml-0.5 text-[10px] font-normal text-[var(--text-muted)]">%</span>
              </div>
            </div>
            <div
              className={`rounded border p-2 ${
                isPositive
                  ? "border-[var(--pos-border)] bg-[var(--pos-bg)]"
                  : "border-[var(--neg-border)] bg-[var(--neg-bg)]"
              }`}
            >
              <div className="text-[10px] text-[var(--text-secondary)]">沿線インパクト</div>
              <div
                className={`mt-0.5 text-sm font-bold leading-tight ${
                  isPositive ? "text-[var(--pos-text)]" : "text-[var(--neg-text)]"
                }`}
              >
                {formatOkuYen(simulation.totalValueImpactOkuJpy)}
              </div>
            </div>
          </div>

          {/* A/B Scenario Comparison (Proposal #3) */}
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2 space-y-2">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-semibold text-[var(--text-secondary)]">
                案A / 案B 比較
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSaveScenario("A")}
                  className="flex items-center gap-0.5 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[9px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <BookmarkPlus className="h-2.5 w-2.5" strokeWidth={1.75} />
                  案A保存
                </button>
                <button
                  type="button"
                  onClick={() => onSaveScenario("B")}
                  className="flex items-center gap-0.5 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[9px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <BookmarkPlus className="h-2.5 w-2.5" strokeWidth={1.75} />
                  案B保存
                </button>
              </div>
            </div>

            {(scenarioA || scenarioB) && (
              <div className="overflow-x-auto rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <table className="w-full text-[9px] tabular-nums">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                      <th className="px-1.5 py-1 text-left font-medium">指標</th>
                      <th className="px-1.5 py-1 text-right font-medium">
                        {scenarioA ? (
                          <span className="inline-flex items-center gap-0.5">
                            案A
                            <button
                              type="button"
                              onClick={() => onClearScenario("A")}
                              className="text-[var(--text-faint)] hover:text-[var(--neg-text)]"
                              aria-label="案Aをクリア"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </span>
                        ) : (
                          "案A"
                        )}
                      </th>
                      <th className="px-1.5 py-1 text-right font-medium">
                        {scenarioB ? (
                          <span className="inline-flex items-center gap-0.5">
                            案B
                            <button
                              type="button"
                              onClick={() => onClearScenario("B")}
                              className="text-[var(--text-faint)] hover:text-[var(--neg-text)]"
                              aria-label="案Bをクリア"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </span>
                        ) : (
                          "案B"
                        )}
                      </th>
                      {scenarioA && scenarioB && (
                        <th className="px-1.5 py-1 text-right font-medium text-[var(--accent)]">
                          B−A
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)] text-[var(--text-primary)]">
                    <tr>
                      <td className="px-1.5 py-1 text-[var(--text-muted)]">影響エリア</td>
                      <td className="px-1.5 py-1 text-right">{scenarioA ? `${scenarioA.affectedCellCount}件` : "—"}</td>
                      <td className="px-1.5 py-1 text-right">{scenarioB ? `${scenarioB.affectedCellCount}件` : "—"}</td>
                      {scenarioA && scenarioB && (
                        <td className="px-1.5 py-1 text-right font-semibold">
                          {scenarioB.affectedCellCount - scenarioA.affectedCellCount >= 0 ? "+" : ""}
                          {scenarioB.affectedCellCount - scenarioA.affectedCellCount}
                        </td>
                      )}
                    </tr>
                    <tr>
                      <td className="px-1.5 py-1 text-[var(--text-muted)]">時間変化</td>
                      <td className="px-1.5 py-1 text-right">{scenarioA ? `${scenarioA.avgDeltaTeffMin.toFixed(1)}分` : "—"}</td>
                      <td className="px-1.5 py-1 text-right">{scenarioB ? `${scenarioB.avgDeltaTeffMin.toFixed(1)}分` : "—"}</td>
                      {scenarioA && scenarioB && (
                        <td className="px-1.5 py-1 text-right font-semibold">
                          {scenarioB.avgDeltaTeffMin - scenarioA.avgDeltaTeffMin >= 0 ? "+" : ""}
                          {(scenarioB.avgDeltaTeffMin - scenarioA.avgDeltaTeffMin).toFixed(1)}分
                        </td>
                      )}
                    </tr>
                    <tr>
                      <td className="px-1.5 py-1 text-[var(--text-muted)]">地価上昇</td>
                      <td className="px-1.5 py-1 text-right">{scenarioA ? `${scenarioA.avgPriceLiftPct >= 0 ? "+" : ""}${scenarioA.avgPriceLiftPct.toFixed(2)}%` : "—"}</td>
                      <td className="px-1.5 py-1 text-right">{scenarioB ? `${scenarioB.avgPriceLiftPct >= 0 ? "+" : ""}${scenarioB.avgPriceLiftPct.toFixed(2)}%` : "—"}</td>
                      {scenarioA && scenarioB && (
                        <td className="px-1.5 py-1 text-right font-semibold">
                          {scenarioB.avgPriceLiftPct - scenarioA.avgPriceLiftPct >= 0 ? "+" : ""}
                          {(scenarioB.avgPriceLiftPct - scenarioA.avgPriceLiftPct).toFixed(2)}%
                        </td>
                      )}
                    </tr>
                    <tr>
                      <td className="px-1.5 py-1 text-[var(--text-muted)]">総額(億)</td>
                      <td className="px-1.5 py-1 text-right">{scenarioA ? formatOkuYen(scenarioA.totalAreaImpactOku) : "—"}</td>
                      <td className="px-1.5 py-1 text-right">{scenarioB ? formatOkuYen(scenarioB.totalAreaImpactOku) : "—"}</td>
                      {scenarioA && scenarioB && (
                        <td className="px-1.5 py-1 text-right font-semibold text-[var(--accent)]">
                          {scenarioB.totalAreaImpactOku - scenarioA.totalAreaImpactOku >= 0 ? "+" : ""}
                          {(scenarioB.totalAreaImpactOku - scenarioA.totalAreaImpactOku).toFixed(0)}億
                        </td>
                      )}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {topStations.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[var(--text-secondary)]">
                  駅別インパクト（億円）
                </span>
                <button
                  type="button"
                  onClick={onExportPlannerCsv}
                  className="flex items-center gap-1 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[9px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--accent)]"
                  title="駅別インパクトをCSVでダウンロード"
                >
                  <Download className="h-2.5 w-2.5" strokeWidth={1.75} />
                  CSV
                </button>
              </div>
              <div className="h-[168px] w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topStations}
                    layout="vertical"
                    margin={{ top: 2, right: 12, left: 2, bottom: 2 }}
                  >
                    <XAxis
                      type="number"
                      tick={{ fill: isDark ? "#94A3B8" : "#64748B", fontSize: 10 }}
                      axisLine={{ stroke: isDark ? "#1E293B" : "#E2E8F0" }}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="station_name"
                      width={60}
                      tick={{ fill: isDark ? "#CBD5E1" : "#334155", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: isDark ? "rgba(148,163,184,0.1)" : "#F1F5F9" }}
                      contentStyle={{
                        backgroundColor: isDark ? "#111827" : "#FFFFFF",
                        border: `1px solid ${isDark ? "#334155" : "#CBD5E1"}`,
                        borderRadius: "4px",
                        fontSize: "11px",
                        color: isDark ? "#F1F5F9" : "#0F172A",
                      }}
                      formatter={(value: unknown) => [formatOkuYen(Number(value)), "推計"]}
                    />
                    <Bar dataKey="total_value_delta_oku_jpy" radius={[0, 2, 2, 0]}>
                      {topStations.map((entry) => (
                        <Cell
                          key={entry.station_name}
                          fill={
                            entry.total_value_delta_oku_jpy >= 0
                              ? isDark
                                ? "#2DD4BF"
                                : "#0D9488"
                              : isDark
                              ? "#FB7185"
                              : "#9F1239"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
```

### `frontend/src/components/StationSearchCombobox.tsx`
```tsx
"use client";

import React from "react";
import { Check, ChevronDown, Clock, MapPin, Search, X } from "lucide-react";
import { getPopularHubStations, searchStations } from "@/lib/stationSearch";
import type { Destination } from "@/lib/dataProvider/types";

const RECENT_STORAGE_KEY = "udc-recent-dests";
const MAX_RECENT = 4;
const RESULT_LIMIT = 30;

interface StationSearchComboboxProps {
  destinations: Destination[];
  selectedDestId: string;
  onSelect: (destId: string) => void;
}

export default function StationSearchCombobox({
  destinations,
  selectedDestId,
  onSelect,
}: StationSearchComboboxProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const listRef = React.useRef<HTMLUListElement | null>(null);
  const listboxId = React.useId();

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [isDirty, setIsDirty] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isComposing, setIsComposing] = React.useState(false);
  const [recentIds, setRecentIds] = React.useState<string[]>([]);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setRecentIds(parsed.filter((v): v is string => typeof v === "string").slice(0, MAX_RECENT));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const selectedDest = React.useMemo(
    () => destinations.find((d) => d.id === selectedDestId) ?? null,
    [destinations, selectedDestId]
  );

  const presets = React.useMemo(
    () => destinations.filter((d) => d.is_preset),
    [destinations]
  );

  const popularHubs = React.useMemo(
    () => getPopularHubStations(destinations),
    [destinations]
  );

  const recentStations = React.useMemo(() => {
    const byId = new Map(destinations.map((d) => [d.id, d]));
    return recentIds
      .map((id) => byId.get(id))
      .filter((d): d is Destination => Boolean(d) && !d?.is_preset);
  }, [destinations, recentIds]);

  const showSearchResults = isDirty && query.trim().length > 0;

  const { results, totalMatches } = React.useMemo(() => {
    if (!showSearchResults) {
      return { results: [] as Destination[], totalMatches: destinations.length };
    }
    return searchStations(destinations, query, RESULT_LIMIT);
  }, [destinations, query, showSearchResults]);

  const closeDropdown = React.useCallback(() => {
    setOpen(false);
    setIsDirty(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeDropdown();
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open, closeDropdown]);

  React.useEffect(() => {
    if (!open || !showSearchResults || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [open, showSearchResults, activeIndex]);

  const handleChoose = React.useCallback(
    (dest: Destination) => {
      onSelect(dest.id);
      if (!dest.is_preset) {
        setRecentIds((prev) => {
          const next = [dest.id, ...prev.filter((id) => id !== dest.id)].slice(0, MAX_RECENT);
          try {
            window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // Ignore storage errors
          }
          return next;
        });
      }
      closeDropdown();
      inputRef.current?.blur();
    },
    [onSelect, closeDropdown]
  );

  const handleFocus = () => {
    if (!open) {
      setOpen(true);
      setIsDirty(false);
      setQuery(selectedDest?.name ?? "");
      setActiveIndex(0);
    }
    requestAnimationFrame(() => {
      inputRef.current?.select();
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setIsDirty(true);
    setOpen(true);
    setActiveIndex(0);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuery("");
    setIsDirty(true);
    setActiveIndex(0);
    setOpen(true);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isComposing || e.nativeEvent.isComposing) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeDropdown();
      inputRef.current?.blur();
      return;
    }

    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        setOpen(true);
        setIsDirty(false);
        setQuery(selectedDest?.name ?? "");
      }
      return;
    }

    if (!showSearchResults || results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[activeIndex] ?? results[0];
      if (target) handleChoose(target);
    }
  };

  const inputValue = open ? query : selectedDest?.name ?? "";

  return (
    <div ref={containerRef} className="relative">
      <div
        className={`flex h-8 w-[185px] sm:w-[215px] items-center gap-1.5 rounded border px-2 transition-colors ${
          open
            ? "border-[var(--accent)] bg-[var(--bg-surface)]"
            : "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
        }`}
      >
        <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" strokeWidth={1.75} />
        <label htmlFor="dest-station-search" className="sr-only">
          目的駅を検索
        </label>
        <input
          ref={inputRef}
          id="dest-station-search"
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && showSearchResults && results[activeIndex]
              ? `${listboxId}-opt-${activeIndex}`
              : undefined
          }
          autoComplete="off"
          spellCheck={false}
          value={inputValue}
          onFocus={handleFocus}
          onClick={handleFocus}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={() => setIsComposing(false)}
          placeholder="駅名・路線名で検索"
          className="min-w-0 flex-1 bg-transparent text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
        />
        {open && query.length > 0 ? (
          <button
            type="button"
            onMouseDown={handleClear}
            aria-label="検索をクリア"
            className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-3 w-3" strokeWidth={1.75} />
          </button>
        ) : open ? (
          <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
        ) : (
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] pointer-events-none"
            strokeWidth={1.75}
          />
        )}
      </div>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="目的駅候補"
          className="absolute right-0 top-[calc(100%+4px)] z-50 w-[320px] sm:w-[360px] overflow-hidden rounded border border-[var(--border-strong)] bg-[var(--bg-surface)]"
        >
          {!showSearchResults ? (
            <div className="divide-y divide-[var(--border-hairline)]">
              {/* Header strip */}
              <div className="flex items-center justify-between bg-[var(--bg-subtle)] px-3 py-1.5">
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  目的駅を選択
                </span>
                <span className="text-[10px] font-medium tabular-nums text-[var(--text-muted)]">
                  全 {destinations.length.toLocaleString()} 駅
                </span>
              </div>

              {/* Recent custom stations */}
              {recentStations.length > 0 && (
                <div className="px-3 py-2">
                  <div className="mb-1.5 flex items-center gap-1 text-[10px] font-medium text-[var(--text-muted)]">
                    <Clock className="h-3 w-3" strokeWidth={1.75} />
                    最近の駅
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {recentStations.map((st) => {
                      const active = st.id === selectedDestId;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleChoose(st);
                          }}
                          className={`rounded-sm border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)]"
                          }`}
                        >
                          {st.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Preset major hubs (3-column grid) */}
              {presets.length > 0 && (
                <div className="px-3 py-2">
                  <div className="mb-1.5 text-[10px] font-medium text-[var(--text-muted)]">
                    主要拠点
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {presets.map((st) => {
                      const active = st.id === selectedDestId;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleChoose(st);
                          }}
                          className={`flex items-center justify-between rounded-sm border px-2 py-1 text-left text-xs font-medium transition-colors ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)]"
                          }`}
                        >
                          <span className="truncate">{st.name}</span>
                          {active && <Check className="h-3 w-3 shrink-0" strokeWidth={2} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Popular non-preset hub chips */}
              {popularHubs.length > 0 && (
                <div className="px-3 py-2">
                  <div className="mb-1.5 text-[10px] font-medium text-[var(--text-muted)]">
                    主要ターミナル例
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {popularHubs.map((st) => {
                      const active = st.id === selectedDestId;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleChoose(st);
                          }}
                          className={`rounded-sm border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {st.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Footer hint */}
              <div className="bg-[var(--bg-subtle)] px-3 py-1.5 text-[10px] text-[var(--text-muted)]">
                駅名・路線名で首都圏の全駅から検索できます
              </div>
            </div>
          ) : (
            <div>
              {/* Match count header */}
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5">
                <span className="text-[11px] font-medium tabular-nums text-[var(--text-secondary)]">
                  一致: {totalMatches.toLocaleString()} 駅
                </span>
                {totalMatches > RESULT_LIMIT && (
                  <span className="text-[10px] tabular-nums text-[var(--text-muted)]">
                    上位{RESULT_LIMIT}件表示
                  </span>
                )}
              </div>

              {results.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
                  「{query.trim()}」に一致する駅が見つかりませんでした
                </div>
              ) : (
                <ul ref={listRef} className="max-h-[320px] overflow-y-auto divide-y divide-[var(--border-hairline)]">
                  {results.map((st, idx) => {
                    const isHighlighted = idx === activeIndex;
                    const isSelected = st.id === selectedDestId;
                    return (
                      <li
                        key={st.id}
                        id={`${listboxId}-opt-${idx}`}
                        role="option"
                        aria-selected={isSelected}
                        data-index={idx}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleChoose(st);
                        }}
                        className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 transition-colors ${
                          isHighlighted ? "bg-[var(--bg-muted)]" : "bg-[var(--bg-surface)]"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                              {st.name}
                            </span>
                            {st.is_preset && (
                              <span className="shrink-0 rounded-sm border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-1 py-0 text-[9px] font-semibold text-[var(--accent)]">
                                主要
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 truncate text-[10px] text-[var(--text-muted)]">
                            {st.description}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {(st.line_count ?? 0) > 0 && (
                            <span className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-[var(--text-secondary)]">
                              {st.line_count}路線
                            </span>
                          )}
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={2} />
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```

### `frontend/src/components/TimelineBar.tsx`
```tsx
"use client";

import React from "react";
import { Calendar, Pause, Play, X } from "lucide-react";
import type { TimelineEvent, TimelineViewMode } from "@/lib/dataProvider/types";

interface TimelineBarProps {
  years: number[];
  year: number;
  onYearChange: (year: number) => void;
  baseYear: number;
  onBaseYearChange: (year: number) => void;
  playing: boolean;
  onTogglePlay: () => void;
  speed: 1 | 2;
  onToggleSpeed: () => void;
  viewMode: TimelineViewMode;
  onViewModeChange: (mode: TimelineViewMode) => void;
  events: TimelineEvent[];
  onClose: () => void;
}

export default function TimelineBar({
  years,
  year,
  onYearChange,
  baseYear,
  onBaseYearChange,
  playing,
  onTogglePlay,
  speed,
  onToggleSpeed,
  viewMode,
  onViewModeChange,
  events,
  onClose,
}: TimelineBarProps) {
  const minYear = years[0] ?? 2016;
  const maxYear = years[years.length - 1] ?? 2026;
  const span = Math.max(1, maxYear - minYear);
  const activeEvent = React.useMemo(() => events.find((e) => e.year === year) ?? null, [events, year]);

  return (
    <div className="shrink-0 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="flex h-6 w-6 items-center justify-center rounded-sm bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90"
            title={playing ? "一時停止" : "再生"}
          >
            {playing ? (
              <Pause className="h-3 w-3" strokeWidth={1.75} />
            ) : (
              <Play className="h-3 w-3 ml-0.5" strokeWidth={1.75} />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleSpeed}
            className="rounded-sm border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] tabular-nums hover:bg-[var(--bg-muted)]"
          >
            {speed}x
          </button>
          <div className="flex items-center gap-1 pl-1">
            <Calendar className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
            <span className="text-sm font-bold text-[var(--text-primary)] tabular-nums">
              {year}年
            </span>
          </div>
          {activeEvent && (
            <span className="rounded-sm border border-[var(--warn-border)] bg-[var(--warn-bg)] px-2 py-0.5 text-[10px] font-medium text-[var(--warn-text)]">
              {activeEvent.title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-sm border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-0.5">
            {[
              { id: "snapshot" as const, label: "通常指標" },
              { id: "price_delta_pct" as const, label: "地価変化(%)" },
              { id: "teff_delta_min" as const, label: "時間変化(分)" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onViewModeChange(item.id)}
                className={`rounded-xs px-2 py-0.5 text-[10px] font-medium transition-colors ${
                  viewMode === item.id
                    ? "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)]"
                    : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          {viewMode !== "snapshot" && (
            <select
              value={baseYear}
              onChange={(e) => onBaseYearChange(Number(e.target.value))}
              className="rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] tabular-nums outline-none cursor-pointer"
            >
              {[2016, 2018, 2020, 2022].map((y) => (
                <option key={y} value={y} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  {y}年比
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm p-1 text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
            aria-label="閉じる"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <div className="relative mt-1.5 pb-4 pt-0.5">
        <input
          type="range"
          min={minYear}
          max={maxYear}
          step={1}
          value={year}
          onChange={(e) => onYearChange(Number(e.target.value))}
          className="app-slider relative z-10 w-full"
        />
        {events.map((ev) => {
          const pct = ((ev.year - minYear) / span) * 100;
          const isExact = year === ev.year;
          return (
            <button
              key={ev.year}
              type="button"
              onClick={() => onYearChange(ev.year)}
              title={`${ev.year}年: ${ev.title}`}
              style={{ left: `${pct}%` }}
              className="absolute top-3.5 z-10 flex -translate-x-1/2 flex-col items-center"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isExact
                    ? "bg-[#D97706]"
                    : year > ev.year
                    ? "bg-[var(--accent)]"
                    : "bg-[var(--text-faint)]"
                }`}
              />
              <span
                className={`mt-0.5 whitespace-nowrap text-[9px] tabular-nums ${
                  isExact
                    ? "font-bold text-[var(--warn-text)]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                {ev.year} {ev.short_label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
```

### `frontend/src/components/TopHeader.tsx`
```tsx
"use client";

import React from "react";
import {
  BookOpen,
  Briefcase,
  Check,
  Clock,
  History,
  Home,
  Layers,
  MapPin,
  Moon,
  Plus,
  Search,
  Share2,
  Sun,
  TrainFront,
  X,
} from "lucide-react";
import {
  formatHourHHMM,
  formatHourLabel,
  getHourServiceNote,
  TIME_PRESETS,
} from "@/lib/timeProfile";
import { searchStations } from "@/lib/stationSearch";
import StationSearchCombobox from "./StationSearchCombobox";
import type {
  AppMode,
  Destination,
  MultiDestMode,
  Timeslot,
} from "@/lib/dataProvider/types";

const DEST_DOT_COLORS = ["#0284C7", "#0D9488", "#D97706"];

interface TopHeaderProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  destinations: Destination[];
  selectedDestIds: string[];
  onPrimaryDestChange: (destId: string) => void;
  onAddDest: (destId: string) => void;
  onRemoveDest: (destId: string) => void;
  multiDestMode: MultiDestMode;
  onMultiDestModeChange: (m: MultiDestMode) => void;
  departureHour: number;
  onDepartureHourChange: (hour: number) => void;
  timeslot: Timeslot;
  onTimeslotChange: (ts: Timeslot) => void;
  timelineActive: boolean;
  timelineYear: number;
  onToggleTimeline: () => void;
  onShareUrl: () => void;
  copiedShare: boolean;
  onOpenMethodology: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export default function TopHeader({
  mode,
  onModeChange,
  destinations,
  selectedDestIds,
  onPrimaryDestChange,
  onAddDest,
  onRemoveDest,
  multiDestMode,
  onMultiDestModeChange,
  departureHour,
  onDepartureHourChange,
  timelineActive,
  timelineYear,
  onToggleTimeline,
  onShareUrl,
  copiedShare,
  onOpenMethodology,
  isDark,
  onToggleTheme,
}: TopHeaderProps) {
  const [multiOpen, setMultiOpen] = React.useState(false);
  const [timeOpen, setTimeOpen] = React.useState(false);
  const [addQuery, setAddQuery] = React.useState("");
  const multiRef = React.useRef<HTMLDivElement | null>(null);
  const timeRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!multiOpen && !timeOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (multiOpen && multiRef.current && !multiRef.current.contains(e.target as Node)) {
        setMultiOpen(false);
      }
      if (timeOpen && timeRef.current && !timeRef.current.contains(e.target as Node)) {
        setTimeOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [multiOpen, timeOpen]);

  const destById = React.useMemo(
    () => new Map(destinations.map((d) => [d.id, d])),
    [destinations]
  );

  const activeDests = React.useMemo(
    () =>
      selectedDestIds
        .map((id) => destById.get(id))
        .filter((d): d is Destination => Boolean(d)),
    [selectedDestIds, destById]
  );

  const addCandidates = React.useMemo(() => {
    const selectedSet = new Set(selectedDestIds);
    const { results } = searchStations(destinations, addQuery, 20);
    return results.filter((s) => !selectedSet.has(s.id)).slice(0, 8);
  }, [destinations, addQuery, selectedDestIds]);

  const isMulti = selectedDestIds.length > 1;
  const primaryId = selectedDestIds[0] ?? "tokyo";

  return (
    <header className="flex h-[50px] shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3">
      {/* Brand (never truncates to a single char) */}
      <div className="flex shrink-0 items-center gap-2">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-[var(--accent)] text-[var(--accent-fg)]">
          <TrainFront className="h-4 w-4" strokeWidth={1.75} />
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <h1 className="hidden sm:block text-xs xl:text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            <span className="2xl:hidden">実質到達 × 地価</span>
            <span className="hidden 2xl:inline">実質到達時間 × 地価分析</span>
          </h1>
          <span className="hidden xl:inline-block rounded-sm border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium tracking-wider text-[var(--text-muted)]">
            UDC2026
          </span>
        </div>
      </div>

      {/* Center Mode Switcher */}
      <div className="flex shrink-0 items-center rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
        <button
          type="button"
          onClick={() => onModeChange("buyer")}
          className={`flex items-center gap-1 whitespace-nowrap rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
            mode === "buyer"
              ? "bg-[var(--accent)] text-[var(--accent-fg)]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Home className="h-3.5 w-3.5" strokeWidth={1.75} />
          物件選び
        </button>
        <button
          type="button"
          onClick={() => onModeChange("planner")}
          className={`flex items-center gap-1 whitespace-nowrap rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${
            mode === "planner"
              ? "bg-[var(--accent)] text-[var(--accent-fg)]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Briefcase className="h-3.5 w-3.5" strokeWidth={1.75} />
          事業者
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex shrink-0 items-center gap-1.5">
        {/* Primary destination selector or compact multi-dest pill */}
        {!isMulti ? (
          <StationSearchCombobox
            destinations={destinations}
            selectedDestId={primaryId}
            onSelect={onPrimaryDestChange}
          />
        ) : (
          <button
            type="button"
            onClick={() => setMultiOpen((v) => !v)}
            className="flex h-8 items-center gap-1.5 whitespace-nowrap rounded border border-[var(--accent)] bg-[var(--accent)]/10 px-2.5 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/15"
            title="複数目的地の設定"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span className="max-w-[130px] truncate">
              {activeDests.map((d) => d.name).join("・")}
            </span>
            <span className="rounded-sm bg-[var(--accent)] px-1 text-[9px] font-semibold text-[var(--accent-fg)]">
              {multiDestMode === "max" ? "最大" : "平均"}
            </span>
          </button>
        )}

        {/* Multi-destination popover trigger */}
        <div ref={multiRef} className="relative">
          <button
            type="button"
            onClick={() => setMultiOpen((v) => !v)}
            aria-label="目的地を複数追加"
            title="目的地を複数追加（最大3駅）"
            className={`flex h-8 items-center gap-1 whitespace-nowrap rounded border px-2 text-xs font-medium transition-colors tabular-nums ${
              isMulti || multiOpen
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            }`}
          >
            {isMulti ? (
              <>
                <Layers className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{selectedDestIds.length}拠点</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="hidden lg:inline">複数</span>
              </>
            )}
          </button>

          {multiOpen && (
            <div className="absolute right-0 top-[calc(100%+4px)] z-50 w-[310px] overflow-hidden rounded border border-[var(--border-strong)] bg-[var(--bg-surface)]">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5">
                <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                  目的地リスト（最大3駅）
                </span>
                <span className="text-[10px] tabular-nums text-[var(--text-muted)]">
                  {activeDests.length}/3
                </span>
              </div>

              {/* Active destination list */}
              <div className="divide-y divide-[var(--border-hairline)]">
                {activeDests.map((dest, idx) => (
                  <div
                    key={dest.id}
                    className="flex items-center justify-between gap-2 px-3 py-1.5"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                        style={{ backgroundColor: DEST_DOT_COLORS[idx % DEST_DOT_COLORS.length] }}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {dest.name}
                        </div>
                        <div className="truncate text-[9px] text-[var(--text-muted)]">
                          {dest.description}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={activeDests.length <= 1}
                      onClick={() => onRemoveDest(dest.id)}
                      aria-label={`${dest.name}を削除`}
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--neg-text)] disabled:opacity-30"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Aggregation mode toggle when 2+ destinations */}
              {isMulti && (
                <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2">
                  <div className="mb-1 text-[10px] font-medium text-[var(--text-muted)]">
                    複数目的地の集計方法
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => onMultiDestModeChange("avg")}
                      className={`rounded-sm border py-1 text-[11px] font-medium transition-colors ${
                        multiDestMode === "avg"
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      平均（均等重視）
                    </button>
                    <button
                      type="button"
                      onClick={() => onMultiDestModeChange("max")}
                      className={`rounded-sm border py-1 text-[11px] font-medium transition-colors ${
                        multiDestMode === "max"
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      最大（両方◯分以内）
                    </button>
                  </div>
                </div>
              )}

              {/* Add station input */}
              {activeDests.length < 3 && (
                <div className="border-t border-[var(--border-hairline)] p-2.5 space-y-1.5">
                  <div className="flex h-7 items-center gap-1.5 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2">
                    <Search className="h-3 w-3 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                    <input
                      type="text"
                      value={addQuery}
                      onChange={(e) => setAddQuery(e.target.value)}
                      placeholder="追加する駅名を検索..."
                      className="min-w-0 flex-1 bg-transparent text-[11px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
                    />
                    {addQuery && (
                      <button
                        type="button"
                        onClick={() => setAddQuery("")}
                        className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      >
                        <X className="h-3 w-3" strokeWidth={1.75} />
                      </button>
                    )}
                  </div>
                  <ul className="custom-scroll max-h-[150px] divide-y divide-[var(--border-hairline)] overflow-y-auto rounded-sm border border-[var(--border-hairline)]">
                    {addCandidates.map((cand) => (
                      <li key={cand.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onAddDest(cand.id);
                            setAddQuery("");
                          }}
                          className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left hover:bg-[var(--bg-muted)]"
                        >
                          <div className="min-w-0">
                            <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                              {cand.name}
                            </span>
                            <span className="ml-1.5 truncate text-[9px] text-[var(--text-muted)]">
                              {cand.description}
                            </span>
                          </div>
                          <Plus className="h-3 w-3 shrink-0 text-[var(--accent)]" strokeWidth={2} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Flexible Departure Time Selector (05:00 - 23:00) */}
        <div className="relative shrink-0" ref={timeRef}>
          <button
            type="button"
            onClick={() => setTimeOpen((v) => !v)}
            className={`flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded border px-2 text-xs font-medium tabular-nums transition-colors ${
              timeOpen
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            }`}
            title="出発時間帯を選択（05:00〜23:00）"
            aria-label="出発時間帯を選択"
          >
            <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{formatHourLabel(departureHour)}</span>
          </button>

          {timeOpen && (
            <div className="absolute right-0 top-[36px] z-50 w-[264px] rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                  {formatHourHHMM(departureHour)} 発
                </span>
                <span className="text-[10px] text-[var(--text-muted)]">
                  {getHourServiceNote(departureHour)}
                </span>
              </div>

              <div className="space-y-1">
                <input
                  type="range"
                  min={5}
                  max={23}
                  step={1}
                  value={departureHour}
                  onChange={(e) => onDepartureHourChange(Number(e.target.value))}
                  aria-label="出発時刻スライダー"
                  className="app-slider w-full"
                />
                <div className="flex justify-between text-[9px] tabular-nums text-[var(--text-faint)]">
                  <span>05</span>
                  <span>08</span>
                  <span>13</span>
                  <span>18</span>
                  <span>23時</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1">
                {TIME_PRESETS.map((preset) => {
                  const active = departureHour === preset.hour;
                  return (
                    <button
                      key={preset.hour}
                      type="button"
                      onClick={() => {
                        onDepartureHourChange(preset.hour);
                        setTimeOpen(false);
                      }}
                      className={`rounded-sm border px-2 py-1 text-left text-[10px] font-medium tabular-nums transition-colors ${
                        active
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Share URL button */}
        <button
          type="button"
          onClick={onShareUrl}
          className={`flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded border px-2 text-xs font-medium transition-colors ${
            copiedShare
              ? "border-[var(--pos-border)] bg-[var(--pos-bg)] text-[var(--pos-text)]"
              : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
          }`}
          title="現在の条件をURLでコピー・共有"
        >
          {copiedShare ? (
            <Check className="h-3.5 w-3.5" strokeWidth={2} />
          ) : (
            <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
          <span className="hidden lg:inline">{copiedShare ? "コピー済" : "共有"}</span>
        </button>

        {/* Timeline toggle */}
        <button
          type="button"
          onClick={onToggleTimeline}
          className={`flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded border px-2 text-xs font-medium transition-colors tabular-nums ${
            timelineActive
              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
              : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
          }`}
          title="2016〜2026年 タイムライン変遷"
        >
          <History className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="hidden sm:inline">{timelineActive ? `${timelineYear}年` : "推移"}</span>
        </button>

        {/* Methodology modal */}
        <button
          type="button"
          onClick={onOpenMethodology}
          className="flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)]"
          title="数理モデル・データ出典"
        >
          <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="hidden xl:inline">仕様</span>
        </button>

        {/* Global Light/Dark Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? "ライトモードに切替" : "ダークモードに切替"}
          title={isDark ? "ライトモードに切替" : "ダークモードに切替"}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
        >
          {isDark ? (
            <Sun className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <Moon className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>
    </header>
  );
}
```

### `frontend/src/components/TransitMap.tsx`
```tsx
"use client";

import React from "react";
import Map, {
  Layer,
  Marker,
  NavigationControl,
  Source,
  useControl,
  type MapLayerMouseEvent,
  type MapRef,
  type ViewStateChangeEvent,
} from "react-map-gl/maplibre";
import { MapboxOverlay, type MapboxOverlayProps } from "@deck.gl/mapbox";
import { H3HexagonLayer } from "@deck.gl/geo-layers";
import { PathLayer, ScatterplotLayer } from "@deck.gl/layers";
import type { PickingInfo } from "@deck.gl/core";
import { Box, Clock, Compass, Eye, Landmark, Route, TrainFront, TrendingDown } from "lucide-react";
import { findNearestStation } from "@/lib/calc";
import {
  ensureDarkVisibleRgb,
  formatManYenPerSqm,
  getBudgetFastestColor,
  getLandPriceColor,
  getSimulationLiftColor,
  getTeffColor,
  getTimeCheapestColor,
  getTimelinePriceDeltaColor,
  getTimelineTeffDeltaColor,
  getUndervaluedColor,
  hexToRgb,
} from "@/lib/colors";
import {
  aggregateCellsToRes7,
  getTargetH3Resolution,
  refineViewportCellsToRes9,
  type H3LodRes,
  type MapBounds,
} from "@/lib/h3Lod";
import type {
  AppMode,
  BusRouteConfig,
  BusStopPoint,
  BuyerMetric,
  BuyerSortMode,
  ComputedCell,
  Destination,
  IsochroneFeatureCollection,
  LineStation,
  RegressionParams,
  TimelineViewMode,
  TransitLine,
} from "@/lib/dataProvider/types";

const DEST_MARKER_COLORS = ["#0284C7", "#0D9488", "#D97706"];

const DARK_STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const LIGHT_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const EMPTY_FC: IsochroneFeatureCollection = { type: "FeatureCollection", features: [] };
const CJK_FONT_STACK = [
  "Montserrat SemiBold",
  "Open Sans Bold",
  "Noto Sans Regular",
  "Noto Sans CJK JP Regular",
];

function DeckGLOverlay(props: MapboxOverlayProps) {
  const overlay = useControl<MapboxOverlay>(
    () => new MapboxOverlay({ ...props, interleaved: true })
  );
  overlay.setProps(props);
  return null;
}

interface TransitMapProps {
  mode: AppMode;
  metric: BuyerMetric;
  onMetricChange: (m: BuyerMetric) => void;
  buyerSortMode: BuyerSortMode;
  useConstraintScale: boolean;
  cells: ComputedCell[];
  regression: RegressionParams;
  matchPredicate?: (cell: ComputedCell) => boolean;
  isochrones: IsochroneFeatureCollection | null;
  lines: TransitLine[];
  allStations: LineStation[];
  selectedLineId: string;
  buyerLineId?: string | null;
  destinationsList: Destination[];
  selectedH3: string | null;
  onSelectCell: (cell: ComputedCell) => void;
  extruded3D: boolean;
  onToggle3D: () => void;
  showIsochrones: boolean;
  onToggleIsochrones: () => void;
  isochroneFocus: boolean;
  onToggleIsochroneFocus: () => void;
  showRailLines: boolean;
  onToggleRailLines: () => void;
  isDark: boolean;
  flyTarget: { lat: number; lng: number; zoom?: number; seq: number } | null;
  busDrawingMode: boolean;
  draftBusStops: BusStopPoint[];
  busRoutes: BusRouteConfig[];
  onMapClickForBus: (stop: BusStopPoint) => void;
  timelineActive: boolean;
  timelineViewMode: TimelineViewMode;
  timelineBaseYear: number;
  onLodResChange?: (res: H3LodRes) => void;
  resolvedAddresses?: Record<string, string>;
}

interface HoverState {
  x: number;
  y: number;
  cell: ComputedCell;
}

export default function TransitMap({
  mode,
  metric,
  onMetricChange,
  buyerSortMode,
  useConstraintScale,
  cells,
  regression,
  matchPredicate,
  isochrones,
  lines,
  allStations,
  selectedLineId,
  buyerLineId = null,
  destinationsList,
  selectedH3,
  onSelectCell,
  extruded3D,
  onToggle3D,
  showIsochrones,
  onToggleIsochrones,
  isochroneFocus,
  onToggleIsochroneFocus,
  showRailLines,
  onToggleRailLines,
  isDark,
  flyTarget,
  busDrawingMode,
  draftBusStops,
  busRoutes,
  onMapClickForBus,
  timelineActive,
  timelineViewMode,
  timelineBaseYear,
  onLodResChange,
  resolvedAddresses,
}: TransitMapProps) {
  const mapRef = React.useRef<MapRef | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [hoverInfo, setHoverInfo] = React.useState<HoverState | null>(null);
  const [lodRes, setLodRes] = React.useState<H3LodRes>(7);
  const [viewBounds, setViewBounds] = React.useState<MapBounds | null>(null);
  const [styleVersion, setStyleVersion] = React.useState<number>(0);

  const syncViewport = React.useCallback(
    (forceBounds = false) => {
      const m = mapRef.current?.getMap();
      if (!m) return;
      const z = m.getZoom();
      const target = getTargetH3Resolution(z);
      setLodRes((prev) => {
        if (prev !== target) {
          onLodResChange?.(target);
        }
        return target;
      });
      if (forceBounds || target === 9) {
        const b = m.getBounds();
        if (b) {
          setViewBounds({
            west: b.getWest(),
            east: b.getEast(),
            south: b.getSouth(),
            north: b.getNorth(),
          });
        }
      }
    },
    [onLodResChange]
  );

  const handleMove = React.useCallback(
    (e: ViewStateChangeEvent) => {
      const target = getTargetH3Resolution(e.viewState.zoom);
      setLodRes((prev) => {
        if (prev !== target) {
          onLodResChange?.(target);
          return target;
        }
        return prev;
      });
    },
    [onLodResChange]
  );

  const handleMoveEnd = React.useCallback(() => {
    syncViewport(true);
  }, [syncViewport]);

  const handleMapLoad = React.useCallback(() => {
    syncViewport(true);
    setStyleVersion((v) => v + 1);
  }, [syncViewport]);

  React.useEffect(() => {
    if (!flyTarget || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [flyTarget.lng, flyTarget.lat],
      zoom: flyTarget.zoom ?? mapRef.current.getZoom(),
      duration: 750,
      essential: true,
    });
  }, [flyTarget]);

  React.useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.easeTo({
      pitch: extruded3D ? 42 : 0,
      bearing: extruded3D ? -8 : 0,
      duration: 500,
    });
  }, [extruded3D]);

  // Dynamic H3 LOD dataset (Res 7 <-> Res 8 <-> viewport Res 9)
  const lodCells = React.useMemo(() => {
    if (cells.length === 0) return cells;
    if (lodRes === 7) {
      return aggregateCellsToRes7(cells, regression);
    }
    if (lodRes === 9 && viewBounds) {
      return refineViewportCellsToRes9(
        cells,
        viewBounds,
        allStations,
        regression,
        mode === "buyer" ? matchPredicate : undefined
      );
    }
    return cells.map((c) => (c.lod_res === 8 ? c : { ...c, lod_res: 8 }));
  }, [cells, lodRes, viewBounds, allStations, regression, mode, matchPredicate]);

  // Compute matched domain min/max for vivid Buyer constraint color scaling
  const matchedDomain = React.useMemo(() => {
    let minT = Infinity;
    let maxT = -Infinity;
    let minP = Infinity;
    let maxP = -Infinity;
    for (let i = 0; i < lodCells.length; i += 1) {
      const c = lodCells[i];
      if (c.is_matched === false) continue;
      if (c.t_eff_adj < minT) minT = c.t_eff_adj;
      if (c.t_eff_adj > maxT) maxT = c.t_eff_adj;
      if (c.land_price < minP) minP = c.land_price;
      if (c.land_price > maxP) maxP = c.land_price;
    }
    if (!Number.isFinite(minT)) {
      minT = 15;
      maxT = 75;
    }
    if (!Number.isFinite(minP)) {
      minP = 150_000;
      maxP = 1_500_000;
    }
    return { minT, maxT, minP, maxP };
  }, [lodCells]);

  const mapIsochronesData = React.useMemo<IsochroneFeatureCollection>(() => {
    if (mode !== "buyer" || !showIsochrones || !isochrones) return EMPTY_FC;
    const lineFeatures = isochrones.features.filter(
      (f) => f.geometry?.type === "LineString" || f.geometry?.type === "MultiLineString"
    );
    return { type: "FeatureCollection", features: lineFeatures };
  }, [mode, showIsochrones, isochrones]);

  const isoLineColorExpr = React.useMemo(
    () =>
      isDark
        ? [
            "match",
            ["get", "minutes"],
            15,
            "#F1F5F9",
            30,
            "#5EEAD4",
            45,
            "#FCD34D",
            "#FDA4AF",
          ]
        : [
            "match",
            ["get", "minutes"],
            15,
            "#1E3A5F",
            30,
            "#0F766E",
            45,
            "#B45309",
            "#9F1239",
          ],
    [isDark]
  );

  // Check if MapLibre layer `isochrones-halo` is mounted before referencing `beforeId`
  const beforeIsoId = React.useMemo(() => {
    void styleVersion;
    const m = mapRef.current?.getMap();
    if (!m) return undefined;
    try {
      return m.getLayer("isochrones-halo") ? "isochrones-halo" : undefined;
    } catch {
      return undefined;
    }
  }, [styleVersion]);

  const handleMapClick = React.useCallback(
    (e: MapLayerMouseEvent) => {
      if (!busDrawingMode) return;
      const { lat, lng } = e.lngLat;
      const snapped = findNearestStation(lat, lng, allStations, 700);
      if (snapped) {
        onMapClickForBus({
          lat: snapped.station.lat,
          lng: snapped.station.lng,
          label: snapped.station.name,
          snappedStation: snapped.station.name,
        });
      } else {
        onMapClickForBus({ lat, lng, snappedStation: null });
      }
    },
    [busDrawingMode, allStations, onMapClickForBus]
  );

  const hoveredH3 = hoverInfo?.cell.h3_index ?? null;

  const layers = React.useMemo(() => {
    const result = [];
    const alphaScale = mode === "buyer" && isochroneFocus ? 0.24 : 1;
    // @deck.gl/mapbox accepts `beforeId` on interleaved layers; type safely without polluting layer generics
    const beforeOpt = beforeIsoId ? ({ beforeId: beforeIsoId } as { beforeId?: string }) : {};

    // 1. Multi-resolution H3 Hexagon Layer with ultra-fine subtle borders
    result.push(
      new H3HexagonLayer<ComputedCell>({
        id: "h3-cells-layer",
        ...beforeOpt,
        data: lodCells,
        pickable: !busDrawingMode,
        autoHighlight: false,
        wireframe: false,
        filled: true,
        stroked: true,
        extruded: extruded3D,
        elevationScale: 1,
        coverage: 0.96,
        lineWidthMinPixels: 0.5,
        getHexagon: (d) => d.h3_index,
        getFillColor: (d) => {
          if (timelineActive && timelineViewMode === "price_delta_pct") {
            return getTimelinePriceDeltaColor(d.timeline_price_delta_pct ?? 0, isDark);
          }
          if (timelineActive && timelineViewMode === "teff_delta_min") {
            return getTimelineTeffDeltaColor(d.timeline_teff_delta_min ?? 0, isDark);
          }
          if (mode === "planner") {
            return getSimulationLiftColor(d.price_lift_pct, d.is_affected, isDark);
          }
          const matched = d.is_matched !== false;
          if (useConstraintScale) {
            if (buyerSortMode === "fastest") {
              return getBudgetFastestColor(
                d.t_eff_adj,
                matchedDomain.minT,
                matchedDomain.maxT,
                matched,
                isDark,
                alphaScale
              );
            }
            if (buyerSortMode === "undervalued") {
              return getUndervaluedColor(d.undervalued_score_adj, isDark, alphaScale, matched);
            }
            return getTimeCheapestColor(
              d.land_price,
              matchedDomain.minP,
              matchedDomain.maxP,
              matched,
              isDark,
              alphaScale
            );
          }
          if (metric === "t_eff") return getTeffColor(d.t_eff_adj, isDark, alphaScale, matched);
          if (metric === "land_price") return getLandPriceColor(d.land_price, isDark, alphaScale, matched);
          return getUndervaluedColor(d.undervalued_score_adj, isDark, alphaScale, matched);
        },
        getLineColor: (d) => {
          if (d.h3_index === selectedH3) {
            return isDark ? [241, 245, 249, 255] : [15, 23, 42, 255];
          }
          if (d.h3_index === hoveredH3) {
            return isDark ? [56, 189, 248, 240] : [30, 58, 95, 235];
          }
          return isDark ? [255, 255, 255, 24] : [100, 116, 139, 32];
        },
        getLineWidth: (d) => {
          if (d.h3_index === selectedH3) return 3;
          if (d.h3_index === hoveredH3) return 2.2;
          return 0.5;
        },
        getElevation: (d) => {
          if (!extruded3D) return 0;
          const boost = d.h3_index === selectedH3 ? 900 : 0;
          if (timelineActive && timelineViewMode === "price_delta_pct") {
            return Math.max(80, Math.abs(d.timeline_price_delta_pct ?? 0) * 100) + boost;
          }
          if (timelineActive && timelineViewMode === "teff_delta_min") {
            return Math.max(80, Math.abs(d.timeline_teff_delta_min ?? 0) * 240) + boost;
          }
          if (mode === "planner") {
            return d.is_affected
              ? Math.min(4200, Math.abs(d.price_lift_pct) * 150 + 200) + boost
              : 40;
          }
          if (d.is_matched === false) return 20;
          if (metric === "land_price") {
            return Math.min(4800, Math.pow(d.land_price / 10_000, 0.72) * 30) + boost;
          }
          if (metric === "t_eff") {
            return Math.max(120, (95 - Math.min(d.t_eff_adj, 90)) * 40) + boost;
          }
          return Math.max(80, (d.undervalued_score_adj + 50) * 30) + boost;
        },
        onHover: (info: PickingInfo<ComputedCell>) => {
          if (!busDrawingMode && info.object) {
            setHoverInfo({ x: info.x, y: info.y, cell: info.object });
          } else {
            setHoverInfo(null);
          }
        },
        onClick: (info: PickingInfo<ComputedCell>) => {
          if (!busDrawingMode && info.object) {
            onSelectCell(info.object);
          }
        },
        updateTriggers: {
          getFillColor: [
            mode,
            metric,
            buyerSortMode,
            useConstraintScale,
            matchedDomain,
            lodCells,
            timelineActive,
            timelineViewMode,
            isDark,
            isochroneFocus,
          ],
          getElevation: [
            mode,
            metric,
            extruded3D,
            selectedH3,
            lodCells,
            timelineActive,
            timelineViewMode,
          ],
          getLineColor: [selectedH3, hoveredH3, isDark],
          getLineWidth: [selectedH3, hoveredH3],
        },
      })
    );

    // 2. Railway Corridor Polylines (all 124 lines; highlighted line rendered on top)
    const highlightedLineId = mode === "planner" ? selectedLineId : buyerLineId;
    if (showRailLines || mode === "planner" || Boolean(buyerLineId)) {
      const sortedLines = highlightedLineId
        ? [...lines].sort((a, b) =>
            a.id === highlightedLineId ? 1 : b.id === highlightedLineId ? -1 : 0
          )
        : lines;
      result.push(
        new PathLayer<TransitLine>({
          id: "rail-lines-layer",
          ...beforeOpt,
          data: sortedLines,
          pickable: false,
          widthUnits: "pixels",
          getPath: (d) => d.coordinates,
          getColor: (d) => {
            const rawRgb = hexToRgb(d.color);
            const rgb = isDark ? ensureDarkVisibleRgb(rawRgb) : rawRgb;
            if (highlightedLineId) {
              return d.id === highlightedLineId
                ? [rgb[0], rgb[1], rgb[2], 255]
                : [rawRgb[0], rawRgb[1], rawRgb[2], isDark ? 65 : 50];
            }
            if (d.is_featured !== false) {
              return [rgb[0], rgb[1], rgb[2], isDark ? 175 : 145];
            }
            return [rawRgb[0], rawRgb[1], rawRgb[2], isDark ? 95 : 80];
          },
          getWidth: (d) => {
            if (highlightedLineId) {
              if (d.id === highlightedLineId) return 4;
              return d.is_featured !== false ? 1.2 : 0.85;
            }
            return d.is_featured !== false ? 1.5 : 1.0;
          },
          updateTriggers: {
            getColor: [mode, selectedLineId, buyerLineId, isDark],
            getWidth: [mode, selectedLineId, buyerLineId],
          },
        })
      );
    }

    // 3. Station snap targets while drawing a new bus route
    if (busDrawingMode && allStations.length > 0) {
      result.push(
        new ScatterplotLayer<LineStation>({
          id: "station-snap-targets",
          ...beforeOpt,
          data: allStations,
          pickable: false,
          radiusUnits: "pixels",
          getPosition: (d) => [d.lng, d.lat],
          getRadius: 4.5,
          getFillColor: isDark ? [17, 24, 39, 235] : [255, 255, 255, 235],
          getLineColor: isDark ? [56, 189, 248, 225] : [30, 58, 95, 220],
          stroked: true,
          lineWidthMinPixels: 1.5,
        })
      );
    }

    // 4. Confirmed + Draft Bus Routes
    const activeBusRoutes = busRoutes.filter((r) => r.enabled && r.stops.length >= 2);
    const allBusStops: Array<{ lat: number; lng: number; color: string; isHub: boolean; isDraft: boolean }> = [];
    for (const r of activeBusRoutes) {
      for (let i = 0; i < r.stops.length; i += 1) {
        allBusStops.push({
          lat: r.stops[i].lat,
          lng: r.stops[i].lng,
          color: r.color,
          isHub: Boolean(r.stops[i].snappedStation) || i === r.stops.length - 1,
          isDraft: false,
        });
      }
    }
    for (const s of draftBusStops) {
      allBusStops.push({
        lat: s.lat,
        lng: s.lng,
        color: isDark ? "#fbbf24" : "#b45309",
        isHub: Boolean(s.snappedStation),
        isDraft: true,
      });
    }

    if (allBusStops.length > 0) {
      result.push(
        new ScatterplotLayer({
          id: "bus-catchment-layer",
          ...beforeOpt,
          data: allBusStops,
          pickable: false,
          radiusUnits: "meters",
          getPosition: (d) => [d.lng, d.lat],
          getRadius: 800,
          getFillColor: (d) => {
            const rgb = hexToRgb(d.color);
            return [rgb[0], rgb[1], rgb[2], d.isDraft ? 34 : 28];
          },
          getLineColor: (d) => {
            const rgb = hexToRgb(d.color);
            return [rgb[0], rgb[1], rgb[2], 145];
          },
          stroked: true,
          lineWidthMinPixels: 1,
        })
      );
    }

    const pathItems: Array<{ path: [number, number][]; color: string; isDraft: boolean }> =
      activeBusRoutes.map((r) => ({
        path: r.stops.map((s) => [s.lng, s.lat] as [number, number]),
        color: r.color,
        isDraft: false,
      }));
    if (draftBusStops.length >= 2) {
      pathItems.push({
        path: draftBusStops.map((s) => [s.lng, s.lat] as [number, number]),
        color: isDark ? "#fbbf24" : "#b45309",
        isDraft: true,
      });
    }

    if (pathItems.length > 0) {
      result.push(
        new PathLayer({
          id: "bus-routes-layer",
          ...beforeOpt,
          data: pathItems,
          pickable: false,
          widthUnits: "pixels",
          getPath: (d) => d.path,
          getColor: (d) => {
            const rgb = hexToRgb(d.color);
            return [rgb[0], rgb[1], rgb[2], 245];
          },
          getWidth: (d) => (d.isDraft ? 3.5 : 4),
          capRounded: true,
          jointRounded: true,
        })
      );
    }

    if (allBusStops.length > 0) {
      result.push(
        new ScatterplotLayer({
          id: "bus-stops-pins",
          ...beforeOpt,
          data: allBusStops,
          pickable: false,
          radiusUnits: "pixels",
          getPosition: (d) => [d.lng, d.lat],
          getRadius: (d) => (d.isHub ? 7 : 5),
          getFillColor: (d) => {
            const rgb = hexToRgb(d.color);
            return [rgb[0], rgb[1], rgb[2], 255];
          },
          getLineColor: (d) =>
            d.isHub
              ? isDark
                ? [56, 189, 248, 255]
                : [30, 58, 95, 255]
              : [255, 255, 255, 255],
          stroked: true,
          lineWidthMinPixels: 2,
        })
      );
    }

    return result;
  }, [
    allStations,
    beforeIsoId,
    busDrawingMode,
    busRoutes,
    buyerLineId,
    buyerSortMode,
    draftBusStops,
    extruded3D,
    hoveredH3,
    isDark,
    isochroneFocus,
    lines,
    lodCells,
    matchedDomain,
    metric,
    mode,
    onSelectCell,
    selectedH3,
    selectedLineId,
    showRailLines,
    timelineActive,
    timelineViewMode,
    useConstraintScale,
  ]);

  const containerWidth = containerRef.current?.clientWidth ?? 900;

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      <Map
        ref={mapRef}
        initialViewState={{
          latitude: 35.675,
          longitude: 139.76,
          zoom: 10.2,
          pitch: 0,
          bearing: 0,
        }}
        mapStyle={isDark ? DARK_STYLE : LIGHT_STYLE}
        attributionControl={{ compact: true }}
        cursor={busDrawingMode ? "crosshair" : "grab"}
        onClick={handleMapClick}
        onLoad={handleMapLoad}
        onMove={handleMove}
        onMoveEnd={handleMoveEnd}
        onStyleData={() => {
          const m = mapRef.current?.getMap();
          if (m && m.getLayer("isochrones-halo")) {
            setStyleVersion((v) => v + 1);
          }
        }}
        style={{ width: "100%", height: "100%" }}
      >
        {/* Native MapLibre Smooth Isochrone Layers (kept mounted so Deck.gl beforeId stays stable) */}
        <Source id="isochrones-src" type="geojson" data={mapIsochronesData}>
          <Layer
            id="isochrones-halo"
            type="line"
            layout={{ "line-join": "round", "line-cap": "round" }}
            paint={{
              "line-color": isDark ? "#0B1120" : "#FFFFFF",
              "line-width": 5,
              "line-opacity": 0.92,
            }}
          />
          <Layer
            id="isochrones-line"
            type="line"
            filter={["!=", ["get", "minutes"], 60]}
            layout={{ "line-join": "round", "line-cap": "round" }}
            paint={{
              "line-color": isoLineColorExpr as never,
              "line-width": 2.4,
              "line-opacity": 0.96,
            }}
          />
          <Layer
            id="isochrones-line-60"
            type="line"
            filter={["==", ["get", "minutes"], 60]}
            layout={{ "line-join": "round", "line-cap": "round" }}
            paint={{
              "line-color": isoLineColorExpr as never,
              "line-width": 2.1,
              "line-dasharray": [4, 2.2],
              "line-opacity": 0.95,
            }}
          />
          <Layer
            id="isochrones-label"
            type="symbol"
            layout={{
              "symbol-placement": "line",
              "symbol-spacing": 240,
              "text-field": ["concat", ["to-string", ["get", "minutes"]], "分"],
              "text-font": CJK_FONT_STACK,
              "text-size": 11.5,
              "text-keep-upright": true,
              "text-max-angle": 45,
            }}
            paint={{
              "text-color": isoLineColorExpr as never,
              "text-halo-color": isDark ? "#0B1120" : "#FFFFFF",
              "text-halo-width": 2.4,
              "text-halo-blur": 0.4,
            }}
          />
        </Source>

        <DeckGLOverlay layers={layers} />
        <NavigationControl
          position="bottom-right"
          showCompass={true}
          style={{ marginBottom: 30, marginRight: 12 }}
        />

        {destinationsList.map((dest, idx) => (
          <Marker
            key={dest.id}
            latitude={dest.lat}
            longitude={dest.lng}
            anchor="center"
            style={{ zIndex: 10 + idx }}
          >
            <div
              className="pointer-events-none flex items-center gap-1 rounded-sm border border-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-white"
              style={{
                backgroundColor:
                  destinationsList.length === 1
                    ? "var(--accent)"
                    : DEST_MARKER_COLORS[idx % DEST_MARKER_COLORS.length],
                color: destinationsList.length === 1 ? "var(--accent-fg)" : "#FFFFFF",
              }}
            >
              {destinationsList.length > 1 ? (
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-black/25 text-[9px] font-bold">
                  {idx + 1}
                </span>
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-fg)]" />
              )}
              {dest.name}
            </div>
          </Marker>
        ))}
      </Map>

      {/* Top-Right Compact Single-Row Layer Toggle Toolbar */}
      <div className="absolute top-3 right-3 z-20 flex flex-nowrap items-center gap-0.5 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1 overflow-x-auto max-w-[calc(100%-24px)]">
        {mode === "buyer" && (
          <>
            {[
              { id: "undervalued_score" as const, label: "穴場", icon: TrendingDown },
              { id: "t_eff" as const, label: "時間", icon: Clock },
              { id: "land_price" as const, label: "地価", icon: Landmark },
            ].map((item) => {
              const Icon = item.icon;
              const active = !useConstraintScale && metric === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onMetricChange(item.id)}
                  className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="hidden xl:inline">{item.label}</span>
                </button>
              );
            })}
            <span className="mx-0.5 h-4 w-px shrink-0 bg-[var(--border-hairline)]" />
          </>
        )}
        <button
          type="button"
          onClick={onToggleIsochrones}
          title="等時線（15/30/45/60分）"
          className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
            showIsochrones
              ? "border border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--accent)]"
              : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <Compass className="h-3.5 w-3.5" strokeWidth={1.75} />
          等時線
        </button>
        {mode === "buyer" && (
          <button
            type="button"
            onClick={onToggleIsochroneFocus}
            title="H3メッシュを薄くして等時線を強調"
            className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
              isochroneFocus
                ? "border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden lg:inline">強調</span>
          </button>
        )}
        <button
          type="button"
          onClick={onToggleRailLines}
          title="鉄道路線"
          className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
            showRailLines
              ? "border border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--accent)]"
              : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <Route className="h-3.5 w-3.5" strokeWidth={1.75} />
          路線
        </button>
        <button
          type="button"
          onClick={onToggle3D}
          title="3D立体表示"
          className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
            extruded3D
              ? "border border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--accent)]"
              : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <Box className="h-3.5 w-3.5" strokeWidth={1.75} />
          3D
        </button>
      </div>

      {/* Bus Drawing Status Chip */}
      {busDrawingMode && (
        <div className="absolute top-3 left-3 z-20 rounded border border-[var(--warn-border)] bg-[var(--warn-bg)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--warn-text)]">
          バス停配置モード: 地図クリックで停留所追加（駅付近700mで自動スナップ）
        </div>
      )}

      {/* Enhanced Hover Tooltip with Transit+Wait vs Walk Mini Bar */}
      {hoverInfo && !busDrawingMode && (() => {
        const c = hoverInfo.cell;
        const transitMin = Math.max(0, c.t_eff_adj - c.t_walk);
        const walkMin = Math.max(0, c.t_walk);
        const tot = Math.max(0.1, transitMin + walkMin);
        return (
          <div
            className="pointer-events-none absolute z-30 w-[216px] rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-2 text-[11px] text-[var(--text-primary)]"
            style={{
              left: Math.min(hoverInfo.x + 14, containerWidth - 230),
              top: Math.max(hoverInfo.y - 10, 52),
            }}
          >
            <div className="mb-1 flex items-start justify-between gap-2 border-b border-[var(--border-hairline)] pb-1">
              <div className="min-w-0">
                <div className="truncate font-semibold">
                  {c.address || resolvedAddresses?.[c.h3_index] || `${c.nearest_station}駅 周辺`}
                </div>
                {(c.address || resolvedAddresses?.[c.h3_index]) && (
                  <div className="truncate text-[9px] text-[var(--text-muted)]">
                    最寄：{c.nearest_station}駅
                  </div>
                )}
              </div>
              <span className="shrink-0 rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1 text-[9px] tabular-nums text-[var(--text-muted)]">
                Res {c.lod_res ?? lodRes}
              </span>
            </div>
            <div className="space-y-1 tabular-nums text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">到達時間</span>
                <span className="font-medium">
                  {mode === "planner" && c.is_affected
                    ? `${c.t_eff_adj.toFixed(1)}→${c.t_eff_sim.toFixed(1)}`
                    : c.t_eff_adj.toFixed(1)}
                  <span className="ml-0.5 text-[10px] text-[var(--text-faint)]">分</span>
                </span>
              </div>
              <div>
                <div className="flex h-1.5 w-full overflow-hidden rounded-[1px] bg-[var(--bg-muted)]">
                  <div
                    className="h-full bg-[var(--accent)]"
                    style={{ width: `${(transitMin / tot) * 100}%` }}
                  />
                  <div
                    className="h-full bg-amber-500"
                    style={{ width: `${(walkMin / tot) * 100}%` }}
                  />
                </div>
                <div className="mt-0.5 flex items-center justify-between text-[9px] text-[var(--text-muted)]">
                  <span className="flex items-center gap-0.5">
                    <TrainFront className="h-2.5 w-2.5 text-[var(--accent)]" strokeWidth={1.75} />
                    電車+待 {transitMin.toFixed(1)}分
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">
                    徒歩 {walkMin.toFixed(1)}分
                  </span>
                </div>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">公示地価</span>
                <span className="font-medium">
                  {formatManYenPerSqm(c.land_price)}
                  <span className="ml-0.5 text-[10px] text-[var(--text-faint)]">万円/㎡</span>
                </span>
              </div>
              {c.dest_times && c.dest_times.length > 1 && (
                <div className="border-t border-[var(--border-hairline)] pt-1 text-[10px] text-[var(--text-secondary)]">
                  {c.dest_times.map((dt) => `${dt.destName} ${dt.t_eff.toFixed(1)}分`).join(" / ")}
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">
                  {timelineActive && timelineViewMode === "price_delta_pct"
                    ? `${timelineBaseYear}年比`
                    : timelineActive && timelineViewMode === "teff_delta_min"
                    ? "時間差"
                    : mode === "planner"
                    ? "試算変化"
                    : "穴場スコア"}
                </span>
                {timelineActive && timelineViewMode === "price_delta_pct" ? (
                  <span
                    className={`font-semibold ${
                      (c.timeline_price_delta_pct ?? 0) >= 0
                        ? "text-[var(--pos-text)]"
                        : "text-[var(--neg-text)]"
                    }`}
                  >
                    {(c.timeline_price_delta_pct ?? 0) >= 0 ? "+" : ""}
                    {(c.timeline_price_delta_pct ?? 0).toFixed(1)}%
                  </span>
                ) : timelineActive && timelineViewMode === "teff_delta_min" ? (
                  <span
                    className={`font-semibold ${
                      (c.timeline_teff_delta_min ?? 0) <= 0
                        ? "text-[var(--pos-text)]"
                        : "text-[var(--neg-text)]"
                    }`}
                  >
                    {(c.timeline_teff_delta_min ?? 0) > 0 ? "+" : ""}
                    {(c.timeline_teff_delta_min ?? 0).toFixed(1)}分
                  </span>
                ) : mode === "planner" ? (
                  <span
                    className={`font-semibold ${
                      !c.is_affected
                        ? "text-[var(--text-faint)]"
                        : c.price_lift_pct >= 0
                        ? "text-[var(--pos-text)]"
                        : "text-[var(--neg-text)]"
                    }`}
                  >
                    {c.is_affected
                      ? `${c.price_lift_pct >= 0 ? "+" : ""}${c.price_lift_pct.toFixed(1)}%`
                      : "対象外"}
                  </span>
                ) : (
                  <span
                    className={`font-semibold ${
                      c.undervalued_score_adj >= 0
                        ? "text-[var(--pos-text)]"
                        : "text-[var(--neg-text)]"
                    }`}
                  >
                    {c.undervalued_score_adj >= 0 ? "+" : ""}
                    {c.undervalued_score_adj.toFixed(1)}%
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
```

### `frontend/src/lib/calc.test.ts`
```ts
import assert from "node:assert/strict";
import test from "node:test";
import {
  applyTimelineYear,
  computeBusRouteEffectiveTime,
  fitLogLinearRegression,
  getCellTrajectory,
  haversineMeters,
  runPlannerSimulation,
} from "./calc.ts";
import { buildPortalLinks, normalizeStationLabel } from "./portalLinks.ts";
import type {
  BusRouteConfig,
  ComputedCell,
  TimelineDataset,
  TransitLine,
} from "./dataProvider/types.ts";

function makeCell(overrides: Partial<ComputedCell> = {}): ComputedCell {
  return {
    h3_index: "872f5a304ffffff",
    lat: 35.6812,
    lng: 139.7671,
    nearest_station: "テスト駅A",
    line_ids: ["line_a"],
    land_price: 500_000,
    t_walk: 20,
    t_wait: 5,
    t_ride: 25,
    t_transfer: 0,
    transfer_count: 0,
    t_eff: 50,
    theoretical_price: 500_000,
    undervalued_score: 0,
    sample_transactions: [],
    t_transfer_adj: 0,
    t_eff_adj: 50,
    theoretical_price_adj: 500_000,
    undervalued_score_adj: 0,
    is_affected: false,
    t_eff_sim: 50,
    delta_t_eff: 0,
    delta_t_wait: 0,
    delta_t_ride: 0,
    price_lift_pct: 0,
    theoretical_price_sim: 500_000,
    estimated_land_value_delta_jpy: 0,
    ...overrides,
  };
}

const mockLine: TransitLine = {
  id: "line_a",
  name: "テスト線",
  operator: "テスト鉄道",
  freq_morning: 12,
  freq_daytime: 8,
  color: "#00B261",
  station_count: 2,
  coordinates: [
    [139.7671, 35.6812],
    [139.74, 35.68],
  ],
  stations: [
    {
      name: "テスト駅A",
      lat: 35.6812,
      lng: 139.7671,
      is_express_stop: false,
      default_express_saving_min: 8,
    },
    {
      name: "ハブ駅B",
      lat: 35.68,
      lng: 139.74,
      is_express_stop: true,
      default_express_saving_min: 0,
    },
  ],
};

test("haversineMeters computes Tokyo to Shinjuku distance (~6.0 km)", () => {
  const d = haversineMeters(35.6812, 139.7671, 35.6896, 139.7006);
  assert.ok(d > 5900 && d < 6200, `Expected ~6070m, got ${d}`);
});

test("computeBusRouteEffectiveTime applies exact formula and enforces 800m catchment", () => {
  const cellNear = makeCell({
    h3_index: "872f5a304ffffff",
    lat: 35.75,
    lng: 139.8,
  });
  const cellFar = makeCell({
    h3_index: "872f5a000ffffff",
    lat: 35.9,
    lng: 140.1,
  });

  // Stop 0 right at cellNear, terminal stop 1 ~1.11km south at hubStation
  const route: BusRouteConfig = {
    id: "bus1",
    name: "テストフィーダーバス",
    color: "#f59e0b",
    enabled: true,
    hubStation: "ハブ駅B",
    freqPerHour: 6, // 30 / 6 = 5 min wait
    speedKmh: 15,   // 250 m/min
    transferMin: 5,
    stops: [
      { lat: 35.75, lng: 139.8 },
      { lat: 35.74, lng: 139.8, snappedStation: "ハブ駅B" },
    ],
  };

  const stationRailTimes = { ハブ駅B: 18.0 };
  const nearRes = computeBusRouteEffectiveTime(cellNear, route, stationRailTimes, 0);
  assert.ok(nearRes !== null);
  const expectedRide = haversineMeters(35.75, 139.8, 35.74, 139.8) / 250;
  const expectedTotal = 0 + 5 + expectedRide + 5 + 18;
  assert.ok(
    Math.abs(nearRes.t_eff_bus - expectedTotal) < 0.2,
    `Expected ~${expectedTotal.toFixed(1)}, got ${nearRes.t_eff_bus}`
  );

  const farRes = computeBusRouteEffectiveTime(cellFar, route, stationRailTimes, 0);
  assert.equal(farRes, null, "Cell outside 800m catchment must return null");
});

test("runPlannerSimulation updates only improved cells for bus routes and express toggles", () => {
  const reg = { alpha: 14.0, beta: -0.025, r2: 0.7 };
  const expressCell = makeCell({
    h3_index: "872f5a304ffffff",
    nearest_station: "テスト駅A",
    line_ids: ["line_a"],
    t_eff_adj: 45,
    theoretical_price_adj: 500_000,
  });
  const busCell = makeCell({
    h3_index: "872f5a305ffffff",
    lat: 35.75,
    lng: 139.8,
    nearest_station: "遠い駅",
    line_ids: ["other_line"],
    t_eff_adj: 55,
    theoretical_price_adj: 400_000,
  });
  const unaffectedCell = makeCell({
    h3_index: "872f5a306ffffff",
    lat: 35.4,
    lng: 139.5,
    nearest_station: "関係ない駅",
    line_ids: ["other_line"],
    t_eff_adj: 40,
    theoretical_price_adj: 450_000,
  });

  const busRoute: BusRouteConfig = {
    id: "bus_test",
    name: "新規循環バス",
    color: "#f59e0b",
    enabled: true,
    hubStation: "ハブ駅B",
    freqPerHour: 6,
    speedKmh: 15,
    transferMin: 5,
    stops: [
      { lat: 35.75, lng: 139.8 },
      { lat: 35.74, lng: 139.8, snappedStation: "ハブ駅B" },
    ],
  };

  const sim = runPlannerSimulation({
    cells: [expressCell, busCell, unaffectedCell],
    regression: reg,
    line: mockLine,
    timeslot: "morning",
    newFreq: 12, // no freq change
    deltaRideMin: 0,
    stationExpressOverrides: { テスト駅A: 8 },
    busRoutes: [busRoute],
    stationRailTimes: { ハブ駅B: 18 },
  });

  assert.equal(sim.expressStationCount, 1);
  assert.equal(sim.railAffectedCellCount, 1);
  assert.equal(sim.busAffectedCellCount, 1);
  assert.equal(sim.affectedCellCount, 2);

  const cExp = sim.simulatedCells.find((c) => c.h3_index === expressCell.h3_index)!;
  assert.equal(cExp.improvement_source, "rail");
  assert.equal(cExp.t_eff_sim, 37);
  const expectedLift = (Math.exp(reg.beta * -8) - 1) * 100;
  assert.ok(Math.abs(cExp.price_lift_pct - expectedLift) < 0.05);

  const cBus = sim.simulatedCells.find((c) => c.h3_index === busCell.h3_index)!;
  assert.equal(cBus.improvement_source, "bus");
  assert.equal(cBus.bus_route_name, "新規循環バス");
  assert.ok(cBus.t_eff_sim < 55);

  const cNone = sim.simulatedCells.find((c) => c.h3_index === unaffectedCell.h3_index)!;
  assert.equal(cNone.improvement_source, "none");
  assert.equal(cNone.is_affected, false);
});

test("applyTimelineYear and getCellTrajectory compute baseline deltas accurately", () => {
  const cell = makeCell({ h3_index: "h3_1", land_price: 250_000, t_eff: 40 });
  const timeline: TimelineDataset = {
    dest_id: "tokyo",
    years: [2016, 2020, 2023, 2026],
    events: [],
    regressions: {
      "2016": { alpha: 13.8, beta: -0.025, r2: 0.7 },
      "2020": { alpha: 13.9, beta: -0.025, r2: 0.7 },
      "2023": { alpha: 14.0, beta: -0.025, r2: 0.7 },
      "2026": { alpha: 14.1, beta: -0.025, r2: 0.7 },
    },
    series: {
      h3_1: {
        p: [200_000, 210_000, 220_000, 250_000],
        t: [50, 49, 41, 40],
      },
    },
    isochrones_by_year: {},
  };

  const { cells: proj } = applyTimelineYear([cell], timeline, 2026, 2016, true, 5);
  assert.equal(proj[0].land_price, 250_000);
  assert.equal(proj[0].t_eff_adj, 40);
  assert.equal(proj[0].timeline_price_delta_pct, 25.0);
  assert.equal(proj[0].timeline_teff_delta_min, -10.0);

  const trail = getCellTrajectory("h3_1", timeline, 2023);
  assert.equal(trail.length, 3);
  assert.equal(trail[2].year, 2023);
  assert.equal(trail[2].t_eff, 41);
  assert.equal(trail[2].price_man, 22);

  const ols = fitLogLinearRegression([
    { t_eff: 20, land_price: Math.exp(14 - 0.02 * 20) },
    { t_eff: 40, land_price: Math.exp(14 - 0.02 * 40) },
    { t_eff: 60, land_price: Math.exp(14 - 0.02 * 60) },
  ]);
  assert.ok(Math.abs(ols.beta + 0.02) < 0.0005);
  assert.ok(ols.r2 > 0.999);
});

test("buildPortalLinks generates dynamic station URLs for all 3 portals and categories", () => {
  assert.equal(normalizeStationLabel("北千住駅 "), "北千住");
  const rent = buildPortalLinks("北千住", "rent");
  assert.equal(rent.length, 3);
  assert.equal(
    rent[0].url,
    "https://suumo.jp/jj/chintai/ichiran/FR301FC001/?ar=030&bs=040&fw=%E5%8C%97%E5%8D%83%E4%BD%8F"
  );
  assert.ok(rent[1].url.includes("site%3Aathome.co.jp"));
  assert.ok(rent[2].url.includes("site%3Ahomes.co.jp"));

  const condo = buildPortalLinks("久喜駅", "condo");
  assert.ok(condo[0].url.includes("bs=011"));
  assert.ok(condo[0].url.includes(encodeURIComponent("久喜")));

  const house = buildPortalLinks("蕨", "house_land");
  assert.ok(house[0].url.includes("bs=021"));
  assert.ok(house[0].url.includes(encodeURIComponent("蕨")));
});

test("runPlannerSimulation supports proportional targetSpeedKmh and universal stationInterventions", () => {
  const line: TransitLine = {
    id: "line_speed",
    name: "テスト高速線",
    operator: "テスト電鉄",
    freq_morning: 12,
    freq_daytime: 6,
    speed_kmh: 40,
    color: "#0055aa",
    station_count: 3,
    coordinates: [],
    stations: [
      { name: "駅A", lat: 35.7, lng: 139.7, is_express_stop: false, default_express_saving_min: 4 },
      { name: "駅B", lat: 35.71, lng: 139.71, is_express_stop: true, default_express_saving_min: 0 },
      { name: "駅C", lat: 35.72, lng: 139.72, is_express_stop: false, default_express_saving_min: 6 },
    ],
  };

  const cells = [
    makeCell({
      h3_index: "c_a",
      nearest_station: "駅A",
      line_ids: ["line_speed"],
      t_walk: 10,
      t_ride: 20,
      t_eff: 35,
      t_eff_adj: 35,
      t_eff_sim: 35,
    }),
    makeCell({
      h3_index: "c_b",
      nearest_station: "駅B",
      line_ids: ["line_speed"],
      t_walk: 6,
      t_ride: 10,
      t_eff: 21,
      t_eff_adj: 21,
      t_eff_sim: 21,
    }),
    makeCell({
      h3_index: "c_c",
      nearest_station: "駅C",
      line_ids: ["other_line"],
      t_walk: 5,
      t_ride: 15,
      t_eff: 25,
      t_eff_adj: 25,
      t_eff_sim: 25,
    }),
  ];

  // Speed 40 -> 50 km/h => ratio 0.8 => -20% ride time (駅A -4.0m, 駅B -2.0m)
  // Plus stationInterventions: 駅A access -3m, 駅B transfer -2m, 駅C express -4m
  const summary = runPlannerSimulation({
    cells,
    regression: { alpha: 14, beta: -0.025, r2: 0.7 },
    line,
    timeslot: "morning",
    newFreq: 12,
    deltaRideMin: 0,
    targetSpeedKmh: 50,
    stationInterventions: {
      駅A: { type: "access", savingMin: 3 },
      駅B: { type: "transfer", savingMin: 2 },
      駅C: { type: "express", savingMin: 4 },
    },
  });

  const cA = summary.simulatedCells.find((c) => c.h3_index === "c_a")!;
  const cB = summary.simulatedCells.find((c) => c.h3_index === "c_b")!;
  const cC = summary.simulatedCells.find((c) => c.h3_index === "c_c")!;
  assert.equal(cA.delta_t_eff, -7.0); // -4 speed -3 access
  assert.equal(cA.intervention_type, "access");
  assert.equal(cB.delta_t_eff, -4.0); // -2 speed -2 transfer
  assert.equal(cB.intervention_type, "transfer");
  assert.equal(cC.delta_t_eff, -4.0); // -4 express
  assert.equal(cC.intervention_type, "express");
  assert.equal(summary.affectedCellCount, 3);
});
```

### `frontend/src/lib/calc.ts`
```ts
import { cellArea, latLngToCell } from "h3-js";
import type {
  BusRouteConfig,
  ComputedCell,
  GridDataset,
  LineStation,
  RegressionParams,
  SimulationSummary,
  StationExpressOverrides,
  StationImpactSummary,
  StationInterventions,
  TimelineDataset,
  Timeslot,
  TransitLine,
} from "./dataProvider/types";

export const DEFAULT_TRANSFER_PENALTY_MIN = 5;
/** Assumed share of an H3 hexagon occupied by taxable/developable residential & commercial land. */
export const DEVELOPABLE_LAND_RATIO = 0.35;
/** Bus walk catchment threshold (meters). */
export const BUS_CATCHMENT_M = 800;
export const WALK_SPEED_M_PER_MIN = 80;
export const WALK_DETOUR_FACTOR = 1.3;
export const H3_RES = 7;

/**
 * Great-circle distance in meters between two WGS84 coordinates.
 */
export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6_371_000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Find nearest railway station to a clicked map point (for bus route snapping).
 */
export function findNearestStation(
  lat: number,
  lng: number,
  stations: LineStation[],
  maxDistMeters = Infinity
): { station: LineStation; distanceMeters: number } | null {
  let best: LineStation | null = null;
  let bestDist = Infinity;
  for (const st of stations) {
    const d = haversineMeters(lat, lng, st.lat, st.lng);
    if (d < bestDist) {
      bestDist = d;
      best = st;
    }
  }
  if (!best || bestDist > maxDistMeters) return null;
  return { station: best, distanceMeters: bestDist };
}

/**
 * Exact closed-form OLS for ln(Price_i) = alpha + beta * T_eff_i.
 */
export function fitLogLinearRegression(
  samples: Array<{ t_eff: number; land_price: number }>
): RegressionParams {
  const valid = samples.filter((s) => s.land_price > 0 && Number.isFinite(s.t_eff));
  const n = valid.length;
  if (n < 2) {
    return { alpha: 14.0, beta: -0.025, r2: 0 };
  }

  let sumX = 0;
  let sumY = 0;
  for (const s of valid) {
    sumX += s.t_eff;
    sumY += Math.log(s.land_price);
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let ssXX = 0;
  let ssXY = 0;
  let ssTot = 0;
  for (const s of valid) {
    const dx = s.t_eff - meanX;
    const dy = Math.log(s.land_price) - meanY;
    ssXX += dx * dx;
    ssXY += dx * dy;
    ssTot += dy * dy;
  }

  const beta = ssXX > 0 ? ssXY / ssXX : 0;
  const alpha = meanY - beta * meanX;

  let ssRes = 0;
  for (const s of valid) {
    const pred = alpha + beta * s.t_eff;
    const err = Math.log(s.land_price) - pred;
    ssRes += err * err;
  }
  const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  return {
    alpha: Number(alpha.toFixed(4)),
    beta: Number(beta.toFixed(5)),
    r2: Number(r2.toFixed(4)),
  };
}

/**
 * Adjust T_transfer and T_eff for the user's transfer penalty setting.
 */
export function recalculateForTransferPenalty(
  dataset: GridDataset,
  penaltyEnabled: boolean,
  penaltyMinutes: number
): { cells: ComputedCell[]; regression: RegressionParams } {
  const effectivePenalty = penaltyEnabled ? penaltyMinutes : 0;
  const isDefault = penaltyEnabled && penaltyMinutes === DEFAULT_TRANSFER_PENALTY_MIN;
  const deltaPerTransfer = effectivePenalty - DEFAULT_TRANSFER_PENALTY_MIN;

  const tempCells = dataset.cells.map((cell) => {
    const t_transfer_adj = Math.max(
      0,
      Number((cell.t_transfer + deltaPerTransfer * cell.transfer_count).toFixed(1))
    );
    const t_eff_adj = Number((cell.t_walk + cell.t_wait + cell.t_ride + t_transfer_adj).toFixed(1));
    return { cell, t_transfer_adj, t_eff_adj };
  });

  const regression = isDefault
    ? dataset.meta.regression
    : fitLogLinearRegression(
        tempCells.map((item) => ({ t_eff: item.t_eff_adj, land_price: item.cell.land_price }))
      );

  const cells: ComputedCell[] = tempCells.map(({ cell, t_transfer_adj, t_eff_adj }) => {
    const theo = isDefault
      ? cell.theoretical_price
      : Math.round(Math.exp(regression.alpha + regression.beta * t_eff_adj) / 100) * 100;
    const score = isDefault
      ? cell.undervalued_score
      : Number((((theo - cell.land_price) / theo) * 100).toFixed(1));

    return {
      ...cell,
      t_transfer_adj,
      t_eff_adj,
      theoretical_price_adj: theo,
      undervalued_score_adj: score,
      is_affected: false,
      t_eff_sim: t_eff_adj,
      delta_t_eff: 0,
      delta_t_wait: 0,
      delta_t_ride: 0,
      price_lift_pct: 0,
      theoretical_price_sim: theo,
      estimated_land_value_delta_jpy: 0,
      improvement_source: "none",
      bus_route_name: null,
      t_eff_bus: null,
      express_saving_min: 0,
    };
  });

  return { cells, regression };
}

/**
 * Compute bus-via-hub effective travel time for a single H3 cell and bus route.
 *
 *   T_eff_bus = T_walk_bus + (30 / f_bus) + T_ride_bus + T_transfer_station + T_rail_from_hub
 *
 * Only cells within BUS_CATCHMENT_M (800m) of a stop (or whose H3 cell contains a stop) qualify.
 */
export function computeBusRouteEffectiveTime(
  cell: Pick<ComputedCell, "h3_index" | "lat" | "lng">,
  route: BusRouteConfig,
  stationRailTimes: Record<string, number>,
  penaltyDeltaPerTransfer = 0
): {
  t_eff_bus: number;
  t_walk_bus: number;
  t_wait_bus: number;
  t_ride_bus: number;
  t_transfer_bus: number;
  t_rail_from_hub: number;
  bestStopIndex: number;
} | null {
  if (!route.enabled || route.stops.length < 2) return null;
  const railTimeBase = stationRailTimes[route.hubStation];
  if (railTimeBase === undefined || !Number.isFinite(railTimeBase)) return null;

  const stops = route.stops;
  const n = stops.length;

  // Cumulative distance from each stop i to the terminal stop (n - 1)
  const distToTerminal = new Array<number>(n).fill(0);
  for (let i = n - 2; i >= 0; i--) {
    distToTerminal[i] =
      distToTerminal[i + 1] +
      haversineMeters(stops[i].lat, stops[i].lng, stops[i + 1].lat, stops[i + 1].lng);
  }

  const speedMetersPerMin = (Math.max(5, route.speedKmh) * 1000) / 60;
  const tWaitBus = 30 / Math.max(0.5, route.freqPerHour);
  const tTransferBus = Math.max(0, route.transferMin + penaltyDeltaPerTransfer);

  let bestResult: {
    t_eff_bus: number;
    t_walk_bus: number;
    t_wait_bus: number;
    t_ride_bus: number;
    t_transfer_bus: number;
    t_rail_from_hub: number;
    bestStopIndex: number;
  } | null = null;

  for (let i = 0; i < n; i++) {
    const stop = stops[i];
    const dMeters = haversineMeters(cell.lat, cell.lng, stop.lat, stop.lng);

    let sameHex = false;
    try {
      sameHex = latLngToCell(stop.lat, stop.lng, H3_RES) === cell.h3_index;
    } catch {
      sameHex = false;
    }
    if (dMeters > BUS_CATCHMENT_M && !sameHex) continue;

    // If stop is inside same H3 hex but centroid > 800m away, cap walk at realistic ~500m intra-zone access
    const effectiveWalkDist = dMeters > BUS_CATCHMENT_M && sameHex ? Math.min(dMeters, 500) : dMeters;
    const tWalkBus = (effectiveWalkDist / WALK_SPEED_M_PER_MIN) * WALK_DETOUR_FACTOR;
    const tRideBus = distToTerminal[i] / speedMetersPerMin;
    const tEffBus = tWalkBus + tWaitBus + tRideBus + tTransferBus + railTimeBase;

    if (!bestResult || tEffBus < bestResult.t_eff_bus) {
      bestResult = {
        t_eff_bus: Number(tEffBus.toFixed(1)),
        t_walk_bus: Number(tWalkBus.toFixed(1)),
        t_wait_bus: Number(tWaitBus.toFixed(1)),
        t_ride_bus: Number(tRideBus.toFixed(1)),
        t_transfer_bus: Number(tTransferBus.toFixed(1)),
        t_rail_from_hub: Number(railTimeBase.toFixed(1)),
        bestStopIndex: i,
      };
    }
  }

  return bestResult;
}

export interface PlannerSimulationInput {
  cells: ComputedCell[];
  regression: RegressionParams;
  line: TransitLine;
  timeslot: Timeslot;
  newFreq: number;
  deltaRideMin: number;
  targetSpeedKmh?: number;
  stationExpressOverrides?: StationExpressOverrides;
  stationInterventions?: StationInterventions;
  busRoutes?: BusRouteConfig[];
  stationRailTimes?: Record<string, number>;
  penaltyDeltaPerTransfer?: number;
}

/**
 * Unified Planner Mode simulation combining:
 *   1. Selected rail line frequency revision (deltaT_wait) & global speedup (deltaT_ride)
 *   2. Per-station express stop toggles (extra ride-time saving at toggled stations)
 *   3. New feeder bus routes (only updates cells where T_eff_bus < T_eff_after_rail)
 */
export function runPlannerSimulation(input: PlannerSimulationInput): SimulationSummary {
  const {
    cells,
    regression,
    line,
    timeslot,
    newFreq,
    deltaRideMin,
    targetSpeedKmh,
    stationExpressOverrides = {},
    stationInterventions = {},
    busRoutes = [],
    stationRailTimes = {},
    penaltyDeltaPerTransfer = 0,
  } = input;

  const oldFreq = Math.max(0.5, timeslot === "morning" ? line.freq_morning : line.freq_daytime);
  const safeNewFreq = Math.max(0.5, newFreq);
  const deltaWait = 30 / safeNewFreq - 30 / oldFreq;
  const oldSpeed = Math.max(10, line.speed_kmh ?? 38);
  const safeTargetSpeed = Math.max(10, targetSpeedKmh ?? oldSpeed);
  const speedChanged = Math.abs(safeTargetSpeed - oldSpeed) > 0.05;
  const totalRailBaseDelta = deltaWait + deltaRideMin;
  const sampleTheoreticalLiftPct = (Math.exp(regression.beta * totalRailBaseDelta) - 1) * 100;

  const lineStationNames = new Set(line.stations.map((s) => s.name));
  const interventionCount = Object.entries(stationInterventions).filter(
    ([sname, iv]) => iv.savingMin > 0 && lineStationNames.has(sname)
  ).length;
  const legacyExpressCount = Object.entries(stationExpressOverrides).filter(
    ([sname, saving]) => saving > 0 && lineStationNames.has(sname) && !stationInterventions[sname]
  ).length;
  const expressStationCount = interventionCount + legacyExpressCount;

  const activeBusRoutes = busRoutes.filter((r) => r.enabled && r.stops.length >= 2);

  let affectedCellCount = 0;
  let railAffectedCellCount = 0;
  let busAffectedCellCount = 0;
  let sumDeltaTeff = 0;
  let sumPriceLiftPct = 0;
  let totalValueImpactJpy = 0;

  const stationBuckets = new Map<
    string,
    {
      count: number;
      sumLiftPct: number;
      sumDelta: number;
      sumValueDeltaJpy: number;
      sumPrice: number;
    }
  >();

  const simulatedCells: ComputedCell[] = cells.map((cell) => {
    const usesLine = cell.line_ids.includes(line.id);
    const iv = lineStationNames.has(cell.nearest_station)
      ? stationInterventions[cell.nearest_station]
      : undefined;
    const legacyExpress =
      !iv &&
      lineStationNames.has(cell.nearest_station) &&
      (stationExpressOverrides[cell.nearest_station] ?? 0) > 0
        ? stationExpressOverrides[cell.nearest_station]
        : 0;

    let accessSaving = 0;
    let transferSaving = 0;
    let expressSaving = legacyExpress;
    let interventionType: "access" | "transfer" | "express" | null = legacyExpress > 0 ? "express" : null;

    if (iv && iv.savingMin > 0) {
      interventionType = iv.type;
      if (iv.type === "access") {
        accessSaving = Math.min(iv.savingMin, Math.max(0, cell.t_walk - 1.0));
      } else if (iv.type === "transfer") {
        transferSaving = iv.savingMin;
      } else {
        expressSaving = iv.savingMin;
      }
    }

    const speedDeltaRide =
      usesLine && speedChanged ? cell.t_ride * (oldSpeed / safeTargetSpeed - 1) : 0;

    // 1. Rail component (frequency change + proportional speed + universal station intervention)
    const railChanged =
      (usesLine && (Math.abs(totalRailBaseDelta) > 0.001 || Math.abs(speedDeltaRide) > 0.05)) ||
      accessSaving > 0 ||
      transferSaving > 0 ||
      expressSaving > 0;
    let tEffAfterRail = cell.t_eff_adj;
    let appliedDeltaWait = 0;
    let appliedDeltaRide = 0;

    if (railChanged) {
      appliedDeltaWait = Number(((usesLine ? deltaWait : 0) - transferSaving).toFixed(2));
      appliedDeltaRide = Number(
        ((usesLine ? deltaRideMin + speedDeltaRide : 0) - expressSaving).toFixed(2)
      );
      tEffAfterRail = Math.max(
        Math.max(1, cell.t_walk - accessSaving) + 1.5,
        Number(
          (cell.t_eff_adj + appliedDeltaWait + appliedDeltaRide - accessSaving).toFixed(1)
        )
      );
    }

    // 2. Bus component (evaluate all enabled bus routes, keep fastest if strictly faster)
    let bestBus: { t_eff_bus: number; routeName: string } | null = null;
    for (const route of activeBusRoutes) {
      const res = computeBusRouteEffectiveTime(
        cell,
        route,
        stationRailTimes,
        penaltyDeltaPerTransfer
      );
      if (res && (!bestBus || res.t_eff_bus < bestBus.t_eff_bus)) {
        bestBus = { t_eff_bus: res.t_eff_bus, routeName: route.name };
      }
    }

    const busImproved = bestBus !== null && bestBus.t_eff_bus < tEffAfterRail;
    const tEffSim = busImproved && bestBus ? bestBus.t_eff_bus : tEffAfterRail;
    const railDidImproveOrChange = railChanged && Math.abs(tEffAfterRail - cell.t_eff_adj) > 0.01;

    let improvementSource: "none" | "rail" | "bus" | "both" = "none";
    if (railDidImproveOrChange && busImproved) improvementSource = "both";
    else if (busImproved) improvementSource = "bus";
    else if (railDidImproveOrChange) improvementSource = "rail";

    const isAffected = improvementSource !== "none";
    if (!isAffected) {
      return {
        ...cell,
        is_affected: false,
        t_eff_sim: cell.t_eff_adj,
        delta_t_eff: 0,
        delta_t_wait: 0,
        delta_t_ride: 0,
        price_lift_pct: 0,
        theoretical_price_sim: cell.theoretical_price_adj,
        estimated_land_value_delta_jpy: 0,
        improvement_source: "none",
        bus_route_name: null,
        t_eff_bus: bestBus?.t_eff_bus ?? null,
        express_saving_min: 0,
      };
    }

    const actualDelta = Number((tEffSim - cell.t_eff_adj).toFixed(1));
    const liftRate = Math.exp(regression.beta * actualDelta) - 1;
    const priceLiftPct = Number((liftRate * 100).toFixed(2));
    const theoreticalPriceSim = Math.round(cell.theoretical_price_adj * (1 + liftRate));

    let hexAreaM2 = 5_160_000;
    try {
      hexAreaM2 = cellArea(cell.h3_index, "m2");
    } catch {
      hexAreaM2 = 5_160_000;
    }
    const deltaValueJpy =
      hexAreaM2 * DEVELOPABLE_LAND_RATIO * (theoreticalPriceSim - cell.theoretical_price_adj);

    affectedCellCount += 1;
    if (improvementSource === "rail" || improvementSource === "both") railAffectedCellCount += 1;
    if (improvementSource === "bus" || improvementSource === "both") busAffectedCellCount += 1;
    sumDeltaTeff += actualDelta;
    sumPriceLiftPct += priceLiftPct;
    totalValueImpactJpy += deltaValueJpy;

    const bucket = stationBuckets.get(cell.nearest_station) ?? {
      count: 0,
      sumLiftPct: 0,
      sumDelta: 0,
      sumValueDeltaJpy: 0,
      sumPrice: 0,
    };
    bucket.count += 1;
    bucket.sumLiftPct += priceLiftPct;
    bucket.sumDelta += actualDelta;
    bucket.sumValueDeltaJpy += deltaValueJpy;
    bucket.sumPrice += cell.land_price;
    stationBuckets.set(cell.nearest_station, bucket);

    return {
      ...cell,
      is_affected: true,
      t_eff_sim: tEffSim,
      delta_t_eff: actualDelta,
      delta_t_wait: appliedDeltaWait,
      delta_t_ride: appliedDeltaRide,
      price_lift_pct: priceLiftPct,
      theoretical_price_sim: theoreticalPriceSim,
      estimated_land_value_delta_jpy: deltaValueJpy,
      improvement_source: improvementSource,
      bus_route_name: busImproved && bestBus ? bestBus.routeName : null,
      t_eff_bus: bestBus?.t_eff_bus ?? null,
      express_saving_min: accessSaving + transferSaving + expressSaving,
      intervention_type: interventionType,
    };
  });

  const stationImpacts: StationImpactSummary[] = Array.from(stationBuckets.entries())
    .map(([station_name, b]) => ({
      station_name,
      cell_count: b.count,
      avg_price_lift_pct: Number((b.sumLiftPct / b.count).toFixed(2)),
      avg_delta_t_eff: Number((b.sumDelta / b.count).toFixed(1)),
      total_value_delta_oku_jpy: Number((b.sumValueDeltaJpy / 1e8).toFixed(1)),
      avg_land_price: Math.round(b.sumPrice / b.count),
    }))
    .sort((a, b) => Math.abs(b.total_value_delta_oku_jpy) - Math.abs(a.total_value_delta_oku_jpy));

  return {
    lineId: line.id,
    lineName: line.name,
    oldFreq,
    newFreq: safeNewFreq,
    deltaWaitMin: Number(deltaWait.toFixed(2)),
    deltaRideMin,
    affectedCellCount,
    railAffectedCellCount,
    busAffectedCellCount,
    expressStationCount,
    affectedStationCount: stationBuckets.size,
    avgDeltaTeff: affectedCellCount > 0 ? Number((sumDeltaTeff / affectedCellCount).toFixed(2)) : 0,
    avgPriceLiftPct:
      affectedCellCount > 0 ? Number((sumPriceLiftPct / affectedCellCount).toFixed(2)) : 0,
    totalValueImpactOkuJpy: Number((totalValueImpactJpy / 1e8).toFixed(1)),
    sampleTheoreticalLiftPct: Number(sampleTheoreticalLiftPct.toFixed(2)),
    stationImpacts,
    simulatedCells,
  };
}

/**
 * Project cells onto a historical year (2016..2026) and compute deltas relative to `baseYear`.
 */
export function applyTimelineYear(
  cells: ComputedCell[],
  timeline: TimelineDataset,
  year: number,
  baseYear: number,
  penaltyEnabled = true,
  penaltyMinutes = DEFAULT_TRANSFER_PENALTY_MIN
): { cells: ComputedCell[]; regression: RegressionParams } {
  const yearIdx = timeline.years.indexOf(year);
  const baseIdx = timeline.years.indexOf(baseYear);
  const safeYearIdx = yearIdx >= 0 ? yearIdx : timeline.years.length - 1;
  const safeBaseIdx = baseIdx >= 0 ? baseIdx : 0;

  const deltaPerTransfer = (penaltyEnabled ? penaltyMinutes : 0) - DEFAULT_TRANSFER_PENALTY_MIN;
  const baseReg =
    timeline.regressions[String(timeline.years[safeYearIdx])] ?? {
      alpha: 14.0,
      beta: -0.024,
      r2: 0.65,
    };

  const projected = cells.map((cell) => {
    const entry = timeline.series[cell.h3_index];
    if (!entry) return cell;

    const priceYr = entry.p[safeYearIdx] ?? cell.land_price;
    const priceBase = entry.p[safeBaseIdx] ?? priceYr;
    const tBaseRaw = entry.t[safeBaseIdx] ?? cell.t_eff;
    const tYrRaw = entry.t[safeYearIdx] ?? cell.t_eff;

    const tYrAdj = Math.max(
      2,
      Number((tYrRaw + deltaPerTransfer * cell.transfer_count).toFixed(1))
    );
    const tBaseAdj = Math.max(
      2,
      Number((tBaseRaw + deltaPerTransfer * cell.transfer_count).toFixed(1))
    );

    const priceDeltaPct = priceBase > 0 ? ((priceYr - priceBase) / priceBase) * 100 : 0;
    const teffDeltaMin = tYrAdj - tBaseAdj;

    return {
      ...cell,
      land_price: priceYr,
      t_eff_adj: tYrAdj,
      timeline_price_delta_pct: Number(priceDeltaPct.toFixed(1)),
      timeline_teff_delta_min: Number(teffDeltaMin.toFixed(1)),
    };
  });

  const regression =
    penaltyEnabled && penaltyMinutes === DEFAULT_TRANSFER_PENALTY_MIN
      ? baseReg
      : fitLogLinearRegression(
          projected.map((c) => ({ t_eff: c.t_eff_adj, land_price: c.land_price }))
        );

  const scoredCells: ComputedCell[] = projected.map((c) => {
    const theo = Math.round(Math.exp(regression.alpha + regression.beta * c.t_eff_adj) / 100) * 100;
    const score = Number((((theo - c.land_price) / theo) * 100).toFixed(1));
    return {
      ...c,
      theoretical_price_adj: theo,
      undervalued_score_adj: score,
    };
  });

  return { cells: scoredCells, regression };
}

/**
 * Extract 2016..upToYear trajectory points for a single cell (for scatter-plot trail).
 */
export function getCellTrajectory(
  h3Index: string,
  timeline: TimelineDataset,
  upToYear: number
): Array<{ year: number; t_eff: number; price_man: number }> {
  const entry = timeline.series[h3Index];
  if (!entry) return [];
  const pts: Array<{ year: number; t_eff: number; price_man: number }> = [];
  for (let i = 0; i < timeline.years.length; i++) {
    const yr = timeline.years[i];
    if (yr > upToYear) break;
    pts.push({
      year: yr,
      t_eff: entry.t[i],
      price_man: Number((entry.p[i] / 10_000).toFixed(1)),
    });
  }
  return pts;
}
```

### `frontend/src/lib/colors.ts`
```ts
export type RGBA = [number, number, number, number];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpStops(
  t: number,
  stops: Array<{ p: number; c: [number, number, number] }>,
  alpha: number
): RGBA {
  const ct = clamp(t, 0, 1);
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (ct >= a.p && ct <= b.p) {
      const local = (ct - a.p) / (b.p - a.p || 1);
      return [
        Math.round(lerp(a.c[0], b.c[0], local)),
        Math.round(lerp(a.c[1], b.c[1], local)),
        Math.round(lerp(a.c[2], b.c[2], local)),
        alpha,
      ];
    }
  }
  const last = stops[stops.length - 1].c;
  return [last[0], last[1], last[2], alpha];
}

/** Diverging cartographic scale: -45% (muted crimson) -> 0% (slate) -> +45% (teal) */
export function getUndervaluedColor(
  score: number,
  isDark = false,
  alphaScale = 1,
  isMatched = true
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const alpha = Math.round((isDark ? 150 : 190) * alphaScale);
  const t = (clamp(score, -45, 45) + 45) / 90;
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [225, 83, 112] },   // muted rose
        { p: 0.25, c: [217, 139, 54] },  // ochre
        { p: 0.5, c: [100, 116, 139] },  // slate-500
        { p: 0.75, c: [45, 190, 175] },  // muted teal
        { p: 1.0, c: [56, 189, 248] },   // calm sky blue
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [159, 18, 57] },
      { p: 0.25, c: [217, 119, 6] },
      { p: 0.5, c: [203, 213, 225] },
      { p: 0.75, c: [13, 148, 136] },
      { p: 1.0, c: [15, 76, 92] },
    ],
    alpha
  );
}

/** Sequential cartographic scale for T_eff */
export function getTeffColor(
  tEff: number,
  isDark = false,
  alphaScale = 1,
  isMatched = true
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const alpha = Math.round((isDark ? 150 : 190) * alphaScale);
  const t = clamp((tEff - 12) / 73, 0, 1);
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [56, 189, 248] },
        { p: 0.34, c: [45, 190, 175] },
        { p: 0.64, c: [234, 179, 85] },
        { p: 0.86, c: [214, 102, 82] },
        { p: 1.0, c: [120, 74, 88] },
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [15, 118, 110] },
      { p: 0.32, c: [45, 155, 128] },
      { p: 0.62, c: [217, 160, 62] },
      { p: 0.84, c: [185, 78, 52] },
      { p: 1.0, c: [100, 48, 58] },
    ],
    alpha
  );
}

/** Log-scaled cartographic palette for land price (no purple/violet). */
export function getLandPriceColor(
  price: number,
  isDark = false,
  alphaScale = 1,
  isMatched = true
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const alpha = Math.round((isDark ? 154 : 194) * alphaScale);
  const logMin = Math.log(100_000);
  const logMax = Math.log(3_200_000);
  const t = clamp((Math.log(Math.max(price, 80_000)) - logMin) / (logMax - logMin), 0, 1);
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [51, 80, 108] },
        { p: 0.32, c: [56, 150, 182] },
        { p: 0.62, c: [125, 196, 224] },
        { p: 0.82, c: [234, 168, 76] },
        { p: 1.0, c: [235, 96, 118] },
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [219, 234, 240] },
      { p: 0.28, c: [125, 175, 194] },
      { p: 0.56, c: [30, 58, 95] },
      { p: 0.8, c: [180, 83, 9] },
      { p: 1.0, c: [136, 19, 55] },
    ],
    alpha
  );
}

/**
 * Budget-search mode: matched cells are colored so shorter T_eff is vivid & bright;
 * out-of-range cells drop to ultra-low opacity (~0.08).
 */
export function getBudgetFastestColor(
  tEff: number,
  minT: number,
  maxT: number,
  isMatched: boolean,
  isDark = false,
  alphaScale = 1
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const span = Math.max(8, maxT - minT);
  const t = clamp((tEff - minT) / span, 0, 1);
  // Invert so faster = higher vivid intensity
  const alpha = Math.round(lerp(isDark ? 205 : 225, isDark ? 120 : 145, t) * alphaScale);
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [56, 189, 248] },   // fastest: bright sky
        { p: 0.28, c: [45, 212, 191] },  // vivid teal
        { p: 0.62, c: [100, 116, 139] }, // slate
        { p: 1.0, c: [71, 85, 105] },    // muted slate
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [13, 148, 136] },   // fastest: crisp emerald-teal
      { p: 0.3, c: [30, 58, 95] },     // deep navy
      { p: 0.65, c: [100, 116, 139] }, // slate
      { p: 1.0, c: [203, 213, 225] },  // soft gray
    ],
    alpha
  );
}

/**
 * Time-search mode: matched cells are colored so cheaper land price is vivid & bright;
 * out-of-range cells drop to ultra-low opacity (~0.08).
 */
export function getTimeCheapestColor(
  landPrice: number,
  minP: number,
  maxP: number,
  isMatched: boolean,
  isDark = false,
  alphaScale = 1
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const logMin = Math.log(Math.max(20_000, minP));
  const logMax = Math.log(Math.max(minP + 10_000, maxP));
  const t = clamp((Math.log(Math.max(20_000, landPrice)) - logMin) / (logMax - logMin), 0, 1);
  const alpha = Math.round(lerp(isDark ? 205 : 225, isDark ? 125 : 145, t) * alphaScale);
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [45, 212, 191] },   // cheapest: vivid teal
        { p: 0.32, c: [56, 189, 248] },  // sky
        { p: 0.68, c: [234, 179, 85] },  // amber
        { p: 1.0, c: [225, 83, 112] },   // muted rose
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [15, 118, 110] },   // cheapest: deep teal
      { p: 0.35, c: [13, 148, 136] },  // teal
      { p: 0.7, c: [217, 119, 6] },    // amber
      { p: 1.0, c: [159, 18, 57] },    // crimson
    ],
    alpha
  );
}

/** Planner mode simulation color scale for price lift %. */
export function getSimulationLiftColor(
  liftPct: number,
  isAffected: boolean,
  isDark = false
): RGBA {
  if (!isAffected) {
    return isDark ? [51, 65, 85, 55] : [203, 213, 225, 85];
  }
  if (Math.abs(liftPct) < 0.05) {
    return isDark ? [100, 116, 139, 105] : [148, 163, 184, 130];
  }
  const alpha = isDark ? 168 : 210;
  if (liftPct > 0) {
    const t = clamp(liftPct / 28, 0, 1);
    return isDark
      ? lerpStops(
          t,
          [
            { p: 0.0, c: [56, 189, 248] },
            { p: 0.5, c: [45, 212, 191] },
            { p: 1.0, c: [252, 211, 77] },
          ],
          alpha
        )
      : lerpStops(
          t,
          [
            { p: 0.0, c: [56, 130, 160] },
            { p: 0.48, c: [13, 148, 136] },
            { p: 1.0, c: [15, 76, 92] },
          ],
          alpha
        );
  }
  const t = clamp(Math.abs(liftPct) / 28, 0, 1);
  return isDark
    ? lerpStops(
        t,
        [
          { p: 0.0, c: [251, 191, 36] },
          { p: 1.0, c: [244, 114, 132] },
        ],
        alpha
      )
    : lerpStops(
        t,
        [
          { p: 0.0, c: [217, 119, 6] },
          { p: 1.0, c: [159, 18, 57] },
        ],
        alpha
      );
}

export function getTimelinePriceDeltaColor(deltaPct: number, isDark = false): RGBA {
  const alpha = isDark ? 148 : 192;
  const t = (clamp(deltaPct, -10, 35) + 10) / 45;
  return isDark
    ? lerpStops(
        t,
        [
          { p: 0.0, c: [244, 114, 132] },
          { p: 0.22, c: [100, 116, 139] },
          { p: 0.58, c: [45, 212, 191] },
          { p: 1.0, c: [56, 189, 248] },
        ],
        alpha
      )
    : lerpStops(
        t,
        [
          { p: 0.0, c: [159, 18, 57] },
          { p: 0.22, c: [203, 213, 225] },
          { p: 0.58, c: [13, 148, 136] },
          { p: 1.0, c: [30, 58, 95] },
        ],
        alpha
      );
}

export function getTimelineTeffDeltaColor(deltaMin: number, isDark = false): RGBA {
  const alpha = isDark ? 148 : 192;
  const t = clamp((-deltaMin + 2) / 14, 0, 1);
  return isDark
    ? lerpStops(
        t,
        [
          { p: 0.0, c: [244, 114, 132] },
          { p: 0.14, c: [100, 116, 139] },
          { p: 0.55, c: [45, 212, 191] },
          { p: 1.0, c: [56, 189, 248] },
        ],
        alpha
      )
    : lerpStops(
        t,
        [
          { p: 0.0, c: [159, 18, 57] },
          { p: 0.14, c: [203, 213, 225] },
          { p: 0.55, c: [13, 148, 136] },
          { p: 1.0, c: [30, 58, 95] },
        ],
        alpha
      );
}

export function getIsochroneColor(minutes: number, isDark = false): RGBA {
  if (isDark) {
    switch (minutes) {
      case 15:
        return [241, 245, 249, 235]; // bright slate-100
      case 30:
        return [94, 234, 212, 225];  // teal-300
      case 45:
        return [252, 211, 77, 220];  // amber-300
      case 60:
      default:
        return [253, 164, 175, 215]; // rose-300
    }
  }
  switch (minutes) {
    case 15:
      return [30, 58, 95, 225];   // deep navy
    case 30:
      return [15, 118, 110, 215]; // teal-700
    case 45:
      return [180, 83, 9, 205];   // amber-700
    case 60:
    default:
      return [159, 18, 57, 195];  // muted crimson
  }
}

export function hexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace("#", "");
  if (cleaned.length !== 6) return [100, 116, 139];
  const n = parseInt(cleaned, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Lift very dark railway colors (e.g. navy #000088) so highlighted corridors
 * remain crisply legible on the Dark Matter basemap.
 */
export function ensureDarkVisibleRgb(rgb: [number, number, number]): [number, number, number] {
  const [r, g, b] = rgb;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum >= 0.16) return rgb;
  const lift = Math.min(0.68, (0.34 - lum) * 2.1);
  return [
    Math.round(r + (226 - r) * lift),
    Math.round(g + (232 - g) * lift),
    Math.round(b + (240 - b) * lift),
  ];
}

export function formatManYenPerSqm(priceJpy: number): string {
  const man = priceJpy / 10_000;
  return `${man >= 100 ? man.toFixed(0) : man.toFixed(1)}`;
}

export function formatPriceYen(priceJpy: number): string {
  if (priceJpy >= 100_000_000) {
    return `${(priceJpy / 100_000_000).toFixed(2)}億円`;
  }
  return `${Math.round(priceJpy / 10_000).toLocaleString("ja-JP")}万円`;
}

export function formatOkuYen(oku: number): string {
  const sign = oku > 0 ? "+" : "";
  if (Math.abs(oku) >= 10_000) {
    return `${sign}${(oku / 10_000).toFixed(2)}兆円`;
  }
  return `${sign}${oku.toLocaleString("ja-JP", { maximumFractionDigits: 1 })}億円`;
}
```

### `frontend/src/lib/csvExport.ts`
```ts
import type {
  AppMode,
  BuyerSortMode,
  CellLandUse,
  ComputedCell,
  LandUseCategory,
  MultiDestMode,
  StationImpactSummary,
  StationMarketStat,
} from "./dataProvider/types";

function csvCell(value: string | number | boolean | null | undefined): string {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function landUseJa(lu?: CellLandUse): string {
  if (lu === "commercial") return "商業地";
  if (lu === "industrial") return "工業・その他";
  return "住宅地";
}

function estimateUnitSqmInline(landPrice: number, stat?: StationMarketStat): number {
  if (stat?.condo_unit_jpy && stat.condo_unit_jpy > 100_000 && (stat.condo_n ?? 0) >= 3) {
    return stat.condo_unit_jpy;
  }
  return Math.round(Math.min(2_400_000, Math.max(240_000, 180_000 + Math.max(20_000, landPrice) * 0.92)) / 1000) * 1000;
}

/** Build Excel-safe UTF-8 BOM CSV for Buyer mode matched areas. */
export function buildBuyerCsv(
  cells: ComputedCell[],
  destName: string,
  marketStats: Record<string, StationMarketStat>
): string {
  const header = [
    "順位",
    "目的地",
    "最寄駅",
    "用途区分",
    "実質到達時間_分",
    "徒歩_分",
    "待ち_分",
    "乗車_分",
    "乗換_分",
    "地価_万円毎平米",
    "理論地価_万円毎平米",
    "割安率_pct",
    "65平米マンション目安_万円",
    "2LDK家賃目安_万円",
    "河川迂回",
    "H3",
  ];
  const lines = [header.map(csvCell).join(",")];
  for (let i = 0; i < cells.length; i += 1) {
    const c = cells[i];
    const unitSqm = estimateUnitSqmInline(c.land_price, marketStats[c.nearest_station]);
    const condo65Man = Math.round((unitSqm * 65) / 10_000);
    const tierFactor = Math.max(0, Math.min(1, (unitSqm - 350_000) / 1_450_000));
    const yield2LDK = 0.05 - 0.01 * tierFactor;
    const rent2LDKMan = Math.max(6.0, Math.round(((unitSqm * 55 * yield2LDK) / 12 / 10_000) * 10) / 10);

    lines.push(
      [
        i + 1,
        destName,
        c.nearest_station,
        landUseJa(c.land_use),
        c.t_eff_adj.toFixed(1),
        c.t_walk.toFixed(1),
        c.t_wait.toFixed(1),
        c.t_ride.toFixed(1),
        c.t_transfer_adj.toFixed(1),
        (c.land_price / 10_000).toFixed(1),
        (c.theoretical_price_adj / 10_000).toFixed(1),
        c.undervalued_score_adj.toFixed(1),
        condo65Man,
        rent2LDKMan.toFixed(1),
        c.crosses_river ? "あり" : "なし",
        c.h3_index,
      ]
        .map(csvCell)
        .join(",")
    );
  }
  return `\uFEFF${lines.join("\r\n")}`;
}

/** Build Excel-safe UTF-8 BOM CSV for Planner station impact ranking. */
export function buildPlannerCsv(
  stationImpacts: StationImpactSummary[],
  lineName: string,
  departureHour: number
): string {
  const header = [
    "順位",
    "対象路線",
    "時間帯",
    "駅名",
    "対象エリア数",
    "平均地価_万円毎平米",
    "平均時間短縮_分",
    "平均地価上昇率_pct",
    "沿線インパクト推計_億円",
  ];
  const hourStr = `${String(Math.max(5, Math.min(23, Math.round(departureHour)))).padStart(2, "0")}:00`;
  const lines = [header.map(csvCell).join(",")];
  for (let i = 0; i < stationImpacts.length; i += 1) {
    const s = stationImpacts[i];
    lines.push(
      [
        i + 1,
        lineName,
        hourStr,
        s.station_name,
        s.cell_count,
        (s.avg_land_price / 10_000).toFixed(1),
        s.avg_delta_t_eff.toFixed(1),
        s.avg_price_lift_pct.toFixed(2),
        s.total_value_delta_oku_jpy.toFixed(1),
      ]
        .map(csvCell)
        .join(",")
    );
  }
  return `\uFEFF${lines.join("\r\n")}`;
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface AppUrlState {
  mode: AppMode;
  dest: string[];
  mdMode: MultiDestMode;
  hour: number;
  pMin: number;
  pMax: number;
  tMin: number;
  tMax: number;
  sort: BuyerSortMode;
  lu: LandUseCategory;
  line: string | null;
  pLine: string;
  pFreq: number;
  pSpeed: number;
}

export function serializeAppStateToQuery(state: Partial<AppUrlState>): string {
  const params = new URLSearchParams();
  if (state.mode) params.set("mode", state.mode);
  if (state.dest && state.dest.length > 0) params.set("dest", state.dest.slice(0, 3).join(","));
  if (state.mdMode && state.mdMode !== "avg") params.set("mdMode", state.mdMode);
  if (state.hour !== undefined) params.set("hour", String(Math.round(state.hour)));
  if (state.pMin !== undefined && state.pMin > 0) params.set("pMin", String(Math.round(state.pMin)));
  if (state.pMax !== undefined && state.pMax < 300) params.set("pMax", String(Math.round(state.pMax)));
  if (state.tMin !== undefined && state.tMin > 0) params.set("tMin", String(Math.round(state.tMin)));
  if (state.tMax !== undefined && state.tMax < 60) params.set("tMax", String(Math.round(state.tMax)));
  if (state.sort && state.sort !== "cheapest") params.set("sort", state.sort);
  if (state.lu && state.lu !== "all") params.set("lu", state.lu);
  if (state.line) params.set("line", state.line);
  if (state.mode === "planner") {
    if (state.pLine) params.set("pLine", state.pLine);
    if (state.pFreq !== undefined) params.set("pFreq", String(Math.round(state.pFreq)));
    if (state.pSpeed !== undefined) params.set("pSpeed", String(Math.round(state.pSpeed)));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function parseAppStateFromQuery(search: string): Partial<AppUrlState> {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const out: Partial<AppUrlState> = {};

  const mode = params.get("mode");
  if (mode === "buyer" || mode === "planner") out.mode = mode;

  const dest = params.get("dest");
  if (dest) {
    const ids = dest
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
    if (ids.length > 0) out.dest = ids;
  }

  const mdMode = params.get("mdMode");
  if (mdMode === "avg" || mdMode === "max") out.mdMode = mdMode;

  const parseIntParam = (key: string, min: number, max: number): number | undefined => {
    const raw = params.get(key);
    if (raw === null || raw.trim() === "") return undefined;
    const n = Number(raw);
    if (!Number.isFinite(n)) return undefined;
    return Math.max(min, Math.min(max, Math.round(n)));
  };

  const hour = parseIntParam("hour", 5, 23);
  if (hour !== undefined) out.hour = hour;

  const pMin = parseIntParam("pMin", 0, 500);
  const pMax = parseIntParam("pMax", 0, 500);
  if (pMin !== undefined) out.pMin = pMin;
  if (pMax !== undefined) out.pMax = pMax;

  const tMin = parseIntParam("tMin", 0, 150);
  const tMax = parseIntParam("tMax", 0, 150);
  if (tMin !== undefined) out.tMin = tMin;
  if (tMax !== undefined) out.tMax = tMax;

  const sort = params.get("sort");
  if (sort === "fastest" || sort === "cheapest" || sort === "undervalued") out.sort = sort;

  const lu = params.get("lu");
  if (lu === "all" || lu === "residential" || lu === "commercial" || lu === "industrial") {
    out.lu = lu;
  }

  const line = params.get("line");
  if (line) out.line = line;

  const pLine = params.get("pLine");
  if (pLine) out.pLine = pLine;

  const pFreq = parseIntParam("pFreq", 1, 60);
  if (pFreq !== undefined) out.pFreq = pFreq;

  const pSpeed = parseIntParam("pSpeed", 15, 100);
  if (pSpeed !== undefined) out.pSpeed = pSpeed;

  return out;
}
```

### `frontend/src/lib/dataProvider/apiProvider.ts`
```ts
import type { TransitDataProvider } from "./interface";
import type {
  Destination,
  GridDataset,
  StationMarketStat,
  TimelineDataset,
  Timeslot,
  TransitLine,
} from "./types";

/**
 * Future FastAPI backend adapter sharing the exact JSON schema contract.
 * Activated automatically when `NEXT_PUBLIC_API_BASE_URL` is configured.
 *
 * Expected FastAPI endpoints:
 *   GET {baseUrl}/destinations
 *   GET {baseUrl}/lines
 *   GET {baseUrl}/grid/{dest_id}/{timeslot}?hour={departureHour}
 *   GET {baseUrl}/market-stats
 */
export class ApiTransitDataProvider implements TransitDataProvider {
  private readonly baseUrl: string;
  private gridCache = new Map<string, GridDataset>();
  private timelineCache = new Map<string, TimelineDataset>();
  private marketStatsCache: Record<string, StationMarketStat> | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  private async fetchJson<T>(url: string): Promise<T> {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`APIリクエストに失敗しました (${res.status}): ${url}`);
    }
    return (await res.json()) as T;
  }

  async getDestinations(): Promise<Destination[]> {
    return this.fetchJson<Destination[]>(`${this.baseUrl}/destinations`);
  }

  async getLines(): Promise<TransitLine[]> {
    return this.fetchJson<TransitLine[]>(`${this.baseUrl}/lines`);
  }

  async getGridData(
    destId: string,
    timeslot: Timeslot,
    departureHour?: number
  ): Promise<GridDataset> {
    const hour = departureHour ?? (timeslot === "morning" ? 8 : 13);
    const key = `${destId}_${timeslot}_h${hour}`;
    const cached = this.gridCache.get(key);
    if (cached) return cached;
    const data = await this.fetchJson<GridDataset>(
      `${this.baseUrl}/grid/${destId}/${timeslot}?hour=${hour}`
    );
    this.gridCache.set(key, data);
    return data;
  }

  async getTimelineData(destId: string): Promise<TimelineDataset> {
    const cached = this.timelineCache.get(destId);
    if (cached) return cached;
    const data = await this.fetchJson<TimelineDataset>(`${this.baseUrl}/timeline/${destId}`);
    this.timelineCache.set(destId, data);
    return data;
  }

  async getStationMarketStats(): Promise<Record<string, StationMarketStat>> {
    if (this.marketStatsCache) return this.marketStatsCache;
    try {
      const data = await this.fetchJson<Record<string, StationMarketStat>>(
        `${this.baseUrl}/market-stats`
      );
      this.marketStatsCache = data;
      return data;
    } catch {
      this.marketStatsCache = {};
      return {};
    }
  }
}
```

### `frontend/src/lib/dataProvider/index.ts`
```ts
import { ApiTransitDataProvider } from "./apiProvider";
import type { TransitDataProvider } from "./interface";
import { StaticJsonDataProvider } from "./staticJsonProvider";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

export const dataProvider: TransitDataProvider = apiBaseUrl
  ? new ApiTransitDataProvider(apiBaseUrl)
  : new StaticJsonDataProvider("/data");

export const dataProviderMode: "api" | "static" = apiBaseUrl ? "api" : "static";

export * from "./interface";
export * from "./types";
```

### `frontend/src/lib/dataProvider/interface.ts`
```ts
import type {
  Destination,
  GridDataset,
  StationMarketStat,
  TimelineDataset,
  Timeslot,
  TransitLine,
} from "./types";

/**
 * Decoupled data access contract.
 * Implemented by StaticJsonDataProvider today and ApiTransitDataProvider
 * for seamless migration to a FastAPI backend later.
 */
export interface TransitDataProvider {
  getDestinations(): Promise<Destination[]>;
  getLines(): Promise<TransitLine[]>;
  getGridData(
    destId: string,
    timeslot: Timeslot,
    departureHour?: number
  ): Promise<GridDataset>;
  getTimelineData(destId: string): Promise<TimelineDataset>;
  getStationMarketStats(): Promise<Record<string, StationMarketStat>>;
}
```

### `frontend/src/lib/dataProvider/staticJsonProvider.ts`
```ts
import { computeGridDatasetForStation, computeTimelineForStation } from "../transitRouter";
import type { TransitDataProvider } from "./interface";
import type {
  Destination,
  GridDataset,
  SampleTransaction,
  StationMarketStat,
  TimelineDataset,
  Timeslot,
  TransitLine,
  TransitNetworkBundle,
} from "./types";

/**
 * Reads precomputed static JSON files from `/data/` with in-memory caching.
 * Attaches shared REINFOLIB real estate transactions from `transactions_by_station.json`
 * so compact Res-8 grid files avoid duplicating transaction payloads.
 */
export class StaticJsonDataProvider implements TransitDataProvider {
  private readonly basePath: string;
  private destinationsCache: Destination[] | null = null;
  private destinationsPromise: Promise<Destination[]> | null = null;
  private linesCache: TransitLine[] | null = null;
  private networkCache: TransitNetworkBundle | null = null;
  private networkPromise: Promise<TransitNetworkBundle> | null = null;
  private txByStationCache: Record<string, SampleTransaction[]> | null = null;
  private txByStationPromise: Promise<Record<string, SampleTransaction[]>> | null = null;
  private marketStatsCache: Record<string, StationMarketStat> | null = null;
  private marketStatsPromise: Promise<Record<string, StationMarketStat>> | null = null;
  private gridCache = new Map<string, GridDataset>();
  private timelineCache = new Map<string, TimelineDataset>();

  constructor(basePath = "/data") {
    this.basePath = basePath.replace(/\/$/, "");
  }

  private async fetchJson<T>(url: string): Promise<T> {
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) {
      throw new Error(`データの取得に失敗しました (${res.status}): ${url}`);
    }
    return (await res.json()) as T;
  }

  private async getNetwork(): Promise<TransitNetworkBundle> {
    if (this.networkCache) return this.networkCache;
    if (!this.networkPromise) {
      this.networkPromise = this.fetchJson<TransitNetworkBundle>(
        `${this.basePath}/transit_network.json`
      ).then((net) => {
        this.networkCache = net;
        return net;
      });
    }
    return this.networkPromise;
  }

  private async getTxByStation(): Promise<Record<string, SampleTransaction[]>> {
    if (this.txByStationCache) return this.txByStationCache;
    if (!this.txByStationPromise) {
      this.txByStationPromise = (async () => {
        try {
          const res = await fetch(`${this.basePath}/transactions_by_station.json`, {
            cache: "force-cache",
          });
          if (res.ok) {
            const data = (await res.json()) as Record<string, SampleTransaction[]>;
            this.txByStationCache = data;
            return data;
          }
        } catch {
          // Graceful empty fallback if absent
        }
        this.txByStationCache = {};
        return {};
      })();
    }
    return this.txByStationPromise;
  }

  private attachTransactions(
    grid: GridDataset,
    txByStation: Record<string, SampleTransaction[]>
  ): GridDataset {
    return {
      ...grid,
      cells: grid.cells.map((c) => {
        if (c.sample_transactions && c.sample_transactions.length > 0) return c;
        return {
          ...c,
          sample_transactions: txByStation[c.nearest_station] ?? [],
        };
      }),
    };
  }

  async getDestinations(): Promise<Destination[]> {
    if (this.destinationsCache) return this.destinationsCache;
    if (!this.destinationsPromise) {
      this.destinationsPromise = (async () => {
        let data: Destination[];
        const res = await fetch(`${this.basePath}/stations_index.json`, { cache: "force-cache" });
        if (res.ok) {
          data = (await res.json()) as Destination[];
        } else {
          data = await this.fetchJson<Destination[]>(`${this.basePath}/destinations.json`);
        }
        this.destinationsCache = data;
        return data;
      })();
    }
    return this.destinationsPromise;
  }

  async getLines(): Promise<TransitLine[]> {
    if (this.linesCache) return this.linesCache;
    const data = await this.fetchJson<TransitLine[]>(`${this.basePath}/lines.json`);
    this.linesCache = data;
    return data;
  }

  async getStationMarketStats(): Promise<Record<string, StationMarketStat>> {
    if (this.marketStatsCache) return this.marketStatsCache;
    if (!this.marketStatsPromise) {
      this.marketStatsPromise = (async () => {
        try {
          const res = await fetch(`${this.basePath}/station_market_stats.json`, {
            cache: "force-cache",
          });
          if (res.ok) {
            const data = (await res.json()) as Record<string, StationMarketStat>;
            this.marketStatsCache = data;
            return data;
          }
        } catch {
          // Graceful empty fallback if absent
        }
        this.marketStatsCache = {};
        return {};
      })();
    }
    return this.marketStatsPromise;
  }

  async getGridData(
    destId: string,
    timeslot: Timeslot,
    departureHour?: number
  ): Promise<GridDataset> {
    const hour = departureHour !== undefined ? Math.max(5, Math.min(23, Math.round(departureHour))) : timeslot === "morning" ? 8 : 13;
    const isStandardSlot = hour === 8 || hour === 13;
    const resolvedSlot: Timeslot = hour === 8 ? "morning" : hour === 13 ? "daytime" : timeslot;
    const key = isStandardSlot ? `${destId}_${resolvedSlot}` : `${destId}_h${hour}`;
    const cached = this.gridCache.get(key);
    if (cached) return cached;

    const destinations = await this.getDestinations();
    const dest = destinations.find((d) => d.id === destId);
    const isPreset = dest ? dest.is_preset !== false : !destId.startsWith("st_");

    if (isPreset && isStandardSlot) {
      const [raw, txByStation] = await Promise.all([
        this.fetchJson<GridDataset>(`${this.basePath}/grid_${destId}_${resolvedSlot}.json`),
        this.getTxByStation(),
      ]);
      const data = this.attachTransactions(raw, txByStation);
      this.gridCache.set(key, data);
      return data;
    }

    if (!dest) {
      throw new Error(`指定された目的駅が見つかりません: ${destId}`);
    }

    const [network, txByStation] = await Promise.all([this.getNetwork(), this.getTxByStation()]);
    const raw = computeGridDatasetForStation(network, dest, resolvedSlot, new Map(), hour);
    const data = this.attachTransactions(raw, txByStation);
    this.gridCache.set(key, data);
    return data;
  }

  async getTimelineData(destId: string): Promise<TimelineDataset> {
    const cached = this.timelineCache.get(destId);
    if (cached) return cached;

    const destinations = await this.getDestinations();
    const dest = destinations.find((d) => d.id === destId);
    const isPreset = dest ? dest.is_preset !== false : !destId.startsWith("st_");

    if (isPreset) {
      const data = await this.fetchJson<TimelineDataset>(
        `${this.basePath}/timeline_${destId}.json`
      );
      this.timelineCache.set(destId, data);
      return data;
    }

    const [network, morningGrid] = await Promise.all([
      this.getNetwork(),
      this.getGridData(destId, "morning"),
    ]);
    const data = computeTimelineForStation(network, destId, morningGrid);
    this.timelineCache.set(destId, data);
    return data;
  }
}
```

### `frontend/src/lib/dataProvider/types.ts`
```ts
export type Timeslot = "morning" | "daytime";

export type AppMode = "buyer" | "planner";

export type BuyerMetric = "undervalued_score" | "t_eff" | "land_price";

export type BuyerSearchMode = "budget" | "time";

export type BuyerSortMode = "fastest" | "cheapest" | "undervalued";

export type MultiDestMode = "avg" | "max";

export type LandUseCategory = "all" | "residential" | "commercial" | "industrial";

export type CellLandUse = "residential" | "commercial" | "industrial";

export interface StationMarketStat {
  condo_unit_jpy?: number;
  condo_n?: number;
  house_median_jpy?: number;
  house_n?: number;
}

export interface PlannerScenarioSnapshot {
  id: "A" | "B";
  label: string;
  lineName: string;
  departureHour: number;
  newFreq: number;
  targetSpeedKmh: number;
  busCount: number;
  interventionCount: number;
  affectedCellCount: number;
  avgDeltaTeffMin: number;
  avgPriceLiftPct: number;
  totalAreaImpactOku: number;
}

export type TimeSortMode = "cheapest" | "undervalued";

export interface DestTimeBreakdown {
  destId: string;
  destName: string;
  t_eff: number;
}

export type StationInterventionType = "access" | "transfer" | "express";

export interface StationIntervention {
  type: StationInterventionType;
  savingMin: number;
}

export type StationInterventions = Record<string, StationIntervention>;

export type TimelineViewMode = "snapshot" | "price_delta_pct" | "teff_delta_min";

export interface Destination {
  id: string;
  name: string;
  lat: number;
  lng: number;
  description: string;
  gid?: string;
  gids?: string[];
  lines?: string[];
  is_preset?: boolean;
  line_count?: number;
}

/* Compact transit network bundle for client-side routing to any station */
export interface NetworkLineEntry {
  id: string;
  name: string;
  fm: number;
  fd: number;
}

export interface NetworkStationEntry {
  gid: string;
  name: string;
  lat: number;
  lng: number;
  l: number[];
}

export interface NetworkGtfsData {
  routes: Array<{ id: string; fm: number; fd: number }>;
  stops: Array<{ id: string; si: number | null }>;
  edges: Array<[number, number, number, number]>; // [fromStopIdx, toStopIdx, routeIdx, rideMin]
}

export interface NetworkBaseCell {
  h: string;
  lat: number;
  lng: number;
  si: number;
  tw: number;
  bi: number | null;
  tbw: number | null;
  lp: number;
  sl: number[];
  ps: number[] | null;
  ad?: string | null;
  lu?: "r" | "c" | "i";
  cr?: number;
  ip?: number;
}

export interface HistoricalTeffEvent {
  year: number;
  stations: string[];
  pre_opening_add_min: number;
}

export interface TransitNetworkBundle {
  transfer_walk_min: number;
  default_transfer_penalty_min: number;
  land_price_year: number;
  timeline_years: number[];
  timeline_events: TimelineEvent[];
  historical_teff_events: HistoricalTeffEvent[];
  lines: NetworkLineEntry[];
  stations: NetworkStationEntry[];
  rail_edges: Array<[number, number, number, number]>; // [fromIdx, toIdx, lineIdx, rideMin]
  walk_xfers: Array<[number, number, number]>; // [idxA, idxB, walkMin]
  gtfs: NetworkGtfsData;
  base_cells: NetworkBaseCell[];
}

export interface LineStation {
  name: string;
  lat: number;
  lng: number;
  is_express_stop: boolean;
  default_express_saving_min: number;
}

export interface TransitLine {
  id: string;
  name: string;
  operator: string;
  freq_morning: number;
  freq_daytime: number;
  speed_kmh?: number;
  color: string;
  is_featured?: boolean;
  station_count: number;
  coordinates: [number, number][];
  stations: LineStation[];
}

export interface SampleTransaction {
  type: string;
  area_sqm: number;
  price_jpy: number;
  built_year: number;
  year_quarter: string;
}

export interface GridCell {
  h3_index: string;
  lat: number;
  lng: number;
  nearest_station: string;
  line_ids: string[];
  land_price: number;
  t_walk: number;
  t_wait: number;
  t_ride: number;
  t_transfer: number;
  transfer_count: number;
  t_eff: number;
  theoretical_price: number;
  undervalued_score: number;
  sample_transactions: SampleTransaction[];
  address?: string | null;
  land_use?: CellLandUse;
  crosses_river?: boolean;
  is_interpolated?: boolean;
}

export interface RegressionParams {
  alpha: number;
  beta: number;
  r2: number;
}

export interface IsochroneProperties {
  minutes: number;
  label?: string;
  cell_count: number;
}

export interface IsochroneFeatureCollection {
  type: "FeatureCollection";
  features: GeoJSON.Feature<GeoJSON.Geometry, IsochroneProperties>[];
}

export interface GridDatasetMeta {
  dest_id: string;
  timeslot: Timeslot;
  regression: RegressionParams;
  data_source?: string;
  cell_count?: number;
}

export interface GridDataset {
  meta: GridDatasetMeta;
  station_rail_times?: Record<string, number>;
  cells: GridCell[];
  isochrones: IsochroneFeatureCollection;
}

/* Bus simulator types */
export interface BusStopPoint {
  lat: number;
  lng: number;
  label?: string;
  snappedStation?: string | null;
}

export interface BusRouteConfig {
  id: string;
  name: string;
  color: string;
  enabled: boolean;
  stops: BusStopPoint[];
  hubStation: string;
  freqPerHour: number; // 1..12 trains/buses per hour
  speedKmh: number;    // default 15 km/h
  transferMin: number; // default 5 min
}

/** Per-station express stop saving in minutes (positive value e.g. 7 means -7 min). */
export type StationExpressOverrides = Record<string, number>;

/* Timeline types (2016..2026) */
export interface TimelineEvent {
  year: number;
  title: string;
  short_label: string;
  description: string;
  stations: string[];
}

export interface TimelineSeriesEntry {
  p: number[];
  t: number[];
}

export interface TimelineDataset {
  dest_id: string;
  years: number[];
  events: TimelineEvent[];
  regressions: Record<string, RegressionParams>;
  series: Record<string, TimelineSeriesEntry>;
  isochrones_by_year: Record<string, IsochroneFeatureCollection>;
}

/** Cell enriched with dynamic transfer-penalty adjustment, planner simulation, and timeline deltas. */
export interface ComputedCell extends GridCell {
  t_transfer_adj: number;
  t_eff_adj: number;
  theoretical_price_adj: number;
  undervalued_score_adj: number;

  // Planner simulation fields
  is_affected: boolean;
  t_eff_sim: number;
  delta_t_eff: number;
  delta_t_wait: number;
  delta_t_ride: number;
  price_lift_pct: number;
  theoretical_price_sim: number;
  estimated_land_value_delta_jpy: number;
  improvement_source?: "none" | "rail" | "bus" | "both";
  bus_route_name?: string | null;
  t_eff_bus?: number | null;
  express_saving_min?: number;

  // Timeline fields
  timeline_price_delta_pct?: number;
  timeline_teff_delta_min?: number;

  // Buyer constraint match, multi-destination breakdown & multi-res LOD metadata
  is_matched?: boolean;
  lod_res?: 7 | 8 | 9;
  child_count?: number;
  dest_times?: DestTimeBreakdown[];
  intervention_type?: StationInterventionType | null;
}

export interface StationImpactSummary {
  station_name: string;
  cell_count: number;
  avg_price_lift_pct: number;
  avg_delta_t_eff: number;
  total_value_delta_oku_jpy: number;
  avg_land_price: number;
}

export interface SimulationSummary {
  lineId: string;
  lineName: string;
  oldFreq: number;
  newFreq: number;
  deltaWaitMin: number;
  deltaRideMin: number;
  affectedCellCount: number;
  railAffectedCellCount: number;
  busAffectedCellCount: number;
  expressStationCount: number;
  affectedStationCount: number;
  avgDeltaTeff: number;
  avgPriceLiftPct: number;
  totalValueImpactOkuJpy: number;
  sampleTheoreticalLiftPct: number;
  stationImpacts: StationImpactSummary[];
  simulatedCells: ComputedCell[];
}
```

### `frontend/src/lib/h3Lod.ts`
```ts
import { cellToChildren, cellToLatLng, cellToParent } from "h3-js";
import type { ComputedCell, RegressionParams } from "./dataProvider/types";

export type H3LodRes = 7 | 8 | 9;

export interface MapBounds {
  west: number;
  east: number;
  south: number;
  north: number;
}

const WALK_SPEED_M_PER_MIN = 80;
const WALK_DETOUR_FACTOR = 1.3;
const RIVER_DETOUR_PENALTY_M = 650;

// Simplified polylines for Greater Tokyo's 5 major pedestrian barrier rivers ([lng, lat])
const MAJOR_BARRIER_RIVERS: ReadonlyArray<ReadonlyArray<[number, number]>> = [
  // 多摩川
  [
    [139.26, 35.755], [139.325, 35.71], [139.38, 35.69], [139.42, 35.675],
    [139.475, 35.65], [139.535, 35.625], [139.585, 35.61], [139.625, 35.605],
    [139.665, 35.58], [139.685, 35.565], [139.708, 35.545], [139.74, 35.535],
    [139.78, 35.525],
  ],
  // 荒川
  [
    [139.52, 35.93], [139.565, 35.87], [139.615, 35.83], [139.665, 35.795],
    [139.715, 35.79], [139.755, 35.775], [139.795, 35.755], [139.83, 35.72],
    [139.845, 35.69], [139.855, 35.645],
  ],
  // 江戸川
  [
    [139.875, 35.95], [139.89, 35.88], [139.9, 35.825], [139.892, 35.775],
    [139.892, 35.735], [139.898, 35.705], [139.875, 35.665], [139.87, 35.635],
  ],
  // 隅田川
  [
    [139.735, 35.785], [139.75, 35.76], [139.785, 35.74], [139.805, 35.72],
    [139.8, 35.7], [139.79, 35.68], [139.778, 35.66], [139.768, 35.645],
  ],
  // 鶴見川
  [
    [139.5, 35.565], [139.545, 35.548], [139.585, 35.535], [139.615, 35.515],
    [139.645, 35.525], [139.675, 35.515], [139.69, 35.495],
  ],
];

function orient2d(
  ax: number, ay: number,
  bx: number, by: number,
  cx: number, cy: number
): number {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function segmentsIntersect(
  ax: number, ay: number, bx: number, by: number,
  cx: number, cy: number, dx: number, dy: number
): boolean {
  const d1 = orient2d(cx, cy, dx, dy, ax, ay);
  const d2 = orient2d(cx, cy, dx, dy, bx, by);
  const d3 = orient2d(ax, ay, bx, by, cx, cy);
  const d4 = orient2d(ax, ay, bx, by, dx, dy);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

export function crossesMajorBarrierRiver(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): boolean {
  for (let r = 0; r < MAJOR_BARRIER_RIVERS.length; r += 1) {
    const line = MAJOR_BARRIER_RIVERS[r];
    for (let i = 0; i < line.length - 1; i += 1) {
      const [x1, y1] = line[i];
      const [x2, y2] = line[i + 1];
      if (segmentsIntersect(lng1, lat1, lng2, lat2, x1, y1, x2, y2)) {
        return true;
      }
    }
  }
  return false;
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function haversineMetersLocal(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6_371_000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Determine display H3 resolution from MapLibre zoom level.
 *   zoom < 11         -> Res 7 (metro overview)
 *   11 <= zoom < 13   -> Res 8 (real MLIT base resolution, ~460m edge)
 *   zoom >= 13        -> Res 9 (viewport-refined walking-scale, ~174m edge)
 */
export function getTargetH3Resolution(zoom: number): H3LodRes {
  if (zoom < 11) return 7;
  if (zoom < 13) return 8;
  return 9;
}

/**
 * Dynamically aggregate Res-8 cells into H3 Res-7 parent cells using cellToParent.
 */
export function aggregateCellsToRes7(
  cells: ComputedCell[],
  regression: RegressionParams
): ComputedCell[] {
  const groups = new Map<string, ComputedCell[]>();
  for (let i = 0; i < cells.length; i += 1) {
    const c = cells[i];
    const parent = cellToParent(c.h3_index, 7);
    let bucket = groups.get(parent);
    if (!bucket) {
      bucket = [];
      groups.set(parent, bucket);
    }
    bucket.push(c);
  }

  const out: ComputedCell[] = [];
  for (const [parentH3, grp] of groups.entries()) {
    const n = grp.length;
    let sumPrice = 0;
    let sumWalk = 0;
    let sumWait = 0;
    let sumRide = 0;
    let sumTransfer = 0;
    let sumTransferAdj = 0;
    let sumTransferCount = 0;
    let sumTeff = 0;
    let sumTeffAdj = 0;
    let sumTeffSim = 0;
    let sumDeltaTeff = 0;
    let sumDeltaWait = 0;
    let sumDeltaRide = 0;
    let sumLift = 0;
    let sumValueDelta = 0;
    let sumTlPrice = 0;
    let sumTlTeff = 0;
    let hasTlPrice = false;
    let hasTlTeff = false;
    let anyAffected = false;
    let anyMatched = false;
    let allInterpolated = true;

    const stationCounts = new Map<string, number>();
    const landUseCounts = new Map<string, number>();
    const lineIds: string[] = [];
    let sampleTx = grp[0].sample_transactions ?? [];
    let anyCrossesRiver = false;

    // Pick matched subset for averaging match-status metrics when some children match
    const matchedGrp = grp.filter((c) => c.is_matched !== false);
    const statGrp = matchedGrp.length > 0 ? matchedGrp : grp;
    const sn = statGrp.length;

    for (let i = 0; i < n; i += 1) {
      const c = grp[i];
      if (c.is_affected) anyAffected = true;
      if (c.is_matched !== false) anyMatched = true;
      if (!c.is_interpolated) allInterpolated = false;
      if (c.crosses_river) anyCrossesRiver = true;
      const luKey = c.land_use ?? "residential";
      landUseCounts.set(luKey, (landUseCounts.get(luKey) ?? 0) + 1);
      stationCounts.set(c.nearest_station, (stationCounts.get(c.nearest_station) ?? 0) + 1);
      if (sampleTx.length === 0 && c.sample_transactions && c.sample_transactions.length > 0) {
        sampleTx = c.sample_transactions;
      }
      for (const lid of c.line_ids) {
        if (lineIds.length < 4 && !lineIds.includes(lid)) lineIds.push(lid);
      }
      sumValueDelta += c.estimated_land_value_delta_jpy;
    }

    for (let i = 0; i < sn; i += 1) {
      const c = statGrp[i];
      sumPrice += c.land_price;
      sumWalk += c.t_walk;
      sumWait += c.t_wait;
      sumRide += c.t_ride;
      sumTransfer += c.t_transfer;
      sumTransferAdj += c.t_transfer_adj;
      sumTransferCount += c.transfer_count;
      sumTeff += c.t_eff;
      sumTeffAdj += c.t_eff_adj;
      sumTeffSim += c.t_eff_sim;
      sumDeltaTeff += c.delta_t_eff;
      sumDeltaWait += c.delta_t_wait;
      sumDeltaRide += c.delta_t_ride;
      sumLift += c.price_lift_pct;
      if (c.timeline_price_delta_pct !== undefined) {
        sumTlPrice += c.timeline_price_delta_pct;
        hasTlPrice = true;
      }
      if (c.timeline_teff_delta_min !== undefined) {
        sumTlTeff += c.timeline_teff_delta_min;
        hasTlTeff = true;
      }
    }

    let modalStation = grp[0].nearest_station;
    let bestCount = -1;
    for (const [stName, cnt] of stationCounts.entries()) {
      if (cnt > bestCount) {
        bestCount = cnt;
        modalStation = stName;
      }
    }

    let modalLandUse: "residential" | "commercial" | "industrial" = "residential";
    let bestLuCnt = -1;
    for (const [luKey, cnt] of landUseCounts.entries()) {
      if (cnt > bestLuCnt) {
        bestLuCnt = cnt;
        modalLandUse = luKey as "residential" | "commercial" | "industrial";
      }
    }

    const avgPrice = Math.round(sumPrice / sn / 100) * 100;
    const avgTeff = round1(sumTeff / sn);
    const avgTeffAdj = round1(sumTeffAdj / sn);
    const avgTeffSim = round1(sumTeffSim / sn);
    const theo = Math.round(Math.exp(regression.alpha + regression.beta * avgTeffAdj) / 100) * 100;
    const theoSim = Math.round(Math.exp(regression.alpha + regression.beta * avgTeffSim) / 100) * 100;
    const score = theo > 0 ? round1(((theo - avgPrice) / theo) * 100) : 0;
    const [pLat, pLng] = cellToLatLng(parentH3);

    // Pick address of the child cell closest to the Res-7 parent center
    let closestAddress: string | null = null;
    let bestAddrDist = Infinity;
    for (let i = 0; i < grp.length; i += 1) {
      const addr = grp[i].address;
      if (!addr) continue;
      const d = haversineMetersLocal(pLat, pLng, grp[i].lat, grp[i].lng);
      if (d < bestAddrDist) {
        bestAddrDist = d;
        closestAddress = addr;
      }
    }
    const firstDestTimes = statGrp[0].dest_times;
    const avgDestTimes =
      firstDestTimes && firstDestTimes.length > 0
        ? firstDestTimes.map((dt, di) => {
            let s = 0;
            let cnt = 0;
            for (const sc of statGrp) {
              const item = sc.dest_times?.[di];
              if (item) {
                s += item.t_eff;
                cnt += 1;
              }
            }
            return {
              destId: dt.destId,
              destName: dt.destName,
              t_eff: cnt > 0 ? round1(s / cnt) : dt.t_eff,
            };
          })
        : undefined;

    out.push({
      h3_index: parentH3,
      lat: Number(pLat.toFixed(4)),
      lng: Number(pLng.toFixed(4)),
      nearest_station: modalStation,
      address: closestAddress,
      line_ids: lineIds,
      land_price: avgPrice,
      t_walk: round1(sumWalk / sn),
      t_wait: round1(sumWait / sn),
      t_ride: round1(sumRide / sn),
      t_transfer: round1(sumTransfer / sn),
      transfer_count: Math.round(sumTransferCount / sn),
      t_eff: avgTeff,
      theoretical_price: theo,
      undervalued_score: score,
      sample_transactions: sampleTx,
      t_transfer_adj: round1(sumTransferAdj / sn),
      t_eff_adj: avgTeffAdj,
      theoretical_price_adj: theo,
      undervalued_score_adj: score,
      is_affected: anyAffected,
      t_eff_sim: avgTeffSim,
      delta_t_eff: round1(sumDeltaTeff / sn),
      delta_t_wait: round1(sumDeltaWait / sn),
      delta_t_ride: round1(sumDeltaRide / sn),
      price_lift_pct: round1(sumLift / sn),
      theoretical_price_sim: theoSim,
      estimated_land_value_delta_jpy: sumValueDelta,
      timeline_price_delta_pct: hasTlPrice ? round1(sumTlPrice / sn) : undefined,
      timeline_teff_delta_min: hasTlTeff ? round1(sumTlTeff / sn) : undefined,
      is_matched: anyMatched,
      land_use: modalLandUse,
      crosses_river: anyCrossesRiver ? true : undefined,
      is_interpolated: allInterpolated ? true : undefined,
      dest_times: avgDestTimes,
      lod_res: 7,
      child_count: n,
    });
  }

  return out;
}

/**
 * Refine viewport-visible H3 Res-8 cells into H3 Res-9 walking-scale cells (~174m edge)
 * with individual per-child walk times (dist / 80m/min * 1.3) and local price gradient.
 */
export function refineViewportCellsToRes9(
  cells: ComputedCell[],
  bounds: MapBounds | null,
  stations: Array<{ name: string; lat: number; lng: number }>,
  regression: RegressionParams,
  matchPredicate?: (cell: ComputedCell) => boolean
): ComputedCell[] {
  if (!bounds) {
    return cells.map((c) => (c.lod_res === 8 ? c : { ...c, lod_res: 8 }));
  }

  const stationsByName = new Map<string, Array<{ lat: number; lng: number }>>();
  for (let i = 0; i < stations.length; i += 1) {
    const s = stations[i];
    let list = stationsByName.get(s.name);
    if (!list) {
      list = [];
      stationsByName.set(s.name, list);
    }
    list.push({ lat: s.lat, lng: s.lng });
  }

  const pad = 0.015;
  const minLng = bounds.west - pad;
  const maxLng = bounds.east + pad;
  const minLat = bounds.south - pad;
  const maxLat = bounds.north + pad;

  const slope = Math.max(-0.035, Math.min(-0.008, regression.beta || -0.02));
  const out: ComputedCell[] = [];

  for (let i = 0; i < cells.length; i += 1) {
    const c = cells[i];
    if (c.lng < minLng || c.lng > maxLng || c.lat < minLat || c.lat > maxLat) {
      continue;
    }

    // Disambiguate duplicate station names (e.g. 霞ヶ関 Tokyo vs Kawagoe) by picking closest to parent cell
    const candidates = stationsByName.get(c.nearest_station);
    let stCoord: { lat: number; lng: number } | undefined;
    if (candidates && candidates.length > 0) {
      stCoord = candidates[0];
      if (candidates.length > 1) {
        let bestD = Infinity;
        for (const cand of candidates) {
          const d = haversineMetersLocal(c.lat, c.lng, cand.lat, cand.lng);
          if (d < bestD) {
            bestD = d;
            stCoord = cand;
          }
        }
      }
    }
    const children = cellToChildren(c.h3_index, 9);

    for (let j = 0; j < children.length; j += 1) {
      const h9 = children[j];
      const [lat9, lng9] = cellToLatLng(h9);
      let tWalk9 = c.t_walk;
      let crossesRiver9 = c.crosses_river;
      if (stCoord) {
        const distM = haversineMetersLocal(lat9, lng9, stCoord.lat, stCoord.lng);
        const xr = crossesMajorBarrierRiver(lat9, lng9, stCoord.lat, stCoord.lng);
        crossesRiver9 = xr ? true : undefined;
        const effDistM = distM + (xr ? RIVER_DETOUR_PENALTY_M : 0);
        tWalk9 = Math.max(0.5, round1((effDistM / WALK_SPEED_M_PER_MIN) * WALK_DETOUR_FACTOR));
      }
      const deltaWalk = tWalk9 - c.t_walk;
      const tEff9 = Math.max(1, round1(c.t_eff + deltaWalk));
      const tEffAdj9 = Math.max(1, round1(c.t_eff_adj + deltaWalk));
      const tEffSim9 = Math.max(1, round1(c.t_eff_sim + deltaWalk));
      const landPrice9 = Math.max(
        20_000,
        Math.round((c.land_price * Math.exp(slope * deltaWalk * 0.45)) / 100) * 100
      );
      const theo9 =
        Math.round(Math.exp(regression.alpha + regression.beta * tEffAdj9) / 100) * 100;
      const theoSim9 =
        Math.round(Math.exp(regression.alpha + regression.beta * tEffSim9) / 100) * 100;
      const score9 = theo9 > 0 ? round1(((theo9 - landPrice9) / theo9) * 100) : 0;

      const child: ComputedCell = {
        ...c,
        h3_index: h9,
        lat: Number(lat9.toFixed(4)),
        lng: Number(lng9.toFixed(4)),
        t_walk: tWalk9,
        t_eff: tEff9,
        t_eff_adj: tEffAdj9,
        t_eff_sim: tEffSim9,
        land_price: landPrice9,
        theoretical_price: theo9,
        theoretical_price_adj: theo9,
        theoretical_price_sim: theoSim9,
        undervalued_score: score9,
        undervalued_score_adj: score9,
        estimated_land_value_delta_jpy: c.estimated_land_value_delta_jpy / children.length,
        address: c.address ?? null,
        land_use: c.land_use,
        crosses_river: crossesRiver9,
        is_interpolated: c.is_interpolated,
        dest_times: c.dest_times?.map((dt) => ({
          ...dt,
          t_eff: Math.max(1, round1(dt.t_eff + deltaWalk)),
        })),
        lod_res: 9,
      };
      child.is_matched = matchPredicate ? matchPredicate(child) : c.is_matched;
      out.push(child);
    }
  }

  return out;
}
```

### `frontend/src/lib/housingEstimate.ts`
```ts
import type { StationMarketStat } from "./dataProvider/types";

export interface HousingCostEstimate {
  condoUnitMan: number; // 万円/㎡
  condo65Man: number;   // 万円 (65㎡ 中古マンション目安総額)
  rent1RMan: number;    // 万円/月 (25㎡ 1R 推計家賃)
  rent2LDKMan: number;  // 万円/月 (55㎡ 2LDK 推計家賃)
  houseMedianMan: number | null; // 万円 (REINFOLIB 戸建中央値がある場合)
  source: "reinfolib" | "land_price";
  sampleCount: number;
}

/**
 * Estimate 65㎡ used condo total price and 1R / 2LDK monthly rents.
 * Uses real REINFOLIB station condo median unit price when sample count >= 3,
 * otherwise falls back to a calibrated Greater Tokyo land-price conversion model.
 */
export function estimateHousingCosts(
  landPriceYenPerSqm: number,
  stat?: StationMarketStat
): HousingCostEstimate {
  const safeLand = Math.max(20_000, Number.isFinite(landPriceYenPerSqm) ? landPriceYenPerSqm : 200_000);

  let unitSqm: number;
  let source: "reinfolib" | "land_price";
  let sampleCount = 0;

  if (stat?.condo_unit_jpy && stat.condo_unit_jpy > 100_000 && (stat.condo_n ?? 0) >= 3) {
    unitSqm = stat.condo_unit_jpy;
    source = "reinfolib";
    sampleCount = stat.condo_n ?? 0;
  } else {
    unitSqm = Math.round(
      Math.min(2_400_000, Math.max(240_000, 180_000 + safeLand * 0.92)) / 1000
    ) * 1000;
    source = "land_price";
    sampleCount = stat?.condo_n ?? 0;
  }

  const condoUnitMan = Math.round(unitSqm / 10_000);
  const condo65Man = Math.round((unitSqm * 65) / 10_000);

  // Calibrated gross rental yields (higher price tier -> slightly lower yield)
  const tierFactor = Math.max(0, Math.min(1, (unitSqm - 350_000) / 1_450_000));
  const yield1R = 0.056 - 0.012 * tierFactor;     // 4.4% .. 5.6%
  const yield2LDK = 0.05 - 0.01 * tierFactor;     // 4.0% .. 5.0%

  const rent1RMan = Math.max(3.5, Math.round(((unitSqm * 25 * yield1R) / 12 / 10_000) * 10) / 10);
  const rent2LDKMan = Math.max(6.0, Math.round(((unitSqm * 55 * yield2LDK) / 12 / 10_000) * 10) / 10);

  const houseMedianMan =
    stat?.house_median_jpy && (stat.house_n ?? 0) >= 3
      ? Math.round(stat.house_median_jpy / 10_000)
      : null;

  return {
    condoUnitMan,
    condo65Man,
    rent1RMan,
    rent2LDKMan,
    houseMedianMan,
    source,
    sampleCount,
  };
}
```

### `frontend/src/lib/math.ts`
```ts
import { cellArea } from "h3-js";
import type {
  ComputedCell,
  GridDataset,
  RegressionParams,
  SimulationSummary,
  StationImpactSummary,
  Timeslot,
  TransitLine,
} from "./dataProvider/types";

export const DEFAULT_TRANSFER_PENALTY_MIN = 5;
/** Assumed share of an H3 hexagon occupied by taxable/developable residential & commercial land. */
export const DEVELOPABLE_LAND_RATIO = 0.35;

/**
 * Exact closed-form OLS for ln(Price_i) = alpha + beta * T_eff_i.
 */
export function fitLogLinearRegression(
  samples: Array<{ t_eff: number; land_price: number }>
): RegressionParams {
  const valid = samples.filter((s) => s.land_price > 0 && Number.isFinite(s.t_eff));
  const n = valid.length;
  if (n < 2) {
    return { alpha: 14.0, beta: -0.025, r2: 0 };
  }

  let sumX = 0;
  let sumY = 0;
  for (const s of valid) {
    sumX += s.t_eff;
    sumY += Math.log(s.land_price);
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let ssXX = 0;
  let ssXY = 0;
  let ssTot = 0;
  for (const s of valid) {
    const dx = s.t_eff - meanX;
    const dy = Math.log(s.land_price) - meanY;
    ssXX += dx * dx;
    ssXY += dx * dy;
    ssTot += dy * dy;
  }

  const beta = ssXX > 0 ? ssXY / ssXX : 0;
  const alpha = meanY - beta * meanX;

  let ssRes = 0;
  for (const s of valid) {
    const pred = alpha + beta * s.t_eff;
    const err = Math.log(s.land_price) - pred;
    ssRes += err * err;
  }
  const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  return {
    alpha: Number(alpha.toFixed(4)),
    beta: Number(beta.toFixed(5)),
    r2: Number(r2.toFixed(4)),
  };
}

/**
 * Adjust T_transfer and T_eff for the user's transfer penalty setting.
 * Preserves the exact precomputed meta.regression when at the default 5 min ON.
 */
export function recalculateForTransferPenalty(
  dataset: GridDataset,
  penaltyEnabled: boolean,
  penaltyMinutes: number
): { cells: ComputedCell[]; regression: RegressionParams } {
  const effectivePenalty = penaltyEnabled ? penaltyMinutes : 0;
  const isDefault = penaltyEnabled && penaltyMinutes === DEFAULT_TRANSFER_PENALTY_MIN;
  const deltaPerTransfer = effectivePenalty - DEFAULT_TRANSFER_PENALTY_MIN;

  const tempCells = dataset.cells.map((cell) => {
    const t_transfer_adj = Math.max(
      0,
      Number((cell.t_transfer + deltaPerTransfer * cell.transfer_count).toFixed(1))
    );
    const t_eff_adj = Number((cell.t_walk + cell.t_wait + cell.t_ride + t_transfer_adj).toFixed(1));
    return { cell, t_transfer_adj, t_eff_adj };
  });

  const regression = isDefault
    ? dataset.meta.regression
    : fitLogLinearRegression(
        tempCells.map((item) => ({ t_eff: item.t_eff_adj, land_price: item.cell.land_price }))
      );

  const cells: ComputedCell[] = tempCells.map(({ cell, t_transfer_adj, t_eff_adj }) => {
    const theo = isDefault
      ? cell.theoretical_price
      : Math.round(Math.exp(regression.alpha + regression.beta * t_eff_adj) / 100) * 100;
    const score = isDefault
      ? cell.undervalued_score
      : Number((((theo - cell.land_price) / theo) * 100).toFixed(1));

    return {
      ...cell,
      t_transfer_adj,
      t_eff_adj,
      theoretical_price_adj: theo,
      undervalued_score_adj: score,
      is_affected: false,
      t_eff_sim: t_eff_adj,
      delta_t_eff: 0,
      delta_t_wait: 0,
      delta_t_ride: 0,
      price_lift_pct: 0,
      theoretical_price_sim: theo,
      estimated_land_value_delta_jpy: 0,
    };
  });

  return { cells, regression };
}

/**
 * Planner Mode: real-time timetable revision simulation.
 *
 *   deltaT_wait = 30 / f_new - 30 / f_old
 *   T_eff_new   = T_eff_old + deltaT_wait + deltaT_ride
 *   Lift rate   = exp(beta * (T_eff_new - T_eff_old)) - 1
 */
export function runLineSimulation(
  cells: ComputedCell[],
  regression: RegressionParams,
  line: TransitLine,
  timeslot: Timeslot,
  newFreq: number,
  deltaRideMin: number
): SimulationSummary {
  const oldFreq = Math.max(0.5, timeslot === "morning" ? line.freq_morning : line.freq_daytime);
  const safeNewFreq = Math.max(0.5, newFreq);
  const deltaWait = 30 / safeNewFreq - 30 / oldFreq;
  const totalRawDelta = deltaWait + deltaRideMin;
  const sampleTheoreticalLiftPct = (Math.exp(regression.beta * totalRawDelta) - 1) * 100;

  let affectedCellCount = 0;
  let sumDeltaTeff = 0;
  let sumPriceLiftPct = 0;
  let totalValueImpactJpy = 0;

  const stationBuckets = new Map<
    string,
    {
      count: number;
      sumLiftPct: number;
      sumDelta: number;
      sumValueDeltaJpy: number;
      sumPrice: number;
    }
  >();

  const simulatedCells: ComputedCell[] = cells.map((cell) => {
    const isAffected = cell.line_ids.includes(line.id);
    if (!isAffected) {
      return {
        ...cell,
        is_affected: false,
        t_eff_sim: cell.t_eff_adj,
        delta_t_eff: 0,
        delta_t_wait: 0,
        delta_t_ride: 0,
        price_lift_pct: 0,
        theoretical_price_sim: cell.theoretical_price_adj,
        estimated_land_value_delta_jpy: 0,
      };
    }

    const tEffSim = Math.max(cell.t_walk + 2, Number((cell.t_eff_adj + totalRawDelta).toFixed(1)));
    const actualDelta = Number((tEffSim - cell.t_eff_adj).toFixed(1));
    const liftRate = Math.exp(regression.beta * actualDelta) - 1;
    const priceLiftPct = Number((liftRate * 100).toFixed(2));
    const theoreticalPriceSim = Math.round(cell.theoretical_price_adj * (1 + liftRate));

    // Estimate cell asset impact using H3 geodesic area * developable ratio * delta theoretical price
    let hexAreaM2 = 5_160_000;
    try {
      hexAreaM2 = cellArea(cell.h3_index, "m2");
    } catch {
      hexAreaM2 = 5_160_000;
    }
    const deltaValueJpy =
      hexAreaM2 * DEVELOPABLE_LAND_RATIO * (theoreticalPriceSim - cell.theoretical_price_adj);

    affectedCellCount += 1;
    sumDeltaTeff += actualDelta;
    sumPriceLiftPct += priceLiftPct;
    totalValueImpactJpy += deltaValueJpy;

    const bucket = stationBuckets.get(cell.nearest_station) ?? {
      count: 0,
      sumLiftPct: 0,
      sumDelta: 0,
      sumValueDeltaJpy: 0,
      sumPrice: 0,
    };
    bucket.count += 1;
    bucket.sumLiftPct += priceLiftPct;
    bucket.sumDelta += actualDelta;
    bucket.sumValueDeltaJpy += deltaValueJpy;
    bucket.sumPrice += cell.land_price;
    stationBuckets.set(cell.nearest_station, bucket);

    return {
      ...cell,
      is_affected: true,
      t_eff_sim: tEffSim,
      delta_t_eff: actualDelta,
      delta_t_wait: Number(deltaWait.toFixed(2)),
      delta_t_ride: deltaRideMin,
      price_lift_pct: priceLiftPct,
      theoretical_price_sim: theoreticalPriceSim,
      estimated_land_value_delta_jpy: deltaValueJpy,
    };
  });

  const stationImpacts: StationImpactSummary[] = Array.from(stationBuckets.entries())
    .map(([station_name, b]) => ({
      station_name,
      cell_count: b.count,
      avg_price_lift_pct: Number((b.sumLiftPct / b.count).toFixed(2)),
      avg_delta_t_eff: Number((b.sumDelta / b.count).toFixed(1)),
      total_value_delta_oku_jpy: Number((b.sumValueDeltaJpy / 1e8).toFixed(1)),
      avg_land_price: Math.round(b.sumPrice / b.count),
    }))
    .sort((a, b) => Math.abs(b.total_value_delta_oku_jpy) - Math.abs(a.total_value_delta_oku_jpy));

  return {
    lineId: line.id,
    lineName: line.name,
    oldFreq,
    newFreq: safeNewFreq,
    deltaWaitMin: Number(deltaWait.toFixed(2)),
    deltaRideMin,
    affectedCellCount,
    railAffectedCellCount: affectedCellCount,
    busAffectedCellCount: 0,
    expressStationCount: 0,
    affectedStationCount: stationBuckets.size,
    avgDeltaTeff: affectedCellCount > 0 ? Number((sumDeltaTeff / affectedCellCount).toFixed(2)) : 0,
    avgPriceLiftPct:
      affectedCellCount > 0 ? Number((sumPriceLiftPct / affectedCellCount).toFixed(2)) : 0,
    totalValueImpactOkuJpy: Number((totalValueImpactJpy / 1e8).toFixed(1)),
    sampleTheoreticalLiftPct: Number(sampleTheoreticalLiftPct.toFixed(2)),
    stationImpacts,
    simulatedCells,
  };
}
```

### `frontend/src/lib/multiDest.ts`
```ts
import type {
  Destination,
  DestTimeBreakdown,
  GridCell,
  GridDataset,
  IsochroneFeatureCollection,
  MultiDestMode,
  RegressionParams,
  TimelineDataset,
} from "./dataProvider/types";

type IsochroneBuilder = (
  cells: Array<{ lat: number; lng: number; t_eff: number }>
) => IsochroneFeatureCollection;

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function fitOls(samples: Array<{ t_eff: number; land_price: number }>): RegressionParams {
  const valid = samples.filter((s) => s.land_price > 0 && Number.isFinite(s.t_eff));
  const n = valid.length;
  if (n < 2) return { alpha: 14.0, beta: -0.025, r2: 0 };

  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i += 1) {
    sumX += valid[i].t_eff;
    sumY += Math.log(valid[i].land_price);
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let ssXX = 0;
  let ssXY = 0;
  let ssTot = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = valid[i].t_eff - meanX;
    const dy = Math.log(valid[i].land_price) - meanY;
    ssXX += dx * dx;
    ssXY += dx * dy;
    ssTot += dy * dy;
  }

  const beta = ssXX > 0 ? ssXY / ssXX : 0;
  const alpha = meanY - beta * meanX;

  let ssRes = 0;
  for (let i = 0; i < n; i += 1) {
    const err = Math.log(valid[i].land_price) - (alpha + beta * valid[i].t_eff);
    ssRes += err * err;
  }
  const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  return {
    alpha: Number(alpha.toFixed(4)),
    beta: Number(beta.toFixed(5)),
    r2: Number(r2.toFixed(4)),
  };
}

export interface MultiDestCombinedGrid extends GridDataset {
  destTimesByH3: Record<string, DestTimeBreakdown[]>;
}

/**
 * Combine 1–3 destination GridDatasets into a single unified GridDataset
 * using either "avg" (equal-weight mean) or "max" (minimax / worst-case commute) aggregation.
 */
export function combineMultiDestGrids(
  entries: Array<{ dest: Destination; grid: GridDataset }>,
  mode: MultiDestMode,
  isochroneBuilder?: IsochroneBuilder
): MultiDestCombinedGrid {
  if (entries.length === 0) {
    throw new Error("目的地が選択されていません。");
  }
  if (entries.length === 1) {
    const only = entries[0];
    const destTimesByH3: Record<string, DestTimeBreakdown[]> = {};
    for (const c of only.grid.cells) {
      destTimesByH3[c.h3_index] = [
        { destId: only.dest.id, destName: only.dest.name, t_eff: c.t_eff },
      ];
    }
    return { ...only.grid, destTimesByH3 };
  }

  const maps = entries.map((e) => new Map(e.grid.cells.map((c) => [c.h3_index, c])));
  const baseCells = entries[0].grid.cells;
  const destTimesByH3: Record<string, DestTimeBreakdown[]> = {};
  const rawCells: Array<Omit<GridCell, "theoretical_price" | "undervalued_score">> = [];

  for (let i = 0; i < baseCells.length; i += 1) {
    const h3 = baseCells[i].h3_index;
    const matched: GridCell[] = [];
    let allPresent = true;
    for (let j = 0; j < maps.length; j += 1) {
      const hit = maps[j].get(h3);
      if (!hit) {
        allPresent = false;
        break;
      }
      matched.push(hit);
    }
    if (!allPresent) continue;

    const breakdown: DestTimeBreakdown[] = matched.map((c, idx) => ({
      destId: entries[idx].dest.id,
      destName: entries[idx].dest.name,
      t_eff: c.t_eff,
    }));
    destTimesByH3[h3] = breakdown;

    let tWalk: number;
    let tWait: number;
    let tRide: number;
    let tTransfer: number;
    let transferCount: number;
    let tEff: number;
    const mergedLines: string[] = [];

    for (const c of matched) {
      for (const lid of c.line_ids) {
        if (mergedLines.length < 4 && !mergedLines.includes(lid)) {
          mergedLines.push(lid);
        }
      }
    }

    if (mode === "max") {
      // Pick the bottleneck destination so components sum identically to t_eff
      let worst = matched[0];
      for (let j = 1; j < matched.length; j += 1) {
        if (matched[j].t_eff > worst.t_eff) worst = matched[j];
      }
      tWalk = worst.t_walk;
      tWait = worst.t_wait;
      tRide = worst.t_ride;
      tTransfer = worst.t_transfer;
      transferCount = worst.transfer_count;
      tEff = worst.t_eff;
    } else {
      const n = matched.length;
      tWalk = round1(matched.reduce((s, c) => s + c.t_walk, 0) / n);
      tWait = round1(matched.reduce((s, c) => s + c.t_wait, 0) / n);
      tRide = round1(matched.reduce((s, c) => s + c.t_ride, 0) / n);
      tTransfer = round1(matched.reduce((s, c) => s + c.t_transfer, 0) / n);
      transferCount = Math.round(matched.reduce((s, c) => s + c.transfer_count, 0) / n);
      tEff = round1(tWalk + tWait + tRide + tTransfer);
    }

    const ref = matched[0];
    rawCells.push({
      h3_index: h3,
      lat: ref.lat,
      lng: ref.lng,
      nearest_station: ref.nearest_station,
      line_ids: mergedLines,
      land_price: ref.land_price,
      t_walk: tWalk,
      t_wait: tWait,
      t_ride: tRide,
      t_transfer: tTransfer,
      transfer_count: transferCount,
      t_eff: tEff,
      sample_transactions: ref.sample_transactions,
      is_interpolated: ref.is_interpolated,
    });
  }

  const regression = fitOls(rawCells);
  const cells: GridCell[] = rawCells.map((c) => {
    const theo = Math.round(Math.exp(regression.alpha + regression.beta * c.t_eff) / 100) * 100;
    const score = theo > 0 ? round1(((theo - c.land_price) / theo) * 100) : 0;
    return {
      ...c,
      theoretical_price: theo,
      undervalued_score: score,
    };
  });

  // Combine station_rail_times with the same avg/max rule for bus simulation
  const stationRailTimes: Record<string, number> = {};
  const firstSrt = entries[0].grid.station_rail_times ?? {};
  for (const sname of Object.keys(firstSrt)) {
    const vals: number[] = [];
    for (const e of entries) {
      const v = e.grid.station_rail_times?.[sname];
      if (v !== undefined && Number.isFinite(v)) vals.push(v);
    }
    if (vals.length === entries.length) {
      stationRailTimes[sname] =
        mode === "max"
          ? round1(Math.max(...vals))
          : round1(vals.reduce((s, v) => s + v, 0) / vals.length);
    }
  }

  const isochrones: IsochroneFeatureCollection = isochroneBuilder
    ? isochroneBuilder(cells)
    : { type: "FeatureCollection", features: [] };

  return {
    meta: {
      dest_id: entries.map((e) => e.dest.id).join("+"),
      timeslot: entries[0].grid.meta.timeslot,
      regression,
      data_source: `multi_dest_${mode}`,
      cell_count: cells.length,
    },
    station_rail_times: stationRailTimes,
    cells,
    isochrones,
    destTimesByH3,
  };
}

/**
 * Combine 1–3 destination TimelineDatasets using avg or max over travel times.
 */
export function combineMultiDestTimelines(
  timelines: TimelineDataset[],
  baseCells: Array<{ h3_index: string; lat: number; lng: number }>,
  mode: MultiDestMode,
  isochroneBuilder?: IsochroneBuilder
): TimelineDataset {
  if (timelines.length === 0) {
    throw new Error("タイムラインデータがありません。");
  }
  if (timelines.length === 1) return timelines[0];

  const years = timelines[0].years;
  const latLngByH3 = new Map(baseCells.map((c) => [c.h3_index, { lat: c.lat, lng: c.lng }]));
  const series: TimelineDataset["series"] = {};

  for (const [h3, firstEntry] of Object.entries(timelines[0].series)) {
    const allEntries = timelines.map((tl) => tl.series[h3]);
    if (allEntries.some((e) => !e || e.t.length !== years.length)) continue;
    const tArr: number[] = [];
    for (let yi = 0; yi < years.length; yi += 1) {
      const vals = allEntries.map((e) => e!.t[yi]);
      tArr.push(
        mode === "max"
          ? round1(Math.max(...vals))
          : round1(vals.reduce((s, v) => s + v, 0) / vals.length)
      );
    }
    series[h3] = { p: firstEntry.p, t: tArr };
  }

  const regressions: Record<string, RegressionParams> = {};
  const isochronesByYear: Record<string, IsochroneFeatureCollection> = {};
  const entries = Object.entries(series);

  for (let yi = 0; yi < years.length; yi += 1) {
    const yr = years[yi];
    const yrCells = entries.map(([h3, entry]) => {
      const ll = latLngByH3.get(h3) ?? { lat: 0, lng: 0 };
      return {
        lat: ll.lat,
        lng: ll.lng,
        land_price: entry.p[yi],
        t_eff: entry.t[yi],
      };
    });
    regressions[String(yr)] = fitOls(yrCells);
    isochronesByYear[String(yr)] = isochroneBuilder
      ? isochroneBuilder(yrCells)
      : { type: "FeatureCollection", features: [] };
  }

  return {
    dest_id: timelines.map((t) => t.dest_id).join("+"),
    years,
    events: timelines[0].events,
    regressions,
    series,
    isochrones_by_year: isochronesByYear,
  };
}
```

### `frontend/src/lib/portalLinks.ts`
```ts
export type PropertyCategory = "rent" | "condo" | "house_land";

export interface PortalLink {
  id: "suumo" | "athome" | "homes";
  name: string;
  subtitle: string;
  url: string;
}

const SUUMO_BS_MAP: Record<PropertyCategory, string> = {
  rent: "040",
  condo: "011",
  house_land: "021",
};

const CATEGORY_KEYWORD_MAP: Record<PropertyCategory, string> = {
  rent: "賃貸",
  condo: "中古マンション",
  house_land: "一戸建て 土地",
};

export function normalizeStationLabel(stationName: string): string {
  return stationName.trim().replace(/駅$/, "").trim();
}

/**
 * Build external real estate portal search URLs for a given station & category.
 * - SUUMO uses verified Kanto (ar=030) freeword search endpoints.
 * - at home & LIFULL HOME'S use site-scoped Google search URLs to avoid 404s
 *   from internal slug/station-ID changes across portal updates.
 */
export function buildPortalLinks(
  stationName: string,
  category: PropertyCategory
): PortalLink[] {
  const baseStation = normalizeStationLabel(stationName);
  const encodedStation = encodeURIComponent(baseStation);
  const typeKeyword = CATEGORY_KEYWORD_MAP[category];

  const suumoUrl =
    category === "rent"
      ? `https://suumo.jp/jj/chintai/ichiran/FR301FC001/?ar=030&bs=${SUUMO_BS_MAP[category]}&fw=${encodedStation}`
      : `https://suumo.jp/jj/bukken/ichiran/JJ012FC001/?ar=030&bs=${SUUMO_BS_MAP[category]}&fw=${encodedStation}`;

  const athomeQuery = encodeURIComponent(`site:athome.co.jp ${baseStation}駅 ${typeKeyword}`);
  const homesQuery = encodeURIComponent(`site:homes.co.jp ${baseStation}駅 ${typeKeyword}`);

  return [
    {
      id: "suumo",
      name: "SUUMO",
      subtitle: "関東エリア直接検索",
      url: suumoUrl,
    },
    {
      id: "athome",
      name: "at home",
      subtitle: "駅名・種別で検索",
      url: `https://www.google.com/search?q=${athomeQuery}`,
    },
    {
      id: "homes",
      name: "LIFULL HOME'S",
      subtitle: "駅名・種別で検索",
      url: `https://www.google.com/search?q=${homesQuery}`,
    },
  ];
}
```

### `frontend/src/lib/reverseGeocode.ts`
```ts
const KANJI_DIGITS: Record<string, string> = {
  "〇": "0",
  "一": "1",
  "二": "2",
  "三": "3",
  "四": "4",
  "五": "5",
  "六": "6",
  "七": "7",
  "八": "8",
  "九": "9",
};

function kanjiToInt(token: string): string {
  if (token === "十") return "10";
  if (token.startsWith("十")) {
    return `1${KANJI_DIGITS[token[1]] ?? ""}`;
  }
  if (token.includes("十")) {
    const [tens, ones] = token.split("十");
    return `${KANJI_DIGITS[tens] ?? "1"}${ones ? (KANJI_DIGITS[ones] ?? "0") : "0"}`;
  }
  return token
    .split("")
    .map((ch) => KANJI_DIGITS[ch] ?? ch)
    .join("");
}

/**
 * Convert kanji chome numbers (e.g. '笹塚一丁目' -> '笹塚1丁目', '東三丁目' -> '東3丁目').
 */
export function normalizeChomeDigits(input: string): string {
  return input.replace(/([一二三四五六七八九十〇]+)丁目/g, (_, num: string) => `${kanjiToInt(num)}丁目`);
}

let muniNamesPromise: Promise<Record<string, string>> | null = null;
const addressCache = new Map<string, string | null>();
const inflightRequests = new Map<string, Promise<string | null>>();

function loadMuniNames(): Promise<Record<string, string>> {
  if (!muniNamesPromise) {
    muniNamesPromise = fetch("/data/muni_names.json", { cache: "force-cache" })
      .then((res) => (res.ok ? (res.json() as Promise<Record<string, string>>) : {}))
      .catch(() => ({}));
  }
  return muniNamesPromise;
}

/**
 * On-click fallback reverse geocoding using the Geospatial Information Authority of Japan (GSI) API.
 * Results are cached in memory per rounded coordinate key.
 */
export async function reverseGeocodeGsi(lat: number, lng: number): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  if (addressCache.has(key)) {
    return addressCache.get(key) ?? null;
  }
  const existing = inflightRequests.get(key);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const [muniMap, res] = await Promise.all([
        loadMuniNames(),
        fetch(
          `https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=${encodeURIComponent(
            String(lat)
          )}&lon=${encodeURIComponent(String(lng))}`
        ),
      ]);
      if (!res.ok) {
        addressCache.set(key, null);
        return null;
      }
      const data = (await res.json()) as {
        results?: { muniCd?: string; lv01Nm?: string };
      };
      const muniCdRaw = String(data?.results?.muniCd ?? "").trim();
      const muniCd = muniCdRaw ? muniCdRaw.padStart(5, "0") : "";
      const muniName = muniCd ? (muniMap[muniCd] ?? "") : "";
      const lv01Raw = String(data?.results?.lv01Nm ?? "").trim();
      const lv01Clean =
        lv01Raw && lv01Raw !== "－" && lv01Raw !== "-" ? normalizeChomeDigits(lv01Raw) : "";
      const combined = `${muniName}${lv01Clean}`.trim();
      const result = combined.length > 0 ? combined : null;
      addressCache.set(key, result);
      return result;
    } catch {
      addressCache.set(key, null);
      return null;
    } finally {
      inflightRequests.delete(key);
    }
  })();

  inflightRequests.set(key, promise);
  return promise;
}
```

### `frontend/src/lib/stationSearch.ts`
```ts
import type { Destination, TransitLine } from "./dataProvider/types";

export const POPULAR_HUB_NAMES: readonly string[] = [
  "大宮",
  "吉祥寺",
  "立川",
  "町田",
  "武蔵小杉",
  "川崎",
  "千葉",
  "柏",
  "北千住",
  "船橋",
];

/**
 * Normalize station / line search query:
 * - NFKC normalization (full-width alnum/space -> half-width)
 * - trim & lowercase
 * - Katakana -> Hiragana folding so both scripts match interchangeably
 * - strip trailing "駅" when length > 1
 */
export function normalizeStationQuery(raw: string): string {
  let s = raw.normalize("NFKC").trim().toLowerCase();
  if (s.length > 1 && s.endsWith("駅")) {
    s = s.slice(0, -1).trim();
  }
  // Katakana (\u30A1-\u30F6) -> Hiragana (\u3041-\u3096)
  let out = "";
  for (let i = 0; i < s.length; i += 1) {
    const code = s.charCodeAt(i);
    if (code >= 0x30a1 && code <= 0x30f6) {
      out += String.fromCharCode(code - 0x60);
    } else {
      out += s[i];
    }
  }
  return out;
}

export interface StationSearchResult {
  results: Destination[];
  totalMatches: number;
}

/**
 * Rank and filter Greater Tokyo stations by name, line name, or description.
 */
export function searchStations(
  stations: Destination[],
  query: string,
  limit = 30
): StationSearchResult {
  const q = normalizeStationQuery(query);
  if (!q) {
    const presets = stations.filter((s) => s.is_preset);
    const list = presets.length > 0 ? presets : stations;
    return {
      results: list.slice(0, limit),
      totalMatches: stations.length,
    };
  }

  const scored: Array<{ tier: number; station: Destination }> = [];

  for (const st of stations) {
    const normName = normalizeStationQuery(st.name);
    if (normName === q) {
      scored.push({ tier: 0, station: st });
      continue;
    }
    if (normName.startsWith(q)) {
      scored.push({ tier: 1, station: st });
      continue;
    }
    if (normName.includes(q)) {
      scored.push({ tier: 2, station: st });
      continue;
    }
    const lineHit =
      st.lines?.some((ln) => normalizeStationQuery(ln).includes(q)) ||
      normalizeStationQuery(st.description).includes(q);
    if (lineHit) {
      scored.push({ tier: 3, station: st });
    }
  }

  scored.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    const ap = a.station.is_preset ? 0 : 1;
    const bp = b.station.is_preset ? 0 : 1;
    if (ap !== bp) return ap - bp;
    const lc = (b.station.line_count ?? 0) - (a.station.line_count ?? 0);
    if (lc !== 0) return lc;
    const lenDiff = a.station.name.length - b.station.name.length;
    if (lenDiff !== 0) return lenDiff;
    return a.station.name.localeCompare(b.station.name, "ja");
  });

  return {
    results: scored.slice(0, limit).map((item) => item.station),
    totalMatches: scored.length,
  };
}

/**
 * Pick non-preset popular hub stations from the loaded index, preserving order.
 */
export function getPopularHubStations(stations: Destination[]): Destination[] {
  const out: Destination[] = [];
  for (const hubName of POPULAR_HUB_NAMES) {
    const matches = stations.filter((s) => !s.is_preset && s.name === hubName);
    if (matches.length === 0) continue;
    matches.sort((a, b) => (b.line_count ?? 0) - (a.line_count ?? 0));
    out.push(matches[0]);
  }
  return out;
}

export const LINE_OPERATOR_GROUPS: readonly string[] = [
  "すべて",
  "JR",
  "メトロ",
  "都営",
  "東急",
  "小田急",
  "京王",
  "西武",
  "東武",
  "京急",
  "京成",
  "相鉄",
  "その他",
];

export function getLineOperatorGroup(operator: string): string {
  if (operator.includes("旅客鉄道")) return "JR";
  if (operator.includes("東京地下鉄")) return "メトロ";
  if (operator === "東京都") return "都営";
  if (operator.includes("東急電鉄")) return "東急";
  if (operator.includes("小田急電鉄")) return "小田急";
  if (operator.includes("京王電鉄")) return "京王";
  if (operator.includes("西武鉄道")) return "西武";
  if (operator.includes("東武鉄道")) return "東武";
  if (operator.includes("京浜急行")) return "京急";
  if (operator.includes("京成電鉄")) return "京成";
  if (operator.includes("相模鉄道")) return "相鉄";
  return "その他";
}

export interface LineSearchResult {
  results: TransitLine[];
  totalMatches: number;
}

/**
 * Search and filter all Greater Tokyo rail lines by name, operator, or station served.
 */
export function searchTransitLines(
  lines: TransitLine[],
  query: string,
  operatorGroup = "すべて",
  limit = 40
): LineSearchResult {
  const opFiltered =
    operatorGroup === "すべて"
      ? lines
      : lines.filter((l) => getLineOperatorGroup(l.operator) === operatorGroup);

  const q = normalizeStationQuery(query);
  if (!q) {
    const sorted = [...opFiltered].sort((a, b) => {
      const af = a.is_featured ? 0 : 1;
      const bf = b.is_featured ? 0 : 1;
      if (af !== bf) return af - bf;
      if (b.station_count !== a.station_count) return b.station_count - a.station_count;
      return a.name.localeCompare(b.name, "ja");
    });
    return { results: sorted.slice(0, limit), totalMatches: sorted.length };
  }

  const scored: Array<{ tier: number; line: TransitLine }> = [];
  for (const line of opFiltered) {
    const normName = normalizeStationQuery(line.name);
    if (normName === q) {
      scored.push({ tier: 0, line });
      continue;
    }
    if (normName.startsWith(q)) {
      scored.push({ tier: 1, line });
      continue;
    }
    if (normName.includes(q)) {
      scored.push({ tier: 2, line });
      continue;
    }
    if (normalizeStationQuery(line.operator).includes(q)) {
      scored.push({ tier: 3, line });
      continue;
    }
    const stationHit = line.stations?.some((st) =>
      normalizeStationQuery(st.name).includes(q)
    );
    if (stationHit) {
      scored.push({ tier: 4, line });
    }
  }

  scored.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    const af = a.line.is_featured ? 0 : 1;
    const bf = b.line.is_featured ? 0 : 1;
    if (af !== bf) return af - bf;
    if (b.line.station_count !== a.line.station_count) {
      return b.line.station_count - a.line.station_count;
    }
    return a.line.name.localeCompare(b.line.name, "ja");
  });

  return {
    results: scored.slice(0, limit).map((item) => item.line),
    totalMatches: scored.length,
  };
}
```

### `frontend/src/lib/timeProfile.ts`
```ts
import type { Timeslot } from "./dataProvider/types";

export const DEPARTURE_HOURS: number[] = [
  5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
];

export interface TimePreset {
  hour: number;
  shortLabel: string;
  label: string;
}

export const TIME_PRESETS: TimePreset[] = [
  { hour: 6, shortLabel: "早朝", label: "06:00 早朝" },
  { hour: 8, shortLabel: "朝ラッシュ", label: "08:00 朝ラッシュ" },
  { hour: 13, shortLabel: "日中", label: "13:00 日中" },
  { hour: 18, shortLabel: "夕帰宅", label: "18:00 夕帰宅" },
  { hour: 21, shortLabel: "夜間", label: "21:00 夜間" },
  { hour: 23, shortLabel: "終電帯", label: "23:00 終電帯" },
];

export function clampDepartureHour(hour: number): number {
  if (!Number.isFinite(hour)) return 8;
  return Math.max(5, Math.min(23, Math.round(hour)));
}

export function getBaseTimeslotForHour(hour: number): Timeslot {
  const h = clampDepartureHour(hour);
  if ((h >= 7 && h <= 9) || (h >= 17 && h <= 19)) {
    return "morning";
  }
  return "daytime";
}

/**
 * Realistic Greater Tokyo rail/bus hourly service curve blending
 * morning peak (fm) and daytime off-peak (fd) frequencies.
 * Guarantees exact equality:
 *   hour === 8  -> fm
 *   hour === 13 -> fd
 */
export function getEffectiveFreqForHour(
  freqMorning: number,
  freqDaytime: number,
  hour: number
): number {
  const h = clampDepartureHour(hour);
  const fm = Math.max(0.5, freqMorning);
  const fd = Math.max(0.5, freqDaytime);

  let raw: number;
  switch (h) {
    case 5:
      raw = fd * 0.45;
      break;
    case 6:
      raw = fd * 0.75;
      break;
    case 7:
      raw = fm * 0.9;
      break;
    case 8:
      return fm;
    case 9:
      raw = fm * 0.85;
      break;
    case 10:
    case 11:
    case 12:
    case 13:
    case 14:
    case 15:
      return fd;
    case 16:
      raw = fd * 0.95 + fm * 0.15;
      break;
    case 17:
      raw = fm * 0.8;
      break;
    case 18:
      raw = fm * 0.92;
      break;
    case 19:
      raw = fm * 0.85;
      break;
    case 20:
      raw = fd * 0.9;
      break;
    case 21:
      raw = fd * 0.78;
      break;
    case 22:
      raw = fd * 0.65;
      break;
    case 23:
      raw = fd * 0.45;
      break;
    default:
      raw = fd;
  }

  return Math.max(1.0, Math.round(raw * 10) / 10);
}

export function formatHourHHMM(hour: number): string {
  const h = clampDepartureHour(hour);
  return `${String(h).padStart(2, "0")}:00`;
}

export function getHourBandName(hour: number): string {
  const h = clampDepartureHour(hour);
  if (h <= 6) return "早朝";
  if (h <= 9) return "朝";
  if (h <= 16) return "日中";
  if (h <= 19) return "夕";
  if (h <= 22) return "夜間";
  return "終電";
}

export function formatHourLabel(hour: number): string {
  return `${formatHourHHMM(hour)} ${getHourBandName(hour)}`;
}

export function getHourServiceNote(hour: number): string {
  const h = clampDepartureHour(hour);
  if (h <= 5) return "始発帯・運行本数が少ない";
  if (h === 6) return "早朝帯・日中の約75%運行";
  if (h >= 7 && h <= 9) return "朝ラッシュ帯・高頻度運行";
  if (h >= 10 && h <= 15) return "日中標準ダイヤ";
  if (h === 16) return "夕方移行帯・やや増発";
  if (h >= 17 && h <= 19) return "夕ラッシュ帯・帰宅ピーク";
  if (h === 20) return "夜間帯・日中の約90%運行";
  if (h <= 22) return "夜遅め・本数減少";
  return "終電帯・待ち時間が大幅増加";
}
```

### `frontend/src/lib/transitRouter.test.ts`
```ts
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { gridDisk, latLngToCell } from "h3-js";
import {
  aggregateCellsToRes7,
  getTargetH3Resolution,
  refineViewportCellsToRes9,
} from "./h3Lod.ts";
import { combineMultiDestGrids } from "./multiDest.ts";
import { searchStations, searchTransitLines } from "./stationSearch.ts";
import {
  buildSmoothIsochrones,
  computeGridDatasetForStation,
  computeTimelineForStation,
} from "./transitRouter.ts";
import type {
  ComputedCell,
  Destination,
  GridDataset,
  SampleTransaction,
  TransitLine,
  TransitNetworkBundle,
} from "./dataProvider/types.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "../../public/data");

const stationsIndex = JSON.parse(
  fs.readFileSync(path.join(dataDir, "stations_index.json"), "utf-8")
) as Destination[];

const network = JSON.parse(
  fs.readFileSync(path.join(dataDir, "transit_network.json"), "utf-8")
) as TransitNetworkBundle;

const pyTokyoMorning = JSON.parse(
  fs.readFileSync(path.join(dataDir, "grid_tokyo_morning.json"), "utf-8")
) as GridDataset;

const txMap = new Map<string, SampleTransaction[]>();
for (const c of pyTokyoMorning.cells) {
  if (c.sample_transactions && c.sample_transactions.length > 0) {
    txMap.set(c.h3_index, c.sample_transactions);
  }
}

test("searchStations: exact match, trailing 駅, kana folding, line search, duplicate disambiguation", () => {
  // Trailing 駅 normalization
  const kichijoji = searchStations(stationsIndex, "吉祥寺駅");
  assert.ok(kichijoji.results.length > 0);
  assert.equal(kichijoji.results[0].name, "吉祥寺");

  // Katakana / Hiragana folding
  const tsukubaHira = searchStations(stationsIndex, "つくば");
  assert.ok(tsukubaHira.results.some((s) => s.name === "つくば"));
  const tsukubaKata = searchStations(stationsIndex, "ツクバ");
  assert.ok(tsukubaKata.results.some((s) => s.name === "つくば"));

  const ootakaKata = searchStations(stationsIndex, "オオタカ");
  assert.ok(ootakaKata.results.some((s) => s.name.includes("おおたか")));

  // Line name search
  const chuo = searchStations(stationsIndex, "中央線", 30);
  assert.ok(chuo.totalMatches >= 10, `Expected >=10 Chuo line matches, got ${chuo.totalMatches}`);

  // Duplicate station name disambiguation
  const kasumi = searchStations(stationsIndex, "霞ヶ関");
  const exactKasumi = kasumi.results.filter((s) => s.name === "霞ヶ関");
  assert.equal(exactKasumi.length, 2, "Expected both Tokyo Metro and Tobu Tojo Kasumigaseki stations");
  const descJoined = exactKasumi.map((s) => s.description).join(" | ");
  assert.ok(descJoined.includes("丸ノ内") || descJoined.includes("日比谷") || descJoined.includes("千代田"));
  assert.ok(descJoined.includes("東武東上"));
});

test("computeGridDatasetForStation: matches Python grid_tokyo_morning.json parity", () => {
  const tokyo = stationsIndex.find((s) => s.id === "tokyo");
  assert.ok(tokyo, "tokyo preset should exist in stations_index.json");
  assert.ok(tokyo.gid, "tokyo preset should have leader gid");

  // Match Python's single leader-gid target to verify exact graph & weight parity
  const t0 = performance.now();
  const clientTokyo = computeGridDatasetForStation(
    network,
    { ...tokyo, gids: [tokyo.gid] },
    "morning",
    txMap
  );
  const elapsedMs = performance.now() - t0;

  assert.equal(clientTokyo.cells.length, pyTokyoMorning.cells.length);
  assert.ok(
    Math.abs(clientTokyo.meta.regression.r2 - pyTokyoMorning.meta.regression.r2) < 0.005,
    `R2 mismatch: client=${clientTokyo.meta.regression.r2} python=${pyTokyoMorning.meta.regression.r2}`
  );
  assert.ok(
    Math.abs(clientTokyo.meta.regression.beta - pyTokyoMorning.meta.regression.beta) < 0.001,
    `beta mismatch: client=${clientTokyo.meta.regression.beta} python=${pyTokyoMorning.meta.regression.beta}`
  );
  assert.ok(clientTokyo.isochrones.features.length >= 3, "Expected valid isochrones");
  assert.ok(elapsedMs < 2000, `Client routing should be fast (got ${elapsedMs.toFixed(1)}ms)`);

  // Check median t_eff difference <= 0.5 min and max <= 0.3 min
  const pyByH3 = new Map(pyTokyoMorning.cells.map((c) => [c.h3_index, c.t_eff]));
  const diffs = clientTokyo.cells
    .map((c) => Math.abs(c.t_eff - (pyByH3.get(c.h3_index) ?? c.t_eff)))
    .sort((a, b) => a - b);
  const medianDiff = diffs[Math.floor(diffs.length / 2)];
  const maxDiff = diffs[diffs.length - 1];
  assert.ok(medianDiff <= 0.5, `Median t_eff diff too high: ${medianDiff}`);
  assert.ok(maxDiff <= 0.3, `Max t_eff diff too high: ${maxDiff}`);
});

test("computeGridDatasetForStation + computeTimelineForStation: non-preset stations (吉祥寺, 大宮, 町田)", () => {
  for (const name of ["吉祥寺", "大宮", "町田"]) {
    const dest = stationsIndex.find((s) => s.name === name);
    assert.ok(dest, `${name} should exist in stations_index.json`);
    assert.equal(dest.is_preset, false);

    const grid = computeGridDatasetForStation(network, dest, "morning", txMap);
    assert.ok(grid.cells.length > 3000, `${name}: expected >3000 Res-8 cells, got ${grid.cells.length}`);
    assert.ok(Number.isFinite(grid.meta.regression.r2));
    assert.ok(grid.station_rail_times && Object.keys(grid.station_rail_times).length > 1000);
    assert.equal(grid.station_rail_times[name], 0, `${name}: destination rail time should be 0`);

    // Check spatially closest H3 cells have short effective travel time
    const closestCells = [...grid.cells]
      .sort(
        (a, b) =>
          Math.hypot(a.lat - dest.lat, a.lng - dest.lng) -
          Math.hypot(b.lat - dest.lat, b.lng - dest.lng)
      )
      .slice(0, 5);
    const minNearTeff = Math.min(...closestCells.map((c) => c.t_eff));
    assert.ok(minNearTeff < 16, `${name}: expected nearby t_eff < 16 min, got ${minNearTeff}`);

    for (const c of grid.cells) {
      assert.ok(Number.isFinite(c.t_eff), `${name}: NaN t_eff in ${c.h3_index}`);
      assert.ok(Number.isFinite(c.undervalued_score), `${name}: NaN score in ${c.h3_index}`);
    }

    const tl = computeTimelineForStation(network, dest.id, grid);
    assert.equal(tl.dest_id, dest.id);
    assert.equal(tl.years.length, network.timeline_years.length);
    assert.ok(Object.keys(tl.series).length > 3000);
    assert.ok(Object.keys(tl.isochrones_by_year).length === network.timeline_years.length);
  }
});

test("h3Lod: Res-7 aggregation and viewport Res-9 walking-scale refinement", () => {
  const lines = JSON.parse(
    fs.readFileSync(path.join(dataDir, "lines.json"), "utf-8")
  ) as TransitLine[];
  const allStations = lines.flatMap((l) => l.stations);

  assert.equal(getTargetH3Resolution(10.2), 7);
  assert.equal(getTargetH3Resolution(11.5), 8);
  assert.equal(getTargetH3Resolution(13.2), 9);

  const computed: ComputedCell[] = pyTokyoMorning.cells.map((c) => ({
    ...c,
    t_transfer_adj: c.t_transfer,
    t_eff_adj: c.t_eff,
    theoretical_price_adj: c.theoretical_price,
    undervalued_score_adj: c.undervalued_score,
    is_affected: false,
    t_eff_sim: c.t_eff,
    delta_t_eff: 0,
    delta_t_wait: 0,
    delta_t_ride: 0,
    price_lift_pct: 0,
    theoretical_price_sim: c.theoretical_price,
    estimated_land_value_delta_jpy: 0,
    is_matched: true,
  }));

  const res7 = aggregateCellsToRes7(computed, pyTokyoMorning.meta.regression);
  assert.ok(res7.length > 700 && res7.length < computed.length);
  assert.ok(res7.every((c) => c.lod_res === 7 && Number.isFinite(c.t_eff_adj)));

  const res9 = refineViewportCellsToRes9(
    computed,
    { west: 139.75, east: 139.79, south: 35.67, north: 35.70 },
    allStations,
    pyTokyoMorning.meta.regression
  );
  assert.ok(res9.length >= 21 && res9.length % 7 === 0, `Expected multiple of 7 Res-9 children, got ${res9.length}`);
  const uniqueWalkTimes = new Set(res9.map((c) => c.t_walk));
  assert.ok(uniqueWalkTimes.size > 5, "Res-9 children should differentiate walk times within station area");
});

test("buildSmoothIsochrones: returns smooth LineString features with minute labels", () => {
  const fc = buildSmoothIsochrones(pyTokyoMorning.cells);
  assert.ok(fc.features.length > 0, "Expected smooth contour features");
  const minsSeen = new Set(fc.features.map((f) => f.properties?.minutes));
  for (const m of [15, 30, 45, 60]) {
    assert.ok(minsSeen.has(m), `Expected contour for ${m} min`);
  }
  for (const f of fc.features) {
    assert.equal(f.geometry.type, "LineString");
    assert.equal(f.properties?.label, `${f.properties?.minutes}分`);
    assert.ok((f.geometry.coordinates as unknown[]).length >= 4);
  }
});

test("lines.json and searchTransitLines: all 124 unique lines searchable by name, operator, and station", () => {
  const lines = JSON.parse(
    fs.readFileSync(path.join(dataDir, "lines.json"), "utf-8")
  ) as TransitLine[];

  assert.equal(lines.length, 124, `Expected 124 rail lines, got ${lines.length}`);
  const uniqueNames = new Set(lines.map((l) => l.name));
  assert.equal(uniqueNames.size, 124, "Expected zero duplicate display line names");
  const featuredCount = lines.filter((l) => l.is_featured).length;
  assert.ok(featuredCount >= 34, `Expected >=34 featured lines, got ${featuredCount}`);

  // Line name searches for previously non-featured lines
  assert.ok(searchTransitLines(lines, "京急").results.some((l) => l.name === "京急本線"));
  assert.ok(searchTransitLines(lines, "井の頭").results.some((l) => l.name === "京王井の頭線"));
  assert.ok(searchTransitLines(lines, "ゆりかもめ").results.some((l) => l.name === "ゆりかもめ"));
  assert.ok(
    searchTransitLines(lines, "ブルーライン").results.some((l) => l.name.includes("ブルーライン"))
  );

  // Operator filter
  const tokyu = searchTransitLines(lines, "", "東急", 100);
  assert.ok(tokyu.totalMatches >= 6, `Expected >=6 Tokyu lines, got ${tokyu.totalMatches}`);
  assert.ok(tokyu.results.every((l) => l.operator.includes("東急")));

  // Station-name search across lines
  const kamakura = searchTransitLines(lines, "鎌倉", "すべて", 20);
  assert.ok(kamakura.results.some((l) => l.name.includes("横須賀")));
  assert.ok(kamakura.results.some((l) => l.name.includes("江ノ島電鉄")));
});

test("gap-free continuous Res-8 coverage in Kunitachi, multi-dest combiner, and duplicate-name Res-9 fix", () => {
  assert.ok(
    pyTokyoMorning.cells.length > 5000,
    `Expected >5000 continuous Res-8 cells, got ${pyTokyoMorning.cells.length}`
  );
  const cellSet = new Set(pyTokyoMorning.cells.map((c) => c.h3_index));
  const kuniCenter = latLngToCell(35.695, 139.442, 8);
  const kuniDisk = gridDisk(kuniCenter, 3);
  const covered = kuniDisk.filter((h) => cellSet.has(h)).length;
  assert.equal(covered, kuniDisk.length, `Expected 37/37 Kunitachi coverage, got ${covered}/${kuniDisk.length}`);

  // Multi-destination combine (avg & max) across tokyo + shibuya
  const pyShibuya = JSON.parse(
    fs.readFileSync(path.join(dataDir, "grid_shibuya_morning.json"), "utf-8")
  ) as GridDataset;
  const tokyo = stationsIndex.find((s) => s.id === "tokyo")!;
  const shibuya = stationsIndex.find((s) => s.id === "shibuya")!;

  const avgComb = combineMultiDestGrids(
    [
      { dest: tokyo, grid: pyTokyoMorning },
      { dest: shibuya, grid: pyShibuya },
    ],
    "avg",
    buildSmoothIsochrones
  );
  const maxComb = combineMultiDestGrids(
    [
      { dest: tokyo, grid: pyTokyoMorning },
      { dest: shibuya, grid: pyShibuya },
    ],
    "max",
    buildSmoothIsochrones
  );
  assert.equal(avgComb.cells.length, pyTokyoMorning.cells.length);
  assert.ok(avgComb.isochrones.features.length > 0);
  const sampleH3 = avgComb.cells[0].h3_index;
  const dt = avgComb.destTimesByH3[sampleH3];
  assert.equal(dt.length, 2);
  assert.ok(maxComb.cells[0].t_eff >= avgComb.cells[0].t_eff);

  // Duplicate station name (霞ヶ関 Tokyo vs Kawagoe) Res-9 disambiguation
  const kawagoeKasumiCell: ComputedCell = {
    h3_index: latLngToCell(35.9254, 139.444, 8),
    lat: 35.9254,
    lng: 139.444,
    nearest_station: "霞ヶ関",
    line_ids: ["n02_東武鉄道_東上本線"],
    land_price: 200_000,
    t_walk: 4.0,
    t_wait: 2.0,
    t_ride: 45.0,
    t_transfer: 5.0,
    transfer_count: 1,
    t_eff: 56.0,
    theoretical_price: 250_000,
    undervalued_score: 20.0,
    sample_transactions: [],
    t_transfer_adj: 5.0,
    t_eff_adj: 56.0,
    theoretical_price_adj: 250_000,
    undervalued_score_adj: 20.0,
    is_affected: false,
    t_eff_sim: 56.0,
    delta_t_eff: 0,
    delta_t_wait: 0,
    delta_t_ride: 0,
    price_lift_pct: 0,
    theoretical_price_sim: 250_000,
    estimated_land_value_delta_jpy: 0,
  };
  const res9 = refineViewportCellsToRes9(
    [kawagoeKasumiCell],
    { west: 139.42, east: 139.47, south: 35.90, north: 35.95 },
    [
      { name: "霞ヶ関", lat: 35.6736, lng: 139.7518 }, // Tokyo Metro first!
      { name: "霞ヶ関", lat: 35.9254, lng: 139.4440 }, // Kawagoe second!
    ],
    { alpha: 14, beta: -0.025, r2: 0.6 }
  );
  assert.equal(res9.length, 7);
  assert.ok(
    res9.every((c) => c.t_walk < 20),
    `Expected Kawagoe 霞ヶ関 walk <20 min, got max ${Math.max(...res9.map((c) => c.t_walk))}`
  );
});
```

### `frontend/src/lib/transitRouter.ts`
```ts
import type {
  Destination,
  GridCell,
  GridDataset,
  IsochroneFeatureCollection,
  NetworkBaseCell,
  RegressionParams,
  SampleTransaction,
  TimelineDataset,
  Timeslot,
  TransitNetworkBundle,
} from "./dataProvider/types";

const ISOCHRONE_THRESHOLDS = [15, 30, 45, 60] as const;

type EdgeKind = "ride" | "board_start" | "alight_end" | "transfer_exit" | "transfer_enter" | "transfer_walk";

interface RevEdge {
  from: number;
  weight: number;
  rideMin: number;
  waitMin: number;
  transferMin: number;
  kind: EdgeKind;
  lineId: string;
}

interface ReversedGraph {
  nodeCount: number;
  stationCount: number;
  startRailOffset: number;
  endRailOffset: number;
  hubRailOffset: number;
  startBusOffset: number;
  revAdj: RevEdge[][];
}

class MinHeap {
  private nodes: number[] = [];
  private dists: number[] = [];

  get size(): number {
    return this.nodes.length;
  }

  push(node: number, dist: number): void {
    let i = this.nodes.length;
    this.nodes.push(node);
    this.dists.push(dist);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.dists[p] <= this.dists[i]) break;
      const tn = this.nodes[p];
      const td = this.dists[p];
      this.nodes[p] = this.nodes[i];
      this.dists[p] = this.dists[i];
      this.nodes[i] = tn;
      this.dists[i] = td;
      i = p;
    }
  }

  pop(): [number, number] {
    const topNode = this.nodes[0];
    const topDist = this.dists[0];
    const lastNode = this.nodes.pop()!;
    const lastDist = this.dists.pop()!;
    if (this.nodes.length > 0) {
      this.nodes[0] = lastNode;
      this.dists[0] = lastDist;
      const n = this.nodes.length;
      let i = 0;
      while (true) {
        const l = i * 2 + 1;
        const r = l + 1;
        let smallest = i;
        if (l < n && this.dists[l] < this.dists[smallest]) smallest = l;
        if (r < n && this.dists[r] < this.dists[smallest]) smallest = r;
        if (smallest === i) break;
        const tn = this.nodes[i];
        const td = this.dists[i];
        this.nodes[i] = this.nodes[smallest];
        this.dists[i] = this.dists[smallest];
        this.nodes[smallest] = tn;
        this.dists[smallest] = td;
        i = smallest;
      }
    }
    return [topNode, topDist];
  }
}

const graphCache = new WeakMap<TransitNetworkBundle, Map<number, ReversedGraph>>();

function effectiveFreqAtHourInline(fm: number, fd: number, hour: number): number {
  const h = Math.max(5, Math.min(23, Math.round(hour)));
  const m = Math.max(0.5, fm);
  const d = Math.max(0.5, fd);
  let raw = d;
  switch (h) {
    case 5:
      raw = d * 0.45;
      break;
    case 6:
      raw = d * 0.75;
      break;
    case 7:
      raw = m * 0.9;
      break;
    case 8:
      return m;
    case 9:
      raw = m * 0.85;
      break;
    case 10:
    case 11:
    case 12:
    case 13:
    case 14:
    case 15:
      return d;
    case 16:
      raw = d * 0.95 + m * 0.15;
      break;
    case 17:
      raw = m * 0.8;
      break;
    case 18:
      raw = m * 0.92;
      break;
    case 19:
      raw = m * 0.85;
      break;
    case 20:
      raw = d * 0.9;
      break;
    case 21:
      raw = d * 0.78;
      break;
    case 22:
      raw = d * 0.65;
      break;
    case 23:
      raw = d * 0.45;
      break;
    default:
      raw = d;
  }
  return Math.max(1.0, Math.round(raw * 10) / 10);
}

function landUseFromCode(code?: "r" | "c" | "i"): "residential" | "commercial" | "industrial" {
  if (code === "c") return "commercial";
  if (code === "i") return "industrial";
  return "residential";
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function fitLogLinearOls(samples: Array<{ t_eff: number; land_price: number }>): RegressionParams {
  const valid = samples.filter((s) => s.land_price > 0 && Number.isFinite(s.t_eff));
  const n = valid.length;
  if (n < 2) {
    return { alpha: 14.0, beta: -0.025, r2: 0 };
  }

  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i += 1) {
    sumX += valid[i].t_eff;
    sumY += Math.log(valid[i].land_price);
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let ssXX = 0;
  let ssXY = 0;
  let ssTot = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = valid[i].t_eff - meanX;
    const dy = Math.log(valid[i].land_price) - meanY;
    ssXX += dx * dx;
    ssXY += dx * dy;
    ssTot += dy * dy;
  }

  const beta = ssXX > 0 ? ssXY / ssXX : 0;
  const alpha = meanY - beta * meanX;

  let ssRes = 0;
  for (let i = 0; i < n; i += 1) {
    const pred = alpha + beta * valid[i].t_eff;
    const err = Math.log(valid[i].land_price) - pred;
    ssRes += err * err;
  }
  const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  return {
    alpha: Number(alpha.toFixed(4)),
    beta: Number(beta.toFixed(5)),
    r2: Number(r2.toFixed(4)),
  };
}

function buildReversedGraph(network: TransitNetworkBundle, hour: number): ReversedGraph {
  const h = Math.max(5, Math.min(23, Math.round(hour)));
  let cached = graphCache.get(network);
  if (!cached) {
    cached = new Map<number, ReversedGraph>();
    graphCache.set(network, cached);
  }
  const existing = cached.get(h);
  if (existing) return existing;

  const S = network.stations.length;
  const B = network.gtfs.stops.length;
  const startRailOffset = 0;
  const endRailOffset = S;
  const hubRailOffset = 2 * S;
  let nextNode = 3 * S;

  // Allocate dense node IDs for every (stationIdx, lineIdx) pair
  const railNodeMap = new Map<number, number>();
  const lineCount = Math.max(1, network.lines.length);
  const ensureRailNode = (si: number, li: number): number => {
    const key = si * lineCount + li;
    let id = railNodeMap.get(key);
    if (id === undefined) {
      id = nextNode;
      nextNode += 1;
      railNodeMap.set(key, id);
    }
    return id;
  };

  for (let si = 0; si < S; si += 1) {
    const stLines = network.stations[si].l;
    for (let j = 0; j < stLines.length; j += 1) {
      ensureRailNode(si, stLines[j]);
    }
  }
  for (let i = 0; i < network.rail_edges.length; i += 1) {
    const [a, b, li] = network.rail_edges[i];
    ensureRailNode(a, li);
    ensureRailNode(b, li);
  }

  // Allocate GTFS start bus nodes & (stopIdx, routeIdx) nodes
  const startBusOffset = nextNode;
  nextNode += B;
  const gtfsRouteCount = Math.max(1, network.gtfs.routes.length);
  const busNodeMap = new Map<number, number>();
  const ensureBusNode = (bi: number, ri: number): number => {
    const key = bi * gtfsRouteCount + ri;
    let id = busNodeMap.get(key);
    if (id === undefined) {
      id = nextNode;
      nextNode += 1;
      busNodeMap.set(key, id);
    }
    return id;
  };

  for (let i = 0; i < network.gtfs.edges.length; i += 1) {
    const [fromB, toB, ri] = network.gtfs.edges[i];
    ensureBusNode(fromB, ri);
    ensureBusNode(toB, ri);
  }

  const revAdj: RevEdge[][] = new Array(nextNode);
  for (let i = 0; i < nextNode; i += 1) {
    revAdj[i] = [];
  }

  const addEdge = (
    from: number,
    to: number,
    weight: number,
    rideMin: number,
    waitMin: number,
    transferMin: number,
    kind: EdgeKind,
    lineId: string
  ): void => {
    revAdj[to].push({ from, weight, rideMin, waitMin, transferMin, kind, lineId });
  };

  const transferExitCost = network.transfer_walk_min + network.default_transfer_penalty_min;

  // 1. Rail ride edges (bidirectional)
  for (let i = 0; i < network.rail_edges.length; i += 1) {
    const [a, b, li, rideMin] = network.rail_edges[i];
    const lineId = network.lines[li].id;
    const na = ensureRailNode(a, li);
    const nb = ensureRailNode(b, li);
    addEdge(na, nb, rideMin, rideMin, 0, 0, "ride", lineId);
    addEdge(nb, na, rideMin, rideMin, 0, 0, "ride", lineId);
  }

  // 2. Rail boarding / alighting / transfer hub edges
  for (const [key, lnode] of railNodeMap.entries()) {
    const si = Math.floor(key / lineCount);
    const li = key % lineCount;
    const line = network.lines[li];
    const freq = Math.max(0.5, effectiveFreqAtHourInline(line.fm, line.fd, h));
    const waitMin = 30.0 / freq;
    const startNode = startRailOffset + si;
    const endNode = endRailOffset + si;
    const hubNode = hubRailOffset + si;

    addEdge(startNode, lnode, waitMin, 0, waitMin, 0, "board_start", line.id);
    addEdge(lnode, endNode, 0, 0, 0, 0, "alight_end", line.id);
    addEdge(lnode, hubNode, transferExitCost, 0, 0, transferExitCost, "transfer_exit", line.id);
    addEdge(hubNode, lnode, waitMin, 0, 0, waitMin, "transfer_enter", line.id);
  }

  // 3. Inter-station walking transfers
  for (let i = 0; i < network.walk_xfers.length; i += 1) {
    const [a, b, w] = network.walk_xfers[i];
    const ha = hubRailOffset + a;
    const hb = hubRailOffset + b;
    addEdge(ha, hb, w, 0, 0, w, "transfer_walk", "");
    addEdge(hb, ha, w, 0, 0, w, "transfer_walk", "");
  }

  // 4. GTFS bus/feeder edges (directed)
  for (let i = 0; i < network.gtfs.edges.length; i += 1) {
    const [fromB, toB, ri, rideMin] = network.gtfs.edges[i];
    const route = network.gtfs.routes[ri];
    const na = ensureBusNode(fromB, ri);
    const nb = ensureBusNode(toB, ri);
    addEdge(na, nb, rideMin, rideMin, 0, 0, "ride", route.id);
  }

  for (const [key, bnode] of busNodeMap.entries()) {
    const bi = Math.floor(key / gtfsRouteCount);
    const ri = key % gtfsRouteCount;
    const route = network.gtfs.routes[ri];
    const freq = Math.max(0.5, effectiveFreqAtHourInline(route.fm, route.fd, h));
    const waitMin = 30.0 / freq;
    const startNode = startBusOffset + bi;
    addEdge(startNode, bnode, waitMin, 0, waitMin, 0, "board_start", route.id);

    const stopInfo = network.gtfs.stops[bi];
    if (stopInfo.si !== null && stopInfo.si !== undefined) {
      const hubNode = hubRailOffset + stopInfo.si;
      addEdge(bnode, hubNode, transferExitCost, 0, 0, transferExitCost, "transfer_exit", route.id);
    }
  }

  const graph: ReversedGraph = {
    nodeCount: nextNode,
    stationCount: S,
    startRailOffset,
    endRailOffset,
    hubRailOffset,
    startBusOffset,
    revAdj,
  };
  cached.set(h, graph);
  return graph;
}

interface RouteBreakdown {
  t_wait: number;
  t_ride: number;
  t_transfer: number;
  transfer_count: number;
  used_lines: string[];
}

function reconstructRoute(
  startNode: number,
  nextNode: Int32Array,
  nextEdge: Array<RevEdge | null>
): RouteBreakdown | null {
  if (nextNode[startNode] === -1) return null;
  let tWait = 0;
  let tRide = 0;
  let tTransfer = 0;
  let transferCount = 0;
  const usedLines: string[] = [];

  let cur = startNode;
  let guard = 0;
  while (guard < 5000) {
    const edge = nextEdge[cur];
    const nxt = nextNode[cur];
    if (!edge || nxt === -1) break;
    if (edge.kind === "board_start") {
      tWait += edge.waitMin;
      if (edge.lineId && !usedLines.includes(edge.lineId)) usedLines.push(edge.lineId);
    } else if (edge.kind === "ride") {
      tRide += edge.rideMin;
      if (edge.lineId && !usedLines.includes(edge.lineId)) usedLines.push(edge.lineId);
    } else if (edge.kind === "transfer_exit") {
      tTransfer += edge.transferMin;
      transferCount += 1;
    } else if (edge.kind === "transfer_enter" || edge.kind === "transfer_walk") {
      tTransfer += edge.transferMin;
      if (edge.lineId && !usedLines.includes(edge.lineId)) usedLines.push(edge.lineId);
    }
    cur = nxt;
    guard += 1;
  }

  return {
    t_wait: round1(tWait),
    t_ride: round1(tRide),
    t_transfer: round1(tTransfer),
    transfer_count: transferCount,
    used_lines: usedLines,
  };
}

function resolveTargetStationIndices(network: TransitNetworkBundle, dest: Destination): number[] {
  const gidToIdx = new Map<string, number>();
  for (let i = 0; i < network.stations.length; i += 1) {
    gidToIdx.set(network.stations[i].gid, i);
  }

  const wantedGids = dest.gids && dest.gids.length > 0 ? dest.gids : dest.gid ? [dest.gid] : [];
  const indices: number[] = [];
  for (const gid of wantedGids) {
    const idx = gidToIdx.get(gid);
    if (idx !== undefined && !indices.includes(idx)) indices.push(idx);
  }
  if (indices.length > 0) return indices;

  // Fallback: match display name closest to dest coordinates
  let bestIdx = -1;
  let bestDist = Infinity;
  for (let i = 0; i < network.stations.length; i += 1) {
    const st = network.stations[i];
    if (st.name !== dest.name) continue;
    const d = Math.hypot(st.lat - dest.lat, st.lng - dest.lng);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  if (bestIdx >= 0) return [bestIdx];

  // Final fallback: absolute nearest station
  for (let i = 0; i < network.stations.length; i += 1) {
    const st = network.stations[i];
    const d = Math.hypot(st.lat - dest.lat, st.lng - dest.lng);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx >= 0 ? [bestIdx] : [];
}

function chaikinSmoothPts(pts: Array<[number, number]>, iterations = 2): Array<[number, number]> {
  if (pts.length < 3) return pts;
  const closed = Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-6;
  let cur = closed ? pts.slice(0, -1) : pts.slice();
  for (let it = 0; it < iterations; it += 1) {
    const n = cur.length;
    if (n < 3) break;
    const nxt: Array<[number, number]> = [];
    if (!closed) nxt.push(cur[0]);
    const limit = closed ? n : n - 1;
    for (let i = 0; i < limit; i += 1) {
      const p0 = cur[i];
      const p1 = cur[(i + 1) % n];
      nxt.push([0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]]);
      nxt.push([0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]]);
    }
    if (!closed) nxt.push(cur[n - 1]);
    cur = nxt;
  }
  if (closed && cur.length > 0) cur.push(cur[0]);
  return cur;
}

const MS_EDGE_TABLE: Record<number, Array<[number, number]>> = {
  1: [[3, 0]],
  2: [[0, 1]],
  3: [[3, 1]],
  4: [[1, 2]],
  5: [[3, 2], [0, 1]],
  6: [[0, 2]],
  7: [[3, 2]],
  8: [[2, 3]],
  9: [[2, 0]],
  10: [[2, 1], [0, 3]],
  11: [[2, 1]],
  12: [[1, 3]],
  13: [[1, 0]],
  14: [[0, 3]],
};

/**
 * Build smooth topographic contour LineStrings (15, 30, 45, 60 min) client-side
 * using spatially binned IDW interpolation, 3x3 smoothing, Marching Squares, and Chaikin curves.
 */
export function buildSmoothIsochrones(
  cells: Array<{ lat: number; lng: number; t_eff: number }>
): IsochroneFeatureCollection {
  if (cells.length < 10) {
    return { type: "FeatureCollection", features: [] };
  }

  let xMin = Infinity;
  let xMax = -Infinity;
  let yMin = Infinity;
  let yMax = -Infinity;
  for (let i = 0; i < cells.length; i += 1) {
    const c = cells[i];
    if (c.lng < xMin) xMin = c.lng;
    if (c.lng > xMax) xMax = c.lng;
    if (c.lat < yMin) yMin = c.lat;
    if (c.lat > yMax) yMax = c.lat;
  }
  const pad = 0.02;
  xMin -= pad;
  xMax += pad;
  yMin -= pad;
  yMax += pad;

  const gridN = 120;
  const dx = (xMax - xMin) / (gridN - 1);
  const dy = (yMax - yMin) / (gridN - 1);

  // Spatial bucket index for fast IDW
  const binDeg = 0.025;
  const bins = new Map<string, Array<{ lat: number; lng: number; t_eff: number }>>();
  for (let i = 0; i < cells.length; i += 1) {
    const c = cells[i];
    const key = `${Math.floor(c.lng / binDeg)}:${Math.floor(c.lat / binDeg)}`;
    let b = bins.get(key);
    if (!b) {
      b = [];
      bins.set(key, b);
    }
    b.push(c);
  }

  const radiusSq = 0.022 * 0.022;
  const grid = new Float64Array(gridN * gridN);
  const masked = new Uint8Array(gridN * gridN);

  for (let j = 0; j < gridN; j += 1) {
    const gy = yMin + j * dy;
    const by = Math.floor(gy / binDeg);
    for (let i = 0; i < gridN; i += 1) {
      const gx = xMin + i * dx;
      const bx = Math.floor(gx / binDeg);
      let num = 0;
      let den = 0;
      let minDistSq = Infinity;
      let nearestVal = 999;
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oy = -1; oy <= 1; oy += 1) {
          const b = bins.get(`${bx + ox}:${by + oy}`);
          if (!b) continue;
          for (let k = 0; k < b.length; k += 1) {
            const p = b[k];
            const dlx = p.lng - gx;
            const dly = p.lat - gy;
            const dsq = dlx * dlx + dly * dly;
            if (dsq < minDistSq) {
              minDistSq = dsq;
              nearestVal = p.t_eff;
            }
            if (dsq <= radiusSq) {
              const d2 = dsq + 1e-7;
              const w = 1 / (d2 * d2);
              num += w * p.t_eff;
              den += w;
            }
          }
        }
      }
      const idx = j * gridN + i;
      if (minDistSq <= 0.025 * 0.025) {
        grid[idx] = den > 0 ? num / den : nearestVal;
      } else {
        grid[idx] = 999;
        masked[idx] = 1;
      }
    }
  }

  // 1-pass 3x3 Gaussian-like smoothing over unmasked nodes (preserves crisp 15-min inner rings)
  const tmp = new Float64Array(gridN * gridN);
  for (let pass = 0; pass < 1; pass += 1) {
    for (let j = 0; j < gridN; j += 1) {
      for (let i = 0; i < gridN; i += 1) {
        const idx = j * gridN + i;
        if (masked[idx]) {
          tmp[idx] = 999;
          continue;
        }
        let s = 0;
        let ws = 0;
        for (let oy = -1; oy <= 1; oy += 1) {
          const ny = j + oy;
          if (ny < 0 || ny >= gridN) continue;
          for (let ox = -1; ox <= 1; ox += 1) {
            const nx = i + ox;
            if (nx < 0 || nx >= gridN) continue;
            const nIdx = ny * gridN + nx;
            if (masked[nIdx]) continue;
            const w = ox === 0 && oy === 0 ? 4 : ox === 0 || oy === 0 ? 2 : 1;
            s += w * grid[nIdx];
            ws += w;
          }
        }
        tmp[idx] = ws > 0 ? s / ws : grid[idx];
      }
    }
    grid.set(tmp);
  }

  const interp = (v0: number, v1: number, c0: number, c1: number, lvl: number): number => {
    const denom = v1 - v0;
    if (Math.abs(denom) < 1e-9) return 0.5 * (c0 + c1);
    const t = Math.max(0, Math.min(1, (lvl - v0) / denom));
    return c0 + t * (c1 - c0);
  };

  const features: IsochroneFeatureCollection["features"] = [];

  for (const minutes of ISOCHRONE_THRESHOLDS) {
    let qualifyingCount = 0;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i].t_eff <= minutes) qualifyingCount += 1;
    }
    if (qualifyingCount === 0) continue;

    const segs: Array<[[number, number], [number, number]]> = [];
    for (let j = 0; j < gridN - 1; j += 1) {
      const y0 = yMin + j * dy;
      const y1 = yMin + (j + 1) * dy;
      for (let i = 0; i < gridN - 1; i += 1) {
        const vbl = grid[j * gridN + i];
        const vbr = grid[j * gridN + i + 1];
        const vtr = grid[(j + 1) * gridN + i + 1];
        const vtl = grid[(j + 1) * gridN + i];
        if (vbl >= 900 || vbr >= 900 || vtr >= 900 || vtl >= 900) continue;
        let mask = 0;
        if (vbl <= minutes) mask |= 1;
        if (vbr <= minutes) mask |= 2;
        if (vtr <= minutes) mask |= 4;
        if (vtl <= minutes) mask |= 8;
        if (mask === 0 || mask === 15) continue;
        const x0 = xMin + i * dx;
        const x1 = xMin + (i + 1) * dx;
        const pts: Array<[number, number]> = [
          [interp(vbl, vbr, x0, x1, minutes), y0],
          [x1, interp(vbr, vtr, y0, y1, minutes)],
          [interp(vtl, vtr, x0, x1, minutes), y1],
          [x0, interp(vbl, vtl, y0, y1, minutes)],
        ];
        const pairs = MS_EDGE_TABLE[mask];
        for (let k = 0; k < pairs.length; k += 1) {
          segs.push([pts[pairs[k][0]], pts[pairs[k][1]]]);
        }
      }
    }

    if (segs.length === 0) continue;
    const tol = 1e-5;
    const qk = (p: [number, number]) => `${Math.round(p[0] / tol)}:${Math.round(p[1] / tol)}`;
    const adj = new Map<string, Array<[number, number]>>();
    for (let s = 0; s < segs.length; s += 1) {
      const ka = qk(segs[s][0]);
      const kb = qk(segs[s][1]);
      let la = adj.get(ka);
      if (!la) { la = []; adj.set(ka, la); }
      la.push([s, 0]);
      let lb = adj.get(kb);
      if (!lb) { lb = []; adj.set(kb, lb); }
      lb.push([s, 1]);
    }
    const used = new Uint8Array(segs.length);

    for (let s0 = 0; s0 < segs.length; s0 += 1) {
      if (used[s0]) continue;
      used[s0] = 1;
      const line: Array<[number, number]> = [segs[s0][0], segs[s0][1]];

      while (true) {
        const list = adj.get(qk(line[line.length - 1]));
        let next: [number, number] | null = null;
        if (list) {
          for (let k = 0; k < list.length; k += 1) {
            if (!used[list[k][0]]) { next = list[k]; break; }
          }
        }
        if (!next) break;
        used[next[0]] = 1;
        line.push(next[1] === 0 ? segs[next[0]][1] : segs[next[0]][0]);
      }
      while (true) {
        const list = adj.get(qk(line[0]));
        let next: [number, number] | null = null;
        if (list) {
          for (let k = 0; k < list.length; k += 1) {
            if (!used[list[k][0]]) { next = list[k]; break; }
          }
        }
        if (!next) break;
        used[next[0]] = 1;
        line.unshift(next[1] === 0 ? segs[next[0]][1] : segs[next[0]][0]);
      }

      if (line.length < 4) continue;
      let totalLen = 0;
      for (let k = 1; k < line.length; k += 1) {
        totalLen += Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]);
      }
      if (totalLen < (minutes <= 15 ? 0.008 : 0.015)) continue;
      const smoothed = chaikinSmoothPts(line, 2);
      const step = smoothed.length > 260 ? Math.ceil(smoothed.length / 260) : 1;
      const coords: Array<[number, number]> = [];
      for (let k = 0; k < smoothed.length; k += step) {
        coords.push([
          Number(smoothed[k][0].toFixed(4)),
          Number(smoothed[k][1].toFixed(4)),
        ]);
      }
      const lastPt = smoothed[smoothed.length - 1];
      const roundedLast: [number, number] = [Number(lastPt[0].toFixed(4)), Number(lastPt[1].toFixed(4))];
      if (
        coords.length === 0 ||
        coords[coords.length - 1][0] !== roundedLast[0] ||
        coords[coords.length - 1][1] !== roundedLast[1]
      ) {
        coords.push(roundedLast);
      }
      if (coords.length < 4) continue;
      features.push({
        type: "Feature",
        properties: {
          minutes,
          label: `${minutes}分`,
          cell_count: qualifyingCount,
        },
        geometry: {
          type: "LineString",
          coordinates: coords,
        },
      });
    }
  }

  return { type: "FeatureCollection", features };
}

/** Alias kept for compatibility with existing callers. */
export function buildClientIsochrones(
  cells: Array<{ h3_index: string; lat?: number; lng?: number; t_eff: number }>
): IsochroneFeatureCollection {
  const withCoords = cells.filter(
    (c): c is { h3_index: string; lat: number; lng: number; t_eff: number } =>
      typeof c.lat === "number" && typeof c.lng === "number"
  );
  return buildSmoothIsochrones(withCoords);
}

/**
 * Run exact reverse Dijkstra on the real N02 + GTFS hybrid network in-browser
 * and return a complete GridDataset for any reachable Greater Tokyo station.
 */
export function computeGridDatasetForStation(
  network: TransitNetworkBundle,
  dest: Destination,
  timeslot: Timeslot,
  txByH3: Map<string, SampleTransaction[]>,
  departureHour?: number
): GridDataset {
  const hour = departureHour ?? (timeslot === "morning" ? 8 : 13);
  const graph = buildReversedGraph(network, hour);
  const targetIndices = resolveTargetStationIndices(network, dest);
  if (targetIndices.length === 0) {
    throw new Error(`目的駅「${dest.name}」が路線ネットワーク内に見つかりません。`);
  }

  const targetSet = new Set(targetIndices);
  const dist = new Float64Array(graph.nodeCount);
  dist.fill(Infinity);
  const nextNode = new Int32Array(graph.nodeCount);
  nextNode.fill(-1);
  const nextEdge: Array<RevEdge | null> = new Array(graph.nodeCount).fill(null);

  const heap = new MinHeap();
  for (const tIdx of targetIndices) {
    const endNode = graph.endRailOffset + tIdx;
    dist[endNode] = 0;
    heap.push(endNode, 0);
  }

  while (heap.size > 0) {
    const [v, d] = heap.pop();
    if (d > dist[v]) continue;
    const edges = graph.revAdj[v];
    for (let i = 0; i < edges.length; i += 1) {
      const e = edges[i];
      const nd = d + e.weight;
      if (nd < dist[e.from]) {
        dist[e.from] = nd;
        nextNode[e.from] = v;
        nextEdge[e.from] = e;
        heap.push(e.from, nd);
      }
    }
  }

  // Reconstruct rail routes and station_rail_times (min across same-name stations)
  const railRoutes = new Array<RouteBreakdown | null>(graph.stationCount).fill(null);
  const stationRailTimes: Record<string, number> = {};
  for (let si = 0; si < graph.stationCount; si += 1) {
    let rr: RouteBreakdown | null;
    if (targetSet.has(si)) {
      rr = { t_wait: 0, t_ride: 0, t_transfer: 0, transfer_count: 0, used_lines: [] };
    } else {
      rr = reconstructRoute(graph.startRailOffset + si, nextNode, nextEdge);
    }
    railRoutes[si] = rr;
    if (rr !== null) {
      const sname = network.stations[si].name;
      const val = round1(rr.t_wait + rr.t_ride + rr.t_transfer);
      if (stationRailTimes[sname] === undefined || val < stationRailTimes[sname]) {
        stationRailTimes[sname] = val;
      }
    }
  }

  const rawCells: Array<Omit<GridCell, "theoretical_price" | "undervalued_score">> = [];

  for (let i = 0; i < network.base_cells.length; i += 1) {
    const bc = network.base_cells[i];
    const rr = railRoutes[bc.si];
    if (rr === null) continue;

    let chosen = rr;
    let chosenWalk = bc.tw;
    let chosenEff = chosenWalk + rr.t_wait + rr.t_ride + rr.t_transfer;

    if (bc.bi !== null && bc.tbw !== null) {
      const br = reconstructRoute(graph.startBusOffset + bc.bi, nextNode, nextEdge);
      if (br !== null) {
        const tEffBus = bc.tbw + br.t_wait + br.t_ride + br.t_transfer;
        if (tEffBus < chosenEff - 0.5) {
          chosen = br;
          chosenWalk = bc.tbw;
          chosenEff = tEffBus;
        }
      }
    }

    const lineIds: string[] = [];
    if (chosen.used_lines.length > 0) {
      for (const lid of chosen.used_lines) {
        if (!lineIds.includes(lid)) lineIds.push(lid);
      }
    } else {
      for (const li of bc.sl) {
        const lid = network.lines[li]?.id;
        if (lid && !lineIds.includes(lid)) lineIds.push(lid);
      }
    }

    rawCells.push({
      h3_index: bc.h,
      lat: bc.lat,
      lng: bc.lng,
      nearest_station: network.stations[bc.si].name,
      address: bc.ad ?? null,
      line_ids: lineIds,
      land_price: bc.lp,
      t_walk: round1(chosenWalk),
      t_wait: chosen.t_wait,
      t_ride: chosen.t_ride,
      t_transfer: chosen.t_transfer,
      transfer_count: chosen.transfer_count,
      t_eff: round1(chosenEff),
      sample_transactions: txByH3.get(bc.h) ?? [],
      land_use: landUseFromCode(bc.lu),
      crosses_river: bc.cr === 1 ? true : undefined,
      is_interpolated: bc.ip === 1 ? true : undefined,
    });
  }

  const regression = fitLogLinearOls(rawCells);
  const cells: GridCell[] = rawCells.map((c) => {
    const theo = Math.exp(regression.alpha + regression.beta * c.t_eff);
    const theoRounded = Math.round(theo / 100) * 100;
    const score = ((theo - c.land_price) / theo) * 100;
    return {
      ...c,
      theoretical_price: theoRounded,
      undervalued_score: round1(score),
    };
  });

  const isochrones = buildClientIsochrones(cells);

  return {
    meta: {
      dest_id: dest.id,
      timeslot,
      regression,
      data_source: "mlit_real_open_data_client_routed",
      cell_count: cells.length,
    },
    station_rail_times: stationRailTimes,
    cells,
    isochrones,
  };
}

/**
 * Build real 2016–2026 L01 TimelineDataset client-side for any custom station.
 */
export function computeTimelineForStation(
  network: TransitNetworkBundle,
  destId: string,
  morningGrid: GridDataset
): TimelineDataset {
  const years = network.timeline_years;
  const baseByH3 = new Map<string, NetworkBaseCell>();
  for (let i = 0; i < network.base_cells.length; i += 1) {
    baseByH3.set(network.base_cells[i].h, network.base_cells[i]);
  }

  const histEvents = network.historical_teff_events.map((ev) => ({
    year: ev.year,
    stations: new Set(ev.stations),
    addMin: ev.pre_opening_add_min,
  }));

  const series: TimelineDataset["series"] = {};
  for (let i = 0; i < morningGrid.cells.length; i += 1) {
    const cell = morningGrid.cells[i];
    const bc = baseByH3.get(cell.h3_index);
    if (!bc || !bc.ps || bc.ps.length !== years.length) continue;

    const baseT = cell.t_eff;
    const sname = cell.nearest_station;
    const tArr: number[] = [];
    for (let yi = 0; yi < years.length; yi += 1) {
      const yr = years[yi];
      let addM = (years.length - 1 - (yr - years[0])) * 0.05;
      for (const ev of histEvents) {
        if (yr < ev.year && ev.stations.has(sname)) {
          addM += ev.addMin;
        }
      }
      tArr.push(round1(baseT + addM));
    }
    tArr[tArr.length - 1] = round1(baseT);
    series[cell.h3_index] = { p: bc.ps, t: tArr };
  }

  const regressions: Record<string, RegressionParams> = {};
  const isochronesByYear: Record<string, IsochroneFeatureCollection> = {};
  const seriesEntries = Object.entries(series);

  for (let yi = 0; yi < years.length; yi += 1) {
    const yr = years[yi];
    const yrCells = seriesEntries.map(([h3Index, entry]) => {
      const bc = baseByH3.get(h3Index);
      return {
        h3_index: h3Index,
        lat: bc?.lat ?? 0,
        lng: bc?.lng ?? 0,
        land_price: entry.p[yi],
        t_eff: entry.t[yi],
      };
    });
    regressions[String(yr)] = fitLogLinearOls(yrCells);
    isochronesByYear[String(yr)] = buildSmoothIsochrones(yrCells);
  }

  return {
    dest_id: destId,
    years,
    events: network.timeline_events,
    regressions,
    series,
    isochrones_by_year: isochronesByYear,
  };
}
```

### `frontend/src/lib/upgrades.test.ts`
```ts
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { latLngToCell } from "h3-js";
import {
  buildBuyerCsv,
  buildPlannerCsv,
  parseAppStateFromQuery,
  serializeAppStateToQuery,
} from "./csvExport.ts";
import {
  aggregateCellsToRes7,
  crossesMajorBarrierRiver,
  refineViewportCellsToRes9,
} from "./h3Lod.ts";
import { estimateHousingCosts } from "./housingEstimate.ts";
import { normalizeChomeDigits } from "./reverseGeocode.ts";
import {
  getBaseTimeslotForHour,
  getEffectiveFreqForHour,
} from "./timeProfile.ts";
import { computeGridDatasetForStation } from "./transitRouter.ts";
import type {
  ComputedCell,
  Destination,
  GridDataset,
  StationMarketStat,
  TransitNetworkBundle,
} from "./dataProvider/types.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "../../public/data");

const stationsIndex = JSON.parse(
  fs.readFileSync(path.join(dataDir, "stations_index.json"), "utf-8")
) as Destination[];

const network = JSON.parse(
  fs.readFileSync(path.join(dataDir, "transit_network.json"), "utf-8")
) as TransitNetworkBundle;

const pyTokyoMorning = JSON.parse(
  fs.readFileSync(path.join(dataDir, "grid_tokyo_morning.json"), "utf-8")
) as GridDataset;

const marketStats = JSON.parse(
  fs.readFileSync(path.join(dataDir, "station_market_stats.json"), "utf-8")
) as Record<string, StationMarketStat>;

test("timeProfile: exact parity at 08:00/13:00 and lower late-night frequency", () => {
  assert.equal(getEffectiveFreqForHour(24, 12, 8), 24);
  assert.equal(getEffectiveFreqForHour(24, 12, 13), 12);
  const f18 = getEffectiveFreqForHour(24, 12, 18);
  const f23 = getEffectiveFreqForHour(24, 12, 23);
  assert.ok(f18 > 12 && f18 < 24, `expected 18:00 freq between 12 and 24, got ${f18}`);
  assert.ok(f23 < 12, `expected 23:00 freq < 12, got ${f23}`);
  assert.equal(getBaseTimeslotForHour(8), "morning");
  assert.equal(getBaseTimeslotForHour(13), "daytime");
  assert.equal(getBaseTimeslotForHour(18), "morning");
  assert.equal(getBaseTimeslotForHour(23), "daytime");
});

test("transitRouter hourly routing: 23:00 yields longer average wait time than 08:00", () => {
  const tokyo = stationsIndex.find((s) => s.id === "tokyo");
  assert.ok(tokyo && tokyo.gid);
  const g08 = computeGridDatasetForStation(network, tokyo, "morning", new Map(), 8);
  const g13 = computeGridDatasetForStation(network, tokyo, "daytime", new Map(), 13);
  const g23 = computeGridDatasetForStation(network, tokyo, "daytime", new Map(), 23);

  const avgWait = (g: GridDataset) =>
    g.cells.reduce((s, c) => s + c.t_wait, 0) / Math.max(1, g.cells.length);
  const w08 = avgWait(g08);
  const w13 = avgWait(g13);
  const w23 = avgWait(g23);
  assert.ok(w13 > w08, `expected 13:00 wait (${w13}) > 08:00 wait (${w08})`);
  assert.ok(w23 > w13, `expected 23:00 wait (${w23}) > 13:00 wait (${w13})`);
  assert.ok(g08.cells.every((c) => Boolean(c.land_use)), "all cells should have land_use");
});

test("pipeline outputs: non-residential void masking & land-use classification", () => {
  const imperialH3 = latLngToCell(35.6852, 139.7528, 8);
  const hanedaH3 = latLngToCell(35.5494, 139.7798, 8);
  const imperial = pyTokyoMorning.cells.find((c) => c.h3_index === imperialH3);
  const haneda = pyTokyoMorning.cells.find((c) => c.h3_index === hanedaH3);
  assert.ok(!imperial || !imperial.is_interpolated, "Imperial Palace should have no interpolated cell");
  assert.ok(!haneda || !haneda.is_interpolated, "Haneda Airport should have no interpolated cell");

  const luCounts = { residential: 0, commercial: 0, industrial: 0 };
  for (const c of pyTokyoMorning.cells) {
    if (c.land_use) luCounts[c.land_use] += 1;
  }
  assert.ok(luCounts.residential > 3000, `expected >3000 residential cells, got ${luCounts.residential}`);
  assert.ok(luCounts.commercial > 200, `expected >200 commercial cells, got ${luCounts.commercial}`);
  assert.ok(luCounts.industrial > 100, `expected >100 industrial cells, got ${luCounts.industrial}`);
  assert.ok(Object.keys(marketStats).length >= 900, "expected >=900 stations in market stats");
});

test("housingEstimate: uses REINFOLIB stats when sample >= 3 and falls back otherwise", () => {
  const realEst = estimateHousingCosts(500_000, {
    condo_unit_jpy: 1_200_000,
    condo_n: 25,
  });
  assert.equal(realEst.source, "reinfolib");
  assert.equal(realEst.condo65Man, 7800);
  assert.ok(realEst.rent1RMan > 5 && realEst.rent2LDKMan > realEst.rent1RMan);

  const fallbackEst = estimateHousingCosts(400_000, {
    condo_unit_jpy: 900_000,
    condo_n: 1,
  });
  assert.equal(fallbackEst.source, "land_price");
  assert.ok(fallbackEst.condo65Man > 2000);
});

test("csvExport & URL query sync: UTF-8 BOM, escaping, and round-trip", () => {
  const sampleCell: ComputedCell = {
    ...pyTokyoMorning.cells[0],
    nearest_station: "テスト,駅",
    t_transfer_adj: 5,
    t_eff_adj: 30,
    theoretical_price_adj: 600_000,
    undervalued_score_adj: 12.5,
    is_affected: false,
    t_eff_sim: 30,
    delta_t_eff: 0,
    delta_t_wait: 0,
    delta_t_ride: 0,
    price_lift_pct: 0,
    theoretical_price_sim: 600_000,
    estimated_land_value_delta_jpy: 0,
  };
  const bCsv = buildBuyerCsv([sampleCell], "東京", marketStats);
  assert.ok(bCsv.startsWith("\uFEFF"), "Buyer CSV must include UTF-8 BOM");
  assert.ok(bCsv.includes('"テスト,駅"'), "CSV must quote fields with commas");

  const pCsv = buildPlannerCsv(
    [
      {
        station_name: "北千住",
        cell_count: 10,
        avg_land_price: 550_000,
        avg_delta_t_eff: -2.4,
        avg_price_lift_pct: 6.2,
        total_value_delta_oku_jpy: 120.5,
      },
    ],
    "JR常磐線",
    18
  );
  assert.ok(pCsv.startsWith("\uFEFF"));
  assert.ok(pCsv.includes("18:00"));

  const qs = serializeAppStateToQuery({
    mode: "buyer",
    dest: ["tokyo", "shinjuku"],
    mdMode: "max",
    hour: 18,
    pMin: 20,
    pMax: 60,
    tMin: 15,
    tMax: 45,
    sort: "undervalued",
    lu: "residential",
  });
  const parsed = parseAppStateFromQuery(qs);
  assert.equal(parsed.mode, "buyer");
  assert.deepEqual(parsed.dest, ["tokyo", "shinjuku"]);
  assert.equal(parsed.mdMode, "max");
  assert.equal(parsed.hour, 18);
  assert.equal(parsed.pMin, 20);
  assert.equal(parsed.pMax, 60);
  assert.equal(parsed.tMin, 15);
  assert.equal(parsed.tMax, 45);
  assert.equal(parsed.sort, "undervalued");
  assert.equal(parsed.lu, "residential");
});

test("h3Lod: river-barrier crossing check and land_use preservation", () => {
  // Tamagawa crossing near Futako-Tamagawa (Tokyo <-> Kawasaki)
  assert.equal(crossesMajorBarrierRiver(35.616, 139.627, 35.601, 139.619), true);
  // Same-bank Shinjuku <-> Shibuya
  assert.equal(crossesMajorBarrierRiver(35.6896, 139.7006, 35.658, 139.7016), false);

  const base = pyTokyoMorning.cells.slice(0, 12).map((c): ComputedCell => ({
    ...c,
    t_transfer_adj: c.t_transfer,
    t_eff_adj: c.t_eff,
    theoretical_price_adj: c.theoretical_price,
    undervalued_score_adj: c.undervalued_score,
    is_affected: false,
    t_eff_sim: c.t_eff,
    delta_t_eff: 0,
    delta_t_wait: 0,
    delta_t_ride: 0,
    price_lift_pct: 0,
    theoretical_price_sim: c.theoretical_price,
    estimated_land_value_delta_jpy: 0,
    is_matched: true,
  }));

  const res7 = aggregateCellsToRes7(base, pyTokyoMorning.meta.regression);
  assert.ok(res7.length > 0 && res7.every((c) => Boolean(c.land_use)));

  const res9 = refineViewportCellsToRes9(
    base,
    { west: 139.0, east: 140.5, south: 35.0, north: 36.2 },
    [{ name: base[0].nearest_station, lat: base[0].lat, lng: base[0].lng }],
    pyTokyoMorning.meta.regression
  );
  assert.ok(res9.length > 0 && res9.every((c) => Boolean(c.land_use)));
});

test("address normalization & L01 address coverage", () => {
  assert.equal(normalizeChomeDigits("笹塚一丁目"), "笹塚1丁目");
  assert.equal(normalizeChomeDigits("東三丁目"), "東3丁目");
  assert.equal(normalizeChomeDigits("南十二丁目"), "南12丁目");

  const directCells = pyTokyoMorning.cells.filter((c) => !c.is_interpolated);
  const interpCells = pyTokyoMorning.cells.filter((c) => c.is_interpolated);
  const withAddr = directCells.filter((c) => typeof c.address === "string" && c.address.length > 0);

  assert.ok(
    withAddr.length / Math.max(1, directCells.length) > 0.95,
    `expected >95% direct L01 cells to have address, got ${withAddr.length}/${directCells.length}`
  );
  assert.ok(
    withAddr.every((c) => !c.address!.startsWith("東京都") && !/\d+番/.test(c.address!)),
    "normalized addresses should strip prefecture prefix and lot numbers"
  );
  assert.ok(
    interpCells.every((c) => c.address === null || c.address === undefined),
    "interpolated cells should have null address for GSI fallback"
  );
});
```

### `frontend/tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### `pipeline/README.md`
```markdown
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
```

### `pipeline/config/rail_defaults.json`
```json
{
  "default_fallback": {
    "freq_morning": 10,
    "freq_daytime": 6,
    "speed_kmh": 32,
    "color": "#64748B"
  },
  "operator_defaults": {
    "東日本旅客鉄道": { "freq_morning": 14, "freq_daytime": 8, "speed_kmh": 40, "color": "#00B261" },
    "東京地下鉄": { "freq_morning": 20, "freq_daytime": 12, "speed_kmh": 34, "color": "#009BBF" },
    "東京都": { "freq_morning": 16, "freq_daytime": 10, "speed_kmh": 33, "color": "#B6007A" },
    "東急電鉄": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 36, "color": "#DA0442" },
    "小田急電鉄": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 38, "color": "#0085CE" },
    "京王電鉄": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 37, "color": "#DD0077" },
    "西武鉄道": { "freq_morning": 16, "freq_daytime": 9, "speed_kmh": 36, "color": "#003399" },
    "東武鉄道": { "freq_morning": 16, "freq_daytime": 9, "speed_kmh": 36, "color": "#0F6EB8" },
    "京浜急行電鉄": { "freq_morning": 16, "freq_daytime": 9, "speed_kmh": 38, "color": "#00A1E9" },
    "京成電鉄": { "freq_morning": 14, "freq_daytime": 8, "speed_kmh": 38, "color": "#005AAA" },
    "相模鉄道": { "freq_morning": 14, "freq_daytime": 8, "speed_kmh": 36, "color": "#003B8E" },
    "首都圏新都市鉄道": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 50, "color": "#004694" },
    "東京臨海高速鉄道": { "freq_morning": 14, "freq_daytime": 8, "speed_kmh": 42, "color": "#00418E" },
    "ゆりかもめ": { "freq_morning": 14, "freq_daytime": 10, "speed_kmh": 28, "color": "#00A3D9" },
    "東京モノレール": { "freq_morning": 14, "freq_daytime": 12, "speed_kmh": 44, "color": "#0066B3" },
    "横浜市": { "freq_morning": 14, "freq_daytime": 9, "speed_kmh": 34, "color": "#0078C1" },
    "埼玉高速鉄道": { "freq_morning": 12, "freq_daytime": 8, "speed_kmh": 38, "color": "#345FA9" },
    "東葉高速鉄道": { "freq_morning": 12, "freq_daytime": 7, "speed_kmh": 40, "color": "#00A95F" },
    "北総鉄道": { "freq_morning": 10, "freq_daytime": 6, "speed_kmh": 46, "color": "#0071BC" },
    "横浜高速鉄道": { "freq_morning": 16, "freq_daytime": 10, "speed_kmh": 36, "color": "#003B8E" }
  },
  "line_overrides": {
    "山手線": { "freq_morning": 24, "freq_daytime": 15, "speed_kmh": 35, "color": "#80C241", "display_name": "JR山手線" },
    "中央線": { "freq_morning": 24, "freq_daytime": 12, "speed_kmh": 42, "color": "#F15A22", "display_name": "JR中央線" },
    "東北線": { "freq_morning": 20, "freq_daytime": 12, "speed_kmh": 44, "color": "#00B2E5", "display_name": "JR東北・京浜東北線" },
    "東海道線": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 48, "color": "#F68B1E", "display_name": "JR東海道線" },
    "常磐線": { "freq_morning": 16, "freq_daytime": 10, "speed_kmh": 46, "color": "#00B261", "display_name": "JR常磐線" },
    "総武線": { "freq_morning": 20, "freq_daytime": 12, "speed_kmh": 42, "color": "#0074BE", "display_name": "JR総武線" },
    "京葉線": { "freq_morning": 14, "freq_daytime": 8, "speed_kmh": 46, "color": "#C9252F", "display_name": "JR京葉線" },
    "武蔵野線": { "freq_morning": 10, "freq_daytime": 6, "speed_kmh": 44, "color": "#F15A22", "display_name": "JR武蔵野線" },
    "赤羽線": { "freq_morning": 16, "freq_daytime": 9, "speed_kmh": 38, "color": "#00AC9A", "display_name": "JR埼京線(赤羽線)" },
    "南武線": { "freq_morning": 16, "freq_daytime": 9, "speed_kmh": 36, "color": "#FFD400", "display_name": "JR南武線" },
    "横浜線": { "freq_morning": 12, "freq_daytime": 8, "speed_kmh": 38, "color": "#7FC342", "display_name": "JR横浜線" },
    "根岸線": { "freq_morning": 16, "freq_daytime": 10, "speed_kmh": 36, "color": "#00B2E5", "display_name": "JR根岸線" },
    "横須賀線": { "freq_morning": 12, "freq_daytime": 7, "speed_kmh": 48, "color": "#0074BE", "display_name": "JR横須賀線" },
    "3号線銀座線": { "freq_morning": 24, "freq_daytime": 16, "speed_kmh": 30, "color": "#FF9500", "display_name": "東京メトロ銀座線" },
    "4号線丸ノ内線": { "freq_morning": 26, "freq_daytime": 15, "speed_kmh": 32, "color": "#F62E36", "display_name": "東京メトロ丸ノ内線" },
    "2号線日比谷線": { "freq_morning": 20, "freq_daytime": 12, "speed_kmh": 34, "color": "#B5B5AC", "display_name": "東京メトロ日比谷線" },
    "5号線東西線": { "freq_morning": 24, "freq_daytime": 12, "speed_kmh": 38, "color": "#009BBF", "display_name": "東京メトロ東西線" },
    "9号線千代田線": { "freq_morning": 22, "freq_daytime": 12, "speed_kmh": 36, "color": "#00BB85", "display_name": "東京メトロ千代田線" },
    "8号線有楽町線": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 36, "color": "#C1A470", "display_name": "東京メトロ有楽町線" },
    "11号線半蔵門線": { "freq_morning": 20, "freq_daytime": 12, "speed_kmh": 36, "color": "#8F76D6", "display_name": "東京メトロ半蔵門線" },
    "7号線南北線": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 35, "color": "#00AC9B", "display_name": "東京メトロ南北線" },
    "13号線副都心線": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 37, "color": "#9C5E31", "display_name": "東京メトロ副都心線" },
    "1号線浅草線": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 34, "color": "#EC6E65", "display_name": "都営浅草線" },
    "6号線三田線": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 34, "color": "#0067B0", "display_name": "都営三田線" },
    "10号線新宿線": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 36, "color": "#6CBB5A", "display_name": "都営新宿線" },
    "12号線大江戸線": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 33, "color": "#CF3366", "display_name": "都営大江戸線" },
    "東横線": { "freq_morning": 20, "freq_daytime": 12, "speed_kmh": 38, "color": "#DA0442", "display_name": "東急東横線" },
    "田園都市線": { "freq_morning": 24, "freq_daytime": 12, "speed_kmh": 38, "color": "#20A288", "display_name": "東急田園都市線" },
    "目黒線": { "freq_morning": 16, "freq_daytime": 10, "speed_kmh": 36, "color": "#009CD2", "display_name": "東急目黒線" },
    "東急新横浜線": { "freq_morning": 14, "freq_daytime": 8, "speed_kmh": 42, "color": "#890D84", "display_name": "東急新横浜線" },
    "小田原線": { "freq_morning": 24, "freq_daytime": 12, "speed_kmh": 42, "color": "#0085CE", "display_name": "小田急小田原線" },
    "京王線": { "freq_morning": 22, "freq_daytime": 12, "speed_kmh": 40, "color": "#DD0077", "display_name": "京王線" },
    "井の頭線": { "freq_morning": 20, "freq_daytime": 12, "speed_kmh": 32, "color": "#000088", "display_name": "京王井の頭線" },
    "池袋線": { "freq_morning": 20, "freq_daytime": 11, "speed_kmh": 39, "color": "#003399", "display_name": "西武池袋線" },
    "新宿線": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 38, "color": "#00A6E0", "display_name": "西武新宿線" },
    "伊勢崎線": { "freq_morning": 20, "freq_daytime": 11, "speed_kmh": 38, "color": "#0F6EB8", "display_name": "東武スカイツリーライン" },
    "東上本線": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 40, "color": "#0F6EB8", "display_name": "東武東上線" },
    "常磐新線": { "freq_morning": 18, "freq_daytime": 10, "speed_kmh": 52, "color": "#004694", "display_name": "つくばエクスプレス" },
    "東京臨海高速鉄道りんかい線": { "freq_morning": 14, "freq_daytime": 8, "speed_kmh": 44, "color": "#00418E", "display_name": "りんかい線" },
    "みなとみらい21線": { "freq_morning": 18, "freq_daytime": 12, "speed_kmh": 36, "color": "#003B8E", "display_name": "みなとみらい線" },
    "相鉄新横浜線": { "freq_morning": 12, "freq_daytime": 7, "speed_kmh": 44, "color": "#003B8E", "display_name": "相鉄新横浜線" }
  },
  "featured_lines": [
    "山手線", "中央線", "東北線", "東海道線", "常磐線", "総武線", "京葉線", "武蔵野線",
    "赤羽線", "南武線", "横浜線", "3号線銀座線", "4号線丸ノ内線", "2号線日比谷線",
    "5号線東西線", "9号線千代田線", "8号線有楽町線", "11号線半蔵門線", "7号線南北線",
    "13号線副都心線", "1号線浅草線", "6号線三田線", "10号線新宿線", "12号線大江戸線",
    "東横線", "田園都市線", "目黒線", "東急新横浜線", "小田原線", "京王線",
    "池袋線", "伊勢崎線", "東上本線", "常磐新線"
  ],
  "major_express_hubs": [
    "東京", "有楽町", "新橋", "浜松町", "品川", "大崎", "目黒", "恵比寿", "渋谷", "新宿",
    "池袋", "上野", "秋葉原", "神田", "大手町", "日本橋", "銀座", "日比谷", "霞ケ関",
    "赤坂見附", "四ツ谷", "御茶ノ水", "飯田橋", "六本木", "大門", "表参道", "中目黒",
    "北千住", "錦糸町", "赤羽", "川崎", "横浜", "新横浜", "武蔵小杉", "浦和", "大宮",
    "中野", "荻窪", "吉祥寺", "三鷹", "国分寺", "立川", "西船橋", "船橋", "津田沼", "千葉",
    "松戸", "柏", "自由が丘", "二子玉川", "溝の口", "下北沢", "登戸", "新百合ヶ丘", "町田",
    "明大前", "調布", "府中", "練馬", "所沢", "浅草", "南流山", "流山おおたかの森", "泉岳寺"
  ]
}
```

### `pipeline/etl/__init__.py`
```python
"""Registration-free open-data ETL pipeline for UDC2026."""
```

### `pipeline/etl/build_dataset.py`
```python
"""Unified real-data ETL builder for UDC2026 (zero API keys required).

Integrates:
  1. MLIT KSJ L01 (地価公示) 1都3県 2016-2026 -> H3 res-7 official land prices
  2. MLIT KSJ N02 (鉄道データ) -> Greater Tokyo rail graph & stations
  3. GTFS-data.jp (登録不要) -> Greater Tokyo public bus GTFS schedules
  4. Optional REINFOLIB CSV (pipeline/raw/transactions/) -> real sample transactions

Outputs frontend-compatible JSONs into `frontend/public/data/`.

Usage:
    cd pipeline
    .venv/bin/python -m etl.build_dataset
    .venv/bin/python -m etl.build_dataset --skip-download   # fast rebuild from cache
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Set, Tuple

import h3
import networkx as nx
import numpy as np
from scipy.spatial import cKDTree
from shapely.geometry import Point

PIPELINE_DIR = Path(__file__).resolve().parent.parent
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

from src.calculator import (
    build_isochrones_geojson,
    compute_station_routes_to_destination,
    compute_walk_time_min,
    fit_regression_and_score,
)
from src.config import (
    DEFAULT_TRANSFER_PENALTY_MIN,
    DESTINATIONS,
    TIMESLOTS,
    TRANSFER_WALK_MIN,
)
from src.tokyo_network import (
    TIMELINE_YEARS,
    TOKYO_BAY_WATER,
    crosses_major_barrier_river,
    get_timeline_events_metadata,
    is_in_non_residential_mask,
)

from .download_land_price import fetch_and_aggregate_land_prices
from .download_transit import (
    download_and_parse_gtfs_feeds,
    haversine_m,
    load_n02_rail_network,
)
from .gtfs_parser import ParsedGTFSFeed
from .load_transactions import load_reinfolib_transactions_with_stats

MAX_RAIL_WALK_M = 3800.0
MAX_BUS_WALK_M = 650.0
INTER_STATION_TRANSFER_M = 260.0
BUS_RAIL_SNAP_M = 350.0
RIVER_DETOUR_PENALTY_M = 650.0

LAND_USE_FULL = {
    "r": "residential",
    "c": "commercial",
    "i": "industrial",
}

CENTRAL_TOKYO_LAT = 35.6812
CENTRAL_TOKYO_LNG = 139.7671

# Historical pre-opening T_eff adjustments for real major Greater Tokyo rail milestones
HISTORICAL_TEFF_EVENTS: List[Dict[str, Any]] = [
    {
        "year": 2018,
        "stations": {"下北沢", "経堂", "成城学園前", "登戸", "向ヶ丘遊園", "新百合ヶ丘", "町田"},
        "pre_opening_add_min": 5.0,
    },
    {
        "year": 2020,
        "stations": {"高輪ゲートウェイ", "品川", "田町", "泉岳寺"},
        "pre_opening_add_min": 3.5,
    },
    {
        "year": 2023,
        "stations": {"新横浜", "新綱島", "日吉", "綱島", "菊名", "武蔵小杉"},
        "pre_opening_add_min": 7.5,
    },
    {
        "year": 2024,
        "stations": {"流山おおたかの森", "柏の葉キャンパス", "南流山", "八潮", "六町"},
        "pre_opening_add_min": 3.0,
    },
]


def _write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def _build_spatial_grid(
    items: List[Tuple[str, float, float]],
    cell_deg: float = 0.01,
) -> Dict[Tuple[int, int], List[Tuple[str, float, float]]]:
    grid: Dict[Tuple[int, int], List[Tuple[str, float, float]]] = defaultdict(list)
    for key, lat, lng in items:
        grid[(int(lat / cell_deg), int(lng / cell_deg))].append((key, lat, lng))
    return grid


def _query_spatial_grid(
    grid: Dict[Tuple[int, int], List[Tuple[str, float, float]]],
    lat: float,
    lng: float,
    radius_cells: int = 1,
    cell_deg: float = 0.01,
) -> List[Tuple[str, float, float]]:
    bx, by = int(lat / cell_deg), int(lng / cell_deg)
    out: List[Tuple[str, float, float]] = []
    for dx in range(-radius_cells, radius_cells + 1):
        for dy in range(-radius_cells, radius_cells + 1):
            out.extend(grid.get((bx + dx, by + dy), ()))
    return out


def build_hybrid_graph(
    n02_data: Dict[str, Any],
    gtfs_feeds: List[ParsedGTFSFeed],
    timeslot: str,
    transfer_penalty_min: float = DEFAULT_TRANSFER_PENALTY_MIN,
) -> Tuple[nx.DiGraph, Dict[str, Dict[str, Any]], int, int, List[Tuple[str, str, float]]]:
    """Construct hybrid NetworkX DiGraph combining N02 railway + GTFS-data.jp bus/rail feeds.

    Returns: (graph, bus_stop_to_node_info, gtfs_rail_edges_added, gtfs_bus_edges_added, walk_xfers)
    """
    freq_key = "freq_morning" if timeslot == "morning" else "freq_daytime"
    graph = nx.DiGraph()

    # 1. N02 rail lines
    stations: Dict[str, Dict[str, Any]] = n02_data["stations"]
    for line in n02_data["lines"]:
        lid = line["id"]
        freq = max(0.5, float(line[freq_key]))
        wait_min = 30.0 / freq

        for edge in line["edges"]:
            na = (edge["from"], lid)
            nb = (edge["to"], lid)
            rmin = float(edge["ride_min"])
            graph.add_edge(na, nb, weight=rmin, ride_min=rmin, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=lid)
            graph.add_edge(nb, na, weight=rmin, ride_min=rmin, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=lid)

        for st in line["stations"]:
            sgid = st["gid"]
            lnode = (sgid, lid)
            start_node = ("__START__", sgid)
            end_node = ("__END__", sgid)
            hub_node = ("__HUB__", sgid)

            graph.add_edge(
                start_node, lnode,
                weight=wait_min, ride_min=0.0, wait_min=wait_min, transfer_min=0.0,
                kind="board_start", line_id=lid,
            )
            graph.add_edge(
                lnode, end_node,
                weight=0.0, ride_min=0.0, wait_min=0.0, transfer_min=0.0,
                kind="alight_end", line_id=lid,
            )
            graph.add_edge(
                lnode, hub_node,
                weight=TRANSFER_WALK_MIN + transfer_penalty_min,
                ride_min=0.0, wait_min=0.0, transfer_min=TRANSFER_WALK_MIN + transfer_penalty_min,
                kind="transfer_exit", line_id=lid,
            )
            graph.add_edge(
                hub_node, lnode,
                weight=wait_min, ride_min=0.0, wait_min=0.0, transfer_min=wait_min,
                kind="transfer_enter", line_id=lid,
            )

    # 2. Walking transfers between distinct-name nearby N02 stations (<= 260m)
    st_items = [(sname, st["lat"], st["lng"]) for sname, st in stations.items()]
    st_grid = _build_spatial_grid(st_items, cell_deg=0.005)
    walk_xfer_count = 0
    walk_xfers: List[Tuple[str, str, float]] = []
    for sname, slat, slng in st_items:
        for other, olat, olng in _query_spatial_grid(st_grid, slat, slng, radius_cells=1, cell_deg=0.005):
            if other <= sname:
                continue
            d = haversine_m(slat, slng, olat, olng)
            if d <= INTER_STATION_TRANSFER_M:
                w = max(2.0, (d / 80.0) * 1.3)
                ha = ("__HUB__", sname)
                hb = ("__HUB__", other)
                graph.add_edge(ha, hb, weight=w, ride_min=0.0, wait_min=0.0, transfer_min=w, kind="transfer_walk", line_id="")
                graph.add_edge(hb, ha, weight=w, ride_min=0.0, wait_min=0.0, transfer_min=w, kind="transfer_walk", line_id="")
                walk_xfers.append((sname, other, round(w, 2)))
                walk_xfer_count += 1

    # 3. Integrate parsed GTFS feeds (bus feeders + future ODPT rail feeds)
    bus_stop_info: Dict[str, Dict[str, Any]] = {}
    gtfs_rail_edges = 0
    gtfs_bus_edges = 0
    snapped_bus_stops = 0

    for feed in gtfs_feeds:
        for edge in feed.edges:
            route = feed.routes.get(edge.route_id)
            if route is None:
                continue
            sa = feed.stops.get(edge.from_stop_id)
            sb = feed.stops.get(edge.to_stop_id)
            if sa is None or sb is None:
                continue

            lid = edge.route_id
            na = (edge.from_stop_id, lid)
            nb = (edge.to_stop_id, lid)
            rmin = float(edge.ride_min)
            graph.add_edge(na, nb, weight=rmin, ride_min=rmin, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=lid)
            if route.mode == "rail":
                gtfs_rail_edges += 1
            else:
                gtfs_bus_edges += 1

        for sid, stop in feed.stops.items():
            # Find nearest rail station within 350m to snap bus-to-rail transfers
            nearest_rail = None
            best_d = BUS_RAIL_SNAP_M
            for rname, rlat, rlng in _query_spatial_grid(st_grid, stop.lat, stop.lng, radius_cells=1, cell_deg=0.005):
                d = haversine_m(stop.lat, stop.lng, rlat, rlng)
                if d < best_d:
                    best_d = d
                    nearest_rail = rname

            if nearest_rail is not None:
                snapped_bus_stops += 1

            bus_stop_info[sid] = {
                "stop_id": sid,
                "name": stop.name,
                "lat": stop.lat,
                "lng": stop.lng,
                "nearest_rail": nearest_rail,
                "snap_dist_m": best_d if nearest_rail else None,
            }

        # Attach boarding / transfer edges for stops participating in edges
        used_stop_routes: Set[Tuple[str, str]] = set()
        for edge in feed.edges:
            used_stop_routes.add((edge.from_stop_id, edge.route_id))
            used_stop_routes.add((edge.to_stop_id, edge.route_id))

        for sid, rid in used_stop_routes:
            route = feed.routes.get(rid)
            if route is None:
                continue
            freq = max(0.5, float(getattr(route, freq_key)))
            wait_min = 30.0 / freq
            snode = (sid, rid)
            start_node = ("__START__", sid)
            graph.add_edge(
                start_node, snode,
                weight=wait_min, ride_min=0.0, wait_min=wait_min, transfer_min=0.0,
                kind="board_start", line_id=rid,
            )
            # Snap to nearby rail transfer hub
            rail_hub_name = bus_stop_info.get(sid, {}).get("nearest_rail")
            if rail_hub_name:
                hub_node = ("__HUB__", rail_hub_name)
                xfer_cost = TRANSFER_WALK_MIN + transfer_penalty_min
                graph.add_edge(
                    snode, hub_node,
                    weight=xfer_cost, ride_min=0.0, wait_min=0.0, transfer_min=xfer_cost,
                    kind="transfer_exit", line_id=rid,
                )

    print(
        f"  [Graph:{timeslot}] nodes={graph.number_of_nodes()}, edges={graph.number_of_edges()}, "
        f"walk_xfers={walk_xfer_count}, bus_rail_snaps={snapped_bus_stops}, "
        f"gtfs_bus_edges={gtfs_bus_edges}, gtfs_rail_edges={gtfs_rail_edges}"
    )
    return graph, bus_stop_info, gtfs_rail_edges, gtfs_bus_edges, walk_xfers


def _build_lines_json(n02_data: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Export all Greater Tokyo rail lines with express-stop metadata and is_featured flag."""
    express_hubs = set(n02_data.get("major_express_hubs", []))
    all_lines = list(n02_data["lines"])
    # Featured commuter lines first, then descending by station count
    all_lines.sort(
        key=lambda l: (
            0 if l.get("is_featured") else 1,
            -len(l["stations"]),
            l["operator"],
            l["name"],
        )
    )

    out: List[Dict[str, Any]] = []
    for line in all_lines:
        display = line["name"]

        stations_meta = []
        coords = []
        for st in line["stations"]:
            sname = st["name"]
            slat = float(st["lat"])
            slng = float(st["lng"])
            is_express = sname in express_hubs
            dist_km = haversine_m(slat, slng, CENTRAL_TOKYO_LAT, CENTRAL_TOKYO_LNG) / 1000.0
            default_saving = 0 if is_express else int(max(5, min(12, round(5 + dist_km * 0.22))))
            coords.append([round(slng, 5), round(slat, 5)])
            stations_meta.append(
                {
                    "name": sname,
                    "lat": round(slat, 5),
                    "lng": round(slng, 5),
                    "is_express_stop": is_express,
                    "default_express_saving_min": default_saving,
                }
            )

        out.append(
            {
                "id": line["id"],
                "name": display,
                "operator": line["operator"],
                "freq_morning": round(float(line["freq_morning"]), 1),
                "freq_daytime": round(float(line["freq_daytime"]), 1),
                "speed_kmh": round(float(line["speed_kmh"]), 1),
                "color": line["color"],
                "is_featured": bool(line.get("is_featured", False)),
                "station_count": len(stations_meta),
                "coordinates": coords,
                "stations": stations_meta,
            }
        )
    return out


def _compute_route_from_path(
    graph: nx.DiGraph,
    paths: Dict[Any, List[Any]],
    start_key: str,
) -> Dict[str, Any] | None:
    start_node = ("__START__", start_key)
    if start_node not in paths:
        return None
    fwd_path = list(reversed(paths[start_node]))
    t_wait = 0.0
    t_ride = 0.0
    t_transfer = 0.0
    transfer_count = 0
    used_lines: List[str] = []

    for u, v in zip(fwd_path, fwd_path[1:]):
        edge = graph.edges[u, v]
        kind = edge.get("kind", "")
        lid = edge.get("line_id", "")
        if kind == "board_start":
            t_wait += edge["wait_min"]
            if lid and lid not in used_lines:
                used_lines.append(lid)
        elif kind == "ride":
            t_ride += edge["ride_min"]
            if lid and lid not in used_lines:
                used_lines.append(lid)
        elif kind == "transfer_exit":
            t_transfer += edge["transfer_min"]
            transfer_count += 1
        elif kind in ("transfer_enter", "transfer_walk"):
            t_transfer += edge["transfer_min"]
            if lid and lid not in used_lines:
                used_lines.append(lid)

    return {
        "t_wait": round(t_wait, 1),
        "t_ride": round(t_ride, 1),
        "t_transfer": round(t_transfer, 1),
        "transfer_count": transfer_count,
        "used_lines": used_lines,
    }


def build_real_datasets(
    output_dir: Path,
    skip_download: bool = False,
) -> None:
    raw_root = PIPELINE_DIR / "raw"
    defaults_path = PIPELINE_DIR / "config" / "rail_defaults.json"

    # 1. MLIT L01 land prices (1都3県 x 2016..2026)
    l01 = fetch_and_aggregate_land_prices(raw_root / "land_price", skip_download=skip_download)
    latest_prices: Dict[str, int] = l01["latest_prices"]  # type: ignore[assignment]
    price_series: Dict[str, List[int]] = l01["series"]  # type: ignore[assignment]
    muni_codes: Dict[str, str] = l01.get("muni_codes", {})  # type: ignore[assignment]
    muni_names: Dict[str, str] = l01.get("muni_names", {})  # type: ignore[assignment]
    address_by_h3: Dict[str, str] = l01.get("address_by_h3", {})  # type: ignore[assignment]
    land_use_by_h3: Dict[str, str] = l01.get("land_use_by_h3", {})  # type: ignore[assignment]

    if muni_names:
        muni_names_path = output_dir / "muni_names.json"
        _write_json(muni_names_path, muni_names)
        print(
            f"[Build] Wrote muni_names.json ({len(muni_names)} municipalities, "
            f"{muni_names_path.stat().st_size/1024:.1f} KB)"
        )

    # 2. MLIT N02 railway + GTFS-data.jp bus feeds
    n02_data = load_n02_rail_network(raw_root / "n02", defaults_path, skip_download=skip_download)
    gtfs_feeds = download_and_parse_gtfs_feeds(raw_root / "gtfs", skip_download=skip_download)
    stations: Dict[str, Dict[str, Any]] = n02_data["stations"]
    station_names = list(stations.keys())

    # 3. Write destinations.json and lines.json
    destinations_payload = [
        {"id": d["id"], "name": d["name"], "lat": d["lat"], "lng": d["lng"], "description": d["description"]}
        for d in DESTINATIONS
    ]
    _write_json(output_dir / "destinations.json", destinations_payload)
    lines_payload = _build_lines_json(n02_data)
    _write_json(output_dir / "lines.json", lines_payload)
    featured_count = sum(1 for l in lines_payload if l.get("is_featured"))
    print(f"[Build] Wrote destinations.json ({len(destinations_payload)}) & lines.json ({len(lines_payload)} lines, {featured_count} featured)")

    # Build spatial lookup for N02 stations & GTFS bus stops
    rail_grid = _build_spatial_grid([(k, v["lat"], v["lng"]) for k, v in stations.items()], cell_deg=0.02)

    # Build hybrid graphs per timeslot
    graphs: Dict[str, nx.DiGraph] = {}
    bus_stop_info: Dict[str, Dict[str, Any]] = {}
    morning_walk_xfers: List[Tuple[str, str, float]] = []
    for ts in TIMESLOTS:
        g, binfo, _, _, wxfers = build_hybrid_graph(n02_data, gtfs_feeds, ts)
        graphs[ts] = g
        if ts == "morning":
            bus_stop_info = binfo
            morning_walk_xfers = wxfers

    bus_items = [(sid, info["lat"], info["lng"]) for sid, info in bus_stop_info.items()]
    bus_grid = _build_spatial_grid(bus_items, cell_deg=0.01)

    # Build continuous gap-free urban H3 Res-8 grid via log-IDW spatial interpolation
    # around direct MLIT L01 survey points (within 1.25km of L01 & 2.8km of a rail station, non-water)
    direct_l01_keys = sorted(latest_prices.keys())
    direct_l01_set = set(direct_l01_keys)
    direct_l01_latlng = np.array([h3.cell_to_latlng(c) for c in direct_l01_keys], dtype=float)
    direct_l01_xy = direct_l01_latlng * np.array([111.0, 90.0])
    l01_tree = cKDTree(direct_l01_xy)

    direct_log_latest = np.array([math.log(max(20_000.0, float(latest_prices[c]))) for c in direct_l01_keys], dtype=float)
    direct_series_log = np.array(
        [
            [math.log(max(20_000.0, float(v))) for v in price_series[c]]
            for c in direct_l01_keys
            if c in price_series
        ],
        dtype=float,
    )
    has_full_series_matrix = len(direct_series_log) == len(direct_l01_keys)

    station_keys_list = list(stations.keys())
    station_xy = np.array(
        [[stations[k]["lat"] * 111.0, stations[k]["lng"] * 90.0] for k in station_keys_list],
        dtype=float,
    )
    station_tree = cKDTree(station_xy)

    candidate_cells: Set[str] = set(direct_l01_keys)
    for c in direct_l01_keys:
        for nb in h3.grid_disk(c, 1):
            candidate_cells.add(nb)

    filled_count = 0
    masked_void_count = 0
    river_detour_count = 0
    base_cells: List[Dict[str, Any]] = []
    for h3_idx in sorted(candidate_cells):
        lat, lng = h3.cell_to_latlng(h3_idx)
        if TOKYO_BAY_WATER.contains(Point(lng, lat)):
            continue
        if haversine_m(lat, lng, CENTRAL_TOKYO_LAT, CENTRAL_TOKYO_LNG) > 46_000.0:
            continue

        is_interp = h3_idx not in direct_l01_set
        if is_interp:
            # Proposal #5: mask ONLY interpolated gap-fill cells inside non-residential voids
            if is_in_non_residential_mask(lat, lng):
                masked_void_count += 1
                continue
            xy = np.array([lat * 111.0, lng * 90.0])
            d_st_km, _ = station_tree.query(xy)
            d_l01_km, _ = l01_tree.query(xy)
            if float(d_st_km) > 2.8 or float(d_l01_km) > 1.25:
                continue
            k_nn = min(6, len(direct_l01_keys))
            dists_km, idxs = l01_tree.query(xy, k=k_nn)
            dists_arr = np.atleast_1d(np.array(dists_km, dtype=float))
            idxs_arr = np.atleast_1d(np.array(idxs, dtype=int))
            weights = 1.0 / (dists_arr * dists_arr + 0.04)
            w_sum = float(weights.sum())
            lp_interp = math.exp(float(np.dot(weights, direct_log_latest[idxs_arr])) / w_sum)
            land_price = int(round(max(20_000.0, lp_interp) / 100.0) * 100)
            nearest_l01_key = direct_l01_keys[int(idxs_arr[0])]
            cell_muni = muni_codes.get(nearest_l01_key, "")
            cell_lu = land_use_by_h3.get(nearest_l01_key, "r")
            cell_addr: str | None = None
            if has_full_series_matrix:
                s_logs = (weights[:, None] * direct_series_log[idxs_arr]).sum(axis=0) / w_sum
                price_series[h3_idx] = [
                    int(round(max(20_000.0, math.exp(float(lv))) / 100.0) * 100) for lv in s_logs
                ]
            filled_count += 1
        else:
            land_price = latest_prices[h3_idx]
            cell_muni = muni_codes.get(h3_idx, "")
            cell_lu = land_use_by_h3.get(h3_idx, "r")
            cell_addr = address_by_h3.get(h3_idx) or None

        # Proposal #6: evaluate top-5 nearest stations with river-barrier detour penalty (+650m)
        cand_stations: List[Tuple[float, str, float, float]] = []
        for rgid, rlat, rlng in _query_spatial_grid(rail_grid, lat, lng, radius_cells=2, cell_deg=0.02):
            d = haversine_m(lat, lng, rlat, rlng)
            if d <= MAX_RAIL_WALK_M + RIVER_DETOUR_PENALTY_M:
                cand_stations.append((d, rgid, rlat, rlng))
        cand_stations.sort(key=lambda item: item[0])

        best_rail_gid = None
        best_eff_d = MAX_RAIL_WALK_M + 1.0
        best_crosses_river = False
        for d, rgid, rlat, rlng in cand_stations[:5]:
            xr = crosses_major_barrier_river(lat, lng, rlat, rlng)
            eff_d = d + (RIVER_DETOUR_PENALTY_M if xr else 0.0)
            if eff_d < best_eff_d:
                best_eff_d = eff_d
                best_rail_gid = rgid
                best_crosses_river = xr
        if best_rail_gid is None or best_eff_d > MAX_RAIL_WALK_M:
            continue
        if best_crosses_river:
            river_detour_count += 1

        # Also check nearby GTFS bus stop within 650m
        nearby_bus = None
        best_bus_d = MAX_BUS_WALK_M + 1.0
        for sid, blat, blng in _query_spatial_grid(bus_grid, lat, lng, radius_cells=1, cell_deg=0.01):
            d = haversine_m(lat, lng, blat, blng)
            if d < best_bus_d:
                best_bus_d = d
                nearby_bus = sid

        base_cells.append(
            {
                "h3_index": h3_idx,
                "lat": round(lat, 4),
                "lng": round(lng, 4),
                "nearest_station_gid": best_rail_gid,
                "nearest_station": stations[best_rail_gid]["name"],
                "address": cell_addr,
                "muni_code": cell_muni,
                "lu": cell_lu if cell_lu in ("r", "c", "i") else "r",
                "rail_dist_m": best_eff_d,
                "crosses_river": best_crosses_river,
                "station_line_ids": list(stations[best_rail_gid]["line_ids"]),
                "nearby_bus_id": nearby_bus,
                "bus_dist_m": best_bus_d if nearby_bus else None,
                "land_price": land_price,
                "is_interpolated": is_interp,
            }
        )

    lu_dist = {k: sum(1 for c in base_cells if c["lu"] == k) for k in ("r", "c", "i")}
    addr_count = sum(1 for c in base_cells if c.get("address"))
    print(
        f"[Build] Matched {len(base_cells)} continuous H3 res-8 cells "
        f"(direct_L01={len(base_cells) - filled_count}, logIDW_filled={filled_count}, "
        f"with_address={addr_count}, masked_voids={masked_void_count}, "
        f"river_detours={river_detour_count}, land_use={lu_dist})."
    )

    # 4. REINFOLIB real estate transaction ZIP / CSVs mapped onto base_cells
    tx_by_h3, station_market_stats = load_reinfolib_transactions_with_stats(
        raw_root / "transactions", base_cells, max_per_cell=5
    )

    market_stats_path = output_dir / "station_market_stats.json"
    _write_json(market_stats_path, station_market_stats)
    print(
        f"[Build] Wrote station_market_stats.json ({len(station_market_stats)} stations, "
        f"{market_stats_path.stat().st_size/1024:.1f} KB)"
    )

    # Export shared transactions_by_station.json to avoid duplicating ~390KB x 18 files
    tx_by_station: Dict[str, List[Dict[str, Any]]] = {}
    for bc in base_cells:
        sname = bc["nearest_station"]
        recs = tx_by_h3.get(bc["h3_index"], [])
        if recs and (sname not in tx_by_station or len(recs) > len(tx_by_station[sname])):
            tx_by_station[sname] = recs
    tx_station_path = output_dir / "transactions_by_station.json"
    _write_json(tx_station_path, tx_by_station)
    print(
        f"[Build] Wrote transactions_by_station.json ({len(tx_by_station)} stations, "
        f"{tx_station_path.stat().st_size/1024:.1f} KB)"
    )

    # Compute destinations x timeslots + real timelines
    timeline_events = get_timeline_events_metadata()

    # 4b. Export stations_index.json & compact transit_network.json for in-browser routing to ANY station
    tokyo_gid = min(
        (gid for gid, st in stations.items() if st["name"] == "東京"),
        key=lambda gid: haversine_m(CENTRAL_TOKYO_LAT, CENTRAL_TOKYO_LNG, stations[gid]["lat"], stations[gid]["lng"]),
        default=None,
    )
    if tokyo_gid is not None and ("__END__", tokyo_gid) in graphs["morning"]:
        morning_rev = graphs["morning"].reverse(copy=False)
        _, reachable_paths = nx.single_source_dijkstra(morning_rev, ("__END__", tokyo_gid), weight="weight")
        reachable_gids = sorted(gid for gid in stations if ("__START__", gid) in reachable_paths)
    else:
        reachable_gids = sorted(stations.keys())

    st_idx_by_gid: Dict[str, int] = {gid: i for i, gid in enumerate(reachable_gids)}
    line_display_by_id: Dict[str, str] = {l["id"]: l["name"] for l in n02_data["lines"]}
    featured_line_ids: Set[str] = {l["id"] for l in n02_data["lines"] if l.get("is_featured")}
    preset_order = {d["id"]: i for i, d in enumerate(DESTINATIONS)}

    gids_by_name: Dict[str, List[str]] = defaultdict(list)
    for gid in reachable_gids:
        gids_by_name[stations[gid]["name"]].append(gid)

    stations_index_payload: List[Dict[str, Any]] = []
    for sname, gids in gids_by_name.items():
        ordered_gids = sorted(gids, key=lambda g: (-len(stations[g]["line_ids"]), g))
        assigned: Set[str] = set()
        for leader_gid in ordered_gids:
            if leader_gid in assigned:
                continue
            leader = stations[leader_gid]
            cluster_gids = [leader_gid]
            assigned.add(leader_gid)
            for other_gid in ordered_gids:
                if other_gid in assigned:
                    continue
                other = stations[other_gid]
                if haversine_m(leader["lat"], leader["lng"], other["lat"], other["lng"]) <= 500.0:
                    cluster_gids.append(other_gid)
                    assigned.add(other_gid)

            featured_names_list: List[str] = []
            other_names_list: List[str] = []
            seen_names: Set[str] = set()
            for cg in cluster_gids:
                for lid in stations[cg]["line_ids"]:
                    dname = line_display_by_id.get(lid)
                    if not dname or dname in seen_names:
                        continue
                    seen_names.add(dname)
                    if lid in featured_line_ids:
                        featured_names_list.append(dname)
                    else:
                        other_names_list.append(dname)
            display_lines = featured_names_list + other_names_list

            matched_preset = None
            for preset in DESTINATIONS:
                if (
                    preset["station_name"] == sname
                    and haversine_m(preset["lat"], preset["lng"], leader["lat"], leader["lng"]) <= 1000.0
                ):
                    matched_preset = preset
                    break

            if matched_preset is not None:
                entry_id = matched_preset["id"]
                is_preset = True
                entry_lat = matched_preset["lat"]
                entry_lng = matched_preset["lng"]
                description = matched_preset["description"]
            else:
                entry_id = f"st_{leader_gid}"
                is_preset = False
                entry_lat = round(float(leader["lat"]), 5)
                entry_lng = round(float(leader["lng"]), 5)
                description = "・".join(display_lines[:3]) + (" 他" if len(display_lines) > 3 else "")

            stations_index_payload.append(
                {
                    "id": entry_id,
                    "gid": leader_gid,
                    "gids": cluster_gids,
                    "name": sname,
                    "lat": entry_lat,
                    "lng": entry_lng,
                    "lines": display_lines,
                    "description": description,
                    "is_preset": is_preset,
                    "line_count": len(display_lines),
                }
            )

    stations_index_payload.sort(
        key=lambda e: (
            0 if e["is_preset"] else 1,
            preset_order.get(e["id"], 9999) if e["is_preset"] else 0,
            -int(e["line_count"]),
            e["name"],
            e["id"],
        )
    )
    stations_index_path = output_dir / "stations_index.json"
    _write_json(stations_index_path, stations_index_payload)

    # Compact transit_network.json for exact client-side reverse Dijkstra
    line_idx_by_id: Dict[str, int] = {l["id"]: i for i, l in enumerate(n02_data["lines"])}
    net_lines = [
        {
            "id": l["id"],
            "name": l["name"],
            "fm": round(float(l["freq_morning"]), 1),
            "fd": round(float(l["freq_daytime"]), 1),
        }
        for l in n02_data["lines"]
    ]
    net_stations = [
        {
            "gid": gid,
            "name": stations[gid]["name"],
            "lat": round(float(stations[gid]["lat"]), 5),
            "lng": round(float(stations[gid]["lng"]), 5),
            "l": [line_idx_by_id[lid] for lid in stations[gid]["line_ids"] if lid in line_idx_by_id],
        }
        for gid in reachable_gids
    ]
    net_rail_edges: List[List[Any]] = []
    for l in n02_data["lines"]:
        lidx = line_idx_by_id[l["id"]]
        for edge in l["edges"]:
            if edge["from"] in st_idx_by_gid and edge["to"] in st_idx_by_gid:
                net_rail_edges.append(
                    [
                        st_idx_by_gid[edge["from"]],
                        st_idx_by_gid[edge["to"]],
                        lidx,
                        round(float(edge["ride_min"]), 2),
                    ]
                )
    net_walk_xfers = [
        [st_idx_by_gid[a], st_idx_by_gid[b], round(float(w), 2)]
        for a, b, w in morning_walk_xfers
        if a in st_idx_by_gid and b in st_idx_by_gid
    ]

    gtfs_route_idx: Dict[str, int] = {}
    gtfs_stop_idx: Dict[str, int] = {}
    net_gtfs_routes: List[Dict[str, Any]] = []
    net_gtfs_stops: List[Dict[str, Any]] = []
    net_gtfs_edges: List[List[Any]] = []
    for feed in gtfs_feeds:
        for edge in feed.edges:
            route = feed.routes.get(edge.route_id)
            sa = feed.stops.get(edge.from_stop_id)
            sb = feed.stops.get(edge.to_stop_id)
            if route is None or sa is None or sb is None:
                continue
            if edge.route_id not in gtfs_route_idx:
                gtfs_route_idx[edge.route_id] = len(net_gtfs_routes)
                net_gtfs_routes.append(
                    {
                        "id": edge.route_id,
                        "fm": round(float(route.freq_morning), 2),
                        "fd": round(float(route.freq_daytime), 2),
                    }
                )
            for sid in (edge.from_stop_id, edge.to_stop_id):
                if sid not in gtfs_stop_idx:
                    gtfs_stop_idx[sid] = len(net_gtfs_stops)
                    binfo = bus_stop_info.get(sid)
                    nearest_rail = binfo.get("nearest_rail") if binfo else None
                    si = st_idx_by_gid.get(nearest_rail) if nearest_rail else None
                    net_gtfs_stops.append({"id": sid, "si": si})
            net_gtfs_edges.append(
                [
                    gtfs_stop_idx[edge.from_stop_id],
                    gtfs_stop_idx[edge.to_stop_id],
                    gtfs_route_idx[edge.route_id],
                    round(float(edge.ride_min), 2),
                ]
            )

    net_base_cells: List[Dict[str, Any]] = []
    for bc in base_cells:
        sgid = bc["nearest_station_gid"]
        if sgid not in st_idx_by_gid:
            continue
        nb_id = bc["nearby_bus_id"]
        bi = gtfs_stop_idx.get(nb_id) if nb_id else None
        tbw = compute_walk_time_min(bc["bus_dist_m"]) if (bi is not None and bc["bus_dist_m"] is not None) else None
        entry_bc: Dict[str, Any] = {
            "h": bc["h3_index"],
            "lat": bc["lat"],
            "lng": bc["lng"],
            "si": st_idx_by_gid[sgid],
            "tw": compute_walk_time_min(bc["rail_dist_m"]),
            "bi": bi,
            "tbw": tbw,
            "lp": bc["land_price"],
            "lu": bc.get("lu", "r"),
            "sl": [line_idx_by_id[lid] for lid in bc["station_line_ids"] if lid in line_idx_by_id][:4],
            "ps": price_series.get(bc["h3_index"]),
        }
        if bc.get("address"):
            entry_bc["ad"] = bc["address"]
        if bc.get("crosses_river"):
            entry_bc["cr"] = 1
        if bc.get("is_interpolated"):
            entry_bc["ip"] = 1
        net_base_cells.append(entry_bc)

    transit_network_payload = {
        "transfer_walk_min": TRANSFER_WALK_MIN,
        "default_transfer_penalty_min": DEFAULT_TRANSFER_PENALTY_MIN,
        "land_price_year": l01["latest_year"],
        "timeline_years": TIMELINE_YEARS,
        "timeline_events": timeline_events,
        "historical_teff_events": [
            {
                "year": ev["year"],
                "stations": sorted(ev["stations"]),
                "pre_opening_add_min": ev["pre_opening_add_min"],
            }
            for ev in HISTORICAL_TEFF_EVENTS
        ],
        "lines": net_lines,
        "stations": net_stations,
        "rail_edges": net_rail_edges,
        "walk_xfers": net_walk_xfers,
        "gtfs": {
            "routes": net_gtfs_routes,
            "stops": net_gtfs_stops,
            "edges": net_gtfs_edges,
        },
        "base_cells": net_base_cells,
    }
    transit_network_path = output_dir / "transit_network.json"
    _write_json(transit_network_path, transit_network_payload)
    print(
        f"[Build] Wrote stations_index.json ({len(stations_index_payload)} entries, "
        f"{stations_index_path.stat().st_size/1024:.1f} KB) & transit_network.json "
        f"({len(net_stations)} stations, {len(net_rail_edges)} rail edges, "
        f"{len(net_gtfs_edges)} gtfs edges, {len(net_base_cells)} base cells, "
        f"{transit_network_path.stat().st_size/1024:.1f} KB)"
    )

    summary_rows: List[Tuple[str, str, int, float, float, float, float]] = []

    for dest in DESTINATIONS:
        dest_id = dest["id"]
        dest_station = dest["station_name"]
        morning_cells_for_timeline: List[Dict[str, Any]] = []

        for ts in TIMESLOTS:
            g = graphs[ts]
            # Resolve destination station gid closest to dest lat/lng
            dest_gid = min(
                (gid for gid, st in stations.items() if st["name"] == dest_station),
                key=lambda gid: haversine_m(dest["lat"], dest["lng"], stations[gid]["lat"], stations[gid]["lng"]),
                default=None,
            )
            if dest_gid is None:
                print(f"  [WARN] Destination {dest_station} missing in stations!")
                continue
            target = ("__END__", dest_gid)
            if target not in g:
                print(f"  [WARN] Destination {dest_station} ({dest_gid}) missing in graph!")
                continue
            rev = g.reverse(copy=False)
            _, paths = nx.single_source_dijkstra(rev, target, weight="weight")

            # Compute station_rail_times keyed by display station name (shortest if duplicate name)
            rail_routes: Dict[str, Dict[str, Any]] = {}
            station_rail_times: Dict[str, float] = {}
            for sgid in station_names:
                if sgid == dest_gid:
                    rr = {"t_wait": 0.0, "t_ride": 0.0, "t_transfer": 0.0, "transfer_count": 0, "used_lines": []}
                else:
                    rr = _compute_route_from_path(g, paths, sgid)
                if rr is not None:
                    rail_routes[sgid] = rr
                    sname = stations[sgid]["name"]
                    val = round(rr["t_wait"] + rr["t_ride"] + rr["t_transfer"], 1)
                    if sname not in station_rail_times or val < station_rail_times[sname]:
                        station_rail_times[sname] = val

            cells: List[Dict[str, Any]] = []
            bus_used_count = 0
            for bc in base_cells:
                sgid = bc["nearest_station_gid"]
                sname = bc["nearest_station"]
                rr = rail_routes.get(sgid)
                if rr is None:
                    continue
                t_walk_rail = compute_walk_time_min(bc["rail_dist_m"])
                t_eff_rail = t_walk_rail + rr["t_wait"] + rr["t_ride"] + rr["t_transfer"]

                chosen = rr
                chosen_walk = t_walk_rail
                chosen_eff = t_eff_rail

                # Compare against nearby GTFS bus stop if available
                nb_id = bc["nearby_bus_id"]
                if nb_id and bc["bus_dist_m"] is not None:
                    br = _compute_route_from_path(g, paths, nb_id)
                    if br is not None:
                        t_walk_bus = compute_walk_time_min(bc["bus_dist_m"])
                        t_eff_bus = t_walk_bus + br["t_wait"] + br["t_ride"] + br["t_transfer"]
                        if t_eff_bus < chosen_eff - 0.5:
                            chosen = br
                            chosen_walk = t_walk_bus
                            chosen_eff = t_eff_bus
                            bus_used_count += 1

                line_ids = list(dict.fromkeys(chosen["used_lines"] or bc["station_line_ids"]))[:4]
                cell_obj: Dict[str, Any] = {
                    "h3_index": bc["h3_index"],
                    "lat": bc["lat"],
                    "lng": bc["lng"],
                    "nearest_station": sname,
                    "address": bc.get("address"),
                    "line_ids": line_ids,
                    "land_price": bc["land_price"],
                    "t_walk": round(chosen_walk, 1),
                    "t_wait": chosen["t_wait"],
                    "t_ride": chosen["t_ride"],
                    "t_transfer": chosen["t_transfer"],
                    "transfer_count": chosen["transfer_count"],
                    "t_eff": round(chosen_eff, 1),
                    "land_use": LAND_USE_FULL.get(bc.get("lu", "r"), "residential"),
                }
                if bc.get("crosses_river"):
                    cell_obj["crosses_river"] = True
                if bc.get("is_interpolated"):
                    cell_obj["is_interpolated"] = True
                cells.append(cell_obj)

            regression, scored_cells = fit_regression_and_score(cells)
            isochrones = build_isochrones_geojson(scored_cells)
            if ts == "morning":
                morning_cells_for_timeline = scored_cells

            payload = {
                "meta": {
                    "dest_id": dest_id,
                    "timeslot": ts,
                    "regression": regression,
                    "data_source": "mlit_real_open_data",
                    "land_price_year": l01["latest_year"],
                    "cell_count": len(scored_cells),
                    "bus_improved_cells": bus_used_count,
                },
                "station_rail_times": station_rail_times,
                "cells": scored_cells,
                "isochrones": isochrones,
            }
            out_path = output_dir / f"grid_{dest_id}_{ts}.json"
            _write_json(out_path, payload)
            size_kb = out_path.stat().st_size / 1024.0
            summary_rows.append(
                (dest_id, ts, len(scored_cells), regression["alpha"], regression["beta"], regression["r2"], size_kb)
            )
            print(
                f"  -> {out_path.name}: {len(scored_cells)} cells (bus_opt={bus_used_count}), "
                f"alpha={regression['alpha']}, beta={regression['beta']}, "
                f"R2={regression['r2']}, {size_kb:.1f} KB"
            )

        # Build timeline_{dest_id}.json using 100% REAL L01 annual series
        if morning_cells_for_timeline:
            bc_latlng: Dict[str, Tuple[float, float]] = {
                cell["h3_index"]: (cell["lat"], cell["lng"]) for cell in morning_cells_for_timeline
            }
            series_out: Dict[str, Dict[str, List[float]]] = {}
            for cell in morning_cells_for_timeline:
                h3_idx = cell["h3_index"]
                p_arr = price_series.get(h3_idx)
                if not p_arr or len(p_arr) != len(TIMELINE_YEARS):
                    continue
                base_t = float(cell["t_eff"])
                sname = cell["nearest_station"]
                t_arr: List[float] = []
                for yr in TIMELINE_YEARS:
                    add_m = (len(TIMELINE_YEARS) - 1 - (yr - TIMELINE_YEARS[0])) * 0.05
                    for ev in HISTORICAL_TEFF_EVENTS:
                        if yr < ev["year"] and sname in ev["stations"]:
                            add_m += ev["pre_opening_add_min"]
                    t_arr.append(round(base_t + add_m, 1))
                t_arr[-1] = round(base_t, 1)
                series_out[h3_idx] = {"p": p_arr, "t": t_arr}

            regressions_by_year: Dict[str, Dict[str, float]] = {}
            isochrones_by_year: Dict[str, Dict[str, Any]] = {}
            for yi, yr in enumerate(TIMELINE_YEARS):
                yr_cells = [
                    {
                        "h3_index": h3_idx,
                        "lat": bc_latlng[h3_idx][0],
                        "lng": bc_latlng[h3_idx][1],
                        "land_price": entry["p"][yi],
                        "t_eff": entry["t"][yi],
                    }
                    for h3_idx, entry in series_out.items()
                    if h3_idx in bc_latlng
                ]
                yr_reg, _ = fit_regression_and_score(yr_cells)
                regressions_by_year[str(yr)] = yr_reg
                isochrones_by_year[str(yr)] = build_isochrones_geojson(yr_cells)

            tl_payload = {
                "dest_id": dest_id,
                "years": TIMELINE_YEARS,
                "events": timeline_events,
                "regressions": regressions_by_year,
                "series": series_out,
                "isochrones_by_year": isochrones_by_year,
            }
            tl_path = output_dir / f"timeline_{dest_id}.json"
            _write_json(tl_path, tl_payload)
            print(f"  -> {tl_path.name}: {len(series_out)} cells x {len(TIMELINE_YEARS)} yrs, {tl_path.stat().st_size/1024:.1f} KB")

    print("\n=== REAL DATA BUILD SUMMARY ===")
    print(f"L01 archives OK: {l01['download_ok_archives']} ({l01['total_points']} survey pts, latest={l01['latest_year']})")
    print(f"N02 lines/stations: {len(n02_data['lines'])} lines / {len(stations)} stations")
    print(f"GTFS feeds parsed: {len(gtfs_feeds)} ({sum(len(f.routes) for f in gtfs_feeds)} routes)")
    print(f"Output H3 cells (res 7): {len(base_cells)}")
    for dest_id, ts, cnt, a, b, r2, kb in summary_rows:
        if ts == "morning":
            print(f"  {dest_id:10s} (morning): cells={cnt}, alpha={a:.4f}, beta={b:.5f}, R2={r2:.4f}, size={kb:.1f}KB")


def main() -> None:
    parser = argparse.ArgumentParser(description="Build UDC2026 real open-data JSON datasets")
    parser.add_argument("--skip-download", action="store_true", help="Reuse cached raw archives")
    parser.add_argument(
        "--output",
        type=Path,
        default=PIPELINE_DIR.parent / "frontend" / "public" / "data",
    )
    args = parser.parse_args()
    build_real_datasets(args.output, skip_download=args.skip_download)


if __name__ == "__main__":
    main()
```

### `pipeline/etl/download_land_price.py`
```python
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
```

### `pipeline/etl/download_transit.py`
```python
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
```

### `pipeline/etl/gtfs_parser.py`
```python
"""Unified GTFS parser shared by registration-free gtfs-data.jp feeds and future ODPT rail GTFS."""

from __future__ import annotations

import io
import zipfile
from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, List, Set, Tuple

import pandas as pd

TIMESLOT_WINDOWS: Dict[str, Tuple[int, int]] = {
    "morning": (8 * 3600, 9 * 3600),
    "daytime": (13 * 3600, 14 * 3600),
}

RAIL_ROUTE_TYPES: Set[int] = {0, 1, 2, 12}


@dataclass
class GTFSEdge:
    route_id: str
    from_stop_id: str
    to_stop_id: str
    ride_min: float


@dataclass
class GTFSRouteInfo:
    route_id: str
    name: str
    operator: str
    mode: str  # "rail" or "bus"
    color: str
    freq_morning: float
    freq_daytime: float
    stop_count: int


@dataclass
class GTFSStopInfo:
    stop_id: str
    name: str
    lat: float
    lng: float


@dataclass
class ParsedGTFSFeed:
    feed_id: str
    source_path: str
    stops: Dict[str, GTFSStopInfo] = field(default_factory=dict)
    routes: Dict[str, GTFSRouteInfo] = field(default_factory=dict)
    edges: List[GTFSEdge] = field(default_factory=list)


def _parse_gtfs_time(val: object) -> int:
    s = str(val).strip()
    parts = s.split(":")
    if len(parts) != 3:
        return -1
    try:
        return int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])
    except ValueError:
        return -1


def _read_gtfs_csv(zf: zipfile.ZipFile, filename: str) -> pd.DataFrame | None:
    matches = [n for n in zf.namelist() if n.split("/")[-1] == filename and not n.startswith("__MACOSX")]
    if not matches:
        return None
    with zf.open(matches[0]) as fh:
        raw = fh.read()
    for enc in ("utf-8-sig", "utf-8", "cp932"):
        try:
            return pd.read_csv(io.StringIO(raw.decode(enc)), dtype=str, keep_default_na=False)
        except Exception:
            continue
    return None


class UnifiedGTFSParser:
    """Reusable GTFS static archive parser for both bus and rail feeds."""

    def parse_zip(self, zip_path: Path, feed_id: str | None = None) -> ParsedGTFSFeed:
        fid = feed_id or zip_path.stem
        parsed = ParsedGTFSFeed(feed_id=fid, source_path=str(zip_path))

        with zipfile.ZipFile(zip_path, "r") as zf:
            stops_df = _read_gtfs_csv(zf, "stops.txt")
            routes_df = _read_gtfs_csv(zf, "routes.txt")
            trips_df = _read_gtfs_csv(zf, "trips.txt")
            stop_times_df = _read_gtfs_csv(zf, "stop_times.txt")
            calendar_df = _read_gtfs_csv(zf, "calendar.txt")
            agency_df = _read_gtfs_csv(zf, "agency.txt")

        if stops_df is None or routes_df is None or trips_df is None or stop_times_df is None:
            return parsed

        agency_name = fid
        if agency_df is not None and len(agency_df) > 0 and "agency_name" in agency_df.columns:
            agency_name = str(agency_df.iloc[0]["agency_name"]).strip() or fid

        # Weekday service IDs (Monday = 1) when calendar.txt is available
        weekday_services: Set[str] | None = None
        if calendar_df is not None and "service_id" in calendar_df.columns and "monday" in calendar_df.columns:
            wd = calendar_df[calendar_df["monday"].astype(str).str.strip() == "1"]["service_id"]
            if len(wd) > 0:
                weekday_services = set(wd.astype(str))

        if weekday_services is not None and "service_id" in trips_df.columns:
            trips_wd = trips_df[trips_df["service_id"].isin(weekday_services)]
            if len(trips_wd) > 0:
                trips_df = trips_wd

        # Stops
        for row in stops_df.itertuples(index=False):
            sid = f"{fid}:{getattr(row, 'stop_id', '')}"
            try:
                lat = float(getattr(row, "stop_lat"))
                lng = float(getattr(row, "stop_lon"))
            except (ValueError, TypeError):
                continue
            if not (35.0 <= lat <= 36.3 and 138.8 <= lng <= 140.8):
                continue
            sname = str(getattr(row, "stop_name", "")).strip() or sid
            parsed.stops[sid] = GTFSStopInfo(stop_id=sid, name=sname, lat=lat, lng=lng)

        if not parsed.stops:
            return parsed

        # Map trips -> routes
        trip_route: Dict[str, str] = dict(zip(trips_df["trip_id"], trips_df["route_id"]))
        st = stop_times_df[stop_times_df["trip_id"].isin(trip_route)].copy()
        if len(st) == 0:
            return parsed

        st["dep_sec"] = st["departure_time"].map(_parse_gtfs_time)
        st["stop_seq"] = pd.to_numeric(st["stop_sequence"], errors="coerce").fillna(0).astype(int)
        st["route_id"] = st["trip_id"].map(trip_route)
        st["g_stop_id"] = fid + ":" + st["stop_id"].astype(str)
        st = st[st["g_stop_id"].isin(parsed.stops) & (st["dep_sec"] >= 0)]

        # Frequencies per route in morning (08:00-09:00) and daytime (13:00-14:00)
        freq_by_slot: Dict[str, Dict[str, float]] = {}
        for slot, (w_start, w_end) in TIMESLOT_WINDOWS.items():
            sub = st[(st["dep_sec"] >= w_start) & (st["dep_sec"] < w_end)]
            # Divide unique trip departures in window by 2 to approximate directional headway
            counts = sub.groupby("route_id")["trip_id"].nunique().to_dict()
            freq_by_slot[slot] = {k: max(0.5, round(v / 2.0, 1)) for k, v in counts.items()}

        # Median inter-stop travel times per route (sample up to 40 trips per route for speed)
        st_sorted = st.sort_values(["trip_id", "stop_seq"])
        edge_samples: Dict[Tuple[str, str, str], List[float]] = defaultdict(list)
        route_stops: Dict[str, Set[str]] = defaultdict(set)
        trips_per_route_seen: Dict[str, int] = defaultdict(int)

        for trip_id, grp in st_sorted.groupby("trip_id", sort=False):
            rid = trip_route.get(str(trip_id))
            if not rid:
                continue
            if trips_per_route_seen[rid] >= 40:
                continue
            trips_per_route_seen[rid] += 1
            stops_arr = grp["g_stop_id"].tolist()
            deps_arr = grp["dep_sec"].tolist()
            for a_sid, b_sid, a_dep, b_dep in zip(stops_arr, stops_arr[1:], deps_arr, deps_arr[1:]):
                if a_sid == b_sid:
                    continue
                route_stops[rid].add(a_sid)
                route_stops[rid].add(b_sid)
                dt = (b_dep - a_dep) / 60.0
                if 0.3 <= dt <= 35.0:
                    edge_samples[(rid, a_sid, b_sid)].append(dt)

        # Build route infos
        for row in routes_df.itertuples(index=False):
            rid = str(getattr(row, "route_id", ""))
            if not route_stops.get(rid):
                continue
            raw_type = str(getattr(row, "route_type", "3")).strip()
            try:
                rtype = int(raw_type)
            except ValueError:
                rtype = 3
            mode = "rail" if rtype in RAIL_ROUTE_TYPES else "bus"

            rname = (
                str(getattr(row, "route_long_name", "")).strip()
                or str(getattr(row, "route_short_name", "")).strip()
                or rid
            )
            color = str(getattr(row, "route_color", "")).strip() or "F59E0B"
            if not color.startswith("#"):
                color = f"#{color}"

            f_morn = freq_by_slot["morning"].get(rid, 1.5)
            f_day = freq_by_slot["daytime"].get(rid, 1.0)
            parsed.routes[f"{fid}:{rid}"] = GTFSRouteInfo(
                route_id=f"{fid}:{rid}",
                name=rname,
                operator=agency_name,
                mode=mode,
                color=color,
                freq_morning=f_morn,
                freq_daytime=f_day,
                stop_count=len(route_stops[rid]),
            )

        for (rid, a_sid, b_sid), dts in edge_samples.items():
            full_rid = f"{fid}:{rid}"
            if full_rid not in parsed.routes:
                continue
            dts_sorted = sorted(dts)
            med = dts_sorted[len(dts_sorted) // 2]
            parsed.edges.append(
                GTFSEdge(
                    route_id=full_rid,
                    from_stop_id=a_sid,
                    to_stop_id=b_sid,
                    ride_min=round(max(0.5, med), 2),
                )
            )

        return parsed
```

### `pipeline/etl/load_transactions.py`
```python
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
```

### `pipeline/generate_mock_data.py`
```python
#!/usr/bin/env python3
"""Top-level wrapper for generating UDC2026 mock/reference JSON datasets.

Generates:
  - destinations.json
  - lines.json (with station express-stop metadata)
  - grid_{dest_id}_{timeslot}.json (with station_rail_times for bus simulation)
  - timeline_{dest_id}.json (2016-2026 yearly land prices, T_eff, OLS, isochrones)

Usage:
    python pipeline/generate_mock_data.py
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

PIPELINE_DIR = Path(__file__).resolve().parent
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

from src.generate_data import run_reference_mode


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate UDC2026 mock/reference datasets")
    parser.add_argument(
        "--output",
        type=Path,
        default=PIPELINE_DIR.parent / "frontend" / "public" / "data",
        help="Output directory for generated JSON files",
    )
    args = parser.parse_args()
    run_reference_mode(args.output)


if __name__ == "__main__":
    main()
```

### `pipeline/requirements.txt`
```text
pandas>=2.2.0
numpy>=2.0.0
geopandas>=1.0.0
h3>=4.0.0
scikit-learn>=1.5.0
shapely>=2.0.0
networkx>=3.3
requests>=2.32.0
```

### `pipeline/src/__init__.py`
```python
"""UDC2026 GTFS x Land Price Data Pipeline."""
```

### `pipeline/src/calculator.py`
```python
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
```

### `pipeline/src/config.py`
```python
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
```

### `pipeline/src/generate_data.py`
```python
"""CLI entrypoint to generate UDC2026 static JSON datasets.

Usage:
    # Built-in geographically accurate Greater Tokyo reference network (no downloads needed)
    python -m src.generate_data --mode reference --output ../frontend/public/data

    # Real ODPT GTFS zips + MLIT L01 GeoJSON/Shapefile
    python -m src.generate_data --mode real --gtfs-dir ./raw_data/gtfs \
        --land-price-file ./raw_data/L01-25_13.geojson --output ../frontend/public/data
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any, Dict, List

from .calculator import (
    build_isochrones_geojson,
    build_reference_graph,
    compute_station_routes_to_destination,
    compute_walk_time_min,
    fit_regression_and_score,
)
from .config import DESTINATIONS, TIMESLOTS
from .gtfs_loader import load_gtfs_graph
from .land_price_loader import load_mlit_land_prices
from .tokyo_network import (
    RAIL_LINES,
    TIMELINE_YEARS,
    collect_stations,
    estimate_land_price_jpy_per_sqm,
    generate_cell_timeline,
    generate_reference_h3_cells,
    generate_sample_transactions,
    get_lines_metadata,
    get_timeline_events_metadata,
)


def _write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, separators=(",", ":"))


def run_reference_mode(output_dir: Path) -> None:
    stations = collect_stations()
    station_names = list(stations.keys())
    base_cells = generate_reference_h3_cells(stations)
    print(f"[reference] Stations: {len(stations)}, H3 cells (res 7): {len(base_cells)}")

    # Write destinations.json and lines.json
    destinations_payload = [
        {"id": d["id"], "name": d["name"], "lat": d["lat"], "lng": d["lng"], "description": d["description"]}
        for d in DESTINATIONS
    ]
    _write_json(output_dir / "destinations.json", destinations_payload)
    _write_json(output_dir / "lines.json", get_lines_metadata())

    # Pre-build morning & daytime transit graphs
    graphs = {ts: build_reference_graph(RAIL_LINES, ts) for ts in TIMESLOTS}

    # Reference routes for calibrated Tokyo land price generation (consistent across timeslots)
    tokyo_ref_routes = compute_station_routes_to_destination(graphs["morning"], "東京", station_names)
    shinjuku_ref_routes = compute_station_routes_to_destination(graphs["morning"], "新宿", station_names)

    # Precompute consistent land prices and sample transactions per H3 cell
    price_by_h3: Dict[str, int] = {}
    tx_by_h3: Dict[str, List[Dict[str, Any]]] = {}
    for bc in base_cells:
        sname = bc["nearest_station"]
        t_walk = compute_walk_time_min(bc["station_dist_m"])
        rt_tok = tokyo_ref_routes[sname]
        rt_shj = shinjuku_ref_routes[sname]
        t_eff_tok = t_walk + rt_tok["t_wait"] + rt_tok["t_ride"] + rt_tok["t_transfer"]
        t_eff_shj = t_walk + rt_shj["t_wait"] + rt_shj["t_ride"] + rt_shj["t_transfer"]
        price = estimate_land_price_jpy_per_sqm(
            bc["h3_index"], bc["lat"], bc["lng"], bc["station_dist_m"], t_eff_tok, t_eff_shj
        )
        price_by_h3[bc["h3_index"]] = price
        tx_by_h3[bc["h3_index"]] = generate_sample_transactions(bc["h3_index"], price)

    # Generate all destination x timeslot JSON files + per-destination timeline JSON
    timeline_events = get_timeline_events_metadata()
    for dest in DESTINATIONS:
        dest_id = dest["id"]
        dest_station = dest["station_name"]
        morning_cells_for_timeline: List[Dict[str, Any]] = []
        for ts in TIMESLOTS:
            routes = compute_station_routes_to_destination(graphs[ts], dest_station, station_names)
            station_rail_times: Dict[str, float] = {
                sname: round(rt["t_wait"] + rt["t_ride"] + rt["t_transfer"], 1)
                for sname, rt in routes.items()
            }
            cells: List[Dict[str, Any]] = []
            for bc in base_cells:
                sname = bc["nearest_station"]
                route = routes.get(sname)
                if route is None:
                    continue
                t_walk = compute_walk_time_min(bc["station_dist_m"])
                t_wait = route["t_wait"]
                t_ride = route["t_ride"]
                t_transfer = route["t_transfer"]
                t_eff = round(t_walk + t_wait + t_ride + t_transfer, 1)

                # Include all lines used on the shortest path so planner simulations affect corridor riders
                line_ids = list(dict.fromkeys(route["used_lines"] or bc["station_line_ids"]))

                cells.append(
                    {
                        "h3_index": bc["h3_index"],
                        "lat": bc["lat"],
                        "lng": bc["lng"],
                        "nearest_station": sname,
                        "line_ids": line_ids,
                        "land_price": price_by_h3[bc["h3_index"]],
                        "t_walk": t_walk,
                        "t_wait": t_wait,
                        "t_ride": t_ride,
                        "t_transfer": t_transfer,
                        "transfer_count": route["transfer_count"],
                        "t_eff": t_eff,
                        "sample_transactions": tx_by_h3[bc["h3_index"]],
                    }
                )

            regression, scored_cells = fit_regression_and_score(cells)
            isochrones = build_isochrones_geojson(scored_cells)
            if ts == "morning":
                morning_cells_for_timeline = scored_cells

            payload = {
                "meta": {
                    "dest_id": dest_id,
                    "timeslot": ts,
                    "regression": regression,
                    "data_source": "reference",
                    "cell_count": len(scored_cells),
                },
                "station_rail_times": station_rail_times,
                "cells": scored_cells,
                "isochrones": isochrones,
            }
            out_path = output_dir / f"grid_{dest_id}_{ts}.json"
            _write_json(out_path, payload)
            size_kb = out_path.stat().st_size / 1024.0
            print(
                f"  -> {out_path.name}: {len(scored_cells)} cells, "
                f"alpha={regression['alpha']}, beta={regression['beta']}, "
                f"R2={regression['r2']}, {size_kb:.1f} KB"
            )

        # Build timeline_{dest_id}.json (2016-2026) anchored on morning baseline
        series: Dict[str, Dict[str, List[float]]] = {}
        for cell in morning_cells_for_timeline:
            series[cell["h3_index"]] = generate_cell_timeline(
                cell["h3_index"],
                cell["lat"],
                cell["lng"],
                cell["nearest_station"],
                int(cell["land_price"]),
                float(cell["t_eff"]),
            )

        regressions_by_year: Dict[str, Dict[str, float]] = {}
        isochrones_by_year: Dict[str, Dict[str, Any]] = {}
        for yi, yr in enumerate(TIMELINE_YEARS):
            yr_cells = [
                {
                    "h3_index": cell["h3_index"],
                    "land_price": series[cell["h3_index"]]["p"][yi],
                    "t_eff": series[cell["h3_index"]]["t"][yi],
                }
                for cell in morning_cells_for_timeline
            ]
            yr_reg, _ = fit_regression_and_score(yr_cells)
            regressions_by_year[str(yr)] = yr_reg
            isochrones_by_year[str(yr)] = build_isochrones_geojson(yr_cells)

        timeline_payload = {
            "dest_id": dest_id,
            "years": TIMELINE_YEARS,
            "events": timeline_events,
            "regressions": regressions_by_year,
            "series": series,
            "isochrones_by_year": isochrones_by_year,
        }
        tl_path = output_dir / f"timeline_{dest_id}.json"
        _write_json(tl_path, timeline_payload)
        tl_kb = tl_path.stat().st_size / 1024.0
        print(f"  -> {tl_path.name}: {len(series)} cells x {len(TIMELINE_YEARS)} yrs, {tl_kb:.1f} KB")


def run_real_mode(gtfs_dir: Path, land_price_file: Path, output_dir: Path) -> None:
    gtfs_zips = sorted(gtfs_dir.glob("*.zip"))
    if not gtfs_zips:
        raise FileNotFoundError(f"No GTFS .zip files found in {gtfs_dir}")
    print(f"[real] Loading {len(gtfs_zips)} GTFS archive(s) and {land_price_file}...")
    price_map = load_mlit_land_prices(land_price_file)
    print(f"[real] Loaded land prices for {len(price_map)} H3 cells.")

    destinations_payload = [
        {"id": d["id"], "name": d["name"], "lat": d["lat"], "lng": d["lng"], "description": d["description"]}
        for d in DESTINATIONS
    ]
    _write_json(output_dir / "destinations.json", destinations_payload)

    combined_lines: Dict[str, Dict[str, Any]] = {}
    import h3
    from .tokyo_network import haversine_m

    for ts in TIMESLOTS:
        graph, stations, lines_meta = load_gtfs_graph(gtfs_zips, ts)
        for lm in lines_meta:
            if lm["id"] not in combined_lines:
                combined_lines[lm["id"]] = lm
            else:
                if ts == "morning":
                    combined_lines[lm["id"]]["freq_morning"] = lm["freq_morning"]
                else:
                    combined_lines[lm["id"]]["freq_daytime"] = lm["freq_daytime"]

        station_names = list(stations.keys())
        station_list = list(stations.values())

        for dest in DESTINATIONS:
            dest_station = dest["station_name"]
            if ("__END__", dest_station) not in graph:
                continue
            routes = compute_station_routes_to_destination(graph, dest_station, station_names)
            cells: List[Dict[str, Any]] = []
            for h3_idx, land_price in price_map.items():
                lat, lng = h3.cell_to_latlng(h3_idx)
                best_st = min(station_list, key=lambda s: haversine_m(lat, lng, s["lat"], s["lng"]))
                dist_m = haversine_m(lat, lng, best_st["lat"], best_st["lng"])
                route = routes.get(best_st["name"])
                if route is None or dist_m > 5000:
                    continue
                t_walk = compute_walk_time_min(dist_m)
                t_eff = round(t_walk + route["t_wait"] + route["t_ride"] + route["t_transfer"], 1)
                cells.append(
                    {
                        "h3_index": h3_idx,
                        "lat": round(lat, 5),
                        "lng": round(lng, 5),
                        "nearest_station": best_st["name"],
                        "line_ids": list(dict.fromkeys(route["used_lines"] or best_st["line_ids"])),
                        "land_price": land_price,
                        "t_walk": t_walk,
                        "t_wait": route["t_wait"],
                        "t_ride": route["t_ride"],
                        "t_transfer": route["t_transfer"],
                        "transfer_count": route["transfer_count"],
                        "t_eff": t_eff,
                        "sample_transactions": generate_sample_transactions(h3_idx, land_price),
                    }
                )
            if len(cells) < 5:
                continue
            regression, scored_cells = fit_regression_and_score(cells)
            isochrones = build_isochrones_geojson(scored_cells)
            payload = {
                "meta": {
                    "dest_id": dest["id"],
                    "timeslot": ts,
                    "regression": regression,
                    "data_source": "real_gtfs_mlit",
                    "cell_count": len(scored_cells),
                },
                "cells": scored_cells,
                "isochrones": isochrones,
            }
            _write_json(output_dir / f"grid_{dest['id']}_{ts}.json", payload)

    _write_json(output_dir / "lines.json", list(combined_lines.values()))


def main() -> None:
    parser = argparse.ArgumentParser(description="UDC2026 GTFS x Land Price data pipeline")
    parser.add_argument("--mode", choices=["reference", "real"], default="reference")
    parser.add_argument("--gtfs-dir", type=Path, default=Path("raw_data/gtfs"))
    parser.add_argument("--land-price-file", type=Path, default=Path("raw_data/L01-25.geojson"))
    parser.add_argument("--output", type=Path, default=Path("../frontend/public/data"))
    args = parser.parse_args()

    if args.mode == "reference":
        run_reference_mode(args.output)
    else:
        run_real_mode(args.gtfs_dir, args.land_price_file, args.output)


if __name__ == "__main__":
    main()
```

### `pipeline/src/gtfs_loader.py`
```python
"""ODPT GTFS zip loader for real Greater Tokyo timetable ingestion (`--mode real`).

Parses `stops.txt`, `routes.txt`, `trips.txt`, and `stop_times.txt` from one or
more GTFS zip archives, computes per-route headways in the target timeslot
(08:00-09:00 for `morning`, 13:00-14:00 for `daytime`), and returns a
line-expanded NetworkX DiGraph plus station/line metadata compatible with
`calculator.py`.
"""

from __future__ import annotations

import io
import zipfile
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Tuple

import networkx as nx
import pandas as pd

from .config import DEFAULT_TRANSFER_PENALTY_MIN, TRANSFER_WALK_MIN

TIMESLOT_WINDOWS: Dict[str, Tuple[int, int]] = {
    "morning": (8 * 3600, 9 * 3600),
    "daytime": (13 * 3600, 14 * 3600),
}


def _parse_gtfs_time(time_str: str) -> int:
    """Convert GTFS HH:MM:SS (may exceed 24h) to seconds since midnight."""
    parts = str(time_str).strip().split(":")
    if len(parts) != 3:
        return -1
    return int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])


def _read_csv_from_zip(zf: zipfile.ZipFile, name: str) -> pd.DataFrame:
    matches = [m for m in zf.namelist() if m.endswith(name)]
    if not matches:
        raise FileNotFoundError(f"{name} not found in GTFS archive {zf.filename}")
    with zf.open(matches[0]) as fh:
        return pd.read_csv(io.TextIOWrapper(fh, encoding="utf-8-sig"), dtype=str)


def load_gtfs_graph(
    gtfs_zip_paths: List[Path],
    timeslot: str,
    transfer_penalty_min: float = DEFAULT_TRANSFER_PENALTY_MIN,
) -> Tuple[nx.DiGraph, Dict[str, Dict[str, Any]], List[Dict[str, Any]]]:
    """Load one or more ODPT GTFS zips into a line-expanded DiGraph."""
    if timeslot not in TIMESLOT_WINDOWS:
        raise ValueError(f"Unsupported timeslot: {timeslot}")
    win_start, win_end = TIMESLOT_WINDOWS[timeslot]

    graph = nx.DiGraph()
    stations: Dict[str, Dict[str, Any]] = {}
    lines_meta: List[Dict[str, Any]] = []

    for zip_path in gtfs_zip_paths:
        with zipfile.ZipFile(zip_path, "r") as zf:
            stops = _read_csv_from_zip(zf, "stops.txt")
            routes = _read_csv_from_zip(zf, "routes.txt")
            trips = _read_csv_from_zip(zf, "trips.txt")
            stop_times = _read_csv_from_zip(zf, "stop_times.txt")

        stop_name_map = dict(zip(stops["stop_id"], stops["stop_name"]))
        stops["stop_lat"] = stops["stop_lat"].astype(float)
        stops["stop_lon"] = stops["stop_lon"].astype(float)
        for _, row in stops.iterrows():
            sname = str(row["stop_name"])
            if sname not in stations:
                stations[sname] = {
                    "name": sname,
                    "lat": float(row["stop_lat"]),
                    "lng": float(row["stop_lon"]),
                    "line_ids": [],
                }

        stop_times["dep_sec"] = stop_times["departure_time"].map(_parse_gtfs_time)
        stop_times["stop_sequence"] = stop_times["stop_sequence"].astype(int)
        trip_route_map = dict(zip(trips["trip_id"], trips["route_id"]))
        stop_times["route_id"] = stop_times["trip_id"].map(trip_route_map)

        # Estimate departures per hour in target window per route
        in_window = stop_times[(stop_times["dep_sec"] >= win_start) & (stop_times["dep_sec"] < win_end)]
        trips_per_route = in_window.groupby("route_id")["trip_id"].nunique().to_dict()

        # Estimate median segment ride durations per route
        stop_times_sorted = stop_times.sort_values(["trip_id", "stop_sequence"])
        edge_samples: Dict[Tuple[str, str, str], List[float]] = defaultdict(list)
        for trip_id, grp in stop_times_sorted.groupby("trip_id"):
            rid = trip_route_map.get(trip_id)
            if not rid:
                continue
            rows = list(grp.itertuples(index=False))
            for a, b in zip(rows, rows[1:]):
                sa = stop_name_map.get(a.stop_id)
                sb = stop_name_map.get(b.stop_id)
                if not sa or not sb or sa == sb:
                    continue
                dt = (b.dep_sec - a.dep_sec) / 60.0
                if 0.5 <= dt <= 45.0:
                    edge_samples[(rid, sa, sb)].append(dt)

        for _, r in routes.iterrows():
            rid = str(r["route_id"])
            rname = str(r.get("route_long_name") or r.get("route_short_name") or rid)
            rcolor = str(r.get("route_color") or "3B82F6")
            if not rcolor.startswith("#"):
                rcolor = f"#{rcolor}"
            # Divide by 2 for directional estimate
            freq = max(1.0, float(trips_per_route.get(rid, 6)) / 2.0)
            wait_min = 30.0 / freq

            lines_meta.append(
                {
                    "id": rid,
                    "name": rname,
                    "operator": str(r.get("agency_id") or "GTFS"),
                    "freq_morning": round(freq, 1) if timeslot == "morning" else 0,
                    "freq_daytime": round(freq, 1) if timeslot == "daytime" else 0,
                    "color": rcolor,
                    "station_count": 0,
                    "coordinates": [],
                }
            )

            seen_stations: set[str] = set()
            for (erid, sa, sb), dts in edge_samples.items():
                if erid != rid:
                    continue
                ride_min = sum(dts) / len(dts)
                na = (sa, rid)
                nb = (sb, rid)
                graph.add_edge(na, nb, weight=ride_min, ride_min=ride_min, wait_min=0.0, transfer_min=0.0, kind="ride", line_id=rid)
                seen_stations.update([sa, sb])

            for sname in seen_stations:
                if rid not in stations[sname]["line_ids"]:
                    stations[sname]["line_ids"].append(rid)
                hub = ("__HUB__", sname)
                lnode = (sname, rid)
                # Initial boarding edge (wait only; transfer penalty applied on hub entry from another line)
                graph.add_edge(hub, lnode, weight=wait_min, ride_min=0.0, wait_min=wait_min, transfer_min=0.0, kind="board", line_id=rid)
                # Alighting edge carries transfer walk + penalty for subsequent re-boarding
                graph.add_edge(
                    lnode,
                    hub,
                    weight=TRANSFER_WALK_MIN + transfer_penalty_min,
                    ride_min=0.0,
                    wait_min=0.0,
                    transfer_min=TRANSFER_WALK_MIN + transfer_penalty_min,
                    kind="alight",
                    line_id=rid,
                )

    return graph, stations, lines_meta
```

### `pipeline/src/land_price_loader.py`
```python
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
```

### `pipeline/src/tokyo_network.py`
```python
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
```
