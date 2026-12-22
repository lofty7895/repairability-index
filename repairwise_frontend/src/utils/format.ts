export type ScoreTone = "excellent" | "good" | "caution" | "poor" | "neutral";

export interface ScoreBand {
  label: string;
  tone: ScoreTone;
  color: string;
  softColor: string;
  textClass: string;
  badgeClass: string;
}

const BANDS: Record<Exclude<ScoreTone, "neutral">, ScoreBand> = {
  excellent: {
    label: "Highly Repairable",
    tone: "excellent",
    color: "#2E9B6B",
    softColor: "#E3F4EB",
    textClass: "text-emerald-700",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  },
  good: {
    label: "Moderately Repairable",
    tone: "good",
    color: "#4D8B62",
    softColor: "#E8F1E9",
    textClass: "text-forest-700",
    badgeClass: "bg-forest-50 text-forest-700 ring-forest-600/15",
  },
  caution: {
    label: "Difficult to Repair",
    tone: "caution",
    color: "#D0942A",
    softColor: "#FBF2DF",
    textClass: "text-amber-700",
    badgeClass: "bg-amber-50 text-amber-800 ring-amber-600/15",
  },
  poor: {
    label: "Very Difficult to Repair",
    tone: "poor",
    color: "#CF5D50",
    softColor: "#FBEAE7",
    textClass: "text-rose-700",
    badgeClass: "bg-rose-50 text-rose-700 ring-rose-600/15",
  },
};

const NEUTRAL_BAND: ScoreBand = {
  label: "Not available",
  tone: "neutral",
  color: "#9AA59F",
  softColor: "#EEF1EE",
  textClass: "text-ink-muted",
  badgeClass: "bg-cream-200 text-ink-muted ring-ink/10",
};

export function getScoreBand(score: number | null | undefined): ScoreBand {
  if (score === null || score === undefined || !Number.isFinite(score)) return NEUTRAL_BAND;
  if (score >= 80) return BANDS.excellent;
  if (score >= 60) return BANDS.good;
  if (score >= 40) return BANDS.caution;
  return BANDS.poor;
}

export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined || !Number.isFinite(score)) return "—";
  return Number.isInteger(score) ? String(score) : String(Number(score.toFixed(1)));
}

export function formatConfidence(confidence: number | null | undefined): string | null {
  if (confidence === null || confidence === undefined || !Number.isFinite(confidence)) return null;
  return `${Math.round(confidence)}%`;
}

export function formatDate(value: string | null | undefined, options?: Intl.DateTimeFormatOptions): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", options ?? { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export function formatDateTime(value: string | null | undefined): string | null {
  return formatDate(value, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatRating(rating: number | null | undefined): string | null {
  if (rating === null || rating === undefined || !Number.isFinite(rating)) return null;
  return rating.toFixed(1);
}

/** Display-only cleanup for raw labels such as "screen_crack" or "medium". */
export function humanizeLabel(value: string): string {
  const cleaned = value.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return value;
  if (/[A-Z]/.test(cleaned)) return cleaned;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function titleCase(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return `${count} ${count === 1 ? singular : plural ?? `${singular}s`}`;
}

export function sanitizeIdForDisplay(id: string, max = 12): string {
  return id.length > max ? `${id.slice(0, max)}…` : id;
}
