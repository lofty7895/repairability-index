import { Leaf, Wrench } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../../utils/cn";

interface LogoProps {
  onDark?: boolean;
  compact?: boolean;
  className?: string;
  to?: string;
}

export function Logo({ onDark = false, compact = false, className, to = "/" }: LogoProps) {
  return (
    <Link
      to={to}
      aria-label="RepairWise home"
      className={cn(
        "group inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 focus-visible:ring-offset-2",
        onDark ? "focus-visible:ring-offset-forest-950" : "focus-visible:ring-offset-white",
        className,
      )}
    >
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-[13px] bg-lime-300 text-forest-950 shadow-[0_8px_18px_-8px_rgba(208,236,122,0.75)] transition-transform duration-300 group-hover:-rotate-6">
        <Wrench size={19} strokeWidth={2.3} aria-hidden="true" />
        <span
          className={cn(
            "absolute -right-1.5 -top-1.5 grid h-[19px] w-[19px] place-items-center rounded-full bg-forest-900 text-lime-300 ring-2",
            onDark ? "ring-forest-950" : "ring-white",
          )}
        >
          <Leaf size={10} strokeWidth={2.4} aria-hidden="true" />
        </span>
      </span>
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            "font-display text-[1.2rem] font-extrabold leading-none tracking-[-0.04em]",
            onDark ? "text-white" : "text-forest-950",
          )}
        >
          Repair<span className={onDark ? "text-lime-300" : "text-forest-500"}>Wise</span>
        </span>
        {!compact ? (
          <span
            className={cn(
              "mt-1 text-[10px] font-semibold uppercase tracking-[0.2em]",
              onDark ? "text-forest-200/55" : "text-ink-faint",
            )}
          >
            Fix it forward
          </span>
        ) : null}
      </span>
    </Link>
  );
}
