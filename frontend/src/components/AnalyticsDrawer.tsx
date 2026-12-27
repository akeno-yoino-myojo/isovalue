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
  mobileEmbedded?: boolean;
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
  mobileEmbedded = false,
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

  const isOpen = mobileEmbedded || open;

  return (
    <div
      className={
        mobileEmbedded
          ? "flex min-h-0 flex-1 flex-col bg-[var(--bg-surface)] overflow-y-auto custom-scroll"
          : "hidden lg:block shrink-0 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]"
      }
    >
      {!mobileEmbedded && (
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
      )}

      {isOpen && (
        <div
          className={
            mobileEmbedded
              ? "flex flex-1 flex-col px-3 py-2.5 gap-2"
              : "flex h-[228px] flex-col border-t border-[var(--border-hairline)] px-4 py-2"
          }
        >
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
              <div className={mobileEmbedded ? "h-[260px] w-full" : "min-h-0 flex-1"}>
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
              <div className={`grid gap-4 md:grid-cols-2 ${mobileEmbedded ? "grid-cols-1" : "min-h-0 flex-1 grid-cols-1"}`}>
                {/* Left: Land price bracket histogram */}
                <div className={`flex flex-col ${mobileEmbedded ? "h-[210px]" : "min-h-0"}`}>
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
                <div className={`flex flex-col ${mobileEmbedded ? "h-[210px]" : "min-h-0"}`}>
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
            <div className={mobileEmbedded ? "h-[240px] w-full" : "min-h-0 flex-1"}>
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
