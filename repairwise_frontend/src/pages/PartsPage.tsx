import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  CircleCheck,
  ExternalLink,
  Info,
  PackageSearch,
  PackageX,
  Search,
  SearchCheck,
  ShoppingBag,
  Tag,
  X,
} from "lucide-react";
import { PartSearchCard } from "../components/parts/PartSearchCard";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { buttonStyles } from "../components/ui/buttonStyles";
import { usePageTitle } from "../hooks/usePageTitle";
import { searchParts, toApiError, type ApiError } from "../services/api";
import type { PartsSearchResult } from "../types/api";
import { cn } from "../utils/cn";
import { pluralize, titleCase } from "../utils/format";

type SearchStatus = "idle" | "loading" | "success" | "error";

const POPULAR_SEARCHES = [
  "phone battery",
  "laptop charger",
  "screen replacement",
  "headphone ear pads",
  "camera lens",
  "charging port",
];

const SEARCH_TIPS = [
  {
    title: "Name the part",
    description: "Use the component name, such as “battery” or “charging port”, instead of the whole device.",
    icon: Tag,
  },
  {
    title: "Add the model",
    description: "Include a model number when you know it. It helps narrow listings to compatible parts.",
    icon: SearchCheck,
  },
  {
    title: "Check the listing",
    description: "Review the seller, price, rating and compatibility on the provider's site before you buy.",
    icon: CircleCheck,
  },
];

const PROVIDER_LABELS: Record<string, string> = {
  serpapi: "SerpAPI",
  google_shopping: "Google Shopping",
  google: "Google Shopping",
  ebay: "eBay",
  amazon: "Amazon",
};

function providerLabel(provider: string | null): string | null {
  if (!provider) return null;
  return PROVIDER_LABELS[provider.toLowerCase()] ?? titleCase(provider);
}

function PartsLoading({ query }: { query: string }) {
  return (
    <div role="status" aria-live="polite" className="mt-8">
      <div className="flex items-center gap-2.5 text-sm font-medium text-ink-muted">
        <Search size={16} className="text-forest-600" aria-hidden="true" />
        Searching the shopping provider for “{query}”…
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="card overflow-hidden">
            <div className="skeleton aspect-[4/3] w-full rounded-none" />
            <div className="space-y-3 p-5">
              <div className="skeleton h-4 w-11/12" />
              <div className="skeleton h-4 w-2/3" />
              <div className="skeleton h-6 w-1/3" />
              <div className="skeleton h-9 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PartsPage() {
  usePageTitle("Parts Marketplace");
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = (searchParams.get("q") ?? "").trim();
  const inputRef = useRef<HTMLInputElement>(null);

  const [input, setInput] = useState(urlQuery);
  const [status, setStatus] = useState<SearchStatus>(urlQuery ? "loading" : "idle");
  const [result, setResult] = useState<PartsSearchResult | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const requestSeq = useRef(0);

  const executeSearch = useCallback(async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query) {
      setValidationError("Enter a part or product to search for.");
      inputRef.current?.focus();
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++requestSeq.current;

    setValidationError(null);
    setError(null);
    setStatus("loading");

    try {
      const response = await searchParts(query, 10, controller.signal);
      if (seq !== requestSeq.current) return;
      setResult(response);
      setStatus("success");
    } catch (caught) {
      if (seq !== requestSeq.current) return;
      const apiError = toApiError(caught, "We could not search for parts.");
      if (apiError.isAborted) return;
      setError(apiError);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    setInput(urlQuery);

    if (urlQuery) {
      void executeSearch(urlQuery);
    } else {
      abortRef.current?.abort();
      requestSeq.current += 1;
      setStatus("idle");
      setResult(null);
      setError(null);
      setValidationError(null);
    }

    return () => {
      abortRef.current?.abort();
    };
  }, [urlQuery, executeSearch]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = input.trim();
    if (!query) {
      setValidationError("Enter a part or product to search for.");
      inputRef.current?.focus();
      return;
    }
    setValidationError(null);

    if (query === urlQuery) {
      void executeSearch(query);
    } else {
      setSearchParams({ q: query });
    }
  };

  const chooseSuggestion = (suggestion: string) => {
    setInput(suggestion);
    setValidationError(null);
    if (suggestion === urlQuery) {
      void executeSearch(suggestion);
    } else {
      setSearchParams({ q: suggestion });
    }
  };

  const clearSearch = () => {
    setInput("");
    setValidationError(null);
    if (urlQuery) {
      setSearchParams({});
    } else {
      abortRef.current?.abort();
      requestSeq.current += 1;
      setStatus("idle");
      setResult(null);
      setError(null);
    }
    inputRef.current?.focus();
  };

  const activeQuery = result?.query ?? urlQuery;
  const showResultsHeader = status === "success" || status === "error" || status === "loading";

  return (
    <div className="mx-auto max-w-[1240px]">
      {/* Search hero */}
      <section className="relative overflow-hidden rounded-[32px] bg-forest-950 p-6 text-white shadow-[0_28px_64px_-34px_rgba(10,33,24,0.7)] sm:p-9 lg:p-11">
        <div className="rw-hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-forest-600/45 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 left-1/4 h-64 w-64 rounded-full bg-lime-300/10 blur-3xl"
          aria-hidden="true"
        />

        {/* Decorative package illustration */}
        <div className="pointer-events-none absolute right-8 top-1/2 hidden -translate-y-1/2 xl:block" aria-hidden="true">
          <div className="relative h-56 w-56">
            <div className="absolute inset-0 rounded-full border border-white/10" />
            <div className="absolute inset-6 rounded-full border border-lime-200/10" />
            <div className="absolute inset-12 grid place-items-center rounded-[28px] border border-white/15 bg-white/[0.06] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)] backdrop-blur-sm rotate-6">
              <PackageSearch size={54} strokeWidth={1.25} className="text-lime-300/85" />
            </div>
            <span className="rw-float absolute -left-2 top-6 grid h-10 w-10 place-items-center rounded-2xl border border-white/15 bg-white/10 text-lime-200 backdrop-blur-sm">
              <Search size={17} strokeWidth={1.9} />
            </span>
            <span className="rw-float-delayed absolute -bottom-1 right-4 grid h-10 w-10 place-items-center rounded-2xl border border-white/15 bg-white/10 text-lime-200 backdrop-blur-sm">
              <Tag size={17} strokeWidth={1.9} />
            </span>
          </div>
        </div>

        <div className="relative max-w-3xl">
          <span className="eyebrow text-lime-300">
            <span className="h-px w-5 bg-lime-300/60" aria-hidden="true" />
            Parts marketplace
          </span>
          <h1 className="mt-3 text-balance text-4xl font-extrabold leading-[1.03] tracking-[-0.04em] text-white sm:text-5xl">
            Find the parts you need.
          </h1>
          <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-forest-100/70 sm:text-base">
            Search for replacement components for your devices and products.
          </p>

          <form onSubmit={handleSubmit} noValidate role="search" className="mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                id="parts-search"
                type="search"
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Search for a part, like “phone battery”"
                aria-label="Search for a replacement part"
                aria-invalid={Boolean(validationError)}
                aria-describedby={validationError ? "parts-search-error" : undefined}
                autoComplete="off"
                enterKeyHint="search"
                className={cn(
                  "h-14 w-full rounded-2xl border-2 border-transparent bg-white pl-12 pr-11 text-[15px] text-ink shadow-xl outline-none transition placeholder:text-ink-faint focus:border-lime-300 focus:ring-4 focus:ring-lime-300/25 [&::-webkit-search-cancel-button]:hidden",
                  validationError && "border-rose-300 focus:border-rose-300 focus:ring-rose-300/25",
                )}
              />
              {input ? (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-ink-faint transition hover:bg-cream-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={status === "loading"}
              className={buttonStyles("lime", "lg", "h-14 shrink-0 px-7 sm:min-w-[132px]")}
            >
              {status === "loading" ? (
                <>
                  <Search size={17} className="animate-pulse" aria-hidden="true" />
                  Searching…
                </>
              ) : (
                <>
                  <Search size={17} strokeWidth={2.3} aria-hidden="true" />
                  Search
                </>
              )}
            </button>
          </form>

          {validationError ? (
            <p id="parts-search-error" role="alert" className="mt-3 flex items-center gap-2 text-sm font-medium text-rose-200">
              <AlertCircle size={15} aria-hidden="true" />
              {validationError}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-forest-100/50">Popular searches</span>
            {POPULAR_SEARCHES.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => chooseSuggestion(suggestion)}
                className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-forest-50/90 transition hover:border-lime-300/40 hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Query heading */}
      {showResultsHeader ? (
        <div className="mt-8 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-forest-600">
              {status === "loading" ? "Searching" : "Search results"}
            </p>
            <h2 className="mt-1.5 break-words text-2xl font-extrabold tracking-[-0.03em]">
              {status === "loading" ? `Finding parts for “${activeQuery}”` : `Results for “${activeQuery}”`}
            </h2>
          </div>
          {status === "success" && result ? (
            <p className="text-sm text-ink-muted">
              {result.listings.length > 0
                ? `${pluralize(result.listings.length, "listing")} returned${
                    providerLabel(result.provider) ? ` via ${providerLabel(result.provider)}` : " by the shopping provider"
                  }`
                : providerLabel(result.provider)
                  ? `Shopping provider: ${providerLabel(result.provider)}`
                  : "No listings returned"}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* States */}
      {status === "idle" ? (
        <div className="mt-8">
          <div className="card">
            <EmptyState
              icon={PackageSearch}
              title="What needs replacing?"
              message="Start with the part, not the product. Search for a component and RepairWise will ask the shopping provider for current listings."
              className="py-12 sm:py-14"
            />
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {SEARCH_TIPS.map((tip) => {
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

      {status === "loading" ? <PartsLoading query={urlQuery || input.trim()} /> : null}

      {status === "error" && error ? (
        <ErrorState
          title={
            /shopping provider|serpapi|not configured|unauthorized|401|403/i.test(error.message)
              ? "The shopping provider is not available"
              : "We couldn't load parts"
          }
          message={
            /shopping provider|serpapi|not configured|unauthorized|401|403/i.test(error.message)
              ? `The backend could not get listings from its shopping provider. Check the shopping provider configuration, then try again. Details: ${error.message}`
              : error.message
          }
          network={error.code === "network" || error.code === "timeout"}
          onRetry={() => void executeSearch(urlQuery || input)}
          retryLabel="Try again"
          className="mt-5 border-rose-200 bg-white"
        />
      ) : null}

      {status === "success" && result ? (
        <div className="mt-6">
          {result.listings.length > 0 ? (
            <>
              {result.message ? (
                <p className="mb-5 flex items-start gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-[13px] leading-relaxed text-ink-muted">
                  <Info size={15} className="mt-0.5 shrink-0 text-forest-600" aria-hidden="true" />
                  {result.message}
                </p>
              ) : null}
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {result.listings.map((listing) => (
                  <PartSearchCard key={listing.id} listing={listing} />
                ))}
              </div>
              <div className="mt-7 flex items-start gap-2.5 rounded-2xl border border-line bg-white/60 px-4 py-3.5 text-xs leading-relaxed text-ink-muted">
                <Info size={14} className="mt-0.5 shrink-0 text-forest-600" aria-hidden="true" />
                <p>
                  Listings, prices, ratings and availability come from the shopping provider and can change at any
                  time. Product links open in a new tab on the seller&apos;s site. RepairWise does not sell parts.
                </p>
              </div>
            </>
          ) : result.searchUrl ? (
            <div className="card">
              <EmptyState
                icon={ShoppingBag}
                title="Live product listings are not available"
                message="The shopping provider returned a direct search link instead of individual listings. Open it to see current results for this query."
                className="py-12"
              >
                <a
                  href={result.searchUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className={buttonStyles("primary", "lg")}
                >
                  View Shopping Results
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </EmptyState>
              <div className="-mt-5 px-6 pb-8 text-center">
                <p className="text-xs leading-relaxed text-ink-faint">Opens the provider&apos;s shopping results in a new tab.</p>
                {result.message ? (
                  <p className="mx-auto mt-3 max-w-xl rounded-xl border border-line bg-cream-50 px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
                    <span className="font-semibold text-ink-soft">Backend message:</span> {result.message}
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="card">
              <EmptyState
                icon={PackageX}
                title={`No parts found for “${result.query}”`}
                message={
                  result.message ??
                  "The shopping provider did not return any listings or a search link for this query. Try a more specific part name, or search again with the product model."
                }
                className="py-12"
              >
                <button type="button" onClick={() => inputRef.current?.focus()} className={buttonStyles("secondary", "md")}>
                  <Search size={15} aria-hidden="true" />
                  Try another search
                </button>
              </EmptyState>
              {result.message ? (
                <p className="-mt-6 px-6 pb-8 text-center text-xs leading-relaxed text-ink-faint">
                  Try a shorter part name or add your product model to narrow the search.
                </p>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
