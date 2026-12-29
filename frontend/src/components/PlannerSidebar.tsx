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
  ChevronDown,
  Download,
  Gauge,
  Info,
  RotateCcw,
  Route,
  TrainFront,
  Trash2,
  Undo2,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  DEVELOPABLE_LAND_RATIO,
  PROPERTY_TAX_RATE,
  RAIL_MODAL_SHARE,
  TAX_ASSESSMENT_RATIO,
  VALUE_OF_TIME_JPY_PER_MIN,
  WORKDAYS_PER_YEAR,
} from "@/lib/calc";
import { formatOkuYen } from "@/lib/colors";
import { useLocale } from "@/lib/i18n";
import { formatHourHHMM, getEffectiveFreqForHour } from "@/lib/timeProfile";
import LineSearchCombobox from "./LineSearchCombobox";
import type {
  BusRouteConfig,
  BusStopPoint,
  PlannerMetric,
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
  plannerMetric?: PlannerMetric;
  onPlannerMetricChange?: (m: PlannerMetric) => void;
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
  plannerMetric = "price_lift_pct",
  onPlannerMetricChange,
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
  const { t } = useLocale();
  const activeLine = lines.find((l) => l.id === selectedLineId) ?? lines[0];
  const oldFreq = activeLine
    ? getEffectiveFreqForHour(activeLine.freq_morning, activeLine.freq_daytime, departureHour)
    : 12;

  const topStations = React.useMemo(() => {
    if (!simulation) return [];
    return simulation.stationImpacts.slice(0, 7);
  }, [simulation]);

  const [stationFilter, setStationFilter] = React.useState("");
  const [methodologyOpen, setMethodologyOpen] = React.useState(false);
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

      {/* Shared Transparent Economic KPI Summary */}
      {simulation && (
        <section className="p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-semibold text-[var(--text-secondary)]">
              {t("経済効果サマリー（クリックで地図切替）", "Economic Impact KPIs (click to map)")}
            </span>
            <span className="tabular-nums text-[var(--text-faint)]">
              {t(
                `影響 ${simulation.affectedCellCount}件 / 平均${simulation.avgDeltaTeff > 0 ? "+" : ""}${simulation.avgDeltaTeff.toFixed(1)}分`,
                `${simulation.affectedCellCount} cells / avg ${simulation.avgDeltaTeff > 0 ? "+" : ""}${simulation.avgDeltaTeff.toFixed(1)}m`
              )}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 tabular-nums">
            <button
              type="button"
              onClick={() => onPlannerMetricChange?.("area_value_impact")}
              className={`rounded border p-2 text-left transition-colors ${
                plannerMetric === "area_value_impact"
                  ? "border-[var(--accent)] bg-[var(--bg-selected)]"
                  : isPositive
                  ? "border-[var(--pos-border)] bg-[var(--pos-bg)] hover:border-[var(--accent)]"
                  : "border-[var(--neg-border)] bg-[var(--neg-bg)] hover:border-[var(--accent)]"
              }`}
            >
              <div className="text-[9px] text-[var(--text-secondary)]">
                {t("沿線資産価値インパクト", "Asset Value Impact")}
              </div>
              <div
                className={`mt-0.5 text-sm font-bold leading-tight ${
                  isPositive ? "text-[var(--pos-text)]" : "text-[var(--neg-text)]"
                }`}
              >
                {formatOkuYen(simulation.totalValueImpactOkuJpy)}
              </div>
              <div className="mt-0.5 text-[9px] text-[var(--text-muted)]">
                {t("地価上昇ストック総額", "Total land value stock Δ")}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onPlannerMetricChange?.("time_benefit")}
              className={`rounded border p-2 text-left transition-colors ${
                plannerMetric === "time_benefit"
                  ? "border-[var(--accent)] bg-[var(--bg-selected)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div className="text-[9px] text-[var(--text-muted)]">
                {t("年間時間短縮便益", "Annual Time Benefit")}
              </div>
              <div
                className={`mt-0.5 text-sm font-bold leading-tight ${
                  simulation.annualTimeBenefitOkuJpy >= 0
                    ? "text-[var(--pos-text)]"
                    : "text-[var(--neg-text)]"
                }`}
              >
                {simulation.annualTimeBenefitOkuJpy >= 0 ? "+" : ""}
                {simulation.annualTimeBenefitOkuJpy.toFixed(1)}
                <span className="ml-0.5 text-[9px] font-normal text-[var(--text-muted)]">
                  {t("億/年", "×100M¥/yr")}
                </span>
              </div>
              <div className="mt-0.5 text-[9px] text-[var(--text-muted)]">
                {t("国交省B/C 時間価値基準", "MLIT B/C time value")}
              </div>
            </button>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2">
              <div className="text-[9px] text-[var(--text-muted)]">
                {t("固定資産税増収推計", "Property Tax Upside")}
              </div>
              <div
                className={`mt-0.5 text-sm font-bold leading-tight ${
                  simulation.annualTaxRevenueOkuJpy >= 0
                    ? "text-[var(--accent)]"
                    : "text-[var(--neg-text)]"
                }`}
              >
                {simulation.annualTaxRevenueOkuJpy >= 0 ? "+" : ""}
                {simulation.annualTaxRevenueOkuJpy.toFixed(1)}
                <span className="ml-0.5 text-[9px] font-normal text-[var(--text-muted)]">
                  {t("億/年", "×100M¥/yr")}
                </span>
              </div>
              <div className="mt-0.5 text-[9px] text-[var(--text-muted)]">
                {t("課税標準70%×税率1.4%", "70% base × 1.4% rate")}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onPlannerMetricChange?.("beneficiary_pop")}
              className={`rounded border p-2 text-left transition-colors ${
                plannerMetric === "beneficiary_pop"
                  ? "border-[var(--accent)] bg-[var(--bg-selected)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div className="flex items-center gap-1 text-[9px] text-[var(--text-muted)]">
                <Users className="h-2.5 w-2.5" strokeWidth={1.75} />
                {t("受益人口（短縮域）", "Beneficiary Pop.")}
              </div>
              <div className="mt-0.5 text-sm font-bold leading-tight text-[var(--text-primary)]">
                {(simulation.beneficiaryPop / 10_000).toFixed(1)}
                <span className="ml-0.5 text-[9px] font-normal text-[var(--text-muted)]">
                  {t("万人", "×10k")}
                </span>
              </div>
              <div className="mt-0.5 text-[9px] text-[var(--text-muted)]">
                {t(
                  `鉄道${simulation.railAffectedCellCount} / バス${simulation.busAffectedCellCount}セル`,
                  `Rail ${simulation.railAffectedCellCount} / Bus ${simulation.busAffectedCellCount}`
                )}
              </div>
            </button>
          </div>

          {/* Transparent Economic Formula Accordion */}
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
            <button
              type="button"
              onClick={() => setMethodologyOpen((v) => !v)}
              aria-expanded={methodologyOpen}
              className="flex w-full items-center justify-between px-2.5 py-1.5 text-[10px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <span className="flex items-center gap-1">
                <Info className="h-3 w-3 text-[var(--accent)]" strokeWidth={1.75} />
                {t("経済効果の算出根拠・前提条件", "Economic Methodology & Assumptions")}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[var(--text-muted)] transition-transform ${
                  methodologyOpen ? "rotate-180" : ""
                }`}
                strokeWidth={1.75}
              />
            </button>
            {methodologyOpen && (
              <div className="space-y-1.5 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 text-[10px] leading-relaxed text-[var(--text-secondary)] tabular-nums">
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">① 資産価値インパクト:</span>{" "}
                  H3面積 × 宅地利用係数{Math.round(DEVELOPABLE_LAND_RATIO * 100)}% × 理論地価変化額（回帰係数 β={regression.beta.toFixed(4)}）
                </div>
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">② 年間時間短縮便益:</span>{" "}
                  生産年齢人口 × 鉄道分担率{Math.round(RAIL_MODAL_SHARE * 100)}% × 往復2回 × {WORKDAYS_PER_YEAR}日 × 短縮分 × {VALUE_OF_TIME_JPY_PER_MIN}円/分（2,400円/時換算）
                </div>
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">③ 固定資産税増収推計:</span>{" "}
                  資産価値インパクト × 課税標準{Math.round(TAX_ASSESSMENT_RATIO * 100)}% × 標準税率{(PROPERTY_TAX_RATE * 100).toFixed(1)}%
                </div>
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">④ 受益人口:</span>{" "}
                  実質到達時間が短縮（ΔT_eff &lt; -0.05分）する全セルの2025年推計人口合計（国土数値情報 500mメッシュ H30推計）
                </div>
              </div>
            )}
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
                    <tr>
                      <td className="px-1.5 py-1 text-[var(--text-muted)]">年間便益</td>
                      <td className="px-1.5 py-1 text-right">
                        {scenarioA?.annualTimeBenefitOkuJpy !== undefined
                          ? `${scenarioA.annualTimeBenefitOkuJpy.toFixed(1)}億`
                          : "—"}
                      </td>
                      <td className="px-1.5 py-1 text-right">
                        {scenarioB?.annualTimeBenefitOkuJpy !== undefined
                          ? `${scenarioB.annualTimeBenefitOkuJpy.toFixed(1)}億`
                          : "—"}
                      </td>
                      {scenarioA && scenarioB && (
                        <td className="px-1.5 py-1 text-right font-semibold">
                          {((scenarioB.annualTimeBenefitOkuJpy ?? 0) - (scenarioA.annualTimeBenefitOkuJpy ?? 0)) >= 0 ? "+" : ""}
                          {((scenarioB.annualTimeBenefitOkuJpy ?? 0) - (scenarioA.annualTimeBenefitOkuJpy ?? 0)).toFixed(1)}億
                        </td>
                      )}
                    </tr>
                    <tr>
                      <td className="px-1.5 py-1 text-[var(--text-muted)]">受益人口</td>
                      <td className="px-1.5 py-1 text-right">
                        {scenarioA?.beneficiaryPop !== undefined
                          ? `${(scenarioA.beneficiaryPop / 10_000).toFixed(1)}万`
                          : "—"}
                      </td>
                      <td className="px-1.5 py-1 text-right">
                        {scenarioB?.beneficiaryPop !== undefined
                          ? `${(scenarioB.beneficiaryPop / 10_000).toFixed(1)}万`
                          : "—"}
                      </td>
                      {scenarioA && scenarioB && (
                        <td className="px-1.5 py-1 text-right font-semibold">
                          {(((scenarioB.beneficiaryPop ?? 0) - (scenarioA.beneficiaryPop ?? 0)) / 10_000) >= 0 ? "+" : ""}
                          {(((scenarioB.beneficiaryPop ?? 0) - (scenarioA.beneficiaryPop ?? 0)) / 10_000).toFixed(1)}万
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
