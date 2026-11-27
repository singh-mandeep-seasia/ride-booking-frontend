import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, MapPin, X } from "lucide-react";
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
import { handleAppError } from "@/utils/errorHandler";
import { formatCurrency } from "@/utils/formatters";

export function RiderRequestsPage() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await driverService.getBookings({ status: "pending" });
      const list = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
      setRequests(list.filter((b) => ["pending", "searching"].includes(b.status)));
    } catch (err) {
      setError(handleAppError(err, "RiderRequests").message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const handleAccept = async (id: string) => {
    setActingId(id);
    try {
      await bookingService.accept(id);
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
          <p className="text-sm text-neutral-500">Accept or decline nearby trip requests.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void loadRequests()}>
          Refresh
        </Button>
      </div>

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
                  <span className="text-lg font-bold text-neutral-950">
                    {formatCurrency(req.estimated_fare)}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-950" />
                    <div>
                      <p className="text-xs text-neutral-500">Pickup</p>
                      <p className="font-medium">{req.pickup_address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div>
                      <p className="text-xs text-neutral-500">Destination</p>
                      <p className="font-medium">{req.dropoff_address}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <Button
                    variant="outline"
                    disabled={actingId === req.id}
                    onClick={() => void handleReject(req.id)}
                  >
                    <X className="h-4 w-4" />
                    Decline
                  </Button>
                  <Button
                    disabled={actingId === req.id}
                    onClick={() => void handleAccept(req.id)}
                  >
                    <Check className="h-4 w-4" />
                    Accept Ride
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
