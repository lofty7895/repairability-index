import { CircleDollarSign, Gauge, Target, Wrench } from "lucide-react";
import type { RepairRecommendation } from "../../types/api";
import { humanizeLabel } from "../../utils/format";
import type { BadgeTone } from "../ui/Badge";
import { Badge } from "../ui/Badge";

function difficultyTone(difficulty: string | null): BadgeTone {
  if (!difficulty) return "neutral";
  const value = difficulty.toLowerCase();
  if (/easy|beginner|simple|low|basic|diy/.test(value)) return "green";
  if (/moderate|medium|intermediate|manageable/.test(value)) return "forest";
  if (/hard|difficult|advanced|complex|expert|professional|high/.test(value)) return "amber";
  return "neutral";
}

interface RepairRecommendationCardProps {
  repair: RepairRecommendation;
  index: number;
}

export function RepairRecommendationCard({ repair, index }: RepairRecommendationCardProps) {
  const numericConfidence =
    typeof repair.confidence === "number" && Number.isFinite(repair.confidence) ? repair.confidence : null;
  const textConfidence = typeof repair.confidence === "string" && repair.confidence.trim() ? repair.confidence.trim() : null;
  const confidenceLabel = numericConfidence !== null ? `${Math.round(numericConfidence)}%` : textConfidence;

  return (
    <article className="group flex h-full flex-col rounded-3xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(16,35,26,0.03)] transition-all duration-300 hover:-translate-y-0.5 hover:border-forest-200 hover:shadow-soft sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-faint">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-forest-50 text-[10px] font-extrabold tracking-normal text-forest-800">
            {String(index + 1).padStart(2, "0")}
          </span>
          Repair option
        </span>
        <Badge tone={difficultyTone(repair.difficulty)} icon={Gauge}>
          {repair.difficulty ? (
            <>
              <span className="text-ink-faint">Difficulty:</span> {humanizeLabel(repair.difficulty)}
            </>
          ) : (
            "Difficulty not provided"
          )}
        </Badge>
      </div>

      <h3 className="mt-4 text-pretty text-[19px] font-bold leading-snug tracking-[-0.02em] text-ink">
        {humanizeLabel(repair.issue)}
      </h3>

      {repair.recommendedAction ? (
        <div className="mt-3.5 rounded-2xl border border-line/80 bg-cream-50 p-4">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint">
            <Wrench size={12} aria-hidden="true" />
            Recommended action
          </p>
          <p className="mt-2 text-pretty text-sm leading-relaxed text-ink-soft">{repair.recommendedAction}</p>
        </div>
      ) : (
        <p className="mt-3.5 rounded-2xl border border-dashed border-line bg-cream-50/60 p-4 text-sm italic text-ink-faint">
          No recommended action was returned for this issue.
        </p>
      )}

      <div className="mt-auto pt-5">
        <dl className="grid grid-cols-2 gap-4 border-t border-line pt-5">
          <div>
          <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-faint">
            <CircleDollarSign size={12} aria-hidden="true" />
            Estimated cost
          </dt>
            <dd className="mt-1.5 text-sm font-bold leading-snug text-ink">
              {repair.estimatedCost ?? <span className="font-medium text-ink-faint">Not provided</span>}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-faint">
              <Target size={12} aria-hidden="true" />
              Confidence
            </dt>
            <dd className="mt-1.5 text-sm font-bold leading-snug text-ink">
              {confidenceLabel ? (
                <span className={textConfidence ? "capitalize" : undefined}>{confidenceLabel}</span>
              ) : (
                <span className="font-medium text-ink-faint">Not provided</span>
              )}
            </dd>
            {numericConfidence !== null ? (
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-forest-500 transition-[width] duration-700"
                  style={{ width: `${Math.max(2, Math.min(100, numericConfidence))}%` }}
                />
              </div>
            ) : null}
          </div>
        </dl>
      </div>
    </article>
  );
}
