import { ApiTransitDataProvider } from "./apiProvider";
import type { TransitDataProvider } from "./interface";
import { StaticJsonDataProvider } from "./staticJsonProvider";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

export const dataProvider: TransitDataProvider = apiBaseUrl
  ? new ApiTransitDataProvider(apiBaseUrl)
  : new StaticJsonDataProvider("/data");

export const dataProviderMode: "api" | "static" = apiBaseUrl ? "api" : "static";

export * from "./interface";
export * from "./types";
