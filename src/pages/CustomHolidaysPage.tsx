import { useEffect } from "react";
import { CheckCircle2, Compass, HeartHandshake, Sparkles } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";

export function CustomHolidaysPage() {
  useEffect(() => {
    document.title = "Custom Holidays | Tailor-Made Tours — COME ON HOLIDAYS";
  }, []);

  return (
    <div className="bg-[#FFFFFF] pt-24 pb-20">
      <section className="bg-[#0A2E6D] py-16 text-[#FFFFFF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="eyebrow-light">Bespoke Travel Design</p>
          <h1 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
            Craft a Holiday Around Your Wishes
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#FFFFFF]/78 sm:text-base">
            Prefer private transport, boutique resorts, Jain meals, or a flexible pace? Share your dream destination and we&apos;ll prepare a personalized itinerary and transparent quote.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <h2 className="font-serif text-3xl font-semibold text-[#0A2E6D]">How Custom Planning Works</h2>
            {[
              { icon: Compass, title: "1. Share Your Vision", text: "Tell us your destination ideas, travel dates, group ages, hotel comfort level, and meal preferences." },
              { icon: Sparkles, title: "2. Receive a Tailored Itinerary", text: "Our Latur travel desk curates a balanced day-by-day route with clear inclusions, exclusions, and quote." },
              { icon: HeartHandshake, title: "3. Refine & Travel Stress-Free", text: "Tweak anything you like before confirming. We stay available throughout your journey." },
            ].map((step) => (
              <div key={step.title} className="flex gap-4 rounded-2xl border border-[#D2E7FA] bg-white p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0A2E6D] text-[#02a8fc]">
                  <step.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#0A2E6D]">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#2D4A6F]">{step.text}</p>
                </div>
              </div>
            ))}

            <div className="rounded-2xl border border-[#02a8fc]/40 bg-[#F0F7FE] p-5 text-xs text-[#0A2E6D]">
              <p className="mb-2 font-bold uppercase tracking-wider text-[#02a8fc]">What We Can Customize</p>
              <ul className="space-y-1.5">
                {[
                  "Departure connections from Latur, Pune, Mumbai, or Hyderabad",
                  "3-star, 4-star, 5-star, houseboat, or private pool villa stays",
                  "Vegetarian, Jain & regional Indian dining preferences",
                  "Honeymoon surprises, senior-friendly pacing & kids' activities",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#02a8fc]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#D2E7FA] bg-white p-6 shadow-sm sm:p-9">
              <p className="eyebrow">Tailor-Made Request</p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0A2E6D]">
                Tell Us About Your Trip
              </h2>
              <p className="mb-6 mt-1 text-sm text-[#2D4A6F]">
                No obligation—receive an itemized proposal prepared specifically for your group.
              </p>
              <EnquiryForm source="custom_holidays_page" submitLabel="Request Custom Itinerary" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
