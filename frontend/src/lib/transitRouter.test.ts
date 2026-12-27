import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { gridDisk, latLngToCell } from "h3-js";
import {
  aggregateCellsToRes7,
  getTargetH3Resolution,
  refineViewportCellsToRes9,
} from "./h3Lod.ts";
import { combineMultiDestGrids } from "./multiDest.ts";
import { searchStations, searchTransitLines } from "./stationSearch.ts";
import {
  buildSmoothIsochrones,
  computeGridDatasetForStation,
  computeTimelineForStation,
} from "./transitRouter.ts";
import type {
  ComputedCell,
  Destination,
  GridDataset,
  SampleTransaction,
  TransitLine,
  TransitNetworkBundle,
} from "./dataProvider/types.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "../../public/data");

const stationsIndex = JSON.parse(
  fs.readFileSync(path.join(dataDir, "stations_index.json"), "utf-8")
) as Destination[];

const network = JSON.parse(
  fs.readFileSync(path.join(dataDir, "transit_network.json"), "utf-8")
) as TransitNetworkBundle;

const pyTokyoMorning = JSON.parse(
  fs.readFileSync(path.join(dataDir, "grid_tokyo_morning.json"), "utf-8")
) as GridDataset;

const txMap = new Map<string, SampleTransaction[]>();
for (const c of pyTokyoMorning.cells) {
  if (c.sample_transactions && c.sample_transactions.length > 0) {
    txMap.set(c.h3_index, c.sample_transactions);
  }
}

test("searchStations: exact match, trailing 駅, kana folding, line search, duplicate disambiguation", () => {
  // Trailing 駅 normalization
  const kichijoji = searchStations(stationsIndex, "吉祥寺駅");
  assert.ok(kichijoji.results.length > 0);
  assert.equal(kichijoji.results[0].name, "吉祥寺");

  // Katakana / Hiragana folding
  const tsukubaHira = searchStations(stationsIndex, "つくば");
  assert.ok(tsukubaHira.results.some((s) => s.name === "つくば"));
  const tsukubaKata = searchStations(stationsIndex, "ツクバ");
  assert.ok(tsukubaKata.results.some((s) => s.name === "つくば"));

  const ootakaKata = searchStations(stationsIndex, "オオタカ");
  assert.ok(ootakaKata.results.some((s) => s.name.includes("おおたか")));

  // Line name search
  const chuo = searchStations(stationsIndex, "中央線", 30);
  assert.ok(chuo.totalMatches >= 10, `Expected >=10 Chuo line matches, got ${chuo.totalMatches}`);

  // Duplicate station name disambiguation
  const kasumi = searchStations(stationsIndex, "霞ヶ関");
  const exactKasumi = kasumi.results.filter((s) => s.name === "霞ヶ関");
  assert.equal(exactKasumi.length, 2, "Expected both Tokyo Metro and Tobu Tojo Kasumigaseki stations");
  const descJoined = exactKasumi.map((s) => s.description).join(" | ");
  assert.ok(descJoined.includes("丸ノ内") || descJoined.includes("日比谷") || descJoined.includes("千代田"));
  assert.ok(descJoined.includes("東武東上"));
});

test("computeGridDatasetForStation: matches Python grid_tokyo_morning.json parity", () => {
  const tokyo = stationsIndex.find((s) => s.id === "tokyo");
  assert.ok(tokyo, "tokyo preset should exist in stations_index.json");
  assert.ok(tokyo.gid, "tokyo preset should have leader gid");

  // Match Python's single leader-gid target to verify exact graph & weight parity
  const t0 = performance.now();
  const clientTokyo = computeGridDatasetForStation(
    network,
    { ...tokyo, gids: [tokyo.gid] },
    "morning",
    txMap
  );
  const elapsedMs = performance.now() - t0;

  assert.equal(clientTokyo.cells.length, pyTokyoMorning.cells.length);
  assert.ok(
    Math.abs(clientTokyo.meta.regression.r2 - pyTokyoMorning.meta.regression.r2) < 0.005,
    `R2 mismatch: client=${clientTokyo.meta.regression.r2} python=${pyTokyoMorning.meta.regression.r2}`
  );
  assert.ok(
    Math.abs(clientTokyo.meta.regression.beta - pyTokyoMorning.meta.regression.beta) < 0.001,
    `beta mismatch: client=${clientTokyo.meta.regression.beta} python=${pyTokyoMorning.meta.regression.beta}`
  );
  assert.ok(clientTokyo.isochrones.features.length >= 3, "Expected valid isochrones");
  assert.ok(elapsedMs < 2000, `Client routing should be fast (got ${elapsedMs.toFixed(1)}ms)`);

  // Check median t_eff difference <= 0.5 min and max <= 0.3 min
  const pyByH3 = new Map(pyTokyoMorning.cells.map((c) => [c.h3_index, c.t_eff]));
  const diffs = clientTokyo.cells
    .map((c) => Math.abs(c.t_eff - (pyByH3.get(c.h3_index) ?? c.t_eff)))
    .sort((a, b) => a - b);
  const medianDiff = diffs[Math.floor(diffs.length / 2)];
  const maxDiff = diffs[diffs.length - 1];
  assert.ok(medianDiff <= 0.5, `Median t_eff diff too high: ${medianDiff}`);
  assert.ok(maxDiff <= 0.3, `Max t_eff diff too high: ${maxDiff}`);
});

test("computeGridDatasetForStation + computeTimelineForStation: non-preset stations (吉祥寺, 大宮, 町田)", () => {
  for (const name of ["吉祥寺", "大宮", "町田"]) {
    const dest = stationsIndex.find((s) => s.name === name);
    assert.ok(dest, `${name} should exist in stations_index.json`);
    assert.equal(dest.is_preset, false);

    const grid = computeGridDatasetForStation(network, dest, "morning", txMap);
    assert.ok(grid.cells.length > 3000, `${name}: expected >3000 Res-8 cells, got ${grid.cells.length}`);
    assert.ok(Number.isFinite(grid.meta.regression.r2));
    assert.ok(grid.station_rail_times && Object.keys(grid.station_rail_times).length > 1000);
    assert.equal(grid.station_rail_times[name], 0, `${name}: destination rail time should be 0`);

    // Check spatially closest H3 cells have short effective travel time
    const closestCells = [...grid.cells]
      .sort(
        (a, b) =>
          Math.hypot(a.lat - dest.lat, a.lng - dest.lng) -
          Math.hypot(b.lat - dest.lat, b.lng - dest.lng)
      )
      .slice(0, 5);
    const minNearTeff = Math.min(...closestCells.map((c) => c.t_eff));
    assert.ok(minNearTeff < 16, `${name}: expected nearby t_eff < 16 min, got ${minNearTeff}`);

    for (const c of grid.cells) {
      assert.ok(Number.isFinite(c.t_eff), `${name}: NaN t_eff in ${c.h3_index}`);
      assert.ok(Number.isFinite(c.undervalued_score), `${name}: NaN score in ${c.h3_index}`);
    }

    const tl = computeTimelineForStation(network, dest.id, grid);
    assert.equal(tl.dest_id, dest.id);
    assert.equal(tl.years.length, network.timeline_years.length);
    assert.ok(Object.keys(tl.series).length > 3000);
    assert.ok(Object.keys(tl.isochrones_by_year).length === network.timeline_years.length);
  }
});

test("h3Lod: Res-7 aggregation and viewport Res-9 walking-scale refinement", () => {
  const lines = JSON.parse(
    fs.readFileSync(path.join(dataDir, "lines.json"), "utf-8")
  ) as TransitLine[];
  const allStations = lines.flatMap((l) => l.stations);

  assert.equal(getTargetH3Resolution(10.2), 7);
  assert.equal(getTargetH3Resolution(11.5), 8);
  assert.equal(getTargetH3Resolution(13.2), 9);

  const computed: ComputedCell[] = pyTokyoMorning.cells.map((c) => ({
    ...c,
    t_transfer_adj: c.t_transfer,
    t_eff_adj: c.t_eff,
    theoretical_price_adj: c.theoretical_price,
    undervalued_score_adj: c.undervalued_score,
    is_affected: false,
    t_eff_sim: c.t_eff,
    delta_t_eff: 0,
    delta_t_wait: 0,
    delta_t_ride: 0,
    price_lift_pct: 0,
    theoretical_price_sim: c.theoretical_price,
    estimated_land_value_delta_jpy: 0,
    is_matched: true,
  }));

  const res7 = aggregateCellsToRes7(computed, pyTokyoMorning.meta.regression);
  assert.ok(res7.length > 700 && res7.length < computed.length);
  assert.ok(res7.every((c) => c.lod_res === 7 && Number.isFinite(c.t_eff_adj)));

  const res9 = refineViewportCellsToRes9(
    computed,
    { west: 139.75, east: 139.79, south: 35.67, north: 35.70 },
    allStations,
    pyTokyoMorning.meta.regression
  );
  assert.ok(res9.length >= 21 && res9.length % 7 === 0, `Expected multiple of 7 Res-9 children, got ${res9.length}`);
  const uniqueWalkTimes = new Set(res9.map((c) => c.t_walk));
  assert.ok(uniqueWalkTimes.size > 5, "Res-9 children should differentiate walk times within station area");
});

test("buildSmoothIsochrones: returns smooth LineString features with minute labels", () => {
  const fc = buildSmoothIsochrones(pyTokyoMorning.cells);
  assert.ok(fc.features.length > 0, "Expected smooth contour features");
  const minsSeen = new Set(fc.features.map((f) => f.properties?.minutes));
  for (const m of [15, 30, 45, 60]) {
    assert.ok(minsSeen.has(m), `Expected contour for ${m} min`);
  }
  for (const f of fc.features) {
    assert.equal(f.geometry.type, "LineString");
    assert.equal(f.properties?.label, `${f.properties?.minutes}分`);
    assert.ok((f.geometry.coordinates as unknown[]).length >= 4);
  }
});

test("lines.json and searchTransitLines: all 124 unique lines searchable by name, operator, and station", () => {
  const lines = JSON.parse(
    fs.readFileSync(path.join(dataDir, "lines.json"), "utf-8")
  ) as TransitLine[];

  assert.equal(lines.length, 124, `Expected 124 rail lines, got ${lines.length}`);
  const uniqueNames = new Set(lines.map((l) => l.name));
  assert.equal(uniqueNames.size, 124, "Expected zero duplicate display line names");
  const featuredCount = lines.filter((l) => l.is_featured).length;
  assert.ok(featuredCount >= 34, `Expected >=34 featured lines, got ${featuredCount}`);

  // Line name searches for previously non-featured lines
  assert.ok(searchTransitLines(lines, "京急").results.some((l) => l.name === "京急本線"));
  assert.ok(searchTransitLines(lines, "井の頭").results.some((l) => l.name === "京王井の頭線"));
  assert.ok(searchTransitLines(lines, "ゆりかもめ").results.some((l) => l.name === "ゆりかもめ"));
  assert.ok(
    searchTransitLines(lines, "ブルーライン").results.some((l) => l.name.includes("ブルーライン"))
  );

  // Operator filter
  const tokyu = searchTransitLines(lines, "", "東急", 100);
  assert.ok(tokyu.totalMatches >= 6, `Expected >=6 Tokyu lines, got ${tokyu.totalMatches}`);
  assert.ok(tokyu.results.every((l) => l.operator.includes("東急")));

  // Station-name search across lines
  const kamakura = searchTransitLines(lines, "鎌倉", "すべて", 20);
  assert.ok(kamakura.results.some((l) => l.name.includes("横須賀")));
  assert.ok(kamakura.results.some((l) => l.name.includes("江ノ島電鉄")));
});

test("gap-free continuous Res-8 coverage in Kunitachi, multi-dest combiner, and duplicate-name Res-9 fix", () => {
  assert.ok(
    pyTokyoMorning.cells.length > 5000,
    `Expected >5000 continuous Res-8 cells, got ${pyTokyoMorning.cells.length}`
  );
  const cellSet = new Set(pyTokyoMorning.cells.map((c) => c.h3_index));
  const kuniCenter = latLngToCell(35.695, 139.442, 8);
  const kuniDisk = gridDisk(kuniCenter, 3);
  const covered = kuniDisk.filter((h) => cellSet.has(h)).length;
  assert.equal(covered, kuniDisk.length, `Expected 37/37 Kunitachi coverage, got ${covered}/${kuniDisk.length}`);

  // Multi-destination combine (avg & max) across tokyo + shibuya
  const pyShibuya = JSON.parse(
    fs.readFileSync(path.join(dataDir, "grid_shibuya_morning.json"), "utf-8")
  ) as GridDataset;
  const tokyo = stationsIndex.find((s) => s.id === "tokyo")!;
  const shibuya = stationsIndex.find((s) => s.id === "shibuya")!;

  const avgComb = combineMultiDestGrids(
    [
      { dest: tokyo, grid: pyTokyoMorning },
      { dest: shibuya, grid: pyShibuya },
    ],
    "avg",
    buildSmoothIsochrones
  );
  const maxComb = combineMultiDestGrids(
    [
      { dest: tokyo, grid: pyTokyoMorning },
      { dest: shibuya, grid: pyShibuya },
    ],
    "max",
    buildSmoothIsochrones
  );
  assert.equal(avgComb.cells.length, pyTokyoMorning.cells.length);
  assert.ok(avgComb.isochrones.features.length > 0);
  const sampleH3 = avgComb.cells[0].h3_index;
  const dt = avgComb.destTimesByH3[sampleH3];
  assert.equal(dt.length, 2);
  assert.ok(maxComb.cells[0].t_eff >= avgComb.cells[0].t_eff);

  // Duplicate station name (霞ヶ関 Tokyo vs Kawagoe) Res-9 disambiguation
  const kawagoeKasumiCell: ComputedCell = {
    h3_index: latLngToCell(35.9254, 139.444, 8),
    lat: 35.9254,
    lng: 139.444,
    nearest_station: "霞ヶ関",
    line_ids: ["n02_東武鉄道_東上本線"],
    land_price: 200_000,
    t_walk: 4.0,
    t_wait: 2.0,
    t_ride: 45.0,
    t_transfer: 5.0,
    transfer_count: 1,
    t_eff: 56.0,
    theoretical_price: 250_000,
    undervalued_score: 20.0,
    sample_transactions: [],
    t_transfer_adj: 5.0,
    t_eff_adj: 56.0,
    theoretical_price_adj: 250_000,
    undervalued_score_adj: 20.0,
    is_affected: false,
    t_eff_sim: 56.0,
    delta_t_eff: 0,
    delta_t_wait: 0,
    delta_t_ride: 0,
    price_lift_pct: 0,
    theoretical_price_sim: 250_000,
    estimated_land_value_delta_jpy: 0,
  };
  const res9 = refineViewportCellsToRes9(
    [kawagoeKasumiCell],
    { west: 139.42, east: 139.47, south: 35.90, north: 35.95 },
    [
      { name: "霞ヶ関", lat: 35.6736, lng: 139.7518 }, // Tokyo Metro first!
      { name: "霞ヶ関", lat: 35.9254, lng: 139.4440 }, // Kawagoe second!
    ],
    { alpha: 14, beta: -0.025, r2: 0.6 }
  );
  assert.equal(res9.length, 7);
  assert.ok(
    res9.every((c) => c.t_walk < 20),
    `Expected Kawagoe 霞ヶ関 walk <20 min, got max ${Math.max(...res9.map((c) => c.t_walk))}`
  );
});
