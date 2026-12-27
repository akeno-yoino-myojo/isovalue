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
import { Box, Clock, Compass, Eye, Landmark, Route, TrainFront, TrendingDown } from "lucide-react";
import { findNearestStation } from "@/lib/calc";
import {
  ensureDarkVisibleRgb,
  formatManYenPerSqm,
  getBudgetFastestColor,
  getLandPriceColor,
  getSimulationLiftColor,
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
  IsochroneFeatureCollection,
  LineStation,
  RegressionParams,
  TimelineViewMode,
  TransitLine,
} from "@/lib/dataProvider/types";

const DEST_MARKER_COLORS = ["#0284C7", "#0D9488", "#D97706"];

const DARK_STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const LIGHT_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const EMPTY_FC: IsochroneFeatureCollection = { type: "FeatureCollection", features: [] };
const CJK_FONT_STACK = [
  "Montserrat SemiBold",
  "Open Sans Bold",
  "Noto Sans Regular",
  "Noto Sans CJK JP Regular",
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
  const mapRef = React.useRef<MapRef | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [hoverInfo, setHoverInfo] = React.useState<HoverState | null>(null);
  const [lodRes, setLodRes] = React.useState<H3LodRes>(7);
  const [viewBounds, setViewBounds] = React.useState<MapBounds | null>(null);
  const [styleVersion, setStyleVersion] = React.useState<number>(0);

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
            return getSimulationLiftColor(d.price_lift_pct, d.is_affected, isDark);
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

    // 2. Railway Corridor Polylines (all 124 lines; highlighted line rendered on top)
    const highlightedLineId = mode === "planner" ? selectedLineId : buyerLineId;
    if (showRailLines || mode === "planner" || Boolean(buyerLineId)) {
      const sortedLines = highlightedLineId
        ? [...lines].sort((a, b) =>
            a.id === highlightedLineId ? 1 : b.id === highlightedLineId ? -1 : 0
          )
        : lines;
      result.push(
        new PathLayer<TransitLine>({
          id: "rail-lines-layer",
          ...beforeOpt,
          data: sortedLines,
          pickable: false,
          widthUnits: "pixels",
          getPath: (d) => d.coordinates,
          getColor: (d) => {
            const rawRgb = hexToRgb(d.color);
            const rgb = isDark ? ensureDarkVisibleRgb(rawRgb) : rawRgb;
            if (highlightedLineId) {
              return d.id === highlightedLineId
                ? [rgb[0], rgb[1], rgb[2], 255]
                : [rawRgb[0], rawRgb[1], rawRgb[2], isDark ? 65 : 50];
            }
            if (d.is_featured !== false) {
              return [rgb[0], rgb[1], rgb[2], isDark ? 175 : 145];
            }
            return [rawRgb[0], rawRgb[1], rawRgb[2], isDark ? 95 : 80];
          },
          getWidth: (d) => {
            if (highlightedLineId) {
              if (d.id === highlightedLineId) return 4;
              return d.is_featured !== false ? 1.2 : 0.85;
            }
            return d.is_featured !== false ? 1.5 : 1.0;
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
    hoveredH3,
    isDark,
    isochroneFocus,
    lines,
    lodCells,
    matchedDomain,
    metric,
    mode,
    onSelectCell,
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

      {/* Top-Right Compact Single-Row Layer Toggle Toolbar */}
      <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 flex flex-nowrap items-center gap-0.5 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0.5 sm:p-1 overflow-x-auto max-w-[calc(100%-16px)]">
        {mode === "buyer" && (
          <>
            {[
              { id: "undervalued_score" as const, label: "穴場", icon: TrendingDown },
              { id: "t_eff" as const, label: "時間", icon: Clock },
              { id: "land_price" as const, label: "地価", icon: Landmark },
            ].map((item) => {
              const Icon = item.icon;
              const active = !useConstraintScale && metric === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onMetricChange(item.id)}
                  className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="hidden xl:inline">{item.label}</span>
                </button>
              );
            })}
            <span className="mx-0.5 h-4 w-px shrink-0 bg-[var(--border-hairline)]" />
          </>
        )}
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
          等時線
        </button>
        {mode === "buyer" && (
          <button
            type="button"
            onClick={onToggleIsochroneFocus}
            title="H3メッシュを薄くして等時線を強調"
            className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
              isochroneFocus
                ? "border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden lg:inline">強調</span>
          </button>
        )}
        <button
          type="button"
          onClick={onToggleRailLines}
          title="鉄道路線"
          className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
            showRailLines
              ? "border border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--accent)]"
              : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <Route className="h-3.5 w-3.5" strokeWidth={1.75} />
          路線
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
                <span className="text-[var(--text-muted)]">到達時間</span>
                <span className="font-medium">
                  {mode === "planner" && c.is_affected
                    ? `${c.t_eff_adj.toFixed(1)}→${c.t_eff_sim.toFixed(1)}`
                    : c.t_eff_adj.toFixed(1)}
                  <span className="ml-0.5 text-[10px] text-[var(--text-faint)]">分</span>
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
                <span className="text-[var(--text-muted)]">公示地価</span>
                <span className="font-medium">
                  {formatManYenPerSqm(c.land_price)}
                  <span className="ml-0.5 text-[10px] text-[var(--text-faint)]">万円/㎡</span>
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
            </div>
          </div>
        );
      })()}
    </div>
  );
}
