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
