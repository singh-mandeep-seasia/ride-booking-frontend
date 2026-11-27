import { useCallback, useEffect, useState } from "react";
import { ErrorState } from "@/components/common/ErrorState";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DataTable, type Column } from "@/components/tables/DataTable";
import { managerService } from "@/services/manager.service";
import type { SupportTicket } from "@/types";
import { handleAppError } from "@/utils/errorHandler";
import { formatDate } from "@/utils/formatters";

export function ManagerSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await managerService.getSupportTickets();
      setTickets(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(handleAppError(err, "ManagerSupport").message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const columns: Column<SupportTicket>[] = [
    {
      key: "subject",
      header: "Subject",
      render: (t) => (
        <div>
          <p className="font-semibold text-neutral-950">{t.subject}</p>
          <p className="line-clamp-1 text-xs text-neutral-500">{t.description}</p>
        </div>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      render: (t) => <span className="capitalize">{t.priority || "medium"}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (t) => <StatusBadge status={t.status} />,
    },
    {
      key: "created",
      header: "Created",
      render: (t) => <span className="text-xs text-neutral-500">{formatDate(t.created_at)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Support Desk</h1>
        <p className="text-sm text-neutral-500">Customer and driver support requests.</p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => void loadTickets()} />
      ) : (
        <DataTable
          columns={columns}
          data={tickets}
          keyExtractor={(t) => t.id}
          loading={loading}
          emptyTitle="No support tickets"
          emptyDescription="Incoming support tickets will appear here."
        />
      )}
    </div>
  );
}
