import { ExternalLink, Globe, MapPin, Navigation, Phone, Star } from "lucide-react";
import type { RepairShop } from "../../types/api";
import { formatRating } from "../../utils/format";
import { Badge } from "../ui/Badge";
import { buttonStyles } from "../ui/buttonStyles";

interface RepairShopCardProps {
  shop: RepairShop;
}

export function RepairShopCard({ shop }: RepairShopCardProps) {
  const rating = formatRating(shop.rating);
  const phoneHref = shop.phone ? `tel:${shop.phone.replace(/[^\d+]/g, "")}` : null;

  return (
    <article className="card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-forest-200 hover:shadow-lift sm:p-6">
      <div className="flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-forest-900 text-lime-300 shadow-soft">
          <Navigation size={20} strokeWidth={1.9} aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <h3 className="break-words text-[17px] font-bold leading-snug tracking-[-0.02em] text-ink">{shop.name}</h3>
            {rating ? (
              <Badge tone="amber" icon={Star} className="shrink-0">
                {rating}
                {shop.reviewCount !== null ? (
                  <span className="font-medium opacity-75">({shop.reviewCount})</span>
                ) : null}
              </Badge>
            ) : (
              <span className="shrink-0 text-[11px] font-medium text-ink-faint">No rating returned</span>
            )}
          </div>

          {shop.address ? (
            <p className="mt-2.5 flex items-start gap-2 text-sm leading-relaxed text-ink-muted">
              <MapPin size={15} className="mt-0.5 shrink-0 text-forest-600" aria-hidden="true" />
              <span className="break-words">{shop.address}</span>
            </p>
          ) : (
            <p className="mt-2.5 text-sm italic text-ink-faint">Address not provided.</p>
          )}

          {shop.phone && phoneHref ? (
            <p className="mt-2.5">
              <a
                href={phoneHref}
                className="inline-flex items-center gap-2 rounded-md text-sm font-semibold text-forest-700 transition hover:text-forest-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2"
              >
                <Phone size={14} aria-hidden="true" />
                {shop.phone}
              </a>
            </p>
          ) : (
            <p className="mt-2.5 text-xs text-ink-faint">Phone number not provided.</p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {shop.mapsUrl ? (
              <a
                href={shop.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles("secondary", "sm", "bg-white")}
              >
                <Navigation size={13} aria-hidden="true" />
                Directions
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            ) : (
              <span className="text-xs font-medium text-ink-faint">No map link available.</span>
            )}
            {shop.website ? (
              <a
                href={shop.website}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles("ghost", "sm")}
              >
                <Globe size={14} aria-hidden="true" />
                Website
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
