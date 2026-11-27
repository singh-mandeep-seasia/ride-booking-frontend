import { useEffect, useState } from "react";
import L from "leaflet";
import { Crosshair, Layers, LocateFixed, Navigation } from "lucide-react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { cn } from "@/utils/cn";
import { formatDistance, formatDuration } from "@/utils/formatters";

const pickupIcon = L.divIcon({
  className: "rydr-pickup-pin",
  html: `
    <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
      <span style="position:absolute;width:24px;height:24px;border-radius:9999px;background:rgba(10,10,10,0.18);"></span>
      <span style="width:14px;height:14px;border-radius:9999px;background:#0a0a0a;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></span>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const dropoffIcon = L.divIcon({
  className: "rydr-dropoff-pin",
  html: `
    <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
      <span style="position:absolute;width:24px;height:24px;border-radius:9999px;background:rgba(16,185,129,0.2);"></span>
      <span style="width:14px;height:14px;border-radius:4px;background:#10b981;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(16,185,129,0.4);"></span>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const driverIcon = L.divIcon({
  className: "rydr-driver-pin",
  html: `
    <div style="width:32px;height:32px;border-radius:9999px;background:#0a0a0a;border:2.5px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>
        <circle cx="7" cy="17" r="2"/>
        <circle cx="17" cy="17" r="2"/>
      </svg>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

interface MapControllerProps {
  points: [number, number][];
  recenterSignal: number;
  userCoords: [number, number] | null;
}

function MapController({ points, recenterSignal, userCoords }: MapControllerProps) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 1) {
      map.setView(points[0], 14, { animate: true });
    } else if (points.length >= 2) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [56, 56], maxZoom: 15, animate: true });
    }
  }, [map, points, recenterSignal]);

  useEffect(() => {
    if (userCoords) {
      map.setView(userCoords, 15, { animate: true });
    }
  }, [map, userCoords]);

  return null;
}

export interface RideMapProps {
  pickup?: { lat: number; lng: number; label?: string } | null;
  dropoff?: { lat: number; lng: number; label?: string } | null;
  driver?: { lat: number; lng: number; label?: string } | null;
  nearbyDrivers?: Array<{ id: string; lat: number; lng: number; label?: string }>;
  routeCoords?: [number, number][];
  distanceKm?: number;
  durationMinutes?: number;
  className?: string;
}

const DEFAULT_CENTER: [number, number] = [28.6139, 77.209];

const TILE_STYLES = {
  clean: {
    label: "Minimal",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    className: "rydr-map-minimal",
  },
  standard: {
    label: "Streets",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    className: "",
  },
} as const;

export function RideMap({
  pickup,
  dropoff,
  driver,
  nearbyDrivers = [],
  routeCoords,
  distanceKm,
  durationMinutes,
  className,
}: RideMapProps) {
  const [tileMode, setTileMode] = useState<"clean" | "standard">("clean");
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);

  const points: [number, number][] = [];
  if (pickup) points.push([pickup.lat, pickup.lng]);
  if (dropoff) points.push([dropoff.lat, dropoff.lng]);
  if (driver) points.push([driver.lat, driver.lng]);

  const center = points[0] ?? DEFAULT_CENTER;
  const hasExplicitRoute = Boolean(routeCoords && routeCoords.length > 1);
  const lineCoords: [number, number][] = hasExplicitRoute
    ? routeCoords!
    : pickup && dropoff
      ? [
          [pickup.lat, pickup.lng],
          [dropoff.lat, dropoff.lng],
        ]
      : [];

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords([pos.coords.latitude, pos.coords.longitude]);
      },
      () => {
        // Ignore geolocation permission denial
      }
    );
  };

  const activeTile = TILE_STYLES[tileMode];

  return (
    <div
      className={cn(
        "relative h-full min-h-[340px] w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 shadow-xs",
        className
      )}
    >
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom
        zoomControl={false}
        className="h-full w-full min-h-[340px]"
      >
        <TileLayer
          key={tileMode}
          attribution={activeTile.attribution}
          url={activeTile.url}
          className={activeTile.className}
        />
        <MapController
          points={points}
          recenterSignal={recenterSignal}
          userCoords={userCoords}
        />

        {pickup && (
          <Marker position={[pickup.lat, pickup.lng]} icon={pickupIcon}>
            <Popup>
              <span className="text-xs font-semibold">Pickup:</span>{" "}
              <span className="text-xs">{pickup.label || "Pickup Location"}</span>
            </Popup>
          </Marker>
        )}

        {dropoff && (
          <Marker position={[dropoff.lat, dropoff.lng]} icon={dropoffIcon}>
            <Popup>
              <span className="text-xs font-semibold">Destination:</span>{" "}
              <span className="text-xs">{dropoff.label || "Destination"}</span>
            </Popup>
          </Marker>
        )}

        {driver && (
          <Marker position={[driver.lat, driver.lng]} icon={driverIcon}>
            <Popup>
              <span className="text-xs font-semibold">{driver.label || "Your Driver"}</span>
            </Popup>
          </Marker>
        )}

        {nearbyDrivers.map((d) => (
          <Marker key={d.id} position={[d.lat, d.lng]} icon={driverIcon}>
            <Popup>{d.label || "Available Driver"}</Popup>
          </Marker>
        ))}

        {lineCoords.length >= 2 && (
          <>
            <Polyline
              positions={lineCoords}
              pathOptions={{ color: "#ffffff", weight: 8, opacity: 0.9 }}
            />
            <Polyline
              positions={lineCoords}
              pathOptions={{
                color: "#0a0a0a",
                weight: 4,
                opacity: 0.9,
                dashArray: hasExplicitRoute ? undefined : "8 8",
              }}
            />
          </>
        )}
      </MapContainer>

      {/* Floating Route Summary Pill */}
      {(distanceKm !== undefined || durationMinutes !== undefined) && (
        <div className="pointer-events-none absolute left-4 top-4 z-[400] flex items-center gap-2 rounded-full border border-neutral-200 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-neutral-950 shadow-md backdrop-blur-sm">
          <Navigation className="h-3.5 w-3.5 text-emerald-600" />
          <span>{formatDistance(distanceKm)}</span>
          <span className="text-neutral-300">&bull;</span>
          <span>{formatDuration(durationMinutes)}</span>
        </div>
      )}

      {/* Map Action Controls */}
      <div className="absolute right-3 top-3 z-[400] flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setTileMode((m) => (m === "clean" ? "standard" : "clean"))}
          title={`Switch to ${tileMode === "clean" ? "Streets" : "Minimal"} map`}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white/95 text-neutral-700 shadow-sm backdrop-blur-sm transition-colors hover:bg-neutral-950 hover:text-white"
        >
          <Layers className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleLocateMe}
          title="Center on my location"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white/95 text-neutral-700 shadow-sm backdrop-blur-sm transition-colors hover:bg-neutral-950 hover:text-white"
        >
          <LocateFixed className="h-4 w-4" />
        </button>
        {points.length > 0 && (
          <button
            type="button"
            onClick={() => setRecenterSignal((s) => s + 1)}
            title="Fit route in view"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white/95 text-neutral-700 shadow-sm backdrop-blur-sm transition-colors hover:bg-neutral-950 hover:text-white"
          >
            <Crosshair className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Legend */}
      {(pickup || dropoff || driver) && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex items-center gap-3 rounded-xl border border-neutral-200 bg-white/90 px-3 py-1.5 text-[11px] font-medium text-neutral-700 shadow-xs backdrop-blur-sm">
          {pickup && (
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-950" />
              Pickup
            </span>
          )}
          {dropoff && (
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
              Dropoff
            </span>
          )}
          {driver && (
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-950 ring-2 ring-neutral-300" />
              Driver
            </span>
          )}
        </div>
      )}
    </div>
  );
}
