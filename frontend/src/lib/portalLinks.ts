export type PropertyCategory = "rent" | "condo" | "house_land";

export interface PortalLink {
  id: "suumo" | "athome" | "homes";
  name: string;
  subtitle: string;
  url: string;
}

const SUUMO_BS_MAP: Record<PropertyCategory, string> = {
  rent: "040",
  condo: "011",
  house_land: "021",
};

const CATEGORY_KEYWORD_MAP: Record<PropertyCategory, string> = {
  rent: "賃貸",
  condo: "中古マンション",
  house_land: "一戸建て 土地",
};

export function normalizeStationLabel(stationName: string): string {
  return stationName.trim().replace(/駅$/, "").trim();
}

/**
 * Build external real estate portal search URLs for a given station & category.
 * - SUUMO uses verified Kanto (ar=030) freeword search endpoints.
 * - at home & LIFULL HOME'S use site-scoped Google search URLs to avoid 404s
 *   from internal slug/station-ID changes across portal updates.
 */
export function buildPortalLinks(
  stationName: string,
  category: PropertyCategory
): PortalLink[] {
  const baseStation = normalizeStationLabel(stationName);
  const encodedStation = encodeURIComponent(baseStation);
  const typeKeyword = CATEGORY_KEYWORD_MAP[category];

  const suumoUrl =
    category === "rent"
      ? `https://suumo.jp/jj/chintai/ichiran/FR301FC001/?ar=030&bs=${SUUMO_BS_MAP[category]}&fw=${encodedStation}`
      : `https://suumo.jp/jj/bukken/ichiran/JJ012FC001/?ar=030&bs=${SUUMO_BS_MAP[category]}&fw=${encodedStation}`;

  const athomeQuery = encodeURIComponent(`site:athome.co.jp ${baseStation}駅 ${typeKeyword}`);
  const homesQuery = encodeURIComponent(`site:homes.co.jp ${baseStation}駅 ${typeKeyword}`);

  return [
    {
      id: "suumo",
      name: "SUUMO",
      subtitle: "関東エリア直接検索",
      url: suumoUrl,
    },
    {
      id: "athome",
      name: "at home",
      subtitle: "駅名・種別で検索",
      url: `https://www.google.com/search?q=${athomeQuery}`,
    },
    {
      id: "homes",
      name: "LIFULL HOME'S",
      subtitle: "駅名・種別で検索",
      url: `https://www.google.com/search?q=${homesQuery}`,
    },
  ];
}
