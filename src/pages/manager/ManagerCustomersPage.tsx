import { useCallback, useEffect, useState } from "react";
import { ErrorState } from "@/components/common/ErrorState";
import { Pagination } from "@/components/common/Pagination";
import { SearchInput } from "@/components/common/SearchInput";
import { DataTable, type Column } from "@/components/tables/DataTable";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDebounce } from "@/hooks/useDebounce";
import { managerService } from "@/services/manager.service";
import type { User } from "@/types";
import { handleAppError } from "@/utils/errorHandler";
import { formatDate } from "@/utils/formatters";

export function ManagerCustomersPage() {
  const [customers, setCustomers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<User | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await managerService.getCustomers({
        search: debouncedSearch || undefined,
        page,
      });
      if (Array.isArray(res.data)) {
        setCustomers(res.data);
        setTotalCount(res.data.length);
      } else {
        setCustomers(res.data?.results ?? []);
        setTotalCount(res.data?.count ?? 0);
      }
    } catch (err) {
      setError(handleAppError(err, "ManagerCustomers").message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const columns: Column<User>[] = [
    {
      key: "name",
      header: "Customer",
      render: (row) => (
        <div>
          <p className="font-semibold text-neutral-950">{row.full_name || "—"}</p>
          <p className="text-xs text-neutral-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      render: (row) => row.phone || "—",
    },
    {
      key: "verified",
      header: "Email Verified",
      render: (row) => (row.is_email_verified ? "Verified" : "Pending"),
    },
    {
      key: "joined",
      header: "Joined",
      render: (row) => <span className="text-xs text-neutral-500">{formatDate(row.created_at)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
          <p className="text-sm text-neutral-500">Search and inspect passenger accounts.</p>
        </div>
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search name, email, or phone..."
          className="sm:w-72"
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => void loadCustomers()} />
      ) : (
        <>
          <DataTable
            columns={columns}
            data={customers}
            keyExtractor={(r) => r.id}
            loading={loading}
            onRowClick={setSelected}
            emptyTitle="No customers found"
            emptyDescription="No customer records match your query."
          />
          <Pagination
            page={page}
            totalPages={Math.max(1, Math.ceil(totalCount / 10))}
            onPageChange={setPage}
          />
        </>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.full_name || "Customer Details"}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="mt-4 space-y-2 text-sm">
              <p>
                <span className="text-neutral-500">Email:</span> {selected.email}
              </p>
              <p>
                <span className="text-neutral-500">Phone:</span> {selected.phone || "—"}
              </p>
              <p>
                <span className="text-neutral-500">Joined:</span> {formatDate(selected.created_at)}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
