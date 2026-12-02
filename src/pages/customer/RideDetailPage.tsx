import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Phone, Star } from "lucide-react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { StatusBadge } from "@/components/common/StatusBadge";
import { RideMap } from "@/components/maps/RideMap";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { bookingService } from "@/services/booking.service";
import { managerService } from "@/services/manager.service";
import { paymentService } from "@/services/payment.service";
import { toast } from "@/store/toastStore";
import type { Booking } from "@/types";
import { setStoredCustomerActiveBooking } from "@/utils/customerActiveBooking";
import { handleAppError } from "@/utils/errorHandler";
import { formatCurrency, formatDistance, formatDuration } from "@/utils/formatters";

const ACTIVE_STATUSES = ["pending", "searching", "accepted", "driver_assigned", "arrived", "in_progress"];

export function RideDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [driverPos, setDriverPos] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [rated, setRated] = useState(false);

  const loadBooking = useCallback(async () => {
    if (!id) return;
    try {
      const res = await bookingService.getById(id);
      setBooking(res.data);
      setStoredCustomerActiveBooking(res.data);
      if (res.data.driver?.current_latitude && res.data.driver?.current_longitude) {
        setDriverPos({
          lat: res.data.driver.current_latitude,
          lng: res.data.driver.current_longitude,
        });
      }
      setError(null);
    } catch (err) {
      setError(handleAppError(err, "RideDetail.load").message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadBooking();
  }, [loadBooking]);

  const bookingStatus = booking?.status;
  // Poll GET /api/v1/bookings/{id}/track/ while ride is active
  useEffect(() => {
    if (!id || !bookingStatus || !ACTIVE_STATUSES.includes(bookingStatus)) return;

    const interval = setInterval(() => {
      bookingService
        .track(id)
        .then((res) => {
          if (res.data.booking) {
            setBooking((prev) => ({
              ...(prev ?? ({} as Booking)),
              ...res.data.booking,
              driver: res.data.driver
                ? {
                    id: res.data.driver.id,
                    full_name: res.data.driver.name ?? prev?.driver?.full_name ?? "Driver",
                    phone: res.data.driver.phone ?? prev?.driver?.phone,
                    rating: res.data.driver.rating ?? prev?.driver?.rating,
                    current_latitude: res.data.driver.latitude ?? undefined,
                    current_longitude: res.data.driver.longitude ?? undefined,
                    vehicle_model: res.data.driver.vehicle_model,
                    vehicle_plate: res.data.driver.vehicle_plate,
                  }
                : prev?.driver,
            }));
          }
          const driverLat = res.data.driver?.latitude ?? res.data.driver_latitude;
          const driverLng = res.data.driver?.longitude ?? res.data.driver_longitude;
          if (driverLat != null && driverLng != null) {
            setDriverPos({
              lat: driverLat,
              lng: driverLng,
            });
          }
        })
        .catch(() => {
          // Silent retry on next poll tick
        });
    }, 5000);

    return () => clearInterval(interval);
  }, [id, bookingStatus]);

  const handleCancelRide = async () => {
    if (!id) return;
    setCancelling(true);
    try {
      const res = await bookingService.cancel(id);
      setBooking(res.data);
      setStoredCustomerActiveBooking(null);
      setCancelOpen(false);
      toast.info("Ride cancelled");
    } catch (err) {
      toast.error("Cancellation failed", handleAppError(err, "RideDetail.cancel").message);
    } finally {
      setCancelling(false);
    }
  };

  const handlePayNow = async () => {
    if (!booking) return;
    setPaying(true);
    try {
      const orderRes = await paymentService.createOrder({
        booking_id: booking.id,
        amount: booking.final_fare ?? booking.estimated_fare,
      });
      await paymentService.verify({
        booking_id: booking.id,
        order_id: orderRes.data.order_id,
      });
      toast.success("Payment verified", "Your trip payment is complete.");
      void loadBooking();
    } catch (err) {
      toast.error("Payment failed", handleAppError(err, "RideDetail.pay").message);
    } finally {
      setPaying(false);
    }
  };

  const handleRateDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    try {
      await managerService.submitReview({
        booking_id: booking.id,
        rating,
        comment,
      });
      setRated(true);
      toast.success("Thank you for your feedback!");
    } catch (err) {
      toast.error("Could not submit rating", handleAppError(err, "RideDetail.rate").message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading ride details..." />;
  if (error || !booking) return <ErrorState message={error || "Ride not found"} onRetry={() => void loadBooking()} />;

  const isActive = ACTIVE_STATUSES.includes(booking.status);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Trip #{String(booking.id).slice(0, 8)}</CardTitle>
            <StatusBadge status={booking.status} />
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="text-xs text-neutral-500">Pickup</p>
              <p className="font-medium text-neutral-950">{booking.pickup_address}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">Destination</p>
              <p className="font-medium text-neutral-950">{booking.dropoff_address}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-neutral-50 p-3">
              <div>
                <p className="text-xs text-neutral-500">Fare</p>
                <p className="font-bold">
                  {formatCurrency(booking.final_fare ?? booking.estimated_fare)}
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Distance</p>
                <p className="font-semibold">{formatDistance(booking.distance_km)}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Duration</p>
                <p className="font-semibold">{formatDuration(booking.duration_minutes)}</p>
              </div>
            </div>

            {booking.otp && isActive && (
              <div className="rounded-xl border border-neutral-200 bg-neutral-950 p-4 text-white">
                <p className="text-xs text-neutral-300">Share OTP with driver to start ride</p>
                <p className="mt-1 text-2xl font-bold tracking-widest">{booking.otp}</p>
              </div>
            )}

            {booking.driver && (
              <div className="flex items-center justify-between rounded-xl border border-neutral-200 p-4">
                <div>
                  <p className="font-semibold text-neutral-950">{booking.driver.full_name}</p>
                  <p className="text-xs text-neutral-500">
                    {booking.driver.vehicle
                      ? `${booking.driver.vehicle.make} ${booking.driver.vehicle.model} • ${booking.driver.vehicle.license_plate}`
                      : "Verified Driver"}
                  </p>
                  {booking.driver.rating && (
                    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-500" />
                      {booking.driver.rating.toFixed(1)}
                    </p>
                  )}
                </div>
                {booking.driver.phone && (
                  <Button variant="outline" size="icon" asChild>
                    <a href={`tel:${booking.driver.phone}`} aria-label="Call driver">
                      <Phone className="h-4 w-4" />
                    </a>
                  </Button>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              {isActive && booking.status !== "in_progress" && (
                <Button variant="destructive" onClick={() => setCancelOpen(true)}>
                  Cancel Ride
                </Button>
              )}
              {booking.status === "completed" && booking.payment_status !== "paid" && (
                <Button onClick={() => void handlePayNow()} disabled={paying}>
                  {paying ? "Processing Payment..." : "Pay for Ride"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {booking.status === "completed" && !rated && (
          <Card>
            <CardHeader>
              <CardTitle>Rate your driver</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRateDriver} className="space-y-3">
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      className="rounded-lg p-1.5 hover:bg-neutral-100"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          value <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-neutral-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <Input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Optional feedback about your trip..."
                />
                <Button type="submit">Submit Rating</Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="lg:col-span-7">
        <div className="h-[460px] lg:h-[620px]">
          <RideMap
            pickup={{
              lat: booking.pickup_latitude,
              lng: booking.pickup_longitude,
              label: booking.pickup_address,
            }}
            dropoff={{
              lat: booking.dropoff_latitude,
              lng: booking.dropoff_longitude,
              label: booking.dropoff_address,
            }}
            driver={
              driverPos
                ? { lat: driverPos.lat, lng: driverPos.lng, label: booking.driver?.full_name || "Driver" }
                : null
            }
            distanceKm={booking.distance_km}
            durationMinutes={booking.duration_minutes}
          />
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel this ride?"
        description="Cancellation fees may apply depending on your trip status."
        confirmLabel="Yes, cancel ride"
        destructive
        loading={cancelling}
        onConfirm={() => void handleCancelRide()}
      />
    </div>
  );
}
