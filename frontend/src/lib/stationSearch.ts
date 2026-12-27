import type { Destination, TransitLine } from "./dataProvider/types";

export const POPULAR_HUB_NAMES: readonly string[] = [
  "大宮",
  "吉祥寺",
  "立川",
  "町田",
  "武蔵小杉",
  "川崎",
  "千葉",
  "柏",
  "北千住",
  "船橋",
];

/**
 * Normalize station / line search query:
 * - NFKC normalization (full-width alnum/space -> half-width)
 * - trim & lowercase
 * - Katakana -> Hiragana folding so both scripts match interchangeably
 * - strip trailing "駅" when length > 1
 */
export function normalizeStationQuery(raw: string): string {
  let s = raw.normalize("NFKC").trim().toLowerCase();
  if (s.length > 1 && s.endsWith("駅")) {
    s = s.slice(0, -1).trim();
  }
  // Katakana (\u30A1-\u30F6) -> Hiragana (\u3041-\u3096)
  let out = "";
  for (let i = 0; i < s.length; i += 1) {
    const code = s.charCodeAt(i);
    if (code >= 0x30a1 && code <= 0x30f6) {
      out += String.fromCharCode(code - 0x60);
    } else {
      out += s[i];
    }
  }
  return out;
}

export interface StationSearchResult {
  results: Destination[];
  totalMatches: number;
}

/**
 * Rank and filter Greater Tokyo stations by name, line name, or description.
 */
export function searchStations(
  stations: Destination[],
  query: string,
  limit = 30
): StationSearchResult {
  const q = normalizeStationQuery(query);
  if (!q) {
    const presets = stations.filter((s) => s.is_preset);
    const list = presets.length > 0 ? presets : stations;
    return {
      results: list.slice(0, limit),
      totalMatches: stations.length,
    };
  }

  const scored: Array<{ tier: number; station: Destination }> = [];

  for (const st of stations) {
    const normName = normalizeStationQuery(st.name);
    if (normName === q) {
      scored.push({ tier: 0, station: st });
      continue;
    }
    if (normName.startsWith(q)) {
      scored.push({ tier: 1, station: st });
      continue;
    }
    if (normName.includes(q)) {
      scored.push({ tier: 2, station: st });
      continue;
    }
    const lineHit =
      st.lines?.some((ln) => normalizeStationQuery(ln).includes(q)) ||
      normalizeStationQuery(st.description).includes(q);
    if (lineHit) {
      scored.push({ tier: 3, station: st });
    }
  }

  scored.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    const ap = a.station.is_preset ? 0 : 1;
    const bp = b.station.is_preset ? 0 : 1;
    if (ap !== bp) return ap - bp;
    const lc = (b.station.line_count ?? 0) - (a.station.line_count ?? 0);
    if (lc !== 0) return lc;
    const lenDiff = a.station.name.length - b.station.name.length;
    if (lenDiff !== 0) return lenDiff;
    return a.station.name.localeCompare(b.station.name, "ja");
  });

  return {
    results: scored.slice(0, limit).map((item) => item.station),
    totalMatches: scored.length,
  };
}

/**
 * Pick non-preset popular hub stations from the loaded index, preserving order.
 */
export function getPopularHubStations(stations: Destination[]): Destination[] {
  const out: Destination[] = [];
  for (const hubName of POPULAR_HUB_NAMES) {
    const matches = stations.filter((s) => !s.is_preset && s.name === hubName);
    if (matches.length === 0) continue;
    matches.sort((a, b) => (b.line_count ?? 0) - (a.line_count ?? 0));
    out.push(matches[0]);
  }
  return out;
}

export const LINE_OPERATOR_GROUPS: readonly string[] = [
  "すべて",
  "JR",
  "メトロ",
  "都営",
  "東急",
  "小田急",
  "京王",
  "西武",
  "東武",
  "京急",
  "京成",
  "相鉄",
  "その他",
];

export function getLineOperatorGroup(operator: string): string {
  if (operator.includes("旅客鉄道")) return "JR";
  if (operator.includes("東京地下鉄")) return "メトロ";
  if (operator === "東京都") return "都営";
  if (operator.includes("東急電鉄")) return "東急";
  if (operator.includes("小田急電鉄")) return "小田急";
  if (operator.includes("京王電鉄")) return "京王";
  if (operator.includes("西武鉄道")) return "西武";
  if (operator.includes("東武鉄道")) return "東武";
  if (operator.includes("京浜急行")) return "京急";
  if (operator.includes("京成電鉄")) return "京成";
  if (operator.includes("相模鉄道")) return "相鉄";
  return "その他";
}

export interface LineSearchResult {
  results: TransitLine[];
  totalMatches: number;
}

/**
 * Search and filter all Greater Tokyo rail lines by name, operator, or station served.
 */
export function searchTransitLines(
  lines: TransitLine[],
  query: string,
  operatorGroup = "すべて",
  limit = 40
): LineSearchResult {
  const opFiltered =
    operatorGroup === "すべて"
      ? lines
      : lines.filter((l) => getLineOperatorGroup(l.operator) === operatorGroup);

  const q = normalizeStationQuery(query);
  if (!q) {
    const sorted = [...opFiltered].sort((a, b) => {
      const af = a.is_featured ? 0 : 1;
      const bf = b.is_featured ? 0 : 1;
      if (af !== bf) return af - bf;
      if (b.station_count !== a.station_count) return b.station_count - a.station_count;
      return a.name.localeCompare(b.name, "ja");
    });
    return { results: sorted.slice(0, limit), totalMatches: sorted.length };
  }

  const scored: Array<{ tier: number; line: TransitLine }> = [];
  for (const line of opFiltered) {
    const normName = normalizeStationQuery(line.name);
    if (normName === q) {
      scored.push({ tier: 0, line });
      continue;
    }
    if (normName.startsWith(q)) {
      scored.push({ tier: 1, line });
      continue;
    }
    if (normName.includes(q)) {
      scored.push({ tier: 2, line });
      continue;
    }
    if (normalizeStationQuery(line.operator).includes(q)) {
      scored.push({ tier: 3, line });
      continue;
    }
    const stationHit = line.stations?.some((st) =>
      normalizeStationQuery(st.name).includes(q)
    );
    if (stationHit) {
      scored.push({ tier: 4, line });
    }
  }

  scored.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    const af = a.line.is_featured ? 0 : 1;
    const bf = b.line.is_featured ? 0 : 1;
    if (af !== bf) return af - bf;
    if (b.line.station_count !== a.line.station_count) {
      return b.line.station_count - a.line.station_count;
    }
    return a.line.name.localeCompare(b.line.name, "ja");
  });

  return {
    results: scored.slice(0, limit).map((item) => item.line),
    totalMatches: scored.length,
  };
}
