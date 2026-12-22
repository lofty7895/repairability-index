import type { GeoPoint } from "../types/api";

/**
 * Manual place lookup for the repair-shop page.
 * Uses OpenStreetMap Nominatim (no API key) and never runs until the user submits a place.
 */
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const COORDINATE_PATTERN = /^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/;

function isValidCoordinate(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

export async function geocodePlace(query: string, signal?: AbortSignal): Promise<GeoPoint | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const coordinateMatch = trimmed.match(COORDINATE_PATTERN);
  if (coordinateMatch) {
    const latitude = Number(coordinateMatch[1]);
    const longitude = Number(coordinateMatch[2]);
    if (!isValidCoordinate(latitude, longitude)) return null;
    return {
      latitude,
      longitude,
      label: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
    };
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 12_000);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      window.clearTimeout(timer);
      throw new DOMException("Location lookup was cancelled.", "AbortError");
    }
    signal.addEventListener("abort", forwardAbort, { once: true });
  }

  try {
    const params = new URLSearchParams({
      format: "jsonv2",
      limit: "1",
      addressdetails: "0",
      q: trimmed,
    });

    const response = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Location lookup failed (${response.status}). Try again in a moment.`);
    }

    const payload: unknown = await response.json();
    if (!Array.isArray(payload) || payload.length === 0) return null;

    const first: unknown = payload[0];
    if (typeof first !== "object" || first === null) return null;
    const record = first as Record<string, unknown>;
    const latitude = Number(record.lat);
    const longitude = Number(record.lon);
    if (!isValidCoordinate(latitude, longitude)) return null;

    const displayName = typeof record.display_name === "string" ? record.display_name : "";
    const shortLabel = displayName
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .slice(0, 3)
      .join(", ");

    return { latitude, longitude, label: shortLabel || trimmed };
  } catch (error) {
    if (signal?.aborted) {
      throw new DOMException("Location lookup was cancelled.", "AbortError");
    }
    if (timedOut) {
      throw new Error("Location lookup timed out. Check your connection, or enter coordinates as “latitude, longitude”.");
    }
    if (error instanceof Error) throw error;
    throw new Error("Location lookup failed. Check your connection and try again.");
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener("abort", forwardAbort);
  }
}
