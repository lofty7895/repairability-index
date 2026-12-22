import { useEffect, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CircleAlert,
  ClipboardX,
  Gauge,
  ImageOff,
  Info,
  Layers,
  Leaf,
  LoaderCircle,
  MapPin,
  MessageSquareOff,
  PackageSearch,
  PackageX,
  RotateCw,
  ScanLine,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import { DamageDetectionCard, DamageImageOverlay } from "../components/assessment/DamageDetectionCard";
import { RepairRecommendationCard } from "../components/assessment/RepairRecommendationCard";
import { RepairabilityGauge } from "../components/assessment/RepairabilityGauge";
import { PartSuggestionCard } from "../components/parts/PartSuggestionCard";
import { Badge, type BadgeTone } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { StatusBadge } from "../components/ui/StatusBadge";
import { buttonStyles } from "../components/ui/buttonStyles";
import { useAssessment } from "../hooks/useAssessment";
import { useHistory } from "../hooks/useHistory";
import { usePageTitle } from "../hooks/usePageTitle";
import { getHistoryEntry, historyEntryFromAssessment, upsertHistory } from "../services/history";
import type { Assessment, CvState } from "../types/api";
import { cn } from "../utils/cn";
import { formatDate, formatDateTime, humanizeLabel, sanitizeIdForDisplay, titleCase } from "../utils/format";

const CV_COPY: Record<
  CvState,
  {
    badge: string;
    badgeTone: BadgeTone;
    title: string;
    message: string;
    icon: typeof ScanSearch;
    emptyTone: "default" | "amber" | "rose";
  }
> = {
  detections: {
    badge: "Detections found",
    badgeTone: "green",
    title: "Visible damage detected",
    message: "",
    icon: ScanSearch,
    emptyTone: "default",
  },
  no_detections: {
    badge: "No detections",
    badgeTone: "neutral",
    title: "No visible damage was detected",
    message:
      "The computer-vision model returned no detections for this photo. You can still review the AI summary and recommended repairs below.",
    icon: ScanSearch,
    emptyTone: "default",
  },
  not_configured: {
    badge: "Not configured",
    badgeTone: "amber",
    title: "Damage detection is not configured",
    message:
      "The backend reported that the computer-vision model is not configured, so there are no damage detections to show. Other available results are shown below.",
    icon: ScanLine,
    emptyTone: "amber",
  },
  error: {
    badge: "Detection error",
    badgeTone: "rose",
    title: "Damage detection could not complete",
    message:
      "The computer-vision model returned an error, so there are no detection results to show. Other available results are shown below.",
    icon: ShieldAlert,
    emptyTone: "rose",
  },
  unavailable: {
    badge: "Unavailable",
    badgeTone: "neutral",
    title: "No damage detection data returned",
    message:
      "The backend did not include computer-vision results in this assessment. The detection model may not be configured, or no detection output was returned.",
    icon: ImageOff,
    emptyTone: "default",
  },
};

function SectionFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={cn("card p-6 sm:p-8", className)}>{children}</section>;
}

function ResultsLoading() {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <div className="flex items-center gap-2 text-sm font-medium text-ink-muted">
        <LoaderCircle size={16} className="animate-spin text-forest-600" aria-hidden="true" />
        Loading your assessment from the backend…
      </div>
      <div className="space-y-3">
        <div className="skeleton h-4 w-28" />
        <div className="skeleton h-10 w-80 max-w-full" />
        <div className="skeleton h-4 w-56 max-w-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-7">
          <div className="grid gap-6 sm:grid-cols-[200px_1fr]">
            <div className="skeleton h-52 w-full rounded-2xl" />
            <div className="space-y-3.5">
              <div className="skeleton h-4 w-24" />
              <div className="skeleton h-8 w-3/4" />
              <div className="grid grid-cols-2 gap-3">
                <div className="skeleton h-10 w-full" />
                <div className="skeleton h-10 w-full" />
                <div className="skeleton h-10 w-full" />
                <div className="skeleton h-10 w-full" />
              </div>
              <div className="skeleton h-16 w-full" />
            </div>
          </div>
        </div>
        <div className="card flex flex-col items-center justify-center gap-4 p-8 lg:col-span-5">
          <div className="skeleton h-52 w-52 rounded-full" />
          <div className="skeleton h-7 w-44 rounded-full" />
          <div className="skeleton h-4 w-56 max-w-full" />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card space-y-4 p-6 lg:col-span-8">
          <div className="skeleton h-4 w-36" />
          <div className="skeleton h-6 w-2/3" />
          <div className="skeleton h-20 w-full" />
        </div>
        <div className="card space-y-4 p-6 lg:col-span-4">
          <div className="skeleton h-4 w-28" />
          <div className="skeleton h-6 w-40" />
          <div className="skeleton h-24 w-full" />
        </div>
      </div>
    </div>
  );
}

interface DisplayProduct {
  name: string | null;
  brand: string | null;
  model: string | null;
  category: string | null;
  symptoms: string | null;
  imageUrl: string | null;
}

function mergeDisplayProduct(assessment: Assessment, imageUrl: string | null): DisplayProduct {
  const entry = getHistoryEntry(assessment.id);
  return {
    name: assessment.product.name ?? entry?.productName ?? null,
    brand: assessment.product.brand ?? entry?.brand ?? null,
    model: assessment.product.model ?? entry?.model ?? null,
    category: assessment.product.category ?? entry?.category ?? null,
    symptoms: assessment.product.symptoms ?? entry?.symptoms ?? null,
    imageUrl: assessment.product.imageUrl ?? imageUrl ?? entry?.imageThumbnail ?? null,
  };
}

export function ResultsPage() {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const navigate = useNavigate();
  const history = useHistory();
  const { assessment, loading, error, retry } = useAssessment(assessmentId);

  const displayName = assessment?.product.name ?? history.find((item) => item.assessmentId === assessmentId)?.productName ?? null;
  usePageTitle(displayName ? `${displayName} results` : "Assessment results");

  useEffect(() => {
    if (!assessment || assessment.isPending) return;
    const existing = getHistoryEntry(assessment.id);
    upsertHistory(historyEntryFromAssessment(assessment, { existing }));
  }, [assessment]);

  if (!assessmentId) {
    return (
      <div className="mx-auto max-w-4xl">
        <ErrorState
          title="No assessment was selected"
          message="Open an assessment from your history or start a new one."
        >
          <Link to="/history" className={buttonStyles("secondary", "sm")}>
            View history
          </Link>
          <Link to="/assess" className={buttonStyles("primary", "sm")}>
            New assessment
          </Link>
        </ErrorState>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl">
        <ResultsLoading />
      </div>
    );
  }

  if (error || !assessment) {
    const notFound = error?.status === 404;
    return (
      <div className="mx-auto max-w-4xl">
        <Link
          to="/history"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 transition hover:text-forest-900"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to history
        </Link>
        <ErrorState
          title={notFound ? "We couldn't find that assessment" : "We couldn't open this assessment"}
          message={
            notFound
              ? "The backend has no assessment with this ID. It may have been removed, or the link may be wrong."
              : error?.message ?? "We could not load this assessment."
          }
          onRetry={retry}
          retryLabel="Try again"
          network={error?.code === "network" || error?.code === "timeout"}
          className="border-rose-200 bg-white"
        >
          <Link to="/history" className={buttonStyles("secondary", "sm")}>
            Go to history
          </Link>
          <Link to="/assess" className={buttonStyles("primary", "sm")}>
            Start a new assessment
          </Link>
        </ErrorState>
        <p className="mt-4 px-1 text-xs text-ink-faint">
          Assessment reference: <span className="font-mono">{assessmentId}</span>
        </p>
      </div>
    );
  }

  const historyImage = history.find((item) => item.assessmentId === assessment.id)?.imageThumbnail ?? null;
  const product = mergeDisplayProduct(assessment, historyImage);
  const pageTitle = product.name ?? "Product assessment";
  const cvCopy = CV_COPY[assessment.cvState];
  const partsLink = assessment.partsToSearch[0]
    ? `/parts?q=${encodeURIComponent(assessment.partsToSearch[0].query)}`
    : "/parts";
  const assessedDate = formatDate(assessment.createdAt);
  const assessedDateTime = formatDateTime(assessment.createdAt);
  const statusIsFailed = ["failed", "error"].includes(assessment.status);

  if (assessment.isPending) {
    return (
      <div className="mx-auto max-w-4xl">
        <Link
          to="/history"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 transition hover:text-forest-900"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to history
        </Link>
        <div className="card flex flex-col items-center px-6 py-14 text-center sm:py-16">
          <span className="relative mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-600/10">
            <LoaderCircle size={28} className="animate-spin" aria-hidden="true" />
          </span>
          <StatusBadge status={assessment.status} label={assessment.statusLabel} />
          <h1 className="mt-5 text-balance text-2xl font-extrabold sm:text-3xl">Analysis is still in progress.</h1>
          <p className="mt-3 max-w-lg text-pretty text-sm leading-relaxed text-ink-muted">
            The backend has not finished this assessment yet. We checked several times and it is still processing.
            Check again in a moment to load the finished results.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={retry} className={buttonStyles("primary", "md")}>
              <RotateCw size={15} aria-hidden="true" />
              Check again
            </button>
            <Link to="/assess" className={buttonStyles("secondary", "md")}>
              Start a new assessment
            </Link>
          </div>
          <p className="mt-5 text-xs text-ink-faint">
            Assessment reference: <span className="font-mono">{assessment.id}</span>
          </p>
        </div>
      </div>
    );
  }

  const overviewItems = [
    { label: "Brand", value: product.brand, icon: Tag },
    { label: "Model", value: product.model, icon: Layers },
    { label: "Category", value: product.category, icon: ScanSearch },
    { label: "Assessed on", value: assessedDate, icon: CalendarDays, title: assessedDateTime ?? undefined },
  ];

  return (
    <div className="mx-auto max-w-[1240px] space-y-6 lg:space-y-7">
      {/* Page heading */}
      <header className="animate-fade-up">
        <Link
          to="/history"
          className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-forest-700 transition hover:text-forest-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to history
        </Link>
        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="eyebrow">Assessment results</span>
              <span className="text-ink-faint" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-medium text-ink-faint" title={assessment.id}>
                Ref {sanitizeIdForDisplay(assessment.id, 14)}
              </span>
            </div>
            <h1 className="mt-2 break-words text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-4xl">
              {pageTitle}
            </h1>
            <p className="mt-2.5 text-sm text-ink-muted">
              {assessedDate ? `Assessed on ${assessedDate}` : "Assessment date not provided"}
              {product.category ? ` · ${product.category}` : ""}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link to="/assess" className={buttonStyles("secondary", "md", "bg-white")}>
              <ScanSearch size={16} aria-hidden="true" />
              Assess another
            </Link>
          </div>
        </div>
      </header>

      {/* Status notices */}
      {assessment.isPartial ? (
        <div
          role="status"
          className="flex items-start gap-3.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 sm:p-5"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-amber-700 shadow-sm ring-1 ring-inset ring-amber-600/10">
            <TriangleAlert size={19} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">This assessment is incomplete.</p>
            <p className="mt-1 max-w-3xl text-pretty text-[13px] leading-relaxed text-ink-soft">
              The backend returned a partial assessment. Gemini processing may not have completed, so some AI sections
              may be missing. Everything shown below is the information that was returned.
            </p>
          </div>
        </div>
      ) : null}

      {statusIsFailed ? (
        <div
          role="status"
          className="flex items-start gap-3.5 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 sm:p-5"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-rose-600 shadow-sm ring-1 ring-inset ring-rose-600/10">
            <CircleAlert size={19} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">The backend marked this assessment as failed.</p>
            <p className="mt-1 max-w-3xl text-pretty text-[13px] leading-relaxed text-ink-soft">
              Only the information that was returned is shown below. Check the backend logs for the cause, or start a
              new assessment.
            </p>
          </div>
        </div>
      ) : null}

      {/* Overview + gauge */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="card animate-fade-up overflow-hidden lg:col-span-7" aria-labelledby="overview-heading">
          <div className="grid h-full sm:grid-cols-[minmax(190px,0.72fr)_minmax(0,1.28fr)]">
            <div className="relative flex min-h-[220px] items-center justify-center overflow-hidden bg-forest-950 p-4 sm:min-h-full">
              <div className="rw-hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
              <div
                className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-forest-600/40 blur-3xl"
                aria-hidden="true"
              />
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name ? `Uploaded photo of ${product.name}` : "Uploaded product photo"}
                  className="relative z-10 max-h-[260px] w-full rounded-2xl object-contain sm:max-h-[300px]"
                />
              ) : (
                <div className="relative z-10 flex flex-col items-center gap-2.5 px-3 text-center text-forest-100/55">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.06]">
                    <ImageOff size={21} aria-hidden="true" />
                  </span>
                  <p className="text-xs font-medium">Product photo not available</p>
                </div>
              )}
            </div>

            <div className="flex flex-col p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="eyebrow">Product overview</span>
                <StatusBadge status={assessment.status} label={assessment.statusLabel} />
              </div>
              <h2 id="overview-heading" className="mt-3 break-words text-2xl font-extrabold tracking-[-0.03em]">
                {product.name ?? "Product name not provided"}
              </h2>

              <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4">
                {overviewItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="min-w-0">
                      <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-ink-faint">
                        <Icon size={12} aria-hidden="true" />
                        {item.label}
                      </dt>
                      <dd
                        className={cn(
                          "mt-1 break-words text-sm font-semibold",
                          item.value ? "text-ink" : "font-medium text-ink-faint",
                        )}
                        title={item.title ?? (typeof item.value === "string" ? item.value : undefined)}
                      >
                        {item.value ?? "Not provided"}
                      </dd>
                    </div>
                  );
                })}
              </dl>

              <div className="mt-5 rounded-2xl border border-line bg-cream-50 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-ink-faint">Reported symptoms</p>
                <p className="mt-1.5 whitespace-pre-line text-pretty text-sm leading-relaxed text-ink-soft">
                  {product.symptoms ?? "No symptom description was returned."}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          className="card relative flex animate-fade-up flex-col items-center justify-center overflow-hidden p-6 sm:p-8 lg:col-span-5"
          aria-label="Repairability Index"
          style={{ animationDelay: "80ms" }}
        >
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-lime-200/30 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-forest-100/60 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex w-full justify-center">
            <RepairabilityGauge score={assessment.score} label={assessment.scoreLabel} />
          </div>
        </section>
      </div>

      {/* Summary + at a glance */}
      <div className="grid gap-6 lg:grid-cols-12">
        <SectionFrame className="animate-fade-up lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="eyebrow">
              <Sparkles size={13} aria-hidden="true" />
              AI assessment summary
            </span>
            <Badge tone="forest">From the backend</Badge>
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">What the analysis found.</h2>

          {assessment.summary ? (
            <p className="mt-4 text-pretty text-[16px] leading-[1.75] text-ink-soft sm:text-[17px]">
              {assessment.summary}
            </p>
          ) : (
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-dashed border-line bg-cream-50 p-4">
              <MessageSquareOff size={18} className="mt-0.5 shrink-0 text-ink-faint" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-ink">No AI summary was returned.</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                  {assessment.isPartial
                    ? "This assessment is partial, so the AI summary may not have been generated."
                    : "The backend did not include a summary in this assessment response."}
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 grid gap-3 border-t border-line pt-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-line/80 bg-cream-50 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-ink-faint">Score label</p>
              <p className="mt-1.5 flex items-center gap-2 text-[15px] font-bold text-ink">
                <Leaf size={16} className="shrink-0 text-emerald-600" aria-hidden="true" />
                {assessment.scoreLabel ?? "Not provided"}
              </p>
              {!assessment.scoreLabelFromBackend && assessment.score !== null ? (
                <p className="mt-1.5 text-[11px] text-ink-faint">Derived from the backend score range.</p>
              ) : null}
            </div>
            <div className="rounded-2xl border border-line/80 bg-cream-50 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-ink-faint">
                Estimated repair complexity
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-[15px] font-bold text-ink">
                <Gauge size={16} className="shrink-0 text-forest-600" aria-hidden="true" />
                {assessment.complexity ? humanizeLabel(assessment.complexity) : "Not provided"}
              </p>
              <p className="mt-1.5 text-[11px] text-ink-faint">As estimated by the AI analysis.</p>
            </div>
          </div>
        </SectionFrame>

        <SectionFrame className="flex animate-fade-up flex-col lg:col-span-4" >
          <span className="eyebrow">At a glance</span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">The repair picture.</h2>

          <ul className="mt-5 space-y-3.5">
            <li className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
                <Leaf size={16} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-ink-faint">Repairability</p>
                <p className="text-sm font-bold text-ink">
                  {assessment.score !== null ? assessment.scoreLabel ?? "Score returned" : "Not scored"}
                </p>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-600/10">
                <Wrench size={16} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-ink-faint">Recommended repairs</p>
                <p className="text-sm font-bold text-ink">{assessment.repairs.length} returned</p>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lime-100 text-forest-800 ring-1 ring-inset ring-forest-900/10">
                <ScanSearch size={16} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-ink-faint">Computer-vision detections</p>
                <p className="text-sm font-bold text-ink">{assessment.detections.length} found</p>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cream-100 text-forest-700 ring-1 ring-inset ring-forest-900/10">
                <PackageSearch size={16} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-ink-faint">Parts suggested</p>
                <p className="text-sm font-bold text-ink">{assessment.partsToSearch.length} to search</p>
              </div>
            </li>
          </ul>

          <div className="mt-auto pt-6">
            <p className="flex items-start gap-2 rounded-2xl border border-line bg-cream-50 px-3.5 py-3 text-xs leading-relaxed text-ink-muted">
              <Info size={14} className="mt-0.5 shrink-0 text-forest-600" aria-hidden="true" />
              The score runs from 0 to 100. A higher score means the product is easier to repair.
            </p>
          </div>
        </SectionFrame>
      </div>

      {/* Detected damage (CV) */}
      <SectionFrame>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="eyebrow">
              <ScanLine size={13} aria-hidden="true" />
              Visual inspection
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">Detected damage</h2>
            <p className="mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-ink-muted">
              Output from the computer-vision damage model, shown as returned by the backend. Bounding boxes are drawn
              only when coordinates are available.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={cvCopy.badgeTone}>{cvCopy.badge}</Badge>
            {assessment.cvStatusRaw ? (
              <span className="rounded-full border border-line bg-cream-50 px-2.5 py-1 text-[11px] font-medium text-ink-muted">
                Backend status: {titleCase(assessment.cvStatusRaw)}
              </span>
            ) : null}
          </div>
        </div>

        {assessment.cvState === "detections" ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]">
            <div>
              {product.imageUrl ? (
                <DamageImageOverlay
                  imageUrl={product.imageUrl}
                  detections={assessment.detections}
                  productName={product.name}
                />
              ) : (
                <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-dashed border-line bg-cream-50 p-6">
                  <EmptyState
                    icon={ImageOff}
                    title="Photo not available for overlay"
                    message="The CV model returned detections, but the backend did not return the uploaded photo. The detections are still listed here."
                    className="py-2"
                  />
                </div>
              )}
              {assessment.cvMessage ? (
                <p className="mt-3 rounded-xl border border-line bg-cream-50 px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
                  <span className="font-semibold text-ink-soft">Backend message:</span> {assessment.cvMessage}
                </p>
              ) : null}
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-ink">What the model found</h3>
                <span className="text-xs font-medium text-ink-faint">
                  {assessment.detections.length} detection{assessment.detections.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="mt-3.5 grid gap-3">
                {assessment.detections.map((detection, index) => (
                  <DamageDetectionCard key={`${detection.label}-${index}`} detection={detection} index={index} />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6">
            <div
              className={cn(
                "grid items-center gap-5 rounded-2xl border p-4 sm:p-5",
                cvCopy.emptyTone === "amber"
                  ? "border-amber-200/80 bg-amber-50/40"
                  : cvCopy.emptyTone === "rose"
                    ? "border-rose-200/80 bg-rose-50/40"
                    : "border-line bg-cream-50",
                product.imageUrl && "md:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]",
              )}
            >
              {product.imageUrl ? (
                <div className="flex min-h-[200px] items-center justify-center overflow-hidden rounded-2xl border border-forest-900/10 bg-forest-950 p-3">
                  <img
                    src={product.imageUrl}
                    alt={product.name ? `Photo of ${product.name}` : "Product photo"}
                    className="max-h-[250px] w-auto max-w-full rounded-xl object-contain"
                  />
                </div>
              ) : null}
              <div>
                <EmptyState
                  icon={cvCopy.icon}
                  title={cvCopy.title}
                  message={cvCopy.message}
                  tone={cvCopy.emptyTone}
                  className="px-2 py-3 sm:px-4"
                />
                {assessment.cvMessage ? (
                  <p className="mx-auto mt-2 max-w-lg rounded-xl border border-line bg-white/80 px-3.5 py-2.5 text-center text-xs leading-relaxed text-ink-muted">
                    <span className="font-semibold text-ink-soft">Backend message:</span> {assessment.cvMessage}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </SectionFrame>

      {/* Recommended repairs */}
      <section aria-labelledby="repairs-heading">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <Wrench size={13} aria-hidden="true" />
              Repair plan
            </span>
            <h2 id="repairs-heading" className="mt-2 text-2xl font-extrabold tracking-[-0.03em] sm:text-[28px]">
              Recommended repairs
            </h2>
            <p className="mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-ink-muted">
              Suggested actions from the AI analysis. Cost ranges and confidence values are estimates from the
              backend, not quotes from a repair shop.
            </p>
          </div>
          <Badge tone="forest" className="w-fit shrink-0 px-3 py-1.5">
            {assessment.repairs.length} repair{assessment.repairs.length === 1 ? "" : "s"} returned
          </Badge>
        </div>

        {assessment.repairs.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
            {assessment.repairs.map((repair, index) => (
              <RepairRecommendationCard key={`${repair.issue}-${index}`} repair={repair} index={index} />
            ))}
          </div>
        ) : (
          <div className="card">
            <EmptyState
              icon={ClipboardX}
              title="No repair recommendations were returned"
              message={
                assessment.isPartial
                  ? "This assessment is partial, so the AI repair plan may be missing. Try the assessment again once the backend is fully available."
                  : "The backend did not include recommended repairs in this assessment response. The summary above may still help you decide what to do next."
              }
              className="py-12"
            />
          </div>
        )}
      </section>

      {/* Parts + limitations */}
      <div className="grid gap-6 lg:grid-cols-12">
        <SectionFrame className="lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="eyebrow">
                <PackageSearch size={13} aria-hidden="true" />
                Replacement parts
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">Parts to search</h2>
              <p className="mt-2 max-w-xl text-pretty text-sm leading-relaxed text-ink-muted">
                Components suggested by the analysis. Choose a part to open the Parts Marketplace with that search
                already filled in.
              </p>
            </div>
            {assessment.partsToSearch.length > 0 ? (
              <Badge tone="neutral" className="shrink-0">
                {assessment.partsToSearch.length} suggested
              </Badge>
            ) : null}
          </div>

          {assessment.partsToSearch.length > 0 ? (
            <div className="mt-6 space-y-3">
              {assessment.partsToSearch.map((part, index) => (
                <PartSuggestionCard
                  key={part.query}
                  part={part}
                  index={index}
                  onSearch={(query) => navigate(`/parts?q=${encodeURIComponent(query)}`)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={PackageX}
              title="No specific parts were suggested"
              message={
                assessment.isPartial
                  ? "This assessment is partial, so part suggestions may be missing. You can still search the marketplace yourself."
                  : "The backend did not return any parts to search for this assessment. You can still browse the Parts Marketplace."
              }
              className="mt-4 rounded-2xl border border-dashed border-line bg-cream-50 py-8"
            >
              <Link to="/parts" className={buttonStyles("secondary", "sm")}>
                Browse Parts Marketplace
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </EmptyState>
          )}
        </SectionFrame>

        <SectionFrame className="flex flex-col lg:col-span-5">
          <span className="eyebrow">
            <Info size={13} aria-hidden="true" />
            Good to know
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">Limitations</h2>
          <p className="mt-2 text-pretty text-sm leading-relaxed text-ink-muted">
            Limits and caveats returned with this assessment.
          </p>

          {assessment.limitations.length > 0 ? (
            <ul className="mt-5 space-y-3">
              {assessment.limitations.map((limitation, index) => (
                <li key={`${limitation}-${index}`} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-forest-400" aria-hidden="true" />
                  <span className="text-pretty">{limitation}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-2xl border border-line bg-cream-50 p-4 text-sm leading-relaxed text-ink-muted">
              No limitations were provided with this assessment.
            </p>
          )}

          <div className="mt-auto pt-6">
            <div className="rounded-2xl bg-forest-950 p-5 text-white">
              <div className="flex items-center gap-2 text-lime-300">
                <ShieldCheck size={17} strokeWidth={2} aria-hidden="true" />
                <span className="text-[11px] font-bold uppercase tracking-[0.16em]">Disclaimer</span>
              </div>
              {assessment.disclaimer ? (
                <p className="mt-3 text-pretty text-[13px] leading-relaxed text-forest-100/80">
                  {assessment.disclaimer}
                </p>
              ) : null}
              <p
                className={cn(
                  "text-pretty text-[13px] leading-relaxed text-forest-100/80",
                  assessment.disclaimer && "mt-2.5 border-t border-white/10 pt-2.5 text-forest-100/65",
                )}
              >
                AI-generated repairability estimates are informational and are not an official certification.
              </p>
            </div>
          </div>
        </SectionFrame>
      </div>

      {/* CTA */}
      <section className="relative overflow-hidden rounded-[32px] bg-forest-950 p-6 text-white shadow-[0_28px_64px_-34px_rgba(10,33,24,0.7)] sm:p-9">
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-forest-600/40 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-lime-300/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <span className="eyebrow text-lime-300">Keep going</span>
            <h2 className="mt-2 text-balance text-2xl font-extrabold text-white sm:text-[30px]">
              Ready to move from plan to repair?
            </h2>
            <p className="mt-2.5 text-pretty text-sm leading-relaxed text-forest-100/65">
              Find a replacement part, locate a repair professional nearby, or start fresh with another product.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:justify-end">
            <Link to={partsLink} className={buttonStyles("lime", "md")}>
              <PackageSearch size={16} aria-hidden="true" />
              Find Replacement Parts
            </Link>
            <Link to="/shops" className={buttonStyles("onDark", "md")}>
              <MapPin size={16} aria-hidden="true" />
              Find Nearby Repair Shops
            </Link>
            <Link to="/assess" className={buttonStyles("onDark", "md")}>
              <ScanSearch size={16} aria-hidden="true" />
              Assess Another Product
            </Link>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1 text-xs text-ink-faint">
        <span>
          Assessment reference: <span className="font-mono">{assessment.id}</span>
        </span>
        <Link to="/history" className="inline-flex items-center gap-1 font-semibold text-forest-700 hover:text-forest-900">
          View assessment history
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
