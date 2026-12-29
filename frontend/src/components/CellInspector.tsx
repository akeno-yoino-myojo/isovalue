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
  Mountain,
  MousePointerClick,
  ShieldAlert,
  SlidersHorizontal,
  TrainFront,
  TrendingDown,
  Users,
  Waves,
} from "lucide-react";
import { FLOOD_RANK_LABELS, formatManYenPerSqm, formatPriceYen } from "@/lib/colors";
import { estimateHousingCosts } from "@/lib/housingEstimate";
import { useLocale } from "@/lib/i18n";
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

type InspectorSectionKey = "basics" | "housing" | "trend" | "portals" | "transactions";
const INSPECTOR_STORAGE_KEY = "isovalue-inspector-sections";
const DEFAULT_SECTIONS: Record<InspectorSectionKey, boolean> = {
  basics: true,
  housing: true,
  trend: true,
  portals: true,
  transactions: true,
};
const SECTION_OPTIONS: Array<{ key: InspectorSectionKey; label: string }> = [
  { key: "basics", label: "基本情報・人口・防災" },
  { key: "housing", label: "物件総額・家賃目安" },
  { key: "trend", label: "地価10年推移" },
  { key: "portals", label: "物件検索リンク" },
  { key: "transactions", label: "周辺成約事例" },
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
  const { t } = useLocale();
  const [propertyCategory, setPropertyCategory] = React.useState<PropertyCategory>("rent");
  const [sectionsOpen, setSectionsOpen] = React.useState(false);
  const [visibleSections, setVisibleSections] =
    React.useState<Record<InspectorSectionKey, boolean>>(DEFAULT_SECTIONS);
  const sectionsRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(INSPECTOR_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Record<InspectorSectionKey, boolean>>;
        setVisibleSections((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  React.useEffect(() => {
    if (!sectionsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (sectionsRef.current && !sectionsRef.current.contains(e.target as Node)) {
        setSectionsOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [sectionsOpen]);

  const toggleSection = React.useCallback((key: InspectorSectionKey) => {
    setVisibleSections((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(INSPECTOR_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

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
          <div className="relative flex shrink-0 items-center gap-1.5" ref={sectionsRef}>
            <span className="font-mono text-[10px] text-[var(--text-faint)]">
              {cell.h3_index.slice(0, 8)}
            </span>
            <button
              type="button"
              onClick={() => setSectionsOpen((v) => !v)}
              title="表示する項目をカスタマイズ"
              className="flex items-center gap-0.5 rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[9px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <SlidersHorizontal className="h-2.5 w-2.5" strokeWidth={1.75} />
              {t("表示", "Fields")}
            </button>
            {sectionsOpen && (
              <div className="absolute right-0 top-[24px] z-30 w-[184px] rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 space-y-1">
                <div className="px-1 text-[9px] font-semibold text-[var(--text-muted)]">
                  {t("詳細パネルの表示項目", "Visible Detail Sections")}
                </div>
                {SECTION_OPTIONS.map((opt) => (
                  <label
                    key={opt.key}
                    className="flex cursor-pointer items-center gap-2 rounded-sm px-1.5 py-1 text-[10px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <input
                      type="checkbox"
                      checked={visibleSections[opt.key]}
                      onChange={() => toggleSection(opt.key)}
                      className="accent-[var(--accent)]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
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
                {cell.intervention_type === "access"
                  ? "駅アクセス改善効果"
                  : cell.intervention_type === "transfer"
                  ? "乗換改善効果"
                  : "急行停車・速達化効果"}
                : -{cell.express_saving_min}分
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

      {/* Area Basic Info: Population, Demographics, Ridership, Elevation & Hazard */}
      {visibleSections.basics && (cell.pop !== undefined || cell.elev !== undefined || cell.station_ridership !== undefined) && (
        <section className="border-b border-[var(--border-hairline)] p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-primary)]">
              <Users className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
              {t("エリア基本情報（人口・地形・防災）", "Area Profile (Pop / Terrain / Hazard)")}
            </h3>
            <span className="text-[9px] text-[var(--text-faint)]">{t("国交省・国土地理院", "MLIT / GSI")}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 tabular-nums text-[10px]">
            {cell.pop !== undefined && (
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1.5">
                <div className="text-[9px] text-[var(--text-muted)]">推計人口 / 密度（2025）</div>
                <div className="mt-0.5 font-semibold text-[var(--text-primary)]">
                  {cell.pop.toLocaleString("ja-JP")}人
                  <span className="ml-1 text-[9px] font-normal text-[var(--text-muted)]">
                    {(cell.pop_d ?? 0).toLocaleString("ja-JP")}/km²
                  </span>
                </div>
              </div>
            )}
            {cell.pop_chg40 !== undefined && (
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1.5">
                <div className="text-[9px] text-[var(--text-muted)]">将来人口増減（→2040）</div>
                <div
                  className={`mt-0.5 font-semibold ${
                    cell.pop_chg40 >= 0 ? "text-[var(--pos-text)]" : "text-[var(--neg-text)]"
                  }`}
                >
                  {cell.pop_chg40 >= 0 ? "+" : ""}
                  {cell.pop_chg40.toFixed(1)}%
                  <span className="ml-1 text-[9px] font-normal text-[var(--text-muted)]">
                    高齢 {(cell.old_pct ?? 0).toFixed(1)}%
                  </span>
                </div>
              </div>
            )}
            {cell.station_ridership !== undefined && (
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1.5">
                <div className="flex items-center gap-1 text-[9px] text-[var(--text-muted)]">
                  <TrainFront className="h-2.5 w-2.5" strokeWidth={1.75} />
                  {cleanStation}駅 乗降客数
                </div>
                <div className="mt-0.5 font-semibold text-[var(--text-primary)]">
                  {cell.station_ridership.toLocaleString("ja-JP")}
                  <span className="ml-0.5 text-[9px] font-normal text-[var(--text-faint)]">人/日</span>
                </div>
              </div>
            )}
            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1.5">
              <div className="flex items-center gap-1 text-[9px] text-[var(--text-muted)]">
                <Mountain className="h-2.5 w-2.5" strokeWidth={1.75} />
                標高 / 洪水浸水想定
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-1 font-semibold text-[var(--text-primary)]">
                <span>
                  {cell.elev !== null && cell.elev !== undefined ? `${cell.elev.toFixed(1)}m` : "—"}
                </span>
                <span className="text-[var(--text-faint)]">/</span>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-sm px-1 text-[9px] ${
                    (cell.flood ?? 0) === 0
                      ? "bg-[var(--pos-bg)] text-[var(--pos-text)]"
                      : (cell.flood ?? 0) >= 3
                      ? "bg-[var(--neg-bg)] text-[var(--neg-text)]"
                      : "bg-[var(--warn-bg)] text-[var(--warn-text)]"
                  }`}
                >
                  <ShieldAlert className="h-2.5 w-2.5" strokeWidth={1.75} />
                  {FLOOD_RANK_LABELS[Math.max(0, Math.min(5, Math.round(cell.flood ?? 0)))]}
                </span>
              </div>
            </div>
          </div>
          {cell.work_pct !== undefined && cell.work_pct > 0 && (
            <div className="text-[9px] text-[var(--text-faint)] tabular-nums">
              生産年齢人口（15–64歳）比率: {cell.work_pct.toFixed(1)}%
            </div>
          )}
        </section>
      )}

      {/* Housing Total Price & Rent Estimate (Proposal #2) */}
      {visibleSections.housing && (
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
      )}

      {/* 10-Year Land Price Trend Chart (2016 - 2026) */}
      {visibleSections.trend && cellTrajectory.length >= 2 && (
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
      {mode === "buyer" && visibleSections.portals && (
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
      {visibleSections.transactions && (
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
      )}
    </div>
  );
}
