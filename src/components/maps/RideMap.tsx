import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { cn } from "@/utils/cn";

const pickupIcon = L.divIcon({
  className: "custom-pickup-pin",
  html: `<div style="width:16px;height:16px;border-radius:9999px;background:#0a0a0a;border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const dropoffIcon = L.divIcon({
  className: "custom-dropoff-pin",
  html: `<div style="width:16px;height:16px;border-radius:4px;background:#10b981;border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const driverIcon = L.divIcon({
  className: "custom-driver-pin",
  html: `<div style="width:22px;height:22px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(37,99,235,0.45);"></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

interface MapViewportUpdaterProps {
  points: [number, number][];
}

function MapViewportUpdater({ points }: MapViewportUpdaterProps) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 1) {
      map.setView(points[0], 14, { animate: true });
    } else if (points.length >= 2) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15, animate: true });
    }
  }, [map, points]);

  return null;
}

export interface RideMapProps {
  pickup?: { lat: number; lng: number; label?: string } | null;
  dropoff?: { lat: number; lng: number; label?: string } | null;
  driver?: { lat: number; lng: number; label?: string } | null;
  routeCoords?: [number, number][];
  className?: string;
}

const DEFAULT_CENTER: [number, number] = [28.6139, 77.209];

export function RideMap({
  pickup,
  dropoff,
  driver,
  routeCoords,
  className,
}: RideMapProps) {
  const points: [number, number][] = [];
  if (pickup) points.push([pickup.lat, pickup.lng]);
  if (dropoff) points.push([dropoff.lat, dropoff.lng]);
  if (driver) points.push([driver.lat, driver.lng]);

  const center = points[0] ?? DEFAULT_CENTER;
  const fallbackLine: [number, number][] =
    routeCoords && routeCoords.length > 1
      ? routeCoords
      : pickup && dropoff
        ? [
            [pickup.lat, pickup.lng],
            [dropoff.lat, dropoff.lng],
          ]
        : [];

  return (
    <div className={cn("relative h-full min-h-[320px] w-full overflow-hidden rounded-2xl border border-neutral-200", className)}>
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom
        className="h-full w-full min-h-[320px]"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapViewportUpdater points={points} />
        {pickup && (
          <Marker position={[pickup.lat, pickup.lng]} icon={pickupIcon}>
            <Popup>{pickup.label || "Pickup Location"}</Popup>
          </Marker>
        )}
        {dropoff && (
          <Marker position={[dropoff.lat, dropoff.lng]} icon={dropoffIcon}>
            <Popup>{dropoff.label || "Destination"}</Popup>
          </Marker>
        )}
        {driver && (
          <Marker position={[driver.lat, driver.lng]} icon={driverIcon}>
            <Popup>{driver.label || "Driver"}</Popup>
          </Marker>
        )}
        {fallbackLine.length >= 2 && (
          <Polyline
            positions={fallbackLine}
            pathOptions={{ color: "#0a0a0a", weight: 4, opacity: 0.85 }}
          />
        )}
      </MapContainer>
    </div>
  );
}
