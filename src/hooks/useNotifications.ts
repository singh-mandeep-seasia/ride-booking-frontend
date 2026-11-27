import { useCallback, useEffect, useState } from "react";
import { notificationService } from "@/services/notification.service";
import type { AppNotification } from "@/types";
import { handleAppError } from "@/utils/errorHandler";

export function useNotifications() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await notificationService.getAll();
      const list = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
      setNotifications(list);
    } catch (err) {
      const normalized = handleAppError(err, "useNotifications");
      setError(normalized.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      handleAppError(err, "useNotifications.markAsRead");
    }
  }, []);

  useEffect(() => {
    void fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refetch: fetchNotifications,
    markAsRead,
  };
}
