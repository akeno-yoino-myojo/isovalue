export type RGBA = [number, number, number, number];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpStops(
  t: number,
  stops: Array<{ p: number; c: [number, number, number] }>,
  alpha: number
): RGBA {
  const ct = clamp(t, 0, 1);
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (ct >= a.p && ct <= b.p) {
      const local = (ct - a.p) / (b.p - a.p || 1);
      return [
        Math.round(lerp(a.c[0], b.c[0], local)),
        Math.round(lerp(a.c[1], b.c[1], local)),
        Math.round(lerp(a.c[2], b.c[2], local)),
        alpha,
      ];
    }
  }
  const last = stops[stops.length - 1].c;
  return [last[0], last[1], last[2], alpha];
}

/** Diverging cartographic scale: -45% (muted crimson) -> 0% (slate) -> +45% (teal) */
export function getUndervaluedColor(
  score: number,
  isDark = false,
  alphaScale = 1,
  isMatched = true
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const alpha = Math.round((isDark ? 150 : 190) * alphaScale);
  const t = (clamp(score, -45, 45) + 45) / 90;
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [225, 83, 112] },   // muted rose
        { p: 0.25, c: [217, 139, 54] },  // ochre
        { p: 0.5, c: [100, 116, 139] },  // slate-500
        { p: 0.75, c: [45, 190, 175] },  // muted teal
        { p: 1.0, c: [56, 189, 248] },   // calm sky blue
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [159, 18, 57] },
      { p: 0.25, c: [217, 119, 6] },
      { p: 0.5, c: [203, 213, 225] },
      { p: 0.75, c: [13, 148, 136] },
      { p: 1.0, c: [15, 76, 92] },
    ],
    alpha
  );
}

/** Sequential cartographic scale for T_eff */
export function getTeffColor(
  tEff: number,
  isDark = false,
  alphaScale = 1,
  isMatched = true
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const alpha = Math.round((isDark ? 150 : 190) * alphaScale);
  const t = clamp((tEff - 12) / 73, 0, 1);
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [56, 189, 248] },
        { p: 0.34, c: [45, 190, 175] },
        { p: 0.64, c: [234, 179, 85] },
        { p: 0.86, c: [214, 102, 82] },
        { p: 1.0, c: [120, 74, 88] },
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [15, 118, 110] },
      { p: 0.32, c: [45, 155, 128] },
      { p: 0.62, c: [217, 160, 62] },
      { p: 0.84, c: [185, 78, 52] },
      { p: 1.0, c: [100, 48, 58] },
    ],
    alpha
  );
}

/** Log-scaled cartographic palette for land price (no purple/violet). */
export function getLandPriceColor(
  price: number,
  isDark = false,
  alphaScale = 1,
  isMatched = true
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const alpha = Math.round((isDark ? 154 : 194) * alphaScale);
  const logMin = Math.log(100_000);
  const logMax = Math.log(3_200_000);
  const t = clamp((Math.log(Math.max(price, 80_000)) - logMin) / (logMax - logMin), 0, 1);
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [51, 80, 108] },
        { p: 0.32, c: [56, 150, 182] },
        { p: 0.62, c: [125, 196, 224] },
        { p: 0.82, c: [234, 168, 76] },
        { p: 1.0, c: [235, 96, 118] },
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [219, 234, 240] },
      { p: 0.28, c: [125, 175, 194] },
      { p: 0.56, c: [30, 58, 95] },
      { p: 0.8, c: [180, 83, 9] },
      { p: 1.0, c: [136, 19, 55] },
    ],
    alpha
  );
}

/**
 * Budget-search mode: matched cells are colored so shorter T_eff is vivid & bright;
 * out-of-range cells drop to ultra-low opacity (~0.08).
 */
export function getBudgetFastestColor(
  tEff: number,
  minT: number,
  maxT: number,
  isMatched: boolean,
  isDark = false,
  alphaScale = 1
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const span = Math.max(8, maxT - minT);
  const t = clamp((tEff - minT) / span, 0, 1);
  // Invert so faster = higher vivid intensity
  const alpha = Math.round(lerp(isDark ? 205 : 225, isDark ? 120 : 145, t) * alphaScale);
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [56, 189, 248] },   // fastest: bright sky
        { p: 0.28, c: [45, 212, 191] },  // vivid teal
        { p: 0.62, c: [100, 116, 139] }, // slate
        { p: 1.0, c: [71, 85, 105] },    // muted slate
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [13, 148, 136] },   // fastest: crisp emerald-teal
      { p: 0.3, c: [30, 58, 95] },     // deep navy
      { p: 0.65, c: [100, 116, 139] }, // slate
      { p: 1.0, c: [203, 213, 225] },  // soft gray
    ],
    alpha
  );
}

/**
 * Time-search mode: matched cells are colored so cheaper land price is vivid & bright;
 * out-of-range cells drop to ultra-low opacity (~0.08).
 */
export function getTimeCheapestColor(
  landPrice: number,
  minP: number,
  maxP: number,
  isMatched: boolean,
  isDark = false,
  alphaScale = 1
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const logMin = Math.log(Math.max(20_000, minP));
  const logMax = Math.log(Math.max(minP + 10_000, maxP));
  const t = clamp((Math.log(Math.max(20_000, landPrice)) - logMin) / (logMax - logMin), 0, 1);
  const alpha = Math.round(lerp(isDark ? 205 : 225, isDark ? 125 : 145, t) * alphaScale);
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [45, 212, 191] },   // cheapest: vivid teal
        { p: 0.32, c: [56, 189, 248] },  // sky
        { p: 0.68, c: [234, 179, 85] },  // amber
        { p: 1.0, c: [225, 83, 112] },   // muted rose
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [15, 118, 110] },   // cheapest: deep teal
      { p: 0.35, c: [13, 148, 136] },  // teal
      { p: 0.7, c: [217, 119, 6] },    // amber
      { p: 1.0, c: [159, 18, 57] },    // crimson
    ],
    alpha
  );
}

/** Planner mode simulation color scale for price lift %. */
export function getSimulationLiftColor(
  liftPct: number,
  isAffected: boolean,
  isDark = false
): RGBA {
  if (!isAffected) {
    return isDark ? [51, 65, 85, 55] : [203, 213, 225, 85];
  }
  if (Math.abs(liftPct) < 0.05) {
    return isDark ? [100, 116, 139, 105] : [148, 163, 184, 130];
  }
  const alpha = isDark ? 168 : 210;
  if (liftPct > 0) {
    const t = clamp(liftPct / 28, 0, 1);
    return isDark
      ? lerpStops(
          t,
          [
            { p: 0.0, c: [56, 189, 248] },
            { p: 0.5, c: [45, 212, 191] },
            { p: 1.0, c: [252, 211, 77] },
          ],
          alpha
        )
      : lerpStops(
          t,
          [
            { p: 0.0, c: [56, 130, 160] },
            { p: 0.48, c: [13, 148, 136] },
            { p: 1.0, c: [15, 76, 92] },
          ],
          alpha
        );
  }
  const t = clamp(Math.abs(liftPct) / 28, 0, 1);
  return isDark
    ? lerpStops(
        t,
        [
          { p: 0.0, c: [251, 191, 36] },
          { p: 1.0, c: [244, 114, 132] },
        ],
        alpha
      )
    : lerpStops(
        t,
        [
          { p: 0.0, c: [217, 119, 6] },
          { p: 1.0, c: [159, 18, 57] },
        ],
        alpha
      );
}

export function getTimelinePriceDeltaColor(deltaPct: number, isDark = false): RGBA {
  const alpha = isDark ? 148 : 192;
  const t = (clamp(deltaPct, -10, 35) + 10) / 45;
  return isDark
    ? lerpStops(
        t,
        [
          { p: 0.0, c: [244, 114, 132] },
          { p: 0.22, c: [100, 116, 139] },
          { p: 0.58, c: [45, 212, 191] },
          { p: 1.0, c: [56, 189, 248] },
        ],
        alpha
      )
    : lerpStops(
        t,
        [
          { p: 0.0, c: [159, 18, 57] },
          { p: 0.22, c: [203, 213, 225] },
          { p: 0.58, c: [13, 148, 136] },
          { p: 1.0, c: [30, 58, 95] },
        ],
        alpha
      );
}

export function getTimelineTeffDeltaColor(deltaMin: number, isDark = false): RGBA {
  const alpha = isDark ? 148 : 192;
  const t = clamp((-deltaMin + 2) / 14, 0, 1);
  return isDark
    ? lerpStops(
        t,
        [
          { p: 0.0, c: [244, 114, 132] },
          { p: 0.14, c: [100, 116, 139] },
          { p: 0.55, c: [45, 212, 191] },
          { p: 1.0, c: [56, 189, 248] },
        ],
        alpha
      )
    : lerpStops(
        t,
        [
          { p: 0.0, c: [159, 18, 57] },
          { p: 0.14, c: [203, 213, 225] },
          { p: 0.55, c: [13, 148, 136] },
          { p: 1.0, c: [30, 58, 95] },
        ],
        alpha
      );
}

export function getIsochroneColor(minutes: number, isDark = false): RGBA {
  if (isDark) {
    switch (minutes) {
      case 15:
        return [241, 245, 249, 235]; // bright slate-100
      case 30:
        return [94, 234, 212, 225];  // teal-300
      case 45:
        return [252, 211, 77, 220];  // amber-300
      case 60:
      default:
        return [253, 164, 175, 215]; // rose-300
    }
  }
  switch (minutes) {
    case 15:
      return [30, 58, 95, 225];   // deep navy
    case 30:
      return [15, 118, 110, 215]; // teal-700
    case 45:
      return [180, 83, 9, 205];   // amber-700
    case 60:
    default:
      return [159, 18, 57, 195];  // muted crimson
  }
}

export function hexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace("#", "");
  if (cleaned.length !== 6) return [100, 116, 139];
  const n = parseInt(cleaned, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Lift very dark railway colors (e.g. navy #000088) so highlighted corridors
 * remain crisply legible on the Dark Matter basemap.
 */
export function ensureDarkVisibleRgb(rgb: [number, number, number]): [number, number, number] {
  const [r, g, b] = rgb;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum >= 0.16) return rgb;
  const lift = Math.min(0.68, (0.34 - lum) * 2.1);
  return [
    Math.round(r + (226 - r) * lift),
    Math.round(g + (232 - g) * lift),
    Math.round(b + (240 - b) * lift),
  ];
}

export function formatManYenPerSqm(priceJpy: number): string {
  const man = priceJpy / 10_000;
  return `${man >= 100 ? man.toFixed(0) : man.toFixed(1)}`;
}

export function formatPriceYen(priceJpy: number): string {
  if (priceJpy >= 100_000_000) {
    return `${(priceJpy / 100_000_000).toFixed(2)}億円`;
  }
  return `${Math.round(priceJpy / 10_000).toLocaleString("ja-JP")}万円`;
}

export function formatOkuYen(oku: number): string {
  const sign = oku > 0 ? "+" : "";
  if (Math.abs(oku) >= 10_000) {
    return `${sign}${(oku / 10_000).toFixed(2)}兆円`;
  }
  return `${sign}${oku.toLocaleString("ja-JP", { maximumFractionDigits: 1 })}億円`;
}

export const FLOOD_RANK_LABELS = [
  "浸水想定なし",
  "0.5m未満",
  "0.5〜3.0m",
  "3.0〜5.0m",
  "5.0〜10.0m",
  "10.0m以上",
] as const;

export function getPopDensityColor(
  popDensity: number,
  isDark = false,
  alphaScale = 1,
  isMatched = true
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const alpha = Math.round((isDark ? 158 : 196) * alphaScale);
  const t = clamp(popDensity / 25_000, 0, 1);
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [30, 41, 59] },
        { p: 0.25, c: [14, 116, 144] },
        { p: 0.55, c: [45, 212, 191] },
        { p: 0.8, c: [251, 191, 36] },
        { p: 1.0, c: [244, 63, 94] },
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [226, 232, 240] },
      { p: 0.25, c: [125, 190, 210] },
      { p: 0.55, c: [13, 148, 136] },
      { p: 0.8, c: [217, 119, 6] },
      { p: 1.0, c: [159, 18, 57] },
    ],
    alpha
  );
}

/** Diverging scale for 2025->2040 population change (-25% rose -> 0% slate -> +15% teal/sky). */
export function getPopChangeColor(
  changePct: number,
  isDark = false,
  alphaScale = 1,
  isMatched = true
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const alpha = Math.round((isDark ? 158 : 196) * alphaScale);
  const t = (clamp(changePct, -25, 15) + 25) / 40;
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [225, 83, 112] },
        { p: 0.45, c: [217, 139, 54] },
        { p: 0.625, c: [100, 116, 139] },
        { p: 0.82, c: [45, 212, 191] },
        { p: 1.0, c: [56, 189, 248] },
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [159, 18, 57] },
      { p: 0.4, c: [217, 119, 6] },
      { p: 0.625, c: [203, 213, 225] },
      { p: 0.82, c: [13, 148, 136] },
      { p: 1.0, c: [30, 58, 95] },
    ],
    alpha
  );
}

export function getElderlyPctColor(
  oldPct: number,
  isDark = false,
  alphaScale = 1,
  isMatched = true
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  const alpha = Math.round((isDark ? 158 : 196) * alphaScale);
  const t = clamp((oldPct - 12) / 28, 0, 1);
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [45, 212, 191] },
        { p: 0.4, c: [56, 189, 248] },
        { p: 0.72, c: [251, 191, 36] },
        { p: 1.0, c: [244, 63, 94] },
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [15, 118, 110] },
      { p: 0.4, c: [125, 175, 194] },
      { p: 0.72, c: [217, 119, 6] },
      { p: 1.0, c: [159, 18, 57] },
    ],
    alpha
  );
}

export function getElevationColor(
  elevM: number | null | undefined,
  isDark = false,
  alphaScale = 1,
  isMatched = true
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(20 * alphaScale)]
      : [100, 116, 139, Math.round(20 * alphaScale)];
  }
  if (elevM === null || elevM === undefined || !Number.isFinite(elevM)) {
    return isDark ? [51, 65, 85, 65] : [203, 213, 225, 80];
  }
  const alpha = Math.round((isDark ? 158 : 196) * alphaScale);
  const t = clamp(elevM / 55, 0, 1);
  if (isDark) {
    return lerpStops(
      t,
      [
        { p: 0.0, c: [30, 64, 108] },   // low-lying coastal/river plain
        { p: 0.25, c: [14, 116, 144] },
        { p: 0.55, c: [45, 190, 175] },
        { p: 0.82, c: [217, 168, 76] },
        { p: 1.0, c: [180, 120, 68] },  // upland plateau
      ],
      alpha
    );
  }
  return lerpStops(
    t,
    [
      { p: 0.0, c: [147, 197, 218] },  // low-lying
      { p: 0.25, c: [100, 165, 190] },
      { p: 0.55, c: [120, 175, 140] },
      { p: 0.82, c: [217, 165, 92] },
      { p: 1.0, c: [146, 94, 52] },    // upland plateau
    ],
    alpha
  );
}

/** Matches official GSI Flood Hazard Depth L2 palette (0 = no flood risk). */
export function getFloodRiskColor(
  rank: number | undefined,
  isDark = false,
  alphaScale = 1,
  isMatched = true
): RGBA {
  if (!isMatched) {
    return isDark
      ? [148, 163, 184, Math.round(18 * alphaScale)]
      : [100, 116, 139, Math.round(18 * alphaScale)];
  }
  const r = Math.max(0, Math.min(5, Math.round(rank ?? 0)));
  if (r === 0) {
    return isDark
      ? [51, 65, 85, Math.round(52 * alphaScale)]
      : [226, 232, 240, Math.round(80 * alphaScale)];
  }
  const alpha = Math.round((isDark ? 175 : 210) * alphaScale);
  const palette: Array<[number, number, number]> = [
    [226, 232, 240], // unused 0
    [247, 245, 120], // 1: <0.5m
    [253, 196, 110], // 2: 0.5-3.0m
    [248, 138, 118], // 3: 3.0-5.0m
    [225, 76, 90],   // 4: 5.0-10.0m
    [190, 56, 130],  // 5: >=10.0m
  ];
  const c = palette[r];
  return [c[0], c[1], c[2], alpha];
}

export function getPlannerMetricColor(
  cell: {
    is_affected: boolean;
    price_lift_pct: number;
    delta_t_eff: number;
    area_value_impact_oku_jpy?: number;
    annual_time_benefit_man_jpy?: number;
    pop?: number;
    pop_d?: number;
    elev?: number | null;
    flood?: number;
  },
  metric:
    | "price_lift_pct"
    | "area_value_impact"
    | "time_benefit"
    | "beneficiary_pop"
    | "delta_teff"
    | "pop_density"
    | "flood_risk"
    | "elevation",
  isDark = false
): RGBA {
  if (metric === "pop_density") return getPopDensityColor(cell.pop_d ?? 0, isDark, 1, true);
  if (metric === "flood_risk") return getFloodRiskColor(cell.flood, isDark, 1, true);
  if (metric === "elevation") return getElevationColor(cell.elev, isDark, 1, true);
  if (metric === "beneficiary_pop") {
    if (!cell.is_affected || cell.delta_t_eff >= -0.05) {
      return isDark ? [51, 65, 85, 50] : [203, 213, 225, 80];
    }
    return getPopDensityColor(cell.pop_d ?? 0, isDark, 1, true);
  }
  if (!cell.is_affected) {
    return isDark ? [51, 65, 85, 55] : [203, 213, 225, 85];
  }
  if (metric === "delta_teff") {
    const saved = -cell.delta_t_eff;
    const t = clamp((saved + 2) / 14, 0, 1);
    const alpha = isDark ? 175 : 212;
    return isDark
      ? lerpStops(
          t,
          [
            { p: 0.0, c: [244, 114, 132] },
            { p: 0.14, c: [100, 116, 139] },
            { p: 0.55, c: [45, 212, 191] },
            { p: 1.0, c: [56, 189, 248] },
          ],
          alpha
        )
      : lerpStops(
          t,
          [
            { p: 0.0, c: [159, 18, 57] },
            { p: 0.14, c: [203, 213, 225] },
            { p: 0.55, c: [13, 148, 136] },
            { p: 1.0, c: [30, 58, 95] },
          ],
          alpha
        );
  }
  if (metric === "area_value_impact") {
    const v = cell.area_value_impact_oku_jpy ?? 0;
    const alpha = isDark ? 175 : 212;
    if (Math.abs(v) < 0.05) return isDark ? [100, 116, 139, 100] : [148, 163, 184, 125];
    const t = clamp(Math.abs(v) / 80, 0, 1);
    return v > 0
      ? lerpStops(
          t,
          isDark
            ? [
                { p: 0.0, c: [56, 189, 248] },
                { p: 0.55, c: [45, 212, 191] },
                { p: 1.0, c: [252, 211, 77] },
              ]
            : [
                { p: 0.0, c: [96, 155, 180] },
                { p: 0.55, c: [13, 148, 136] },
                { p: 1.0, c: [15, 76, 92] },
              ],
          alpha
        )
      : lerpStops(
          t,
          isDark
            ? [
                { p: 0.0, c: [251, 191, 36] },
                { p: 1.0, c: [244, 114, 132] },
              ]
            : [
                { p: 0.0, c: [217, 119, 6] },
                { p: 1.0, c: [159, 18, 57] },
              ],
          alpha
        );
  }
  if (metric === "time_benefit") {
    const v = cell.annual_time_benefit_man_jpy ?? 0;
    const alpha = isDark ? 175 : 212;
    if (Math.abs(v) < 10) return isDark ? [100, 116, 139, 100] : [148, 163, 184, 125];
    const t = clamp(Math.abs(v) / 12_000, 0, 1);
    return v > 0
      ? lerpStops(
          t,
          isDark
            ? [
                { p: 0.0, c: [56, 189, 248] },
                { p: 0.5, c: [45, 212, 191] },
                { p: 1.0, c: [252, 211, 77] },
              ]
            : [
                { p: 0.0, c: [96, 155, 180] },
                { p: 0.5, c: [13, 148, 136] },
                { p: 1.0, c: [30, 58, 95] },
              ],
          alpha
        )
      : lerpStops(
          t,
          isDark
            ? [
                { p: 0.0, c: [251, 191, 36] },
                { p: 1.0, c: [244, 114, 132] },
              ]
            : [
                { p: 0.0, c: [217, 119, 6] },
                { p: 1.0, c: [159, 18, 57] },
              ],
          alpha
        );
  }
  return getSimulationLiftColor(cell.price_lift_pct, cell.is_affected, isDark);
}
