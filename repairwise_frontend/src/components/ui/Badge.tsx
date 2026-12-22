import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

export type BadgeTone = "green" | "forest" | "amber" | "rose" | "neutral" | "lime" | "blue" | "dark";

const TONES: Record<BadgeTone, string> = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  forest: "bg-forest-50 text-forest-700 ring-forest-600/15",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/15",
  rose: "bg-rose-50 text-rose-700 ring-rose-600/15",
  neutral: "bg-cream-100 text-ink-muted ring-ink/10",
  lime: "bg-lime-100 text-forest-900 ring-forest-900/10",
  blue: "bg-sky-50 text-sky-700 ring-sky-600/15",
  dark: "bg-forest-950 text-lime-200 ring-white/10",
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: LucideIcon;
  iconClassName?: string;
  className?: string;
}

export function Badge({ children, tone = "neutral", icon: Icon, iconClassName, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        TONES[tone],
        className,
      )}
    >
      {Icon ? <Icon size={13} strokeWidth={2.2} className={iconClassName} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
