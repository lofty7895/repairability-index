import type {
  Assessment,
  AssessmentProduct,
  CvState,
  DamageBox,
  DamageDetection,
  PartListing,
  PartToSearch,
  PartsSearchResult,
  RawObject,
  RepairRecommendation,
  RepairShop,
  RepairShopsResult,
} from "../types/api";
import { resolveAssetUrl, safeExternalUrl } from "./config";
import { getScoreBand, titleCase } from "../utils/format";

/* ---------------------------------- Helpers ---------------------------------- */

const WRAPPER_KEYS = [
  "data",
  "assessment",
  "result",
  "response",
  "payload",
  "assessment_result",
  "repairability",
  "repair_assessment",
  "repair_analysis",
  "ai_analysis",
  "gemini_analysis",
  "gemini_result",
  "gemini",
  "analysis",
  "repair_result",
  "ai_result",
  "repairwise",
  "repair",
  "output",
  "repairability_index",
  "product",
  "product_details",
  "product_info",
  "device",
  "damage_analysis",
  "cv_analysis",
  "vision_analysis",
  "object_detection",
  "damage_detection",
  "detection_result",
  "cv_result",
  "detection",
  "shopping",
  "search",
  "shopping_result",
  "repair_shops",
  "repair_shops_result",
  "nearby_shops",
  "places",
];

function isObject(value: unknown): value is RawObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function textOf(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
  }
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

function numberOf(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const match = value.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
    if (match) {
      const parsed = Number(match[0]);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return null;
}

function uniqueObjects(values: Array<RawObject | null | undefined>): RawObject[] {
  const result: RawObject[] = [];
  const seen = new Set<RawObject>();
  for (const value of values) {
    if (value && !seen.has(value)) {
      seen.add(value);
      result.push(value);
    }
  }
  return result;
}

function firstObject(sources: RawObject[], keys: string[]): RawObject | null {
  for (const source of sources) {
    for (const key of keys) {
      const value = source[key];
      if (isObject(value)) return value;
    }
  }
  return null;
}

function pickValue(sources: RawObject[], keys: string[]): unknown {
  for (const source of sources) {
    for (const key of keys) {
      const value = source[key];
      if (value !== undefined && value !== null) return value;
    }
  }
  return undefined;
}

function pickText(sources: RawObject[], keys: string[]): string | null {
  for (const source of sources) {
    for (const key of keys) {
      const text = textOf(source[key]);
      if (text) return text;
    }
  }
  return null;
}

function pickNumber(sources: RawObject[], keys: string[]): number | null {
  for (const source of sources) {
    for (const key of keys) {
      const number = numberOf(source[key]);
      if (number !== null) return number;
    }
  }
  return null;
}

function baseSources(root: RawObject): RawObject[] {
  const data = isObject(root.data) ? root.data : null;
  return uniqueObjects([
    root,
    data,
    isObject(root.assessment) ? root.assessment : null,
    isObject(root.result) ? root.result : null,
    isObject(root.response) ? root.response : null,
    isObject(root.assessment_result) ? root.assessment_result : null,
    isObject(root.payload) ? root.payload : null,
    data && isObject(data.assessment) ? data.assessment : null,
    data && isObject(data.result) ? data.result : null,
    data && isObject(data.response) ? data.response : null,
  ]);
}

/** Breadth-first collection of response containers. Arrays are handled separately. */
function collectObjects(root: RawObject): RawObject[] {
  const result: RawObject[] = [];
  const seen = new Set<RawObject>();
  const queue: RawObject[] = [root];

  while (queue.length > 0 && result.length < 40) {
    const current = queue.shift() as RawObject;
    if (seen.has(current)) continue;
    seen.add(current);
    result.push(current);

    for (const key of WRAPPER_KEYS) {
      const value = current[key];
      if (isObject(value) && !seen.has(value)) queue.push(value);
    }
  }
  return result;
}

function arrayFromWrappedValue(value: unknown): unknown[] | null {
  if (Array.isArray(value)) return value;
  if (isObject(value)) {
    for (const key of ["items", "results", "list", "data", "values", "entries"]) {
      if (Array.isArray(value[key])) return value[key] as unknown[];
    }
  }
  return null;
}

function pickArrayValue(sources: RawObject[], keys: string[]): unknown[] | null {
  for (const source of sources) {
    for (const key of keys) {
      const value = source[key];
      if (value === undefined || value === null) continue;
      const array = arrayFromWrappedValue(value);
      if (array) return array;
      // The key exists but is not a list (for example an empty object). Stop here.
      return null;
    }
  }
  return null;
}

function validImageString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return resolveAssetUrl(trimmed);
}

function pickImage(sources: RawObject[], keys: string[]): string | null {
  for (const source of sources) {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === "string") {
        const image = validImageString(value);
        if (image) return image;
      } else if (isObject(value)) {
        const nested = pickText([value], ["url", "image_url", "src", "path", "thumbnail"]);
        const image = validImageString(nested);
        if (image) return image;
      }
    }
  }
  return null;
}

function normalizeDate(value: unknown): string | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    const millis = value < 1e12 ? value * 1000 : value;
    const date = new Date(millis);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  const text = textOf(value);
  if (!text) return null;
  if (/^\d{10,13}$/.test(text)) {
    const numeric = Number(text);
    const date = new Date(numeric < 1e12 ? numeric * 1000 : numeric);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function normalizePercent(value: unknown): number | null {
  const number = numberOf(value);
  if (number === null) return null;
  if (number >= 0 && number <= 1) return number * 100;
  if (number > 100) return 100;
  if (number < 0) return 0;
  return number;
}

/** Keep text confidence labels (for example "low") instead of discarding them. */
function normalizeConfidenceValue(value: unknown): number | string | null {
  if (typeof value === "number" && Number.isFinite(value)) return normalizePercent(value);
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const numeric = normalizePercent(trimmed);
    return numeric !== null ? numeric : trimmed;
  }
  return null;
}

/** Treat placeholder strings such as "unknown" as missing values in the UI. */
function cleanCostText(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^(unknown|not available|unavailable|n\/a|na|none|null|not provided|tbd|-+)$/i.test(trimmed)) return null;
  return trimmed;
}

function formatCurrency(amount: number, currency: string | null): string {
  const code = currency && /^[A-Za-z]{3}$/.test(currency.trim()) ? currency.trim().toUpperCase() : "USD";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount);
  } catch {
    return `${code} ${amount}`;
  }
}

function normalizeStringList(value: unknown): string[] {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  for (const item of value) {
    if (typeof item === "string" && item.trim()) {
      result.push(item.trim());
    } else if (isObject(item)) {
      const text = pickText([item], ["text", "message", "description", "limitation", "note", "detail", "title"]);
      if (text) result.push(text);
    }
  }
  return result;
}

/* --------------------------------- Assessment -------------------------------- */

function normalizeDetectionBox(value: unknown, keyName?: string): DamageBox | null {
  if (Array.isArray(value) && value.length >= 4) {
    const numbers = value.slice(0, 4).map((item) => numberOf(item));
    if (numbers.some((item) => item === null)) return null;
    const values = numbers as [number, number, number, number];
    const normalized = values.every((item) => item >= 0 && item <= 1);
    const kind: DamageBox["kind"] = /xywh|wh/i.test(keyName ?? "") ? "xywh" : "xyxy";
    return { values, kind, normalized };
  }

  if (isObject(value)) {
    const x1 = numberOf(value.x1 ?? value.x_min ?? value.xmin ?? value.left);
    const y1 = numberOf(value.y1 ?? value.y_min ?? value.ymin ?? value.top);
    const x2 = numberOf(value.x2 ?? value.x_max ?? value.xmax ?? value.right);
    const y2 = numberOf(value.y2 ?? value.y_max ?? value.ymax ?? value.bottom);

    if (x1 !== null && y1 !== null && x2 !== null && y2 !== null) {
      const values: [number, number, number, number] = [x1, y1, x2, y2];
      return { values, kind: "xyxy", normalized: values.every((item) => item >= 0 && item <= 1) };
    }

    const x = numberOf(value.x ?? value.x_min ?? value.left);
    const y = numberOf(value.y ?? value.y_min ?? value.top);
    const width = numberOf(value.width ?? value.w ?? value.x_max);
    const height = numberOf(value.height ?? value.h ?? value.y_max);

    if (x !== null && y !== null && width !== null && height !== null) {
      const values: [number, number, number, number] = [x, y, width, height];
      return { values, kind: "xywh", normalized: values.every((item) => item >= 0 && item <= 1) };
    }
  }

  return null;
}

function normalizeDetections(raw: unknown[]): DamageDetection[] {
  const detections: DamageDetection[] = [];
  for (const item of raw) {
    if (typeof item === "string" && item.trim()) {
      detections.push({ label: item.trim(), confidence: null, box: null });
      continue;
    }
    if (!isObject(item)) continue;

    const label =
      pickText([item], ["label", "class_name", "damage_type", "class", "category", "name", "type", "issue"]) ??
      "Unlabeled detection";
    const confidence = normalizePercent(
      pickValue([item], ["confidence", "score", "probability", "conf", "confidence_score"]),
    );

    let box: DamageBox | null = null;
    for (const key of ["bbox", "bounding_box", "box", "bbox_xyxy", "bbox_xywh", "coordinates", "coords"]) {
      if (item[key] !== undefined) {
        box = normalizeDetectionBox(item[key], key);
        if (box) break;
      }
    }

    detections.push({ label, confidence, box });
  }
  return detections;
}

function formatCost(item: RawObject): string | null {
  const currency = pickText([item], ["currency", "cost_currency", "price_currency"]);

  const range = item.estimated_cost_range ?? item.cost_range ?? item.price_range;
  if (typeof range === "string") return cleanCostText(range);
  if (Array.isArray(range) && range.length >= 2) {
    const min = numberOf(range[0]);
    const max = numberOf(range[1]);
    if (min !== null && max !== null) {
      return min === max
        ? formatCurrency(min, currency)
        : `${formatCurrency(min, currency)} – ${formatCurrency(max, currency)}`;
    }
  }
  if (isObject(range)) {
    const min = numberOf(range.min ?? range.minimum ?? range.from ?? range.low);
    const max = numberOf(range.max ?? range.maximum ?? range.to ?? range.high);
    const nestedCurrency = pickText([range], ["currency", "code"]) ?? currency;
    if (min !== null && max !== null) {
      return min === max
        ? formatCurrency(min, nestedCurrency)
        : `${formatCurrency(min, nestedCurrency)} – ${formatCurrency(max, nestedCurrency)}`;
    }
    const text = cleanCostText(pickText([range], ["text", "display", "label", "value"]));
    if (text) return text;
  }

  const directText = cleanCostText(pickText([item], ["estimated_cost", "cost", "estimated_price", "price"]));
  if (directText) return directText;

  const min = pickNumber([item], ["estimated_cost_min", "cost_min", "min_cost", "min_price", "cost_low"]);
  const max = pickNumber([item], ["estimated_cost_max", "cost_max", "max_cost", "max_price", "cost_high"]);
  if (min !== null && max !== null) {
    return min === max
      ? formatCurrency(min, currency)
      : `${formatCurrency(min, currency)} – ${formatCurrency(max, currency)}`;
  }
  if (min !== null) return `From ${formatCurrency(min, currency)}`;
  if (max !== null) return `Up to ${formatCurrency(max, currency)}`;

  const numericCost = numberOf(item.estimated_cost ?? item.cost);
  if (numericCost !== null) return formatCurrency(numericCost, currency);
  return null;
}

function normalizeRepair(item: unknown): RepairRecommendation | null {
  if (typeof item === "string" && item.trim()) {
    return {
      issue: item.trim(),
      recommendedAction: null,
      difficulty: null,
      estimatedCost: null,
      confidence: null,
    };
  }
  if (!isObject(item)) return null;

  const issue = pickText([item], [
    "issue",
    "problem",
    "damage",
    "title",
    "name",
    "fault",
    "finding",
    "detected_issue",
    "component",
  ]);
  const actionValue = pickValue([item], [
    "recommended_action",
    "recommendation",
    "action",
    "recommended_fix",
    "repair",
    "solution",
    "fix",
    "description",
    "steps",
  ]);
  const action = Array.isArray(actionValue)
    ? actionValue.map((step) => textOf(step)).filter(Boolean).join(" ")
    : textOf(actionValue);

  if (!issue && !action) return null;

  return {
    issue: issue ?? (action as string),
    recommendedAction: issue ? action || null : null,
    difficulty: pickText([item], ["difficulty", "repair_difficulty", "complexity", "skill_level", "level"]),
    estimatedCost: formatCost(item),
    confidence: normalizeConfidenceValue(
      pickValue([item], ["confidence", "confidence_score", "probability", "score"]),
    ),
  };
}

function normalizeRepairs(raw: unknown[] | null): RepairRecommendation[] {
  if (!raw) return [];
  const result: RepairRecommendation[] = [];
  for (const item of raw) {
    const repair = normalizeRepair(item);
    if (repair) result.push(repair);
  }
  return result;
}

function normalizeParts(raw: unknown[] | null): PartToSearch[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const result: PartToSearch[] = [];

  for (const item of raw) {
    let query: string | null = null;
    let reason: string | null = null;

    if (typeof item === "string") {
      query = item.trim() || null;
    } else if (isObject(item)) {
      query = pickText([item], [
        "part_name",
        "part",
        "name",
        "query",
        "search_query",
        "part_query",
        "label",
        "title",
        "item",
      ]);
      reason = pickText([item], ["reason", "why", "description", "purpose", "note", "context"]);
    }

    if (!query) continue;
    const dedupeKey = query.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    result.push({ query, reason });
  }
  return result;
}

function normalizeStatus(rawStatus: string | null): { status: string; label: string; isPartial: boolean; isPending: boolean } {
  if (!rawStatus) {
    return { status: "completed", label: "Completed", isPartial: false, isPending: false };
  }
  const status = rawStatus.toLowerCase().replace(/\s+/g, "_");
  const isPartial = status.includes("partial");
  const isPending = ["processing", "pending", "queued", "in_progress", "analyzing", "running"].includes(status);

  const labels: Record<string, string> = {
    completed: "Completed",
    complete: "Completed",
    success: "Completed",
    done: "Completed",
    partial: "Partial assessment",
    partially_completed: "Partial assessment",
    processing: "Processing",
    pending: "Pending",
    queued: "Queued",
    in_progress: "In progress",
    analyzing: "Analyzing",
    running: "In progress",
    failed: "Failed",
    error: "Failed",
  };

  return { status, label: labels[status] ?? titleCase(status), isPartial, isPending };
}

export function normalizeAssessment(input: unknown, fallbackId = ""): Assessment {
  const root = isObject(input) ? input : {};
  const base = baseSources(root);
  const candidates = collectObjects(root);

  const assessmentId =
    pickText(base, ["assessment_id", "assessmentId", "id"]) ??
    pickText(candidates, ["assessment_id", "assessmentId"]) ??
    fallbackId;

  const rawStatus = pickText(base, ["status", "assessment_status"]);
  const statusInfo = normalizeStatus(rawStatus);
  const createdAt = normalizeDate(
    pickValue(base, ["created_at", "createdAt", "assessed_at", "submitted_at", "timestamp", "date"]),
  );

  /* Product details: user-submitted values, never AI-generated fields. */
  const productRecord = firstObject(candidates, ["product", "product_details", "product_info", "item", "device"]);
  const productSources = uniqueObjects([productRecord, ...base, ...candidates]);

  const product: AssessmentProduct = {
    name: pickText(productSources, ["product_name", "name", "title"]),
    brand: pickText(productSources, ["brand", "manufacturer", "make"]),
    model: pickText(productSources, ["model", "model_number", "model_name"]),
    category: pickText(productSources, ["category", "product_category", "type"]),
    symptoms: pickText(productSources, [
      "symptoms",
      "symptom_description",
      "problem_description",
      "damage_description",
      "user_description",
      "description",
      "issue_description",
    ]),
    imageUrl:
      pickImage(productSources, [
        "image_url",
        "imageUrl",
        "uploaded_image_url",
        "photo_url",
        "image_path",
        "image",
        "uploaded_image",
        "photo",
      ]) ?? null,
  };

  /* Gemini repairability output. */
  const score = pickNumber(candidates, [
    "repairability_score",
    "repair_score",
    "repairability_index",
    "repair_index",
    "score",
  ]);

  const rawScoreLabel = pickText(candidates, [
    "score_label",
    "repairability_label",
    "rating_label",
    "score_band",
    "label",
  ]);
  const scoreLabelFromBackend = Boolean(rawScoreLabel);
  const scoreLabel = rawScoreLabel ?? (score !== null ? getScoreBand(score).label : null);

  const summary = pickText(candidates, [
    "summary",
    "ai_summary",
    "assessment_summary",
    "overview",
    "conclusion",
  ]);

  const complexity = pickText(candidates, [
    "estimated_repair_complexity",
    "repair_complexity",
    "complexity",
    "overall_difficulty",
    "difficulty_level",
  ]);

  const repairKeys = [
    "recommended_repairs",
    "repairs",
    "repair_recommendations",
    "recommendations",
    "repair_actions",
    "detected_issues",
    "issues",
  ];
  let rawRepairs = pickArrayValue(candidates, repairKeys);
  if (!rawRepairs) {
    // Some backends return both lists. Prefer recommended_repairs when it exists.
    rawRepairs = pickArrayValue(candidates, ["detected_issues", "issues"]);
  }

  const partsKeys = ["parts_to_search", "recommended_parts", "replacement_parts", "suggested_parts", "parts"];
  const rawParts = pickArrayValue(candidates, partsKeys);

  const limitations = normalizeStringList(
    pickValue(candidates, ["limitations", "limitation", "caveats"]),
  );
  const backendDisclaimer = pickText(candidates, ["disclaimer"]);

  /* Computer-vision damage output. */
  const damageRecord = firstObject(candidates, [
    "damage_analysis",
    "cv_analysis",
    "vision_analysis",
    "object_detection",
    "damage_detection",
    "detection_result",
    "cv_result",
    "detection",
  ]);

  const detectionKeys = [
    "detections",
    "damage_detections",
    "detected_damage",
    "predictions",
    "objects",
    "boxes",
  ];
  const rawDetectionsValue = pickValue(candidates, detectionKeys);
  const rawDetections = arrayFromWrappedValue(rawDetectionsValue) ?? [];
  const detections = normalizeDetections(rawDetections);

  const cvStatusRaw =
    pickText(damageRecord ? [damageRecord] : [], ["detection_status", "cv_status", "status", "model_status", "state"]) ??
    pickText(base, ["cv_status", "detection_status", "damage_detection_status", "vision_status"]);

  const cvMessage =
    pickText(damageRecord ? [damageRecord] : [], ["message", "error", "detail", "reason", "note", "info"]) ??
    pickText(base, ["cv_message", "detection_message", "damage_analysis_message"]);

  const cvPresent = Boolean(damageRecord || rawDetectionsValue !== undefined || cvStatusRaw || cvMessage);
  const statusText = `${cvStatusRaw ?? ""} ${cvMessage ?? ""}`.toLowerCase();

  let cvState: CvState;
  if (detections.length > 0) {
    cvState = "detections";
  } else if (/not.?config|not.?available|unavailable|disabled|missing|skipped|unconfigured|no.?model|turned.?off/.test(statusText)) {
    cvState = "not_configured";
  } else if (/error|fail|exception/.test(statusText)) {
    cvState = "error";
  } else if (cvPresent) {
    cvState = "no_detections";
  } else {
    cvState = "unavailable";
  }

  return {
    id: assessmentId,
    status: statusInfo.status,
    statusLabel: statusInfo.label,
    isPartial: statusInfo.isPartial,
    isPending: statusInfo.isPending,
    product,
    score,
    scoreLabel,
    scoreLabelFromBackend,
    summary,
    complexity,
    detections,
    cvState,
    cvStatusRaw,
    cvMessage,
    repairs: normalizeRepairs(rawRepairs),
    partsToSearch: normalizeParts(rawParts),
    limitations,
    disclaimer: backendDisclaimer,
    createdAt,
    raw: root,
  };
}

/* ---------------------------------- Shopping ---------------------------------- */

function normalizePrice(item: RawObject): string | null {
  const currency = pickText([item], ["currency", "price_currency", "currency_code"]);
  const priceValue = item.price;

  if (typeof priceValue === "string" && priceValue.trim()) return priceValue.trim();
  if (isObject(priceValue)) {
    const text = pickText([priceValue], ["formatted", "display", "text", "raw", "value"]);
    if (text) return text;
    const amount = numberOf(priceValue.value ?? priceValue.amount);
    if (amount !== null) return formatCurrency(amount, pickText([priceValue], ["currency"]) ?? currency);
  }
  if (typeof priceValue === "number" && Number.isFinite(priceValue)) {
    return formatCurrency(priceValue, currency);
  }

  const extracted = pickNumber([item], [
    "extracted_price",
    "price_value",
    "numeric_price",
    "sale_price",
    "current_price",
  ]);
  if (extracted !== null) return formatCurrency(extracted, currency);
  return null;
}

export function normalizePartsSearch(input: unknown, query: string): PartsSearchResult {
  const root = isObject(input) ? input : {};
  const base = baseSources(root);
  const candidates = collectObjects(root);

  let rawListings: unknown[] | null = null;
  if (Array.isArray(input)) {
    rawListings = input;
  } else {
    rawListings = pickArrayValue(base, [
      "results",
      "products",
      "listings",
      "items",
      "shopping_results",
      "product_results",
      "parts",
      "offers",
      "data",
    ]);
    if (!rawListings) {
      rawListings = pickArrayValue(candidates, [
        "results",
        "products",
        "listings",
        "items",
        "shopping_results",
        "product_results",
        "parts",
        "offers",
      ]);
    }
  }

  const listings: PartListing[] = [];
  for (const [index, item] of (rawListings ?? []).entries()) {
    if (!isObject(item)) continue;
    const title = pickText([item], ["title", "name", "product_title", "product_name"]);
    if (!title) continue;

    const link = safeExternalUrl(
      pickText([item], ["link", "product_link", "product_url", "url", "external_link", "redirect_link"]),
    );
    const thumbnail = resolveAssetUrl(
      pickText([item], ["thumbnail", "image", "image_url", "thumbnail_url", "imageUrl", "thumb", "main_image"]),
    );
    const rating = pickNumber([item], ["rating", "stars", "average_rating", "review_rating"]);
    const reviewCount = pickNumber([item], [
      "reviews",
      "review_count",
      "ratings_count",
      "reviews_count",
      "user_ratings_total",
      "rating_count",
    ]);

    listings.push({
      id: pickText([item], ["product_id", "id", "position"]) ?? `listing-${index}`,
      title,
      price: normalizePrice(item),
      source: pickText([item], ["source", "seller", "store", "retailer", "merchant", "website", "provider"]),
      rating: rating !== null ? Math.min(5, Math.max(0, rating)) : null,
      reviewCount,
      thumbnail,
      link,
    });
  }

  const searchUrl = safeExternalUrl(
    pickText(base, [
      "search_url",
      "shopping_url",
      "google_shopping_url",
      "search_link",
      "more_results_url",
      "results_url",
    ]) ??
      pickText(candidates, [
        "search_url",
        "shopping_url",
        "google_shopping_url",
        "search_link",
        "more_results_url",
      ]),
  );

  const provider =
    pickText(base, ["provider", "engine", "data_source", "shopping_provider"]) ??
    pickText(candidates, ["provider", "engine"]);
  const message = pickText(candidates, ["message", "detail", "notice", "reason", "info", "warning"]);

  return { query, listings, searchUrl, provider, message };
}

/* -------------------------------- Repair shops -------------------------------- */

function addressText(value: unknown): string | null {
  if (typeof value === "string") return value.trim() || null;
  if (isObject(value)) {
    const formatted = pickText([value], ["formatted_address", "full_address", "formatted", "label", "text"]);
    if (formatted) return formatted;
    const parts = [
      textOf(value.line1 ?? value.street ?? value.street_address),
      textOf(value.line2 ?? value.area),
      textOf(value.city ?? value.locality),
      textOf(value.state ?? value.region),
      textOf(value.postal_code ?? value.zip),
      textOf(value.country),
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : null;
  }
  return null;
}

function coordinateFrom(value: unknown, keys: string[]): number | null {
  if (Array.isArray(value) && value.length >= 2) {
    const pair = keys[0].toLowerCase().startsWith("l") ? [value[1], value[0]] : [value[0], value[1]];
    return numberOf(pair[0]);
  }
  if (isObject(value)) return pickNumber([value], keys);
  return null;
}

export function normalizeRepairShops(input: unknown): RepairShopsResult {
  const root = isObject(input) ? input : {};
  const base = baseSources(root);
  const candidates = collectObjects(root);
  const data = isObject(root.data) ? root.data : null;

  let rawShops: unknown[] | null = null;
  if (Array.isArray(input)) {
    rawShops = input;
  } else {
    rawShops = pickArrayValue(base, [
      "shops",
      "repair_shops",
      "places",
      "results",
      "locations",
      "businesses",
      "items",
      "data",
    ]);
    if (!rawShops) {
      rawShops = pickArrayValue(candidates, [
        "shops",
        "repair_shops",
        "places",
        "results",
        "locations",
        "businesses",
        "items",
      ]);
    }
  }

  const shops: RepairShop[] = [];
  for (const [index, item] of (rawShops ?? []).entries()) {
    if (!isObject(item)) continue;
    const name = pickText([item], ["name", "shop_name", "business_name", "display_name", "title"]);
    if (!name) continue;

    const geometry = isObject(item.geometry) ? item.geometry : null;
    const geometryLocation = geometry && isObject(geometry.location) ? geometry.location : null;
    const location = isObject(item.location) ? item.location : null;

    const latitude =
      pickNumber([item], ["latitude", "lat"]) ??
      (geometryLocation ? pickNumber([geometryLocation], ["lat", "latitude"]) : null) ??
      (location ? pickNumber([location], ["lat", "latitude"]) : null) ??
      coordinateFrom(item.coordinates, ["latitude", "lat"]) ??
      coordinateFrom(item.coordinates, ["lat", "latitude"]);
    const longitude =
      pickNumber([item], ["longitude", "lng", "lon"]) ??
      (geometryLocation ? pickNumber([geometryLocation], ["lng", "lon", "longitude"]) : null) ??
      (location ? pickNumber([location], ["lng", "lon", "longitude"]) : null) ??
      coordinateFrom(item.coordinates, ["longitude", "lng", "lon"]) ??
      coordinateFrom(item.coordinates, ["lng", "longitude"]);

    const address = addressText(item.formatted_address ?? item.address ?? item.vicinity ?? item.location_address);
    const mapsUrlFromBackend = safeExternalUrl(
      pickText([item], ["maps_url", "google_maps_url", "directions_url", "map_url", "location_url", "place_url"]),
    );
    const placeId = pickText([item], ["place_id", "placeId"]);
    const query = [name, address].filter(Boolean).join(", ");
    const fallbackMapsUrl = query
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}${
          placeId ? `&query_place_id=${encodeURIComponent(placeId)}` : ""
        }`
      : null;

    shops.push({
      id: pickText([item], ["place_id", "id", "shop_id"]) ?? `shop-${index}`,
      name,
      address,
      rating: pickNumber([item], ["rating", "average_rating", "stars"]),
      reviewCount: pickNumber([item], ["user_ratings_total", "review_count", "reviews_count", "reviews", "rating_count"]),
      phone: pickText([item], ["formatted_phone_number", "phone_number", "phone", "international_phone_number", "telephone"]),
      website: safeExternalUrl(pickText([item], ["website", "site", "website_url"])),
      mapsUrl: mapsUrlFromBackend ?? fallbackMapsUrl,
      latitude: latitude !== null && latitude >= -90 && latitude <= 90 ? latitude : null,
      longitude: longitude !== null && longitude >= -180 && longitude <= 180 ? longitude : null,
    });
  }

  const provider =
    pickText(base, ["provider", "places_provider", "maps_provider", "source"]) ??
    pickText(candidates, ["provider"]) ??
    (data ? pickText([data], ["provider"]) : null);
  const message = pickText(candidates, ["message", "detail", "notice", "reason", "info", "warning"]);
  const providerIsUnavailable = provider !== null && /not.?config|unavailable|disabled|none|unconfigured/i.test(provider);
  const configured = shops.length > 0 || (provider !== null && !providerIsUnavailable);

  return { shops, provider, message, configured };
}
