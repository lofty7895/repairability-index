import { useEffect, useRef, useState } from "react";
import { RotateCcw, Server, X } from "lucide-react";
import type { FormEvent } from "react";
import {
  API_BASE_URL,
  DEFAULT_API_BASE_URL,
  clearApiBaseUrl,
  normalizeApiBaseUrl,
  saveApiBaseUrl,
} from "../../services/config";
import { buttonStyles } from "../ui/buttonStyles";

interface ServerSettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ServerSettingsDialog({ open, onClose }: ServerSettingsDialogProps) {
  const [value, setValue] = useState(API_BASE_URL);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setValue(API_BASE_URL);
    setError(null);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const applyServer = (nextValue: string) => {
    const normalized = normalizeApiBaseUrl(nextValue);
    if (!normalized) {
      setError("Enter a valid address, for example http://192.168.1.103:8000");
      return;
    }
    saveApiBaseUrl(normalized);
    window.location.reload();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyServer(value);
  };

  const handleReset = () => {
    clearApiBaseUrl();
    window.location.reload();
  };

  const overrideInUse = API_BASE_URL !== DEFAULT_API_BASE_URL;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-forest-950/55 p-4 backdrop-blur-sm animate-fade-in sm:items-center"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="server-settings-title"
        className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-lift animate-fade-up"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-50 text-forest-700 ring-1 ring-forest-100">
              <Server size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 id="server-settings-title" className="text-lg font-bold tracking-[-0.02em] text-ink">
                Backend server
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                The phone must reach the computer that runs the RepairWise backend.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close server settings"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink-faint transition hover:bg-forest-50 hover:text-forest-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6">
          <label htmlFor="server-url" className="text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">
            Server address
          </label>
          <input
            ref={inputRef}
            id="server-url"
            name="server-url"
            type="text"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (error) setError(null);
            }}
            placeholder="http://192.168.1.103:8000"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "server-url-error" : "server-url-help"}
            className="mt-2 h-12 w-full rounded-xl border border-line bg-cream-50/60 px-4 text-[15px] font-medium text-ink outline-none transition placeholder:text-ink-faint/70 focus:border-forest-400 focus:bg-white focus:ring-4 focus:ring-forest-500/10"
          />
          {error ? (
            <p id="server-url-error" role="alert" className="mt-2 text-xs font-medium leading-relaxed text-rose-700">
              {error}
            </p>
          ) : (
            <p id="server-url-help" className="mt-2 text-xs leading-relaxed text-ink-faint">
              On Wi-Fi, enter the computer&apos;s network address. With USB debugging and{" "}
              <code className="rounded bg-cream-200 px-1 py-0.5 text-[11px] text-ink-soft">adb reverse tcp:8000 tcp:8000</code>
              , use <code className="rounded bg-cream-200 px-1 py-0.5 text-[11px] text-ink-soft">http://127.0.0.1:8000</code>.
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            {overrideInUse ? (
              <button type="button" onClick={handleReset} className={buttonStyles("ghost", "sm", "px-2.5 text-ink-soft")}>
                <RotateCcw size={14} aria-hidden="true" />
                Reset to default
              </button>
            ) : (
              <span className="hidden text-xs text-ink-faint sm:block">Default: {DEFAULT_API_BASE_URL}</span>
            )}
            <button type="submit" className={buttonStyles("primary", "md", "w-full sm:w-auto")}>
              Save and reconnect
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
