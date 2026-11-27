import api from "./api";
import { API_ENDPOINTS } from "@/constants";
import type { Booking, BookingStatus, FareEstimateResponse } from "@/types";

export interface EstimatePayload {
  pickup_latitude: number;
  pickup_longitude: number;
  dropoff_latitude: number;
  dropoff_longitude: number;
  vehicle_category_id?: string;
  coupon_code?: string;
}

export interface CreateBookingPayload {
  pickup_address: string;
  pickup_latitude: number;
  pickup_longitude: number;
  dropoff_address: string;
  dropoff_latitude: number;
  dropoff_longitude: number;
  vehicle_category_id: string;
  coupon_code?: string;
}

export interface BookingQueryParams {
  status?: BookingStatus | string;
  search?: string;
  page?: number;
  limit?: number;
}

export const bookingService = {
  estimate: (payload: EstimatePayload) =>
    api.post<FareEstimateResponse>(API_ENDPOINTS.BOOKINGS.ESTIMATE, payload),

  create: (payload: CreateBookingPayload) =>
    api.post<Booking>(API_ENDPOINTS.BOOKINGS.LIST, payload),

  getAll: (params?: BookingQueryParams) =>
    api.get<Booking[] | { results: Booking[]; count: number }>(
      API_ENDPOINTS.BOOKINGS.LIST,
      { params }
    ),

  getById: (id: string) => api.get<Booking>(API_ENDPOINTS.BOOKINGS.DETAIL(id)),

  cancel: (id: string, reason?: string) =>
    api.post<Booking>(API_ENDPOINTS.BOOKINGS.CANCEL(id), reason ? { reason } : {}),

  accept: (id: string) => api.post<Booking>(API_ENDPOINTS.BOOKINGS.ACCEPT(id)),

  reject: (id: string, reason?: string) =>
    api.post<Booking>(API_ENDPOINTS.BOOKINGS.REJECT(id), reason ? { reason } : {}),

  updateStatus: (id: string, status: BookingStatus, otp?: string) =>
    api.patch<Booking>(API_ENDPOINTS.BOOKINGS.STATUS(id), { status, otp }),

  track: (id: string) =>
    api.get<{
      booking: Booking;
      driver_latitude?: number;
      driver_longitude?: number;
      eta_minutes?: number;
    }>(API_ENDPOINTS.BOOKINGS.TRACK(id)),
};
