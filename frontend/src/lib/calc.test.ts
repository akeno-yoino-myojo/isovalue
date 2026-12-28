import assert from "node:assert/strict";
import test from "node:test";
import { latLngToCell } from "h3-js";
import {
  applyTimelineYear,
  computeBusRouteEffectiveTime,
  fitLogLinearRegression,
  getCellTrajectory,
  haversineMeters,
  runPlannerSimulation,
} from "./calc.ts";
import { buildPortalLinks, normalizeStationLabel } from "./portalLinks.ts";
import type {
  BusRouteConfig,
  ComputedCell,
  TimelineDataset,
  TransitLine,
} from "./dataProvider/types.ts";

function makeCell(overrides: Partial<ComputedCell> = {}): ComputedCell {
  return {
    h3_index: "872f5a304ffffff",
    lat: 35.6812,
    lng: 139.7671,
    nearest_station: "テスト駅A",
    line_ids: ["line_a"],
    land_price: 500_000,
    t_walk: 20,
    t_wait: 5,
    t_ride: 25,
    t_transfer: 0,
    transfer_count: 0,
    t_eff: 50,
    theoretical_price: 500_000,
    undervalued_score: 0,
    sample_transactions: [],
    t_transfer_adj: 0,
    t_eff_adj: 50,
    theoretical_price_adj: 500_000,
    undervalued_score_adj: 0,
    is_affected: false,
    t_eff_sim: 50,
    delta_t_eff: 0,
    delta_t_wait: 0,
    delta_t_ride: 0,
    price_lift_pct: 0,
    theoretical_price_sim: 500_000,
    estimated_land_value_delta_jpy: 0,
    ...overrides,
  };
}

const mockLine: TransitLine = {
  id: "line_a",
  name: "テスト線",
  operator: "テスト鉄道",
  freq_morning: 12,
  freq_daytime: 8,
  color: "#00B261",
  station_count: 2,
  coordinates: [
    [139.7671, 35.6812],
    [139.74, 35.68],
  ],
  stations: [
    {
      name: "テスト駅A",
      lat: 35.6812,
      lng: 139.7671,
      is_express_stop: false,
      default_express_saving_min: 8,
    },
    {
      name: "ハブ駅B",
      lat: 35.68,
      lng: 139.74,
      is_express_stop: true,
      default_express_saving_min: 0,
    },
  ],
};

test("haversineMeters computes Tokyo to Shinjuku distance (~6.0 km)", () => {
  const d = haversineMeters(35.6812, 139.7671, 35.6896, 139.7006);
  assert.ok(d > 5900 && d < 6200, `Expected ~6070m, got ${d}`);
});

test("computeBusRouteEffectiveTime applies exact formula and enforces 800m catchment", () => {
  const cellNear = makeCell({
    h3_index: "872f5a304ffffff",
    lat: 35.75,
    lng: 139.8,
  });
  const cellFar = makeCell({
    h3_index: "872f5a000ffffff",
    lat: 35.9,
    lng: 140.1,
  });

  // Stop 0 right at cellNear, terminal stop 1 ~1.11km south at hubStation
  const route: BusRouteConfig = {
    id: "bus1",
    name: "テストフィーダーバス",
    color: "#f59e0b",
    enabled: true,
    hubStation: "ハブ駅B",
    freqPerHour: 6, // 30 / 6 = 5 min wait
    speedKmh: 15,   // 250 m/min
    transferMin: 5,
    stops: [
      { lat: 35.75, lng: 139.8 },
      { lat: 35.74, lng: 139.8, snappedStation: "ハブ駅B" },
    ],
  };

  const stationRailTimes = { ハブ駅B: 18.0 };
  const nearRes = computeBusRouteEffectiveTime(cellNear, route, stationRailTimes, 0);
  assert.ok(nearRes !== null);
  const expectedRide = haversineMeters(35.75, 139.8, 35.74, 139.8) / 250;
  const expectedTotal = 0 + 5 + expectedRide + 5 + 18;
  assert.ok(
    Math.abs(nearRes.t_eff_bus - expectedTotal) < 0.2,
    `Expected ~${expectedTotal.toFixed(1)}, got ${nearRes.t_eff_bus}`
  );

  const farRes = computeBusRouteEffectiveTime(cellFar, route, stationRailTimes, 0);
  assert.equal(farRes, null, "Cell outside 800m catchment must return null");

  // Verify dynamic H3 resolution matching (Res 8 & Res 9)
  for (const res of [7, 8, 9] as const) {
    const h3Idx = latLngToCell(35.75, 139.8, res);
    const dynamicRes = computeBusRouteEffectiveTime(
      { h3_index: h3Idx, lat: 35.75, lng: 139.8 },
      route,
      stationRailTimes,
      0
    );
    assert.ok(dynamicRes !== null, `Expected Res-${res} cell containing stop to match dynamically`);
  }
});

test("runPlannerSimulation updates only improved cells for bus routes and express toggles", () => {
  const reg = { alpha: 14.0, beta: -0.025, r2: 0.7 };
  const expressCell = makeCell({
    h3_index: "872f5a304ffffff",
    nearest_station: "テスト駅A",
    line_ids: ["line_a"],
    t_eff_adj: 45,
    theoretical_price_adj: 500_000,
  });
  const busCell = makeCell({
    h3_index: "872f5a305ffffff",
    lat: 35.75,
    lng: 139.8,
    nearest_station: "遠い駅",
    line_ids: ["other_line"],
    t_eff_adj: 55,
    theoretical_price_adj: 400_000,
  });
  const unaffectedCell = makeCell({
    h3_index: "872f5a306ffffff",
    lat: 35.4,
    lng: 139.5,
    nearest_station: "関係ない駅",
    line_ids: ["other_line"],
    t_eff_adj: 40,
    theoretical_price_adj: 450_000,
  });

  const busRoute: BusRouteConfig = {
    id: "bus_test",
    name: "新規循環バス",
    color: "#f59e0b",
    enabled: true,
    hubStation: "ハブ駅B",
    freqPerHour: 6,
    speedKmh: 15,
    transferMin: 5,
    stops: [
      { lat: 35.75, lng: 139.8 },
      { lat: 35.74, lng: 139.8, snappedStation: "ハブ駅B" },
    ],
  };

  const sim = runPlannerSimulation({
    cells: [expressCell, busCell, unaffectedCell],
    regression: reg,
    line: mockLine,
    timeslot: "morning",
    newFreq: 12, // no freq change
    deltaRideMin: 0,
    stationExpressOverrides: { テスト駅A: 8 },
    busRoutes: [busRoute],
    stationRailTimes: { ハブ駅B: 18 },
  });

  assert.equal(sim.expressStationCount, 1);
  assert.equal(sim.railAffectedCellCount, 1);
  assert.equal(sim.busAffectedCellCount, 1);
  assert.equal(sim.affectedCellCount, 2);

  const cExp = sim.simulatedCells.find((c) => c.h3_index === expressCell.h3_index)!;
  assert.equal(cExp.improvement_source, "rail");
  assert.equal(cExp.t_eff_sim, 37);
  const expectedLift = (Math.exp(reg.beta * -8) - 1) * 100;
  assert.ok(Math.abs(cExp.price_lift_pct - expectedLift) < 0.05);

  const cBus = sim.simulatedCells.find((c) => c.h3_index === busCell.h3_index)!;
  assert.equal(cBus.improvement_source, "bus");
  assert.equal(cBus.bus_route_name, "新規循環バス");
  assert.ok(cBus.t_eff_sim < 55);

  const cNone = sim.simulatedCells.find((c) => c.h3_index === unaffectedCell.h3_index)!;
  assert.equal(cNone.improvement_source, "none");
  assert.equal(cNone.is_affected, false);
});

test("applyTimelineYear and getCellTrajectory compute baseline deltas accurately", () => {
  const cell = makeCell({ h3_index: "h3_1", land_price: 250_000, t_eff: 40 });
  const timeline: TimelineDataset = {
    dest_id: "tokyo",
    years: [2016, 2020, 2023, 2026],
    events: [],
    regressions: {
      "2016": { alpha: 13.8, beta: -0.025, r2: 0.7 },
      "2020": { alpha: 13.9, beta: -0.025, r2: 0.7 },
      "2023": { alpha: 14.0, beta: -0.025, r2: 0.7 },
      "2026": { alpha: 14.1, beta: -0.025, r2: 0.7 },
    },
    series: {
      h3_1: {
        p: [200_000, 210_000, 220_000, 250_000],
        t: [50, 49, 41, 40],
      },
    },
    isochrones_by_year: {},
  };

  const { cells: proj } = applyTimelineYear([cell], timeline, 2026, 2016, true, 5);
  assert.equal(proj[0].land_price, 250_000);
  assert.equal(proj[0].t_eff_adj, 40);
  assert.equal(proj[0].timeline_price_delta_pct, 25.0);
  assert.equal(proj[0].timeline_teff_delta_min, -10.0);

  const trail = getCellTrajectory("h3_1", timeline, 2023);
  assert.equal(trail.length, 3);
  assert.equal(trail[2].year, 2023);
  assert.equal(trail[2].t_eff, 41);
  assert.equal(trail[2].price_man, 22);

  const ols = fitLogLinearRegression([
    { t_eff: 20, land_price: Math.exp(14 - 0.02 * 20) },
    { t_eff: 40, land_price: Math.exp(14 - 0.02 * 40) },
    { t_eff: 60, land_price: Math.exp(14 - 0.02 * 60) },
  ]);
  assert.ok(Math.abs(ols.beta + 0.02) < 0.0005);
  assert.ok(ols.r2 > 0.999);
});

test("buildPortalLinks generates dynamic station URLs for all 3 portals and categories", () => {
  assert.equal(normalizeStationLabel("北千住駅 "), "北千住");
  const rent = buildPortalLinks("北千住", "rent");
  assert.equal(rent.length, 3);
  assert.equal(
    rent[0].url,
    "https://suumo.jp/jj/chintai/ichiran/FR301FC001/?ar=030&bs=040&fw=%E5%8C%97%E5%8D%83%E4%BD%8F"
  );
  assert.ok(rent[1].url.includes("site%3Aathome.co.jp"));
  assert.ok(rent[2].url.includes("site%3Ahomes.co.jp"));

  const condo = buildPortalLinks("久喜駅", "condo");
  assert.ok(condo[0].url.includes("bs=011"));
  assert.ok(condo[0].url.includes(encodeURIComponent("久喜")));

  const house = buildPortalLinks("蕨", "house_land");
  assert.ok(house[0].url.includes("bs=021"));
  assert.ok(house[0].url.includes(encodeURIComponent("蕨")));
});

test("runPlannerSimulation supports proportional targetSpeedKmh and universal stationInterventions", () => {
  const line: TransitLine = {
    id: "line_speed",
    name: "テスト高速線",
    operator: "テスト電鉄",
    freq_morning: 12,
    freq_daytime: 6,
    speed_kmh: 40,
    color: "#0055aa",
    station_count: 3,
    coordinates: [],
    stations: [
      { name: "駅A", lat: 35.7, lng: 139.7, is_express_stop: false, default_express_saving_min: 4 },
      { name: "駅B", lat: 35.71, lng: 139.71, is_express_stop: true, default_express_saving_min: 0 },
      { name: "駅C", lat: 35.72, lng: 139.72, is_express_stop: false, default_express_saving_min: 6 },
    ],
  };

  const cells = [
    makeCell({
      h3_index: "c_a",
      nearest_station: "駅A",
      line_ids: ["line_speed"],
      t_walk: 10,
      t_ride: 20,
      t_eff: 35,
      t_eff_adj: 35,
      t_eff_sim: 35,
    }),
    makeCell({
      h3_index: "c_b",
      nearest_station: "駅B",
      line_ids: ["line_speed"],
      t_walk: 6,
      t_ride: 10,
      t_eff: 21,
      t_eff_adj: 21,
      t_eff_sim: 21,
    }),
    makeCell({
      h3_index: "c_c",
      nearest_station: "駅C",
      line_ids: ["other_line"],
      t_walk: 5,
      t_ride: 15,
      t_eff: 25,
      t_eff_adj: 25,
      t_eff_sim: 25,
    }),
  ];

  // Speed 40 -> 50 km/h => ratio 0.8 => -20% ride time (駅A -4.0m, 駅B -2.0m)
  // Plus stationInterventions: 駅A access -3m, 駅B transfer -2m, 駅C express -4m
  const summary = runPlannerSimulation({
    cells,
    regression: { alpha: 14, beta: -0.025, r2: 0.7 },
    line,
    timeslot: "morning",
    newFreq: 12,
    deltaRideMin: 0,
    targetSpeedKmh: 50,
    stationInterventions: {
      駅A: { type: "access", savingMin: 3 },
      駅B: { type: "transfer", savingMin: 2 },
      駅C: { type: "express", savingMin: 4 },
    },
  });

  const cA = summary.simulatedCells.find((c) => c.h3_index === "c_a")!;
  const cB = summary.simulatedCells.find((c) => c.h3_index === "c_b")!;
  const cC = summary.simulatedCells.find((c) => c.h3_index === "c_c")!;
  assert.equal(cA.delta_t_eff, -7.0); // -4 speed -3 access
  assert.equal(cA.intervention_type, "access");
  assert.equal(cB.delta_t_eff, -4.0); // -2 speed -2 transfer
  assert.equal(cB.intervention_type, "transfer");
  assert.equal(cC.delta_t_eff, -4.0); // -4 express
  assert.equal(cC.intervention_type, "express");
  assert.equal(summary.affectedCellCount, 3);
});

test("runPlannerSimulation computes transparent economic KPIs (beneficiaryPop, timeBenefit, taxRevenue)", () => {
  const cell = makeCell({
    h3_index: "882f5a304ffffff",
    nearest_station: "テスト駅A",
    line_ids: ["line_a"],
    pop: 10_000,
    work_pct: 65,
    t_wait: 5,
    t_ride: 20,
    t_eff: 45,
    t_eff_adj: 45,
    theoretical_price_adj: 500_000,
  });

  // Increase frequency from 12 to 24 trains/hr => deltaWait = 30/24 - 30/12 = -1.25 min
  const summary = runPlannerSimulation({
    cells: [cell],
    regression: { alpha: 14, beta: -0.025, r2: 0.7 },
    line: mockLine,
    timeslot: "morning",
    newFreq: 24,
    deltaRideMin: 0,
  });

  assert.equal(summary.beneficiaryPop, 10_000);
  // workingPop=6500 * 0.55 = 3575 commuters * 2 * 240 * 1.2 * 40 yen/min ≈ 82.37M yen ≈ 0.8 oku/yr
  assert.ok(summary.annualTimeBenefitOkuJpy > 0, `Expected > 0, got ${summary.annualTimeBenefitOkuJpy}`);
  assert.ok(summary.totalValueImpactOkuJpy > 0, `Expected > 0, got ${summary.totalValueImpactOkuJpy}`);
  const expectedTax = Number((summary.totalValueImpactOkuJpy * 0.7 * 0.014).toFixed(2));
  assert.ok(
    Math.abs(summary.annualTaxRevenueOkuJpy - expectedTax) <= 0.02,
    `Expected tax ~${expectedTax}, got ${summary.annualTaxRevenueOkuJpy}`
  );
  const simCell = summary.simulatedCells[0];
  assert.ok((simCell.annual_time_benefit_man_jpy ?? 0) > 0);
  assert.ok((simCell.area_value_impact_oku_jpy ?? 0) > 0);
});
