import api from "./api";
import { API_ENDPOINTS } from "@/constants";
import type { LoginPayload, RegisterPayload, User } from "@/types";

export interface AuthResponse {
  user?: User;
  access?: string;
  access_token?: string;
  refresh?: string;
  refresh_token?: string;
  token?: string;
  message?: string;
}

export const authService = {
  register: (payload: RegisterPayload) =>
    api.post<AuthResponse>(API_ENDPOINTS.AUTH.REGISTER, payload),

  login: (payload: LoginPayload) =>
    api.post<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, payload),

  logout: (refreshToken?: string | null) =>
    api.post(API_ENDPOINTS.AUTH.LOGOUT, refreshToken ? { refresh: refreshToken } : {}),

  refreshToken: (refresh: string) =>
    api.post<AuthResponse>(API_ENDPOINTS.AUTH.REFRESH, { refresh }),

  forgotPassword: (email: string) =>
    api.post<{ message?: string }>(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email }),

  resetPassword: (payload: { token: string; password: string; confirm_password?: string }) =>
    api.post<{ message?: string }>(API_ENDPOINTS.AUTH.RESET_PASSWORD, payload),

  me: () => api.get<User>(API_ENDPOINTS.AUTH.ME),

  verifyEmail: (payload: { token: string; email?: string }) =>
    api.post<{ message?: string }>(API_ENDPOINTS.AUTH.VERIFY_EMAIL, payload),

  verifyPhone: (payload: { phone: string; otp: string }) =>
    api.post<{ message?: string }>(API_ENDPOINTS.AUTH.VERIFY_PHONE, payload),
};
