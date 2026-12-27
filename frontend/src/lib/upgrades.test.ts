import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { latLngToCell } from "h3-js";
import {
  buildBuyerCsv,
  buildPlannerCsv,
  parseAppStateFromQuery,
  serializeAppStateToQuery,
} from "./csvExport.ts";
import {
  aggregateCellsToRes7,
  crossesMajorBarrierRiver,
  refineViewportCellsToRes9,
} from "./h3Lod.ts";
import { estimateHousingCosts } from "./housingEstimate.ts";
import { normalizeChomeDigits } from "./reverseGeocode.ts";
import {
  getBaseTimeslotForHour,
  getEffectiveFreqForHour,
} from "./timeProfile.ts";
import { computeGridDatasetForStation } from "./transitRouter.ts";
import type {
  ComputedCell,
  Destination,
  GridDataset,
  StationMarketStat,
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

const marketStats = JSON.parse(
  fs.readFileSync(path.join(dataDir, "station_market_stats.json"), "utf-8")
) as Record<string, StationMarketStat>;

test("timeProfile: exact parity at 08:00/13:00 and lower late-night frequency", () => {
  assert.equal(getEffectiveFreqForHour(24, 12, 8), 24);
  assert.equal(getEffectiveFreqForHour(24, 12, 13), 12);
  const f18 = getEffectiveFreqForHour(24, 12, 18);
  const f23 = getEffectiveFreqForHour(24, 12, 23);
  assert.ok(f18 > 12 && f18 < 24, `expected 18:00 freq between 12 and 24, got ${f18}`);
  assert.ok(f23 < 12, `expected 23:00 freq < 12, got ${f23}`);
  assert.equal(getBaseTimeslotForHour(8), "morning");
  assert.equal(getBaseTimeslotForHour(13), "daytime");
  assert.equal(getBaseTimeslotForHour(18), "morning");
  assert.equal(getBaseTimeslotForHour(23), "daytime");
});

test("transitRouter hourly routing: 23:00 yields longer average wait time than 08:00", () => {
  const tokyo = stationsIndex.find((s) => s.id === "tokyo");
  assert.ok(tokyo && tokyo.gid);
  const g08 = computeGridDatasetForStation(network, tokyo, "morning", new Map(), 8);
  const g13 = computeGridDatasetForStation(network, tokyo, "daytime", new Map(), 13);
  const g23 = computeGridDatasetForStation(network, tokyo, "daytime", new Map(), 23);

  const avgWait = (g: GridDataset) =>
    g.cells.reduce((s, c) => s + c.t_wait, 0) / Math.max(1, g.cells.length);
  const w08 = avgWait(g08);
  const w13 = avgWait(g13);
  const w23 = avgWait(g23);
  assert.ok(w13 > w08, `expected 13:00 wait (${w13}) > 08:00 wait (${w08})`);
  assert.ok(w23 > w13, `expected 23:00 wait (${w23}) > 13:00 wait (${w13})`);
  assert.ok(g08.cells.every((c) => Boolean(c.land_use)), "all cells should have land_use");
});

test("pipeline outputs: non-residential void masking & land-use classification", () => {
  const imperialH3 = latLngToCell(35.6852, 139.7528, 8);
  const hanedaH3 = latLngToCell(35.5494, 139.7798, 8);
  const imperial = pyTokyoMorning.cells.find((c) => c.h3_index === imperialH3);
  const haneda = pyTokyoMorning.cells.find((c) => c.h3_index === hanedaH3);
  assert.ok(!imperial || !imperial.is_interpolated, "Imperial Palace should have no interpolated cell");
  assert.ok(!haneda || !haneda.is_interpolated, "Haneda Airport should have no interpolated cell");

  const luCounts = { residential: 0, commercial: 0, industrial: 0 };
  for (const c of pyTokyoMorning.cells) {
    if (c.land_use) luCounts[c.land_use] += 1;
  }
  assert.ok(luCounts.residential > 3000, `expected >3000 residential cells, got ${luCounts.residential}`);
  assert.ok(luCounts.commercial > 200, `expected >200 commercial cells, got ${luCounts.commercial}`);
  assert.ok(luCounts.industrial > 100, `expected >100 industrial cells, got ${luCounts.industrial}`);
  assert.ok(Object.keys(marketStats).length >= 900, "expected >=900 stations in market stats");
});

test("housingEstimate: uses REINFOLIB stats when sample >= 3 and falls back otherwise", () => {
  const realEst = estimateHousingCosts(500_000, {
    condo_unit_jpy: 1_200_000,
    condo_n: 25,
  });
  assert.equal(realEst.source, "reinfolib");
  assert.equal(realEst.condo65Man, 7800);
  assert.ok(realEst.rent1RMan > 5 && realEst.rent2LDKMan > realEst.rent1RMan);

  const fallbackEst = estimateHousingCosts(400_000, {
    condo_unit_jpy: 900_000,
    condo_n: 1,
  });
  assert.equal(fallbackEst.source, "land_price");
  assert.ok(fallbackEst.condo65Man > 2000);
});

test("csvExport & URL query sync: UTF-8 BOM, escaping, and round-trip", () => {
  const sampleCell: ComputedCell = {
    ...pyTokyoMorning.cells[0],
    nearest_station: "テスト,駅",
    t_transfer_adj: 5,
    t_eff_adj: 30,
    theoretical_price_adj: 600_000,
    undervalued_score_adj: 12.5,
    is_affected: false,
    t_eff_sim: 30,
    delta_t_eff: 0,
    delta_t_wait: 0,
    delta_t_ride: 0,
    price_lift_pct: 0,
    theoretical_price_sim: 600_000,
    estimated_land_value_delta_jpy: 0,
  };
  const bCsv = buildBuyerCsv([sampleCell], "東京", marketStats);
  assert.ok(bCsv.startsWith("\uFEFF"), "Buyer CSV must include UTF-8 BOM");
  assert.ok(bCsv.includes('"テスト,駅"'), "CSV must quote fields with commas");

  const pCsv = buildPlannerCsv(
    [
      {
        station_name: "北千住",
        cell_count: 10,
        avg_land_price: 550_000,
        avg_delta_t_eff: -2.4,
        avg_price_lift_pct: 6.2,
        total_value_delta_oku_jpy: 120.5,
      },
    ],
    "JR常磐線",
    18
  );
  assert.ok(pCsv.startsWith("\uFEFF"));
  assert.ok(pCsv.includes("18:00"));

  const qs = serializeAppStateToQuery({
    mode: "buyer",
    dest: ["tokyo", "shinjuku"],
    mdMode: "max",
    hour: 18,
    pMin: 20,
    pMax: 60,
    tMin: 15,
    tMax: 45,
    sort: "undervalued",
    lu: "residential",
  });
  const parsed = parseAppStateFromQuery(qs);
  assert.equal(parsed.mode, "buyer");
  assert.deepEqual(parsed.dest, ["tokyo", "shinjuku"]);
  assert.equal(parsed.mdMode, "max");
  assert.equal(parsed.hour, 18);
  assert.equal(parsed.pMin, 20);
  assert.equal(parsed.pMax, 60);
  assert.equal(parsed.tMin, 15);
  assert.equal(parsed.tMax, 45);
  assert.equal(parsed.sort, "undervalued");
  assert.equal(parsed.lu, "residential");

  // Verify tMax=120 and pMax=350 (above slider defaults) serialize cleanly
  const qsEdge = serializeAppStateToQuery({ pMax: 350, tMax: 120 });
  const parsedEdge = parseAppStateFromQuery(qsEdge);
  assert.equal(parsedEdge.pMax, 350);
  assert.equal(parsedEdge.tMax, 120);
  const qsDefault = serializeAppStateToQuery({ pMax: 300, tMax: 60 });
  assert.equal(qsDefault, "");
});

test("h3Lod: river-barrier crossing check and land_use preservation", () => {
  // Tamagawa crossing near Futako-Tamagawa (Tokyo <-> Kawasaki)
  assert.equal(crossesMajorBarrierRiver(35.616, 139.627, 35.601, 139.619), true);
  // Same-bank Shinjuku <-> Shibuya
  assert.equal(crossesMajorBarrierRiver(35.6896, 139.7006, 35.658, 139.7016), false);

  const base = pyTokyoMorning.cells.slice(0, 12).map((c): ComputedCell => ({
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

  const res7 = aggregateCellsToRes7(base, pyTokyoMorning.meta.regression);
  assert.ok(res7.length > 0 && res7.every((c) => Boolean(c.land_use)));

  const res9 = refineViewportCellsToRes9(
    base,
    { west: 139.0, east: 140.5, south: 35.0, north: 36.2 },
    [{ name: base[0].nearest_station, lat: base[0].lat, lng: base[0].lng }],
    pyTokyoMorning.meta.regression
  );
  assert.ok(res9.length > 0 && res9.every((c) => Boolean(c.land_use)));
});

test("address normalization & L01 address coverage", () => {
  assert.equal(normalizeChomeDigits("笹塚一丁目"), "笹塚1丁目");
  assert.equal(normalizeChomeDigits("東三丁目"), "東3丁目");
  assert.equal(normalizeChomeDigits("南十二丁目"), "南12丁目");

  const directCells = pyTokyoMorning.cells.filter((c) => !c.is_interpolated);
  const interpCells = pyTokyoMorning.cells.filter((c) => c.is_interpolated);
  const withAddr = directCells.filter((c) => typeof c.address === "string" && c.address.length > 0);

  assert.ok(
    withAddr.length / Math.max(1, directCells.length) > 0.95,
    `expected >95% direct L01 cells to have address, got ${withAddr.length}/${directCells.length}`
  );
  assert.ok(
    withAddr.every((c) => !c.address!.startsWith("東京都") && !/\d+番/.test(c.address!)),
    "normalized addresses should strip prefecture prefix and lot numbers"
  );
  assert.ok(
    interpCells.every((c) => c.address === null || c.address === undefined),
    "interpolated cells should have null address for GSI fallback"
  );
});
