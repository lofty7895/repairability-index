import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message?: string;
  children?: ReactNode;
  className?: string;
  tone?: "default" | "amber" | "rose";
}

const TONES = {
  default: "bg-forest-50 text-forest-700 ring-forest-600/10",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/10",
  rose: "bg-rose-50 text-rose-700 ring-rose-600/10",
};

export function EmptyState({ icon: Icon, title, message, children, className, tone = "default" }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-10 text-center", className)}>
      <span className={cn("mb-4 grid h-14 w-14 place-items-center rounded-2xl ring-1 ring-inset", TONES[tone])}>
        <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      {message ? <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">{message}</p> : null}
      {children ? <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{children}</div> : null}
    </div>
  );
}
