import type { Assessment, HistoryEntry } from "../types/api";
import { getScoreBand } from "../utils/format";

/**
 * Local assessment history.
 *
 * The backend has no "list all assessments" endpoint, so this module stores only
 * lightweight display information in localStorage. Full assessment details are
 * always loaded from GET /api/v1/assessments/{assessment_id}.
 */
const STORAGE_KEY = "repairwise:assessment-history:v1";
const MAX_ENTRIES = 50;
const EMPTY: HistoryEntry[] = [];

let cachedEntries: HistoryEntry[] | null = null;
let storageListenerAttached = false;
const listeners = new Set<() => void>();

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function textOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function sanitizeEntry(raw: unknown): HistoryEntry | null {
  if (typeof raw !== "object" || raw === null) return null;
  const item = raw as Record<string, unknown>;
  const assessmentId = textOrNull(item.assessmentId ?? item.assessment_id);
  if (!assessmentId) return null;

  const now = new Date().toISOString();
  const scoreValue = typeof item.score === "number" && Number.isFinite(item.score) ? item.score : null;
  const assessedAt = textOrNull(item.assessedAt) ?? now;

  return {
    assessmentId,
    productName: textOrNull(item.productName) ?? "Untitled product",
    brand: textOrNull(item.brand),
    model: textOrNull(item.model),
    category: textOrNull(item.category),
    symptoms: textOrNull(item.symptoms),
    status: textOrNull(item.status) ?? "completed",
    score: scoreValue,
    scoreLabel: textOrNull(item.scoreLabel) ?? (scoreValue !== null ? getScoreBand(scoreValue).label : null),
    assessedAt,
    savedAt: textOrNull(item.savedAt) ?? assessedAt,
    imageThumbnail: textOrNull(item.imageThumbnail),
  };
}

function readStorage(): HistoryEntry[] {
  if (!canUseStorage()) return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed
      .map(sanitizeEntry)
      .filter((entry): entry is HistoryEntry => entry !== null)
      .slice(0, MAX_ENTRIES);
  } catch {
    return EMPTY;
  }
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

function ensureStorageListener(): void {
  if (storageListenerAttached || typeof window === "undefined") return;
  storageListenerAttached = true;
  window.addEventListener("storage", (event) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    cachedEntries = readStorage();
    emit();
  });
}

function persist(next: HistoryEntry[]): void {
  let toStore = next;
  cachedEntries = toStore;

  if (canUseStorage()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    } catch {
      // The quota may be full because of image thumbnails. Keep the IDs and text.
      toStore = next.map((entry) => ({ ...entry, imageThumbnail: null }));
      cachedEntries = toStore;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
      } catch {
        // Storage can be disabled or full. Keep the in-memory list usable.
      }
    }
  }
  emit();
}

export function getHistorySnapshot(): HistoryEntry[] {
  ensureStorageListener();
  if (cachedEntries === null) cachedEntries = readStorage();
  return cachedEntries;
}

export function getHistoryServerSnapshot(): HistoryEntry[] {
  return EMPTY;
}

export function subscribeHistory(listener: () => void): () => void {
  ensureStorageListener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getHistoryEntry(assessmentId: string): HistoryEntry | null {
  return getHistorySnapshot().find((entry) => entry.assessmentId === assessmentId) ?? null;
}

export function upsertHistory(entry: HistoryEntry): void {
  const current = getHistorySnapshot();
  const existing = current.find((item) => item.assessmentId === entry.assessmentId);

  const merged: HistoryEntry = existing
    ? {
        ...existing,
        ...entry,
        productName: entry.productName || existing.productName,
        brand: entry.brand ?? existing.brand,
        model: entry.model ?? existing.model,
        category: entry.category ?? existing.category,
        symptoms: entry.symptoms ?? existing.symptoms,
        imageThumbnail: entry.imageThumbnail ?? existing.imageThumbnail,
        assessedAt: existing.assessedAt || entry.assessedAt,
        savedAt: new Date().toISOString(),
      }
    : { ...entry, savedAt: new Date().toISOString() };

  const next = [merged, ...current.filter((item) => item.assessmentId !== entry.assessmentId)].slice(0, MAX_ENTRIES);
  persist(next);
}

export function removeHistoryEntry(assessmentId: string): void {
  persist(getHistorySnapshot().filter((entry) => entry.assessmentId !== assessmentId));
}

export function clearHistory(): void {
  persist([]);
  if (canUseStorage()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
  }
}

export function historyEntryFromAssessment(
  assessment: Assessment,
  options: { imageThumbnail?: string | null; existing?: HistoryEntry | null } = {},
): HistoryEntry {
  const existing = options.existing ?? null;
  const now = new Date().toISOString();
  return {
    assessmentId: assessment.id,
    productName: assessment.product.name ?? existing?.productName ?? "Untitled product",
    brand: assessment.product.brand ?? existing?.brand ?? null,
    model: assessment.product.model ?? existing?.model ?? null,
    category: assessment.product.category ?? existing?.category ?? null,
    symptoms: assessment.product.symptoms ?? existing?.symptoms ?? null,
    status: assessment.status,
    score: assessment.score,
    scoreLabel: assessment.scoreLabel,
    assessedAt: existing?.assessedAt ?? assessment.createdAt ?? now,
    savedAt: now,
    imageThumbnail:
      options.imageThumbnail ?? existing?.imageThumbnail ?? assessment.product.imageUrl ?? null,
  };
}
