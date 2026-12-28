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
 * Decoupled data access contract.
 * Implemented by StaticJsonDataProvider today and ApiTransitDataProvider
 * for seamless migration to a FastAPI backend later.
 */
export interface TransitDataProvider {
  getDestinations(): Promise<Destination[]>;
  getLines(): Promise<TransitLine[]>;
  getGridData(
    destId: string,
    timeslot: Timeslot,
    departureHour?: number
  ): Promise<GridDataset>;
  getTimelineData(destId: string): Promise<TimelineDataset>;
  getStationMarketStats(): Promise<Record<string, StationMarketStat>>;
  getCellAttributes(): Promise<CellAttributesDataset | null>;
}
