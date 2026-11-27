import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Car, CheckCircle2, DollarSign, ShieldAlert, Users, XCircle } from "lucide-react";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { managerService } from "@/services/manager.service";
import type { AdminDashboardStats } from "@/types";
import { handleAppError } from "@/utils/errorHandler";
import { formatCurrency, formatDate } from "@/utils/formatters";

export function ManagerDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await managerService.getDashboardStats();
      setStats(res.data);
    } catch (err) {
      setError(handleAppError(err, "ManagerDashboard").message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  if (loading) return <LoadingSpinner label="Loading operations overview..." />;
  if (error) return <ErrorState message={error} onRetry={() => void loadStats()} />;

  const kpis = [
    { label: "Total Revenue", value: formatCurrency(stats?.total_revenue), icon: DollarSign },
    { label: "Total Customers", value: stats?.total_customers ?? 0, icon: Users },
    { label: "Total Drivers", value: stats?.total_drivers ?? 0, icon: ShieldAlert },
    { label: "Active Rides", value: stats?.active_rides ?? 0, icon: Car },
    { label: "Completed Rides", value: stats?.completed_rides ?? 0, icon: CheckCircle2 },
    { label: "Cancelled Rides", value: stats?.cancelled_rides ?? 0, icon: XCircle },
  ];

  const series = stats?.revenue_series ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Operations Overview</h1>
          <p className="text-sm text-neutral-500">
            Live platform metrics, revenue analytics, and driver verification queue.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/manager/drivers">
            Pending Verifications ({stats?.pending_driver_verifications ?? 0})
          </Link>
        </Button>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-neutral-500">
                  <span className="text-xs font-medium">{kpi.label}</span>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="mt-2 text-xl font-bold text-neutral-950">{kpi.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Analytics</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {series.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-neutral-400">
                No revenue time-series returned by backend.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0a0a0a"
                    fill="#0a0a0a"
                    fillOpacity={0.1}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ride Activity</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {series.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-neutral-400">
                No ride activity series returned by backend.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="rides" fill="#0a0a0a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Bookings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Bookings</CardTitle>
          <Link to="/manager/bookings" className="text-sm font-medium text-neutral-600 hover:text-neutral-950">
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {!stats?.recent_bookings?.length ? (
            <p className="text-sm text-neutral-500">No recent bookings to display.</p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {stats.recent_bookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-neutral-950">
                      {b.pickup_address} &rarr; {b.dropoff_address}
                    </p>
                    <p className="text-xs text-neutral-500">{formatDate(b.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={b.status} />
                    <span className="font-semibold">
                      {formatCurrency(b.final_fare ?? b.estimated_fare)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
