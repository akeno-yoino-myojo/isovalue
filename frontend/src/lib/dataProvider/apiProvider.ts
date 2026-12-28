import type { TransitDataProvider } from "./interface";
import type {
  CellAttributesDataset,
  Destination,
  GridDataset,
  StationMarketStat,
  TimelineDataset,
  Timeslot,
  TransitLine,
} from "./types";

/**
 * Future FastAPI backend adapter sharing the exact JSON schema contract.
 * Activated automatically when `NEXT_PUBLIC_API_BASE_URL` is configured.
 *
 * Expected FastAPI endpoints:
 *   GET {baseUrl}/destinations
 *   GET {baseUrl}/lines
 *   GET {baseUrl}/grid/{dest_id}/{timeslot}?hour={departureHour}
 *   GET {baseUrl}/market-stats
 */
export class ApiTransitDataProvider implements TransitDataProvider {
  private readonly baseUrl: string;
  private gridCache = new Map<string, GridDataset>();
  private timelineCache = new Map<string, TimelineDataset>();
  private marketStatsCache: Record<string, StationMarketStat> | null = null;
  private cellAttrsCache: CellAttributesDataset | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  private async fetchJson<T>(url: string): Promise<T> {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`APIリクエストに失敗しました (${res.status}): ${url}`);
    }
    return (await res.json()) as T;
  }

  async getDestinations(): Promise<Destination[]> {
    return this.fetchJson<Destination[]>(`${this.baseUrl}/destinations`);
  }

  async getLines(): Promise<TransitLine[]> {
    return this.fetchJson<TransitLine[]>(`${this.baseUrl}/lines`);
  }

  async getGridData(
    destId: string,
    timeslot: Timeslot,
    departureHour?: number
  ): Promise<GridDataset> {
    const hour = departureHour ?? (timeslot === "morning" ? 8 : 13);
    const key = `${destId}_${timeslot}_h${hour}`;
    const cached = this.gridCache.get(key);
    if (cached) return cached;
    const data = await this.fetchJson<GridDataset>(
      `${this.baseUrl}/grid/${destId}/${timeslot}?hour=${hour}`
    );
    this.gridCache.set(key, data);
    return data;
  }

  async getTimelineData(destId: string): Promise<TimelineDataset> {
    const cached = this.timelineCache.get(destId);
    if (cached) return cached;
    const data = await this.fetchJson<TimelineDataset>(`${this.baseUrl}/timeline/${destId}`);
    this.timelineCache.set(destId, data);
    return data;
  }

  async getStationMarketStats(): Promise<Record<string, StationMarketStat>> {
    if (this.marketStatsCache) return this.marketStatsCache;
    try {
      const data = await this.fetchJson<Record<string, StationMarketStat>>(
        `${this.baseUrl}/market-stats`
      );
      this.marketStatsCache = data;
      return data;
    } catch {
      this.marketStatsCache = {};
      return {};
    }
  }

  async getCellAttributes(): Promise<CellAttributesDataset | null> {
    if (this.cellAttrsCache) return this.cellAttrsCache;
    try {
      const data = await this.fetchJson<CellAttributesDataset>(`${this.baseUrl}/cell-attributes`);
      this.cellAttrsCache = data;
      return data;
    } catch {
      return null;
    }
  }
}
