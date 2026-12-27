import type {
  Destination,
  DestTimeBreakdown,
  GridCell,
  GridDataset,
  IsochroneFeatureCollection,
  MultiDestMode,
  RegressionParams,
  TimelineDataset,
} from "./dataProvider/types";

type IsochroneBuilder = (
  cells: Array<{ lat: number; lng: number; t_eff: number }>
) => IsochroneFeatureCollection;

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function fitOls(samples: Array<{ t_eff: number; land_price: number }>): RegressionParams {
  const valid = samples.filter((s) => s.land_price > 0 && Number.isFinite(s.t_eff));
  const n = valid.length;
  if (n < 2) return { alpha: 14.0, beta: -0.025, r2: 0 };

  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i += 1) {
    sumX += valid[i].t_eff;
    sumY += Math.log(valid[i].land_price);
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let ssXX = 0;
  let ssXY = 0;
  let ssTot = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = valid[i].t_eff - meanX;
    const dy = Math.log(valid[i].land_price) - meanY;
    ssXX += dx * dx;
    ssXY += dx * dy;
    ssTot += dy * dy;
  }

  const beta = ssXX > 0 ? ssXY / ssXX : 0;
  const alpha = meanY - beta * meanX;

  let ssRes = 0;
  for (let i = 0; i < n; i += 1) {
    const err = Math.log(valid[i].land_price) - (alpha + beta * valid[i].t_eff);
    ssRes += err * err;
  }
  const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  return {
    alpha: Number(alpha.toFixed(4)),
    beta: Number(beta.toFixed(5)),
    r2: Number(r2.toFixed(4)),
  };
}

export interface MultiDestCombinedGrid extends GridDataset {
  destTimesByH3: Record<string, DestTimeBreakdown[]>;
}

/**
 * Combine 1–3 destination GridDatasets into a single unified GridDataset
 * using either "avg" (equal-weight mean) or "max" (minimax / worst-case commute) aggregation.
 */
export function combineMultiDestGrids(
  entries: Array<{ dest: Destination; grid: GridDataset }>,
  mode: MultiDestMode,
  isochroneBuilder?: IsochroneBuilder
): MultiDestCombinedGrid {
  if (entries.length === 0) {
    throw new Error("目的地が選択されていません。");
  }
  if (entries.length === 1) {
    const only = entries[0];
    const destTimesByH3: Record<string, DestTimeBreakdown[]> = {};
    for (const c of only.grid.cells) {
      destTimesByH3[c.h3_index] = [
        { destId: only.dest.id, destName: only.dest.name, t_eff: c.t_eff },
      ];
    }
    return { ...only.grid, destTimesByH3 };
  }

  const maps = entries.map((e) => new Map(e.grid.cells.map((c) => [c.h3_index, c])));
  const baseCells = entries[0].grid.cells;
  const destTimesByH3: Record<string, DestTimeBreakdown[]> = {};
  const rawCells: Array<Omit<GridCell, "theoretical_price" | "undervalued_score">> = [];

  for (let i = 0; i < baseCells.length; i += 1) {
    const h3 = baseCells[i].h3_index;
    const matched: GridCell[] = [];
    let allPresent = true;
    for (let j = 0; j < maps.length; j += 1) {
      const hit = maps[j].get(h3);
      if (!hit) {
        allPresent = false;
        break;
      }
      matched.push(hit);
    }
    if (!allPresent) continue;

    const breakdown: DestTimeBreakdown[] = matched.map((c, idx) => ({
      destId: entries[idx].dest.id,
      destName: entries[idx].dest.name,
      t_eff: c.t_eff,
    }));
    destTimesByH3[h3] = breakdown;

    let tWalk: number;
    let tWait: number;
    let tRide: number;
    let tTransfer: number;
    let transferCount: number;
    let tEff: number;
    const mergedLines: string[] = [];

    for (const c of matched) {
      for (const lid of c.line_ids) {
        if (mergedLines.length < 4 && !mergedLines.includes(lid)) {
          mergedLines.push(lid);
        }
      }
    }

    if (mode === "max") {
      // Pick the bottleneck destination so components sum identically to t_eff
      let worst = matched[0];
      for (let j = 1; j < matched.length; j += 1) {
        if (matched[j].t_eff > worst.t_eff) worst = matched[j];
      }
      tWalk = worst.t_walk;
      tWait = worst.t_wait;
      tRide = worst.t_ride;
      tTransfer = worst.t_transfer;
      transferCount = worst.transfer_count;
      tEff = worst.t_eff;
    } else {
      const n = matched.length;
      tWalk = round1(matched.reduce((s, c) => s + c.t_walk, 0) / n);
      tWait = round1(matched.reduce((s, c) => s + c.t_wait, 0) / n);
      tRide = round1(matched.reduce((s, c) => s + c.t_ride, 0) / n);
      tTransfer = round1(matched.reduce((s, c) => s + c.t_transfer, 0) / n);
      transferCount = Math.round(matched.reduce((s, c) => s + c.transfer_count, 0) / n);
      tEff = round1(tWalk + tWait + tRide + tTransfer);
    }

    const ref = matched[0];
    rawCells.push({
      h3_index: h3,
      lat: ref.lat,
      lng: ref.lng,
      nearest_station: ref.nearest_station,
      line_ids: mergedLines,
      land_price: ref.land_price,
      t_walk: tWalk,
      t_wait: tWait,
      t_ride: tRide,
      t_transfer: tTransfer,
      transfer_count: transferCount,
      t_eff: tEff,
      sample_transactions: ref.sample_transactions,
      is_interpolated: ref.is_interpolated,
    });
  }

  const regression = fitOls(rawCells);
  const cells: GridCell[] = rawCells.map((c) => {
    const theo = Math.round(Math.exp(regression.alpha + regression.beta * c.t_eff) / 100) * 100;
    const score = theo > 0 ? round1(((theo - c.land_price) / theo) * 100) : 0;
    return {
      ...c,
      theoretical_price: theo,
      undervalued_score: score,
    };
  });

  // Combine station_rail_times with the same avg/max rule for bus simulation
  const stationRailTimes: Record<string, number> = {};
  const firstSrt = entries[0].grid.station_rail_times ?? {};
  for (const sname of Object.keys(firstSrt)) {
    const vals: number[] = [];
    for (const e of entries) {
      const v = e.grid.station_rail_times?.[sname];
      if (v !== undefined && Number.isFinite(v)) vals.push(v);
    }
    if (vals.length === entries.length) {
      stationRailTimes[sname] =
        mode === "max"
          ? round1(Math.max(...vals))
          : round1(vals.reduce((s, v) => s + v, 0) / vals.length);
    }
  }

  const isochrones: IsochroneFeatureCollection = isochroneBuilder
    ? isochroneBuilder(cells)
    : { type: "FeatureCollection", features: [] };

  return {
    meta: {
      dest_id: entries.map((e) => e.dest.id).join("+"),
      timeslot: entries[0].grid.meta.timeslot,
      regression,
      data_source: `multi_dest_${mode}`,
      cell_count: cells.length,
    },
    station_rail_times: stationRailTimes,
    cells,
    isochrones,
    destTimesByH3,
  };
}

/**
 * Combine 1–3 destination TimelineDatasets using avg or max over travel times.
 */
export function combineMultiDestTimelines(
  timelines: TimelineDataset[],
  baseCells: Array<{ h3_index: string; lat: number; lng: number }>,
  mode: MultiDestMode,
  isochroneBuilder?: IsochroneBuilder
): TimelineDataset {
  if (timelines.length === 0) {
    throw new Error("タイムラインデータがありません。");
  }
  if (timelines.length === 1) return timelines[0];

  const years = timelines[0].years;
  const latLngByH3 = new Map(baseCells.map((c) => [c.h3_index, { lat: c.lat, lng: c.lng }]));
  const series: TimelineDataset["series"] = {};

  for (const [h3, firstEntry] of Object.entries(timelines[0].series)) {
    const allEntries = timelines.map((tl) => tl.series[h3]);
    if (allEntries.some((e) => !e || e.t.length !== years.length)) continue;
    const tArr: number[] = [];
    for (let yi = 0; yi < years.length; yi += 1) {
      const vals = allEntries.map((e) => e!.t[yi]);
      tArr.push(
        mode === "max"
          ? round1(Math.max(...vals))
          : round1(vals.reduce((s, v) => s + v, 0) / vals.length)
      );
    }
    series[h3] = { p: firstEntry.p, t: tArr };
  }

  const regressions: Record<string, RegressionParams> = {};
  const isochronesByYear: Record<string, IsochroneFeatureCollection> = {};
  const entries = Object.entries(series);

  for (let yi = 0; yi < years.length; yi += 1) {
    const yr = years[yi];
    const yrCells = entries.map(([h3, entry]) => {
      const ll = latLngByH3.get(h3) ?? { lat: 0, lng: 0 };
      return {
        lat: ll.lat,
        lng: ll.lng,
        land_price: entry.p[yi],
        t_eff: entry.t[yi],
      };
    });
    regressions[String(yr)] = fitOls(yrCells);
    isochronesByYear[String(yr)] = isochroneBuilder
      ? isochroneBuilder(yrCells)
      : { type: "FeatureCollection", features: [] };
  }

  return {
    dest_id: timelines.map((t) => t.dest_id).join("+"),
    years,
    events: timelines[0].events,
    regressions,
    series,
    isochrones_by_year: isochronesByYear,
  };
}
