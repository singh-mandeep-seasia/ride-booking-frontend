import api from "./api";
import { API_ENDPOINTS } from "@/constants";
import type { LocationSuggestion, RouteInfo } from "@/types";

export const locationService = {
  autocomplete: (query: string, signal?: AbortSignal) =>
    api.get<LocationSuggestion[]>(API_ENDPOINTS.LOCATIONS.AUTOCOMPLETE, {
      params: { q: query },
      signal,
    }),

  geocode: (address: string) =>
    api.get<LocationSuggestion>(API_ENDPOINTS.LOCATIONS.GEOCODE, {
      params: { address },
    }),

  reverseGeocode: (latitude: number, longitude: number) =>
    api.get<LocationSuggestion>(API_ENDPOINTS.LOCATIONS.REVERSE_GEOCODE, {
      params: { latitude, longitude },
    }),

  calculateRoute: (payload: {
    pickup_latitude: number;
    pickup_longitude: number;
    dropoff_latitude: number;
    dropoff_longitude: number;
  }) => api.post<RouteInfo>(API_ENDPOINTS.LOCATIONS.ROUTE_CALCULATE, payload),

  getAlternativeRoutes: (params: {
    pickup_latitude: number;
    pickup_longitude: number;
    dropoff_latitude: number;
    dropoff_longitude: number;
  }) => api.get<RouteInfo[]>(API_ENDPOINTS.LOCATIONS.ROUTE_ALTERNATIVES, { params }),
};
