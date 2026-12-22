import { useState } from "react";
import { ExternalLink, PackageSearch, Star } from "lucide-react";
import type { PartListing } from "../../types/api";
import { formatRating } from "../../utils/format";
import { buttonStyles } from "../ui/buttonStyles";

interface PartSearchCardProps {
  listing: PartListing;
}

export function PartSearchCard({ listing }: PartSearchCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = Boolean(listing.thumbnail) && !imageFailed;
  const rating = formatRating(listing.rating);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-forest-200 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden border-b border-line/70 bg-cream-50">
        {hasImage ? (
          <img
            src={listing.thumbnail as string}
            alt={listing.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink-faint">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-forest-600 ring-1 ring-inset ring-line">
              <PackageSearch size={21} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className="text-xs font-medium">No product image returned</span>
          </div>
        )}

        {listing.source ? (
          <span
            className="absolute left-3 top-3 max-w-[75%] truncate rounded-full border border-line bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-soft shadow-sm backdrop-blur-sm"
            title={`Seller or source: ${listing.source}`}
          >
            {listing.source}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {listing.link ? (
          <a
            href={listing.link}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="line-clamp-2 rounded-sm text-[15px] font-bold leading-snug text-ink transition-colors hover:text-forest-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2"
            title={listing.title}
          >
            {listing.title}
          </a>
        ) : (
          <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-ink" title={listing.title}>
            {listing.title}
          </h3>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {listing.price ? (
            <span className="text-lg font-extrabold tracking-[-0.02em] text-forest-950">{listing.price}</span>
          ) : (
            <span className="text-xs font-medium text-ink-faint">Price not listed</span>
          )}

          {rating ? (
            <span
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-soft"
              aria-label={`Rated ${rating} out of 5${listing.reviewCount !== null ? ` from ${listing.reviewCount} reviews` : ""}`}
            >
              <Star size={13} className="fill-amber-400 text-amber-500" aria-hidden="true" />
              {rating}
              {listing.reviewCount !== null ? (
                <span className="font-normal text-ink-faint">({listing.reviewCount})</span>
              ) : null}
            </span>
          ) : (
            <span className="text-[11px] font-medium text-ink-faint">No rating returned</span>
          )}
        </div>

        <div className="mt-auto pt-4">
          {listing.link ? (
            <a
              href={listing.link}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className={buttonStyles("secondary", "sm", "w-full bg-white")}
            >
              View product
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          ) : (
            <span className="flex h-9 items-center justify-center rounded-lg border border-dashed border-line bg-cream-50 px-3 text-center text-[11px] font-medium text-ink-faint">
              No product link returned
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
