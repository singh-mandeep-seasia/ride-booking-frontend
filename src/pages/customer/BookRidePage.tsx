import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Loader2, MapPin, Navigation, Tag, Users } from "lucide-react";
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
import type { Booking, FareEstimateResponse, VehicleCategory } from "@/types";
import { cn } from "@/utils/cn";
import {
  getStoredCustomerActiveBooking,
  isCustomerActiveBookingStatus,
  setStoredCustomerActiveBooking,
} from "@/utils/customerActiveBooking";
import { handleAppError } from "@/utils/errorHandler";
import {
  formatCurrency,
  formatDistance,
  formatDuration,
} from "@/utils/formatters";
import { haversineDistanceKm, MAX_RIDE_DISTANCE_KM } from "@/utils/geo";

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
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [activeBooking, setActiveBooking] = useState<Booking | null>(() =>
    getStoredCustomerActiveBooking()
  );
  const [estimate, setEstimate] = useState<FareEstimateResponse | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  useEffect(() => {
    setCategoriesLoading(true);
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
      .catch((err) => handleAppError(err, "BookRide.categories"))
      .finally(() => setCategoriesLoading(false));

    bookingService
      .getAll()
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
        const current = list.find((b) => isCustomerActiveBookingStatus(b.status)) ?? null;
        setActiveBooking(current);
        setStoredCustomerActiveBooking(current);
        if (current) {
          toast.error(
            "Active ride in progress",
            "Complete or cancel your current ride before booking another."
          );
        }
      })
      .catch(() => {
        // Keep stored fallback if list fails
      });
  }, [setSelectedCategory]);

  const straightLineKm =
    pickup && dropoff
      ? haversineDistanceKm(
          pickup.latitude,
          pickup.longitude,
          dropoff.latitude,
          dropoff.longitude,
        )
      : null;

  const isDistanceExceeded =
    (straightLineKm !== null && straightLineKm > MAX_RIDE_DISTANCE_KM) ||
    (route?.distance_km !== undefined && route.distance_km > MAX_RIDE_DISTANCE_KM);

  const lastAutoCalcKeyRef = useRef<string | null>(null);

  const handleCalculateRouteAndFare = useCallback(async (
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

    const approxKm = haversineDistanceKm(
      pickup.latitude,
      pickup.longitude,
      dropoff.latitude,
      dropoff.longitude,
    );
    if (approxKm > MAX_RIDE_DISTANCE_KM) {
      toast.error(
        "Destination too far",
        `Rides are currently available within ${MAX_RIDE_DISTANCE_KM} km only (selected ~${Math.round(approxKm)} km).`,
      );
      return;
    }

    const activeCategory = categoryOverride ?? selectedCategory ?? categories[0];
    const targetCategories = categories.length > 0 ? categories : activeCategory ? [activeCategory] : [];
    const couponToUse = (appliedCoupon ?? couponCode) || undefined;

    setCalculating(true);
    try {
      const [routeRes, ...estimateResults] = await Promise.all([
        locationService.calculateRoute({
          pickup_latitude: pickup.latitude,
          pickup_longitude: pickup.longitude,
          dropoff_latitude: dropoff.latitude,
          dropoff_longitude: dropoff.longitude,
        }),
        ...(targetCategories.length > 0
          ? targetCategories.map((cat) =>
              bookingService.estimate({
                pickup_latitude: pickup.latitude,
                pickup_longitude: pickup.longitude,
                dropoff_latitude: dropoff.latitude,
                dropoff_longitude: dropoff.longitude,
                vehicle_category_id: cat.id,
                coupon_code: couponToUse,
              })
            )
          : [
              bookingService.estimate({
                pickup_latitude: pickup.latitude,
                pickup_longitude: pickup.longitude,
                dropoff_latitude: dropoff.latitude,
                dropoff_longitude: dropoff.longitude,
                vehicle_category_id: activeCategory?.id,
                coupon_code: couponToUse,
              }),
            ]),
      ]);

      setRoute(routeRes.data);

      const fareByCatId = new Map<string, FareEstimateResponse>();
      estimateResults.forEach((res) => {
        const catId = res.data?.vehicle_category?.id;
        if (catId !== undefined && catId !== null) {
          fareByCatId.set(String(catId), res.data);
        }
      });

      const activeId = activeCategory ? String(activeCategory.id) : undefined;
      const primaryEstimate =
        (activeId ? fareByCatId.get(activeId) : undefined) ??
        estimateResults[0]?.data ??
        null;
      setEstimate(primaryEstimate);

      if (primaryEstimate?.categories && primaryEstimate.categories.length > 0) {
        setCategories(primaryEstimate.categories);
        if (!activeCategory) {
          setSelectedCategory(primaryEstimate.categories[0]);
        }
      } else if (fareByCatId.size > 0) {
        setCategories((prev) => {
          if (prev.length === 0 && primaryEstimate?.vehicle_category) {
            const estCat = primaryEstimate.vehicle_category;
            const fallback: VehicleCategory = {
              ...estCat,
              id: String(estCat.id),
              base_fare: primaryEstimate.base_fare,
              estimated_fare: primaryEstimate.final_fare ?? primaryEstimate.estimated_fare,
            };
            setSelectedCategory(fallback);
            return [fallback];
          }
          const updated = prev.map((c) => {
            const est = fareByCatId.get(String(c.id));
            if (!est) return c;
            return {
              ...c,
              base_fare: est.base_fare ?? c.base_fare,
              estimated_fare: est.final_fare ?? est.estimated_fare ?? c.estimated_fare,
            };
          });
          const match =
            (activeId ? updated.find((c) => String(c.id) === activeId) : undefined) ??
            updated[0];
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
  }, [categories, couponCode, dropoff, pickup, selectedCategory, setRoute, setSelectedCategory]);

  // Auto-calculate route & fares as soon as pickup, dropoff, and categories are ready
  useEffect(() => {
    if (!pickup || !dropoff || categoriesLoading || categories.length === 0) return;
    const approxKm = haversineDistanceKm(
      pickup.latitude,
      pickup.longitude,
      dropoff.latitude,
      dropoff.longitude,
    );
    if (approxKm > MAX_RIDE_DISTANCE_KM) return;

    const key = `${pickup.latitude},${pickup.longitude}->${dropoff.latitude},${dropoff.longitude}`;
    if (lastAutoCalcKeyRef.current === key) return;
    lastAutoCalcKeyRef.current = key;
    void handleCalculateRouteAndFare();
  }, [pickup, dropoff, categoriesLoading, categories.length, handleCalculateRouteAndFare]);

  const handleConfirmBooking = async () => {
    if (activeBooking) {
      toast.error(
        "Active ride in progress",
        "You already have an active ride. Complete or cancel it before booking another.",
      );
      return;
    }

    if (!pickup || !dropoff || !selectedCategory) {
      toast.warning(
        "Incomplete booking",
        "Select pickup, destination, and vehicle type.",
      );
      return;
    }

    if (isDistanceExceeded) {
      toast.error(
        "Destination too far",
        `Rides are currently limited to ${MAX_RIDE_DISTANCE_KM} km.`,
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

      setStoredCustomerActiveBooking(res.data);
      setActiveBooking(res.data);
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
                onSelect={(loc) => {
                  setPickup(loc);
                  setEstimate(null);
                  setRoute(null);
                  setCategories((prev) =>
                    prev.map((c) => ({ ...c, estimated_fare: undefined }))
                  );
                }}
                placeholder="Where should we pick you up?"
                dotColor="black"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Destination</Label>
              <LocationAutocompleteInput
                value={dropoffQuery}
                onChange={setDropoffQuery}
                onSelect={(loc) => {
                  setDropoff(loc);
                  setEstimate(null);
                  setRoute(null);
                  setCategories((prev) =>
                    prev.map((c) => ({ ...c, estimated_fare: undefined }))
                  );
                }}
                placeholder="Where are you going?"
                dotColor="emerald"
              />
            </div>

            {isDistanceExceeded && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>
                  Rides are currently available within{" "}
                  <strong>{MAX_RIDE_DISTANCE_KM} km</strong> only. Please choose a
                  nearby destination.
                </span>
              </div>
            )}

            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled={calculating || !pickup || !dropoff || isDistanceExceeded}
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
            {categoriesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="flex items-center justify-between rounded-xl border border-neutral-200 p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-16 animate-pulse rounded-lg bg-neutral-200" />
                      <div className="space-y-2">
                        <div className="h-4 w-24 animate-pulse rounded bg-neutral-200" />
                        <div className="h-3 w-36 animate-pulse rounded bg-neutral-100" />
                      </div>
                    </div>
                    <div className="h-5 w-14 animate-pulse rounded bg-neutral-200" />
                  </div>
                ))}
              </div>
            ) : categories.length === 0 ? (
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
                    onClick={() => setSelectedCategory(cat)}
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
                      {calculating ? (
                        <div className="ml-auto h-5 w-16 animate-pulse rounded-md bg-neutral-200" />
                      ) : cat.estimated_fare !== undefined ? (
                        <p className="font-bold text-neutral-950">
                          {formatCurrency(cat.estimated_fare)}
                        </p>
                      ) : (
                        <span className="text-xs font-medium text-neutral-400">
                          —
                        </span>
                      )}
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
                disabled={!pickup || !dropoff || calculating || isDistanceExceeded}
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

            {activeBooking && (
              <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    You already have an active booking (
                    <strong>#{String(activeBooking.id).slice(0, 8)}</strong>).
                    Complete or cancel it before booking a new ride.
                  </span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="shrink-0 bg-white"
                  onClick={() => navigate(`/customer/ride/${activeBooking.id}`)}
                >
                  View Ride
                </Button>
              </div>
            )}

            <Button
              type="button"
              size="lg"
              className="mt-2 w-full"
              disabled={
                submitting ||
                !pickup ||
                !dropoff ||
                !selectedCategory ||
                isDistanceExceeded ||
                Boolean(activeBooking)
              }
              onClick={() => {
                if (activeBooking) {
                  toast.error(
                    "Active ride in progress",
                    "Complete or cancel your current ride before booking another.",
                  );
                  return;
                }
                setConfirmModalOpen(true);
              }}
            >
              {activeBooking ? "Active Ride in Progress" : "Confirm & Book Ride"}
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
