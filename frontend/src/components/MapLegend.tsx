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
  const [mobileOpen, setMobileOpen] = React.useState(false);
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
    <>
      {/* Mobile compact toggle pill */}
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        className="sm:hidden absolute bottom-2.5 left-2.5 z-20 flex items-center gap-1.5 rounded border border-[var(--border-strong)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--text-primary)]"
        style={{ backgroundColor: "var(--legend-bg)" }}
      >
        <span
          className="inline-block h-2 w-4 rounded-[1px] border border-[var(--border-strong)]"
          style={{ background: gradient }}
        />
        <span>凡例</span>
        <span className="text-[9px] tabular-nums text-[var(--accent)]">Res {lodRes}</span>
      </button>

      {/* Legend Card (collapsible on < sm, always visible on sm+) */}
      <div
        className={`${
          mobileOpen ? "block bottom-11 left-2.5" : "hidden"
        } sm:block absolute sm:bottom-3 sm:left-3 z-20 w-[236px] sm:w-[248px] rounded border border-[var(--border-strong)] px-3 py-2`}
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
    </>
  );
}
