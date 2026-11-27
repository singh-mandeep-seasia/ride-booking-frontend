import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorState } from "@/components/common/ErrorState";
import { SearchInput } from "@/components/common/SearchInput";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DataTable, type Column } from "@/components/tables/DataTable";
import { useDebounce } from "@/hooks/useDebounce";
import { useDrivers } from "@/hooks/useDrivers";
import type { DriverProfile } from "@/types";

export function ManagerDriversPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const debouncedSearch = useDebounce(search, 300);

  const queryParams = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      status: statusFilter === "all" ? undefined : statusFilter,
    }),
    [debouncedSearch, statusFilter]
  );

  const { drivers, loading, error, refetch } = useDrivers(queryParams);

  const columns: Column<DriverProfile>[] = [
    {
      key: "name",
      header: "Driver",
      render: (row) => (
        <div>
          <p className="font-semibold text-neutral-950">
            {row.full_name || row.user?.full_name || "Driver"}
          </p>
          <p className="text-xs text-neutral-500">{row.email || row.user?.email}</p>
        </div>
      ),
    },
    {
      key: "license",
      header: "Licence",
      render: (row) => <span className="font-mono text-xs">{row.license_number || "—"}</span>,
    },
    {
      key: "online",
      header: "Availability",
      render: (row) => (row.is_online ? "Online" : "Offline"),
    },
    {
      key: "status",
      header: "Verification",
      render: (row) => <StatusBadge status={row.verification_status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Drivers</h1>
        <p className="text-sm text-neutral-500">Review driver profiles and KYC verification status.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search driver name or licence..."
          className="sm:w-72"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-lg border border-neutral-200 bg-white px-3 text-sm"
        >
          <option value="all">All verification statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => void refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={drivers}
          keyExtractor={(r) => r.id}
          loading={loading}
          onRowClick={(driver) => navigate(`/manager/drivers/${driver.id}`)}
          emptyTitle="No drivers found"
          emptyDescription="No drivers match your current search or filter."
        />
      )}
    </div>
  );
}
