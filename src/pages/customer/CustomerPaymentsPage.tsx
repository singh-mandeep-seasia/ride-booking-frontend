import { useCallback, useEffect, useState } from "react";
import { ErrorState } from "@/components/common/ErrorState";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DataTable, type Column } from "@/components/tables/DataTable";
import { paymentService } from "@/services/payment.service";
import type { PaymentTransaction } from "@/types";
import { handleAppError } from "@/utils/errorHandler";
import { formatCurrency, formatDate } from "@/utils/formatters";

export function CustomerPaymentsPage() {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await paymentService.getHistory();
      const list = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
      setTransactions(list);
    } catch (err) {
      setError(handleAppError(err, "CustomerPayments").message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  const columns: Column<PaymentTransaction>[] = [
    {
      key: "id",
      header: "Transaction ID",
      render: (row) => <span className="font-mono text-xs">{String(row.id).slice(0, 10)}</span>,
    },
    {
      key: "booking",
      header: "Booking",
      render: (row) => <span className="font-mono text-xs">#{String(row.booking_id).slice(0, 8)}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      render: (row) => <span className="font-semibold">{formatCurrency(row.amount, row.currency)}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "refund",
      header: "Refund",
      render: (row) => row.refund_status || "—",
    },
    {
      key: "date",
      header: "Date",
      render: (row) => <span className="text-xs text-zinc-400">{formatDate(row.created_at)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Payments &amp; Receipts</h1>
        <p className="text-sm text-zinc-400">Review your ride transactions and refund statuses.</p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => void loadPayments()} />
      ) : (
        <DataTable
          columns={columns}
          data={transactions}
          keyExtractor={(row) => row.id}
          loading={loading}
          emptyTitle="No payment history"
          emptyDescription="Your completed ride payments and receipts will appear here."
        />
      )}
    </div>
  );
}
