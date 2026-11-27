import api from "./api";
import { API_ENDPOINTS } from "@/constants";
import type { Vehicle, VehicleCategory } from "@/types";

export const vehicleService = {
  getAll: () => api.get<Vehicle[]>(API_ENDPOINTS.VEHICLES.LIST),

  create: (payload: Omit<Vehicle, "id">) =>
    api.post<Vehicle>(API_ENDPOINTS.VEHICLES.LIST, payload),

  update: (id: string, payload: Partial<Vehicle>) =>
    api.put<Vehicle>(API_ENDPOINTS.VEHICLES.DETAIL(id), payload),

  remove: (id: string) => api.delete(API_ENDPOINTS.VEHICLES.DETAIL(id)),

  getCategories: () =>
    api.get<VehicleCategory[]>(API_ENDPOINTS.VEHICLES.CATEGORIES),
};
