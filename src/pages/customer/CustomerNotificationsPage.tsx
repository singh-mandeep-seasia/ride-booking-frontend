import { Bell, Check } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNotifications } from "@/hooks/useNotifications";
import { formatDate } from "@/utils/formatters";

export function CustomerNotificationsPage() {
  const { notifications, loading, error, refetch, markAsRead } = useNotifications();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <p className="text-sm text-neutral-500">Trip updates, payment alerts, and promotions.</p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void refetch()} />
      ) : notifications.length === 0 ? (
        <EmptyState
          title="All caught up"
          description="You have no notifications right now."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <Card key={item.id} className={item.is_read ? "opacity-75" : "border-neutral-950"}>
              <CardContent className="flex items-start justify-between gap-4 p-5">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                    <Bell className="h-4 w-4 text-neutral-800" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-neutral-950">{item.title}</p>
                    <p className="mt-1 text-sm text-neutral-600">{item.message}</p>
                    <p className="mt-1.5 text-xs text-neutral-400">
                      {formatDate(item.created_at)}
                    </p>
                  </div>
                </div>
                {!item.is_read && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void markAsRead(item.id)}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mark read
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
