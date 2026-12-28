import { computeGridDatasetForStation, computeTimelineForStation } from "../transitRouter";
import type { TransitDataProvider } from "./interface";
import type {
  CellAttributesDataset,
  Destination,
  GridDataset,
  SampleTransaction,
  StationMarketStat,
  TimelineDataset,
  Timeslot,
  TransitLine,
  TransitNetworkBundle,
} from "./types";

/**
 * Reads precomputed static JSON files from `/data/` with in-memory caching.
 * Attaches shared REINFOLIB real estate transactions from `transactions_by_station.json`
 * so compact Res-8 grid files avoid duplicating transaction payloads.
 */
export class StaticJsonDataProvider implements TransitDataProvider {
  private readonly basePath: string;
  private destinationsCache: Destination[] | null = null;
  private destinationsPromise: Promise<Destination[]> | null = null;
  private linesCache: TransitLine[] | null = null;
  private networkCache: TransitNetworkBundle | null = null;
  private networkPromise: Promise<TransitNetworkBundle> | null = null;
  private txByStationCache: Record<string, SampleTransaction[]> | null = null;
  private txByStationPromise: Promise<Record<string, SampleTransaction[]>> | null = null;
  private marketStatsCache: Record<string, StationMarketStat> | null = null;
  private marketStatsPromise: Promise<Record<string, StationMarketStat>> | null = null;
  private cellAttrsCache: CellAttributesDataset | null = null;
  private cellAttrsPromise: Promise<CellAttributesDataset | null> | null = null;
  private gridCache = new Map<string, GridDataset>();
  private timelineCache = new Map<string, TimelineDataset>();

  constructor(basePath = "/data") {
    this.basePath = basePath.replace(/\/$/, "");
  }

  private async fetchJson<T>(url: string): Promise<T> {
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) {
      throw new Error(`データの取得に失敗しました (${res.status}): ${url}`);
    }
    return (await res.json()) as T;
  }

  private async getNetwork(): Promise<TransitNetworkBundle> {
    if (this.networkCache) return this.networkCache;
    if (!this.networkPromise) {
      this.networkPromise = this.fetchJson<TransitNetworkBundle>(
        `${this.basePath}/transit_network.json`
      ).then((net) => {
        this.networkCache = net;
        return net;
      });
    }
    return this.networkPromise;
  }

  private async getTxByStation(): Promise<Record<string, SampleTransaction[]>> {
    if (this.txByStationCache) return this.txByStationCache;
    if (!this.txByStationPromise) {
      this.txByStationPromise = (async () => {
        try {
          const res = await fetch(`${this.basePath}/transactions_by_station.json`, {
            cache: "force-cache",
          });
          if (res.ok) {
            const data = (await res.json()) as Record<string, SampleTransaction[]>;
            this.txByStationCache = data;
            return data;
          }
        } catch {
          // Graceful empty fallback if absent
        }
        this.txByStationCache = {};
        return {};
      })();
    }
    return this.txByStationPromise;
  }

  private attachTransactions(
    grid: GridDataset,
    txByStation: Record<string, SampleTransaction[]>
  ): GridDataset {
    return {
      ...grid,
      cells: grid.cells.map((c) => {
        if (c.sample_transactions && c.sample_transactions.length > 0) return c;
        return {
          ...c,
          sample_transactions: txByStation[c.nearest_station] ?? [],
        };
      }),
    };
  }

  async getDestinations(): Promise<Destination[]> {
    if (this.destinationsCache) return this.destinationsCache;
    if (!this.destinationsPromise) {
      this.destinationsPromise = (async () => {
        let data: Destination[];
        const res = await fetch(`${this.basePath}/stations_index.json`, { cache: "force-cache" });
        if (res.ok) {
          data = (await res.json()) as Destination[];
        } else {
          data = await this.fetchJson<Destination[]>(`${this.basePath}/destinations.json`);
        }
        this.destinationsCache = data;
        return data;
      })();
    }
    return this.destinationsPromise;
  }

  async getLines(): Promise<TransitLine[]> {
    if (this.linesCache) return this.linesCache;
    const data = await this.fetchJson<TransitLine[]>(`${this.basePath}/lines.json`);
    this.linesCache = data;
    return data;
  }

  async getStationMarketStats(): Promise<Record<string, StationMarketStat>> {
    if (this.marketStatsCache) return this.marketStatsCache;
    if (!this.marketStatsPromise) {
      this.marketStatsPromise = (async () => {
        try {
          const res = await fetch(`${this.basePath}/station_market_stats.json`, {
            cache: "force-cache",
          });
          if (res.ok) {
            const data = (await res.json()) as Record<string, StationMarketStat>;
            this.marketStatsCache = data;
            return data;
          }
        } catch {
          // Graceful empty fallback if absent
        }
        this.marketStatsCache = {};
        return {};
      })();
    }
    return this.marketStatsPromise;
  }

  async getCellAttributes(): Promise<CellAttributesDataset | null> {
    if (this.cellAttrsCache) return this.cellAttrsCache;
    if (!this.cellAttrsPromise) {
      this.cellAttrsPromise = (async () => {
        try {
          const res = await fetch(`${this.basePath}/cell_attributes.json`, {
            cache: "force-cache",
          });
          if (res.ok) {
            const data = (await res.json()) as CellAttributesDataset;
            this.cellAttrsCache = data;
            return data;
          }
        } catch {
          // Graceful fallback if sidecar is missing
        }
        return null;
      })();
    }
    return this.cellAttrsPromise;
  }

  async getGridData(
    destId: string,
    timeslot: Timeslot,
    departureHour?: number
  ): Promise<GridDataset> {
    const hour = departureHour !== undefined ? Math.max(5, Math.min(23, Math.round(departureHour))) : timeslot === "morning" ? 8 : 13;
    const isStandardSlot = hour === 8 || hour === 13;
    const resolvedSlot: Timeslot = hour === 8 ? "morning" : hour === 13 ? "daytime" : timeslot;
    const key = isStandardSlot ? `${destId}_${resolvedSlot}` : `${destId}_h${hour}`;
    const cached = this.gridCache.get(key);
    if (cached) return cached;

    const destinations = await this.getDestinations();
    const dest = destinations.find((d) => d.id === destId);
    const isPreset = dest ? dest.is_preset !== false : !destId.startsWith("st_");

    if (isPreset && isStandardSlot) {
      const [raw, txByStation] = await Promise.all([
        this.fetchJson<GridDataset>(`${this.basePath}/grid_${destId}_${resolvedSlot}.json`),
        this.getTxByStation(),
      ]);
      const data = this.attachTransactions(raw, txByStation);
      this.gridCache.set(key, data);
      return data;
    }

    if (!dest) {
      throw new Error(`指定された目的駅が見つかりません: ${destId}`);
    }

    const [network, txByStation] = await Promise.all([this.getNetwork(), this.getTxByStation()]);
    const raw = computeGridDatasetForStation(network, dest, resolvedSlot, new Map(), hour);
    const data = this.attachTransactions(raw, txByStation);
    this.gridCache.set(key, data);
    return data;
  }

  async getTimelineData(destId: string): Promise<TimelineDataset> {
    const cached = this.timelineCache.get(destId);
    if (cached) return cached;

    const destinations = await this.getDestinations();
    const dest = destinations.find((d) => d.id === destId);
    const isPreset = dest ? dest.is_preset !== false : !destId.startsWith("st_");

    if (isPreset) {
      const data = await this.fetchJson<TimelineDataset>(
        `${this.basePath}/timeline_${destId}.json`
      );
      this.timelineCache.set(destId, data);
      return data;
    }

    const [network, morningGrid] = await Promise.all([
      this.getNetwork(),
      this.getGridData(destId, "morning"),
    ]);
    const data = computeTimelineForStation(network, destId, morningGrid);
    this.timelineCache.set(destId, data);
    return data;
  }
}
