import { useEffect } from "react";
import { useSite } from "@/context/SiteContext";

export function LegalPage({ type }: { type: "privacy" | "terms" }) {
  const { settings } = useSite();
  const isPrivacy = type === "privacy";

  useEffect(() => {
    document.title = `${isPrivacy ? "Privacy Policy" : "Terms & Conditions"} | COME ON HOLIDAYS`;
  }, [isPrivacy]);

  return (
    <div className="bg-[#FAF8F4] pt-28 pb-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <p className="eyebrow">Legal Information</p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
          {isPrivacy ? "Privacy Policy" : "Terms & Conditions"}
        </h1>
        <p className="mt-2 text-xs text-[#5A6577]">Last updated: {new Date().getFullYear()}</p>

        <div className="mt-8 space-y-6 rounded-3xl border border-[#E6DFD2] bg-white p-7 text-sm leading-relaxed text-[#5A6577] shadow-sm sm:p-9">
          {isPrivacy ? (
            <>
              <p>
                COME ON HOLIDAYS ({settings.address}) respects your privacy. Information submitted through our enquiry and callback forms—including your name, phone number, email address, preferred destination, travel dates, and requirements—is used strictly to respond to your travel enquiry and prepare customized quotations.
              </p>
              <p>
                We do not sell or rent customer personal details to unrelated third parties. Information is only shared with travel suppliers (airlines, hotels, visa centers, or transport partners) when necessary to fulfill a confirmed booking requested by you.
              </p>
              <p>
                If you would like your enquiry details updated or removed, please call or WhatsApp us at {settings.phone}.
              </p>
            </>
          ) : (
            <>
              <p>
                All itineraries displayed on the COME ON HOLIDAYS website are indicative reference plans. Exact package pricing, hotel availability, flight fares, departure schedules, and sightseeing inclusions are confirmed in writing inside your formal quotation.
              </p>
              <p>
                Booking confirmation, advance deposits, balance payment timelines, and cancellation/amendment rules are governed by airline fare rules, hotel cancellation terms, and supplier policies shared at the time of booking.
              </p>
              <p>
                Travellers are responsible for ensuring valid government ID (for domestic travel) and passports with minimum 6 months validity alongside applicable visas (for international travel). Visa approval remains at the sole discretion of the respective embassy or consulate.
              </p>
              <p>
                For assistance or clarifications, reach us at {settings.phone} or visit our office in Signal, Latur.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
