import api from "./api";
import { API_ENDPOINTS } from "@/constants";
import type {
  Booking,
  DriverDocument,
  DriverEarnings,
  DriverProfile,
  DriverSummary,
} from "@/types";

export interface DriverRegisterPayload {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  license_number?: string;
}

export const driverService = {
  register: (payload: DriverRegisterPayload) =>
    api.post(API_ENDPOINTS.DRIVERS.REGISTER, payload),

  uploadDocument: (documentType: string, file: File) => {
    const formData = new FormData();
    formData.append("document_type", documentType);
    formData.append("file", file);
    return api.post<DriverDocument>(API_ENDPOINTS.DRIVERS.DOCUMENTS, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  getProfile: () => api.get<DriverProfile>(API_ENDPOINTS.DRIVERS.PROFILE),

  updateAvailability: (isOnline: boolean) =>
    api.put<{ is_online: boolean }>(API_ENDPOINTS.DRIVERS.AVAILABILITY, {
      is_online: isOnline,
    }),

  getEarnings: () => api.get<DriverEarnings>(API_ENDPOINTS.DRIVERS.EARNINGS),

  getBookings: (params?: { status?: string; page?: number }) =>
    api.get<Booking[] | { results: Booking[]; count: number }>(
      API_ENDPOINTS.DRIVERS.BOOKINGS,
      { params }
    ),

  updateLocation: (latitude: number, longitude: number) =>
    api.post<{
      message: string;
      driver_id: number;
      latitude: number;
      longitude: number;
      last_updated: string;
    }>(API_ENDPOINTS.DRIVERS.LOCATION, { latitude, longitude }),

  getNearbyDrivers: (latitude: number, longitude: number, radiusKm = 5) =>
    api.get<{ count: number; drivers: DriverSummary[] } | DriverSummary[]>(
      API_ENDPOINTS.DRIVERS.NEARBY,
      {
        params: { latitude, longitude, radius_km: radiusKm },
      }
    ),

  getAdminDrivers: (params?: { search?: string; status?: string; page?: number }) =>
    api.get<DriverProfile[] | { results: DriverProfile[]; count: number }>(
      API_ENDPOINTS.DRIVERS.ADMIN_LIST,
      { params }
    ),

  verifyDriver: (id: string, payload: { status: "approved" | "rejected"; reason?: string }) =>
    api.patch<DriverProfile>(API_ENDPOINTS.DRIVERS.ADMIN_VERIFY(id), payload),
};
