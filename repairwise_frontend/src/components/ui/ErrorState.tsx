import { AlertTriangle, RotateCw, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../utils/cn";
import { buttonStyles } from "./buttonStyles";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  children?: ReactNode;
  className?: string;
  compact?: boolean;
  network?: boolean;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  children,
  className,
  compact = false,
  network = false,
}: ErrorStateProps) {
  const Icon = network ? WifiOff : AlertTriangle;

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-5 rounded-3xl border border-rose-200/80 bg-rose-50/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7",
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-rose-600 shadow-sm ring-1 ring-rose-600/10">
          <Icon size={20} strokeWidth={2} aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-base font-bold text-ink">{title}</h3>
          <p className="mt-1 max-w-2xl text-pretty text-sm leading-relaxed text-ink-soft">{message}</p>
          {!compact && children ? <div className="mt-4 flex flex-wrap items-center gap-3">{children}</div> : null}
        </div>
      </div>
      {compact && children ? <div className="flex flex-wrap items-center gap-3">{children}</div> : null}
      {onRetry ? (
        <button type="button" onClick={onRetry} className={buttonStyles("secondary", "sm", "shrink-0 bg-white")}>
          <RotateCw size={14} aria-hidden="true" />
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}
