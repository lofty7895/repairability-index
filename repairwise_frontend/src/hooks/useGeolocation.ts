import { useCallback } from "react";

export interface GeoPermissionResult {
  point: { latitude: number; longitude: number; label: string } | null;
  error: string | null;
}

const GEO_ERROR_MESSAGES: Record<number, string> = {
  1: "Location permission was denied. You can still enter a city or area below.",
  2: "Your location is not available right now. You can still enter a city or area below.",
  3: "The location request timed out. You can still enter a city or area below.",
};

/**
 * Browser geolocation helper.
 * requestLocation() is only called from a click handler, never on page load.
 */
export function useGeolocation() {
  const requestLocation = useCallback((): Promise<GeoPermissionResult> => {
    return new Promise((resolve) => {
      if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
        resolve({
          point: null,
          error: "This browser does not support location access. Enter a city or area below instead.",
        });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            point: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              label: "Current location",
            },
            error: null,
          });
        },
        (geoError) => {
          resolve({
            point: null,
            error: GEO_ERROR_MESSAGES[geoError.code] ?? "Your location could not be retrieved. Enter a city or area below.",
          });
        },
        { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
      );
    });
  }, []);

  return { requestLocation };
}
