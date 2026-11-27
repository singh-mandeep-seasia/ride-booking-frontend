import { useState } from "react";
import { Loader2, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useLocationSearch } from "@/hooks/useLocation";
import type { LocationSuggestion } from "@/types";
import { cn } from "@/utils/cn";

interface LocationAutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (suggestion: LocationSuggestion) => void;
  placeholder?: string;
  dotColor?: "black" | "emerald";
  className?: string;
}

export function LocationAutocompleteInput({
  value,
  onChange,
  onSelect,
  placeholder = "Enter location",
  dotColor = "black",
  className,
}: LocationAutocompleteInputProps) {
  const [open, setOpen] = useState(false);
  const { suggestions, loading } = useLocationSearch(value);

  return (
    <div className={cn("relative", className)}>
      <div className="relative flex items-center">
        <span
          className={cn(
            "pointer-events-none absolute left-3.5 h-2.5 w-2.5 rounded-full",
            dotColor === "black" ? "bg-neutral-950" : "rounded-xs bg-emerald-600"
          )}
        />
        <Input
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 180)}
          placeholder={placeholder}
          className="pl-9 pr-9"
        />
        {loading && (
          <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-neutral-400" />
        )}
      </div>

      {open && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-60 overflow-auto rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg">
          {suggestions.map((item, index) => (
            <li key={item.id || item.place_id || `${item.label}-${index}`}>
              <button
                type="button"
                onMouseDown={() => {
                  onSelect(item);
                  onChange(item.address || item.label);
                  setOpen(false);
                }}
                className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-neutral-100"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
                <div>
                  <p className="font-medium text-neutral-950">{item.label}</p>
                  {item.address && (
                    <p className="text-xs text-neutral-500">{item.address}</p>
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
