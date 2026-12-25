import { Link } from "react-router-dom";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import type { TourPackage } from "@shared/types";
import { CATEGORY_LABELS, formatIndianPrice } from "@shared/types";
import { useSite } from "@/context/SiteContext";
import { TiltCard3D } from "./TiltCard3D";

export function TourCard({ tour }: { tour: TourPackage }) {
  const { openEnquiryModal } = useSite();
  const priceLabel = formatIndianPrice(tour.starting_price, tour.currency);
  const primaryCategory = tour.categories[0]
    ? CATEGORY_LABELS[tour.categories[0]] || tour.categories[0]
    : tour.region === "india"
    ? "Domestic"
    : "International";

  return (
    <TiltCard3D className="h-full rounded-2xl" maxTilt={6} elevation={5}>
      <article className="glow-border-hover group flex h-full flex-col overflow-hidden rounded-2xl border border-[#DFE4EE] bg-white shadow-[0_8px_30px_-16px_rgba(7,27,53,0.16)]">
        <Link to={`/tours/${tour.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[#071B35]">
          <img
            src={tour.hero_image}
            alt={tour.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071B35]/72 via-transparent to-transparent" />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/15 bg-[#071B35]/85 px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-[#F5B94C] backdrop-blur-sm">
              {tour.region === "india" ? "India" : "International"}
            </span>
            <span className="rounded-full bg-white/92 px-3 py-1 text-[0.66rem] font-semibold tracking-[0.04em] text-[#071B35] backdrop-blur-sm">
              {primaryCategory}
            </span>
          </div>
          <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs font-medium text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#071B35]/65 px-2.5 py-1 backdrop-blur-sm">
              <Calendar className="h-3.5 w-3.5 text-[#F5B94C]" />
              {tour.duration_label}
            </span>
          </div>
        </Link>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="mb-1.5 flex items-center gap-1.5 text-[0.72rem] font-medium text-[#526179]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FF9B54]" />
            <span className="truncate">{tour.departure_city || "Latur / Pune / Mumbai"}</span>
          </div>

          <Link to={`/tours/${tour.slug}`}>
            <h3 className="font-serif text-[1.48rem] font-semibold leading-tight text-[#071B35] transition-colors group-hover:text-[#B07F20]">
              {tour.title}
            </h3>
          </Link>

          <p className="mt-2.5 line-clamp-2 text-[0.86rem] leading-relaxed text-[#526179]">
            {tour.short_description}
          </p>

          <div className="mt-auto pt-5">
            <div className="flex items-end justify-between border-t border-[#E9EDF5] pt-4">
              <div>
                <span className="block text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[#526179]">
                  Package Tariff
                </span>
                <span className="text-[0.96rem] font-bold text-[#071B35]">{priceLabel}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    openEnquiryModal({
                      destination: tour.destination_name || tour.title,
                      tourId: tour.id,
                      tourTitle: tour.title,
                    })
                  }
                  className="rounded-full border border-[#F5B94C] bg-[#F5B94C]/12 px-3.5 py-2 text-[0.75rem] font-semibold text-[#071B35] transition hover:bg-gradient-to-r hover:from-[#F5B94C] hover:to-[#FF9B54] cursor-pointer"
                >
                  Enquire Now
                </button>
                <Link
                  to={`/tours/${tour.slug}`}
                  aria-label={`View details for ${tour.title}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#071B35] text-white transition hover:bg-[#0B2545] hover:text-[#F5B94C]"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>
    </TiltCard3D>
  );
}
