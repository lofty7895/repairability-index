import { useEffect, useState } from "react";
import { Info, Sparkles } from "lucide-react";
import type { BadgeTone } from "../ui/Badge";
import { Badge } from "../ui/Badge";
import { formatScore, getScoreBand, type ScoreTone } from "../../utils/format";

const SIZE = 240;
const CENTER = SIZE / 2;
const RADIUS = 96;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const ARC_RATIO = 0.75;
const ARC_LENGTH = CIRCUMFERENCE * ARC_RATIO;

const TONE_TO_BADGE: Record<ScoreTone, BadgeTone> = {
  excellent: "green",
  good: "forest",
  caution: "amber",
  poor: "rose",
  neutral: "neutral",
};

interface RepairabilityGaugeProps {
  score: number | null;
  label: string | null;
}

export function RepairabilityGauge({ score, label }: RepairabilityGaugeProps) {
  const band = getScoreBand(score);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    if (score === null || !Number.isFinite(score)) {
      setAnimatedScore(0);
      return;
    }

    const reduceMotion =
      typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      setAnimatedScore(score);
      return;
    }

    let frame = 0;
    const duration = 1150;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(score * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  const hasScore = score !== null && Number.isFinite(score);
  const clamped = hasScore ? Math.max(0, Math.min(100, animatedScore)) : 0;
  const dashOffset = ARC_LENGTH * (1 - clamped / 100);
  const displayLabel = label ?? (hasScore ? band.label : "Score unavailable");
  const badgeTone = hasScore ? TONE_TO_BADGE[band.tone] : "neutral";

  return (
    <div className="flex h-full flex-col items-center justify-center">
      <div
        role="img"
        aria-label={
          hasScore
            ? `Repairability Index: ${formatScore(score)} out of 100. ${displayLabel}.`
            : "Repairability Index is not available for this assessment."
        }
        className="relative h-[224px] w-[224px] shrink-0 sm:h-[246px] sm:w-[246px]"
      >
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="rw-gauge-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={band.color} stopOpacity="0.62" />
              <stop offset="100%" stopColor={band.color} stopOpacity="1" />
            </linearGradient>
          </defs>

          <circle cx={CENTER} cy={CENTER} r={112} fill="none" stroke="#F1F3EF" strokeWidth="1.5" />

          {/* Decorative tick marks */}
          {Array.from({ length: 36 }).map((_, index) => {
            const angle = (index * 10 - 90) * (Math.PI / 180);
            const outer = 109;
            const inner = index % 3 === 0 ? 104 : 106.5;
            const x1 = CENTER + Math.cos(angle) * inner;
            const y1 = CENTER + Math.sin(angle) * inner;
            const x2 = CENTER + Math.cos(angle) * outer;
            const y2 = CENTER + Math.sin(angle) * outer;
            return (
              <line
                key={index}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#DDE3DD"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity={index > 4 && index < 33 ? 1 : 0.35}
              />
            );
          })}

          <g transform={`rotate(135 ${CENTER} ${CENTER})`}>
            <circle
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              fill="none"
              stroke="#EDF0EB"
              strokeWidth="15"
              strokeLinecap="round"
              strokeDasharray={`${ARC_LENGTH} ${CIRCUMFERENCE}`}
            />
            {hasScore ? (
              <circle
                cx={CENTER}
                cy={CENTER}
                r={RADIUS}
                fill="none"
                stroke="url(#rw-gauge-gradient)"
                strokeWidth="15"
                strokeLinecap="round"
                strokeDasharray={`${ARC_LENGTH} ${CIRCUMFERENCE}`}
                strokeDashoffset={dashOffset}
              />
            ) : null}
          </g>
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center" aria-hidden="true">
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-ink-faint sm:text-[10px]">
            Repairability Index
          </p>
          <div className="mt-1.5 flex items-baseline justify-center gap-1.5">
            <span className="font-display text-[3.5rem] font-extrabold leading-none tracking-[-0.055em] text-ink sm:text-[4rem]">
              {hasScore ? formatScore(animatedScore) : "—"}
            </span>
            {hasScore ? <span className="text-sm font-semibold text-ink-faint">/ 100</span> : null}
          </div>
        </div>
      </div>

      <p className="mt-1 text-xs font-medium text-ink-faint">
        {hasScore ? "Higher means easier to repair" : "No score returned"}
      </p>

      <div className="mt-3 flex flex-col items-center text-center">
        <Badge
          tone={badgeTone}
          icon={hasScore ? Sparkles : Info}
          className="px-3.5 py-1.5 text-[13px]"
        >
          {displayLabel}
        </Badge>
        <p className="mt-3 max-w-[270px] text-xs leading-relaxed text-ink-faint">
          {hasScore
            ? "This score estimates how easy the product is to repair. A higher score means fewer barriers to fixing it."
            : "The backend did not return a repairability score. Other available results are shown below."}
        </p>
      </div>
    </div>
  );
}
