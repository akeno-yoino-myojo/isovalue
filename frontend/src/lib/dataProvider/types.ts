export type Timeslot = "morning" | "daytime";

export type AppMode = "buyer" | "planner";

export type BuyerMetric =
  | "undervalued_score"
  | "t_eff"
  | "land_price"
  | "pop_density"
  | "pop_change_2040"
  | "elderly_pct"
  | "elevation"
  | "flood_risk";

export type PlannerMetric =
  | "price_lift_pct"
  | "area_value_impact"
  | "time_benefit"
  | "beneficiary_pop"
  | "delta_teff"
  | "pop_density"
  | "flood_risk"
  | "elevation";

export interface HazardOverlayState {
  flood: boolean;
  hightide: boolean;
  landslide: boolean;
  opacity: number;
}

export interface CellAttributes {
  pop: number;
  pop_d: number;
  pop_chg40: number;
  work_pct: number;
  old_pct: number;
  elev: number | null;
  flood: number;
}

export interface CellAttributesDataset {
  meta: {
    sources: Record<string, string>;
    cell_count?: number;
    station_ridership_count?: number;
  };
  cells: Record<string, CellAttributes>;
  station_ridership: Record<string, number>;
}

export type BuyerSearchMode = "budget" | "time";

export type BuyerSortMode = "fastest" | "cheapest" | "undervalued";

export type MultiDestMode = "avg" | "max";

export type LandUseCategory = "all" | "residential" | "commercial" | "industrial";

export type CellLandUse = "residential" | "commercial" | "industrial";

export interface StationMarketStat {
  condo_unit_jpy?: number;
  condo_n?: number;
  house_median_jpy?: number;
  house_n?: number;
}

export interface PlannerScenarioSnapshot {
  id: "A" | "B";
  label: string;
  lineName: string;
  departureHour: number;
  newFreq: number;
  targetSpeedKmh: number;
  busCount: number;
  interventionCount: number;
  affectedCellCount: number;
  avgDeltaTeffMin: number;
  avgPriceLiftPct: number;
  totalAreaImpactOku: number;
  beneficiaryPop?: number;
  annualTimeBenefitOkuJpy?: number;
  annualTaxRevenueOkuJpy?: number;
}

export type TimeSortMode = "cheapest" | "undervalued";

export interface DestTimeBreakdown {
  destId: string;
  destName: string;
  t_eff: number;
}

export type StationInterventionType = "access" | "transfer" | "express";

export interface StationIntervention {
  type: StationInterventionType;
  savingMin: number;
}

export type StationInterventions = Record<string, StationIntervention>;

export type TimelineViewMode = "snapshot" | "price_delta_pct" | "teff_delta_min";

export interface Destination {
  id: string;
  name: string;
  lat: number;
  lng: number;
  description: string;
  gid?: string;
  gids?: string[];
  lines?: string[];
  is_preset?: boolean;
  line_count?: number;
}

/* Compact transit network bundle for client-side routing to any station */
export interface NetworkLineEntry {
  id: string;
  name: string;
  fm: number;
  fd: number;
}

export interface NetworkStationEntry {
  gid: string;
  name: string;
  lat: number;
  lng: number;
  l: number[];
}

export interface NetworkGtfsData {
  routes: Array<{ id: string; fm: number; fd: number }>;
  stops: Array<{ id: string; si: number | null }>;
  edges: Array<[number, number, number, number]>; // [fromStopIdx, toStopIdx, routeIdx, rideMin]
}

export interface NetworkBaseCell {
  h: string;
  lat: number;
  lng: number;
  si: number;
  tw: number;
  bi: number | null;
  tbw: number | null;
  lp: number;
  sl: number[];
  ps: number[] | null;
  ad?: string | null;
  lu?: "r" | "c" | "i";
  cr?: number;
  ip?: number;
}

export interface HistoricalTeffEvent {
  year: number;
  stations: string[];
  pre_opening_add_min: number;
}

export interface TransitNetworkBundle {
  transfer_walk_min: number;
  default_transfer_penalty_min: number;
  land_price_year: number;
  timeline_years: number[];
  timeline_events: TimelineEvent[];
  historical_teff_events: HistoricalTeffEvent[];
  lines: NetworkLineEntry[];
  stations: NetworkStationEntry[];
  rail_edges: Array<[number, number, number, number]>; // [fromIdx, toIdx, lineIdx, rideMin]
  walk_xfers: Array<[number, number, number]>; // [idxA, idxB, walkMin]
  gtfs: NetworkGtfsData;
  base_cells: NetworkBaseCell[];
}

export interface LineStation {
  name: string;
  lat: number;
  lng: number;
  is_express_stop: boolean;
  default_express_saving_min: number;
}

export interface TransitLine {
  id: string;
  name: string;
  operator: string;
  freq_morning: number;
  freq_daytime: number;
  speed_kmh?: number;
  color: string;
  is_featured?: boolean;
  station_count: number;
  coordinates: [number, number][];
  stations: LineStation[];
}

export interface SampleTransaction {
  type: string;
  area_sqm: number;
  price_jpy: number;
  built_year: number;
  year_quarter: string;
}

export interface GridCell {
  h3_index: string;
  lat: number;
  lng: number;
  nearest_station: string;
  line_ids: string[];
  land_price: number;
  t_walk: number;
  t_wait: number;
  t_ride: number;
  t_transfer: number;
  transfer_count: number;
  t_eff: number;
  theoretical_price: number;
  undervalued_score: number;
  sample_transactions: SampleTransaction[];
  address?: string | null;
  land_use?: CellLandUse;
  crosses_river?: boolean;
  is_interpolated?: boolean;
  // Enriched official open data attributes (sidecar cell_attributes.json)
  pop?: number;
  pop_d?: number;
  pop_chg40?: number;
  work_pct?: number;
  old_pct?: number;
  elev?: number | null;
  flood?: number;
  station_ridership?: number;
}

export interface RegressionParams {
  alpha: number;
  beta: number;
  r2: number;
}

export interface IsochroneProperties {
  minutes: number;
  label?: string;
  cell_count: number;
}

export interface IsochroneFeatureCollection {
  type: "FeatureCollection";
  features: GeoJSON.Feature<GeoJSON.Geometry, IsochroneProperties>[];
}

export interface GridDatasetMeta {
  dest_id: string;
  timeslot: Timeslot;
  regression: RegressionParams;
  data_source?: string;
  cell_count?: number;
}

export interface GridDataset {
  meta: GridDatasetMeta;
  station_rail_times?: Record<string, number>;
  cells: GridCell[];
  isochrones: IsochroneFeatureCollection;
}

/* Bus simulator types */
export interface BusStopPoint {
  lat: number;
  lng: number;
  label?: string;
  snappedStation?: string | null;
}

export interface BusRouteConfig {
  id: string;
  name: string;
  color: string;
  enabled: boolean;
  stops: BusStopPoint[];
  hubStation: string;
  freqPerHour: number; // 1..12 trains/buses per hour
  speedKmh: number;    // default 15 km/h
  transferMin: number; // default 5 min
}

/** Per-station express stop saving in minutes (positive value e.g. 7 means -7 min). */
export type StationExpressOverrides = Record<string, number>;

/* Timeline types (2016..2026) */
export interface TimelineEvent {
  year: number;
  title: string;
  short_label: string;
  description: string;
  stations: string[];
}

export interface TimelineSeriesEntry {
  p: number[];
  t: number[];
}

export interface TimelineDataset {
  dest_id: string;
  years: number[];
  events: TimelineEvent[];
  regressions: Record<string, RegressionParams>;
  series: Record<string, TimelineSeriesEntry>;
  isochrones_by_year: Record<string, IsochroneFeatureCollection>;
}

/** Cell enriched with dynamic transfer-penalty adjustment, planner simulation, and timeline deltas. */
export interface ComputedCell extends GridCell {
  t_transfer_adj: number;
  t_eff_adj: number;
  theoretical_price_adj: number;
  undervalued_score_adj: number;

  // Planner simulation fields
  is_affected: boolean;
  t_eff_sim: number;
  delta_t_eff: number;
  delta_t_wait: number;
  delta_t_ride: number;
  price_lift_pct: number;
  theoretical_price_sim: number;
  estimated_land_value_delta_jpy: number;
  area_value_impact_oku_jpy?: number;
  annual_time_benefit_man_jpy?: number;
  improvement_source?: "none" | "rail" | "bus" | "both";
  bus_route_name?: string | null;
  t_eff_bus?: number | null;
  express_saving_min?: number;

  // Timeline fields
  timeline_price_delta_pct?: number;
  timeline_teff_delta_min?: number;

  // Buyer constraint match, multi-destination breakdown & multi-res LOD metadata
  is_matched?: boolean;
  lod_res?: 7 | 8 | 9;
  child_count?: number;
  dest_times?: DestTimeBreakdown[];
  intervention_type?: StationInterventionType | null;
}

export interface StationImpactSummary {
  station_name: string;
  cell_count: number;
  avg_price_lift_pct: number;
  avg_delta_t_eff: number;
  total_value_delta_oku_jpy: number;
  avg_land_price: number;
}

export interface SimulationSummary {
  lineId: string;
  lineName: string;
  oldFreq: number;
  newFreq: number;
  deltaWaitMin: number;
  deltaRideMin: number;
  affectedCellCount: number;
  railAffectedCellCount: number;
  busAffectedCellCount: number;
  expressStationCount: number;
  affectedStationCount: number;
  avgDeltaTeff: number;
  avgPriceLiftPct: number;
  totalValueImpactOkuJpy: number;
  beneficiaryPop: number;
  annualTimeBenefitOkuJpy: number;
  annualTaxRevenueOkuJpy: number;
  sampleTheoreticalLiftPct: number;
  stationImpacts: StationImpactSummary[];
  simulatedCells: ComputedCell[];
}
