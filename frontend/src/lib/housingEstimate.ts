import type { StationMarketStat } from "./dataProvider/types";

export interface HousingCostEstimate {
  condoUnitMan: number; // 万円/㎡
  condo65Man: number;   // 万円 (65㎡ 中古マンション目安総額)
  rent1RMan: number;    // 万円/月 (25㎡ 1R 推計家賃)
  rent2LDKMan: number;  // 万円/月 (55㎡ 2LDK 推計家賃)
  houseMedianMan: number | null; // 万円 (REINFOLIB 戸建中央値がある場合)
  source: "reinfolib" | "land_price";
  sampleCount: number;
}

/**
 * Estimate 65㎡ used condo total price and 1R / 2LDK monthly rents.
 * Uses real REINFOLIB station condo median unit price when sample count >= 3,
 * otherwise falls back to a calibrated Greater Tokyo land-price conversion model.
 */
export function estimateHousingCosts(
  landPriceYenPerSqm: number,
  stat?: StationMarketStat
): HousingCostEstimate {
  const safeLand = Math.max(20_000, Number.isFinite(landPriceYenPerSqm) ? landPriceYenPerSqm : 200_000);

  let unitSqm: number;
  let source: "reinfolib" | "land_price";
  let sampleCount = 0;

  if (stat?.condo_unit_jpy && stat.condo_unit_jpy > 100_000 && (stat.condo_n ?? 0) >= 3) {
    unitSqm = stat.condo_unit_jpy;
    source = "reinfolib";
    sampleCount = stat.condo_n ?? 0;
  } else {
    unitSqm = Math.round(
      Math.min(2_400_000, Math.max(240_000, 180_000 + safeLand * 0.92)) / 1000
    ) * 1000;
    source = "land_price";
    sampleCount = stat?.condo_n ?? 0;
  }

  const condoUnitMan = Math.round(unitSqm / 10_000);
  const condo65Man = Math.round((unitSqm * 65) / 10_000);

  // Calibrated gross rental yields (higher price tier -> slightly lower yield)
  const tierFactor = Math.max(0, Math.min(1, (unitSqm - 350_000) / 1_450_000));
  const yield1R = 0.056 - 0.012 * tierFactor;     // 4.4% .. 5.6%
  const yield2LDK = 0.05 - 0.01 * tierFactor;     // 4.0% .. 5.0%

  const rent1RMan = Math.max(3.5, Math.round(((unitSqm * 25 * yield1R) / 12 / 10_000) * 10) / 10);
  const rent2LDKMan = Math.max(6.0, Math.round(((unitSqm * 55 * yield2LDK) / 12 / 10_000) * 10) / 10);

  const houseMedianMan =
    stat?.house_median_jpy && (stat.house_n ?? 0) >= 3
      ? Math.round(stat.house_median_jpy / 10_000)
      : null;

  return {
    condoUnitMan,
    condo65Man,
    rent1RMan,
    rent2LDKMan,
    houseMedianMan,
    source,
    sampleCount,
  };
}
