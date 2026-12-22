import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ChevronDown,
  ExternalLink,
  LoaderCircle,
  LocateFixed,
  MapPin,
  MapPinned,
  PhoneCall,
  RotateCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { MapPanel } from "../components/shops/MapPanel";
import { RepairShopCard } from "../components/shops/RepairShopCard";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { buttonStyles } from "../components/ui/buttonStyles";
import { useGeolocation } from "../hooks/useGeolocation";
import { usePageTitle } from "../hooks/usePageTitle";
import { getRepairShops, toApiError, type ApiError } from "../services/api";
import { geocodePlace } from "../services/geocoding";
import type { GeoPoint, RepairShopsResult } from "../types/api";
import { cn } from "../utils/cn";
import { pluralize, titleCase } from "../utils/format";

type ShopsStatus = "idle" | "locating" | "searching" | "success" | "error";
type LocatingMode = "gps" | "manual" | null;

const RADIUS_OPTIONS = [
  { label: "2 km", value: 2000 },
  { label: "5 km", value: 5000 },
  { label: "10 km", value: 10000 },
  { label: "25 km", value: 25000 },
];

const MAX_RESULTS = 10;

const LOCATION_TIPS = [
  {
    title: "Share when ready",
    description: "Your browser asks for permission only after you press “Use my location”. Nothing is requested on page load.",
    icon: LocateFixed,
  },
  {
    title: "Pick your range",
    description: "Start with 5 km. If you need more options, choose a wider radius or try another area.",
    icon: SlidersHorizontal,
  },
  {
    title: "Call before you go",
    description: "Confirm that the shop can fix your product and ask for a quote before you visit.",
    icon: PhoneCall,
  },
];

const PROVIDER_LABELS: Record<string, string> = {
  google_places: "Google Places",
  google: "Google Places",
  places: "Google Places",
  maps: "Google Maps",
};

function providerLabel(provider: string | null): string | null {
  if (!provider) return null;
  return PROVIDER_LABELS[provider.toLowerCase()] ?? titleCase(provider);
}

function radiusLabelFor(value: number): string {
  return RADIUS_OPTIONS.find((option) => option.value === value)?.label ?? `${Math.round(value / 1000)} km`;
}

function ShopsLoading({ mode, radiusLabel }: { mode: "locating" | "searching"; radiusLabel: string }) {
  const title = mode === "locating" ? "Finding your area…" : "Looking for repair shops…";
  const message =
    mode === "locating"
      ? "Resolving the location you entered. Your browser may ask for permission if you chose your current location."
      : `Asking the backend for repair shops within ${radiusLabel} of the selected location.`;

  return (
    <div role="status" aria-live="polite" className="mt-7">
      <div className="flex items-start gap-3 rounded-2xl border border-line bg-white px-4 py-3.5 shadow-sm">
        <LoaderCircle size={18} className="mt-0.5 shrink-0 animate-spin text-forest-600" aria-hidden="true" />
        <div>
          <p className="text-sm font-bold text-ink">{title}</p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-ink-muted">{message}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="card overflow-hidden lg:col-span-5">
          <div className="skeleton h-[280px] w-full rounded-none sm:h-[340px] lg:h-[430px]" />
          <div className="space-y-2 border-t border-line px-4 py-3.5">
            <div className="skeleton h-3.5 w-2/3" />
          </div>
        </div>
        <div className="space-y-4 lg:col-span-7">
          <div className="space-y-2">
            <div className="skeleton h-7 w-56" />
            <div className="skeleton h-4 w-72 max-w-full" />
          </div>
          {[0, 1, 2].map((item) => (
            <div key={item} className="card flex gap-4 p-5 sm:p-6">
              <div className="skeleton h-12 w-12 shrink-0 rounded-2xl" />
              <div className="flex-1 space-y-3">
                <div className="skeleton h-5 w-1/2" />
                <div className="skeleton h-4 w-4/5" />
                <div className="skeleton h-4 w-1/3" />
                <div className="skeleton h-9 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ShopsPage() {
  usePageTitle("Find repair shops");
  const { requestLocation } = useGeolocation();

  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [locationSource, setLocationSource] = useState<"gps" | "manual" | null>(null);
  const [radius, setRadius] = useState(5000);
  const [status, setStatus] = useState<ShopsStatus>("idle");
  const [locatingMode, setLocatingMode] = useState<LocatingMode>(null);
  const [result, setResult] = useState<RepairShopsResult | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [manualError, setManualError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState("");

  const manualInputRef = useRef<HTMLInputElement>(null);
  const shopAbortRef = useRef<AbortController | null>(null);
  const manualAbortRef = useRef<AbortController | null>(null);
  const requestSeq = useRef(0);

  useEffect(() => {
    return () => {
      shopAbortRef.current?.abort();
      manualAbortRef.current?.abort();
    };
  }, []);

  const runShopSearch = async (place: GeoPoint, searchRadius: number) => {
    shopAbortRef.current?.abort();
    const controller = new AbortController();
    shopAbortRef.current = controller;
    const seq = ++requestSeq.current;

    setLocatingMode(null);
    setError(null);
    setStatus("searching");

    try {
      const response = await getRepairShops(
        {
          latitude: place.latitude,
          longitude: place.longitude,
          radius: searchRadius,
          maxResults: MAX_RESULTS,
        },
        controller.signal,
      );
      if (seq !== requestSeq.current) return;
      setResult(response);
      setStatus("success");
    } catch (caught) {
      if (seq !== requestSeq.current) return;
      const apiError = toApiError(caught, "We could not load nearby repair shops.");
      if (apiError.isAborted) return;
      setError(apiError);
      setStatus("error");
    }
  };

  const handleUseMyLocation = async () => {
    if (status === "locating") return;

    manualAbortRef.current?.abort();
    shopAbortRef.current?.abort();
    const locationRequestSeq = ++requestSeq.current;

    setLocationError(null);
    setManualError(null);
    setError(null);
    setLocatingMode("gps");
    setStatus("locating");

    const { point, error: geoError } = await requestLocation();
    if (locationRequestSeq !== requestSeq.current) return;
    if (!point) {
      setLocatingMode(null);
      setLocationError(geoError ?? "Your location could not be retrieved.");
      setStatus(result ? "success" : "idle");
      return;
    }

    const nextLocation: GeoPoint = {
      latitude: point.latitude,
      longitude: point.longitude,
      label: point.label,
    };
    setLocation(nextLocation);
    setLocationSource("gps");
    await runShopSearch(nextLocation, radius);
  };

  const handleManualSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = manualInput.trim();
    if (!query) {
      setManualError("Enter a city, area, postcode or coordinates as “latitude, longitude”.");
      manualInputRef.current?.focus();
      return;
    }

    manualAbortRef.current?.abort();
    shopAbortRef.current?.abort();
    requestSeq.current += 1;

    const controller = new AbortController();
    manualAbortRef.current = controller;

    setManualError(null);
    setLocationError(null);
    setError(null);
    setLocatingMode("manual");
    setStatus("locating");

    try {
      const point = await geocodePlace(query, controller.signal);
      if (!point) {
        setLocatingMode(null);
        setManualError(`We could not find “${query}”. Try a city, area, postcode or coordinates as “latitude, longitude”.`);
        setStatus(result ? "success" : "idle");
        return;
      }
      setLocation(point);
      setLocationSource("manual");
      setManualInput("");
      await runShopSearch(point, radius);
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setLocatingMode(null);
      setManualError(caught instanceof Error ? caught.message : "Location lookup failed. Try again.");
      setStatus(result ? "success" : "idle");
    }
  };

  const handleRadiusChange = (nextRadius: number) => {
    setRadius(nextRadius);
    if (location) {
      setLocationError(null);
      setManualError(null);
      void runShopSearch(location, nextRadius);
    }
  };

  const widenRadius = () => {
    const next = RADIUS_OPTIONS.find((option) => option.value > radius);
    if (!next) return;
    handleRadiusChange(next.value);
  };

  const focusManualLocation = () => {
    manualInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    manualInputRef.current?.focus({ preventScroll: true });
  };

  const isLocating = status === "locating";
  const isSearching = status === "searching";
  const radiusLabel = radiusLabelFor(radius);
  const nextRadiusOption = RADIUS_OPTIONS.find((option) => option.value > radius);
  const activeLocation = location;

  return (
    <div className="mx-auto max-w-[1240px]">
      <header className="mb-8 max-w-3xl animate-fade-up">
        <span className="eyebrow">
          <span className="h-px w-5 bg-forest-500/50" aria-hidden="true" />
          Repair shops
        </span>
        <h1 className="mt-3 text-balance text-4xl font-extrabold leading-[1.04] tracking-[-0.04em] sm:text-5xl">
          Find repair experts near you.
        </h1>
        <p className="mt-4 max-w-2xl text-pretty text-[15px] leading-relaxed text-ink-muted sm:text-base">
          Share a location when you are ready, choose a search radius and see repair shops returned by the backend
          for that area.
        </p>
      </header>

      {/* Location controls */}
      <section className="card relative overflow-hidden p-5 sm:p-7" aria-labelledby="location-controls-heading">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-lime-100/70 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex items-start gap-3.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-900 text-lime-300 shadow-soft">
            <MapPin size={19} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <div>
            <span className="eyebrow">Location</span>
            <h2 id="location-controls-heading" className="mt-1 text-2xl font-extrabold tracking-[-0.03em]">
              Where should we look?
            </h2>
          </div>
        </div>

        <div className="relative mt-6 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)_auto] lg:items-end">
          <div>
            <p className="label">Use your current location</p>
            <button
              type="button"
              onClick={() => void handleUseMyLocation()}
              disabled={isLocating}
              className={buttonStyles("primary", "md", "h-11 w-full px-4")}
            >
              {locatingMode === "gps" ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                  Finding your location…
                </>
              ) : (
                <>
                  <LocateFixed size={16} aria-hidden="true" />
                  Use my location
                </>
              )}
            </button>
          </div>

          <form onSubmit={(event) => void handleManualSubmit(event)} noValidate>
            <label htmlFor="manual-location" className="label">
              Or enter a city, area or postcode
            </label>
            <div className="flex gap-2">
              <input
                ref={manualInputRef}
                id="manual-location"
                type="text"
                value={manualInput}
                onChange={(event) => {
                  setManualInput(event.target.value);
                  if (manualError) setManualError(null);
                }}
                placeholder="e.g. Bengaluru or 12.9716, 77.5946"
                autoComplete="off"
                disabled={isLocating && locatingMode === "gps"}
                aria-invalid={Boolean(manualError)}
                aria-describedby={manualError ? "manual-location-error" : undefined}
                className={cn("input h-11 min-w-0 flex-1 py-0", manualError && "input-error")}
              />
              <button
                type="submit"
                disabled={isLocating}
                className={buttonStyles("secondary", "md", "h-11 shrink-0 bg-white px-4")}
              >
                {locatingMode === "manual" ? (
                  <>
                    <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                    <span className="hidden sm:inline">Finding…</span>
                  </>
                ) : (
                  <>
                    <Search size={15} aria-hidden="true" />
                    Find shops
                  </>
                )}
              </button>
            </div>
          </form>

          <div>
            <label htmlFor="shop-radius" className="label">
              Search radius
            </label>
            <div className="relative">
              <select
                id="shop-radius"
                value={radius}
                onChange={(event) => handleRadiusChange(Number(event.target.value))}
                disabled={isLocating}
                className="input h-11 w-full cursor-pointer appearance-none py-0 pr-9 lg:w-[118px]"
              >
                {RADIUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {activeLocation ? (
          <div className="relative mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-xl border border-forest-100 bg-forest-50/70 px-3.5 py-2.5 text-xs font-medium text-forest-900">
            <MapPin size={14} className="shrink-0 text-forest-600" aria-hidden="true" />
            <span className="font-bold">Searching near:</span>
            <span className="break-words">{activeLocation.label}</span>
            <span className="text-forest-500/60" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums text-forest-700">
              {activeLocation.latitude.toFixed(4)}, {activeLocation.longitude.toFixed(4)}
            </span>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-forest-700 ring-1 ring-inset ring-forest-600/10">
              {locationSource === "gps" ? "Current location" : "Entered location"}
            </span>
          </div>
        ) : null}

        {locationError ? (
          <div
            role="alert"
            className="relative mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-sm text-ink-soft"
          >
            <AlertCircle size={17} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-semibold text-ink">We couldn&apos;t get your current location.</p>
              <p className="mt-0.5 text-[13px] leading-relaxed">{locationError}</p>
            </div>
          </div>
        ) : null}

        {manualError ? (
          <div
            id="manual-location-error"
            role="alert"
            className="relative mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 text-sm text-ink-soft"
          >
            <AlertCircle size={17} className="mt-0.5 shrink-0 text-rose-600" aria-hidden="true" />
            <div>
              <p className="font-semibold text-ink">We couldn&apos;t use that location.</p>
              <p className="mt-0.5 text-[13px] leading-relaxed">{manualError}</p>
            </div>
          </div>
        ) : null}

        <div className="relative mt-4 space-y-1.5 text-xs leading-relaxed text-ink-faint">
          <p className="flex items-start gap-2">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-forest-600" aria-hidden="true" />
            Your location is only requested when you press “Use my location”. Coordinates are sent to the RepairWise
            backend to search for shops within the radius you choose.
          </p>
          <p className="pl-[22px]">
            Place-name lookups use OpenStreetMap Nominatim. No shop details are created or guessed by this page.
          </p>
        </div>
      </section>

      {/* Loading */}
      {isLocating || isSearching ? (
        <ShopsLoading mode={isLocating ? "locating" : "searching"} radiusLabel={radiusLabel} />
      ) : null}

      {/* API error */}
      {status === "error" && error ? (
        <ErrorState
          title={
            /places provider|not configured|unauthorized|401|403/i.test(error.message)
              ? "The places provider is not available"
              : "We couldn't load nearby repair shops"
          }
          message={
            /places provider|not configured|unauthorized|401|403/i.test(error.message)
              ? `The backend could not get repair shops from its places provider. Check the places provider configuration, then try again. Details: ${error.message}`
              : error.message
          }
          network={error.code === "network" || error.code === "timeout"}
          onRetry={() => {
            if (activeLocation) void runShopSearch(activeLocation, radius);
          }}
          retryLabel="Try again"
          className="mt-6 border-rose-200 bg-white"
        />
      ) : null}

      {/* Initial state */}
      {status === "idle" && !activeLocation && !locationError && !manualError ? (
        <div className="mt-7">
          <div className="card relative overflow-hidden">
            <div className="rw-dot-pattern pointer-events-none absolute inset-x-0 top-0 h-32 opacity-40" aria-hidden="true" />
            <EmptyState
              icon={MapPinned}
              title="Repair experts, close to home."
              message="Choose “Use my location” or enter a city or area above. RepairWise will ask the backend for repair shops within the radius you pick."
              className="relative py-12 sm:py-14"
            />
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {LOCATION_TIPS.map((tip) => {
              const Icon = tip.icon;
              return (
                <div key={tip.title} className="rounded-3xl border border-line bg-white/60 p-5">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-600/10">
                    <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-[15px] font-bold text-ink">{tip.title}</h3>
                  <p className="mt-1.5 text-pretty text-[13px] leading-relaxed text-ink-muted">{tip.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Location failure with no previous results */}
      {status === "idle" && !activeLocation && (locationError || manualError) ? (
        <div className="mt-7 card">
          <EmptyState
            icon={MapPinned}
            title="Choose a location to see repair shops"
            message="Use the location field above to search by city, area, postcode or coordinates. Your results will appear here with a map and a list of shops."
            className="py-10"
          >
            <button type="button" onClick={focusManualLocation} className={buttonStyles("primary", "md")}>
              <Search size={15} aria-hidden="true" />
              Enter a location
            </button>
          </EmptyState>
        </div>
      ) : null}

      {/* Results */}
      {status === "success" && result && activeLocation ? (
        result.shops.length > 0 ? (
          <div className="mt-7 grid gap-6 lg:grid-cols-12">
            <div className="card overflow-hidden lg:sticky lg:top-6 lg:col-span-5 lg:self-start">
              <div className="h-[280px] w-full sm:h-[340px] lg:h-[430px]">
                <MapPanel center={activeLocation} radiusMeters={radius} shops={result.shops} />
              </div>
              <div className="flex flex-col gap-2 border-t border-line px-4 py-3.5 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
                <span className="flex min-w-0 items-center gap-1.5">
                  <MapPin size={13} className="shrink-0 text-forest-600" aria-hidden="true" />
                  <span className="truncate">
                    Within {radiusLabel} of {activeLocation.label}
                  </span>
                </span>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${activeLocation.latitude},${activeLocation.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 font-semibold text-forest-700 hover:underline"
                >
                  Open area in Google Maps
                  <ExternalLink size={11} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="eyebrow">Nearby results</span>
                  <h2 className="mt-1.5 text-2xl font-extrabold tracking-[-0.03em]">Repair shops you can try</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {pluralize(result.shops.length, "shop")} within {radiusLabel} of {activeLocation.label}
                    {providerLabel(result.provider) ? ` · via ${providerLabel(result.provider)}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void runShopSearch(activeLocation, radius)}
                  className={buttonStyles("secondary", "sm", "w-fit shrink-0 bg-white")}
                  title="Search this area again"
                >
                  <RotateCw size={13} aria-hidden="true" />
                  Refresh
                </button>
              </div>

              {result.message ? (
                <p className="mb-4 rounded-2xl border border-line bg-white px-4 py-3 text-[13px] leading-relaxed text-ink-muted">
                  <span className="font-semibold text-ink-soft">Backend message:</span> {result.message}
                </p>
              ) : null}

              <div className="grid gap-4">
                {result.shops.map((shop) => (
                  <RepairShopCard key={shop.id} shop={shop} />
                ))}
              </div>

              <p className="mt-5 flex items-start gap-2 rounded-2xl border border-line bg-white/60 px-4 py-3.5 text-xs leading-relaxed text-ink-muted">
                <ShieldCheck size={14} className="mt-0.5 shrink-0 text-forest-600" aria-hidden="true" />
                Shop names, addresses, ratings and phone numbers come from the backend&apos;s places provider. Confirm
                hours, services and prices directly with the shop before you visit.
              </p>
            </div>
          </div>
        ) : result.configured ? (
          <div className="mt-7 grid gap-6 lg:grid-cols-12">
            <div className="card overflow-hidden lg:col-span-5">
              <div className="h-[280px] w-full sm:h-[340px] lg:h-[430px]">
                <MapPanel center={activeLocation} radiusMeters={radius} shops={[]} />
              </div>
              <div className="border-t border-line px-4 py-3.5 text-xs text-ink-muted">
                Search area: {radiusLabel} around {activeLocation.label}
              </div>
            </div>
            <div className="card flex items-center lg:col-span-7">
              <EmptyState
                icon={MapPinned}
                title="No repair shops found in this area"
                message={
                  result.message ??
                  `The places provider returned no repair shops within ${radiusLabel} of ${activeLocation.label}. Try a wider radius or a different location.`
                }
                className="w-full py-12"
              >
                {nextRadiusOption ? (
                  <button type="button" onClick={widenRadius} className={buttonStyles("primary", "md")}>
                    <SlidersHorizontal size={15} aria-hidden="true" />
                    Widen to {nextRadiusOption.label}
                  </button>
                ) : null}
                <button type="button" onClick={focusManualLocation} className={buttonStyles("secondary", "md", "bg-white")}>
                  <MapPin size={15} aria-hidden="true" />
                  Try another location
                </button>
              </EmptyState>
            </div>
          </div>
        ) : (
          <div className="mt-7 card">
            <EmptyState
              icon={MapPinned}
              title="Nearby repair shop search is not configured"
              message={
                result.message ??
                "The backend returned no repair shops and did not report a configured places provider. Add the places provider configuration to the backend, then try again."
              }
              tone="amber"
              className="py-12 sm:py-14"
            >
              <button
                type="button"
                onClick={() => void runShopSearch(activeLocation, radius)}
                className={buttonStyles("secondary", "md", "bg-white")}
              >
                <RotateCw size={15} aria-hidden="true" />
                Try again
              </button>
              <button type="button" onClick={focusManualLocation} className={buttonStyles("ghost", "md")}>
                Change location
              </button>
            </EmptyState>
            <p className="-mt-6 px-6 pb-8 text-center text-xs leading-relaxed text-ink-faint">
              This page does not create or guess shop details. Results appear only when the backend returns them.
            </p>
          </div>
        )
      ) : null}
    </div>
  );
}
