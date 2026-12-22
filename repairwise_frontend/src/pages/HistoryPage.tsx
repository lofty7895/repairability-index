import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock3,
  HardDrive,
  History as HistoryIcon,
  ImageOff,
  PackageSearch,
  Plus,
  ScanSearch,
  Trash2,
} from "lucide-react";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { StatusBadge } from "../components/ui/StatusBadge";
import { buttonStyles } from "../components/ui/buttonStyles";
import { useHistory } from "../hooks/useHistory";
import { usePageTitle } from "../hooks/usePageTitle";
import { clearHistory, removeHistoryEntry } from "../services/history";
import type { HistoryEntry } from "../types/api";
import { cn } from "../utils/cn";
import { formatDate, formatDateTime, formatScore, getScoreBand, pluralize } from "../utils/format";

function HistoryThumbnail({ entry }: { entry: HistoryEntry }) {
  const [failed, setFailed] = useState(false);

  if (!entry.imageThumbnail || failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-forest-100/45">
        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.06]">
          <ImageOff size={21} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span className="text-[11px] font-medium">No photo saved</span>
      </div>
    );
  }

  return (
    <img
      src={entry.imageThumbnail}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]"
    />
  );
}

function ScoreBlock({ entry }: { entry: HistoryEntry }) {
  const hasScore = entry.score !== null && Number.isFinite(entry.score);
  const band = getScoreBand(entry.score);
  const label = hasScore ? entry.scoreLabel ?? band.label : "Not scored";

  return (
    <div
      className={cn(
        "flex min-w-[116px] max-w-[180px] flex-col items-center rounded-2xl px-3.5 py-2.5 text-center ring-1 ring-inset",
        hasScore ? band.badgeClass : "bg-cream-100 text-ink-muted ring-ink/5",
      )}
    >
      {hasScore ? (
        <p className="font-display text-[26px] font-extrabold leading-none tracking-[-0.04em]">
          {formatScore(entry.score)}
          <span className="ml-0.5 text-xs font-semibold opacity-60">/100</span>
        </p>
      ) : (
        <p className="py-1.5 text-sm font-bold">No score</p>
      )}
      <p className="mt-1.5 max-w-[150px] text-pretty text-[10px] font-bold uppercase leading-tight tracking-[0.1em]">
        {label}
      </p>
    </div>
  );
}

export function HistoryPage() {
  usePageTitle("Assessment history");
  const entries = useHistory();
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClear = () => {
    clearHistory();
    setConfirmClear(false);
  };

  return (
    <div className="mx-auto max-w-[1120px]">
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <span className="eyebrow">
            <span className="h-px w-5 bg-forest-500/50" aria-hidden="true" />
            Your assessments
          </span>
          <h1 className="mt-3 text-balance text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl">
            Assessment history
          </h1>
          <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink-muted sm:text-base">
            Revisit products you have assessed on this device. Select an item to load its latest results from the
            backend.
          </p>
        </div>
        {entries.length > 0 ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className={buttonStyles("secondary", "md", "w-fit shrink-0 bg-white text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700")}
          >
            <Trash2 size={15} aria-hidden="true" />
            Clear history
          </button>
        ) : (
          <Link to="/assess" className={buttonStyles("primary", "md", "w-fit shrink-0")}>
            <Plus size={16} aria-hidden="true" />
            New Assessment
          </Link>
        )}
      </header>

      <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-line bg-white/70 px-4 py-3.5 text-xs leading-relaxed text-ink-muted">
        <HardDrive size={15} className="mt-0.5 shrink-0 text-forest-600" aria-hidden="true" />
        <p>
          History is stored only in this browser using local storage. Removing an item clears it from this device
          only. Full assessment details are always reloaded from the backend when you open an item.
        </p>
      </div>

      {confirmClear ? (
        <div
          role="alertdialog"
          aria-label="Confirm clearing history"
          className="mb-6 flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-rose-600 shadow-sm ring-1 ring-inset ring-rose-600/10">
              <Trash2 size={16} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                Remove {pluralize(entries.length, "assessment")} from this browser?
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                This clears your local history list. It does not delete anything from the backend, and it cannot be
                undone in this browser.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 sm:pl-4">
            <button type="button" onClick={handleClear} className={buttonStyles("danger", "sm")}>
              Remove all
            </button>
            <button type="button" onClick={() => setConfirmClear(false)} className={buttonStyles("secondary", "sm", "bg-white")}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {entries.length === 0 ? (
        <div className="card relative overflow-hidden">
          <div className="rw-dot-pattern pointer-events-none absolute inset-x-0 top-0 h-36 opacity-40" aria-hidden="true" />
          <EmptyState
            icon={HistoryIcon}
            title="No assessments yet"
            message="Assess a product to see how repairable it is. Your results will be saved here on this device so you can come back to them."
            className="relative py-14 sm:py-16"
          >
            <Link to="/assess" className={buttonStyles("primary", "lg")}>
              <ScanSearch size={17} aria-hidden="true" />
              Assess Your Product
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/parts" className={buttonStyles("secondary", "lg")}>
              <PackageSearch size={17} aria-hidden="true" />
              Explore Parts
            </Link>
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between px-1">
            <p className="text-sm font-medium text-ink-muted">
              {pluralize(entries.length, "saved assessment")} on this device
            </p>
            <span className="text-xs text-ink-faint">Newest first</span>
          </div>

          <div className="grid gap-4 lg:gap-5">
            {entries.map((entry) => {
              const evaluated = formatDate(entry.assessedAt);
              const evaluatedFull = formatDateTime(entry.assessedAt);
              const subtitle = [entry.brand, entry.model].filter(Boolean).join(" · ");

              return (
                <article
                  key={entry.assessmentId}
                  className="card group relative overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-forest-200 hover:shadow-lift"
                >
                  <Link
                    to={`/assessments/${encodeURIComponent(entry.assessmentId)}`}
                    className="flex min-w-0 flex-col rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest-500 sm:flex-row"
                  >
                    <div className="relative flex h-44 w-full shrink-0 items-center justify-center overflow-hidden bg-forest-950 sm:h-auto sm:min-h-[190px] sm:w-44 lg:w-52">
                      <div className="rw-hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
                      <div className="relative h-full w-full">
                        <HistoryThumbnail entry={entry} />
                      </div>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col p-5 pr-14 sm:p-6 sm:pr-16">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={entry.status} />
                        {entry.category ? <Badge tone="neutral">{entry.category}</Badge> : null}
                      </div>

                      <h2 className="mt-3 break-words text-pretty text-xl font-extrabold leading-snug tracking-[-0.025em] text-ink transition-colors group-hover:text-forest-800">
                        {entry.productName}
                      </h2>
                      <p className="mt-1 text-sm text-ink-muted">
                        {subtitle || "Brand and model not provided"}
                      </p>
                      {entry.symptoms ? (
                        <p className="mt-2.5 line-clamp-2 max-w-2xl text-pretty text-[13px] leading-relaxed text-ink-muted">
                          {entry.symptoms}
                        </p>
                      ) : null}

                      <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-5">
                        <ScoreBlock entry={entry} />
                        <div className="flex flex-col items-start gap-1 sm:items-end">
                          <p className="flex items-center gap-1.5 text-xs font-medium text-ink-faint">
                            <Clock3 size={13} aria-hidden="true" />
                            <span title={evaluatedFull ?? undefined}>{evaluated ? `Assessed ${evaluated}` : "Assessment date not available"}</span>
                          </p>
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 transition-colors group-hover:text-forest-900">
                            View results
                            <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => removeHistoryEntry(entry.assessmentId)}
                    aria-label={`Remove ${entry.productName} from history`}
                    title="Remove from history"
                    className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-xl border border-line bg-white/95 text-ink-faint shadow-sm backdrop-blur transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
