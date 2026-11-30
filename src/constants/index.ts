export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: "/api/v1/customer/register",
    LOGIN: "/api/v1/customer/login",
    LOGOUT: "/api/auth/logout/",
    REFRESH: "/api/auth/token/refresh/",
    FORGOT_PASSWORD: "/api/auth/forgot-password/",
    RESET_PASSWORD: "/api/auth/reset-password/",
    ME: "/api/v1/customer/profile",
    VERIFY_EMAIL: "/api/auth/verify-email/",
    VERIFY_PHONE: "/api/auth/verify-phone/",
  },
  USERS: {
    PROFILE: "/api/users/profile/",
    PROFILE_IMAGE: "/api/users/profile/image/",
    ADDRESSES: "/api/users/addresses/",
    ADDRESS_DETAIL: (id: string) => `/api/users/addresses/${id}/`,
  },
  DRIVERS: {
    REGISTER: "/api/drivers/register/",
    DOCUMENTS: "/api/drivers/documents/",
    PROFILE: "/api/drivers/profile/",
    AVAILABILITY: "/api/drivers/availability/",
    EARNINGS: "/api/drivers/earnings/",
    BOOKINGS: "/api/drivers/bookings/",
    LOCATION: "/api/drivers/location/",
    NEARBY: "/api/drivers/nearby/",
    ADMIN_LIST: "/api/admin/drivers/",
    ADMIN_VERIFY: (id: string) => `/api/admin/drivers/${id}/verify/`,
  },
  VEHICLES: {
    LIST: "/api/vehicles/",
    DETAIL: (id: string) => `/api/vehicles/${id}/`,
    CATEGORIES: "/api/vehicles/categories/",
  },
  LOCATIONS: {
    AUTOCOMPLETE: "/api/locations/autocomplete/",
    GEOCODE: "/api/locations/geocode/",
    REVERSE_GEOCODE: "/api/locations/reverse-geocode/",
    ROUTE_CALCULATE: "/api/routes/calculate/",
    ROUTE_ALTERNATIVES: "/api/routes/alternatives/",
  },
  BOOKINGS: {
    ESTIMATE: "/api/bookings/estimate/",
    LIST: "/api/bookings/",
    DETAIL: (id: string) => `/api/bookings/${id}/`,
    CANCEL: (id: string) => `/api/bookings/${id}/cancel/`,
    ACCEPT: (id: string) => `/api/bookings/${id}/accept/`,
    REJECT: (id: string) => `/api/bookings/${id}/reject/`,
    STATUS: (id: string) => `/api/bookings/${id}/status/`,
    TRACK: (id: string) => `/api/bookings/${id}/track/`,
  },
  PAYMENTS: {
    CREATE_ORDER: "/api/payments/create-order/",
    VERIFY: "/api/payments/verify/",
    HISTORY: "/api/payments/history/",
    REFUND: "/api/payments/refund/",
  },
  // Module H endpoints: confirm exact paths with backend team if different
  MODULES_H: {
    NOTIFICATIONS: "/api/notifications/",
    NOTIFICATION_READ: (id: string) => `/api/notifications/${id}/read/`,
    REVIEWS: "/api/reviews/",
    COUPONS: "/api/coupons/",
    COUPON_DETAIL: (id: string) => `/api/coupons/${id}/`,
    SUPPORT: "/api/support/tickets/",
    ADMIN_DASHBOARD: "/api/admin/dashboard/",
    ADMIN_CUSTOMERS: "/api/admin/customers/",
    ADMIN_BOOKINGS: "/api/admin/bookings/",
    ADMIN_REPORTS: "/api/admin/reports/",
    ADMIN_SETTINGS: "/api/admin/settings/",
  },
} as const;

export const BOOKING_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  searching: "Finding Driver",
  accepted: "Driver Accepted",
  driver_assigned: "Driver Assigned",
  arrived: "Driver Arrived",
  in_progress: "On Trip",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const ROLE_HOME_ROUTES = {
  customer: "/customer/dashboard",
  rider: "/rider/dashboard",
  admin: "/admin/dashboard",
} as const;

export const ROLE_TO_API_ID = {
  customer: 1,
  rider: 2,
  admin: 3,
} as const;

export const API_ID_TO_ROLE: Record<number, "customer" | "rider" | "admin"> = {
  1: "customer",
  2: "rider",
  3: "admin",
};
