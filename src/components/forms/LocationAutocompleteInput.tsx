import { useState } from "react";
import { Loader2, LocateFixed, MapPin, Navigation } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useLocationSearch } from "@/hooks/useLocation";
import { locationService } from "@/services/location.service";
import { toast } from "@/store/toastStore";
import type { LocationSuggestion } from "@/types";
import { cn } from "@/utils/cn";

interface LocationAutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (suggestion: LocationSuggestion) => void;
  placeholder?: string;
  dotColor?: "black" | "emerald";
  allowCurrentLocation?: boolean;
  className?: string;
}

export function LocationAutocompleteInput({
  value,
  onChange,
  onSelect,
  placeholder = "Enter location",
  dotColor = "black",
  allowCurrentLocation = dotColor === "black",
  className,
}: LocationAutocompleteInputProps) {
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const { suggestions, loading } = useLocationSearch(value);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Location unavailable", "Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const res = await locationService.reverseGeocode(lat, lng);
          const geo = res.data;
          const areaLabel =
            [geo?.city, geo?.state].filter(Boolean).join(", ") || "Current Location";
          const formatted = geo?.formatted_address || areaLabel;
          const suggestion: LocationSuggestion = {
            id: `current-${Date.now()}`,
            label: areaLabel,
            address: formatted,
            formatted_address: formatted,
            latitude: geo?.latitude ?? lat,
            longitude: geo?.longitude ?? lng,
          };
          onSelect(suggestion);
          onChange(formatted);
          setOpen(false);
          toast.success("Location detected", areaLabel);
        } catch {
          try {
            const osmRes = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
            );
            const osmData = (await osmRes.json()) as {
              display_name?: string;
              address?: {
                suburb?: string;
                neighbourhood?: string;
                city?: string;
                town?: string;
                state?: string;
              };
            };
            const areaParts = [
              osmData.address?.neighbourhood || osmData.address?.suburb,
              osmData.address?.city || osmData.address?.town,
              osmData.address?.state,
            ].filter(Boolean);
            const areaLabel = areaParts.join(", ") || "Current Location";
            const formatted = osmData.display_name || areaLabel;
            onSelect({
              id: `current-${Date.now()}`,
              label: areaLabel,
              address: formatted,
              formatted_address: formatted,
              latitude: lat,
              longitude: lng,
            });
            onChange(formatted);
            setOpen(false);
            toast.success("Location detected", areaLabel);
          } catch {
            const fallbackLabel = `Current Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
            onSelect({
              id: `current-${Date.now()}`,
              label: "Current Location",
              address: fallbackLabel,
              latitude: lat,
              longitude: lng,
            });
            onChange(fallbackLabel);
            setOpen(false);
          }
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        toast.error(
          "Location access denied",
          "Allow browser location access or type your pickup area."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const showDropdown = open && (allowCurrentLocation || suggestions.length > 0);

  return (
    <div className={cn("relative", className)}>
      <div className="relative flex items-center">
        <span
          className={cn(
            "pointer-events-none absolute left-3.5 h-2.5 w-2.5 rounded-full",
            dotColor === "black"
              ? "bg-[#FACC15] ring-4 ring-yellow-400/25"
              : "rounded-xs bg-white ring-4 ring-white/25"
          )}
        />
        <Input
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          placeholder={placeholder}
          className={cn("pl-9", allowCurrentLocation ? "pr-16" : "pr-9")}
        />
        <div className="absolute right-2.5 flex items-center gap-1.5">
          {(loading || locating) && (
            <Loader2 className="h-4 w-4 animate-spin text-[#FACC15]" />
          )}
          {allowCurrentLocation && !locating && (
            <button
              type="button"
              title="Use current location"
              aria-label="Use current location"
              onMouseDown={(e) => {
                e.preventDefault();
                handleUseCurrentLocation();
              }}
              className="rounded-md p-1 text-zinc-500 transition-colors hover:bg-red-50 hover:text-[#FACC15]"
            >
              <Navigation className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {showDropdown && (
        <ul className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-72 overflow-auto rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl">
          {allowCurrentLocation && (
            <li className="border-b border-zinc-100 pb-1 mb-1">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleUseCurrentLocation();
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-red-50/70"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-zinc-950">
                  <LocateFixed className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold text-zinc-950">
                    {locating ? "Detecting your area..." : "Allow location access"}
                  </p>
                  <p className="text-xs text-zinc-500">
                    Uses GPS + reverse geocode for your pickup area
                  </p>
                </div>
              </button>
            </li>
          )}

          {suggestions.map((item, index) => (
            <li key={item.id || item.place_id || `${item.label}-${index}`}>
              <button
                type="button"
                onMouseDown={() => {
                  onSelect(item);
                  onChange(item.address || item.label);
                  setOpen(false);
                }}
                className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FACC15]" />
                <div>
                  <p className="font-medium text-slate-950">{item.label}</p>
                  {item.address && (
                    <p className="text-xs text-slate-500">{item.address}</p>
                  )}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
