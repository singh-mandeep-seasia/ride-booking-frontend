import api from "./api";
import { API_ENDPOINTS } from "@/constants";
import type { AppNotification } from "@/types";

export const notificationService = {
  getAll: () =>
    api.get<AppNotification[] | { results: AppNotification[] }>(
      API_ENDPOINTS.MODULES_H.NOTIFICATIONS
    ),

  markAsRead: (id: string) =>
    api.patch(API_ENDPOINTS.MODULES_H.NOTIFICATION_READ(id)),
};
