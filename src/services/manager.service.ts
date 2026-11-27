import api from "./api";
import { API_ENDPOINTS } from "@/constants";
import type {
  AdminDashboardStats,
  Booking,
  Coupon,
  PlatformSettings,
  Review,
  SupportTicket,
  User,
} from "@/types";

export const managerService = {
  getDashboardStats: () =>
    api.get<AdminDashboardStats>(API_ENDPOINTS.MODULES_H.ADMIN_DASHBOARD),

  getCustomers: (params?: { search?: string; page?: number }) =>
    api.get<User[] | { results: User[]; count: number }>(
      API_ENDPOINTS.MODULES_H.ADMIN_CUSTOMERS,
      { params }
    ),

  getAllBookings: (params?: { status?: string; search?: string; page?: number }) =>
    api.get<Booking[] | { results: Booking[]; count: number }>(
      API_ENDPOINTS.MODULES_H.ADMIN_BOOKINGS,
      { params }
    ),

  getCoupons: () => api.get<Coupon[]>(API_ENDPOINTS.MODULES_H.COUPONS),
  createCoupon: (payload: Omit<Coupon, "id">) =>
    api.post<Coupon>(API_ENDPOINTS.MODULES_H.COUPONS, payload),
  deleteCoupon: (id: string) =>
    api.delete(API_ENDPOINTS.MODULES_H.COUPON_DETAIL(id)),

  getReviews: () => api.get<Review[]>(API_ENDPOINTS.MODULES_H.REVIEWS),
  submitReview: (payload: { booking_id: string; rating: number; comment?: string }) =>
    api.post<Review>(API_ENDPOINTS.MODULES_H.REVIEWS, payload),

  getSupportTickets: () =>
    api.get<SupportTicket[]>(API_ENDPOINTS.MODULES_H.SUPPORT),
  createSupportTicket: (payload: { subject: string; description: string; priority?: string }) =>
    api.post<SupportTicket>(API_ENDPOINTS.MODULES_H.SUPPORT, payload),

  getSettings: () =>
    api.get<PlatformSettings>(API_ENDPOINTS.MODULES_H.ADMIN_SETTINGS),
  updateSettings: (payload: Partial<PlatformSettings>) =>
    api.put<PlatformSettings>(API_ENDPOINTS.MODULES_H.ADMIN_SETTINGS, payload),
};
