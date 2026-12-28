import { cellToChildren, cellToLatLng, cellToParent } from "h3-js";
import type { ComputedCell, RegressionParams } from "./dataProvider/types";

export type H3LodRes = 7 | 8 | 9;

export interface MapBounds {
  west: number;
  east: number;
  south: number;
  north: number;
}

const WALK_SPEED_M_PER_MIN = 80;
const WALK_DETOUR_FACTOR = 1.3;
const RIVER_DETOUR_PENALTY_M = 650;

// Simplified polylines for Greater Tokyo's 5 major pedestrian barrier rivers ([lng, lat])
const MAJOR_BARRIER_RIVERS: ReadonlyArray<ReadonlyArray<[number, number]>> = [
  // 多摩川
  [
    [139.26, 35.755], [139.325, 35.71], [139.38, 35.69], [139.42, 35.675],
    [139.475, 35.65], [139.535, 35.625], [139.585, 35.61], [139.625, 35.605],
    [139.665, 35.58], [139.685, 35.565], [139.708, 35.545], [139.74, 35.535],
    [139.78, 35.525],
  ],
  // 荒川
  [
    [139.52, 35.93], [139.565, 35.87], [139.615, 35.83], [139.665, 35.795],
    [139.715, 35.79], [139.755, 35.775], [139.795, 35.755], [139.83, 35.72],
    [139.845, 35.69], [139.855, 35.645],
  ],
  // 江戸川
  [
    [139.875, 35.95], [139.89, 35.88], [139.9, 35.825], [139.892, 35.775],
    [139.892, 35.735], [139.898, 35.705], [139.875, 35.665], [139.87, 35.635],
  ],
  // 隅田川
  [
    [139.735, 35.785], [139.75, 35.76], [139.785, 35.74], [139.805, 35.72],
    [139.8, 35.7], [139.79, 35.68], [139.778, 35.66], [139.768, 35.645],
  ],
  // 鶴見川
  [
    [139.5, 35.565], [139.545, 35.548], [139.585, 35.535], [139.615, 35.515],
    [139.645, 35.525], [139.675, 35.515], [139.69, 35.495],
  ],
];

function orient2d(
  ax: number, ay: number,
  bx: number, by: number,
  cx: number, cy: number
): number {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function segmentsIntersect(
  ax: number, ay: number, bx: number, by: number,
  cx: number, cy: number, dx: number, dy: number
): boolean {
  const d1 = orient2d(cx, cy, dx, dy, ax, ay);
  const d2 = orient2d(cx, cy, dx, dy, bx, by);
  const d3 = orient2d(ax, ay, bx, by, cx, cy);
  const d4 = orient2d(ax, ay, bx, by, dx, dy);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

export function crossesMajorBarrierRiver(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): boolean {
  for (let r = 0; r < MAJOR_BARRIER_RIVERS.length; r += 1) {
    const line = MAJOR_BARRIER_RIVERS[r];
    for (let i = 0; i < line.length - 1; i += 1) {
      const [x1, y1] = line[i];
      const [x2, y2] = line[i + 1];
      if (segmentsIntersect(lng1, lat1, lng2, lat2, x1, y1, x2, y2)) {
        return true;
      }
    }
  }
  return false;
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function haversineMetersLocal(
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
 * Determine display H3 resolution from MapLibre zoom level.
 *   zoom < 11         -> Res 7 (metro overview)
 *   11 <= zoom < 13   -> Res 8 (real MLIT base resolution, ~460m edge)
 *   zoom >= 13        -> Res 9 (viewport-refined walking-scale, ~174m edge)
 */
export function getTargetH3Resolution(zoom: number): H3LodRes {
  if (zoom < 11) return 7;
  if (zoom < 13) return 8;
  return 9;
}

/**
 * Dynamically aggregate Res-8 cells into H3 Res-7 parent cells using cellToParent.
 */
export function aggregateCellsToRes7(
  cells: ComputedCell[],
  regression: RegressionParams
): ComputedCell[] {
  const groups = new Map<string, ComputedCell[]>();
  for (let i = 0; i < cells.length; i += 1) {
    const c = cells[i];
    const parent = cellToParent(c.h3_index, 7);
    let bucket = groups.get(parent);
    if (!bucket) {
      bucket = [];
      groups.set(parent, bucket);
    }
    bucket.push(c);
  }

  const out: ComputedCell[] = [];
  for (const [parentH3, grp] of groups.entries()) {
    const n = grp.length;
    let sumPrice = 0;
    let sumWalk = 0;
    let sumWait = 0;
    let sumRide = 0;
    let sumTransfer = 0;
    let sumTransferAdj = 0;
    let sumTransferCount = 0;
    let sumTeff = 0;
    let sumTeffAdj = 0;
    let sumTeffSim = 0;
    let sumDeltaTeff = 0;
    let sumDeltaWait = 0;
    let sumDeltaRide = 0;
    let sumLift = 0;
    let sumValueDelta = 0;
    let sumAreaImpactOku = 0;
    let sumTimeBenefitMan = 0;
    let sumPop = 0;
    let sumPopD = 0;
    let sumPopChg = 0;
    let sumWorkPct = 0;
    let sumOldPct = 0;
    let sumElev = 0;
    let popCnt = 0;
    let elevCnt = 0;
    let maxFlood = 0;
    let sumTlPrice = 0;
    let sumTlTeff = 0;
    let hasTlPrice = false;
    let hasTlTeff = false;
    let anyAffected = false;
    let anyMatched = false;
    let allInterpolated = true;

    const stationCounts = new Map<string, number>();
    const landUseCounts = new Map<string, number>();
    const lineIds: string[] = [];
    let sampleTx = grp[0].sample_transactions ?? [];
    let anyCrossesRiver = false;

    // Pick matched subset for averaging match-status metrics when some children match
    const matchedGrp = grp.filter((c) => c.is_matched !== false);
    const statGrp = matchedGrp.length > 0 ? matchedGrp : grp;
    const sn = statGrp.length;

    for (let i = 0; i < n; i += 1) {
      const c = grp[i];
      if (c.is_affected) anyAffected = true;
      if (c.is_matched !== false) anyMatched = true;
      if (!c.is_interpolated) allInterpolated = false;
      if (c.crosses_river) anyCrossesRiver = true;
      const luKey = c.land_use ?? "residential";
      landUseCounts.set(luKey, (landUseCounts.get(luKey) ?? 0) + 1);
      stationCounts.set(c.nearest_station, (stationCounts.get(c.nearest_station) ?? 0) + 1);
      if (sampleTx.length === 0 && c.sample_transactions && c.sample_transactions.length > 0) {
        sampleTx = c.sample_transactions;
      }
      for (const lid of c.line_ids) {
        if (lineIds.length < 4 && !lineIds.includes(lid)) lineIds.push(lid);
      }
      sumValueDelta += c.estimated_land_value_delta_jpy;
      sumAreaImpactOku += c.area_value_impact_oku_jpy ?? 0;
      sumTimeBenefitMan += c.annual_time_benefit_man_jpy ?? 0;
      if (c.pop !== undefined) {
        sumPop += c.pop;
        sumPopD += c.pop_d ?? 0;
        sumPopChg += c.pop_chg40 ?? 0;
        sumWorkPct += c.work_pct ?? 0;
        sumOldPct += c.old_pct ?? 0;
        popCnt += 1;
      }
      if (c.elev !== undefined && c.elev !== null) {
        sumElev += c.elev;
        elevCnt += 1;
      }
      if ((c.flood ?? 0) > maxFlood) maxFlood = c.flood ?? 0;
    }

    for (let i = 0; i < sn; i += 1) {
      const c = statGrp[i];
      sumPrice += c.land_price;
      sumWalk += c.t_walk;
      sumWait += c.t_wait;
      sumRide += c.t_ride;
      sumTransfer += c.t_transfer;
      sumTransferAdj += c.t_transfer_adj;
      sumTransferCount += c.transfer_count;
      sumTeff += c.t_eff;
      sumTeffAdj += c.t_eff_adj;
      sumTeffSim += c.t_eff_sim;
      sumDeltaTeff += c.delta_t_eff;
      sumDeltaWait += c.delta_t_wait;
      sumDeltaRide += c.delta_t_ride;
      sumLift += c.price_lift_pct;
      if (c.timeline_price_delta_pct !== undefined) {
        sumTlPrice += c.timeline_price_delta_pct;
        hasTlPrice = true;
      }
      if (c.timeline_teff_delta_min !== undefined) {
        sumTlTeff += c.timeline_teff_delta_min;
        hasTlTeff = true;
      }
    }

    let modalStation = grp[0].nearest_station;
    let bestCount = -1;
    for (const [stName, cnt] of stationCounts.entries()) {
      if (cnt > bestCount) {
        bestCount = cnt;
        modalStation = stName;
      }
    }

    let modalLandUse: "residential" | "commercial" | "industrial" = "residential";
    let bestLuCnt = -1;
    for (const [luKey, cnt] of landUseCounts.entries()) {
      if (cnt > bestLuCnt) {
        bestLuCnt = cnt;
        modalLandUse = luKey as "residential" | "commercial" | "industrial";
      }
    }

    const avgPrice = Math.round(sumPrice / sn / 100) * 100;
    const avgTeff = round1(sumTeff / sn);
    const avgTeffAdj = round1(sumTeffAdj / sn);
    const avgTeffSim = round1(sumTeffSim / sn);
    const theo = Math.round(Math.exp(regression.alpha + regression.beta * avgTeffAdj) / 100) * 100;
    const theoSim = Math.round(Math.exp(regression.alpha + regression.beta * avgTeffSim) / 100) * 100;
    const score = theo > 0 ? round1(((theo - avgPrice) / theo) * 100) : 0;
    const [pLat, pLng] = cellToLatLng(parentH3);

    // Pick address of the child cell closest to the Res-7 parent center
    let closestAddress: string | null = null;
    let bestAddrDist = Infinity;
    for (let i = 0; i < grp.length; i += 1) {
      const addr = grp[i].address;
      if (!addr) continue;
      const d = haversineMetersLocal(pLat, pLng, grp[i].lat, grp[i].lng);
      if (d < bestAddrDist) {
        bestAddrDist = d;
        closestAddress = addr;
      }
    }
    const firstDestTimes = statGrp[0].dest_times;
    const avgDestTimes =
      firstDestTimes && firstDestTimes.length > 0
        ? firstDestTimes.map((dt, di) => {
            let s = 0;
            let cnt = 0;
            for (const sc of statGrp) {
              const item = sc.dest_times?.[di];
              if (item) {
                s += item.t_eff;
                cnt += 1;
              }
            }
            return {
              destId: dt.destId,
              destName: dt.destName,
              t_eff: cnt > 0 ? round1(s / cnt) : dt.t_eff,
            };
          })
        : undefined;

    out.push({
      h3_index: parentH3,
      lat: Number(pLat.toFixed(4)),
      lng: Number(pLng.toFixed(4)),
      nearest_station: modalStation,
      address: closestAddress,
      line_ids: lineIds,
      land_price: avgPrice,
      t_walk: round1(sumWalk / sn),
      t_wait: round1(sumWait / sn),
      t_ride: round1(sumRide / sn),
      t_transfer: round1(sumTransfer / sn),
      transfer_count: Math.round(sumTransferCount / sn),
      t_eff: avgTeff,
      theoretical_price: theo,
      undervalued_score: score,
      sample_transactions: sampleTx,
      t_transfer_adj: round1(sumTransferAdj / sn),
      t_eff_adj: avgTeffAdj,
      theoretical_price_adj: theo,
      undervalued_score_adj: score,
      is_affected: anyAffected,
      t_eff_sim: avgTeffSim,
      delta_t_eff: round1(sumDeltaTeff / sn),
      delta_t_wait: round1(sumDeltaWait / sn),
      delta_t_ride: round1(sumDeltaRide / sn),
      price_lift_pct: round1(sumLift / sn),
      theoretical_price_sim: theoSim,
      estimated_land_value_delta_jpy: sumValueDelta,
      area_value_impact_oku_jpy: Number(sumAreaImpactOku.toFixed(2)),
      annual_time_benefit_man_jpy: Number(sumTimeBenefitMan.toFixed(1)),
      pop: popCnt > 0 ? Math.round(sumPop) : undefined,
      pop_d: popCnt > 0 ? Math.round(sumPopD / popCnt) : undefined,
      pop_chg40: popCnt > 0 ? round1(sumPopChg / popCnt) : undefined,
      work_pct: popCnt > 0 ? round1(sumWorkPct / popCnt) : undefined,
      old_pct: popCnt > 0 ? round1(sumOldPct / popCnt) : undefined,
      elev: elevCnt > 0 ? round1(sumElev / elevCnt) : null,
      flood: maxFlood,
      station_ridership: grp.find((g) => g.nearest_station === modalStation)?.station_ridership,
      timeline_price_delta_pct: hasTlPrice ? round1(sumTlPrice / sn) : undefined,
      timeline_teff_delta_min: hasTlTeff ? round1(sumTlTeff / sn) : undefined,
      is_matched: anyMatched,
      land_use: modalLandUse,
      crosses_river: anyCrossesRiver ? true : undefined,
      is_interpolated: allInterpolated ? true : undefined,
      dest_times: avgDestTimes,
      lod_res: 7,
      child_count: n,
    });
  }

  return out;
}

/**
 * Refine viewport-visible H3 Res-8 cells into H3 Res-9 walking-scale cells (~174m edge)
 * with individual per-child walk times (dist / 80m/min * 1.3) and local price gradient.
 */
export function refineViewportCellsToRes9(
  cells: ComputedCell[],
  bounds: MapBounds | null,
  stations: Array<{ name: string; lat: number; lng: number }>,
  regression: RegressionParams,
  matchPredicate?: (cell: ComputedCell) => boolean
): ComputedCell[] {
  if (!bounds) {
    return cells.map((c) => (c.lod_res === 8 ? c : { ...c, lod_res: 8 }));
  }

  const stationsByName = new Map<string, Array<{ lat: number; lng: number }>>();
  for (let i = 0; i < stations.length; i += 1) {
    const s = stations[i];
    let list = stationsByName.get(s.name);
    if (!list) {
      list = [];
      stationsByName.set(s.name, list);
    }
    list.push({ lat: s.lat, lng: s.lng });
  }

  const pad = 0.015;
  const minLng = bounds.west - pad;
  const maxLng = bounds.east + pad;
  const minLat = bounds.south - pad;
  const maxLat = bounds.north + pad;

  const slope = Math.max(-0.035, Math.min(-0.008, regression.beta || -0.02));
  const out: ComputedCell[] = [];

  for (let i = 0; i < cells.length; i += 1) {
    const c = cells[i];
    if (c.lng < minLng || c.lng > maxLng || c.lat < minLat || c.lat > maxLat) {
      continue;
    }

    // Disambiguate duplicate station names (e.g. 霞ヶ関 Tokyo vs Kawagoe) by picking closest to parent cell
    const candidates = stationsByName.get(c.nearest_station);
    let stCoord: { lat: number; lng: number } | undefined;
    if (candidates && candidates.length > 0) {
      stCoord = candidates[0];
      if (candidates.length > 1) {
        let bestD = Infinity;
        for (const cand of candidates) {
          const d = haversineMetersLocal(c.lat, c.lng, cand.lat, cand.lng);
          if (d < bestD) {
            bestD = d;
            stCoord = cand;
          }
        }
      }
    }
    const children = cellToChildren(c.h3_index, 9);

    for (let j = 0; j < children.length; j += 1) {
      const h9 = children[j];
      const [lat9, lng9] = cellToLatLng(h9);
      let tWalk9 = c.t_walk;
      let crossesRiver9 = c.crosses_river;
      if (stCoord) {
        const distM = haversineMetersLocal(lat9, lng9, stCoord.lat, stCoord.lng);
        const xr = crossesMajorBarrierRiver(lat9, lng9, stCoord.lat, stCoord.lng);
        crossesRiver9 = xr ? true : undefined;
        const effDistM = distM + (xr ? RIVER_DETOUR_PENALTY_M : 0);
        tWalk9 = Math.max(0.5, round1((effDistM / WALK_SPEED_M_PER_MIN) * WALK_DETOUR_FACTOR));
      }
      const deltaWalk = tWalk9 - c.t_walk;
      const tEff9 = Math.max(1, round1(c.t_eff + deltaWalk));
      const tEffAdj9 = Math.max(1, round1(c.t_eff_adj + deltaWalk));
      const tEffSim9 = Math.max(1, round1(c.t_eff_sim + deltaWalk));
      const landPrice9 = Math.max(
        20_000,
        Math.round((c.land_price * Math.exp(slope * deltaWalk * 0.45)) / 100) * 100
      );
      const theo9 =
        Math.round(Math.exp(regression.alpha + regression.beta * tEffAdj9) / 100) * 100;
      const theoSim9 =
        Math.round(Math.exp(regression.alpha + regression.beta * tEffSim9) / 100) * 100;
      const score9 = theo9 > 0 ? round1(((theo9 - landPrice9) / theo9) * 100) : 0;

      const child: ComputedCell = {
        ...c,
        h3_index: h9,
        lat: Number(lat9.toFixed(4)),
        lng: Number(lng9.toFixed(4)),
        t_walk: tWalk9,
        t_eff: tEff9,
        t_eff_adj: tEffAdj9,
        t_eff_sim: tEffSim9,
        land_price: landPrice9,
        theoretical_price: theo9,
        theoretical_price_adj: theo9,
        theoretical_price_sim: theoSim9,
        undervalued_score: score9,
        undervalued_score_adj: score9,
        estimated_land_value_delta_jpy: c.estimated_land_value_delta_jpy / children.length,
        area_value_impact_oku_jpy:
          c.area_value_impact_oku_jpy !== undefined
            ? c.area_value_impact_oku_jpy / children.length
            : undefined,
        annual_time_benefit_man_jpy:
          c.annual_time_benefit_man_jpy !== undefined
            ? c.annual_time_benefit_man_jpy / children.length
            : undefined,
        pop: c.pop !== undefined ? Math.round(c.pop / children.length) : undefined,
        address: c.address ?? null,
        land_use: c.land_use,
        crosses_river: crossesRiver9,
        is_interpolated: c.is_interpolated,
        dest_times: c.dest_times?.map((dt) => ({
          ...dt,
          t_eff: Math.max(1, round1(dt.t_eff + deltaWalk)),
        })),
        lod_res: 9,
      };
      child.is_matched = matchPredicate ? matchPredicate(child) : c.is_matched;
      out.push(child);
    }
  }

  return out;
}
