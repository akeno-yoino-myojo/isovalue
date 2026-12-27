const KANJI_DIGITS: Record<string, string> = {
  "〇": "0",
  "一": "1",
  "二": "2",
  "三": "3",
  "四": "4",
  "五": "5",
  "六": "6",
  "七": "7",
  "八": "8",
  "九": "9",
};

function kanjiToInt(token: string): string {
  if (token === "十") return "10";
  if (token.startsWith("十")) {
    return `1${KANJI_DIGITS[token[1]] ?? ""}`;
  }
  if (token.includes("十")) {
    const [tens, ones] = token.split("十");
    return `${KANJI_DIGITS[tens] ?? "1"}${ones ? (KANJI_DIGITS[ones] ?? "0") : "0"}`;
  }
  return token
    .split("")
    .map((ch) => KANJI_DIGITS[ch] ?? ch)
    .join("");
}

/**
 * Convert kanji chome numbers (e.g. '笹塚一丁目' -> '笹塚1丁目', '東三丁目' -> '東3丁目').
 */
export function normalizeChomeDigits(input: string): string {
  return input.replace(/([一二三四五六七八九十〇]+)丁目/g, (_, num: string) => `${kanjiToInt(num)}丁目`);
}

let muniNamesPromise: Promise<Record<string, string>> | null = null;
const addressCache = new Map<string, string | null>();
const inflightRequests = new Map<string, Promise<string | null>>();

function loadMuniNames(): Promise<Record<string, string>> {
  if (!muniNamesPromise) {
    muniNamesPromise = fetch("/data/muni_names.json", { cache: "force-cache" })
      .then((res) => (res.ok ? (res.json() as Promise<Record<string, string>>) : {}))
      .catch(() => ({}));
  }
  return muniNamesPromise;
}

/**
 * On-click fallback reverse geocoding using the Geospatial Information Authority of Japan (GSI) API.
 * Results are cached in memory per rounded coordinate key.
 */
export async function reverseGeocodeGsi(lat: number, lng: number): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  if (addressCache.has(key)) {
    return addressCache.get(key) ?? null;
  }
  const existing = inflightRequests.get(key);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const [muniMap, res] = await Promise.all([
        loadMuniNames(),
        fetch(
          `https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=${encodeURIComponent(
            String(lat)
          )}&lon=${encodeURIComponent(String(lng))}`
        ),
      ]);
      if (!res.ok) {
        addressCache.set(key, null);
        return null;
      }
      const data = (await res.json()) as {
        results?: { muniCd?: string; lv01Nm?: string };
      };
      const muniCdRaw = String(data?.results?.muniCd ?? "").trim();
      const muniCd = muniCdRaw ? muniCdRaw.padStart(5, "0") : "";
      const muniName = muniCd ? (muniMap[muniCd] ?? "") : "";
      const lv01Raw = String(data?.results?.lv01Nm ?? "").trim();
      const lv01Clean =
        lv01Raw && lv01Raw !== "－" && lv01Raw !== "-" ? normalizeChomeDigits(lv01Raw) : "";
      const combined = `${muniName}${lv01Clean}`.trim();
      const result = combined.length > 0 ? combined : null;
      addressCache.set(key, result);
      return result;
    } catch {
      addressCache.set(key, null);
      return null;
    } finally {
      inflightRequests.delete(key);
    }
  })();

  inflightRequests.set(key, promise);
  return promise;
}
