import { Link } from "react-router-dom";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import type { TourPackage } from "@shared/types";
import { CATEGORY_LABELS, formatIndianPrice } from "@shared/types";
import { useSite } from "@/context/SiteContext";

export function TourCard({ tour }: { tour: TourPackage }) {
  const { openEnquiryModal } = useSite();
  const priceLabel = formatIndianPrice(tour.starting_price, tour.currency);
  const primaryCategory = tour.categories[0]
    ? CATEGORY_LABELS[tour.categories[0]] || tour.categories[0]
    : tour.region === "india"
    ? "Domestic"
    : "International";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E6DFD2] bg-white shadow-[0_6px_28px_-14px_rgba(11,27,50,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(11,27,50,0.2)]">
      <Link to={`/tours/${tour.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[#EAE3D5]">
        <img
          src={tour.hero_image}
          alt={tour.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B32]/55 via-transparent to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-[#0B1B32]/85 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#FAF8F4] backdrop-blur-sm">
            {tour.region === "india" ? "India" : "International"}
          </span>
          <span className="rounded-full bg-[#FAF8F4]/92 px-3 py-1 text-[0.68rem] font-semibold tracking-[0.04em] text-[#0B1B32] backdrop-blur-sm">
            {primaryCategory}
          </span>
        </div>
        <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs font-medium text-[#FAF8F4]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#C8A45D]" />
            {tour.duration_label}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-1.5 flex items-center gap-1.5 text-[0.72rem] font-medium text-[#5A6577]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9A7734]" />
          <span className="truncate">{tour.departure_city || "Latur / Pune / Mumbai"}</span>
        </div>

        <Link to={`/tours/${tour.slug}`}>
          <h3 className="font-serif text-[1.45rem] font-semibold leading-tight text-[#0B1B32] transition-colors group-hover:text-[#9A7734]">
            {tour.title}
          </h3>
        </Link>

        <p className="mt-2.5 line-clamp-2 text-[0.86rem] leading-relaxed text-[#5A6577]">
          {tour.short_description}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between border-t border-[#EFEAE0] pt-4">
            <div>
              <span className="block text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-[#5A6577]">
                Package Tariff
              </span>
              <span className="text-[0.95rem] font-bold text-[#0B1B32]">{priceLabel}</span>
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
                className="rounded-full border border-[#C8A45D] bg-[#C8A45D]/10 px-3.5 py-2 text-[0.75rem] font-semibold text-[#0B1B32] transition hover:bg-[#C8A45D] cursor-pointer"
              >
                Enquire Now
              </button>
              <Link
                to={`/tours/${tour.slug}`}
                aria-label={`View details for ${tour.title}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0B1B32] text-[#FAF8F4] transition hover:bg-[#162F54]"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
