import { ArrowUpRight, PackageSearch } from "lucide-react";
import type { PartToSearch } from "../../types/api";
import { buttonStyles } from "../ui/buttonStyles";

interface PartSuggestionCardProps {
  part: PartToSearch;
  index: number;
  onSearch: (query: string) => void;
}

export function PartSuggestionCard({ part, index, onSearch }: PartSuggestionCardProps) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 transition duration-200 hover:border-forest-200 hover:shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex min-w-0 items-start gap-3.5">
        <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-600/10">
          <PackageSearch size={19} strokeWidth={1.9} aria-hidden="true" />
          <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-forest-900 text-[9px] font-extrabold text-lime-300">
            {index + 1}
          </span>
        </span>
        <div className="min-w-0">
          <h3 className="break-words text-[15px] font-bold leading-snug text-ink">{part.query}</h3>
          {part.reason ? (
            <p className="mt-1 text-pretty text-[13px] leading-relaxed text-ink-muted">{part.reason}</p>
          ) : (
            <p className="mt-1 text-[13px] text-ink-faint">Suggested part search</p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSearch(part.query)}
        className={buttonStyles("secondary", "sm", "w-full shrink-0 bg-white sm:w-auto")}
      >
        Find This Part
        <ArrowUpRight size={14} aria-hidden="true" />
      </button>
    </article>
  );
}
