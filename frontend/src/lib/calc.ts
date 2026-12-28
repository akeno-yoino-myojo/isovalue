import { cellArea, getResolution, latLngToCell } from "h3-js";
import type {
  BusRouteConfig,
  ComputedCell,
  GridDataset,
  LineStation,
  RegressionParams,
  SimulationSummary,
  StationExpressOverrides,
  StationImpactSummary,
  StationInterventions,
  TimelineDataset,
  Timeslot,
  TransitLine,
} from "./dataProvider/types";

export const DEFAULT_TRANSFER_PENALTY_MIN = 5;
/** Assumed share of an H3 hexagon occupied by taxable/developable residential & commercial land. */
export const DEVELOPABLE_LAND_RATIO = 0.35;
/** Tokyo metro rail modal share among working-age commuters (simplified B/C). */
export const RAIL_MODAL_SHARE = 0.55;
/** Annual commuting workdays (round-trip × 2). */
export const WORKDAYS_PER_YEAR = 240;
/** Value of travel time saving (JPY/min, ≈ 2,400 JPY/hr, MLIT B/C reference). */
export const VALUE_OF_TIME_JPY_PER_MIN = 40;
/** Property tax assessment ratio (課税標準割合). */
export const TAX_ASSESSMENT_RATIO = 0.7;
/** Standard municipal property tax rate (固定資産税標準税率). */
export const PROPERTY_TAX_RATE = 0.014;
/** Bus walk catchment threshold (meters). */
export const BUS_CATCHMENT_M = 800;
export const WALK_SPEED_M_PER_MIN = 80;
export const WALK_DETOUR_FACTOR = 1.3;
export const H3_RES = 7;

/**
 * Great-circle distance in meters between two WGS84 coordinates.
 */
export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6_371_000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Find nearest railway station to a clicked map point (for bus route snapping).
 */
export function findNearestStation(
  lat: number,
  lng: number,
  stations: LineStation[],
  maxDistMeters = Infinity
): { station: LineStation; distanceMeters: number } | null {
  let best: LineStation | null = null;
  let bestDist = Infinity;
  for (const st of stations) {
    const d = haversineMeters(lat, lng, st.lat, st.lng);
    if (d < bestDist) {
      bestDist = d;
      best = st;
    }
  }
  if (!best || bestDist > maxDistMeters) return null;
  return { station: best, distanceMeters: bestDist };
}

/**
 * Exact closed-form OLS for ln(Price_i) = alpha + beta * T_eff_i.
 */
export function fitLogLinearRegression(
  samples: Array<{ t_eff: number; land_price: number }>
): RegressionParams {
  const valid = samples.filter((s) => s.land_price > 0 && Number.isFinite(s.t_eff));
  const n = valid.length;
  if (n < 2) {
    return { alpha: 14.0, beta: -0.025, r2: 0 };
  }

  let sumX = 0;
  let sumY = 0;
  for (const s of valid) {
    sumX += s.t_eff;
    sumY += Math.log(s.land_price);
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let ssXX = 0;
  let ssXY = 0;
  let ssTot = 0;
  for (const s of valid) {
    const dx = s.t_eff - meanX;
    const dy = Math.log(s.land_price) - meanY;
    ssXX += dx * dx;
    ssXY += dx * dy;
    ssTot += dy * dy;
  }

  const beta = ssXX > 0 ? ssXY / ssXX : 0;
  const alpha = meanY - beta * meanX;

  let ssRes = 0;
  for (const s of valid) {
    const pred = alpha + beta * s.t_eff;
    const err = Math.log(s.land_price) - pred;
    ssRes += err * err;
  }
  const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  return {
    alpha: Number(alpha.toFixed(4)),
    beta: Number(beta.toFixed(5)),
    r2: Number(r2.toFixed(4)),
  };
}

/**
 * Adjust T_transfer and T_eff for the user's transfer penalty setting.
 */
export function recalculateForTransferPenalty(
  dataset: GridDataset,
  penaltyEnabled: boolean,
  penaltyMinutes: number
): { cells: ComputedCell[]; regression: RegressionParams } {
  const effectivePenalty = penaltyEnabled ? penaltyMinutes : 0;
  const isDefault = penaltyEnabled && penaltyMinutes === DEFAULT_TRANSFER_PENALTY_MIN;
  const deltaPerTransfer = effectivePenalty - DEFAULT_TRANSFER_PENALTY_MIN;

  const tempCells = dataset.cells.map((cell) => {
    const t_transfer_adj = Math.max(
      0,
      Number((cell.t_transfer + deltaPerTransfer * cell.transfer_count).toFixed(1))
    );
    const t_eff_adj = Number((cell.t_walk + cell.t_wait + cell.t_ride + t_transfer_adj).toFixed(1));
    return { cell, t_transfer_adj, t_eff_adj };
  });

  const regression = isDefault
    ? dataset.meta.regression
    : fitLogLinearRegression(
        tempCells.map((item) => ({ t_eff: item.t_eff_adj, land_price: item.cell.land_price }))
      );

  const cells: ComputedCell[] = tempCells.map(({ cell, t_transfer_adj, t_eff_adj }) => {
    const theo = isDefault
      ? cell.theoretical_price
      : Math.round(Math.exp(regression.alpha + regression.beta * t_eff_adj) / 100) * 100;
    const score = isDefault
      ? cell.undervalued_score
      : Number((((theo - cell.land_price) / theo) * 100).toFixed(1));

    return {
      ...cell,
      t_transfer_adj,
      t_eff_adj,
      theoretical_price_adj: theo,
      undervalued_score_adj: score,
      is_affected: false,
      t_eff_sim: t_eff_adj,
      delta_t_eff: 0,
      delta_t_wait: 0,
      delta_t_ride: 0,
      price_lift_pct: 0,
      theoretical_price_sim: theo,
      estimated_land_value_delta_jpy: 0,
      improvement_source: "none",
      bus_route_name: null,
      t_eff_bus: null,
      express_saving_min: 0,
    };
  });

  return { cells, regression };
}

/**
 * Compute bus-via-hub effective travel time for a single H3 cell and bus route.
 *
 *   T_eff_bus = T_walk_bus + (30 / f_bus) + T_ride_bus + T_transfer_station + T_rail_from_hub
 *
 * Only cells within BUS_CATCHMENT_M (800m) of a stop (or whose H3 cell contains a stop) qualify.
 */
export function computeBusRouteEffectiveTime(
  cell: Pick<ComputedCell, "h3_index" | "lat" | "lng">,
  route: BusRouteConfig,
  stationRailTimes: Record<string, number>,
  penaltyDeltaPerTransfer = 0
): {
  t_eff_bus: number;
  t_walk_bus: number;
  t_wait_bus: number;
  t_ride_bus: number;
  t_transfer_bus: number;
  t_rail_from_hub: number;
  bestStopIndex: number;
} | null {
  if (!route.enabled || route.stops.length < 2) return null;
  const railTimeBase = stationRailTimes[route.hubStation];
  if (railTimeBase === undefined || !Number.isFinite(railTimeBase)) return null;

  const stops = route.stops;
  const n = stops.length;

  // Cumulative distance from each stop i to the terminal stop (n - 1)
  const distToTerminal = new Array<number>(n).fill(0);
  for (let i = n - 2; i >= 0; i--) {
    distToTerminal[i] =
      distToTerminal[i + 1] +
      haversineMeters(stops[i].lat, stops[i].lng, stops[i + 1].lat, stops[i + 1].lng);
  }

  const speedMetersPerMin = (Math.max(5, route.speedKmh) * 1000) / 60;
  const tWaitBus = 30 / Math.max(0.5, route.freqPerHour);
  const tTransferBus = Math.max(0, route.transferMin + penaltyDeltaPerTransfer);

  let bestResult: {
    t_eff_bus: number;
    t_walk_bus: number;
    t_wait_bus: number;
    t_ride_bus: number;
    t_transfer_bus: number;
    t_rail_from_hub: number;
    bestStopIndex: number;
  } | null = null;

  for (let i = 0; i < n; i++) {
    const stop = stops[i];
    const dMeters = haversineMeters(cell.lat, cell.lng, stop.lat, stop.lng);

    let sameHex = false;
    try {
      const cellRes = getResolution(cell.h3_index);
      sameHex = latLngToCell(stop.lat, stop.lng, cellRes) === cell.h3_index;
    } catch {
      sameHex = false;
    }
    if (dMeters > BUS_CATCHMENT_M && !sameHex) continue;

    // If stop is inside same H3 hex but centroid > 800m away, cap walk at realistic ~500m intra-zone access
    const effectiveWalkDist = dMeters > BUS_CATCHMENT_M && sameHex ? Math.min(dMeters, 500) : dMeters;
    const tWalkBus = (effectiveWalkDist / WALK_SPEED_M_PER_MIN) * WALK_DETOUR_FACTOR;
    const tRideBus = distToTerminal[i] / speedMetersPerMin;
    const tEffBus = tWalkBus + tWaitBus + tRideBus + tTransferBus + railTimeBase;

    if (!bestResult || tEffBus < bestResult.t_eff_bus) {
      bestResult = {
        t_eff_bus: Number(tEffBus.toFixed(1)),
        t_walk_bus: Number(tWalkBus.toFixed(1)),
        t_wait_bus: Number(tWaitBus.toFixed(1)),
        t_ride_bus: Number(tRideBus.toFixed(1)),
        t_transfer_bus: Number(tTransferBus.toFixed(1)),
        t_rail_from_hub: Number(railTimeBase.toFixed(1)),
        bestStopIndex: i,
      };
    }
  }

  return bestResult;
}

export interface PlannerSimulationInput {
  cells: ComputedCell[];
  regression: RegressionParams;
  line: TransitLine;
  timeslot: Timeslot;
  newFreq: number;
  deltaRideMin: number;
  targetSpeedKmh?: number;
  stationExpressOverrides?: StationExpressOverrides;
  stationInterventions?: StationInterventions;
  busRoutes?: BusRouteConfig[];
  stationRailTimes?: Record<string, number>;
  penaltyDeltaPerTransfer?: number;
}

/**
 * Unified Planner Mode simulation combining:
 *   1. Selected rail line frequency revision (deltaT_wait) & global speedup (deltaT_ride)
 *   2. Per-station express stop toggles (extra ride-time saving at toggled stations)
 *   3. New feeder bus routes (only updates cells where T_eff_bus < T_eff_after_rail)
 */
export function runPlannerSimulation(input: PlannerSimulationInput): SimulationSummary {
  const {
    cells,
    regression,
    line,
    timeslot,
    newFreq,
    deltaRideMin,
    targetSpeedKmh,
    stationExpressOverrides = {},
    stationInterventions = {},
    busRoutes = [],
    stationRailTimes = {},
    penaltyDeltaPerTransfer = 0,
  } = input;

  const oldFreq = Math.max(0.5, timeslot === "morning" ? line.freq_morning : line.freq_daytime);
  const safeNewFreq = Math.max(0.5, newFreq);
  const deltaWait = 30 / safeNewFreq - 30 / oldFreq;
  const oldSpeed = Math.max(10, line.speed_kmh ?? 38);
  const safeTargetSpeed = Math.max(10, targetSpeedKmh ?? oldSpeed);
  const speedChanged = Math.abs(safeTargetSpeed - oldSpeed) > 0.05;
  const totalRailBaseDelta = deltaWait + deltaRideMin;
  const sampleTheoreticalLiftPct = (Math.exp(regression.beta * totalRailBaseDelta) - 1) * 100;

  const lineStationNames = new Set(line.stations.map((s) => s.name));
  const interventionCount = Object.entries(stationInterventions).filter(
    ([sname, iv]) => iv.savingMin > 0 && lineStationNames.has(sname)
  ).length;
  const legacyExpressCount = Object.entries(stationExpressOverrides).filter(
    ([sname, saving]) => saving > 0 && lineStationNames.has(sname) && !stationInterventions[sname]
  ).length;
  const expressStationCount = interventionCount + legacyExpressCount;

  const activeBusRoutes = busRoutes.filter((r) => r.enabled && r.stops.length >= 2);

  let affectedCellCount = 0;
  let railAffectedCellCount = 0;
  let busAffectedCellCount = 0;
  let sumDeltaTeff = 0;
  let sumPriceLiftPct = 0;
  let totalValueImpactJpy = 0;
  let beneficiaryPop = 0;
  let totalTimeBenefitManJpy = 0;

  const stationBuckets = new Map<
    string,
    {
      count: number;
      sumLiftPct: number;
      sumDelta: number;
      sumValueDeltaJpy: number;
      sumPrice: number;
    }
  >();

  const simulatedCells: ComputedCell[] = cells.map((cell) => {
    const usesLine = cell.line_ids.includes(line.id);
    const iv = lineStationNames.has(cell.nearest_station)
      ? stationInterventions[cell.nearest_station]
      : undefined;
    const legacyExpress =
      !iv &&
      lineStationNames.has(cell.nearest_station) &&
      (stationExpressOverrides[cell.nearest_station] ?? 0) > 0
        ? stationExpressOverrides[cell.nearest_station]
        : 0;

    let accessSaving = 0;
    let transferSaving = 0;
    let expressSaving = legacyExpress;
    let interventionType: "access" | "transfer" | "express" | null = legacyExpress > 0 ? "express" : null;

    if (iv && iv.savingMin > 0) {
      interventionType = iv.type;
      if (iv.type === "access") {
        accessSaving = Math.min(iv.savingMin, Math.max(0, cell.t_walk - 1.0));
      } else if (iv.type === "transfer") {
        transferSaving = iv.savingMin;
      } else {
        expressSaving = iv.savingMin;
      }
    }

    const speedDeltaRide =
      usesLine && speedChanged ? cell.t_ride * (oldSpeed / safeTargetSpeed - 1) : 0;

    // 1. Rail component (frequency change + proportional speed + universal station intervention)
    const railChanged =
      (usesLine && (Math.abs(totalRailBaseDelta) > 0.001 || Math.abs(speedDeltaRide) > 0.05)) ||
      accessSaving > 0 ||
      transferSaving > 0 ||
      expressSaving > 0;
    let tEffAfterRail = cell.t_eff_adj;
    let appliedDeltaWait = 0;
    let appliedDeltaRide = 0;

    if (railChanged) {
      appliedDeltaWait = Number(((usesLine ? deltaWait : 0) - transferSaving).toFixed(2));
      appliedDeltaRide = Number(
        ((usesLine ? deltaRideMin + speedDeltaRide : 0) - expressSaving).toFixed(2)
      );
      tEffAfterRail = Math.max(
        Math.max(1, cell.t_walk - accessSaving) + 1.5,
        Number(
          (cell.t_eff_adj + appliedDeltaWait + appliedDeltaRide - accessSaving).toFixed(1)
        )
      );
    }

    // 2. Bus component (evaluate all enabled bus routes, keep fastest if strictly faster)
    let bestBus: { t_eff_bus: number; routeName: string } | null = null;
    for (const route of activeBusRoutes) {
      const res = computeBusRouteEffectiveTime(
        cell,
        route,
        stationRailTimes,
        penaltyDeltaPerTransfer
      );
      if (res && (!bestBus || res.t_eff_bus < bestBus.t_eff_bus)) {
        bestBus = { t_eff_bus: res.t_eff_bus, routeName: route.name };
      }
    }

    const busImproved = bestBus !== null && bestBus.t_eff_bus < tEffAfterRail;
    const tEffSim = busImproved && bestBus ? bestBus.t_eff_bus : tEffAfterRail;
    const railDidImproveOrChange = railChanged && Math.abs(tEffAfterRail - cell.t_eff_adj) > 0.01;

    let improvementSource: "none" | "rail" | "bus" | "both" = "none";
    if (railDidImproveOrChange && busImproved) improvementSource = "both";
    else if (busImproved) improvementSource = "bus";
    else if (railDidImproveOrChange) improvementSource = "rail";

    const isAffected = improvementSource !== "none";
    if (!isAffected) {
      return {
        ...cell,
        is_affected: false,
        t_eff_sim: cell.t_eff_adj,
        delta_t_eff: 0,
        delta_t_wait: 0,
        delta_t_ride: 0,
        price_lift_pct: 0,
        theoretical_price_sim: cell.theoretical_price_adj,
        estimated_land_value_delta_jpy: 0,
        improvement_source: "none",
        bus_route_name: null,
        t_eff_bus: bestBus?.t_eff_bus ?? null,
        express_saving_min: 0,
      };
    }

    const actualDelta = Number((tEffSim - cell.t_eff_adj).toFixed(1));
    const liftRate = Math.exp(regression.beta * actualDelta) - 1;
    const priceLiftPct = Number((liftRate * 100).toFixed(2));
    const theoreticalPriceSim = Math.round(cell.theoretical_price_adj * (1 + liftRate));

    let hexAreaM2 = 5_160_000;
    try {
      hexAreaM2 = cellArea(cell.h3_index, "m2");
    } catch {
      hexAreaM2 = 5_160_000;
    }
    const deltaValueJpy =
      hexAreaM2 * DEVELOPABLE_LAND_RATIO * (theoreticalPriceSim - cell.theoretical_price_adj);
    const areaValueImpactOku = Number((deltaValueJpy / 1e8).toFixed(2));

    // Simplified MLIT Cost-Benefit Manual annual time-saving benefit (万円/年)
    const workingPop = (cell.pop ?? 0) * ((cell.work_pct ?? 64) / 100);
    const railCommuters = workingPop * RAIL_MODAL_SHARE;
    const savedMin = -actualDelta; // positive when faster
    const annualTimeBenefitMan = Number(
      ((railCommuters * 2 * WORKDAYS_PER_YEAR * savedMin * VALUE_OF_TIME_JPY_PER_MIN) / 10_000).toFixed(1)
    );

    affectedCellCount += 1;
    if (improvementSource === "rail" || improvementSource === "both") railAffectedCellCount += 1;
    if (improvementSource === "bus" || improvementSource === "both") busAffectedCellCount += 1;
    sumDeltaTeff += actualDelta;
    sumPriceLiftPct += priceLiftPct;
    totalValueImpactJpy += deltaValueJpy;
    if (actualDelta < -0.05) {
      beneficiaryPop += cell.pop ?? 0;
    }
    totalTimeBenefitManJpy += annualTimeBenefitMan;

    const bucket = stationBuckets.get(cell.nearest_station) ?? {
      count: 0,
      sumLiftPct: 0,
      sumDelta: 0,
      sumValueDeltaJpy: 0,
      sumPrice: 0,
    };
    bucket.count += 1;
    bucket.sumLiftPct += priceLiftPct;
    bucket.sumDelta += actualDelta;
    bucket.sumValueDeltaJpy += deltaValueJpy;
    bucket.sumPrice += cell.land_price;
    stationBuckets.set(cell.nearest_station, bucket);

    return {
      ...cell,
      is_affected: true,
      t_eff_sim: tEffSim,
      delta_t_eff: actualDelta,
      delta_t_wait: appliedDeltaWait,
      delta_t_ride: appliedDeltaRide,
      price_lift_pct: priceLiftPct,
      theoretical_price_sim: theoreticalPriceSim,
      estimated_land_value_delta_jpy: deltaValueJpy,
      area_value_impact_oku_jpy: areaValueImpactOku,
      annual_time_benefit_man_jpy: annualTimeBenefitMan,
      improvement_source: improvementSource,
      bus_route_name: busImproved && bestBus ? bestBus.routeName : null,
      t_eff_bus: bestBus?.t_eff_bus ?? null,
      express_saving_min: accessSaving + transferSaving + expressSaving,
      intervention_type: interventionType,
    };
  });

  const stationImpacts: StationImpactSummary[] = Array.from(stationBuckets.entries())
    .map(([station_name, b]) => ({
      station_name,
      cell_count: b.count,
      avg_price_lift_pct: Number((b.sumLiftPct / b.count).toFixed(2)),
      avg_delta_t_eff: Number((b.sumDelta / b.count).toFixed(1)),
      total_value_delta_oku_jpy: Number((b.sumValueDeltaJpy / 1e8).toFixed(1)),
      avg_land_price: Math.round(b.sumPrice / b.count),
    }))
    .sort((a, b) => Math.abs(b.total_value_delta_oku_jpy) - Math.abs(a.total_value_delta_oku_jpy));

  return {
    lineId: line.id,
    lineName: line.name,
    oldFreq,
    newFreq: safeNewFreq,
    deltaWaitMin: Number(deltaWait.toFixed(2)),
    deltaRideMin,
    affectedCellCount,
    railAffectedCellCount,
    busAffectedCellCount,
    expressStationCount,
    affectedStationCount: stationBuckets.size,
    avgDeltaTeff: affectedCellCount > 0 ? Number((sumDeltaTeff / affectedCellCount).toFixed(2)) : 0,
    avgPriceLiftPct:
      affectedCellCount > 0 ? Number((sumPriceLiftPct / affectedCellCount).toFixed(2)) : 0,
    totalValueImpactOkuJpy: Number((totalValueImpactJpy / 1e8).toFixed(1)),
    beneficiaryPop: Math.round(beneficiaryPop),
    annualTimeBenefitOkuJpy: Number((totalTimeBenefitManJpy / 10_000).toFixed(1)),
    annualTaxRevenueOkuJpy: Number(
      (((totalValueImpactJpy / 1e8) * TAX_ASSESSMENT_RATIO * PROPERTY_TAX_RATE)).toFixed(2)
    ),
    sampleTheoreticalLiftPct: Number(sampleTheoreticalLiftPct.toFixed(2)),
    stationImpacts,
    simulatedCells,
  };
}

/**
 * Project cells onto a historical year (2016..2026) and compute deltas relative to `baseYear`.
 */
export function applyTimelineYear(
  cells: ComputedCell[],
  timeline: TimelineDataset,
  year: number,
  baseYear: number,
  penaltyEnabled = true,
  penaltyMinutes = DEFAULT_TRANSFER_PENALTY_MIN
): { cells: ComputedCell[]; regression: RegressionParams } {
  const yearIdx = timeline.years.indexOf(year);
  const baseIdx = timeline.years.indexOf(baseYear);
  const safeYearIdx = yearIdx >= 0 ? yearIdx : timeline.years.length - 1;
  const safeBaseIdx = baseIdx >= 0 ? baseIdx : 0;

  const deltaPerTransfer = (penaltyEnabled ? penaltyMinutes : 0) - DEFAULT_TRANSFER_PENALTY_MIN;
  const baseReg =
    timeline.regressions[String(timeline.years[safeYearIdx])] ?? {
      alpha: 14.0,
      beta: -0.024,
      r2: 0.65,
    };

  const projected = cells.map((cell) => {
    const entry = timeline.series[cell.h3_index];
    if (!entry) return cell;

    const priceYr = entry.p[safeYearIdx] ?? cell.land_price;
    const priceBase = entry.p[safeBaseIdx] ?? priceYr;
    const tBaseRaw = entry.t[safeBaseIdx] ?? cell.t_eff;
    const tYrRaw = entry.t[safeYearIdx] ?? cell.t_eff;

    const tYrAdj = Math.max(
      2,
      Number((tYrRaw + deltaPerTransfer * cell.transfer_count).toFixed(1))
    );
    const tBaseAdj = Math.max(
      2,
      Number((tBaseRaw + deltaPerTransfer * cell.transfer_count).toFixed(1))
    );

    const priceDeltaPct = priceBase > 0 ? ((priceYr - priceBase) / priceBase) * 100 : 0;
    const teffDeltaMin = tYrAdj - tBaseAdj;

    return {
      ...cell,
      land_price: priceYr,
      t_eff_adj: tYrAdj,
      timeline_price_delta_pct: Number(priceDeltaPct.toFixed(1)),
      timeline_teff_delta_min: Number(teffDeltaMin.toFixed(1)),
    };
  });

  const regression =
    penaltyEnabled && penaltyMinutes === DEFAULT_TRANSFER_PENALTY_MIN
      ? baseReg
      : fitLogLinearRegression(
          projected.map((c) => ({ t_eff: c.t_eff_adj, land_price: c.land_price }))
        );

  const scoredCells: ComputedCell[] = projected.map((c) => {
    const theo = Math.round(Math.exp(regression.alpha + regression.beta * c.t_eff_adj) / 100) * 100;
    const score = Number((((theo - c.land_price) / theo) * 100).toFixed(1));
    return {
      ...c,
      theoretical_price_adj: theo,
      undervalued_score_adj: score,
    };
  });

  return { cells: scoredCells, regression };
}

/**
 * Extract 2016..upToYear trajectory points for a single cell (for scatter-plot trail).
 */
export function getCellTrajectory(
  h3Index: string,
  timeline: TimelineDataset,
  upToYear: number
): Array<{ year: number; t_eff: number; price_man: number }> {
  const entry = timeline.series[h3Index];
  if (!entry) return [];
  const pts: Array<{ year: number; t_eff: number; price_man: number }> = [];
  for (let i = 0; i < timeline.years.length; i++) {
    const yr = timeline.years[i];
    if (yr > upToYear) break;
    pts.push({
      year: yr,
      t_eff: entry.t[i],
      price_man: Number((entry.p[i] / 10_000).toFixed(1)),
    });
  }
  return pts;
}
