/**
 * Central backend configuration.
 *
 * Set VITE_API_BASE_URL in a local .env file, for example:
 *   VITE_API_BASE_URL=http://localhost:8000
 *
 * No backend URL or third-party API key belongs anywhere else in the frontend.
 */
const SERVER_URL_STORAGE_KEY = "repairwise:api-base-url:v1";
const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").trim();

function stripTrailingSlashes(value: string): string {
  return value.replace(/\/+$/, "");
}

/** Validate a server address. A missing scheme defaults to http://. */
export function normalizeApiBaseUrl(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;

  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `http://${raw}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname) return null;
    url.search = "";
    url.hash = "";
    return stripTrailingSlashes(url.toString());
  } catch {
    return null;
  }
}

export const DEFAULT_API_BASE_URL = normalizeApiBaseUrl(configuredBaseUrl || "http://localhost:8000") ?? "http://localhost:8000";

function readStoredApiBaseUrl(): string {
  if (typeof window === "undefined") return "";
  try {
    return normalizeApiBaseUrl(window.localStorage.getItem(SERVER_URL_STORAGE_KEY) ?? "") ?? "";
  } catch {
    return "";
  }
}

/** Save a server override for this device. Reload the app after saving. */
export function saveApiBaseUrl(value: string): string | null {
  const normalized = normalizeApiBaseUrl(value);
  if (!normalized) return null;
  try {
    window.localStorage.setItem(SERVER_URL_STORAGE_KEY, normalized);
  } catch {
    // Storage can be blocked in private modes; keep the current URL in that case.
  }
  return normalized;
}

/** Remove the server override so the build-time default is used again. */
export function clearApiBaseUrl(): void {
  try {
    window.localStorage.removeItem(SERVER_URL_STORAGE_KEY);
  } catch {
    // Ignore unavailable storage.
  }
}

export const API_BASE_URL = readStoredApiBaseUrl() || DEFAULT_API_BASE_URL;

export const API_ENDPOINTS = {
  health: "/health",
  assessments: "/api/v1/assessments",
  assessment: (assessmentId: string) => `/api/v1/assessments/${encodeURIComponent(assessmentId)}`,
  repairability: "/api/v1/repairability",
  shoppingSearch: "/api/v1/shopping/search",
  repairShops: "/api/v1/repair-shops",
} as const;

/** Resolve a backend-provided image path against the API base URL. */
export function resolveAssetUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const url = value.trim();
  if (!url) return null;
  if (/^(data:image\/|blob:|https?:\/\/)/i.test(url)) return url;
  if (url.startsWith("//")) return `https:${url}`;
  if (url.startsWith("/")) return `${API_BASE_URL}${url}`;
  return `${API_BASE_URL}/${url}`;
}

/** Only allow http(s) links from backend data before putting them in an anchor. */
export function safeExternalUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const url = value.trim();
  if (!url) return null;
  if (url.startsWith("//")) return `https:${url}`;
  if (/^https?:\/\//i.test(url)) return url;
  return null;
}
