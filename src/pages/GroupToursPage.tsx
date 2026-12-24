import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { TourPackage } from "@shared/types";
import { TourCard } from "@/components/TourCard";
import { EnquiryForm } from "@/components/EnquiryForm";

export function GroupToursPage() {
  const [tours, setTours] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Group Tours from Latur | COME ON HOLIDAYS";
    api
      .getTours({ category: "group" })
      .then(setTours)
      .catch(() => setTours([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[#FAF8F4] pt-24 pb-20">
      <section className="bg-[#0B1B32] py-16 text-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="eyebrow-light">Travel Together</p>
          <h1 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
            Curated Group Tours
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#FAF8F4]/78 sm:text-base">
            Whether you&apos;re joining a family group departure, organizing a corporate retreat, or planning a college excursion from Latur, we manage hotels, coaches, meals, and coordination seamlessly.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-2xl bg-[#EAE3D5]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tours.map((t) => (
              <TourCard key={t.id} tour={t} />
            ))}
          </div>
        )}

        <div className="mt-16 rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow">Private Groups &amp; Corporate</p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0B1B32]">
                Planning for 10+ Travellers?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5A6577]">
                We arrange dedicated AC buses, group flights, conference venues, educational campus tours, and senior citizen friendly departures from Latur. Share your estimated headcount for a special group quotation.
              </p>
            </div>
            <div className="lg:col-span-7">
              <EnquiryForm source="group_tours_page" submitLabel="Request Group Quotation" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
