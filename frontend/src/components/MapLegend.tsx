"use client";

import React from "react";
import { useLocale } from "@/lib/i18n";
import type {
  AppMode,
  BuyerMetric,
  BuyerSortMode,
  HazardOverlayState,
  PlannerMetric,
  TimelineViewMode,
} from "@/lib/dataProvider/types";
import type { H3LodRes } from "@/lib/h3Lod";

interface MapLegendProps {
  mode: AppMode;
  metric: BuyerMetric;
  plannerMetric: PlannerMetric;
  buyerSortMode: BuyerSortMode;
  useConstraintScale: boolean;
  showIsochrones: boolean;
  isochroneFocus: boolean;
  hazardOverlay: HazardOverlayState;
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

const FLOOD_SWATCHES = [
  { label: "<0.5m", color: "#F7F578" },
  { label: "0.5–3m", color: "#FDC46E" },
  { label: "3–5m", color: "#F88A76" },
  { label: "5–10m", color: "#E14C5A" },
  { label: "10m+", color: "#BE3882" },
];

export default function MapLegend({
  mode,
  metric,
  plannerMetric,
  buyerSortMode,
  useConstraintScale,
  showIsochrones,
  isochroneFocus,
  hazardOverlay,
  lodRes,
  timelineActive,
  timelineViewMode,
  timelineBaseYear,
  isDark,
}: MapLegendProps) {
  const { t } = useLocale();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  let title = t("穴場スコア（割安率）", "Undervalued Score (%)");
  let gradient = isDark
    ? "linear-gradient(90deg, #E15370 0%, #D98B36 25%, #64748B 50%, #2DBEAF 75%, #38BDF8 100%)"
    : "linear-gradient(90deg, #9F1239 0%, #D97706 25%, #CBD5E1 50%, #0D9488 75%, #0F4C5C 100%)";
  let labels = ["-45%", "0%", "+45%"];
  let showFloodSwatches = false;

  if (timelineActive && timelineViewMode === "price_delta_pct") {
    title = t(`地価変化率（${timelineBaseYear}年比）`, `Land Price Change (vs ${timelineBaseYear})`);
    gradient = isDark
      ? "linear-gradient(90deg, #F47284 0%, #64748B 22%, #2DD4BF 58%, #38BDF8 100%)"
      : "linear-gradient(90deg, #9F1239 0%, #CBD5E1 22%, #0D9488 58%, #1E3A5F 100%)";
    labels = ["-10%", "0%", "+35%+"];
  } else if (timelineActive && timelineViewMode === "teff_delta_min") {
    title = t(`到達時間変化（${timelineBaseYear}年比）`, `Travel Time Change (vs ${timelineBaseYear})`);
    gradient = isDark
      ? "linear-gradient(90deg, #F47284 0%, #64748B 14%, #2DD4BF 55%, #38BDF8 100%)"
      : "linear-gradient(90deg, #9F1239 0%, #CBD5E1 14%, #0D9488 55%, #1E3A5F 100%)";
    labels = [t("+2分", "+2m"), t("0分", "0m"), t("-12分", "-12m")];
  } else if (mode === "planner") {
    if (plannerMetric === "area_value_impact") {
      title = t("資産価値インパクト（セル別）", "Land Value Impact (per cell)");
      gradient = isDark
        ? "linear-gradient(90deg, #F47284 0%, #64748B 50%, #2DD4BF 76%, #FCD34D 100%)"
        : "linear-gradient(90deg, #9F1239 0%, #CBD5E1 50%, #0D9488 78%, #0F4C5C 100%)";
      labels = [t("-80億", "-¥8B"), t("0億", "¥0"), t("+80億+", "+¥8B+")];
    } else if (plannerMetric === "time_benefit") {
      title = t("年間時間短縮便益（セル別）", "Annual Time Benefit (per cell)");
      gradient = isDark
        ? "linear-gradient(90deg, #F47284 0%, #64748B 50%, #2DD4BF 76%, #FCD34D 100%)"
        : "linear-gradient(90deg, #9F1239 0%, #CBD5E1 50%, #0D9488 78%, #1E3A5F 100%)";
      labels = [t("減少", "Loss"), "0", t("+1.2億円/年+", "+¥120M/yr+")];
    } else if (plannerMetric === "beneficiary_pop") {
      title = t("受益人口密度（短縮エリア）", "Beneficiary Pop. Density");
      gradient = isDark
        ? "linear-gradient(90deg, #1E293B 0%, #0E7490 28%, #2DD4BF 58%, #FBBF24 82%, #F43F5E 100%)"
        : "linear-gradient(90deg, #E2E8F0 0%, #7DBED2 28%, #0D9488 58%, #D97706 82%, #9F1239 100%)";
      labels = ["0", t("1.2万", "12k"), t("2.5万+人/km²", "25k+/km²")];
    } else if (plannerMetric === "delta_teff") {
      title = t("実質到達時間の変化（試算）", "Travel Time Delta (sim)");
      gradient = isDark
        ? "linear-gradient(90deg, #F47284 0%, #64748B 14%, #2DD4BF 55%, #38BDF8 100%)"
        : "linear-gradient(90deg, #9F1239 0%, #CBD5E1 14%, #0D9488 55%, #1E3A5F 100%)";
      labels = [t("+2分", "+2m"), t("0分", "0m"), t("-12分", "-12m")];
    } else if (plannerMetric === "pop_density") {
      title = t("人口密度（2025年推計）", "Population Density (2025 est.)");
      gradient = isDark
        ? "linear-gradient(90deg, #1E293B 0%, #0E7490 28%, #2DD4BF 58%, #FBBF24 82%, #F43F5E 100%)"
        : "linear-gradient(90deg, #E2E8F0 0%, #7DBED2 28%, #0D9488 58%, #D97706 82%, #9F1239 100%)";
      labels = ["0", t("1.2万", "12k"), t("2.5万+人/km²", "25k+/km²")];
    } else if (plannerMetric === "flood_risk") {
      title = t("洪水浸水想定（L2ランク）", "Flood Depth Risk (L2 Rank)");
      showFloodSwatches = true;
    } else if (plannerMetric === "elevation") {
      title = t("標高（国土地理院 DEM）", "Elevation (GSI DEM)");
      gradient = isDark
        ? "linear-gradient(90deg, #1E406C 0%, #0E7490 25%, #2DBEAF 55%, #D9A84C 82%, #B47844 100%)"
        : "linear-gradient(90deg, #93C5DA 0%, #64A5BE 25%, #78AF8C 55%, #D9A55C 82%, #925E34 100%)";
      labels = ["0m", "28m", "55m+"];
    } else {
      title = t("理論地価変化率（試算）", "Projected Land Value Change");
      gradient = isDark
        ? "linear-gradient(90deg, #F47284 0%, #64748B 50%, #2DD4BF 76%, #FCD34D 100%)"
        : "linear-gradient(90deg, #9F1239 0%, #D97706 25%, #CBD5E1 50%, #3882A0 70%, #0F4C5C 100%)";
      labels = ["-25%", "0%", "+25%"];
    }
  } else if (useConstraintScale && buyerSortMode === "fastest") {
    title = t("条件内の到達時間（近いほど鮮やか）", "Matched Travel Time (faster = vivid)");
    gradient = isDark
      ? "linear-gradient(90deg, #38BDF8 0%, #2DD4BF 28%, #64748B 62%, #475569 100%)"
      : "linear-gradient(90deg, #0D9488 0%, #1E3A5F 30%, #64748B 65%, #CBD5E1 100%)";
    labels = [t("近い", "Fast"), t("中間", "Mid"), t("遠い", "Slow")];
  } else if (useConstraintScale && buyerSortMode === "cheapest") {
    title = t("条件内の地価（安いほど鮮やか）", "Matched Land Price (cheaper = vivid)");
    gradient = isDark
      ? "linear-gradient(90deg, #2DD4BF 0%, #38BDF8 32%, #EAB355 68%, #E15370 100%)"
      : "linear-gradient(90deg, #0F766E 0%, #0D9488 35%, #D97706 70%, #9F1239 100%)";
    labels = [t("安い", "Low"), t("中間", "Mid"), t("高い", "High")];
  } else if (metric === "t_eff") {
    title = t("実質到達時間（T_eff）", "Effective Travel Time (T_eff)");
    gradient = isDark
      ? "linear-gradient(90deg, #38BDF8 0%, #2DBEAF 34%, #EAB355 64%, #D66652 86%, #784A58 100%)"
      : "linear-gradient(90deg, #0F766E 0%, #2D9B80 32%, #D9A03E 62%, #B94E34 84%, #64303A 100%)";
    labels = [t("12分", "12m"), t("45分", "45m"), t("85分+", "85m+")];
  } else if (metric === "land_price") {
    title = t("公示地価（対数スケール）", "Official Land Price (log)");
    gradient = isDark
      ? "linear-gradient(90deg, #33506C 0%, #3896B6 32%, #7DC4E0 62%, #EAA84C 82%, #EB6076 100%)"
      : "linear-gradient(90deg, #DBEAF0 0%, #7DAFC2 28%, #1E3A5F 56%, #B45309 80%, #881337 100%)";
    labels = [t("10万", "¥100k"), t("60万", "¥600k"), t("320万+円/㎡", "¥3.2M+/㎡")];
  } else if (metric === "pop_density") {
    title = t("人口密度（2025年推計）", "Population Density (2025 est.)");
    gradient = isDark
      ? "linear-gradient(90deg, #1E293B 0%, #0E7490 28%, #2DD4BF 58%, #FBBF24 82%, #F43F5E 100%)"
      : "linear-gradient(90deg, #E2E8F0 0%, #7DBED2 28%, #0D9488 58%, #D97706 82%, #9F1239 100%)";
    labels = ["0", t("1.2万", "12k"), t("2.5万+人/km²", "25k+/km²")];
  } else if (metric === "pop_change_2040") {
    title = t("将来人口増減率（2025→2040）", "Pop. Change (2025→2040)");
    gradient = isDark
      ? "linear-gradient(90deg, #E15370 0%, #D98B36 45%, #64748B 62.5%, #2DD4BF 82%, #38BDF8 100%)"
      : "linear-gradient(90deg, #9F1239 0%, #D97706 40%, #CBD5E1 62.5%, #0D9488 82%, #1E3A5F 100%)";
    labels = ["-25%", "0%", "+15%+"];
  } else if (metric === "elderly_pct") {
    title = t("高齢化率（65歳以上・2025）", "Elderly Ratio (65+, 2025)");
    gradient = isDark
      ? "linear-gradient(90deg, #2DD4BF 0%, #38BDF8 40%, #FBBF24 72%, #F43F5E 100%)"
      : "linear-gradient(90deg, #0F766E 0%, #7DAFC2 40%, #D97706 72%, #9F1239 100%)";
    labels = ["12%", "26%", "40%+"];
  } else if (metric === "elevation") {
    title = t("標高（国土地理院 DEM）", "Elevation (GSI DEM)");
    gradient = isDark
      ? "linear-gradient(90deg, #1E406C 0%, #0E7490 25%, #2DBEAF 55%, #D9A84C 82%, #B47844 100%)"
      : "linear-gradient(90deg, #93C5DA 0%, #64A5BE 25%, #78AF8C 55%, #D9A55C 82%, #925E34 100%)";
    labels = ["0m", "28m", "55m+"];
  } else if (metric === "flood_risk") {
    title = t("洪水浸水想定（L2ランク）", "Flood Depth Risk (L2 Rank)");
    showFloodSwatches = true;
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
          style={{
            background: showFloodSwatches
              ? "linear-gradient(90deg, #F7F578, #FDC46E, #E14C5A, #BE3882)"
              : gradient,
          }}
        />
        <span>{t("凡例", "Legend")}</span>
        <span className="text-[9px] tabular-nums text-[var(--accent)]">Res {lodRes}</span>
      </button>

      {/* Legend Card (collapsible on < sm, always visible on sm+) */}
      <div
        className={`${
          mobileOpen ? "block bottom-11 left-2.5" : "hidden"
        } sm:block absolute sm:bottom-3 sm:left-3 z-20 w-[236px] sm:w-[254px] rounded border border-[var(--border-strong)] px-3 py-2`}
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

        {showFloodSwatches ? (
          <div className="grid grid-cols-5 gap-1 text-[9px] text-[var(--text-secondary)] tabular-nums">
            {FLOOD_SWATCHES.map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-0.5">
                <span
                  className="h-2 w-full rounded-[1px] border border-[var(--border-strong)]/60"
                  style={{ backgroundColor: s.color }}
                />
                <span className="whitespace-nowrap">{s.label}</span>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div
              className={`h-2 w-full rounded-xs border border-[var(--border-strong)] ${isochroneFocus ? "opacity-35" : ""}`}
              style={{ background: gradient }}
            />
            <div className="mt-1 flex justify-between text-[10px] font-medium text-[var(--text-muted)] tabular-nums">
              {labels.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>
          </>
        )}

        {hazardOverlay.flood && !showFloodSwatches && (
          <div className="mt-2 border-t border-[var(--border-hairline)] pt-1.5">
            <div className="mb-1 text-[9px] font-semibold text-[var(--text-muted)]">
              {t("重ねるハザードマップ: 洪水浸水深（L2）", "GSI Hazard Overlay: Flood Depth (L2)")}
            </div>
            <div className="grid grid-cols-5 gap-1 text-[9px] text-[var(--text-secondary)] tabular-nums">
              {FLOOD_SWATCHES.map((s) => (
                <div key={s.label} className="flex flex-col items-center gap-0.5">
                  <span
                    className="h-1.5 w-full rounded-[1px]"
                    style={{ backgroundColor: s.color }}
                  />
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode === "buyer" && showIsochrones && (
          <div className="mt-2 border-t border-[var(--border-hairline)] pt-1.5">
            <div className="mb-1 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
              <span>{t("等時線（T_eff）", "Isochrones (T_eff)")}</span>
              {isochroneFocus && (
                <span className="text-[9px] font-semibold text-[var(--accent)]">{t("強調中", "Focused")}</span>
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
