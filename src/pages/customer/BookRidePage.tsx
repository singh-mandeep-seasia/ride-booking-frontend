import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, MapPin, Navigation, Tag, Users } from "lucide-react";
import vehicleMotoImg from "@/assets/images/vehicle-moto.jpg";
import vehicleSedanImg from "@/assets/images/vehicle-sedan.jpg";
import vehicleSuvImg from "@/assets/images/vehicle-suv.jpg";
import { Modal } from "@/components/common/Modal";
import { LocationAutocompleteInput } from "@/components/forms/LocationAutocompleteInput";
import { RideMap } from "@/components/maps/RideMap";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { bookingService } from "@/services/booking.service";
import { locationService } from "@/services/location.service";
import { vehicleService } from "@/services/vehicle.service";
import { useBookingStore } from "@/store/bookingStore";
import { toast } from "@/store/toastStore";
import type { FareEstimateResponse, VehicleCategory } from "@/types";
import { cn } from "@/utils/cn";
import { handleAppError } from "@/utils/errorHandler";
import {
  formatCurrency,
  formatDistance,
  formatDuration,
} from "@/utils/formatters";

function getCategoryImage(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("suv") || lower.includes("xl")) return vehicleSuvImg;
  if (
    lower.includes("moto") ||
    lower.includes("bike") ||
    lower.includes("scooter")
  ) {
    return vehicleMotoImg;
  }
  return vehicleSedanImg;
}

export function BookRidePage() {
  const navigate = useNavigate();
  const {
    pickup,
    dropoff,
    route,
    selectedCategory,
    couponCode,
    setPickup,
    setDropoff,
    setRoute,
    setSelectedCategory,
    setCouponCode,
    resetDraft,
  } = useBookingStore();

  const [pickupQuery, setPickupQuery] = useState(
    pickup?.address || pickup?.label || "",
  );
  const [dropoffQuery, setDropoffQuery] = useState(
    dropoff?.address || dropoff?.label || "",
  );
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [estimate, setEstimate] = useState<FareEstimateResponse | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  useEffect(() => {
    vehicleService
      .getCategories()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setCategories(res.data);
          if (!useBookingStore.getState().selectedCategory) {
            setSelectedCategory(res.data[0]);
          }
        }
      })
      .catch((err) => handleAppError(err, "BookRide.categories"));
  }, [setSelectedCategory]);

  const handleCalculateRouteAndFare = async (
    appliedCoupon?: string,
    categoryOverride?: VehicleCategory,
  ) => {
    if (!pickup || !dropoff) {
      toast.warning(
        "Select locations",
        "Please choose both pickup and destination.",
      );
      return;
    }

    const activeCategory = categoryOverride ?? selectedCategory ?? categories[0];

    setCalculating(true);
    try {
      const [routeRes, estimateRes] = await Promise.all([
        locationService.calculateRoute({
          pickup_latitude: pickup.latitude,
          pickup_longitude: pickup.longitude,
          dropoff_latitude: dropoff.latitude,
          dropoff_longitude: dropoff.longitude,
        }),
        bookingService.estimate({
          pickup_latitude: pickup.latitude,
          pickup_longitude: pickup.longitude,
          dropoff_latitude: dropoff.latitude,
          dropoff_longitude: dropoff.longitude,
          vehicle_category_id: activeCategory?.id,
          coupon_code: (appliedCoupon ?? couponCode) || undefined,
        }),
      ]);

      setRoute(routeRes.data);
      setEstimate(estimateRes.data);

      if (
        estimateRes.data.categories &&
        estimateRes.data.categories.length > 0
      ) {
        setCategories(estimateRes.data.categories);
        if (!activeCategory) {
          setSelectedCategory(estimateRes.data.categories[0]);
        }
      } else if (estimateRes.data.vehicle_category) {
        const estCat = estimateRes.data.vehicle_category;
        const estId = String(estCat.id);
        const estFare =
          estimateRes.data.final_fare ?? estimateRes.data.estimated_fare;

        setCategories((prev) => {
          if (prev.length === 0) {
            const fallback: VehicleCategory = {
              ...estCat,
              id: estId,
              base_fare: estimateRes.data.base_fare,
              estimated_fare: estFare,
            };
            setSelectedCategory(fallback);
            return [fallback];
          }
          const updated = prev.map((c) =>
            String(c.id) === estId
              ? {
                  ...c,
                  base_fare: estimateRes.data.base_fare ?? c.base_fare,
                  estimated_fare: estFare ?? c.estimated_fare,
                }
              : c,
          );
          const match = updated.find((c) => String(c.id) === estId) ?? updated[0];
          if (match) {
            setSelectedCategory(match);
          }
          return updated;
        });
      }
    } catch (err) {
      const normalized = handleAppError(err, "BookRide.estimate");
      toast.error("Unable to calculate fare", normalized.message);
    } finally {
      setCalculating(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!pickup || !dropoff || !selectedCategory) {
      toast.warning(
        "Incomplete booking",
        "Select pickup, destination, and vehicle type.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookingService.create({
        pickup_address: pickup.address || pickup.label,
        pickup_latitude: pickup.latitude,
        pickup_longitude: pickup.longitude,
        dropoff_address: dropoff.address || dropoff.label,
        dropoff_latitude: dropoff.latitude,
        dropoff_longitude: dropoff.longitude,
        vehicle_category_id: selectedCategory.id,
        coupon_code: couponCode || undefined,
      });

      toast.success("Ride booked!", "Searching for nearby drivers.");
      setConfirmModalOpen(false);
      resetDraft();
      navigate(`/customer/ride/${res.data.id}`);
    } catch (err) {
      const normalized = handleAppError(err, "BookRide.create");
      toast.error("Booking failed", normalized.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left Booking Panel */}
      <div className="space-y-5 lg:col-span-5">
        <Card>
          <CardHeader>
            <CardTitle>Book a Ride</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Pickup location</Label>
              <LocationAutocompleteInput
                value={pickupQuery}
                onChange={setPickupQuery}
                onSelect={(loc) => setPickup(loc)}
                placeholder="Where should we pick you up?"
                dotColor="black"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Destination</Label>
              <LocationAutocompleteInput
                value={dropoffQuery}
                onChange={setDropoffQuery}
                onSelect={(loc) => setDropoff(loc)}
                placeholder="Where are you going?"
                dotColor="emerald"
              />
            </div>

            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled={calculating || !pickup || !dropoff}
              onClick={() => void handleCalculateRouteAndFare()}
            >
              {calculating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Calculating route &amp; fares...
                </>
              ) : (
                <>
                  <Navigation className="h-4 w-4" />
                  Get Route &amp; Fare Estimate
                </>
              )}
            </Button>

            {route && (
              <div className="flex items-center justify-between rounded-xl bg-neutral-100 px-4 py-3 text-sm">
                <div>
                  <span className="text-neutral-500">Distance: </span>
                  <span className="font-semibold">
                    {formatDistance(route.distance_km)}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500">ETA: </span>
                  <span className="font-semibold">
                    {formatDuration(route.duration_minutes)}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vehicle Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Choose a Vehicle</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {categories.length === 0 ? (
              <p className="text-sm text-neutral-500">
                Enter your pickup and destination to view available vehicle
                options.
              </p>
            ) : (
              categories.map((cat) => {
                const isSelected = selectedCategory?.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      if (pickup && dropoff && estimate) {
                        void handleCalculateRouteAndFare(undefined, cat);
                      }
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition-all",
                      isSelected
                        ? "border-neutral-950 bg-neutral-50 ring-1 ring-neutral-950"
                        : "border-neutral-200 hover:border-neutral-300",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={cat.image_url || getCategoryImage(cat.name)}
                        alt={cat.name}
                        className="h-12 w-16 rounded-lg bg-white object-contain p-1"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-neutral-950">
                            {cat.name}
                          </p>
                          <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                            <Users className="h-3 w-3" />
                            {cat.capacity}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500">
                          {cat.eta_minutes
                            ? `${cat.eta_minutes} min away`
                            : "Nearby"}
                          {cat.description ? ` • ${cat.description}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-neutral-950">
                        {formatCurrency(cat.estimated_fare ?? cat.base_fare)}
                      </p>
                    </div>
                  </button>
                );
              })
            )}

            {/* Coupon */}
            <div className="flex gap-2 pt-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <Input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Promo code"
                  className="pl-9"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={!pickup || !dropoff || calculating}
                onClick={() => void handleCalculateRouteAndFare(couponCode)}
              >
                Apply
              </Button>
            </div>

            {(estimate?.discount ?? estimate?.discount_amount) ? (
              <p className="text-xs font-medium text-emerald-700">
                Coupon applied: -{formatCurrency(estimate?.discount ?? estimate?.discount_amount ?? 0)}
              </p>
            ) : null}

            <Button
              type="button"
              size="lg"
              className="mt-2 w-full"
              disabled={submitting || !pickup || !dropoff || !selectedCategory}
              onClick={() => setConfirmModalOpen(true)}
            >
              Confirm &amp; Book Ride
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Right Interactive Map */}
      <div className="lg:col-span-7">
        <div className="sticky top-24 h-[460px] lg:h-[680px]">
          <RideMap
            pickup={
              pickup
                ? {
                    lat: pickup.latitude,
                    lng: pickup.longitude,
                    label: pickup.label,
                  }
                : null
            }
            dropoff={
              dropoff
                ? {
                    lat: dropoff.latitude,
                    lng: dropoff.longitude,
                    label: dropoff.label,
                  }
                : null
            }
            routeCoords={route?.polyline ?? route?.geometry}
            distanceKm={route?.distance_km}
            durationMinutes={route?.duration_minutes}
          />
        </div>
      </div>

      <Modal
        open={confirmModalOpen}
        onOpenChange={setConfirmModalOpen}
        title="Confirm your ride"
        description="Review your trip summary before requesting a driver."
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setConfirmModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={submitting}
              onClick={() => void handleConfirmBooking()}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Requesting driver...
                </>
              ) : (
                "Request Ride Now"
              )}
            </Button>
          </>
        }
      >
        <div className="space-y-4 text-sm">
          <div className="space-y-2.5 rounded-xl bg-neutral-50 p-3.5">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-950" />
              <div>
                <p className="text-xs text-neutral-500">Pickup</p>
                <p className="font-medium text-neutral-950">
                  {pickup?.address || pickup?.label}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <p className="text-xs text-neutral-500">Destination</p>
                <p className="font-medium text-neutral-950">
                  {dropoff?.address || dropoff?.label}
                </p>
              </div>
            </div>
          </div>

          {selectedCategory && (
            <div className="flex items-center justify-between rounded-xl border border-neutral-200 p-3.5">
              <div>
                <p className="font-semibold text-neutral-950">
                  {selectedCategory.name}
                </p>
                <p className="text-xs text-neutral-500">
                  {route
                    ? `${formatDistance(route.distance_km)} • ${formatDuration(route.duration_minutes)}`
                    : selectedCategory.description}
                </p>
              </div>
              <p className="text-base font-bold text-neutral-950">
                {formatCurrency(
                  selectedCategory.estimated_fare ?? selectedCategory.base_fare,
                )}
              </p>
            </div>
          )}

          {estimate?.discount_amount ? (
            <p className="text-xs font-medium text-emerald-700">
              Promo discount applied: -
              {formatCurrency(estimate.discount_amount)}
            </p>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
