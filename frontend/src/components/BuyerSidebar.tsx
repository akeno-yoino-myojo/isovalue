"use client";

import React from "react";
import {
  ArrowLeftRight,
  Clock,
  Download,
  Landmark,
  Route,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrainFront,
  TrendingDown,
} from "lucide-react";
import { formatManYenPerSqm } from "@/lib/colors";
import { estimateHousingCosts } from "@/lib/housingEstimate";
import { useLocale } from "@/lib/i18n";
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
  excludeFloodRisk?: boolean;
  onToggleExcludeFloodRisk?: () => void;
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
  excludeFloodRisk = false,
  onToggleExcludeFloodRisk,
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
  const { t } = useLocale();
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
    <div className="custom-scroll flex min-h-0 flex-1 flex-col overflow-y-auto lg:overflow-hidden">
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

        {/* Optional Flood Risk Exclusion Filter */}
        {onToggleExcludeFloodRisk && (
          <button
            type="button"
            onClick={onToggleExcludeFloodRisk}
            className={`flex w-full items-center justify-between rounded border px-2.5 py-1.5 text-[10px] font-medium transition-colors ${
              excludeFloodRisk
                ? "border-[var(--pos-border)] bg-[var(--pos-bg)] text-[var(--pos-text)]"
                : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              {t("洪水浸水想定なしのみ（L2基準）", "Flood-free areas only (L2)")}
            </span>
            <span className="text-[9px] font-semibold">
              {excludeFloodRisk ? "ON" : "OFF"}
            </span>
          </button>
        )}

        {/* 3-way sort & map highlight selector */}
        <div className="grid grid-cols-3 rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-0.5">
          {[
            { id: "fastest" as const, label: t("近い順", "Fastest"), icon: Clock },
            { id: "cheapest" as const, label: t("安い順", "Cheapest"), icon: Landmark },
            { id: "undervalued" as const, label: t("割安順", "Best Value"), icon: TrendingDown },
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
              {t("沿線（路線）で絞る", "Filter by Rail Line")}
            </span>
            <span className="tabular-nums text-[var(--text-faint)]">
              {t(`全${lines.length}路線`, `${lines.length} lines`)}
            </span>
          </div>
          <LineSearchCombobox
            lines={lines}
            selectedLineId={selectedBuyerLineId}
            onSelect={onSelectBuyerLine}
            timeslot={timeslot}
            allowClear
            emptyLabel={t("すべての路線", "All Lines")}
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
      <div className="custom-scroll divide-y divide-[var(--border-hairline)] lg:flex-1 lg:overflow-y-auto">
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
