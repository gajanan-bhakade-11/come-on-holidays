import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BedDouble,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  Info,
  MapPin,
  MessageCircle,
  PlaneTakeoff,
  ShieldCheck,
  Utensils,
  XCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import type { TourPackage } from "@shared/types";
import { CATEGORY_LABELS, buildWhatsAppUrl, formatIndianPrice } from "@shared/types";
import { useSite } from "@/context/SiteContext";
import { EnquiryForm } from "@/components/EnquiryForm";
import { TourCard } from "@/components/TourCard";

const SECTION_TABS = [
  { id: "overview", label: "Overview" },
  { id: "itinerary", label: "Itinerary" },
  { id: "stay-meals", label: "Stay & Meals" },
  { id: "inclusions", label: "Inclusions" },
  { id: "policies", label: "Policies" },
  { id: "faqs", label: "FAQs" },
];

export function TourDetailPage() {
  const { slug } = useParams();
  const { settings, openEnquiryModal } = useSite();
  const [tour, setTour] = useState<TourPackage | null>(null);
  const [related, setRelated] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Day-wise accordion state (Day 1 & 2 open initially)
  const [openDays, setOpenDays] = useState<number[]>([1, 2]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const offset = window.scrollY + 180;
      for (let i = SECTION_TABS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_TABS[i].id);
        if (el && el.offsetTop <= offset) {
          setActiveTab(SECTION_TABS[i].id);
          return;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [tour]);

  useEffect(() => {
    if (!lightboxImg) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImg(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxImg]);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError("");
    window.scrollTo(0, 0);
    api
      .getTourBySlug(slug)
      .then((res) => {
        setTour(res.tour);
        setRelated(res.related);
        setOpenDays([1, 2]);
        document.title = `${res.tour.title} (${res.tour.duration_label}) | COME ON HOLIDAYS`;
      })
      .catch((err) => setError(err.message || "Tour package not found."))
      .finally(() => setLoading(false));
  }, [slug]);

  const toggleDay = (dayNum: number) => {
    setOpenDays((prev) =>
      prev.includes(dayNum) ? prev.filter((d) => d !== dayNum) : [...prev, dayNum]
    );
  };

  const expandAll = () => {
    if (!tour?.itinerary) return;
    setOpenDays(tour.itinerary.map((d) => d.day_number));
  };

  const collapseAll = () => setOpenDays([]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F4] pt-20">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C8A45D] border-t-[#0B1B32]" />
      </div>
    );
  }

  if (error || !tour) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-36 text-center">
        <h1 className="font-serif text-4xl text-[#0B1B32]">Tour Package Not Found</h1>
        <p className="mt-3 text-sm text-[#5A6577]">{error}</p>
        <Link to="/tours" className="btn-primary mt-6">Browse All Packages</Link>
      </div>
    );
  }

  const priceLabel = formatIndianPrice(tour.starting_price, tour.currency);
  const waMsg = `Hello COME ON HOLIDAYS! I am interested in "${tour.title}" (${tour.duration_label}). Please share available departure dates and a customized quotation.`;

  return (
    <div className="bg-[#FAF8F4] pb-24 lg:pb-16">
      {/* 1. Large Destination Hero */}
      <section className="relative flex min-h-[62vh] flex-col justify-end bg-[#0B1B32] pb-12 pt-32">
        <img
          src={tour.hero_image}
          alt={tour.title}
          className="absolute inset-0 h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B32] via-[#0B1B32]/45 to-[#0B1B32]/50" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[#FAF8F4]/75">
            <Link to="/" className="hover:text-[#C8A45D]">Home</Link>
            <span>/</span>
            <Link to={`/tours?region=${tour.region}`} className="hover:text-[#C8A45D]">
              {tour.region === "india" ? "India Tours" : "International Tours"}
            </Link>
            <span>/</span>
            <span className="text-[#C8A45D]">{tour.title}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {tour.categories.map((cat) => (
              <span
                key={cat}
                className="rounded-full border border-[#C8A45D]/50 bg-[#0B1B32]/65 px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-[#C8A45D] backdrop-blur-sm"
              >
                {CATEGORY_LABELS[cat] || cat}
              </span>
            ))}
          </div>

          <h1 className="mt-4 max-w-4xl font-serif text-4xl font-medium leading-[1.08] text-[#FAF8F4] sm:text-6xl">
            {tour.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#FAF8F4]/85 sm:text-base">
            {tour.short_description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4 text-xs font-medium text-[#FAF8F4]">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm">
              <Calendar className="h-4 w-4 text-[#C8A45D]" /> {tour.duration_label}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm">
              <PlaneTakeoff className="h-4 w-4 text-[#C8A45D]" /> {tour.departure_city}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#C8A45D] px-4 py-2 font-bold text-[#0B1B32]">
              {priceLabel}
            </span>
          </div>
        </div>
      </section>

      {/* Sticky Tab Navigation Bar */}
      <div className="sticky top-[68px] z-30 border-b border-[#E6DFD2] bg-[#FAF8F4]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 overflow-x-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 py-2.5">
            {SECTION_TABS.map((tab) => (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-[#0B1B32] text-[#FAF8F4]"
                    : "text-[#5A6577] hover:bg-[#EAE3D5] hover:text-[#0B1B32]"
                }`}
              >
                {tab.label}
              </a>
            ))}
          </div>

          <a
            href={`/api/tours/${tour.slug}/pdf`}
            className="hidden shrink-0 items-center gap-2 rounded-full border border-[#C8A45D] bg-white px-4 py-2 text-xs font-semibold text-[#0B1B32] transition hover:bg-[#C8A45D]/15 md:inline-flex"
          >
            <Download className="h-3.5 w-3.5 text-[#9A7734]" />
            Download Itinerary PDF
          </a>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-12 lg:col-span-8">
            {/* Overview & Highlights */}
            <section id="overview" className="scroll-mt-32 rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm sm:p-8">
              <p className="eyebrow">Destination Overview</p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0B1B32]">
                About This Journey
              </h2>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-[#5A6577]">
                {tour.overview}
              </p>

              {/* Key Departure Info */}
              <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-[#EFEAE0] bg-[#FAF8F4] p-5 sm:grid-cols-2">
                <div>
                  <span className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#9A7734]">
                    Departure Details
                  </span>
                  <p className="mt-1 text-sm font-medium text-[#0B1B32]">{tour.departure_info}</p>
                </div>
                <div>
                  <span className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#9A7734]">
                    Tariff &amp; Availability
                  </span>
                  <p className="mt-1 text-sm font-bold text-[#0B1B32]">{priceLabel}</p>
                </div>
              </div>

              {tour.departures && tour.departures.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#0B1B32]">
                    Upcoming Departures
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {tour.departures.map((dep, i) => (
                      <div key={i} className="flex items-center justify-between rounded-xl border border-[#E6DFD2] bg-white p-3.5 text-xs">
                        <div>
                          <p className="font-bold text-[#0B1B32]">{dep.departure_date}</p>
                          <p className="text-[#5A6577]">{dep.departure_city}</p>
                        </div>
                        <span className="rounded-full bg-[#F2EDE3] px-3 py-1 font-semibold text-[#9A7734]">
                          {dep.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tour.highlights.length > 0 && (
                <div className="mt-8 border-t border-[#EFEAE0] pt-6">
                  <h3 className="font-serif text-2xl font-semibold text-[#0B1B32]">Tour Highlights</h3>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {tour.highlights.map((h) => (
                      <div key={h} className="flex items-start gap-2.5 text-sm text-[#1C2431]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7734]" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 md:hidden">
                <a href={`/api/tours/${tour.slug}/pdf`} className="btn-outline-navy w-full">
                  <Download className="h-4 w-4" />
                  Download Itinerary PDF
                </a>
              </div>
            </section>

            {/* Gallery Strip */}
            {tour.gallery_images && tour.gallery_images.length > 1 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {tour.gallery_images.slice(0, 3).map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setLightboxImg(img)}
                    className="group aspect-[4/3] overflow-hidden rounded-2xl bg-[#EAE3D5] cursor-pointer"
                  >
                    <img
                      src={img}
                      alt={`${tour.title} view ${i + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Day-Wise Itinerary Timeline */}
            <section id="itinerary" className="scroll-mt-32 rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">Day-by-Day Plan</p>
                  <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0B1B32]">
                    Detailed Itinerary
                  </h2>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={expandAll}
                    className="rounded-full border border-[#DED6C6] px-3.5 py-1.5 text-xs font-semibold text-[#0B1B32] hover:bg-[#F2EDE3] cursor-pointer"
                  >
                    Expand All
                  </button>
                  <button
                    type="button"
                    onClick={collapseAll}
                    className="rounded-full border border-[#DED6C6] px-3.5 py-1.5 text-xs font-semibold text-[#5A6577] hover:bg-[#F2EDE3] cursor-pointer"
                  >
                    Collapse All
                  </button>
                </div>
              </div>

              <div className="relative mt-8 space-y-4 before:absolute before:bottom-6 before:left-[19px] before:top-6 before:w-[2px] before:bg-[#E6DFD2]">
                {(tour.itinerary || []).map((day) => {
                  const isOpen = openDays.includes(day.day_number);
                  return (
                    <div key={day.day_number} className="relative pl-12">
                      <button
                        type="button"
                        onClick={() => toggleDay(day.day_number)}
                        aria-expanded={isOpen}
                        className={`absolute left-0 top-2.5 flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-bold transition cursor-pointer ${
                          isOpen
                            ? "border-[#C8A45D] bg-[#0B1B32] text-[#C8A45D]"
                            : "border-[#E6DFD2] bg-white text-[#0B1B32] hover:border-[#C8A45D]"
                        }`}
                      >
                        D{day.day_number}
                      </button>

                      <div className="overflow-hidden rounded-2xl border border-[#E6DFD2] bg-[#FAF8F4]/60 transition hover:border-[#C8A45D]/60">
                        <button
                          type="button"
                          onClick={() => toggleDay(day.day_number)}
                          className="flex w-full items-center justify-between gap-4 p-4 text-left sm:p-5 cursor-pointer"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#9A7734]">
                                Day {day.day_number}
                              </span>
                              {day.overnight_city && (
                                <span className="inline-flex items-center gap-1 text-[0.7rem] text-[#5A6577]">
                                  <MapPin className="h-3 w-3" /> Overnight: {day.overnight_city}
                                </span>
                              )}
                              {day.meals && day.meals.length > 0 && (
                                <span className="rounded-full bg-[#0B1B32]/8 px-2 py-0.5 text-[0.65rem] font-bold text-[#0B1B32]">
                                  Meals: {day.meals.join(" · ")}
                                </span>
                              )}
                            </div>
                            <h3 className="mt-1 font-serif text-xl font-semibold text-[#0B1B32] sm:text-2xl">
                              {day.title}
                            </h3>
                          </div>
                          <ChevronDown
                            className={`h-5 w-5 shrink-0 text-[#9A7734] transition-transform duration-200 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="border-t border-[#E6DFD2]/70 bg-white px-5 py-4 text-sm leading-relaxed text-[#5A6577]">
                                {day.description}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-6 rounded-xl bg-[#F2EDE3]/70 p-3.5 text-xs text-[#5A6577]">
                <strong>Note:</strong> Meal codes stand for <strong>B</strong> = Breakfast, <strong>L</strong> = Lunch, <strong>D</strong> = Dinner. This itinerary is a curated reference plan and can be customized around your travel dates, flights, and preferences.
              </p>
            </section>

            {/* Stay & Meals */}
            <section id="stay-meals" className="scroll-mt-32 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1B32] text-[#C8A45D]">
                  <BedDouble className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#0B1B32]">Accommodation</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5A6577]">
                  {tour.accommodation_info || "Comfortable verified hotels tailored to your selected category (3-star, 4-star, or 5-star). Exact properties are shared in your quotation."}
                </p>
              </div>
              <div className="rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1B32] text-[#C8A45D]">
                  <Utensils className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#0B1B32]">Meals Information</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5A6577]">
                  {tour.meals_info || "Daily hotel breakfast included. Vegetarian, Jain, and Indian meal plans can be arranged based on destination and package tier."}
                </p>
              </div>
            </section>

            {/* Inclusions & Exclusions */}
            <section id="inclusions" className="scroll-mt-32 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-3xl border border-emerald-200/70 bg-white p-6 shadow-sm">
                <h3 className="font-serif text-2xl font-semibold text-[#0B1B32]">Inclusions</h3>
                <ul className="mt-4 space-y-2.5">
                  {tour.inclusions.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#1C2431]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-rose-200/70 bg-white p-6 shadow-sm">
                <h3 className="font-serif text-2xl font-semibold text-[#0B1B32]">Exclusions</h3>
                <ul className="mt-4 space-y-2.5">
                  {tour.exclusions.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#5A6577]">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Important Travel Info & Policies */}
            <section id="policies" className="scroll-mt-32 space-y-5 rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-2.5">
                <Info className="h-5 w-5 text-[#9A7734]" />
                <h2 className="font-serif text-3xl font-semibold text-[#0B1B32]">
                  Important Travel Information &amp; Policies
                </h2>
              </div>

              {tour.important_info.length > 0 && (
                <ul className="space-y-2 rounded-2xl bg-[#FAF8F4] p-5 text-sm text-[#5A6577]">
                  {tour.important_info.map((info) => (
                    <li key={info} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C8A45D]" />
                      <span>{info}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#9A7734]">
                    Payment Policy
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A6577]">{tour.payment_policy}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#9A7734]">
                    Cancellation Policy
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A6577]">{tour.cancellation_policy}</p>
                </div>
              </div>
            </section>

            {/* FAQs */}
            {tour.faqs.length > 0 && (
              <section id="faqs" className="scroll-mt-32 rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm sm:p-8">
                <p className="eyebrow">Questions Answered</p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0B1B32]">
                  Frequently Asked Questions
                </h2>
                <div className="mt-6 divide-y divide-[#EFEAE0]">
                  {tour.faqs.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={idx} className="py-4">
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="flex w-full items-center justify-between gap-4 text-left font-semibold text-[#0B1B32] cursor-pointer"
                        >
                          <span className="text-sm sm:text-base">{faq.question}</span>
                          <ChevronDown className={`h-4 w-4 shrink-0 text-[#9A7734] transition ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                        {isOpen && (
                          <p className="mt-2.5 text-sm leading-relaxed text-[#5A6577]">{faq.answer}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Sticky Enquiry Card */}
          <aside className="lg:col-span-4">
            <div className="sticky top-32 space-y-5">
              <div className="rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-[0_18px_50px_-22px_rgba(11,27,50,0.2)]">
                <div className="mb-4 border-b border-[#EFEAE0] pb-4">
                  <span className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#5A6577]">
                    Estimated Tariff
                  </span>
                  <p className="mt-0.5 font-serif text-3xl font-semibold text-[#0B1B32]">{priceLabel}</p>
                  <p className="mt-1 text-xs text-[#5A6577]">
                    Final quote tailored to dates, room type &amp; flight hub.
                  </p>
                </div>

                <EnquiryForm
                  defaultDestination={tour.destination_name || tour.title}
                  tourId={tour.id}
                  tourTitle={tour.title}
                  source={`tour_${tour.slug}`}
                  compact
                  submitLabel="Send Enquiry & Get Quote"
                />

                <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#FAF8F4] px-3.5 py-2.5 text-[0.72rem] text-[#5A6577]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#9A7734]" />
                  Trusted by Latur families · {settings.years_experience}+ years experience
                </div>
              </div>

              <a
                href={`/api/tours/${tour.slug}/pdf`}
                className="flex items-center justify-center gap-2 rounded-2xl border border-[#C8A45D] bg-[#0B1B32] px-5 py-3.5 text-sm font-semibold text-[#FAF8F4] transition hover:bg-[#162F54]"
              >
                <Download className="h-4 w-4 text-[#C8A45D]" />
                Download PDF Itinerary
              </a>

              <Link
                to={`/budget-planner?destination=${encodeURIComponent(tour.destination_name || tour.title)}&region=${tour.region}&days=${tour.duration_days}`}
                className="flex items-center justify-center gap-2 rounded-2xl border border-[#DED6C6] bg-white px-5 py-3.5 text-sm font-semibold text-[#0B1B32] transition hover:border-[#C8A45D] hover:bg-[#FAF8F4]"
              >
                <Calculator className="h-4 w-4 text-[#9A7734]" />
                Estimate My Budget
              </Link>
            </div>
          </aside>
        </div>

        {/* Related Packages */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-[#E6DFD2] pt-16">
            <div className="flex items-end justify-between">
              <div>
                <p className="eyebrow">You May Also Love</p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0B1B32] sm:text-4xl">
                  Related Holiday Packages
                </h2>
              </div>
              <Link to={`/tours?region=${tour.region}`} className="hidden items-center gap-1.5 text-xs font-semibold text-[#0B1B32] hover:text-[#9A7734] sm:inline-flex">
                <ArrowLeft className="h-3.5 w-3.5 rotate-180" /> View More
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <TourCard key={r.id} tour={r} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Image Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImg(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B1B32]/92 p-4 backdrop-blur-md"
          >
            <img
              src={lightboxImg}
              alt={tour.title}
              className="max-h-[82vh] max-w-4xl rounded-2xl object-contain shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Mobile Bottom CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2.5 border-t border-[#E6DFD2] bg-[#FAF8F4]/96 px-4 py-3 shadow-[0_-10px_28px_-14px_rgba(11,27,50,0.2)] backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => openEnquiryModal({ destination: tour.destination_name || tour.title, tourId: tour.id, tourTitle: tour.title })}
          className="btn-primary flex-1 py-3 text-xs"
        >
          Enquire Now
        </button>
        <a
          href={buildWhatsAppUrl(settings.whatsapp_number, waMsg)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1E8A4C] px-5 py-3 text-xs font-semibold text-white"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
