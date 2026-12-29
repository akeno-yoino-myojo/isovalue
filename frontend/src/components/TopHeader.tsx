"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Briefcase,
  Check,
  Clock,
  Globe,
  HelpCircle,
  History,
  Home,
  Layers,
  MapPin,
  Moon,
  Plus,
  Search,
  Share2,
  Sun,
  X,
} from "lucide-react";
import {
  formatHourHHMM,
  formatHourLabel,
  getHourServiceNote,
  TIME_PRESETS,
} from "@/lib/timeProfile";
import { searchStations } from "@/lib/stationSearch";
import { useLocale } from "@/lib/i18n";
import IsoValueLogo from "./IsoValueLogo";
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
  const { t, locale, toggleLocale } = useLocale();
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
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-x-2 gap-y-1.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 lg:h-[50px] lg:flex-nowrap lg:px-3 lg:py-0">
      {/* Row 1 Left: Brand + Mode Switcher */}
      <div className="flex shrink-0 items-center gap-2">
        <IsoValueLogo className="h-7 w-7 shrink-0" />
        <h1 className="whitespace-nowrap font-sans text-sm font-semibold tracking-tight text-[var(--text-primary)]">
          IsoValue
        </h1>
      </div>

      {/* Mode Switcher */}
      <div className="order-2 lg:order-2 flex shrink-0 items-center rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
        <button
          type="button"
          onClick={() => onModeChange("buyer")}
          className={`flex items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 lg:px-2.5 text-[11px] lg:text-xs font-medium transition-colors ${
            mode === "buyer"
              ? "bg-[var(--accent)] text-[var(--accent-fg)]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Home className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="hidden sm:inline">{t("物件選び", "Home Search")}</span>
          <span className="sm:hidden">{t("物件", "Home")}</span>
        </button>
        <button
          type="button"
          onClick={() => onModeChange("planner")}
          className={`flex items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 lg:px-2.5 text-[11px] lg:text-xs font-medium transition-colors ${
            mode === "planner"
              ? "bg-[var(--accent)] text-[var(--accent-fg)]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Briefcase className="h-3.5 w-3.5" strokeWidth={1.75} />
          {t("事業者", "Planner")}
        </button>
      </div>

      {/* Right Utility Buttons (Row 1 right on mobile, far right on desktop) */}
      <div className="order-3 lg:order-4 flex shrink-0 items-center gap-1">
        {/* Share URL button */}
        <button
          type="button"
          onClick={onShareUrl}
          aria-label="条件URLを共有"
          className={`flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded border px-1.5 lg:px-2 text-xs font-medium transition-colors ${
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
          <span className="hidden lg:inline">
            {copiedShare ? t("コピー済", "Copied") : t("共有", "Share")}
          </span>
        </button>

        {/* Timeline toggle */}
        <button
          type="button"
          onClick={onToggleTimeline}
          aria-label={t("タイムライン推移", "Timeline")}
          className={`flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded border px-1.5 lg:px-2 text-xs font-medium transition-colors tabular-nums ${
            timelineActive
              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
              : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
          }`}
          title={t("2016〜2026年 タイムライン変遷", "2016–2026 Timeline")}
        >
          <History className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="hidden sm:inline">
            {timelineActive ? t(`${timelineYear}年`, `${timelineYear}`) : t("推移", "Timeline")}
          </span>
        </button>

        {/* Full How-to-Use page link (md+ so mobile Row 1 stays compact) */}
        <Link
          href="/help"
          aria-label={t("使い方・ヘルプ", "Help & Guide")}
          title={t("使い方・FAQページを開く", "Open Help & FAQ")}
          className="hidden md:flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
        >
          <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="hidden xl:inline">{t("使い方", "Help")}</span>
        </Link>

        {/* Quick Help & Methodology modal */}
        <button
          type="button"
          onClick={onOpenMethodology}
          aria-label={t("ヘルプ・仕様", "Guide & Model")}
          className="flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 lg:px-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)]"
          title={t("クイックヘルプ・数理モデル・データ出典", "Quick Guide, Model & Data Sources")}
        >
          <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="hidden xl:inline">{t("仕様", "Specs")}</span>
        </button>

        {/* Language Toggle (JA / EN) */}
        <button
          type="button"
          onClick={toggleLocale}
          aria-label={locale === "ja" ? "Switch to English" : "日本語に切替"}
          title={locale === "ja" ? "Switch to English" : "日本語に切替"}
          className="flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 text-[11px] font-semibold tracking-tight text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
        >
          <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          <span>{locale === "ja" ? "EN" : "JA"}</span>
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

      {/* Destination + Multi + Departure Time (Full-width Row 2 on mobile, middle-right on desktop) */}
      <div className="order-4 lg:order-3 flex w-full min-w-0 items-center gap-1.5 lg:w-auto lg:ml-auto lg:shrink-0">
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
            <div className="fixed left-2.5 right-2.5 top-[90px] z-50 lg:absolute lg:left-auto lg:right-0 lg:top-[calc(100%+4px)] lg:w-[310px] overflow-hidden rounded border border-[var(--border-strong)] bg-[var(--bg-surface)]">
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
            <div className="fixed left-2.5 right-2.5 top-[90px] z-50 lg:absolute lg:left-auto lg:right-0 lg:top-[36px] lg:w-[264px] rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 space-y-2.5">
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
      </div>
    </header>
  );
}
