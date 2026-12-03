import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Check, MapPin, X } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { bookingService } from "@/services/booking.service";
import { driverService } from "@/services/driver.service";
import { toast } from "@/store/toastStore";
import type { Booking } from "@/types";
import {
  getStoredActiveRide,
  isDriverActiveStatus,
  setStoredActiveRide,
} from "@/utils/driverActiveRide";
import { handleAppError } from "@/utils/errorHandler";
import { formatCurrency } from "@/utils/formatters";

export function RiderRequestsPage() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<Booking[]>([]);
  const [activeRide, setActiveRide] = useState<Booking | null>(() =>
    getStoredActiveRide()
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pendingRes, allRes] = await Promise.all([
        driverService.getBookings({ status: "pending" }),
        driverService.getBookings(),
      ]);
      const pendingList = Array.isArray(pendingRes.data)
        ? pendingRes.data
        : pendingRes.data?.results ?? [];
      setRequests(
        pendingList.filter((b) => ["pending", "searching"].includes(b.status))
      );

      const allList = Array.isArray(allRes.data)
        ? allRes.data
        : allRes.data?.results ?? [];
      const currentActive =
        allList.find((b) => isDriverActiveStatus(b.status)) ?? null;
      setActiveRide(currentActive);
      setStoredActiveRide(currentActive);
    } catch (err) {
      setError(handleAppError(err, "RiderRequests").message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const handleAccept = async (req: Booking) => {
    const existingActive = activeRide ?? getStoredActiveRide();
    if (existingActive) {
      toast.warning(
        "Active ride in progress",
        "Complete your current ride before accepting another request."
      );
      return;
    }

    const id = String(req.id);
    setActingId(id);
    try {
      const res = await bookingService.accept(id);
      const accepted = res.data ?? { ...req, status: "accepted" };
      setStoredActiveRide(accepted);
      setActiveRide(accepted);
      toast.success("Ride accepted!", "Navigate to pickup location.");
      navigate("/rider/active-ride");
    } catch (err) {
      toast.error("Could not accept ride", handleAppError(err, "RiderRequests.accept").message);
      void loadRequests();
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (id: string) => {
    setActingId(id);
    try {
      await bookingService.reject(id);
      toast.info("Ride declined");
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      toast.error("Action failed", handleAppError(err, "RiderRequests.reject").message);
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Incoming Ride Requests</h1>
          <p className="text-sm text-zinc-400">
            Accept or decline nearby trip requests. Accepted rides must be started within 30 minutes or they are automatically cancelled.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void loadRequests()}>
          Refresh
        </Button>
      </div>

      {activeRide && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">You already have an active ride</p>
              <p className="text-xs text-amber-800">
                Complete or cancel your current trip before accepting a new request.
              </p>
            </div>
          </div>
          <Button size="sm" onClick={() => navigate("/rider/active-ride")}>
            Go to Active Ride
          </Button>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Checking for ride requests..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadRequests()} />
      ) : requests.length === 0 ? (
        <EmptyState
          showIllustration
          title="No incoming requests"
          description="Stay online and new ride requests near you will appear here."
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <Card key={req.id}>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between">
                  <StatusBadge status={req.status} />
                  <span className="text-lg font-bold text-white">
                    {formatCurrency(req.estimated_fare)}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                    <div>
                      <p className="text-xs text-zinc-400">Pickup</p>
                      <p className="font-medium">{req.pickup_address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div>
                      <p className="text-xs text-zinc-400">Destination</p>
                      <p className="font-medium">{req.dropoff_address}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <Button
                    variant="outline"
                    disabled={actingId === String(req.id)}
                    onClick={() => void handleReject(String(req.id))}
                  >
                    <X className="h-4 w-4" />
                    Decline
                  </Button>
                  <Button
                    disabled={Boolean(activeRide) || actingId === String(req.id)}
                    onClick={() => void handleAccept(req)}
                  >
                    <Check className="h-4 w-4" />
                    {activeRide ? "Active Ride Open" : "Accept Ride"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
