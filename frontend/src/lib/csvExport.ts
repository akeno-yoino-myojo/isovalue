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
  if (state.pMax !== undefined && state.pMax !== 300) params.set("pMax", String(Math.round(state.pMax)));
  if (state.tMin !== undefined && state.tMin > 0) params.set("tMin", String(Math.round(state.tMin)));
  if (state.tMax !== undefined && state.tMax !== 60) params.set("tMax", String(Math.round(state.tMax)));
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
