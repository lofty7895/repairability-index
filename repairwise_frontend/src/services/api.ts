import type {
  Assessment,
  CreateAssessmentInput,
  PartsSearchResult,
  RawObject,
  RepairShopsResult,
  RepairabilityRequest,
} from "../types/api";
import { API_BASE_URL, API_ENDPOINTS } from "./config";
import { normalizeAssessment, normalizePartsSearch, normalizeRepairShops } from "./normalizers";

export type ApiErrorCode = "http" | "network" | "timeout" | "parse" | "aborted" | "unexpected";

interface ApiErrorOptions {
  status?: number | null;
  code?: ApiErrorCode;
  detail?: string | null;
  cause?: unknown;
}

export class ApiError extends Error {
  readonly status: number | null;
  readonly code: ApiErrorCode;
  readonly detail: string | null;

  constructor(message: string, options: ApiErrorOptions = {}) {
    super(message);
    this.name = "ApiError";
    this.status = options.status ?? null;
    this.code = options.code ?? "unexpected";
    this.detail = options.detail ?? null;
    if (options.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }
  }

  get isAborted(): boolean {
    return this.code === "aborted";
  }
}

interface RequestOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
}

function isRecord(value: unknown): value is RawObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function firstString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function formatValidationDetail(items: unknown[]): string | null {
  const messages: string[] = [];
  for (const item of items.slice(0, 4)) {
    if (typeof item === "string" && item.trim()) {
      messages.push(item.trim());
    } else if (isRecord(item)) {
      const location = Array.isArray(item.loc) ? item.loc.map(String).join(".") : null;
      const message = firstString(item.msg, item.message, item.detail);
      if (message) messages.push(location ? `${location}: ${message}` : message);
    }
  }
  return messages.length > 0 ? messages.join("; ") : null;
}

/** Remove credentials that a backend error might echo from a third-party URL. */
function redactSecrets(value: string): string {
  return value
    .replace(/([?&](?:api_key|apikey|api-key|key|token|access_token|auth|secret|client_secret)=)[^&\s"'<>]+/gi, "$1[redacted]")
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, "$1[redacted]")
    .replace(/((?:api[_-]?key|access[_-]?token|client[_-]?secret)["'\s:=]+)[A-Za-z0-9._~+/=-]{8,}/gi, "$1[redacted]");
}

function extractErrorDetail(payload: unknown, rawText: string | null): string | null {
  if (typeof payload === "string") return payload.trim().slice(0, 400) || null;
  if (isRecord(payload)) {
    const detail = payload.detail ?? payload.message ?? payload.error ?? payload.reason;
    if (typeof detail === "string") return detail.trim().slice(0, 400) || null;
    if (Array.isArray(detail)) return formatValidationDetail(detail);
    if (isRecord(detail)) {
      return firstString(detail.message, detail.msg, detail.detail, detail.error);
    }
    return firstString(payload.detail_text, payload.error_description);
  }
  if (rawText) return rawText.trim().replace(/\s+/g, " ").slice(0, 300) || null;
  return null;
}

function httpError(status: number, detail: string | null): ApiError {
  let message: string;
  if (detail) {
    message = `The backend rejected the request (${status}): ${detail}`;
  } else if (status === 404) {
    message = "The backend could not find that resource (404).";
  } else if (status === 413) {
    message = "The uploaded image is too large for the backend (413).";
  } else if (status === 415) {
    message = "The backend does not accept this image format (415).";
  } else if (status === 429) {
    message = "Too many requests were sent. Wait a moment and try again (429).";
  } else if (status >= 500) {
    message = `The backend ran into a problem (${status}). Please try again.`;
  } else {
    message = `The request failed (${status}).`;
  }
  return new ApiError(message, { status, detail, code: "http" });
}

async function fetchJson<T>(path: string, init: RequestInit = {}, options: RequestOptions = {}): Promise<T> {
  const { timeoutMs = 30_000, signal: externalSignal } = options;
  const controller = new AbortController();
  let timedOut = false;

  const timeout = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const forwardAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      window.clearTimeout(timeout);
      throw new ApiError("The request was cancelled.", { code: "aborted" });
    }
    externalSignal.addEventListener("abort", forwardAbort, { once: true });
  }

  let response: Response;
  try {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (init.body !== undefined && !(init.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { ...headers, ...(init.headers as Record<string, string> | undefined) },
      signal: controller.signal,
    });
  } catch (error) {
    window.clearTimeout(timeout);
    externalSignal?.removeEventListener("abort", forwardAbort);
    if (externalSignal?.aborted) {
      throw new ApiError("The request was cancelled.", { code: "aborted", cause: error });
    }
    if (timedOut) {
      throw new ApiError("The backend took too long to respond. Please try again.", {
        code: "timeout",
        cause: error,
      });
    }
    throw new ApiError(
      `Could not reach the RepairWise backend at ${API_BASE_URL}. Check that it is running and that VITE_API_BASE_URL is correct.`,
      { code: "network", cause: error },
    );
  }

  let rawText: string;
  try {
    rawText = await response.text();
  } catch (error) {
    if (timedOut) {
      throw new ApiError("The backend took too long to respond. Please try again.", {
        code: "timeout",
        cause: error,
      });
    }
    throw new ApiError("The connection ended before the backend finished responding. Please try again.", {
      code: "network",
      cause: error,
    });
  } finally {
    window.clearTimeout(timeout);
    externalSignal?.removeEventListener("abort", forwardAbort);
  }
  const contentType = response.headers.get("content-type") ?? "";
  let payload: unknown = undefined;

  if (rawText) {
    const looksLikeJson = contentType.includes("json") || /^\s*[\[{]/.test(rawText);
    if (looksLikeJson) {
      try {
        payload = JSON.parse(rawText);
      } catch (error) {
        if (response.ok) {
          throw new ApiError("The backend returned a response that was not valid JSON.", {
            code: "parse",
            status: response.status,
            cause: error,
          });
        }
      }
    } else {
      payload = rawText;
    }
  }

  if (!response.ok) {
    const detail = extractErrorDetail(payload, rawText || null);
    throw httpError(response.status, detail ? redactSecrets(detail) : null);
  }

  if (payload === undefined) return {} as T;
  return payload as T;
}

function extractAssessmentId(input: unknown): string | null {
  const root = isRecord(input) ? input : {};
  const containers: RawObject[] = [
    root,
    isRecord(root.data) ? root.data : {},
    isRecord(root.assessment) ? root.assessment : {},
    isRecord(root.result) ? root.result : {},
    isRecord(root.response) ? root.response : {},
    isRecord(root.data) && isRecord(root.data.assessment) ? root.data.assessment : {},
    isRecord(root.data) && isRecord(root.data.result) ? root.data.result : {},
  ].filter((item) => Object.keys(item).length > 0);

  for (const container of containers) {
    for (const key of ["assessment_id", "assessmentId", "id"]) {
      const value = container[key];
      if (typeof value === "string" && value.trim()) return value.trim();
      if (typeof value === "number" && Number.isFinite(value)) return String(value);
    }
  }
  return null;
}

/* ----------------------------------- Health ----------------------------------- */

export async function checkHealth(signal?: AbortSignal): Promise<boolean> {
  await fetchJson<unknown>(API_ENDPOINTS.health, { method: "GET" }, { timeoutMs: 6_000, signal });
  return true;
}

/* --------------------------------- Assessments -------------------------------- */

export async function createAssessment(input: CreateAssessmentInput): Promise<string> {
  const form = new FormData();
  form.append("image", input.image, input.image.name);
  form.append("product_name", input.productName.trim());
  form.append("category", input.category.trim());
  form.append("brand", input.brand.trim());
  form.append("model", input.model.trim());
  form.append("symptoms", input.symptoms.trim());

  const raw = await fetchJson<unknown>(
    API_ENDPOINTS.assessments,
    { method: "POST", body: form },
    { timeoutMs: 180_000 },
  );

  const assessmentId = extractAssessmentId(raw);
  if (!assessmentId) {
    const rawMessage = isRecord(raw)
      ? firstString(raw.message, raw.detail, raw.error)
      : typeof raw === "string"
        ? raw.slice(0, 200)
        : null;
    const message = rawMessage ? redactSecrets(rawMessage) : null;
    throw new ApiError(
      message
        ? `The backend accepted the request but did not return an assessment ID: ${message}`
        : "The backend accepted the request but did not return an assessment ID. The assessment cannot be opened.",
      { code: "unexpected" },
    );
  }
  return assessmentId;
}

export async function getAssessment(assessmentId: string, signal?: AbortSignal): Promise<Assessment> {
  const raw = await fetchJson<unknown>(
    API_ENDPOINTS.assessment(assessmentId),
    { method: "GET" },
    { timeoutMs: 90_000, signal },
  );

  if (!isRecord(raw) || Object.keys(raw).length === 0) {
    throw new ApiError("The backend returned an empty assessment. Please try again.", { code: "parse" });
  }

  return normalizeAssessment(raw, assessmentId);
}

export async function generateRepairability(payload: RepairabilityRequest): Promise<unknown> {
  return fetchJson<unknown>(
    API_ENDPOINTS.repairability,
    { method: "POST", body: JSON.stringify(payload) },
    { timeoutMs: 120_000 },
  );
}

/* ---------------------------------- Shopping ---------------------------------- */

export async function searchParts(query: string, limit = 10, signal?: AbortSignal): Promise<PartsSearchResult> {
  const params = new URLSearchParams({ q: query.trim(), limit: String(limit) });
  const raw = await fetchJson<unknown>(
    `${API_ENDPOINTS.shoppingSearch}?${params.toString()}`,
    { method: "GET" },
    { timeoutMs: 45_000, signal },
  );
  return normalizePartsSearch(raw, query.trim());
}

/* -------------------------------- Repair shops -------------------------------- */

export interface RepairShopQuery {
  latitude: number;
  longitude: number;
  radius: number;
  maxResults?: number;
}

export async function getRepairShops(query: RepairShopQuery, signal?: AbortSignal): Promise<RepairShopsResult> {
  const params = new URLSearchParams({
    latitude: String(query.latitude),
    longitude: String(query.longitude),
    radius: String(Math.round(query.radius)),
    max_results: String(query.maxResults ?? 10),
  });
  const raw = await fetchJson<unknown>(
    `${API_ENDPOINTS.repairShops}?${params.toString()}`,
    { method: "GET" },
    { timeoutMs: 45_000, signal },
  );
  return normalizeRepairShops(raw);
}

/* ----------------------------------- Errors ----------------------------------- */

export function toApiError(error: unknown, fallbackMessage = "Something went wrong. Please try again."): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof DOMException && error.name === "AbortError") {
    return new ApiError("The request was cancelled.", { code: "aborted", cause: error });
  }
  if (error instanceof Error) {
    return new ApiError(error.message || fallbackMessage, { code: "unexpected", cause: error });
  }
  return new ApiError(fallbackMessage, { code: "unexpected", cause: error });
}
