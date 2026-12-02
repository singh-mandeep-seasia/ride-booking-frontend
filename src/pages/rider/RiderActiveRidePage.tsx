import { useCallback, useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { RideMap } from "@/components/maps/RideMap";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { bookingService } from "@/services/booking.service";
import { driverService } from "@/services/driver.service";
import { toast } from "@/store/toastStore";
import type { Booking, BookingStatus } from "@/types";
import {
  getStoredActiveRide,
  isDriverActiveStatus,
  setStoredActiveRide,
} from "@/utils/driverActiveRide";
import { handleAppError } from "@/utils/errorHandler";
import { formatCurrency, formatDistance, formatDuration } from "@/utils/formatters";

export function RiderActiveRidePage() {
  const [ride, setRide] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [updating, setUpdating] = useState(false);

  const loadActiveRide = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await driverService.getBookings();
      const list = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
      const active =
        list.find((b) => isDriverActiveStatus(b.status)) ??
        getStoredActiveRide();
      setRide(active);
      setStoredActiveRide(active);
    } catch (err) {
      setError(handleAppError(err, "RiderActiveRide").message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadActiveRide();
  }, [loadActiveRide]);

  // Periodically send browser GPS coordinates when on an active ride
  useEffect(() => {
    if (!ride || !navigator.geolocation) return;
    const interval = setInterval(() => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          void driverService
            .updateLocation(pos.coords.latitude, pos.coords.longitude)
            .catch(() => {});
        },
        () => {}
      );
    }, 10000);
    return () => clearInterval(interval);
  }, [ride]);

  const handleStatusUpdate = async (nextStatus: BookingStatus) => {
    if (!ride) return;
    setUpdating(true);
    try {
      const res = await bookingService.updateStatus(
        ride.id,
        nextStatus,
        nextStatus === "in_progress" && otp ? otp : undefined
      );
      setRide(res.data);
      toast.success(`Trip updated to ${nextStatus.replace("_", " ")}`);
      if (nextStatus === "completed" || nextStatus === "cancelled") {
        setStoredActiveRide(null);
        setRide(null);
      } else {
        setStoredActiveRide(res.data);
      }
    } catch (err) {
      toast.error("Update failed", handleAppError(err, "RiderActiveRide.status").message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading active trip..." />;
  if (error) return <ErrorState message={error} onRetry={() => void loadActiveRide()} />;
  if (!ride) {
    return (
      <EmptyState
        showIllustration
        title="No active ride"
        description="Accept a ride request from the Requests tab to start a trip."
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Active Trip</CardTitle>
            <StatusBadge status={ride.status} />
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {ride.customer_name && (
              <div className="flex items-center justify-between rounded-xl bg-neutral-50 p-3.5">
                <div>
                  <p className="text-xs text-neutral-500">Passenger</p>
                  <p className="font-semibold text-neutral-950">{ride.customer_name}</p>
                </div>
                {ride.customer_phone && (
                  <Button variant="outline" size="icon" asChild>
                    <a href={`tel:${ride.customer_phone}`} aria-label="Call passenger">
                      <Phone className="h-4 w-4" />
                    </a>
                  </Button>
                )}
              </div>
            )}

            <div>
              <p className="text-xs text-neutral-500">Pickup</p>
              <p className="font-medium">{ride.pickup_address}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">Destination</p>
              <p className="font-medium">{ride.dropoff_address}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-neutral-50 p-3">
              <div>
                <p className="text-xs text-neutral-500">Est. Fare</p>
                <p className="font-bold">{formatCurrency(ride.estimated_fare)}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Distance</p>
                <p className="font-semibold">{formatDistance(ride.distance_km)}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">ETA</p>
                <p className="font-semibold">{formatDuration(ride.duration_minutes)}</p>
              </div>
            </div>

            {(ride.status === "accepted" || ride.status === "driver_assigned") && (
              <Button
                className="w-full"
                size="lg"
                disabled={updating}
                onClick={() => void handleStatusUpdate("arrived")}
              >
                Mark Arrived at Pickup
              </Button>
            )}

            {ride.status === "arrived" && (
              <div className="space-y-2.5">
                <Input
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter passenger OTP (if required)"
                />
                <Button
                  className="w-full"
                  size="lg"
                  disabled={updating}
                  onClick={() => void handleStatusUpdate("in_progress")}
                >
                  Start Trip
                </Button>
              </div>
            )}

            {ride.status === "in_progress" && (
              <Button
                className="w-full"
                size="lg"
                disabled={updating}
                onClick={() => void handleStatusUpdate("completed")}
              >
                Complete Trip
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-7">
        <div className="h-[420px] lg:h-[580px]">
          <RideMap
            pickup={{
              lat: ride.pickup_latitude,
              lng: ride.pickup_longitude,
              label: ride.pickup_address,
            }}
            dropoff={{
              lat: ride.dropoff_latitude,
              lng: ride.dropoff_longitude,
              label: ride.dropoff_address,
            }}
          />
        </div>
      </div>
    </div>
  );
}
