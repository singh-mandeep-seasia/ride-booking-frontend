import api from "./api";
import { API_ENDPOINTS } from "@/constants";
import type { PaymentTransaction } from "@/types";

export const paymentService = {
  createOrder: (payload: { booking_id: string; amount?: number; method?: string }) =>
    api.post<{ order_id: string; amount: number; currency?: string }>(
      API_ENDPOINTS.PAYMENTS.CREATE_ORDER,
      payload
    ),

  verify: (payload: {
    booking_id: string;
    order_id: string;
    payment_id?: string;
    signature?: string;
  }) => api.post<PaymentTransaction>(API_ENDPOINTS.PAYMENTS.VERIFY, payload),

  getHistory: (params?: { page?: number; status?: string }) =>
    api.get<PaymentTransaction[] | { results: PaymentTransaction[]; count: number }>(
      API_ENDPOINTS.PAYMENTS.HISTORY,
      { params }
    ),

  initiateRefund: (payload: { payment_id: string; reason?: string }) =>
    api.post<PaymentTransaction>(API_ENDPOINTS.PAYMENTS.REFUND, payload),
};
