"use client";

import React from "react";
import { Calendar, Pause, Play, X } from "lucide-react";
import { useLocale } from "@/lib/i18n";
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
  const { t } = useLocale();
  const minYear = years[0] ?? 2016;
  const maxYear = years[years.length - 1] ?? 2026;
  const span = Math.max(1, maxYear - minYear);
  const activeEvent = React.useMemo(() => events.find((e) => e.year === year) ?? null, [events, year]);

  return (
    <div className="shrink-0 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 sm:px-4 sm:py-2">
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
              {t(`${year}年`, `${year}`)}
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
              { id: "snapshot" as const, label: t("通常指標", "Snapshot") },
              { id: "price_delta_pct" as const, label: t("地価変化(%)", "Price Δ%") },
              { id: "teff_delta_min" as const, label: t("時間変化(分)", "Time Δm") },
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
                  {t(`${y}年比`, `vs ${y}`)}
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
                className={`hidden sm:inline mt-0.5 whitespace-nowrap text-[9px] tabular-nums ${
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
