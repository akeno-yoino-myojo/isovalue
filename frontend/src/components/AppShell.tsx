"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  AlertCircle,
  BarChart3,
  Bus,
  HelpCircle,
  Loader2,
  Map as MapIcon,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cellToParent, cellToChildren } from "h3-js";
import {
  applyTimelineYear,
  DEFAULT_TRANSFER_PENALTY_MIN,
  getCellTrajectory,
  recalculateForTransferPenalty,
  runPlannerSimulation,
} from "@/lib/calc";
import {
  buildBuyerCsv,
  buildPlannerCsv,
  parseAppStateFromQuery,
  serializeAppStateToQuery,
  triggerCsvDownload,
} from "@/lib/csvExport";
import {
  dataProvider,
  dataProviderMode,
  type AppMode,
  type BusRouteConfig,
  type BusStopPoint,
  type BuyerMetric,
  type CellAttributesDataset,
  type ComputedCell,
  type Destination,
  type GridDataset,
  type HazardOverlayState,
  type LandUseCategory,
  type LineStation,
  type PlannerMetric,
  type PlannerScenarioSnapshot,
  type StationMarketStat,
  type TimelineDataset,
  type TimelineViewMode,
  type Timeslot,
  type TransitLine,
} from "@/lib/dataProvider";
import {
  getBaseTimeslotForHour,
  getEffectiveFreqForHour,
} from "@/lib/timeProfile";
import type {
  BuyerSortMode,
  DestTimeBreakdown,
  MultiDestMode,
  StationInterventionType,
  StationInterventions,
} from "@/lib/dataProvider/types";
import type { H3LodRes } from "@/lib/h3Lod";
import { reverseGeocodeGsi } from "@/lib/reverseGeocode";
import { useLocale } from "@/lib/i18n";
import { combineMultiDestGrids, combineMultiDestTimelines } from "@/lib/multiDest";
import { buildSmoothIsochrones } from "@/lib/transitRouter";
import AnalyticsDrawer from "./AnalyticsDrawer";
import BuyerSidebar from "./BuyerSidebar";
import CellInspector from "./CellInspector";
import MapLegend from "./MapLegend";
import MethodologyModal from "./MethodologyModal";
import PlannerSidebar from "./PlannerSidebar";
import TimelineBar from "./TimelineBar";
import TopHeader from "./TopHeader";

const TransitMap = dynamic(() => import("./TransitMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[var(--bg-map-shell)] text-xs text-[var(--text-muted)]">
      地図を読み込んでいます...
    </div>
  ),
});

const BUS_COLORS = ["#0F766E", "#B45309", "#1E3A5F", "#9F1239"];

export default function AppShell() {
  const { t } = useLocale();
  const [mode, setMode] = React.useState<AppMode>("buyer");
  const [buyerPanelTab, setBuyerPanelTab] = React.useState<"explore" | "detail">("explore");
  const [plannerPanelTab, setPlannerPanelTab] = React.useState<"rail" | "bus" | "detail">("rail");
  const [mobileSheet, setMobileSheet] = React.useState<"map" | "controls" | "detail" | "charts">("map");

  // Global Light / Dark theme (SSR-safe default "light", synced on mount from inline script)
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  const isDark = theme === "dark";

  React.useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  const handleToggleTheme = React.useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        window.localStorage.setItem("udc-theme", next);
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  const [destinations, setDestinations] = React.useState<Destination[]>([]);
  const [lines, setLines] = React.useState<TransitLine[]>([]);
  const [selectedDestIds, setSelectedDestIds] = React.useState<string[]>(["tokyo"]);
  const [multiDestMode, setMultiDestMode] = React.useState<MultiDestMode>("avg");
  const [departureHour, setDepartureHour] = React.useState<number>(8);
  const [timeslot, setTimeslot] = React.useState<Timeslot>("morning");
  const [dataset, setDataset] = React.useState<GridDataset | null>(null);
  const [marketStats, setMarketStats] = React.useState<Record<string, StationMarketStat>>({});
  const [cellAttrs, setCellAttrs] = React.useState<CellAttributesDataset | null>(null);
  const [destTimesByH3, setDestTimesByH3] = React.useState<Record<string, DestTimeBreakdown[]>>({});
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);
  const [urlHydrated, setUrlHydrated] = React.useState<boolean>(false);
  const [copiedShare, setCopiedShare] = React.useState<boolean>(false);

  // Buyer controls (simultaneous Min/Max price & time + land-use + 3-way sort)
  const [metric, setMetric] = React.useState<BuyerMetric>("undervalued_score");
  const [plannerMetric, setPlannerMetric] = React.useState<PlannerMetric>("price_lift_pct");
  const [hazardOverlay, setHazardOverlay] = React.useState<HazardOverlayState>({
    flood: false,
    hightide: false,
    landslide: false,
    opacity: 0.62,
  });
  const [excludeFloodRisk, setExcludeFloodRisk] = React.useState<boolean>(false);
  const [buyerSortMode, setBuyerSortMode] = React.useState<BuyerSortMode>("cheapest");
  const [landUseFilter, setLandUseFilter] = React.useState<LandUseCategory>("all");
  const [useConstraintScale, setUseConstraintScale] = React.useState<boolean>(true);
  const [budgetRangeMan, setBudgetRangeMan] = React.useState<[number, number]>([0, 300]);
  const [timeRangeMin, setTimeRangeMin] = React.useState<[number, number]>([0, 60]);
  const [extruded3D, setExtruded3D] = React.useState<boolean>(false);
  const [showIsochrones, setShowIsochrones] = React.useState<boolean>(true);
  const [isochroneFocus, setIsochroneFocus] = React.useState<boolean>(false);
  const [showRailLines, setShowRailLines] = React.useState<boolean>(true);
  const [showStations, setShowStations] = React.useState<boolean>(true);
  const [penaltyEnabled, setPenaltyEnabled] = React.useState<boolean>(true);
  const [penaltyMinutes, setPenaltyMinutes] = React.useState<number>(DEFAULT_TRANSFER_PENALTY_MIN);
  const [buyerLineId, setBuyerLineId] = React.useState<string | null>(null);
  const [lodRes, setLodRes] = React.useState<H3LodRes>(7);
  const [selectedCellOverride, setSelectedCellOverride] = React.useState<ComputedCell | null>(null);

  // Planner controls (concrete freq/headway + proportional speed + universal station interventions + A/B compare)
  const [selectedLineId, setSelectedLineId] = React.useState<string>("jr_joban");
  const [newFreq, setNewFreq] = React.useState<number>(24);
  const [targetSpeedKmh, setTargetSpeedKmh] = React.useState<number>(46);
  const [stationInterventions, setStationInterventions] =
    React.useState<StationInterventions>({});
  const [scenarioA, setScenarioA] = React.useState<PlannerScenarioSnapshot | null>(null);
  const [scenarioB, setScenarioB] = React.useState<PlannerScenarioSnapshot | null>(null);

  // Bus simulator
  const [busDrawingMode, setBusDrawingMode] = React.useState<boolean>(false);
  const [draftBusStops, setDraftBusStops] = React.useState<BusStopPoint[]>([]);
  const [busRoutes, setBusRoutes] = React.useState<BusRouteConfig[]>([]);
  const [draftBusConfig, setDraftBusConfig] = React.useState({
    name: "新規フィーダーバス 1",
    freqPerHour: 4,
    speedKmh: 15,
    transferMin: 5,
  });

  // Timeline (2016..2026)
  const [timelineActive, setTimelineActive] = React.useState<boolean>(false);
  const [timelineData, setTimelineData] = React.useState<TimelineDataset | null>(null);
  const [timelineYear, setTimelineYear] = React.useState<number>(2026);
  const [timelineBaseYear, setTimelineBaseYear] = React.useState<number>(2016);
  const [timelinePlaying, setTimelinePlaying] = React.useState<boolean>(false);
  const [timelineSpeed, setTimelineSpeed] = React.useState<1 | 2>(1);
  const [timelineViewMode, setTimelineViewMode] =
    React.useState<TimelineViewMode>("snapshot");

  const [selectedH3, setSelectedH3] = React.useState<string | null>(null);
  const [resolvedAddresses, setResolvedAddresses] = React.useState<Record<string, string>>({});
  const [addressLoadingH3, setAddressLoadingH3] = React.useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState<boolean>(false);
  const [methodologyOpen, setMethodologyOpen] = React.useState<boolean>(false);
  const [flyTarget, setFlyTarget] = React.useState<{
    lat: number;
    lng: number;
    zoom?: number;
    seq: number;
  } | null>(null);

  // Hydrate initial state from URL query params once on mount
  React.useEffect(() => {
    try {
      const parsed = parseAppStateFromQuery(window.location.search);
      if (parsed.mode) setMode(parsed.mode);
      if (parsed.dest && parsed.dest.length > 0) setSelectedDestIds(parsed.dest);
      if (parsed.mdMode) setMultiDestMode(parsed.mdMode);
      if (parsed.hour !== undefined) {
        setDepartureHour(parsed.hour);
        setTimeslot(getBaseTimeslotForHour(parsed.hour));
      }
      if (parsed.pMin !== undefined || parsed.pMax !== undefined) {
        const lo = parsed.pMin ?? 0;
        const hi = Math.max(lo, parsed.pMax ?? 300);
        setBudgetRangeMan([lo, hi]);
      }
      if (parsed.tMin !== undefined || parsed.tMax !== undefined) {
        const lo = parsed.tMin ?? 0;
        const hi = Math.max(lo, parsed.tMax ?? 60);
        setTimeRangeMin([lo, hi]);
      }
      if (parsed.sort) setBuyerSortMode(parsed.sort);
      if (parsed.lu) setLandUseFilter(parsed.lu);
      if (parsed.line) setBuyerLineId(parsed.line);
      if (parsed.pLine) setSelectedLineId(parsed.pLine);
      if (parsed.pFreq !== undefined) setNewFreq(parsed.pFreq);
      if (parsed.pSpeed !== undefined) setTargetSpeedKmh(parsed.pSpeed);
    } catch {
      // Ignore malformed query strings
    } finally {
      setUrlHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    Promise.all([
      dataProvider.getDestinations(),
      dataProvider.getLines(),
      dataProvider.getStationMarketStats(),
      dataProvider.getCellAttributes(),
    ])
      .then(([destData, linesData, mStats, attrs]) => {
        if (!active) return;
        setDestinations(destData);
        setLines(linesData);
        setMarketStats(mStats);
        if (attrs) setCellAttrs(attrs);
        if (linesData.length > 0) {
          const urlParsed = parseAppStateFromQuery(window.location.search);
          const preferred =
            (urlParsed.pLine ? linesData.find((l) => l.id === urlParsed.pLine) : undefined) ??
            linesData.find((l) => l.name.includes("常磐")) ??
            linesData.find((l) => l.id === "jr_joban") ??
            linesData[0];
          setSelectedLineId(preferred.id);
          if (urlParsed.pFreq === undefined) {
            setNewFreq(Math.min(60, Math.round(preferred.freq_morning * 1.5)));
          }
          if (urlParsed.pSpeed === undefined) {
            setTargetSpeedKmh(Math.round(preferred.speed_kmh ?? 38));
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "初期データの読み込みに失敗しました");
      });
    return () => {
      active = false;
    };
  }, []);

  // Keep URL query synchronized (replaceState, zero history clutter)
  React.useEffect(() => {
    if (!urlHydrated) return;
    const qs = serializeAppStateToQuery({
      mode,
      dest: selectedDestIds,
      mdMode: multiDestMode,
      hour: departureHour,
      pMin: budgetRangeMan[0],
      pMax: budgetRangeMan[1],
      tMin: timeRangeMin[0],
      tMax: timeRangeMin[1],
      sort: buyerSortMode,
      lu: landUseFilter,
      line: buyerLineId,
      pLine: selectedLineId,
      pFreq: newFreq,
      pSpeed: targetSpeedKmh,
    });
    const nextUrl = `${window.location.pathname}${qs}`;
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [
    urlHydrated,
    mode,
    selectedDestIds,
    multiDestMode,
    departureHour,
    budgetRangeMan,
    timeRangeMin,
    buyerSortMode,
    landUseFilter,
    buyerLineId,
    selectedLineId,
    newFreq,
    targetSpeedKmh,
  ]);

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

  const destLabel = React.useMemo(() => {
    if (activeDests.length === 0) return "東京";
    if (activeDests.length === 1) return activeDests[0].name;
    const tag = multiDestMode === "max" ? "最大" : "平均";
    return `${activeDests.map((d) => d.name).join("・")}（${tag}）`;
  }, [activeDests, multiDestMode]);

  // Load & combine 1–3 destination grids in parallel
  React.useEffect(() => {
    if (selectedDestIds.length === 0) return;
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all(
      selectedDestIds.map((id) =>
        dataProvider.getGridData(id, timeslot, departureHour).then((grid) => ({
          id,
          grid,
        }))
      )
    )
      .then((results) => {
        if (!active) return;
        if (results.length === 1) {
          setDataset(results[0].grid);
          setDestTimesByH3({});
          setLoading(false);
          return;
        }
        const entries = results.map((r) => ({
          dest: destById.get(r.id) ?? {
            id: r.id,
            name: r.id,
            lat: 35.6812,
            lng: 139.7671,
            description: "",
          },
          grid: r.grid,
        }));
        const combined = combineMultiDestGrids(entries, multiDestMode, buildSmoothIsochrones);
        setDataset(combined);
        setDestTimesByH3(combined.destTimesByH3);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "グリッドデータの読み込みに失敗しました");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDestIds, timeslot, departureHour, multiDestMode, destById]);

  // Always fetch timeline data in the background so land-price charts in CellInspector & AnalyticsDrawer work immediately
  React.useEffect(() => {
    if (selectedDestIds.length === 0) return;
    let active = true;
    Promise.all(selectedDestIds.map((id) => dataProvider.getTimelineData(id)))
      .then((tls) => {
        if (!active) return;
        if (tls.length === 1) {
          setTimelineData(tls[0]);
        } else {
          const baseCoords = dataset?.cells ?? [];
          setTimelineData(
            combineMultiDestTimelines(tls, baseCoords, multiDestMode, buildSmoothIsochrones)
          );
        }
      })
      .catch(() => {
        // Non-blocking fallback: timeline charts degrade gracefully
      });
    return () => {
      active = false;
    };
  }, [selectedDestIds, multiDestMode, dataset?.cells]);

  React.useEffect(() => {
    if (!timelineActive || !timelinePlaying) return;
    const intervalMs = timelineSpeed === 2 ? 450 : 900;
    const timer = window.setInterval(() => {
      setTimelineYear((prev) => (prev >= 2026 ? 2016 : prev + 1));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [timelineActive, timelinePlaying, timelineSpeed]);

  React.useEffect(() => {
    if (mode !== "planner" && busDrawingMode) {
      setBusDrawingMode(false);
    }
  }, [mode, busDrawingMode]);

  const linesById = React.useMemo(() => {
    const m = new Map<string, TransitLine>();
    for (const l of lines) m.set(l.id, l);
    return m;
  }, [lines]);

  // Bug fix: deduplicate by name + rounded coordinates so duplicate-name stations
  // (e.g. 霞ヶ関 Tokyo vs Kawagoe, 小川町 Tokyo vs Saitama) keep distinct entries for Res-9 walk calc!
  const allStations = React.useMemo(() => {
    const seen = new Map<string, LineStation>();
    for (const l of lines) {
      for (const s of l.stations ?? []) {
        const key = `${s.name}:${s.lat.toFixed(3)}:${s.lng.toFixed(3)}`;
        if (!seen.has(key)) seen.set(key, s);
      }
    }
    return Array.from(seen.values());
  }, [lines]);

  const { cells: penaltyCells, regression: baseRegression } = React.useMemo(() => {
    if (!dataset) {
      return {
        cells: [] as ComputedCell[],
        regression: { alpha: 14.0, beta: -0.025, r2: 0 },
      };
    }
    return recalculateForTransferPenalty(dataset, penaltyEnabled, penaltyMinutes);
  }, [dataset, penaltyEnabled, penaltyMinutes]);

  const { cells: computedCells, regression } = React.useMemo(() => {
    const base =
      timelineActive && timelineData && penaltyCells.length > 0
        ? applyTimelineYear(
            penaltyCells,
            timelineData,
            timelineYear,
            timelineBaseYear,
            penaltyEnabled,
            penaltyMinutes
          )
        : { cells: penaltyCells, regression: baseRegression };

    if (Object.keys(destTimesByH3).length === 0) return base;
    return {
      regression: base.regression,
      cells: base.cells.map((c) => ({
        ...c,
        dest_times: destTimesByH3[c.h3_index],
      })),
    };
  }, [
    timelineActive,
    timelineData,
    penaltyCells,
    baseRegression,
    timelineYear,
    timelineBaseYear,
    penaltyEnabled,
    penaltyMinutes,
    destTimesByH3,
  ]);

  const buyerLineStations = React.useMemo(() => {
    if (!buyerLineId) return null;
    const line = linesById.get(buyerLineId);
    return line ? new Set(line.stations.map((s) => s.name)) : null;
  }, [buyerLineId, linesById]);

  // Simultaneous Min/Max price & time filter predicate
  // Slider max (300万 / 120分) acts as the "全範囲 (no upper cap)" sentinel; numeric input max (500万 / 180分) is also unbounded.
  const buyerMatchPredicate = React.useCallback(
    (c: ComputedCell): boolean => {
      const [minMan, maxMan] = budgetRangeMan;
      if (minMan > 0 && c.land_price < minMan * 10_000) return false;
      if (maxMan !== 300 && maxMan < 500 && c.land_price > maxMan * 10_000) return false;

      const [minT, maxT] = timeRangeMin;
      if (minT > 0 && c.t_eff_adj < minT) return false;
      if (maxT !== 120 && maxT < 180 && c.t_eff_adj > maxT) return false;

      if (buyerLineId && buyerLineStations) {
        if (!c.line_ids.includes(buyerLineId) && !buyerLineStations.has(c.nearest_station)) {
          return false;
        }
      }
      if (landUseFilter !== "all") {
        const lu = c.land_use ?? "residential";
        if (lu !== landUseFilter) return false;
      }
      if (excludeFloodRisk && (c.flood ?? 0) > 0) {
        return false;
      }
      return true;
    },
    [budgetRangeMan, timeRangeMin, buyerLineId, buyerLineStations, landUseFilter, excludeFloodRisk]
  );

  // Enrich cells with official open data sidecar (population, demographics, ridership, elevation, flood)
  const enrichedCells = React.useMemo(() => {
    if (!cellAttrs) return computedCells;
    const attrMap = cellAttrs.cells;
    const riderMap = cellAttrs.station_ridership;
    return computedCells.map((c) => {
      const a = attrMap[c.h3_index];
      const stKey = c.nearest_station.replace(/駅$/, "").trim();
      const rider = riderMap[stKey] ?? riderMap[c.nearest_station];
      if (!a && rider === undefined) return c;
      return {
        ...c,
        ...(a ?? {}),
        station_ridership: rider,
      };
    });
  }, [computedCells, cellAttrs]);

  const buyerCellsWithMatch = React.useMemo(() => {
    return enrichedCells.map((c) => ({
      ...c,
      is_matched: buyerMatchPredicate(c),
    }));
  }, [enrichedCells, buyerMatchPredicate]);

  const matchedBuyerCells = React.useMemo(
    () => buyerCellsWithMatch.filter((c) => c.is_matched),
    [buyerCellsWithMatch]
  );

  const selectedLine = React.useMemo(
    () => linesById.get(selectedLineId) ?? lines[0] ?? null,
    [linesById, selectedLineId, lines]
  );

  const handleDepartureHourChange = React.useCallback(
    (nextHour: number) => {
      const clamped = Math.max(5, Math.min(23, Math.round(nextHour)));
      const nextTs = getBaseTimeslotForHour(clamped);
      setDepartureHour(clamped);
      setTimeslot(nextTs);
      if (selectedLine) {
        const nextBaseFreq = getEffectiveFreqForHour(
          selectedLine.freq_morning,
          selectedLine.freq_daytime,
          clamped
        );
        setNewFreq(Math.max(1, Math.round(nextBaseFreq)));
        setTargetSpeedKmh(Math.round(selectedLine.speed_kmh ?? 38));
      }
    },
    [selectedLine]
  );

  // Keep Planner default freq & speed synced when switching morning <-> daytime
  const handleTimeslotChange = React.useCallback(
    (nextTs: Timeslot) => {
      handleDepartureHourChange(nextTs === "morning" ? 8 : 13);
    },
    [handleDepartureHourChange]
  );

  const handleShareUrl = React.useCallback(() => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        void navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // Ignore clipboard failures
    }
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 2000);
  }, []);

  const simulation = React.useMemo(() => {
    if (mode !== "planner" || !selectedLine || enrichedCells.length === 0) return null;
    const penaltyDelta = (penaltyEnabled ? penaltyMinutes : 0) - DEFAULT_TRANSFER_PENALTY_MIN;
    const hourBaseFreq = getEffectiveFreqForHour(
      selectedLine.freq_morning,
      selectedLine.freq_daytime,
      departureHour
    );
    const lineAtHour: TransitLine = {
      ...selectedLine,
      freq_morning: hourBaseFreq,
      freq_daytime: hourBaseFreq,
    };
    return runPlannerSimulation({
      cells: enrichedCells,
      regression,
      line: lineAtHour,
      timeslot,
      newFreq,
      deltaRideMin: 0,
      targetSpeedKmh,
      stationInterventions,
      busRoutes,
      stationRailTimes: dataset?.station_rail_times ?? {},
      penaltyDeltaPerTransfer: penaltyDelta,
    });
  }, [
    mode,
    selectedLine,
    enrichedCells,
    regression,
    timeslot,
    departureHour,
    newFreq,
    targetSpeedKmh,
    stationInterventions,
    busRoutes,
    dataset,
    penaltyEnabled,
    penaltyMinutes,
  ]);

  const displayedCells =
    mode === "planner" && simulation ? simulation.simulatedCells : buyerCellsWithMatch;
  const allActiveCells =
    mode === "planner" && simulation ? simulation.simulatedCells : buyerCellsWithMatch;

  const selectedCell = React.useMemo(() => {
    if (!selectedH3) return null;
    const exact = allActiveCells.find((c) => c.h3_index === selectedH3);
    if (exact) return exact;
    if (selectedCellOverride && selectedCellOverride.h3_index === selectedH3) {
      return selectedCellOverride;
    }
    return null;
  }, [allActiveCells, selectedH3, selectedCellOverride]);

  // On-click dynamic fallback: call GSI reverse geocoder ONLY when cell.address is null
  React.useEffect(() => {
    if (!selectedCell) return;
    if (selectedCell.address || resolvedAddresses[selectedCell.h3_index]) return;
    const targetH3 = selectedCell.h3_index;
    const { lat, lng } = selectedCell;
    let active = true;
    setAddressLoadingH3(targetH3);
    reverseGeocodeGsi(lat, lng)
      .then((addr) => {
        if (!active) return;
        if (addr) {
          setResolvedAddresses((prev) => (prev[targetH3] === addr ? prev : { ...prev, [targetH3]: addr }));
        }
      })
      .finally(() => {
        if (active) setAddressLoadingH3((cur) => (cur === targetH3 ? null : cur));
      });
    return () => {
      active = false;
    };
  }, [selectedCell, resolvedAddresses]);

  const activeResolvedAddress = selectedCell
    ? (selectedCell.address ?? resolvedAddresses[selectedCell.h3_index] ?? null)
    : null;
  const activeAddressLoading = Boolean(selectedCell && addressLoadingH3 === selectedCell.h3_index);

  const selectedTrajectory = React.useMemo(() => {
    if (!timelineData || !selectedH3) return [];
    let key = selectedH3;
    if (!timelineData.series[key]) {
      try {
        const parent8 = cellToParent(selectedH3, 8);
        if (timelineData.series[parent8]) {
          key = parent8;
        }
      } catch {
        // Not a Res-9 cell
      }
    }
    if (!timelineData.series[key]) {
      try {
        const children8 = cellToChildren(selectedH3, 8);
        const match = children8.find((ch) => Boolean(timelineData.series[ch]));
        if (match) key = match;
      } catch {
        // Not a Res-7 cell
      }
    }
    return getCellTrajectory(key, timelineData, timelineYear);
  }, [timelineData, selectedH3, timelineYear]);

  const activeIsochrones = React.useMemo(() => {
    if (timelineActive && timelineData) {
      return (
        timelineData.isochrones_by_year[String(timelineYear)] ??
        dataset?.isochrones ??
        null
      );
    }
    return dataset?.isochrones ?? null;
  }, [timelineActive, timelineData, timelineYear, dataset]);

  const handlePrimaryDestChange = React.useCallback(
    (destId: string) => {
      setSelectedDestIds([destId]);
      setSelectedCellOverride(null);
      const target = destById.get(destId);
      if (target) {
        setFlyTarget({ lat: target.lat, lng: target.lng, zoom: 10.6, seq: Date.now() });
      }
    },
    [destById]
  );

  const handleAddDest = React.useCallback(
    (destId: string) => {
      setSelectedDestIds((prev) => {
        if (prev.includes(destId) || prev.length >= 3) return prev;
        return [...prev, destId];
      });
      setSelectedCellOverride(null);
    },
    []
  );

  const handleRemoveDest = React.useCallback((destId: string) => {
    setSelectedDestIds((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((id) => id !== destId);
    });
    setSelectedCellOverride(null);
  }, []);

  const handleSelectCell = React.useCallback(
    (cell: ComputedCell, zoomToDetail = false) => {
      setSelectedH3(cell.h3_index);
      setSelectedCellOverride(cell);
      setFlyTarget({
        lat: cell.lat,
        lng: cell.lng,
        zoom: zoomToDetail ? 13.4 : cell.lod_res === 9 ? 13.4 : 11.8,
        seq: Date.now(),
      });
      if (mode === "buyer") {
        setBuyerPanelTab("detail");
      } else {
        setPlannerPanelTab("detail");
      }
      setMobileSheet("detail");
    },
    [mode]
  );

  const handleSortModeChange = React.useCallback((nextSort: BuyerSortMode) => {
    setBuyerSortMode(nextSort);
    setUseConstraintScale(true);
  }, []);

  const handleMetricChange = React.useCallback((nextMetric: BuyerMetric) => {
    setMetric(nextMetric);
    setUseConstraintScale(false);
  }, []);

  const handleSelectBuyerLine = React.useCallback(
    (lineId: string | null) => {
      setBuyerLineId(lineId);
      if (!lineId) return;
      const line = linesById.get(lineId);
      if (line && line.stations.length > 0) {
        const mid = line.stations[Math.floor(line.stations.length / 2)];
        setFlyTarget({ lat: mid.lat, lng: mid.lng, zoom: 10.8, seq: Date.now() });
      }
    },
    [linesById]
  );

  const handleSelectLine = React.useCallback(
    (lineId: string) => {
      setSelectedLineId(lineId);
      setStationInterventions({});
      const line = linesById.get(lineId);
      if (line) {
        const baseFreq = getEffectiveFreqForHour(
          line.freq_morning,
          line.freq_daytime,
          departureHour
        );
        setNewFreq(Math.min(60, Math.max(1, Math.round(baseFreq * 1.5))));
        setTargetSpeedKmh(Math.round(line.speed_kmh ?? 38));
        if (line.stations.length > 0) {
          const mid = line.stations[Math.floor(line.stations.length / 2)];
          setFlyTarget({ lat: mid.lat, lng: mid.lng, zoom: 10.8, seq: Date.now() });
        }
      }
    },
    [linesById, departureHour]
  );

  const handleResetSimulation = React.useCallback(() => {
    if (!selectedLine) return;
    const baseFreq = getEffectiveFreqForHour(
      selectedLine.freq_morning,
      selectedLine.freq_daytime,
      departureHour
    );
    setNewFreq(Math.max(1, Math.round(baseFreq)));
    setTargetSpeedKmh(Math.round(selectedLine.speed_kmh ?? 38));
    setStationInterventions({});
  }, [selectedLine, departureHour]);

  const handleToggleStationIntervention = React.useCallback(
    (stationName: string, defaultType: StationInterventionType = "access") => {
      setStationInterventions((prev) => {
        const next = { ...prev };
        if (next[stationName]) {
          delete next[stationName];
        } else {
          next[stationName] = { type: defaultType, savingMin: 4 };
        }
        return next;
      });
    },
    []
  );

  const handleUpdateStationIntervention = React.useCallback(
    (
      stationName: string,
      patch: Partial<{ type: StationInterventionType; savingMin: number }>
    ) => {
      setStationInterventions((prev) => {
        const existing = prev[stationName] ?? { type: "access" as const, savingMin: 4 };
        return { ...prev, [stationName]: { ...existing, ...patch } };
      });
    },
    []
  );

  const handleMapClickForBus = React.useCallback((stop: BusStopPoint) => {
    setDraftBusStops((prev) => [...prev, stop]);
  }, []);

  const handleCommitDraftBusRoute = React.useCallback(() => {
    if (draftBusStops.length < 2) return;
    const snappedLast = [...draftBusStops].reverse().find((s) => s.snappedStation);
    let hubStation = snappedLast?.snappedStation ?? "北千住";
    if (!snappedLast && allStations.length > 0) {
      const last = draftBusStops[draftBusStops.length - 1];
      let bestDist = Infinity;
      for (const st of allStations) {
        const d = Math.hypot(st.lat - last.lat, st.lng - last.lng);
        if (d < bestDist) {
          bestDist = d;
          hubStation = st.name;
        }
      }
    }

    const newRoute: BusRouteConfig = {
      id: `bus_${Date.now()}`,
      name: draftBusConfig.name.trim() || `新規バス路線 ${busRoutes.length + 1}`,
      color: BUS_COLORS[busRoutes.length % BUS_COLORS.length],
      enabled: true,
      stops: draftBusStops,
      hubStation,
      freqPerHour: draftBusConfig.freqPerHour,
      speedKmh: draftBusConfig.speedKmh,
      transferMin: draftBusConfig.transferMin,
    };

    setBusRoutes((prev) => [...prev, newRoute]);
    setDraftBusStops([]);
    setBusDrawingMode(false);
    setDraftBusConfig((prev) => ({
      ...prev,
      name: `新規フィーダーバス ${busRoutes.length + 2}`,
    }));
  }, [draftBusStops, draftBusConfig, busRoutes.length, allStations]);

  const handleAddSampleBusRoute = React.useCallback(() => {
    const sampleRoute: BusRouteConfig = {
      id: `bus_sample_${Date.now()}`,
      name: "葛飾・足立フィーダー（試算）",
      color: BUS_COLORS[busRoutes.length % BUS_COLORS.length],
      enabled: true,
      hubStation: "北千住",
      freqPerHour: 8,
      speedKmh: 16,
      transferMin: 4,
      stops: [
        { lat: 35.786, lng: 139.845, label: "水元・花畑" },
        { lat: 35.774, lng: 139.832, label: "六木・大谷田" },
        { lat: 35.762, lng: 139.818, label: "綾瀬北" },
        { lat: 35.7495, lng: 139.805, label: "北千住", snappedStation: "北千住" },
      ],
    };
    setBusRoutes((prev) => [...prev, sampleRoute]);
    setFlyTarget({ lat: 35.768, lng: 139.825, zoom: 12.1, seq: Date.now() });
  }, [busRoutes.length]);

  const handleExportBuyerCsv = React.useCallback(() => {
    const arr = [...matchedBuyerCells];
    if (buyerSortMode === "fastest") {
      arr.sort((a, b) => a.t_eff_adj - b.t_eff_adj || a.land_price - b.land_price);
    } else if (buyerSortMode === "undervalued") {
      arr.sort((a, b) => b.undervalued_score_adj - a.undervalued_score_adj);
    } else {
      arr.sort((a, b) => a.land_price - b.land_price || a.t_eff_adj - b.t_eff_adj);
    }
    const csv = buildBuyerCsv(arr, destLabel, marketStats);
    triggerCsvDownload(`udc2026_buyer_${selectedDestIds.join("-")}_${departureHour}h.csv`, csv);
  }, [matchedBuyerCells, buyerSortMode, destLabel, marketStats, selectedDestIds, departureHour]);

  const handleExportPlannerCsv = React.useCallback(() => {
    if (!simulation) return;
    const csv = buildPlannerCsv(simulation.stationImpacts, simulation.lineName, departureHour);
    triggerCsvDownload(`udc2026_planner_${simulation.lineId}_${departureHour}h.csv`, csv);
  }, [simulation, departureHour]);

  const handleSaveScenario = React.useCallback(
    (slot: "A" | "B") => {
      if (!simulation) return;
      const snap: PlannerScenarioSnapshot = {
        id: slot,
        label: `案${slot}: ${simulation.lineName}`,
        lineName: simulation.lineName,
        departureHour,
        newFreq,
        targetSpeedKmh,
        busCount: busRoutes.filter((r) => r.enabled).length,
        interventionCount: Object.values(stationInterventions).filter((v) => v.savingMin > 0).length,
        affectedCellCount: simulation.affectedCellCount,
        avgDeltaTeffMin: simulation.avgDeltaTeff,
        avgPriceLiftPct: simulation.avgPriceLiftPct,
        totalAreaImpactOku: simulation.totalValueImpactOkuJpy,
        beneficiaryPop: simulation.beneficiaryPop,
        annualTimeBenefitOkuJpy: simulation.annualTimeBenefitOkuJpy,
        annualTaxRevenueOkuJpy: simulation.annualTaxRevenueOkuJpy,
      };
      if (slot === "A") setScenarioA(snap);
      else setScenarioB(snap);
    },
    [simulation, departureHour, newFreq, targetSpeedKmh, busRoutes, stationInterventions]
  );

  const handleClearScenario = React.useCallback((slot: "A" | "B") => {
    if (slot === "A") setScenarioA(null);
    else setScenarioB(null);
  }, []);

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <TopHeader
        mode={mode}
        onModeChange={setMode}
        destinations={destinations}
        selectedDestIds={selectedDestIds}
        onPrimaryDestChange={handlePrimaryDestChange}
        onAddDest={handleAddDest}
        onRemoveDest={handleRemoveDest}
        multiDestMode={multiDestMode}
        onMultiDestModeChange={setMultiDestMode}
        departureHour={departureHour}
        onDepartureHourChange={handleDepartureHourChange}
        timeslot={timeslot}
        onTimeslotChange={handleTimeslotChange}
        timelineActive={timelineActive}
        timelineYear={timelineYear}
        onToggleTimeline={() => {
          setTimelineActive((v) => {
            if (v) setTimelinePlaying(false);
            return !v;
          });
        }}
        onShareUrl={handleShareUrl}
        copiedShare={copiedShare}
        onOpenMethodology={() => setMethodologyOpen(true)}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <section className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--bg-map-shell)]">
          <div className="relative min-h-0 flex-1">
            <TransitMap
              mode={mode}
              metric={metric}
              onMetricChange={handleMetricChange}
              plannerMetric={plannerMetric}
              onPlannerMetricChange={setPlannerMetric}
              hazardOverlay={hazardOverlay}
              onHazardOverlayChange={(patch) =>
                setHazardOverlay((prev) => ({ ...prev, ...patch }))
              }
              buyerSortMode={buyerSortMode}
              useConstraintScale={useConstraintScale}
              cells={displayedCells}
              regression={regression}
              matchPredicate={buyerMatchPredicate}
              isochrones={activeIsochrones}
              lines={lines}
              allStations={allStations}
              selectedLineId={selectedLineId}
              buyerLineId={buyerLineId}
              destinationsList={activeDests}
              selectedH3={selectedH3}
              onSelectCell={(c) => handleSelectCell(c, false)}
              extruded3D={extruded3D}
              onToggle3D={() => setExtruded3D((v) => !v)}
              showIsochrones={showIsochrones}
              onToggleIsochrones={() => setShowIsochrones((v) => !v)}
              isochroneFocus={isochroneFocus}
              onToggleIsochroneFocus={() => {
                setIsochroneFocus((v) => {
                  const next = !v;
                  if (next) setShowIsochrones(true);
                  return next;
                });
              }}
              showRailLines={showRailLines}
              onToggleRailLines={() => setShowRailLines((v) => !v)}
              showStations={showStations}
              onToggleStations={() => setShowStations((v) => !v)}
              isDark={isDark}
              flyTarget={flyTarget}
              busDrawingMode={busDrawingMode}
              draftBusStops={draftBusStops}
              busRoutes={busRoutes}
              onMapClickForBus={handleMapClickForBus}
              timelineActive={timelineActive}
              timelineViewMode={timelineViewMode}
              timelineBaseYear={timelineBaseYear}
              onLodResChange={setLodRes}
              resolvedAddresses={resolvedAddresses}
            />

            <MapLegend
              mode={mode}
              metric={metric}
              plannerMetric={plannerMetric}
              buyerSortMode={buyerSortMode}
              useConstraintScale={useConstraintScale}
              showIsochrones={showIsochrones}
              isochroneFocus={isochroneFocus}
              hazardOverlay={hazardOverlay}
              lodRes={lodRes}
              timelineActive={timelineActive}
              timelineViewMode={timelineViewMode}
              timelineBaseYear={timelineBaseYear}
              isDark={isDark}
            />

            {loading && (
              <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" strokeWidth={1.75} />
                読込中...
              </div>
            )}

            {error && (
              <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5 rounded border border-[var(--neg-border)] bg-[var(--neg-bg)] px-3 py-1.5 text-[11px] font-medium text-[var(--neg-text)]">
                <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{error}</span>
              </div>
            )}
          </div>

          {timelineActive && timelineData && (
            <TimelineBar
              years={timelineData.years}
              year={timelineYear}
              onYearChange={setTimelineYear}
              baseYear={timelineBaseYear}
              onBaseYearChange={setTimelineBaseYear}
              playing={timelinePlaying}
              onTogglePlay={() => setTimelinePlaying((v) => !v)}
              speed={timelineSpeed}
              onToggleSpeed={() => setTimelineSpeed((v) => (v === 1 ? 2 : 1))}
              viewMode={timelineViewMode}
              onViewModeChange={setTimelineViewMode}
              events={timelineData.events}
              onClose={() => {
                setTimelinePlaying(false);
                setTimelineActive(false);
              }}
            />
          )}

          <AnalyticsDrawer
            open={drawerOpen}
            onToggle={() => setDrawerOpen((v) => !v)}
            mode={mode}
            cells={mode === "buyer" ? matchedBuyerCells : allActiveCells}
            regression={regression}
            selectedH3={selectedH3}
            onSelectCell={(c) => handleSelectCell(c, false)}
            destName={destLabel}
            simulation={simulation}
            timelineData={timelineData}
            timelineActive={timelineActive}
            timelineYear={timelineYear}
            selectedTrajectory={selectedTrajectory}
            isDark={isDark}
          />
        </section>

        <aside className="hidden lg:flex w-[360px] shrink-0 flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] min-h-0">
          {mode === "buyer" ? (
            <>
              <div className="flex shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                <button
                  type="button"
                  onClick={() => setBuyerPanelTab("explore")}
                  className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                    buyerPanelTab === "explore"
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
                  探索・ランキング
                </button>
                <button
                  type="button"
                  onClick={() => setBuyerPanelTab("detail")}
                  className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                    buyerPanelTab === "detail"
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                  エリア詳細
                </button>
              </div>
              <div className="flex min-h-0 flex-1 flex-col">
                {buyerPanelTab === "explore" ? (
                  <BuyerSidebar
                    budgetRangeMan={budgetRangeMan}
                    onBudgetRangeChange={(r) => {
                      setBudgetRangeMan(r);
                      setUseConstraintScale(true);
                    }}
                    timeRangeMin={timeRangeMin}
                    onTimeRangeChange={(r) => {
                      setTimeRangeMin(r);
                      setUseConstraintScale(true);
                    }}
                    sortMode={buyerSortMode}
                    onSortModeChange={handleSortModeChange}
                    landUseFilter={landUseFilter}
                    onLandUseFilterChange={setLandUseFilter}
                    excludeFloodRisk={excludeFloodRisk}
                    onToggleExcludeFloodRisk={() => setExcludeFloodRisk((v) => !v)}
                    marketStats={marketStats}
                    onExportCsv={handleExportBuyerCsv}
                    penaltyEnabled={penaltyEnabled}
                    onTogglePenalty={() => setPenaltyEnabled((v) => !v)}
                    penaltyMinutes={penaltyMinutes}
                    onPenaltyMinutesChange={setPenaltyMinutes}
                    lines={lines}
                    selectedBuyerLineId={buyerLineId}
                    onSelectBuyerLine={handleSelectBuyerLine}
                    timeslot={timeslot}
                    regression={regression}
                    matchedCells={matchedBuyerCells}
                    totalCellCount={computedCells.length}
                    selectedH3={selectedH3}
                    onSelectCell={(c) => handleSelectCell(c, true)}
                    destLabel={destLabel}
                    resolvedAddresses={resolvedAddresses}
                  />
                ) : (
                  <CellInspector
                    cell={selectedCell}
                    mode={mode}
                    destName={destLabel}
                    linesById={linesById}
                    resolvedAddress={activeResolvedAddress}
                    addressLoading={activeAddressLoading}
                    marketStats={marketStats}
                    cellTrajectory={selectedTrajectory}
                    isDark={isDark}
                    timelineActive={timelineActive}
                    timelineYear={timelineYear}
                    timelineBaseYear={timelineBaseYear}
                    onBackToList={() => setBuyerPanelTab("explore")}
                  />
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                <button
                  type="button"
                  onClick={() => setPlannerPanelTab("rail")}
                  className={`flex flex-1 items-center justify-center gap-1 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                    plannerPanelTab === "rail"
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
                  鉄道ダイヤ
                </button>
                <button
                  type="button"
                  onClick={() => setPlannerPanelTab("bus")}
                  className={`flex flex-1 items-center justify-center gap-1 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                    plannerPanelTab === "bus"
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Bus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  新規バス
                  {busRoutes.length > 0 && (
                    <span className="rounded-sm bg-[var(--bg-muted)] px-1 text-[10px] font-semibold text-[var(--accent)] tabular-nums">
                      {busRoutes.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setPlannerPanelTab("detail")}
                  className={`flex flex-1 items-center justify-center gap-1 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                    plannerPanelTab === "detail"
                      ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                  地点詳細
                </button>
              </div>
              <div className="flex min-h-0 flex-1 flex-col">
                {plannerPanelTab === "detail" ? (
                  <CellInspector
                    cell={selectedCell}
                    mode={mode}
                    destName={destLabel}
                    linesById={linesById}
                    resolvedAddress={activeResolvedAddress}
                    addressLoading={activeAddressLoading}
                    marketStats={marketStats}
                    cellTrajectory={selectedTrajectory}
                    isDark={isDark}
                    timelineActive={timelineActive}
                    timelineYear={timelineYear}
                    timelineBaseYear={timelineBaseYear}
                    onBackToList={() => setPlannerPanelTab("rail")}
                  />
                ) : (
                  <PlannerSidebar
                    activeTab={plannerPanelTab}
                    lines={lines}
                    selectedLineId={selectedLineId}
                    onSelectLine={handleSelectLine}
                    timeslot={timeslot}
                    departureHour={departureHour}
                    newFreq={newFreq}
                    onNewFreqChange={setNewFreq}
                    targetSpeedKmh={targetSpeedKmh}
                    onTargetSpeedKmhChange={setTargetSpeedKmh}
                    onResetSimulation={handleResetSimulation}
                    regression={regression}
                    simulation={simulation}
                    plannerMetric={plannerMetric}
                    onPlannerMetricChange={setPlannerMetric}
                    scenarioA={scenarioA}
                    scenarioB={scenarioB}
                    onSaveScenario={handleSaveScenario}
                    onClearScenario={handleClearScenario}
                    onExportPlannerCsv={handleExportPlannerCsv}
                    stationInterventions={stationInterventions}
                    onToggleStationIntervention={handleToggleStationIntervention}
                    onUpdateStationIntervention={handleUpdateStationIntervention}
                    onClearStationInterventions={() => setStationInterventions({})}
                    busDrawingMode={busDrawingMode}
                    onToggleBusDrawing={() => {
                      setBusDrawingMode((v) => !v);
                      setPlannerPanelTab("bus");
                    }}
                    draftBusStops={draftBusStops}
                    onUndoDraftStop={() => setDraftBusStops((prev) => prev.slice(0, -1))}
                    onCommitDraftBusRoute={handleCommitDraftBusRoute}
                    onCancelDraftBusRoute={() => {
                      setBusDrawingMode(false);
                      setDraftBusStops([]);
                    }}
                    draftBusConfig={draftBusConfig}
                    onDraftBusConfigChange={(patch) =>
                      setDraftBusConfig((prev) => ({ ...prev, ...patch }))
                    }
                    busRoutes={busRoutes}
                    onToggleBusRouteEnabled={(id) =>
                      setBusRoutes((prev) =>
                        prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
                      )
                    }
                    onUpdateBusRoute={(id, patch) =>
                      setBusRoutes((prev) =>
                        prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
                      )
                    }
                    onDeleteBusRoute={(id) =>
                      setBusRoutes((prev) => prev.filter((r) => r.id !== id))
                    }
                    onClearAllBusRoutes={() => setBusRoutes([])}
                    onAddSampleBusRoute={handleAddSampleBusRoute}
                    isDark={isDark}
                  />
                )}
              </div>
            </>
          )}
        </aside>
      </div>

      {/* Mobile Floating Bus-Drawing Controls (when drawing on map) */}
      {busDrawingMode && mobileSheet === "map" && (
        <div className="lg:hidden fixed inset-x-2.5 bottom-[60px] z-30 flex items-center justify-between gap-2 rounded border border-[var(--warn-border)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
          <span className="font-semibold text-[var(--warn-text)] tabular-nums">
            停留所 {draftBusStops.length}個
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDraftBusStops((prev) => prev.slice(0, -1))}
              disabled={draftBusStops.length === 0}
              className="rounded-sm border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-1 text-[11px] font-medium disabled:opacity-40"
            >
              戻す
            </button>
            <button
              type="button"
              onClick={() => {
                handleCommitDraftBusRoute();
                setMobileSheet("controls");
              }}
              disabled={draftBusStops.length < 2}
              className="rounded-sm bg-[#0F766E] px-2.5 py-1 text-[11px] font-semibold text-white disabled:opacity-40"
            >
              確定
            </button>
            <button
              type="button"
              onClick={() => {
                setBusDrawingMode(false);
                setDraftBusStops([]);
              }}
              className="rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--neg-text)]"
            >
              中止
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet Overlay (< lg) */}
      {mobileSheet !== "map" && (
        <div className="lg:hidden fixed inset-x-0 bottom-[52px] z-40 flex max-h-[76dvh] min-h-[42dvh] flex-col border-t border-[var(--border-strong)] bg-[var(--bg-surface)]">
          {/* Sheet Header */}
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              {mobileSheet === "controls"
                ? mode === "buyer"
                  ? "探索条件・TOP10"
                  : "事業者シミュレーション"
                : mobileSheet === "detail"
                ? "エリア詳細"
                : "分析グラフ"}
            </span>
            <button
              type="button"
              onClick={() => setMobileSheet("map")}
              className="flex items-center gap-1 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              地図を見る
            </button>
          </div>

          {/* Sheet Content */}
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {mobileSheet === "controls" ? (
              mode === "buyer" ? (
                <BuyerSidebar
                  budgetRangeMan={budgetRangeMan}
                  onBudgetRangeChange={(r) => {
                    setBudgetRangeMan(r);
                    setUseConstraintScale(true);
                  }}
                  timeRangeMin={timeRangeMin}
                  onTimeRangeChange={(r) => {
                    setTimeRangeMin(r);
                    setUseConstraintScale(true);
                  }}
                  sortMode={buyerSortMode}
                  onSortModeChange={handleSortModeChange}
                  landUseFilter={landUseFilter}
                  onLandUseFilterChange={setLandUseFilter}
                  excludeFloodRisk={excludeFloodRisk}
                  onToggleExcludeFloodRisk={() => setExcludeFloodRisk((v) => !v)}
                  marketStats={marketStats}
                  onExportCsv={handleExportBuyerCsv}
                  penaltyEnabled={penaltyEnabled}
                  onTogglePenalty={() => setPenaltyEnabled((v) => !v)}
                  penaltyMinutes={penaltyMinutes}
                  onPenaltyMinutesChange={setPenaltyMinutes}
                  lines={lines}
                  selectedBuyerLineId={buyerLineId}
                  onSelectBuyerLine={handleSelectBuyerLine}
                  timeslot={timeslot}
                  regression={regression}
                  matchedCells={matchedBuyerCells}
                  totalCellCount={computedCells.length}
                  selectedH3={selectedH3}
                  onSelectCell={(c) => handleSelectCell(c, true)}
                  destLabel={destLabel}
                  resolvedAddresses={resolvedAddresses}
                />
              ) : (
                <div className="flex min-h-0 flex-1 flex-col">
                  <div className="flex shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <button
                      type="button"
                      onClick={() => setPlannerPanelTab("rail")}
                      className={`flex flex-1 items-center justify-center gap-1 py-2 text-xs font-medium border-b-2 ${
                        plannerPanelTab !== "bus"
                          ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                          : "border-transparent text-[var(--text-muted)]"
                      }`}
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
                      鉄道ダイヤ
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlannerPanelTab("bus")}
                      className={`flex flex-1 items-center justify-center gap-1 py-2 text-xs font-medium border-b-2 ${
                        plannerPanelTab === "bus"
                          ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                          : "border-transparent text-[var(--text-muted)]"
                      }`}
                    >
                      <Bus className="h-3.5 w-3.5" strokeWidth={1.75} />
                      新規バス
                      {busRoutes.length > 0 && (
                        <span className="rounded-sm bg-[var(--bg-muted)] px-1 text-[10px] font-semibold text-[var(--accent)] tabular-nums">
                          {busRoutes.length}
                        </span>
                      )}
                    </button>
                  </div>
                  <PlannerSidebar
                    activeTab={plannerPanelTab === "bus" ? "bus" : "rail"}
                    lines={lines}
                    selectedLineId={selectedLineId}
                    onSelectLine={handleSelectLine}
                    timeslot={timeslot}
                    departureHour={departureHour}
                    newFreq={newFreq}
                    onNewFreqChange={setNewFreq}
                    targetSpeedKmh={targetSpeedKmh}
                    onTargetSpeedKmhChange={setTargetSpeedKmh}
                    onResetSimulation={handleResetSimulation}
                    regression={regression}
                    simulation={simulation}
                    plannerMetric={plannerMetric}
                    onPlannerMetricChange={setPlannerMetric}
                    scenarioA={scenarioA}
                    scenarioB={scenarioB}
                    onSaveScenario={handleSaveScenario}
                    onClearScenario={handleClearScenario}
                    onExportPlannerCsv={handleExportPlannerCsv}
                    stationInterventions={stationInterventions}
                    onToggleStationIntervention={handleToggleStationIntervention}
                    onUpdateStationIntervention={handleUpdateStationIntervention}
                    onClearStationInterventions={() => setStationInterventions({})}
                    busDrawingMode={busDrawingMode}
                    onToggleBusDrawing={() => {
                      const next = !busDrawingMode;
                      setBusDrawingMode(next);
                      setPlannerPanelTab("bus");
                      if (next) setMobileSheet("map");
                    }}
                    draftBusStops={draftBusStops}
                    onUndoDraftStop={() => setDraftBusStops((prev) => prev.slice(0, -1))}
                    onCommitDraftBusRoute={handleCommitDraftBusRoute}
                    onCancelDraftBusRoute={() => {
                      setBusDrawingMode(false);
                      setDraftBusStops([]);
                    }}
                    draftBusConfig={draftBusConfig}
                    onDraftBusConfigChange={(patch) =>
                      setDraftBusConfig((prev) => ({ ...prev, ...patch }))
                    }
                    busRoutes={busRoutes}
                    onToggleBusRouteEnabled={(id) =>
                      setBusRoutes((prev) =>
                        prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
                      )
                    }
                    onUpdateBusRoute={(id, patch) =>
                      setBusRoutes((prev) =>
                        prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
                      )
                    }
                    onDeleteBusRoute={(id) =>
                      setBusRoutes((prev) => prev.filter((r) => r.id !== id))
                    }
                    onClearAllBusRoutes={() => setBusRoutes([])}
                    onAddSampleBusRoute={() => {
                      handleAddSampleBusRoute();
                      setMobileSheet("map");
                    }}
                    isDark={isDark}
                  />
                </div>
              )
            ) : mobileSheet === "detail" ? (
              <CellInspector
                cell={selectedCell}
                mode={mode}
                destName={destLabel}
                linesById={linesById}
                resolvedAddress={activeResolvedAddress}
                addressLoading={activeAddressLoading}
                marketStats={marketStats}
                cellTrajectory={selectedTrajectory}
                isDark={isDark}
                timelineActive={timelineActive}
                timelineYear={timelineYear}
                timelineBaseYear={timelineBaseYear}
                onBackToList={() => setMobileSheet("controls")}
              />
            ) : (
              <AnalyticsDrawer
                open={true}
                onToggle={() => setMobileSheet("map")}
                mode={mode}
                cells={mode === "buyer" ? matchedBuyerCells : allActiveCells}
                regression={regression}
                selectedH3={selectedH3}
                onSelectCell={(c) => handleSelectCell(c, false)}
                destName={destLabel}
                simulation={simulation}
                timelineData={timelineData}
                timelineActive={timelineActive}
                timelineYear={timelineYear}
                selectedTrajectory={selectedTrajectory}
                isDark={isDark}
                mobileEmbedded
              />
            )}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="モバイルナビゲーション"
        className="lg:hidden flex h-[52px] shrink-0 items-center border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] pb-[env(safe-area-inset-bottom)]"
      >
        {[
          { id: "map" as const, label: t("地図", "Map"), icon: MapIcon },
          {
            id: "controls" as const,
            label: mode === "buyer" ? t("探索", "Filter") : t("試算", "Sim"),
            icon: SlidersHorizontal,
            badge: mode === "buyer" ? matchedBuyerCells.length : undefined,
          },
          {
            id: "detail" as const,
            label: t("詳細", "Detail"),
            icon: MapPin,
            dot: Boolean(selectedCell),
          },
          { id: "charts" as const, label: t("グラフ", "Charts"), icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = mobileSheet === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobileSheet((cur) => (cur === tab.id && tab.id !== "map" ? "map" : tab.id))}
              className={`relative flex h-full flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active
                  ? "text-[var(--accent)]"
                  : "text-[var(--text-muted)]"
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Icon className="h-4 w-4" strokeWidth={active ? 2.1 : 1.75} />
                {tab.dot && (
                  <span className="absolute -right-1.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                )}
                {tab.badge !== undefined && (
                  <span className="absolute -right-5 -top-1 rounded-sm bg-[var(--bg-muted)] px-1 text-[8px] font-semibold tabular-nums text-[var(--accent)]">
                    {tab.badge > 999 ? "1k+" : tab.badge}
                  </span>
                )}
              </span>
              <span>{tab.label}</span>
              {active && (
                <span className="absolute top-0 left-3 right-3 h-[2px] bg-[var(--accent)]" />
              )}
            </button>
          );
        })}
        <Link
          href="/help"
          className="relative flex h-full flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
        >
          <HelpCircle className="h-4 w-4" strokeWidth={1.75} />
          <span>{t("ヘルプ", "Help")}</span>
        </Link>
      </nav>

      <MethodologyModal
        open={methodologyOpen}
        onClose={() => setMethodologyOpen(false)}
        dataSourceMode={dataProviderMode}
      />
    </div>
  );
}
