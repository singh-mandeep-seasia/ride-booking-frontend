import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Car, Clock, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import heroRideImg from "@/assets/images/hero-ride.jpg";
import promoBusinessImg from "@/assets/images/promo-business.jpg";
import vehicleMotoImg from "@/assets/images/vehicle-moto.jpg";
import vehicleSedanImg from "@/assets/images/vehicle-sedan.jpg";
import vehicleSuvImg from "@/assets/images/vehicle-suv.jpg";
import { LocationAutocompleteInput } from "@/components/forms/LocationAutocompleteInput";
import { RideMap } from "@/components/maps/RideMap";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthStore } from "@/store/authStore";
import { useBookingStore } from "@/store/bookingStore";

const FLEET_SHOWCASE = [
  {
    name: "RydrGo",
    description: "Affordable everyday compact rides for solo commuters.",
    capacity: "4 seats",
    image: vehicleSedanImg,
  },
  {
    name: "RydrXL",
    description: "Spacious SUVs for groups, families, and airport luggage.",
    capacity: "6 seats",
    image: vehicleSuvImg,
  },
  {
    name: "RydrMoto",
    description: "Beat city traffic with quick, nimble two-wheeler rides.",
    capacity: "1 seat",
    image: vehicleMotoImg,
  },
];

const POPULAR_ROUTES = [
  {
    label: "Connaught Place → IGI Airport",
    pickup: {
      id: "pop-1p",
      label: "Connaught Place",
      address: "Connaught Place, New Delhi",
      latitude: 28.6315,
      longitude: 77.2167,
    },
    dropoff: {
      id: "pop-1d",
      label: "IGI Airport T3",
      address: "Terminal 3, IGI Airport, New Delhi",
      latitude: 28.5562,
      longitude: 77.1,
    },
  },
  {
    label: "Hauz Khas → Cyber Hub",
    pickup: {
      id: "pop-2p",
      label: "Hauz Khas",
      address: "Hauz Khas Village, New Delhi",
      latitude: 28.5494,
      longitude: 77.2001,
    },
    dropoff: {
      id: "pop-2d",
      label: "Cyber Hub",
      address: "DLF Cyber City, Gurugram",
      latitude: 28.495,
      longitude: 77.0895,
    },
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { pickup, dropoff, setPickup, setDropoff } = useBookingStore();
  const [pickupQuery, setPickupQuery] = useState(pickup?.address || "");
  const [dropoffQuery, setDropoffQuery] = useState(dropoff?.address || "");

  const handleSearchRide = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAuthenticated) {
      navigate("/customer/book-ride");
    } else {
      navigate("/customer/login");
    }
  };

  return (
    <div className="min-h-screen bg-white text-neutral-950">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-neutral-100 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
                <Car className="h-5 w-5" />
              </span>
              <span className="text-xl font-bold tracking-tight">Rydr</span>
            </Link>
            <nav className="hidden items-center gap-6 text-sm font-medium text-neutral-600 md:flex">
              <Link to="/customer/book-ride" className="hover:text-neutral-950">
                Ride
              </Link>
              <Link to="/rider/login" className="hover:text-neutral-950">
                Drive
              </Link>
              <Link to="/manager/login" className="hover:text-neutral-950">
                Operations
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Button asChild>
                <Link to="/customer/dashboard">Go to Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/customer/login">Log in</Link>
                </Button>
                <Button asChild>
                  <Link to="/customer/signup">Sign up</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-neutral-100 px-3.5 py-1.5 text-xs font-semibold text-neutral-800">
              <Sparkles className="h-3.5 w-3.5" />
              On-demand urban mobility
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-neutral-950 sm:text-5xl">
              Go anywhere with Rydr
            </h1>
            <p className="text-base text-neutral-600">
              Request a ride in seconds, see upfront fares, and track your driver live from pickup to drop-off.
            </p>

            <form
              onSubmit={handleSearchRide}
              className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-5 shadow-md"
            >
              <LocationAutocompleteInput
                value={pickupQuery}
                onChange={setPickupQuery}
                onSelect={(loc) => setPickup(loc)}
                placeholder="Enter pickup location"
                dotColor="black"
              />
              <LocationAutocompleteInput
                value={dropoffQuery}
                onChange={setDropoffQuery}
                onSelect={(loc) => setDropoff(loc)}
                placeholder="Enter destination"
                dotColor="emerald"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {POPULAR_ROUTES.map((route) => (
                  <button
                    key={route.label}
                    type="button"
                    onClick={() => {
                      setPickup(route.pickup);
                      setDropoff(route.dropoff);
                      setPickupQuery(route.pickup.address);
                      setDropoffQuery(route.dropoff.address);
                    }}
                    className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-medium text-neutral-600 transition-colors hover:border-neutral-950 hover:text-neutral-950"
                  >
                    {route.label}
                  </button>
                ))}
              </div>
              <Button type="submit" size="lg" className="w-full">
                See prices &amp; book
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-100">
                <img
                  src={heroRideImg}
                  alt="Modern black electric sedan on city avenue"
                  className="h-80 w-full object-cover sm:h-[420px]"
                />
              </div>
              <div className="h-80 sm:h-[420px]">
                <RideMap
                  pickup={
                    pickup
                      ? { lat: pickup.latitude, lng: pickup.longitude, label: pickup.label }
                      : null
                  }
                  dropoff={
                    dropoff
                      ? { lat: dropoff.latitude, lng: dropoff.longitude, label: dropoff.label }
                      : null
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vehicle Options */}
      <section className="border-t border-neutral-100 bg-neutral-50/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Rides for every journey
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Choose the vehicle tier that fits your schedule and budget.
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/customer/book-ride">Book a ride now</Link>
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {FLEET_SHOWCASE.map((tier) => (
              <Card
                key={tier.name}
                className="overflow-hidden border-neutral-200 bg-white transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-44 items-center justify-center bg-white p-6">
                  <img
                    src={tier.image}
                    alt={tier.name}
                    className="h-32 w-auto object-contain"
                  />
                </div>
                <CardContent className="border-t border-neutral-100 pt-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold">{tier.name}</h3>
                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                      {tier.capacity}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-neutral-500">{tier.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Promotional / Value Props */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-neutral-200">
            <img
              src={promoBusinessImg}
              alt="Executive ride interior"
              className="h-80 w-full object-cover"
            />
          </div>
          <div className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">
              Built for safety, speed, and transparency
            </h2>
            <div className="space-y-4">
              <div className="flex gap-3.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-neutral-950" />
                <div>
                  <h3 className="font-semibold">Verified driver partners</h3>
                  <p className="text-sm text-neutral-500">
                    Every driver undergoes document and vehicle verification before going online.
                  </p>
                </div>
              </div>
              <div className="flex gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-neutral-950" />
                <div>
                  <h3 className="font-semibold">Live route &amp; driver tracking</h3>
                  <p className="text-sm text-neutral-500">
                    Follow your driver in real time on OpenStreetMap with accurate ETAs.
                  </p>
                </div>
              </div>
              <div className="flex gap-3.5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-neutral-950" />
                <div>
                  <h3 className="font-semibold">Upfront fare estimates</h3>
                  <p className="text-sm text-neutral-500">
                    Know your estimated fare and apply promo coupons before confirming.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/customer/signup">Get started as a Passenger</Link>
              </Button>
              <Button variant="outline" asChild size="lg">
                <Link to="/rider/signup">Apply to Drive</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 bg-neutral-950 py-10 text-neutral-300">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2.5 text-white">
            <Car className="h-5 w-5" />
            <span className="text-lg font-bold">Rydr</span>
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            <Link to="/customer/login" className="hover:text-white">
              Passenger Login
            </Link>
            <Link to="/rider/login" className="hover:text-white">
              Driver Portal
            </Link>
            <Link to="/manager/login" className="hover:text-white">
              Operations Console
            </Link>
          </div>
          <p className="text-xs text-neutral-500">
            &copy; {new Date().getFullYear()} Rydr Mobility.
          </p>
        </div>
      </footer>
    </div>
  );
}
