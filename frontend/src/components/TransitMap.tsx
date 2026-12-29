"use client";

import React from "react";
import Map, {
  Layer,
  Marker,
  NavigationControl,
  Source,
  useControl,
  type MapLayerMouseEvent,
  type MapRef,
  type ViewStateChangeEvent,
} from "react-map-gl/maplibre";
import { MapboxOverlay, type MapboxOverlayProps } from "@deck.gl/mapbox";
import { H3HexagonLayer } from "@deck.gl/geo-layers";
import { PathLayer, ScatterplotLayer } from "@deck.gl/layers";
import type { PickingInfo } from "@deck.gl/core";
import {
  Box,
  ChevronDown,
  Compass,
  Eye,
  Layers,
  Mountain,
  Route,
  ShieldAlert,
  TrainFront,
  Users,
} from "lucide-react";
import { findNearestStation } from "@/lib/calc";
import { useLocale } from "@/lib/i18n";
import {
  ensureDarkVisibleRgb,
  FLOOD_RANK_LABELS,
  formatManYenPerSqm,
  getBudgetFastestColor,
  getElderlyPctColor,
  getElevationColor,
  getFloodRiskColor,
  getLandPriceColor,
  getPlannerMetricColor,
  getPopChangeColor,
  getPopDensityColor,
  getTeffColor,
  getTimeCheapestColor,
  getTimelinePriceDeltaColor,
  getTimelineTeffDeltaColor,
  getUndervaluedColor,
  hexToRgb,
} from "@/lib/colors";
import {
  aggregateCellsToRes7,
  getTargetH3Resolution,
  refineViewportCellsToRes9,
  type H3LodRes,
  type MapBounds,
} from "@/lib/h3Lod";
import type {
  AppMode,
  BusRouteConfig,
  BusStopPoint,
  BuyerMetric,
  BuyerSortMode,
  ComputedCell,
  Destination,
  HazardOverlayState,
  IsochroneFeatureCollection,
  LineStation,
  PlannerMetric,
  RegressionParams,
  TimelineViewMode,
  TransitLine,
} from "@/lib/dataProvider/types";

const DEST_MARKER_COLORS = ["#0284C7", "#0D9488", "#D97706"];

const DARK_STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const LIGHT_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const EMPTY_FC: IsochroneFeatureCollection = { type: "FeatureCollection", features: [] };
const EMPTY_POINT_FC = {
  type: "FeatureCollection" as const,
  features: [] as Array<{
    type: "Feature";
    geometry: { type: "Point"; coordinates: [number, number] };
    properties: {
      name: string;
      lineCount: number;
      isHub: boolean;
      isHighlighted: boolean;
      highlightColor: string;
      sortKey: number;
    };
  }>,
};
const CJK_FONT_STACK = [
  "Montserrat SemiBold",
  "Open Sans Bold",
  "Noto Sans Regular",
  "Noto Sans CJK JP Regular",
];

const BUYER_METRIC_OPTIONS: Array<{
  id: BuyerMetric;
  label: string;
  desc: string;
  group: "価値・交通" | "人口・地形・防災";
}> = [
  { id: "undervalued_score", label: "穴場スコア", desc: "交通利便性に対する割安率(%)", group: "価値・交通" },
  { id: "t_eff", label: "実質到達時間", desc: "徒歩・待ち・乗車・乗換の合計", group: "価値・交通" },
  { id: "land_price", label: "公示地価", desc: "1㎡あたり地価（対数スケール）", group: "価値・交通" },
  { id: "pop_density", label: "人口密度", desc: "2025年推計 人/km²（H30）", group: "人口・地形・防災" },
  { id: "pop_change_2040", label: "将来人口増減", desc: "2025→2040年 変化率(%)", group: "人口・地形・防災" },
  { id: "elderly_pct", label: "高齢化率", desc: "65歳以上比率(%)（2025推計）", group: "人口・地形・防災" },
  { id: "elevation", label: "標高", desc: "国土地理院 DEM（m）", group: "人口・地形・防災" },
  { id: "flood_risk", label: "洪水浸水リスク", desc: "国土地理院 L2ランク（0〜5）", group: "人口・地形・防災" },
];

const PLANNER_METRIC_OPTIONS: Array<{
  id: PlannerMetric;
  label: string;
  desc: string;
  group: "経済効果・試算" | "基礎データ";
}> = [
  { id: "price_lift_pct", label: "理論地価変化率", desc: "試算による地価上昇率(%)", group: "経済効果・試算" },
  { id: "area_value_impact", label: "資産価値インパクト", desc: "セル別ストック増加額(億円)", group: "経済効果・試算" },
  { id: "time_benefit", label: "年間時間短縮便益", desc: "国交省B/C 時間価値基準", group: "経済効果・試算" },
  { id: "beneficiary_pop", label: "受益人口密度", desc: "短縮エリアの人口密度", group: "経済効果・試算" },
  { id: "delta_teff", label: "到達時間変化", desc: "試算による短縮分数(ΔT_eff)", group: "経済効果・試算" },
  { id: "pop_density", label: "人口密度", desc: "2025年推計 人/km²（H30）", group: "基礎データ" },
  { id: "flood_risk", label: "洪水浸水リスク", desc: "国土地理院 L2ランク（0〜5）", group: "基礎データ" },
  { id: "elevation", label: "標高", desc: "国土地理院 DEM（m）", group: "基礎データ" },
];

function DeckGLOverlay(props: MapboxOverlayProps) {
  const overlay = useControl<MapboxOverlay>(
    () => new MapboxOverlay({ ...props, interleaved: true })
  );
  overlay.setProps(props);
  return null;
}

interface TransitMapProps {
  mode: AppMode;
  metric: BuyerMetric;
  onMetricChange: (m: BuyerMetric) => void;
  plannerMetric: PlannerMetric;
  onPlannerMetricChange: (m: PlannerMetric) => void;
  hazardOverlay: HazardOverlayState;
  onHazardOverlayChange: (patch: Partial<HazardOverlayState>) => void;
  buyerSortMode: BuyerSortMode;
  useConstraintScale: boolean;
  cells: ComputedCell[];
  regression: RegressionParams;
  matchPredicate?: (cell: ComputedCell) => boolean;
  isochrones: IsochroneFeatureCollection | null;
  lines: TransitLine[];
  allStations: LineStation[];
  selectedLineId: string;
  buyerLineId?: string | null;
  destinationsList: Destination[];
  selectedH3: string | null;
  onSelectCell: (cell: ComputedCell) => void;
  extruded3D: boolean;
  onToggle3D: () => void;
  showIsochrones: boolean;
  onToggleIsochrones: () => void;
  isochroneFocus: boolean;
  onToggleIsochroneFocus: () => void;
  showRailLines: boolean;
  onToggleRailLines: () => void;
  showStations: boolean;
  onToggleStations: () => void;
  isDark: boolean;
  flyTarget: { lat: number; lng: number; zoom?: number; seq: number } | null;
  busDrawingMode: boolean;
  draftBusStops: BusStopPoint[];
  busRoutes: BusRouteConfig[];
  onMapClickForBus: (stop: BusStopPoint) => void;
  timelineActive: boolean;
  timelineViewMode: TimelineViewMode;
  timelineBaseYear: number;
  onLodResChange?: (res: H3LodRes) => void;
  resolvedAddresses?: Record<string, string>;
}

interface HoverState {
  x: number;
  y: number;
  cell: ComputedCell;
}

export default function TransitMap({
  mode,
  metric,
  onMetricChange,
  plannerMetric,
  onPlannerMetricChange,
  hazardOverlay,
  onHazardOverlayChange,
  buyerSortMode,
  useConstraintScale,
  cells,
  regression,
  matchPredicate,
  isochrones,
  lines,
  allStations,
  selectedLineId,
  buyerLineId = null,
  destinationsList,
  selectedH3,
  onSelectCell,
  extruded3D,
  onToggle3D,
  showIsochrones,
  onToggleIsochrones,
  isochroneFocus,
  onToggleIsochroneFocus,
  showRailLines,
  onToggleRailLines,
  showStations,
  onToggleStations,
  isDark,
  flyTarget,
  busDrawingMode,
  draftBusStops,
  busRoutes,
  onMapClickForBus,
  timelineActive,
  timelineViewMode,
  timelineBaseYear,
  onLodResChange,
  resolvedAddresses,
}: TransitMapProps) {
  const { t, isEn } = useLocale();
  const mapRef = React.useRef<MapRef | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [hoverInfo, setHoverInfo] = React.useState<HoverState | null>(null);
  const [lodRes, setLodRes] = React.useState<H3LodRes>(7);
  const [viewBounds, setViewBounds] = React.useState<MapBounds | null>(null);
  const [styleVersion, setStyleVersion] = React.useState<number>(0);
  const [metricMenuOpen, setMetricMenuOpen] = React.useState(false);
  const [hazardMenuOpen, setHazardMenuOpen] = React.useState(false);
  const toolbarRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!metricMenuOpen && !hazardMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setMetricMenuOpen(false);
        setHazardMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [metricMenuOpen, hazardMenuOpen]);

  const syncViewport = React.useCallback(
    (forceBounds = false) => {
      const m = mapRef.current?.getMap();
      if (!m) return;
      const z = m.getZoom();
      const target = getTargetH3Resolution(z);
      setLodRes((prev) => {
        if (prev !== target) {
          onLodResChange?.(target);
        }
        return target;
      });
      if (forceBounds || target === 9) {
        const b = m.getBounds();
        if (b) {
          setViewBounds({
            west: b.getWest(),
            east: b.getEast(),
            south: b.getSouth(),
            north: b.getNorth(),
          });
        }
      }
    },
    [onLodResChange]
  );

  const handleMove = React.useCallback(
    (e: ViewStateChangeEvent) => {
      const target = getTargetH3Resolution(e.viewState.zoom);
      setLodRes((prev) => {
        if (prev !== target) {
          onLodResChange?.(target);
          return target;
        }
        return prev;
      });
    },
    [onLodResChange]
  );

  const handleMoveEnd = React.useCallback(() => {
    syncViewport(true);
  }, [syncViewport]);

  const handleMapLoad = React.useCallback(() => {
    syncViewport(true);
    setStyleVersion((v) => v + 1);
  }, [syncViewport]);

  React.useEffect(() => {
    if (!flyTarget || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [flyTarget.lng, flyTarget.lat],
      zoom: flyTarget.zoom ?? mapRef.current.getZoom(),
      duration: 750,
      essential: true,
    });
  }, [flyTarget]);

  React.useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.easeTo({
      pitch: extruded3D ? 42 : 0,
      bearing: extruded3D ? -8 : 0,
      duration: 500,
    });
  }, [extruded3D]);

  // Dynamic H3 LOD dataset (Res 7 <-> Res 8 <-> viewport Res 9)
  const lodCells = React.useMemo(() => {
    if (cells.length === 0) return cells;
    if (lodRes === 7) {
      return aggregateCellsToRes7(cells, regression);
    }
    if (lodRes === 9 && viewBounds) {
      return refineViewportCellsToRes9(
        cells,
        viewBounds,
        allStations,
        regression,
        mode === "buyer" ? matchPredicate : undefined
      );
    }
    return cells.map((c) => (c.lod_res === 8 ? c : { ...c, lod_res: 8 }));
  }, [cells, lodRes, viewBounds, allStations, regression, mode, matchPredicate]);

  // Compute matched domain min/max for vivid Buyer constraint color scaling
  const matchedDomain = React.useMemo(() => {
    let minT = Infinity;
    let maxT = -Infinity;
    let minP = Infinity;
    let maxP = -Infinity;
    for (let i = 0; i < lodCells.length; i += 1) {
      const c = lodCells[i];
      if (c.is_matched === false) continue;
      if (c.t_eff_adj < minT) minT = c.t_eff_adj;
      if (c.t_eff_adj > maxT) maxT = c.t_eff_adj;
      if (c.land_price < minP) minP = c.land_price;
      if (c.land_price > maxP) maxP = c.land_price;
    }
    if (!Number.isFinite(minT)) {
      minT = 15;
      maxT = 75;
    }
    if (!Number.isFinite(minP)) {
      minP = 150_000;
      maxP = 1_500_000;
    }
    return { minT, maxT, minP, maxP };
  }, [lodCells]);

  const mapIsochronesData = React.useMemo<IsochroneFeatureCollection>(() => {
    if (mode !== "buyer" || !showIsochrones || !isochrones) return EMPTY_FC;
    const lineFeatures = isochrones.features.filter(
      (f) => f.geometry?.type === "LineString" || f.geometry?.type === "MultiLineString"
    );
    return { type: "FeatureCollection", features: lineFeatures };
  }, [mode, showIsochrones, isochrones]);

  const isoLineColorExpr = React.useMemo(
    () =>
      isDark
        ? [
            "match",
            ["get", "minutes"],
            15,
            "#F1F5F9",
            30,
            "#5EEAD4",
            45,
            "#FCD34D",
            "#FDA4AF",
          ]
        : [
            "match",
            ["get", "minutes"],
            15,
            "#1E3A5F",
            30,
            "#0F766E",
            45,
            "#B45309",
            "#9F1239",
          ],
    [isDark]
  );

  const highlightedLineId = mode === "planner" ? selectedLineId : buyerLineId;

  // Deduplicated station points & metadata for native MapLibre circle + label layers
  const stationsGeoJson = React.useMemo(() => {
    if (!showStations || lines.length === 0) return EMPTY_POINT_FC;
    const defaultAccent = isDark ? "#38BDF8" : "#1E3A5F";
    const byKey = new globalThis.Map<
      string,
      {
        name: string;
        lat: number;
        lng: number;
        lineCount: number;
        isHighlighted: boolean;
        highlightColor: string;
      }
    >();

    for (const l of lines) {
      const lineIsHighlighted = Boolean(highlightedLineId && l.id === highlightedLineId);
      const rawRgb = hexToRgb(l.color);
      const adjRgb = isDark ? ensureDarkVisibleRgb(rawRgb) : rawRgb;
      const adjHex = `rgb(${adjRgb[0]}, ${adjRgb[1]}, ${adjRgb[2]})`;

      for (const s of l.stations ?? []) {
        const key = `${s.name}:${s.lat.toFixed(3)}:${s.lng.toFixed(3)}`;
        const existing = byKey.get(key);
        if (existing) {
          existing.lineCount += 1;
          if (lineIsHighlighted) {
            existing.isHighlighted = true;
            existing.highlightColor = adjHex;
          }
        } else {
          byKey.set(key, {
            name: s.name,
            lat: s.lat,
            lng: s.lng,
            lineCount: 1,
            isHighlighted: lineIsHighlighted,
            highlightColor: lineIsHighlighted ? adjHex : defaultAccent,
          });
        }
      }
    }

    const features = Array.from(byKey.values()).map((st) => ({
      type: "Feature" as const,
      geometry: {
        type: "Point" as const,
        coordinates: [st.lng, st.lat] as [number, number],
      },
      properties: {
        name: st.name,
        lineCount: st.lineCount,
        isHub: st.lineCount >= 2,
        isHighlighted: st.isHighlighted,
        highlightColor: st.highlightColor,
        sortKey: st.isHighlighted ? 0 : st.lineCount >= 3 ? 1 : st.lineCount === 2 ? 2 : 3,
      },
    }));

    return { type: "FeatureCollection" as const, features };
  }, [lines, showStations, highlightedLineId, isDark]);

  // Check if MapLibre layer `isochrones-halo` is mounted before referencing `beforeId`
  const beforeIsoId = React.useMemo(() => {
    void styleVersion;
    const m = mapRef.current?.getMap();
    if (!m) return undefined;
    try {
      return m.getLayer("isochrones-halo") ? "isochrones-halo" : undefined;
    } catch {
      return undefined;
    }
  }, [styleVersion]);

  const handleMapClick = React.useCallback(
    (e: MapLayerMouseEvent) => {
      if (!busDrawingMode) return;
      const { lat, lng } = e.lngLat;
      const snapped = findNearestStation(lat, lng, allStations, 700);
      if (snapped) {
        onMapClickForBus({
          lat: snapped.station.lat,
          lng: snapped.station.lng,
          label: snapped.station.name,
          snappedStation: snapped.station.name,
        });
      } else {
        onMapClickForBus({ lat, lng, snappedStation: null });
      }
    },
    [busDrawingMode, allStations, onMapClickForBus]
  );

  const hoveredH3 = hoverInfo?.cell.h3_index ?? null;

  const layers = React.useMemo(() => {
    const result = [];
    const alphaScale = mode === "buyer" && isochroneFocus ? 0.24 : 1;
    // @deck.gl/mapbox accepts `beforeId` on interleaved layers; type safely without polluting layer generics
    const beforeOpt = beforeIsoId ? ({ beforeId: beforeIsoId } as { beforeId?: string }) : {};

    // 1. Multi-resolution H3 Hexagon Layer with ultra-fine subtle borders
    result.push(
      new H3HexagonLayer<ComputedCell>({
        id: "h3-cells-layer",
        ...beforeOpt,
        data: lodCells,
        pickable: !busDrawingMode,
        autoHighlight: false,
        wireframe: false,
        filled: true,
        stroked: true,
        extruded: extruded3D,
        elevationScale: 1,
        coverage: 0.96,
        lineWidthMinPixels: 0.5,
        getHexagon: (d) => d.h3_index,
        getFillColor: (d) => {
          if (timelineActive && timelineViewMode === "price_delta_pct") {
            return getTimelinePriceDeltaColor(d.timeline_price_delta_pct ?? 0, isDark);
          }
          if (timelineActive && timelineViewMode === "teff_delta_min") {
            return getTimelineTeffDeltaColor(d.timeline_teff_delta_min ?? 0, isDark);
          }
          if (mode === "planner") {
            return getPlannerMetricColor(d, plannerMetric, isDark);
          }
          const matched = d.is_matched !== false;
          if (useConstraintScale) {
            if (buyerSortMode === "fastest") {
              return getBudgetFastestColor(
                d.t_eff_adj,
                matchedDomain.minT,
                matchedDomain.maxT,
                matched,
                isDark,
                alphaScale
              );
            }
            if (buyerSortMode === "undervalued") {
              return getUndervaluedColor(d.undervalued_score_adj, isDark, alphaScale, matched);
            }
            return getTimeCheapestColor(
              d.land_price,
              matchedDomain.minP,
              matchedDomain.maxP,
              matched,
              isDark,
              alphaScale
            );
          }
          if (metric === "t_eff") return getTeffColor(d.t_eff_adj, isDark, alphaScale, matched);
          if (metric === "land_price") return getLandPriceColor(d.land_price, isDark, alphaScale, matched);
          if (metric === "pop_density") return getPopDensityColor(d.pop_d ?? 0, isDark, alphaScale, matched);
          if (metric === "pop_change_2040") return getPopChangeColor(d.pop_chg40 ?? 0, isDark, alphaScale, matched);
          if (metric === "elderly_pct") return getElderlyPctColor(d.old_pct ?? 0, isDark, alphaScale, matched);
          if (metric === "elevation") return getElevationColor(d.elev, isDark, alphaScale, matched);
          if (metric === "flood_risk") return getFloodRiskColor(d.flood, isDark, alphaScale, matched);
          return getUndervaluedColor(d.undervalued_score_adj, isDark, alphaScale, matched);
        },
        getLineColor: (d) => {
          if (d.h3_index === selectedH3) {
            return isDark ? [241, 245, 249, 255] : [15, 23, 42, 255];
          }
          if (d.h3_index === hoveredH3) {
            return isDark ? [56, 189, 248, 240] : [30, 58, 95, 235];
          }
          return isDark ? [255, 255, 255, 24] : [100, 116, 139, 32];
        },
        getLineWidth: (d) => {
          if (d.h3_index === selectedH3) return 3;
          if (d.h3_index === hoveredH3) return 2.2;
          return 0.5;
        },
        getElevation: (d) => {
          if (!extruded3D) return 0;
          const boost = d.h3_index === selectedH3 ? 900 : 0;
          if (timelineActive && timelineViewMode === "price_delta_pct") {
            return Math.max(80, Math.abs(d.timeline_price_delta_pct ?? 0) * 100) + boost;
          }
          if (timelineActive && timelineViewMode === "teff_delta_min") {
            return Math.max(80, Math.abs(d.timeline_teff_delta_min ?? 0) * 240) + boost;
          }
          if (mode === "planner") {
            return d.is_affected
              ? Math.min(4200, Math.abs(d.price_lift_pct) * 150 + 200) + boost
              : 40;
          }
          if (d.is_matched === false) return 20;
          if (metric === "land_price") {
            return Math.min(4800, Math.pow(d.land_price / 10_000, 0.72) * 30) + boost;
          }
          if (metric === "t_eff") {
            return Math.max(120, (95 - Math.min(d.t_eff_adj, 90)) * 40) + boost;
          }
          return Math.max(80, (d.undervalued_score_adj + 50) * 30) + boost;
        },
        onHover: (info: PickingInfo<ComputedCell>) => {
          if (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches) {
            return;
          }
          if (!busDrawingMode && info.object) {
            setHoverInfo({ x: info.x, y: info.y, cell: info.object });
          } else {
            setHoverInfo(null);
          }
        },
        onClick: (info: PickingInfo<ComputedCell>) => {
          if (!busDrawingMode && info.object) {
            onSelectCell(info.object);
          }
        },
        updateTriggers: {
          getFillColor: [
            mode,
            metric,
            buyerSortMode,
            useConstraintScale,
            matchedDomain,
            lodCells,
            timelineActive,
            timelineViewMode,
            isDark,
            isochroneFocus,
          ],
          getElevation: [
            mode,
            metric,
            plannerMetric,
            extruded3D,
            selectedH3,
            lodCells,
            timelineActive,
            timelineViewMode,
          ],
          getLineColor: [selectedH3, hoveredH3, isDark],
          getLineWidth: [selectedH3, hoveredH3],
        },
      })
    );

    // 2. Railway Corridor Polylines (all 124 lines; casing halo + thicker lines, highlighted on top)
    if (showRailLines || mode === "planner" || Boolean(buyerLineId)) {
      const sortedLines = highlightedLineId
        ? [...lines].sort((a, b) =>
            a.id === highlightedLineId ? 1 : b.id === highlightedLineId ? -1 : 0
          )
        : lines;
      result.push(
        new PathLayer<TransitLine>({
          id: "rail-lines-casing",
          ...beforeOpt,
          data: sortedLines,
          pickable: false,
          widthUnits: "pixels",
          capRounded: true,
          jointRounded: true,
          getPath: (d) => d.coordinates,
          getColor: (d) => {
            if (highlightedLineId) {
              if (d.id === highlightedLineId) {
                return isDark ? [11, 17, 32, 235] : [255, 255, 255, 235];
              }
              return isDark ? [11, 17, 32, 90] : [255, 255, 255, 110];
            }
            if (d.is_featured !== false) {
              return isDark ? [11, 17, 32, 215] : [255, 255, 255, 215];
            }
            return isDark ? [11, 17, 32, 150] : [255, 255, 255, 160];
          },
          getWidth: (d) => {
            if (highlightedLineId) {
              if (d.id === highlightedLineId) return 7.5;
              return d.is_featured !== false ? 3.0 : 2.2;
            }
            return d.is_featured !== false ? 4.6 : 3.4;
          },
          updateTriggers: {
            getColor: [mode, selectedLineId, buyerLineId, isDark],
            getWidth: [mode, selectedLineId, buyerLineId],
          },
        }),
        new PathLayer<TransitLine>({
          id: "rail-lines-layer",
          ...beforeOpt,
          data: sortedLines,
          pickable: false,
          widthUnits: "pixels",
          capRounded: true,
          jointRounded: true,
          getPath: (d) => d.coordinates,
          getColor: (d) => {
            const rawRgb = hexToRgb(d.color);
            const rgb = isDark ? ensureDarkVisibleRgb(rawRgb) : rawRgb;
            if (highlightedLineId) {
              return d.id === highlightedLineId
                ? [rgb[0], rgb[1], rgb[2], 255]
                : [rawRgb[0], rawRgb[1], rawRgb[2], isDark ? 85 : 70];
            }
            if (d.is_featured !== false) {
              return [rgb[0], rgb[1], rgb[2], isDark ? 240 : 225];
            }
            return [rawRgb[0], rawRgb[1], rawRgb[2], isDark ? 180 : 165];
          },
          getWidth: (d) => {
            if (highlightedLineId) {
              if (d.id === highlightedLineId) return 5.0;
              return d.is_featured !== false ? 1.8 : 1.2;
            }
            return d.is_featured !== false ? 2.6 : 1.8;
          },
          updateTriggers: {
            getColor: [mode, selectedLineId, buyerLineId, isDark],
            getWidth: [mode, selectedLineId, buyerLineId],
          },
        })
      );
    }

    // 3. Station snap targets while drawing a new bus route
    if (busDrawingMode && allStations.length > 0) {
      result.push(
        new ScatterplotLayer<LineStation>({
          id: "station-snap-targets",
          ...beforeOpt,
          data: allStations,
          pickable: false,
          radiusUnits: "pixels",
          getPosition: (d) => [d.lng, d.lat],
          getRadius: 4.5,
          getFillColor: isDark ? [17, 24, 39, 235] : [255, 255, 255, 235],
          getLineColor: isDark ? [56, 189, 248, 225] : [30, 58, 95, 220],
          stroked: true,
          lineWidthMinPixels: 1.5,
        })
      );
    }

    // 4. Confirmed + Draft Bus Routes
    const activeBusRoutes = busRoutes.filter((r) => r.enabled && r.stops.length >= 2);
    const allBusStops: Array<{ lat: number; lng: number; color: string; isHub: boolean; isDraft: boolean }> = [];
    for (const r of activeBusRoutes) {
      for (let i = 0; i < r.stops.length; i += 1) {
        allBusStops.push({
          lat: r.stops[i].lat,
          lng: r.stops[i].lng,
          color: r.color,
          isHub: Boolean(r.stops[i].snappedStation) || i === r.stops.length - 1,
          isDraft: false,
        });
      }
    }
    for (const s of draftBusStops) {
      allBusStops.push({
        lat: s.lat,
        lng: s.lng,
        color: isDark ? "#fbbf24" : "#b45309",
        isHub: Boolean(s.snappedStation),
        isDraft: true,
      });
    }

    if (allBusStops.length > 0) {
      result.push(
        new ScatterplotLayer({
          id: "bus-catchment-layer",
          ...beforeOpt,
          data: allBusStops,
          pickable: false,
          radiusUnits: "meters",
          getPosition: (d) => [d.lng, d.lat],
          getRadius: 800,
          getFillColor: (d) => {
            const rgb = hexToRgb(d.color);
            return [rgb[0], rgb[1], rgb[2], d.isDraft ? 34 : 28];
          },
          getLineColor: (d) => {
            const rgb = hexToRgb(d.color);
            return [rgb[0], rgb[1], rgb[2], 145];
          },
          stroked: true,
          lineWidthMinPixels: 1,
        })
      );
    }

    const pathItems: Array<{ path: [number, number][]; color: string; isDraft: boolean }> =
      activeBusRoutes.map((r) => ({
        path: r.stops.map((s) => [s.lng, s.lat] as [number, number]),
        color: r.color,
        isDraft: false,
      }));
    if (draftBusStops.length >= 2) {
      pathItems.push({
        path: draftBusStops.map((s) => [s.lng, s.lat] as [number, number]),
        color: isDark ? "#fbbf24" : "#b45309",
        isDraft: true,
      });
    }

    if (pathItems.length > 0) {
      result.push(
        new PathLayer({
          id: "bus-routes-layer",
          ...beforeOpt,
          data: pathItems,
          pickable: false,
          widthUnits: "pixels",
          getPath: (d) => d.path,
          getColor: (d) => {
            const rgb = hexToRgb(d.color);
            return [rgb[0], rgb[1], rgb[2], 245];
          },
          getWidth: (d) => (d.isDraft ? 3.5 : 4),
          capRounded: true,
          jointRounded: true,
        })
      );
    }

    if (allBusStops.length > 0) {
      result.push(
        new ScatterplotLayer({
          id: "bus-stops-pins",
          ...beforeOpt,
          data: allBusStops,
          pickable: false,
          radiusUnits: "pixels",
          getPosition: (d) => [d.lng, d.lat],
          getRadius: (d) => (d.isHub ? 7 : 5),
          getFillColor: (d) => {
            const rgb = hexToRgb(d.color);
            return [rgb[0], rgb[1], rgb[2], 255];
          },
          getLineColor: (d) =>
            d.isHub
              ? isDark
                ? [56, 189, 248, 255]
                : [30, 58, 95, 255]
              : [255, 255, 255, 255],
          stroked: true,
          lineWidthMinPixels: 2,
        })
      );
    }

    return result;
  }, [
    allStations,
    beforeIsoId,
    busDrawingMode,
    busRoutes,
    buyerLineId,
    buyerSortMode,
    draftBusStops,
    extruded3D,
    highlightedLineId,
    hoveredH3,
    isDark,
    isochroneFocus,
    lines,
    lodCells,
    matchedDomain,
    metric,
    mode,
    onSelectCell,
    plannerMetric,
    selectedH3,
    selectedLineId,
    showRailLines,
    timelineActive,
    timelineViewMode,
    useConstraintScale,
  ]);

  const containerWidth = containerRef.current?.clientWidth ?? 900;

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      <Map
        ref={mapRef}
        initialViewState={{
          latitude: 35.675,
          longitude: 139.76,
          zoom: 10.2,
          pitch: 0,
          bearing: 0,
        }}
        mapStyle={isDark ? DARK_STYLE : LIGHT_STYLE}
        attributionControl={{ compact: true }}
        cursor={busDrawingMode ? "crosshair" : "grab"}
        onClick={handleMapClick}
        onLoad={handleMapLoad}
        onMove={handleMove}
        onMoveEnd={handleMoveEnd}
        onStyleData={() => {
          const m = mapRef.current?.getMap();
          if (m && m.getLayer("isochrones-halo")) {
            setStyleVersion((v) => v + 1);
          }
        }}
        style={{ width: "100%", height: "100%" }}
      >
        {/* Native MapLibre Smooth Isochrone Layers (kept mounted so Deck.gl beforeId stays stable) */}
        <Source id="isochrones-src" type="geojson" data={mapIsochronesData}>
          <Layer
            id="isochrones-halo"
            type="line"
            layout={{ "line-join": "round", "line-cap": "round" }}
            paint={{
              "line-color": isDark ? "#0B1120" : "#FFFFFF",
              "line-width": 5,
              "line-opacity": 0.92,
            }}
          />
          <Layer
            id="isochrones-line"
            type="line"
            filter={["!=", ["get", "minutes"], 60]}
            layout={{ "line-join": "round", "line-cap": "round" }}
            paint={{
              "line-color": isoLineColorExpr as never,
              "line-width": 2.4,
              "line-opacity": 0.96,
            }}
          />
          <Layer
            id="isochrones-line-60"
            type="line"
            filter={["==", ["get", "minutes"], 60]}
            layout={{ "line-join": "round", "line-cap": "round" }}
            paint={{
              "line-color": isoLineColorExpr as never,
              "line-width": 2.1,
              "line-dasharray": [4, 2.2],
              "line-opacity": 0.95,
            }}
          />
          <Layer
            id="isochrones-label"
            type="symbol"
            layout={{
              "symbol-placement": "line",
              "symbol-spacing": 240,
              "text-field": ["concat", ["to-string", ["get", "minutes"]], "分"],
              "text-font": CJK_FONT_STACK,
              "text-size": 11.5,
              "text-keep-upright": true,
              "text-max-angle": 45,
            }}
            paint={{
              "text-color": isoLineColorExpr as never,
              "text-halo-color": isDark ? "#0B1120" : "#FFFFFF",
              "text-halo-width": 2.4,
              "text-halo-blur": 0.4,
            }}
          />
        </Source>

        {/* Official GSI Hazard Map Raster Overlays (mounted only when toggled ON) */}
        {hazardOverlay.flood && (
          <Source
            id="gsi-flood-src"
            type="raster"
            tiles={["https://disaportaldata.gsi.go.jp/raster/01_flood_l2_shinsuishin_data/{z}/{x}/{y}.png"]}
            tileSize={256}
            attribution="国土地理院 ハザードマップポータルサイト"
          >
            <Layer
              id="gsi-flood-layer"
              type="raster"
              beforeId={beforeIsoId}
              paint={{ "raster-opacity": hazardOverlay.opacity }}
            />
          </Source>
        )}
        {hazardOverlay.hightide && (
          <Source
            id="gsi-hightide-src"
            type="raster"
            tiles={["https://disaportaldata.gsi.go.jp/raster/03_hightide_l2_shinsuishin_data/{z}/{x}/{y}.png"]}
            tileSize={256}
            attribution="国土地理院 ハザードマップポータルサイト"
          >
            <Layer
              id="gsi-hightide-layer"
              type="raster"
              beforeId={beforeIsoId}
              paint={{ "raster-opacity": hazardOverlay.opacity }}
            />
          </Source>
        )}
        {hazardOverlay.landslide && (
          <Source
            id="gsi-landslide-src"
            type="raster"
            tiles={["https://disaportaldata.gsi.go.jp/raster/05_kyukeishakeikaikuiki/{z}/{x}/{y}.png"]}
            tileSize={256}
            attribution="国土地理院 ハザードマップポータルサイト"
          >
            <Layer
              id="gsi-landslide-layer"
              type="raster"
              beforeId={beforeIsoId}
              paint={{ "raster-opacity": hazardOverlay.opacity }}
            />
          </Source>
        )}

        {/* Native MapLibre Station Dots & Labels Layer */}
        <Source id="stations-src" type="geojson" data={stationsGeoJson}>
          <Layer
            id="stations-dot-local"
            type="circle"
            minzoom={11.2}
            filter={[
              "all",
              ["!=", ["get", "isHub"], true],
              ["!=", ["get", "isHighlighted"], true],
            ]}
            paint={{
              "circle-radius": [
                "interpolate",
                ["linear"],
                ["zoom"],
                11.2,
                2.4,
                14,
                4.2,
              ],
              "circle-color": isDark ? "#0F172A" : "#FFFFFF",
              "circle-stroke-color": isDark ? "#94A3B8" : "#334155",
              "circle-stroke-width": 1.4,
              "circle-opacity": highlightedLineId ? 0.55 : 0.92,
            }}
          />
          <Layer
            id="stations-dot-major"
            type="circle"
            minzoom={9.2}
            filter={[
              "any",
              ["==", ["get", "isHub"], true],
              ["==", ["get", "isHighlighted"], true],
            ]}
            paint={{
              "circle-radius": [
                "interpolate",
                ["linear"],
                ["zoom"],
                9.5,
                3.0,
                12,
                4.4,
                14,
                5.6,
              ],
              "circle-color": isDark ? "#0F172A" : "#FFFFFF",
              "circle-stroke-color": [
                "case",
                ["==", ["get", "isHighlighted"], true],
                ["get", "highlightColor"],
                isDark ? "#38BDF8" : "#1E3A5F",
              ],
              "circle-stroke-width": [
                "case",
                ["==", ["get", "isHighlighted"], true],
                2.2,
                1.8,
              ],
              "circle-opacity": 0.98,
            }}
          />
          <Layer
            id="stations-label"
            type="symbol"
            minzoom={10.2}
            layout={{
              "text-field": ["get", "name"],
              "text-font": CJK_FONT_STACK,
              "symbol-sort-key": ["get", "sortKey"],
              "text-size": [
                "interpolate",
                ["linear"],
                ["zoom"],
                10.5,
                9.8,
                13,
                11.4,
              ],
              "text-offset": [0, 0.85],
              "text-anchor": "top",
              "text-allow-overlap": false,
              "text-padding": 4,
            }}
            paint={{
              "text-color": [
                "case",
                ["==", ["get", "isHighlighted"], true],
                isDark ? "#F8FAFC" : "#0F172A",
                isDark ? "#E2E8F0" : "#1E293B",
              ],
              "text-halo-color": isDark ? "#0B1120" : "#FFFFFF",
              "text-halo-width": 2.2,
              "text-halo-blur": 0.3,
            }}
          />
        </Source>

        <DeckGLOverlay layers={layers} />
        <NavigationControl
          position="bottom-right"
          showCompass={true}
          style={{ marginBottom: 30, marginRight: 12 }}
        />

        {destinationsList.map((dest, idx) => (
          <Marker
            key={dest.id}
            latitude={dest.lat}
            longitude={dest.lng}
            anchor="center"
            style={{ zIndex: 10 + idx }}
          >
            <div
              className="pointer-events-none flex items-center gap-1 rounded-sm border border-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-white"
              style={{
                backgroundColor:
                  destinationsList.length === 1
                    ? "var(--accent)"
                    : DEST_MARKER_COLORS[idx % DEST_MARKER_COLORS.length],
                color: destinationsList.length === 1 ? "var(--accent-fg)" : "#FFFFFF",
              }}
            >
              {destinationsList.length > 1 ? (
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-black/25 text-[9px] font-bold">
                  {idx + 1}
                </span>
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-fg)]" />
              )}
              {dest.name}
            </div>
          </Marker>
        ))}
      </Map>

      {/* Top-Right Compact Layer Toggle Toolbar with Metric Selector & Hazard Popover */}
      <div ref={toolbarRef} className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 flex max-w-[calc(100%-16px)] flex-nowrap items-center gap-0.5 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0.5 sm:p-1">
        {/* Metric selector dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setMetricMenuOpen((v) => !v);
              setHazardMenuOpen(false);
            }}
            className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
              metricMenuOpen
                ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--accent)]"
            }`}
            title="地図の色分け指標を選択"
          >
            <Layers className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="max-w-[96px] truncate">
              {mode === "planner"
                ? PLANNER_METRIC_OPTIONS.find((o) => o.id === plannerMetric)?.label ?? "指標"
                : useConstraintScale
                ? buyerSortMode === "fastest"
                  ? "条件内時間"
                  : buyerSortMode === "undervalued"
                  ? "条件内割安"
                  : "条件内地価"
                : BUYER_METRIC_OPTIONS.find((o) => o.id === metric)?.label ?? "指標"}
            </span>
            <ChevronDown className="h-3 w-3 opacity-80" strokeWidth={1.75} />
          </button>

          {metricMenuOpen && (
            <div className="fixed left-2.5 right-2.5 top-[132px] sm:absolute sm:left-auto sm:right-0 sm:top-[36px] z-40 sm:w-[244px] rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 space-y-2">
              {mode === "buyer" ? (
                <>
                  {(["価値・交通", "人口・地形・防災"] as const).map((grp) => (
                    <div key={grp} className="space-y-0.5">
                      <div className="px-1.5 text-[9px] font-semibold uppercase tracking-wide text-[var(--text-faint)]">
                        {grp}
                      </div>
                      {BUYER_METRIC_OPTIONS.filter((o) => o.group === grp).map((opt) => {
                        const active = !useConstraintScale && metric === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              onMetricChange(opt.id);
                              setMetricMenuOpen(false);
                            }}
                            className={`flex w-full items-start justify-between gap-2 rounded-sm px-2 py-1.5 text-left transition-colors ${
                              active
                                ? "bg-[var(--bg-selected)] text-[var(--accent)]"
                                : "hover:bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                            }`}
                          >
                            <div>
                              <div className="text-[11px] font-semibold">{opt.label}</div>
                              <div className="text-[9px] text-[var(--text-muted)]">{opt.desc}</div>
                            </div>
                            {active && <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </>
              ) : (
                <>
                  {(["経済効果・試算", "基礎データ"] as const).map((grp) => (
                    <div key={grp} className="space-y-0.5">
                      <div className="px-1.5 text-[9px] font-semibold uppercase tracking-wide text-[var(--text-faint)]">
                        {grp}
                      </div>
                      {PLANNER_METRIC_OPTIONS.filter((o) => o.group === grp).map((opt) => {
                        const active = plannerMetric === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              onPlannerMetricChange(opt.id);
                              setMetricMenuOpen(false);
                            }}
                            className={`flex w-full items-start justify-between gap-2 rounded-sm px-2 py-1.5 text-left transition-colors ${
                              active
                                ? "bg-[var(--bg-selected)] text-[var(--accent)]"
                                : "hover:bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                            }`}
                          >
                            <div>
                              <div className="text-[11px] font-semibold">{opt.label}</div>
                              <div className="text-[9px] text-[var(--text-muted)]">{opt.desc}</div>
                            </div>
                            {active && <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        {/* Official GSI Hazard Overlay popover */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setHazardMenuOpen((v) => !v);
              setMetricMenuOpen(false);
            }}
            title="国土地理院 重ねるハザードマップ"
            className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
              hazardOverlay.flood || hazardOverlay.hightide || hazardOverlay.landslide
                ? "border border-[var(--warn-border)] bg-[var(--warn-bg)] text-[var(--warn-text)]"
                : hazardMenuOpen
                ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} />
            {t("防災", "Hazard")}
          </button>

          {hazardMenuOpen && (
            <div className="fixed left-2.5 right-2.5 top-[132px] sm:absolute sm:left-auto sm:right-0 sm:top-[36px] z-40 sm:w-[228px] rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2.5 space-y-2">
              <div className="text-[10px] font-semibold text-[var(--text-secondary)]">
                {t("重ねるハザードマップ（国土地理院）", "GSI Hazard Map Overlay")}
              </div>
              <div className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                <label className="flex cursor-pointer items-center justify-between rounded-sm px-1.5 py-1 hover:bg-[var(--bg-subtle)]">
                  <span>{t("洪水浸水想定（L2最大規模）", "Flood Depth (L2 max)")}</span>
                  <input
                    type="checkbox"
                    checked={hazardOverlay.flood}
                    onChange={(e) => onHazardOverlayChange({ flood: e.target.checked })}
                    className="accent-[var(--accent)]"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-sm px-1.5 py-1 hover:bg-[var(--bg-subtle)]">
                  <span>{t("高潮浸水想定（L2最大規模）", "Storm Surge (L2 max)")}</span>
                  <input
                    type="checkbox"
                    checked={hazardOverlay.hightide}
                    onChange={(e) => onHazardOverlayChange({ hightide: e.target.checked })}
                    className="accent-[var(--accent)]"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-sm px-1.5 py-1 hover:bg-[var(--bg-subtle)]">
                  <span>{t("急傾斜地崩壊警戒区域", "Steep Slope Landslide")}</span>
                  <input
                    type="checkbox"
                    checked={hazardOverlay.landslide}
                    onChange={(e) => onHazardOverlayChange({ landslide: e.target.checked })}
                    className="accent-[var(--accent)]"
                  />
                </label>
              </div>
              <div className="border-t border-[var(--border-hairline)] pt-2 space-y-1">
                <div className="flex justify-between text-[10px] tabular-nums text-[var(--text-muted)]">
                  <span>{t("重ね合わせ濃度", "Overlay Opacity")}</span>
                  <span>{Math.round(hazardOverlay.opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={0.95}
                  step={0.05}
                  value={hazardOverlay.opacity}
                  onChange={(e) => onHazardOverlayChange({ opacity: Number(e.target.value) })}
                  className="app-slider w-full"
                />
              </div>
            </div>
          )}
        </div>

        <span className="mx-0.5 h-4 w-px shrink-0 bg-[var(--border-hairline)]" />
        <button
          type="button"
          onClick={onToggleIsochrones}
          title="等時線（15/30/45/60分）"
          className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
            showIsochrones
              ? "border border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--accent)]"
              : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <Compass className="h-3.5 w-3.5" strokeWidth={1.75} />
          {t("等時線", "Iso")}
        </button>
        {mode === "buyer" && (
          <button
            type="button"
            onClick={onToggleIsochroneFocus}
            title={t("H3メッシュを薄くして等時線を強調", "Focus isochrones")}
            className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
              isochroneFocus
                ? "border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden lg:inline">{t("強調", "Focus")}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onToggleRailLines}
          title={t("鉄道路線", "Rail Lines")}
          className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
            showRailLines
              ? "border border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--accent)]"
              : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <Route className="h-3.5 w-3.5" strokeWidth={1.75} />
          {t("路線", "Lines")}
        </button>
        <button
          type="button"
          onClick={onToggleStations}
          title={t("駅の位置・駅名を表示", "Show Stations & Labels")}
          className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
            showStations
              ? "border border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--accent)]"
              : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <TrainFront className="h-3.5 w-3.5" strokeWidth={1.75} />
          {t("駅", "Stn")}
        </button>
        <button
          type="button"
          onClick={onToggle3D}
          title="3D立体表示"
          className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
            extruded3D
              ? "border border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--accent)]"
              : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <Box className="h-3.5 w-3.5" strokeWidth={1.75} />
          3D
        </button>
      </div>

      {/* Bus Drawing Status Chip */}
      {busDrawingMode && (
        <div className="absolute top-3 left-3 z-20 rounded border border-[var(--warn-border)] bg-[var(--warn-bg)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--warn-text)]">
          バス停配置モード: 地図クリックで停留所追加（駅付近700mで自動スナップ）
        </div>
      )}

      {/* Enhanced Hover Tooltip with Transit+Wait vs Walk Mini Bar */}
      {hoverInfo && !busDrawingMode && (() => {
        const c = hoverInfo.cell;
        const transitMin = Math.max(0, c.t_eff_adj - c.t_walk);
        const walkMin = Math.max(0, c.t_walk);
        const tot = Math.max(0.1, transitMin + walkMin);
        return (
          <div
            className="pointer-events-none absolute z-30 w-[216px] rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-2 text-[11px] text-[var(--text-primary)]"
            style={{
              left: Math.min(hoverInfo.x + 14, containerWidth - 230),
              top: Math.max(hoverInfo.y - 10, 52),
            }}
          >
            <div className="mb-1 flex items-start justify-between gap-2 border-b border-[var(--border-hairline)] pb-1">
              <div className="min-w-0">
                <div className="truncate font-semibold">
                  {c.address || resolvedAddresses?.[c.h3_index] || `${c.nearest_station}駅 周辺`}
                </div>
                {(c.address || resolvedAddresses?.[c.h3_index]) && (
                  <div className="truncate text-[9px] text-[var(--text-muted)]">
                    最寄：{c.nearest_station}駅
                  </div>
                )}
              </div>
              <span className="shrink-0 rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1 text-[9px] tabular-nums text-[var(--text-muted)]">
                Res {c.lod_res ?? lodRes}
              </span>
            </div>
            <div className="space-y-1 tabular-nums text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">{t("到達時間", "Travel Time")}</span>
                <span className="font-medium">
                  {mode === "planner" && c.is_affected
                    ? `${c.t_eff_adj.toFixed(1)}→${c.t_eff_sim.toFixed(1)}`
                    : c.t_eff_adj.toFixed(1)}
                  <span className="ml-0.5 text-[10px] text-[var(--text-faint)]">{isEn ? "m" : "分"}</span>
                </span>
              </div>
              <div>
                <div className="flex h-1.5 w-full overflow-hidden rounded-[1px] bg-[var(--bg-muted)]">
                  <div
                    className="h-full bg-[var(--accent)]"
                    style={{ width: `${(transitMin / tot) * 100}%` }}
                  />
                  <div
                    className="h-full bg-amber-500"
                    style={{ width: `${(walkMin / tot) * 100}%` }}
                  />
                </div>
                <div className="mt-0.5 flex items-center justify-between text-[9px] text-[var(--text-muted)]">
                  <span className="flex items-center gap-0.5">
                    <TrainFront className="h-2.5 w-2.5 text-[var(--accent)]" strokeWidth={1.75} />
                    電車+待 {transitMin.toFixed(1)}分
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">
                    徒歩 {walkMin.toFixed(1)}分
                  </span>
                </div>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">{t("公示地価", "Land Price")}</span>
                <span className="font-medium">
                  {formatManYenPerSqm(c.land_price)}
                  <span className="ml-0.5 text-[10px] text-[var(--text-faint)]">{t("万円/㎡", "×10k¥/㎡")}</span>
                </span>
              </div>
              {c.dest_times && c.dest_times.length > 1 && (
                <div className="border-t border-[var(--border-hairline)] pt-1 text-[10px] text-[var(--text-secondary)]">
                  {c.dest_times.map((dt) => `${dt.destName} ${dt.t_eff.toFixed(1)}分`).join(" / ")}
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">
                  {timelineActive && timelineViewMode === "price_delta_pct"
                    ? `${timelineBaseYear}年比`
                    : timelineActive && timelineViewMode === "teff_delta_min"
                    ? "時間差"
                    : mode === "planner"
                    ? "試算変化"
                    : "穴場スコア"}
                </span>
                {timelineActive && timelineViewMode === "price_delta_pct" ? (
                  <span
                    className={`font-semibold ${
                      (c.timeline_price_delta_pct ?? 0) >= 0
                        ? "text-[var(--pos-text)]"
                        : "text-[var(--neg-text)]"
                    }`}
                  >
                    {(c.timeline_price_delta_pct ?? 0) >= 0 ? "+" : ""}
                    {(c.timeline_price_delta_pct ?? 0).toFixed(1)}%
                  </span>
                ) : timelineActive && timelineViewMode === "teff_delta_min" ? (
                  <span
                    className={`font-semibold ${
                      (c.timeline_teff_delta_min ?? 0) <= 0
                        ? "text-[var(--pos-text)]"
                        : "text-[var(--neg-text)]"
                    }`}
                  >
                    {(c.timeline_teff_delta_min ?? 0) > 0 ? "+" : ""}
                    {(c.timeline_teff_delta_min ?? 0).toFixed(1)}分
                  </span>
                ) : mode === "planner" ? (
                  <span
                    className={`font-semibold ${
                      !c.is_affected
                        ? "text-[var(--text-faint)]"
                        : c.price_lift_pct >= 0
                        ? "text-[var(--pos-text)]"
                        : "text-[var(--neg-text)]"
                    }`}
                  >
                    {c.is_affected
                      ? `${c.price_lift_pct >= 0 ? "+" : ""}${c.price_lift_pct.toFixed(1)}%`
                      : "対象外"}
                  </span>
                ) : (
                  <span
                    className={`font-semibold ${
                      c.undervalued_score_adj >= 0
                        ? "text-[var(--pos-text)]"
                        : "text-[var(--neg-text)]"
                    }`}
                  >
                    {c.undervalued_score_adj >= 0 ? "+" : ""}
                    {c.undervalued_score_adj.toFixed(1)}%
                  </span>
                )}
              </div>
              {mode === "buyer" &&
                (metric === "pop_density" ||
                  metric === "pop_change_2040" ||
                  metric === "elderly_pct" ||
                  metric === "elevation" ||
                  metric === "flood_risk") && (
                  <div className="flex justify-between gap-2 border-t border-[var(--border-hairline)] pt-1">
                    <span className="flex items-center gap-1 text-[var(--text-muted)]">
                      {metric === "elevation" ? (
                        <Mountain className="h-2.5 w-2.5" strokeWidth={1.75} />
                      ) : metric === "flood_risk" ? (
                        <ShieldAlert className="h-2.5 w-2.5" strokeWidth={1.75} />
                      ) : (
                        <Users className="h-2.5 w-2.5" strokeWidth={1.75} />
                      )}
                      {BUYER_METRIC_OPTIONS.find((o) => o.id === metric)?.label}
                    </span>
                    <span className="font-semibold text-[var(--accent)]">
                      {metric === "pop_density"
                        ? `${(c.pop_d ?? 0).toLocaleString("ja-JP")}人/km²`
                        : metric === "pop_change_2040"
                        ? `${(c.pop_chg40 ?? 0) >= 0 ? "+" : ""}${(c.pop_chg40 ?? 0).toFixed(1)}%`
                        : metric === "elderly_pct"
                        ? `${(c.old_pct ?? 0).toFixed(1)}%`
                        : metric === "elevation"
                        ? c.elev !== null && c.elev !== undefined
                          ? `${c.elev.toFixed(1)}m`
                          : "—"
                        : FLOOD_RANK_LABELS[Math.max(0, Math.min(5, Math.round(c.flood ?? 0)))]}
                    </span>
                  </div>
                )}
              {mode === "planner" && c.is_affected && plannerMetric === "time_benefit" && (
                <div className="flex justify-between gap-2 border-t border-[var(--border-hairline)] pt-1">
                  <span className="text-[var(--text-muted)]">年間便益</span>
                  <span className="font-semibold text-[var(--pos-text)]">
                    {(c.annual_time_benefit_man_jpy ?? 0).toLocaleString("ja-JP", { maximumFractionDigits: 0 })}万円/年
                  </span>
                </div>
              )}
              {mode === "planner" && c.is_affected && plannerMetric === "area_value_impact" && (
                <div className="flex justify-between gap-2 border-t border-[var(--border-hairline)] pt-1">
                  <span className="text-[var(--text-muted)]">価値増減</span>
                  <span className="font-semibold text-[var(--pos-text)]">
                    {(c.area_value_impact_oku_jpy ?? 0) >= 0 ? "+" : ""}
                    {(c.area_value_impact_oku_jpy ?? 0).toFixed(1)}億円
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
