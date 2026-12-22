import { LoaderCircle, Sparkles } from "lucide-react";
import { cn } from "../../utils/cn";

interface LoadingStateProps {
  title?: string;
  message?: string;
  className?: string;
  compact?: boolean;
}

export function LoadingState({
  title = "Loading",
  message = "Getting things ready for you.",
  className,
  compact = false,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "card flex flex-col items-center justify-center px-6 text-center",
        compact ? "py-10" : "py-16 sm:py-20",
        className,
      )}
    >
      <div className="relative mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-forest-50 text-forest-700 ring-1 ring-forest-600/10">
        <Sparkles size={24} strokeWidth={1.8} aria-hidden="true" />
        <span className="absolute -bottom-1.5 -right-1.5 grid h-7 w-7 place-items-center rounded-full bg-white text-forest-700 shadow-sm ring-1 ring-line">
          <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
        </span>
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">{message}</p>
    </div>
  );
}
