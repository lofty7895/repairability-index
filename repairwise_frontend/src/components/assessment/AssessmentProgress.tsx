import { useEffect, useState } from "react";
import { Clock3, LoaderCircle, ScanLine, Sparkles } from "lucide-react";
import { cn } from "../../utils/cn";

export const ANALYSIS_MESSAGES = [
  "Examining your product...",
  "Analyzing visible damage...",
  "Calculating repairability...",
  "Preparing repair recommendations...",
] as const;

interface AssessmentProgressProps {
  previewUrl: string | null;
  productName: string;
}

export function AssessmentProgress({ previewUrl, productName }: AssessmentProgressProps) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMessageIndex((index) => (index + 1) % ANALYSIS_MESSAGES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="card overflow-hidden" role="status" aria-live="polite">
      <div className="grid lg:grid-cols-[0.86fr_1.14fr]">
        <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-forest-950 p-6 sm:p-8 lg:min-h-[460px]">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-forest-600/45 blur-3xl"
            aria-hidden="true"
          />
          <div className="rw-hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />

          <div className="relative z-10 w-full max-w-[310px]">
            <div className="relative overflow-hidden rounded-[26px] border border-white/15 bg-[#08150f] p-2 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.8)]">
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[18px] bg-forest-900/80">
                {previewUrl ? (
                  <img src={previewUrl} alt="" className="h-full w-full object-contain" />
                ) : (
                  <ScanLine size={34} className="text-forest-200/50" aria-hidden="true" />
                )}
                <div className="rw-scan-line absolute inset-x-0 top-1/2 h-px bg-lime-300 shadow-[0_0_20px_6px_rgba(208,236,122,0.5)]">
                  <div className="absolute inset-x-0 -top-10 h-10 bg-gradient-to-t from-lime-300/25 to-transparent" />
                </div>
                <div className="pointer-events-none absolute inset-3" aria-hidden="true">
                  <span className="absolute left-0 top-0 h-5 w-5 rounded-tl-lg border-l-2 border-t-2 border-lime-300/70" />
                  <span className="absolute right-0 top-0 h-5 w-5 rounded-tr-lg border-r-2 border-t-2 border-lime-300/70" />
                  <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-lime-300/70" />
                  <span className="absolute bottom-0 right-0 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-lime-300/70" />
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-3 backdrop-blur-sm">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest-100/45">Analyzing</p>
                <p className="mt-0.5 truncate text-sm font-semibold text-white">{productName.trim() || "Your product"}</p>
              </div>
              <LoaderCircle size={18} className="shrink-0 animate-spin text-lime-300" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-lime-100 px-3 py-1.5 text-xs font-bold text-forest-800 ring-1 ring-inset ring-forest-900/10">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
            </span>
            Analysis in progress
          </span>

          <h1 className="mt-5 text-balance text-3xl font-extrabold leading-[1.08] sm:text-4xl">
            We&apos;re looking closely.
          </h1>
          <p className="mt-4 max-w-lg text-pretty text-[15px] leading-relaxed text-ink-muted">
            RepairWise is running your assessment on the backend. Keep this page open while the analysis finishes.
          </p>

          <div className="mt-8 rounded-2xl border border-line bg-cream-50 p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest-900 text-lime-300">
                <Sparkles size={18} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <p key={messageIndex} className="animate-fade-up text-[15px] font-bold text-forest-950">
                {ANALYSIS_MESSAGES[messageIndex]}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-1.5" aria-hidden="true">
              {ANALYSIS_MESSAGES.map((message, index) => (
                <span
                  key={message}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-500",
                    index === messageIndex ? "bg-forest-600" : index < messageIndex ? "bg-forest-300" : "bg-cream-300",
                  )}
                />
              ))}
            </div>

            <ul className="mt-4 grid gap-1.5 text-[13px] sm:grid-cols-2">
              {ANALYSIS_MESSAGES.map((message, index) => (
                <li
                  key={message}
                  className={cn(
                    "flex items-center gap-2 transition-colors duration-300",
                    index === messageIndex ? "font-semibold text-forest-800" : "text-ink-faint",
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 shrink-0 rounded-full",
                      index === messageIndex ? "bg-emerald-500" : "bg-cream-300",
                    )}
                    aria-hidden="true"
                  />
                  {message.replace("...", "")}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 flex items-start gap-2.5 text-xs leading-relaxed text-ink-faint">
            <Clock3 size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            A full analysis can take a little while. The result will open as soon as the backend finishes. If
            something goes wrong, we will show the error and keep your details so you can try again.
          </div>
        </div>
      </div>
    </section>
  );
}
