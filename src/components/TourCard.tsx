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
      <article className="glow-border-hover group flex h-full flex-col overflow-hidden rounded-2xl border border-[#D2E7FA] bg-white shadow-[0_8px_30px_-16px_rgba(10,46,109,0.16)]">
        <Link to={`/tours/${tour.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[#0A2E6D]">
          <img
            src={tour.hero_image}
            alt={tour.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A2E6D]/72 via-transparent to-transparent" />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/15 bg-[#0A2E6D]/85 px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-[#02a8fc] backdrop-blur-sm">
              {tour.region === "india" ? "India" : "International"}
            </span>
            <span className="rounded-full bg-white/92 px-3 py-1 text-[0.66rem] font-semibold tracking-[0.04em] text-[#0A2E6D] backdrop-blur-sm">
              {primaryCategory}
            </span>
          </div>
          <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs font-medium text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0A2E6D]/65 px-2.5 py-1 backdrop-blur-sm">
              <Calendar className="h-3.5 w-3.5 text-[#02a8fc]" />
              {tour.duration_label}
            </span>
          </div>
        </Link>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="mb-1.5 flex items-center gap-1.5 text-[0.72rem] font-medium text-[#2D4A6F]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#fc0202]" />
            <span className="truncate">{tour.departure_city || "Latur / Pune / Mumbai"}</span>
          </div>

          <Link to={`/tours/${tour.slug}`}>
            <h3 className="font-serif text-[1.48rem] font-semibold leading-tight text-[#0A2E6D] transition-colors group-hover:text-[#02a8fc]">
              {tour.title}
            </h3>
          </Link>

          <p className="mt-2.5 line-clamp-2 text-[0.86rem] leading-relaxed text-[#2D4A6F]">
            {tour.short_description}
          </p>

          <div className="mt-auto pt-5">
            <div className="flex items-end justify-between border-t border-[#E3F1FC] pt-4">
              <div>
                <span className="block text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[#2D4A6F]">
                  Package Tariff
                </span>
                <span className="text-[0.96rem] font-bold text-[#0A2E6D]">{priceLabel}</span>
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
                  className="rounded-full border border-[#02a8fc] bg-[#02a8fc]/12 px-3.5 py-2 text-[0.75rem] font-semibold text-white transition hover:bg-[#02a8fc] hover:text-white hover:border-[#02a8fc] cursor-pointer"
                >
                  Enquire Now
                </button>
                <Link
                  to={`/tours/${tour.slug}`}
                  aria-label={`View details for ${tour.title}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0A2E6D] text-white transition hover:bg-[#0A2E6D] hover:text-[#02a8fc]"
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
