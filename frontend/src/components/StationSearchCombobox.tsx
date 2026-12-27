"use client";

import React from "react";
import { Check, ChevronDown, Clock, MapPin, Search, X } from "lucide-react";
import { getPopularHubStations, searchStations } from "@/lib/stationSearch";
import type { Destination } from "@/lib/dataProvider/types";

const RECENT_STORAGE_KEY = "udc-recent-dests";
const MAX_RECENT = 4;
const RESULT_LIMIT = 30;

interface StationSearchComboboxProps {
  destinations: Destination[];
  selectedDestId: string;
  onSelect: (destId: string) => void;
}

export default function StationSearchCombobox({
  destinations,
  selectedDestId,
  onSelect,
}: StationSearchComboboxProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const listRef = React.useRef<HTMLUListElement | null>(null);
  const listboxId = React.useId();

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [isDirty, setIsDirty] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isComposing, setIsComposing] = React.useState(false);
  const [recentIds, setRecentIds] = React.useState<string[]>([]);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setRecentIds(parsed.filter((v): v is string => typeof v === "string").slice(0, MAX_RECENT));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const selectedDest = React.useMemo(
    () => destinations.find((d) => d.id === selectedDestId) ?? null,
    [destinations, selectedDestId]
  );

  const presets = React.useMemo(
    () => destinations.filter((d) => d.is_preset),
    [destinations]
  );

  const popularHubs = React.useMemo(
    () => getPopularHubStations(destinations),
    [destinations]
  );

  const recentStations = React.useMemo(() => {
    const byId = new Map(destinations.map((d) => [d.id, d]));
    return recentIds
      .map((id) => byId.get(id))
      .filter((d): d is Destination => Boolean(d) && !d?.is_preset);
  }, [destinations, recentIds]);

  const showSearchResults = isDirty && query.trim().length > 0;

  const { results, totalMatches } = React.useMemo(() => {
    if (!showSearchResults) {
      return { results: [] as Destination[], totalMatches: destinations.length };
    }
    return searchStations(destinations, query, RESULT_LIMIT);
  }, [destinations, query, showSearchResults]);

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
    if (!open || !showSearchResults || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [open, showSearchResults, activeIndex]);

  const handleChoose = React.useCallback(
    (dest: Destination) => {
      onSelect(dest.id);
      if (!dest.is_preset) {
        setRecentIds((prev) => {
          const next = [dest.id, ...prev.filter((id) => id !== dest.id)].slice(0, MAX_RECENT);
          try {
            window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // Ignore storage errors
          }
          return next;
        });
      }
      closeDropdown();
      inputRef.current?.blur();
    },
    [onSelect, closeDropdown]
  );

  const handleFocus = () => {
    if (!open) {
      setOpen(true);
      setIsDirty(false);
      setQuery(selectedDest?.name ?? "");
      setActiveIndex(0);
    }
    requestAnimationFrame(() => {
      inputRef.current?.select();
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setIsDirty(true);
    setOpen(true);
    setActiveIndex(0);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuery("");
    setIsDirty(true);
    setActiveIndex(0);
    setOpen(true);
    inputRef.current?.focus();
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
        setQuery(selectedDest?.name ?? "");
      }
      return;
    }

    if (!showSearchResults || results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[activeIndex] ?? results[0];
      if (target) handleChoose(target);
    }
  };

  const inputValue = open ? query : selectedDest?.name ?? "";

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0 lg:flex-none">
      <div
        className={`flex h-8 w-full lg:w-[215px] items-center gap-1.5 rounded border px-2 transition-colors ${
          open
            ? "border-[var(--accent)] bg-[var(--bg-surface)]"
            : "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
        }`}
      >
        <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" strokeWidth={1.75} />
        <label htmlFor="dest-station-search" className="sr-only">
          目的駅を検索
        </label>
        <input
          ref={inputRef}
          id="dest-station-search"
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && showSearchResults && results[activeIndex]
              ? `${listboxId}-opt-${activeIndex}`
              : undefined
          }
          autoComplete="off"
          spellCheck={false}
          value={inputValue}
          onFocus={handleFocus}
          onClick={handleFocus}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={() => setIsComposing(false)}
          placeholder="駅名・路線名で検索"
          className="min-w-0 flex-1 bg-transparent text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
        />
        {open && query.length > 0 ? (
          <button
            type="button"
            onMouseDown={handleClear}
            aria-label="検索をクリア"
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
          aria-label="目的駅候補"
          className="fixed left-2.5 right-2.5 top-[90px] z-50 lg:absolute lg:left-auto lg:right-0 lg:top-[calc(100%+4px)] lg:w-[360px] overflow-hidden rounded border border-[var(--border-strong)] bg-[var(--bg-surface)]"
        >
          {!showSearchResults ? (
            <div className="divide-y divide-[var(--border-hairline)]">
              {/* Header strip */}
              <div className="flex items-center justify-between bg-[var(--bg-subtle)] px-3 py-1.5">
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  目的駅を選択
                </span>
                <span className="text-[10px] font-medium tabular-nums text-[var(--text-muted)]">
                  全 {destinations.length.toLocaleString()} 駅
                </span>
              </div>

              {/* Recent custom stations */}
              {recentStations.length > 0 && (
                <div className="px-3 py-2">
                  <div className="mb-1.5 flex items-center gap-1 text-[10px] font-medium text-[var(--text-muted)]">
                    <Clock className="h-3 w-3" strokeWidth={1.75} />
                    最近の駅
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {recentStations.map((st) => {
                      const active = st.id === selectedDestId;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleChoose(st);
                          }}
                          className={`rounded-sm border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)]"
                          }`}
                        >
                          {st.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Preset major hubs (3-column grid) */}
              {presets.length > 0 && (
                <div className="px-3 py-2">
                  <div className="mb-1.5 text-[10px] font-medium text-[var(--text-muted)]">
                    主要拠点
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {presets.map((st) => {
                      const active = st.id === selectedDestId;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleChoose(st);
                          }}
                          className={`flex items-center justify-between rounded-sm border px-2 py-1 text-left text-xs font-medium transition-colors ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)]"
                          }`}
                        >
                          <span className="truncate">{st.name}</span>
                          {active && <Check className="h-3 w-3 shrink-0" strokeWidth={2} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Popular non-preset hub chips */}
              {popularHubs.length > 0 && (
                <div className="px-3 py-2">
                  <div className="mb-1.5 text-[10px] font-medium text-[var(--text-muted)]">
                    主要ターミナル例
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {popularHubs.map((st) => {
                      const active = st.id === selectedDestId;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleChoose(st);
                          }}
                          className={`rounded-sm border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {st.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Footer hint */}
              <div className="bg-[var(--bg-subtle)] px-3 py-1.5 text-[10px] text-[var(--text-muted)]">
                駅名・路線名で首都圏の全駅から検索できます
              </div>
            </div>
          ) : (
            <div>
              {/* Match count header */}
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5">
                <span className="text-[11px] font-medium tabular-nums text-[var(--text-secondary)]">
                  一致: {totalMatches.toLocaleString()} 駅
                </span>
                {totalMatches > RESULT_LIMIT && (
                  <span className="text-[10px] tabular-nums text-[var(--text-muted)]">
                    上位{RESULT_LIMIT}件表示
                  </span>
                )}
              </div>

              {results.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
                  「{query.trim()}」に一致する駅が見つかりませんでした
                </div>
              ) : (
                <ul ref={listRef} className="max-h-[320px] overflow-y-auto divide-y divide-[var(--border-hairline)]">
                  {results.map((st, idx) => {
                    const isHighlighted = idx === activeIndex;
                    const isSelected = st.id === selectedDestId;
                    return (
                      <li
                        key={st.id}
                        id={`${listboxId}-opt-${idx}`}
                        role="option"
                        aria-selected={isSelected}
                        data-index={idx}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleChoose(st);
                        }}
                        className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 transition-colors ${
                          isHighlighted ? "bg-[var(--bg-muted)]" : "bg-[var(--bg-surface)]"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                              {st.name}
                            </span>
                            {st.is_preset && (
                              <span className="shrink-0 rounded-sm border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-1 py-0 text-[9px] font-semibold text-[var(--accent)]">
                                主要
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 truncate text-[10px] text-[var(--text-muted)]">
                            {st.description}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {(st.line_count ?? 0) > 0 && (
                            <span className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-[var(--text-secondary)]">
                              {st.line_count}路線
                            </span>
                          )}
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={2} />
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
