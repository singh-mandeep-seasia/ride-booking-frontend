import { useEffect, useState } from "react";
import { locationService } from "@/services/location.service";
import type { LocationSuggestion } from "@/types";
import { useDebounce } from "./useDebounce";

export function useLocationSearch(query: string) {
  const debouncedQuery = useDebounce(query, 300);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    locationService
      .autocomplete(debouncedQuery, controller.signal)
      .then((res) => {
        setSuggestions(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSuggestions([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  return { suggestions, loading };
}
