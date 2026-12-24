import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  BedDouble,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Compass,
  ExternalLink,
  FileCheck2,
  Globe2,
  Heart,
  Info,
  Languages,
  MapPin,
  MessageCircle,
  Play,
  Scale,
  Shield,
  Sparkles,
  Star,
  Thermometer,
  TrainFront,
  Utensils,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import type { Destination, Review, TourPackage } from "@shared/types";
import { CATEGORY_LABELS, buildWhatsAppUrl, formatIndianPrice } from "@shared/types";
import { useSite } from "@/context/SiteContext";
import { DestinationMiniMap } from "@/components/DestinationMiniMap";
import { EnquiryForm } from "@/components/EnquiryForm";

const NAV_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "attractions", label: "Attractions" },
  { id: "packages", label: "Packages" },
  { id: "itinerary", label: "Itinerary" },
  { id: "seasons", label: "Best Time" },
  { id: "gallery", label: "Gallery" },
  { id: "stays", label: "Stays" },
  { id: "travel-info", label: "Travel Info" },
  { id: "map", label: "Map" },
  { id: "reviews", label: "Reviews" },
  { id: "faqs", label: "FAQs" },
  { id: "enquire", label: "Enquire" },
];

const WISHLIST_KEY = "coh_wishlist_destinations_v1";

export function DestinationDetailPage() {
  const { slug } = useParams();
  const { settings, openEnquiryModal } = useSite();

  const [destination, setDestination] = useState<Destination | null>(null);
  const [tours, setTours] = useState<TourPackage[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [relatedDestinations, setRelatedDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeSection, setActiveSection] = useState("overview");
  const [selectedTourIdx, setSelectedTourIdx] = useState(0);
  const [openDays, setOpenDays] = useState<number[]>([1, 2]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [compareOpen, setCompareOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [wishlisted, setWishlisted] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError("");
    setSelectedTourIdx(0);
    setOpenDays([1, 2]);
    window.scrollTo({ top: 0 });

    api
      .getDestinationBySlug(slug)
      .then((res) => {
        setDestination(res.destination);
        setTours(res.tours);
        setReviews(res.reviews || []);
        setRelatedDestinations(res.relatedDestinations || []);
        document.title =
          res.destination.seo_title ||
          `${res.destination.name} Tour Packages | COME ON HOLIDAYS`;
        try {
          const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]") as string[];
          setWishlisted(saved.includes(res.destination.slug));
        } catch {}
      })
      .catch((err) => setError(err.message || "Destination not found."))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 700);
      const offset = window.scrollY + 185;
      for (let i = NAV_SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_SECTIONS[i].id);
        if (el && el.offsetTop <= offset) {
          setActiveSection(NAV_SECTIONS[i].id);
          return;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [destination]);

  const galleryItems = useMemo(() => {
    if (!destination) return [];
    if (destination.gallery && destination.gallery.length > 0) return destination.gallery;
    return [
      { url: destination.image_url, alt: destination.name, caption: destination.name, type: "image" as const },
      ...tours.slice(0, 2).map((t) => ({ url: t.hero_image, alt: t.title, caption: t.title, type: "image" as const })),
    ];
  }, [destination, tours]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? null : (i + 1) % galleryItems.length));
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i === null ? null : (i - 1 + galleryItems.length) % galleryItems.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, galleryItems.length]);

  const toggleWishlist = () => {
    if (!destination) return;
    try {
      const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]") as string[];
      const next = saved.includes(destination.slug)
        ? saved.filter((s) => s !== destination.slug)
        : [...saved, destination.slug];
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      setWishlisted(next.includes(destination.slug));
    } catch {}
  };

  const openAIWithPrompt = (prompt: string) => {
    window.dispatchEvent(
      new CustomEvent("coh:open-assistant", {
        detail: { destination: destination?.name, prompt },
      })
    );
  };

  const pricedTours = tours.filter((t) => t.starting_price !== null && t.starting_price > 0);
  const lowestPrice = pricedTours.length
    ? Math.min(...pricedTours.map((t) => Number(t.starting_price)))
    : null;

  const activeItineraryTour = tours[selectedTourIdx] || tours[0] || null;

  // Loading Skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F4]">
        <div className="h-[68vh] animate-pulse bg-[#0B1B32]/85" />
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-8 w-64 animate-pulse rounded-xl bg-[#EAE3D5]" />
          <div className="h-4 w-full max-w-3xl animate-pulse rounded bg-[#EAE3D5]" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl bg-[#EAE3D5]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-36 text-center">
        <h1 className="font-serif text-4xl text-[#0B1B32]">Destination Not Found</h1>
        <p className="mt-3 text-sm text-[#5A6577]">{error}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/explorer" className="btn-outline-navy">World Map Explorer</Link>
          <Link to="/tours" className="btn-primary">Explore All Tours</Link>
        </div>
      </div>
    );
  }

  const seasonInfo = destination.season_info || {};
  const travelInfo = destination.travel_info || {};
  const waMsg = `Hello COME ON HOLIDAYS! I'm exploring ${destination.name} on your website and would like to plan a trip. Please share available packages and a quote.`;

  return (
    <div className="bg-[#FAF8F4] pb-24 lg:pb-12">
      {/* 1. PREMIUM DESTINATION HERO */}
      <section className="relative flex min-h-[72vh] flex-col justify-end overflow-hidden bg-[#0B1B32] pb-14 pt-32">
        <motion.img
          src={destination.image_url}
          alt={`${destination.name}, ${destination.country}`}
          initial={{ scale: 1.06, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1B32]/84 via-[#0B1B32]/42 to-[#0B1B32]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B32]/92 via-[#0B1B32]/25 to-[#0B1B32]/48" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#FAF8F4]/78">
            <Link to="/" className="hover:text-[#C8A45D]">Home</Link>
            <span>/</span>
            <Link to={`/tours?region=${destination.region}`} className="hover:text-[#C8A45D]">
              {destination.region === "india" ? "India Destinations" : "International Destinations"}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#C8A45D]">{destination.name}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-[#C8A45D]/50 bg-[#0B1B32]/55 px-3.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#C8A45D] backdrop-blur-sm">
              {destination.region === "india" ? "Domestic India" : "International"} · {destination.country}
            </span>
            <button
              type="button"
              onClick={toggleWishlist}
              aria-label={wishlisted ? "Remove from saved wishlist" : "Save destination to wishlist"}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[0.68rem] font-semibold backdrop-blur-sm transition cursor-pointer ${
                wishlisted
                  ? "border-[#C8A45D] bg-[#C8A45D] text-[#0B1B32]"
                  : "border-white/30 bg-white/10 text-white hover:border-[#C8A45D]"
              }`}
            >
              <Heart className={`h-3 w-3 ${wishlisted ? "fill-current" : ""}`} />
              {wishlisted ? "Saved" : "Save"}
            </button>
          </div>

          <h1 className="mt-4 font-serif text-5xl font-medium leading-[1.02] text-[#FAF8F4] sm:text-6xl lg:text-7xl">
            {destination.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#FAF8F4]/88 sm:text-lg">
            {destination.tagline}
          </p>

          {/* Hero Metadata Strip */}
          <div className="mt-6 flex flex-wrap gap-3 text-xs font-medium text-[#FAF8F4]">
            {destination.best_time && (
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm">
                <Calendar className="h-4 w-4 text-[#C8A45D]" /> Best Time: {destination.best_time}
              </span>
            )}
            {destination.ideal_duration && (
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm">
                <Clock className="h-4 w-4 text-[#C8A45D]" /> Avg. Duration: {destination.ideal_duration}
              </span>
            )}
            <span className="inline-flex items-center gap-2 rounded-full bg-[#C8A45D] px-4 py-2 font-bold text-[#0B1B32]">
              {lowestPrice ? formatIndianPrice(lowestPrice) : "Request a Quote"}
            </span>
          </div>

          <div className="mt-8 flex flex-wrap gap-3.5">
            <a href="#packages" className="btn-gold">
              Explore Packages
              <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#enquire" className="btn-outline-light">
              Plan My Trip
            </a>
            <Link
              to={`/budget-planner?destination=${encodeURIComponent(destination.name)}&region=${destination.region}`}
              className="btn-outline-light"
            >
              <Calculator className="h-4 w-4 text-[#C8A45D]" />
              Estimate Budget
            </Link>
          </div>
        </div>
      </section>

      {/* 2. STICKY DESTINATION SUB-NAV */}
      <div className="sticky top-[68px] z-30 border-b border-[#E6DFD2] bg-[#FAF8F4]/96 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
          {NAV_SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              onClick={() => setActiveSection(sec.id)}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeSection === sec.id
                  ? "bg-[#0B1B32] text-[#FAF8F4]"
                  : "text-[#5A6577] hover:bg-[#EAE3D5] hover:text-[#0B1B32]"
              }`}
            >
              {sec.label}
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-14 sm:px-6 lg:px-8">
        {/* 3. DESTINATION OVERVIEW */}
        <section id="overview" className="scroll-mt-32 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="eyebrow">Destination Overview</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
              Discover {destination.name}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#1C2431]">
              {destination.description}
            </p>
            {destination.overview_extended && (
              <p className="mt-4 text-[0.95rem] leading-relaxed text-[#5A6577]">
                {destination.overview_extended}
              </p>
            )}

            {destination.highlights.length > 0 && (
              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {destination.highlights.map((h) => (
                  <div
                    key={h}
                    className="flex items-center gap-3 rounded-2xl border border-[#E6DFD2] bg-white px-4 py-3.5 text-sm font-medium text-[#0B1B32] shadow-xs"
                  >
                    <Check className="h-4 w-4 shrink-0 text-[#9A7734]" />
                    {h}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AI Travel Assistant Context Card */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl border border-[#C8A45D]/45 bg-[#0B1B32] p-6 text-[#FAF8F4] shadow-xl">
              <div className="flex items-center gap-2.5 text-[#C8A45D]">
                <Sparkles className="h-5 w-5" />
                <span className="text-[0.68rem] font-bold uppercase tracking-[0.18em]">
                  AI Travel Concierge
                </span>
              </div>
              <h3 className="mt-2 font-serif text-2xl font-semibold">
                Ask About {destination.name}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#FAF8F4]/78">
                Our assistant knows {destination.name}&apos;s live packages, attractions, seasons, and travel tips.
              </p>
              <div className="mt-4 space-y-2">
                {[
                  `What is the best time to visit ${destination.name}?`,
                  `How much does a ${destination.name} trip cost?`,
                  `Which package is suitable for a family?`,
                  `Can you create a ${destination.ideal_duration || "7-day"} itinerary for ${destination.name}?`,
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => openAIWithPrompt(q)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-left text-xs text-[#FAF8F4]/90 transition hover:border-[#C8A45D] hover:bg-[#C8A45D]/15 cursor-pointer"
                  >
                    <span>{q}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#C8A45D]" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. POPULAR ATTRACTIONS */}
        {destination.attractions && destination.attractions.length > 0 && (
          <section id="attractions" className="scroll-mt-32">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Signature Sights</p>
                <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
                  Popular Attractions in {destination.name}
                </h2>
              </div>
              <a href="#map" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7734] hover:underline">
                View on Interactive Map <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {destination.attractions.map((attr) => (
                <article
                  key={attr.name}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6DFD2] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#EAE3D5]">
                    <img
                      src={attr.image_url || destination.image_url}
                      alt={`${attr.name}, ${attr.location}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-1.5 inline-flex items-center gap-1 text-[0.7rem] font-semibold uppercase tracking-wider text-[#9A7734]">
                      <MapPin className="h-3 w-3" /> {attr.location}
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-[#0B1B32]">{attr.name}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#5A6577]">{attr.description}</p>
                    {attr.why_visit && (
                      <p className="mt-auto border-t border-[#EFEAE0] pt-3.5 mt-4 text-[0.74rem] text-[#1C2431]">
                        <strong className="text-[#9A7734]">Why visit:</strong> {attr.why_visit}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 5. AVAILABLE TOUR PACKAGES */}
        <section id="packages" className="scroll-mt-32 rounded-3xl border border-[#E6DFD2] bg-[#F2EDE3]/70 p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Curated Itineraries</p>
              <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
                {destination.name} Tour Packages
              </h2>
            </div>
            {tours.length >= 2 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="btn-outline-navy bg-white text-xs"
              >
                <Scale className="h-3.5 w-3.5 text-[#9A7734]" />
                Compare Packages ({tours.length})
              </button>
            )}
          </div>

          {tours.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {tours.map((t) => (
                <article
                  key={t.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-[#E6DFD2] bg-white shadow-sm md:flex-row"
                >
                  <Link to={`/tours/${t.slug}`} className="relative block md:w-5/12 min-h-[220px] overflow-hidden bg-[#EAE3D5]">
                    <img src={t.hero_image} alt={t.title} loading="lazy" className="h-full w-full object-cover transition duration-700 hover:scale-105" />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-[#0B1B32]/85 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-[#FAF8F4]">
                      {t.duration_label}
                    </span>
                  </Link>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap gap-1.5">
                      {t.categories.slice(0, 2).map((c) => (
                        <span key={c} className="rounded-full bg-[#F2EDE3] px-2.5 py-0.5 text-[0.64rem] font-semibold text-[#9A7734]">
                          {CATEGORY_LABELS[c] || c}
                        </span>
                      ))}
                    </div>
                    <Link to={`/tours/${t.slug}`}>
                      <h3 className="mt-2 font-serif text-2xl font-semibold text-[#0B1B32] hover:text-[#9A7734]">
                        {t.title}
                      </h3>
                    </Link>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5A6577]">{t.short_description}</p>

                    <div className="mt-3 space-y-1.5 text-[0.72rem] text-[#1C2431]">
                      {t.meals_info && (
                        <p className="flex items-start gap-2"><Utensils className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A7734]" /><span className="line-clamp-1">{t.meals_info}</span></p>
                      )}
                      {t.accommodation_info && (
                        <p className="flex items-start gap-2"><BedDouble className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A7734]" /><span className="line-clamp-1">{t.accommodation_info}</span></p>
                      )}
                      <p className="flex items-start gap-2"><Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A7734]" /><span className="line-clamp-1">{t.departure_city}</span></p>
                    </div>

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-[#EFEAE0] pt-4 mt-5">
                      <div>
                        <span className="block text-[0.62rem] font-bold uppercase tracking-wider text-[#5A6577]">Package Tariff</span>
                        <span className="text-base font-bold text-[#0B1B32]">{formatIndianPrice(t.starting_price, t.currency)}</span>
                      </div>
                      <div className="flex gap-2">
                        <Link to={`/tours/${t.slug}`} className="btn-outline-navy px-3.5 py-2 text-xs">
                          View Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEnquiryModal({ destination: destination.name, tourId: t.id, tourTitle: t.title })}
                          className="btn-primary px-4 py-2 text-xs"
                        >
                          Enquire Now
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-[#E6DFD2] bg-white p-10 text-center">
              <Compass className="mx-auto h-10 w-10 text-[#9A7734]" />
              <h3 className="mt-3 font-serif text-3xl text-[#0B1B32]">Bespoke {destination.name} Journeys</h3>
              <p className="mx-auto mt-2 max-w-xl text-sm text-[#5A6577]">
                We craft fully customized {destination.name} itineraries from Latur, Pune, Mumbai, and Hyderabad tailored to your dates, preferred hotel category, and budget.
              </p>
              <a href="#enquire" className="btn-primary mt-6">Request Custom {destination.name} Quote</a>
            </div>
          )}
        </section>

        {/* 6. DETAILED DAY-WISE ITINERARY */}
        {activeItineraryTour && activeItineraryTour.itinerary && activeItineraryTour.itinerary.length > 0 && (
          <section id="itinerary" className="scroll-mt-32 rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Sample Day-Wise Plan</p>
                <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32]">
                  {activeItineraryTour.title} Itinerary
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {tours.length > 1 && (
                  <select
                    value={selectedTourIdx}
                    onChange={(e) => {
                      setSelectedTourIdx(Number(e.target.value));
                      setOpenDays([1, 2]);
                    }}
                    className="rounded-full border border-[#DED6C6] bg-[#FAF8F4] px-4 py-1.5 text-xs font-semibold text-[#0B1B32]"
                  >
                    {tours.map((t, i) => (
                      <option key={t.id} value={i}>{t.title}</option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => setOpenDays(activeItineraryTour.itinerary!.map((d) => d.day_number))}
                  className="rounded-full border border-[#DED6C6] px-3.5 py-1.5 text-xs font-semibold text-[#0B1B32] cursor-pointer"
                >
                  Expand All
                </button>
                <button
                  type="button"
                  onClick={() => setOpenDays([])}
                  className="rounded-full border border-[#DED6C6] px-3.5 py-1.5 text-xs font-semibold text-[#5A6577] cursor-pointer"
                >
                  Collapse
                </button>
              </div>
            </div>

            <div className="relative mt-8 space-y-3.5 before:absolute before:bottom-6 before:left-[19px] before:top-6 before:w-[2px] before:bg-[#E6DFD2]">
              {activeItineraryTour.itinerary.map((day) => {
                const isOpen = openDays.includes(day.day_number);
                return (
                  <div key={day.day_number} className="relative pl-12">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenDays((prev) =>
                          prev.includes(day.day_number) ? prev.filter((d) => d !== day.day_number) : [...prev, day.day_number]
                        )
                      }
                      className={`absolute left-0 top-2.5 flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-bold transition cursor-pointer ${
                        isOpen ? "border-[#C8A45D] bg-[#0B1B32] text-[#C8A45D]" : "border-[#E6DFD2] bg-white text-[#0B1B32]"
                      }`}
                    >
                      D{day.day_number}
                    </button>
                    <div className="overflow-hidden rounded-2xl border border-[#E6DFD2] bg-[#FAF8F4]/60">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDays((prev) =>
                            prev.includes(day.day_number) ? prev.filter((d) => d !== day.day_number) : [...prev, day.day_number]
                          )
                        }
                        className="flex w-full items-center justify-between gap-4 p-4 text-left cursor-pointer"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-[0.68rem]">
                            <span className="font-bold uppercase tracking-wider text-[#9A7734]">Day {day.day_number}</span>
                            {day.overnight_city && <span className="text-[#5A6577]">· Overnight: {day.overnight_city}</span>}
                            {day.meals?.length > 0 && (
                              <span className="rounded-full bg-[#0B1B32]/8 px-2 py-0.5 font-bold text-[#0B1B32]">
                                {day.meals.join(" · ")}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1 font-serif text-xl font-semibold text-[#0B1B32]">{day.title}</h3>
                        </div>
                        <ChevronDown className={`h-4 w-4 shrink-0 text-[#9A7734] transition ${isOpen ? "rotate-180" : ""}`} />
                      </button>
                      {isOpen && (
                        <div className="border-t border-[#E6DFD2]/70 bg-white px-4 py-3.5 text-sm leading-relaxed text-[#5A6577]">
                          {day.description}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF8F4] p-4 text-xs text-[#5A6577]">
              <span>This is a live reference itinerary from our database. Dates, hotels &amp; meal plans are confirmed in your official quote.</span>
              <Link to={`/tours/${activeItineraryTour.slug}`} className="inline-flex items-center gap-1 font-bold text-[#0B1B32] hover:text-[#9A7734]">
                Full Tour Page &amp; PDF <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        )}

        {/* 7. BEST TIME TO VISIT */}
        <section id="seasons" className="scroll-mt-32">
          <p className="eyebrow">Seasonal Planning</p>
          <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
            Best Time to Visit {destination.name}
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-[#5A6577]">
            {seasonInfo.weather_summary || `Plan your ${destination.name} visit around ideal weather and comfortable sightseeing seasons.`}
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Calendar, label: "Best Months", val: seasonInfo.best_months || destination.best_time || "Year-round" },
              { icon: Thermometer, label: "Typical Temp.", val: seasonInfo.temperature_range || "Check seasonal forecast" },
              { icon: Star, label: "Peak Season", val: seasonInfo.peak_season || "School holidays & winter" },
              { icon: Clock, label: "Recommended Stay", val: seasonInfo.recommended_duration || destination.ideal_duration || "5–7 Days" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-[#E6DFD2] bg-white p-5 shadow-xs">
                <item.icon className="h-5 w-5 text-[#9A7734]" />
                <p className="mt-3 text-[0.66rem] font-bold uppercase tracking-wider text-[#5A6577]">{item.label}</p>
                <p className="mt-1 text-sm font-semibold text-[#0B1B32]">{item.val}</p>
              </div>
            ))}
          </div>

          {seasonInfo.seasons && seasonInfo.seasons.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {seasonInfo.seasons.map((s) => (
                <div key={s.name} className="rounded-2xl border border-[#E6DFD2] bg-[#FAF8F4] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-xl font-semibold text-[#0B1B32]">{s.name}</h3>
                    <span className="rounded-full bg-[#0B1B32] px-2.5 py-0.5 text-[0.64rem] font-semibold text-[#C8A45D]">
                      {s.months}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-[#9A7734]">{s.temp}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#5A6577]">{s.note}</p>
                </div>
              ))}
            </div>
          )}

          {seasonInfo.off_season && (
            <p className="mt-4 rounded-xl border border-[#C8A45D]/35 bg-[#C8A45D]/10 px-4 py-3 text-xs text-[#0B1B32]">
              <strong>Off-season tip:</strong> {seasonInfo.off_season}
            </p>
          )}
        </section>

        {/* 8. PHOTO & VIDEO GALLERY */}
        {galleryItems.length > 0 && (
          <section id="gallery" className="scroll-mt-32">
            <p className="eyebrow">Visual Inspiration</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
              {destination.name} Gallery
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {galleryItems.map((item, idx) => (
                <button
                  key={`${item.url}-${idx}`}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className={`group relative overflow-hidden rounded-2xl bg-[#0B1B32] text-left cursor-pointer ${
                    idx === 0 ? "sm:col-span-2 aspect-[16/9]" : "aspect-[4/3]"
                  }`}
                >
                  <img
                    src={item.type === "video" ? item.poster_url || destination.image_url : item.url}
                    alt={item.alt || destination.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B32]/80 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
                  {item.type === "video" && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C8A45D] text-[#0B1B32] shadow-xl">
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      </span>
                    </span>
                  )}
                  {item.caption && (
                    <p className="absolute bottom-3.5 left-4 right-4 font-serif text-lg text-[#FAF8F4]">
                      {item.caption}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 9. HOTELS & ACCOMMODATION */}
        {destination.hotels && destination.hotels.length > 0 && (
          <section id="stays" className="scroll-mt-32">
            <p className="eyebrow">Stays &amp; Comfort</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
              Accommodation Options
            </h2>
            <p className="mt-2 text-xs text-[#5A6577]">
              Representative stay categories curated for {destination.name}. Exact confirmed hotel names, availability &amp; ratings are shared inside your official quotation.
            </p>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {destination.hotels.map((h) => (
                <div key={h.name} className="overflow-hidden rounded-3xl border border-[#E6DFD2] bg-white shadow-sm">
                  {h.image_url && (
                    <div className="aspect-[16/9] overflow-hidden bg-[#EAE3D5]">
                      <img src={h.image_url} alt={h.name} loading="lazy" className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="p-6">
                    <span className="rounded-full bg-[#F2EDE3] px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-[#9A7734]">
                      {h.category}
                    </span>
                    <h3 className="mt-2 font-serif text-2xl font-semibold text-[#0B1B32]">{h.name}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5A6577]">
                      <MapPin className="h-3.5 w-3.5 text-[#9A7734]" /> {h.location}
                    </p>
                    {h.meal_plan && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#1C2431]">
                        <Utensils className="h-3.5 w-3.5 text-[#9A7734]" /> Meal plan: {h.meal_plan}
                      </p>
                    )}
                    {h.facilities?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {h.facilities.map((f) => (
                          <span key={f} className="rounded-full border border-[#E6DFD2] px-2.5 py-0.5 text-[0.68rem] text-[#5A6577]">
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                    {h.note && <p className="mt-3 border-t border-[#EFEAE0] pt-3 text-[0.72rem] text-[#5A6577]">{h.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 10. PRACTICAL TRAVEL INFORMATION */}
        <section id="travel-info" className="scroll-mt-32 rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm sm:p-10">
          <p className="eyebrow">Essential Guide</p>
          <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32]">
            Travel Information for {destination.name}
          </h2>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-800">
            <Info className="h-3.5 w-3.5 shrink-0" />
            Visa, entry &amp; health guidelines can change—always verify current official guidance before departure.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: FileCheck2, label: "Visa Requirements", text: travelInfo.visa },
              { icon: Globe2, label: "Passport / ID", text: travelInfo.passport },
              { icon: Coins, label: "Currency", text: travelInfo.currency },
              { icon: TrainFront, label: "Local Transport", text: travelInfo.local_transport },
              { icon: Languages, label: "Language", text: travelInfo.language },
              { icon: Shield, label: "Travel Insurance", text: travelInfo.insurance },
            ]
              .filter((x) => x.text)
              .map((item) => (
                <div key={item.label} className="rounded-2xl border border-[#EFEAE0] bg-[#FAF8F4] p-5">
                  <div className="flex items-center gap-2 text-[#9A7734]">
                    <item.icon className="h-4 w-4" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1B32]">{item.label}</h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#5A6577]">{item.text}</p>
                </div>
              ))}
          </div>

          {(travelInfo.customs || (travelInfo.tips && travelInfo.tips.length > 0)) && (
            <div className="mt-6 grid grid-cols-1 gap-5 rounded-2xl bg-[#0B1B32] p-6 text-[#FAF8F4] md:grid-cols-2">
              {travelInfo.customs && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#C8A45D]">Local Customs &amp; Etiquette</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#FAF8F4]/80">{travelInfo.customs}</p>
                </div>
              )}
              {travelInfo.tips && travelInfo.tips.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#C8A45D]">Helpful Travel Tips</h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#FAF8F4]/82">
                    {travelInfo.tips.map((tip) => (
                      <li key={tip} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A45D]" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 11. INTERACTIVE DESTINATION MAP */}
        <section id="map" className="scroll-mt-32">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Explore Geographically</p>
              <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
                Interactive {destination.name} Map
              </h2>
            </div>
            <Link to="/explorer" className="text-xs font-semibold text-[#9A7734] hover:underline">
              Open Full World Map Explorer →
            </Link>
          </div>
          <div className="mt-6">
            <DestinationMiniMap
              name={destination.name}
              region={destination.region}
              centerCoords={destination.map_coords}
              attractions={destination.attractions || []}
            />
          </div>
        </section>

        {/* 12. DESTINATION-SPECIFIC REVIEWS */}
        <section id="reviews" className="scroll-mt-32">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Verified Google Reviews</p>
              <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
                Traveller Feedback
              </h2>
            </div>
            <a href={settings.google_reviews_url} target="_blank" rel="noreferrer" className="btn-outline-navy text-xs">
              <Award className="h-3.5 w-3.5 text-[#9A7734]" />
              {settings.google_rating}/5 ({settings.google_review_count}+ Reviews)
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {reviews.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((r) => (
                <article key={r.id} className="rounded-2xl border border-[#E6DFD2] bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5 text-[#C8A45D]">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="rounded-full bg-[#F2EDE3] px-2.5 py-0.5 text-[0.65rem] font-bold text-[#0B1B32]">
                      {r.source}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#1C2431]">“{r.comment}”</p>
                  <p className="mt-4 border-t border-[#EFEAE0] pt-3 font-serif text-lg font-semibold text-[#0B1B32]">
                    {r.customer_name}
                  </p>
                  <p className="text-xs text-[#5A6577]">{[r.trip_label, r.review_date].filter(Boolean).join(" · ")}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-[#E6DFD2] bg-white p-7 text-sm text-[#5A6577]">
              We haven&apos;t tagged individual {destination.name} reviews here yet—read all <strong>{settings.google_review_count}+ verified Google reviews</strong> ({settings.google_rating}/5 rating) directly on Google to hear from COME ON HOLIDAYS travellers.
            </div>
          )}
        </section>

        {/* 13. FAQS */}
        {destination.faqs && destination.faqs.length > 0 && (
          <section id="faqs" className="scroll-mt-32 rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm sm:p-8">
            <p className="eyebrow">Questions Answered</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32]">
              {destination.name} FAQs
            </h2>
            <div className="mt-6 divide-y divide-[#EFEAE0]">
              {destination.faqs.map((faq, i) => (
                <div key={i} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="flex w-full items-center justify-between gap-4 text-left font-semibold text-[#0B1B32] cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-[#9A7734] transition ${openFaq === i ? "rotate-180" : ""}`} />
                  </button>
                  {openFaq === i && (
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5A6577]">{faq.answer}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 14. ENQUIRY & BOOKING SECTION */}
        <section id="enquire" className="scroll-mt-32 overflow-hidden rounded-[2rem] bg-[#0B1B32] shadow-2xl lg:grid lg:grid-cols-12">
          <div className="flex flex-col justify-between p-8 text-[#FAF8F4] sm:p-10 lg:col-span-5">
            <div>
              <p className="eyebrow-light">Ready To Travel?</p>
              <h2 className="mt-2 font-serif text-4xl font-medium leading-tight sm:text-5xl">
                Plan Your {destination.name} Holiday
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#FAF8F4]/78">
                Share your dates, travellers, and hotel preferences. Our Latur team sends an itemized quotation with zero hidden costs.
              </p>
            </div>
            <div className="mt-8 space-y-3 border-t border-white/10 pt-6 text-xs text-[#FAF8F4]/80">
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#C8A45D]" /> {settings.address}</p>
              <p className="flex items-center gap-2"><Star className="h-4 w-4 text-[#C8A45D]" /> {settings.google_rating}/5 · {settings.years_experience}+ years experience</p>
            </div>
          </div>
          <div className="bg-[#13294B]/70 p-8 sm:p-10 lg:col-span-7">
            <EnquiryForm
              defaultDestination={destination.name}
              tourId={tours[0]?.id ?? null}
              tourTitle={tours[0]?.title}
              source={`destination_${destination.slug}`}
              dark
              submitLabel={`Get My ${destination.name} Plan`}
            />
          </div>
        </section>

        {/* 15. RELATED DESTINATIONS */}
        {relatedDestinations.length > 0 && (
          <section className="border-t border-[#E6DFD2] pt-14">
            <div className="flex items-end justify-between">
              <div>
                <p className="eyebrow">Keep Exploring</p>
                <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32]">
                  Related Destinations
                </h2>
              </div>
              <Link to="/" className="hidden items-center gap-1 text-xs font-semibold text-[#9A7734] hover:underline sm:inline-flex">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedDestinations.map((rd) => (
                <Link
                  key={rd.id}
                  to={`/destinations/${rd.slug}`}
                  className="group relative flex h-72 flex-col justify-end overflow-hidden rounded-2xl bg-[#0B1B32] shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <img
                    src={rd.image_url}
                    alt={rd.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B32]/90 via-[#0B1B32]/25 to-transparent" />
                  <div className="relative z-10 p-5">
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#C8A45D]">{rd.country}</p>
                    <h3 className="mt-1 font-serif text-3xl font-semibold text-[#FAF8F4]">{rd.name}</h3>
                    <p className="mt-1 line-clamp-1 text-xs text-[#FAF8F4]/78">{rd.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Compare Packages Modal */}
      <AnimatePresence>
        {compareOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCompareOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B1B32]/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] w-full max-w-4xl overflow-auto rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-serif text-3xl font-semibold text-[#0B1B32]">Compare {destination.name} Packages</h3>
                <button type="button" onClick={() => setCompareOpen(false)} className="rounded-full p-2 hover:bg-[#F2EDE3] cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="border-b border-[#E6DFD2] bg-[#FAF8F4] text-[#0B1B32]">
                    <tr>
                      <th className="p-3 font-bold uppercase tracking-wider">Feature</th>
                      {tours.map((t) => (
                        <th key={t.id} className="p-3 font-serif text-lg font-semibold">{t.title}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEAE0]">
                    <tr>
                      <td className="p-3 font-semibold text-[#5A6577]">Duration</td>
                      {tours.map((t) => <td key={t.id} className="p-3">{t.duration_label}</td>)}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#5A6577]">Tariff</td>
                      {tours.map((t) => <td key={t.id} className="p-3 font-bold text-[#0B1B32]">{formatIndianPrice(t.starting_price, t.currency)}</td>)}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#5A6577]">Departure</td>
                      {tours.map((t) => <td key={t.id} className="p-3">{t.departure_city}</td>)}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#5A6577]">Meals</td>
                      {tours.map((t) => <td key={t.id} className="p-3">{t.meals_info || "Per quote"}</td>)}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#5A6577]">Action</td>
                      {tours.map((t) => (
                        <td key={t.id} className="p-3">
                          <Link to={`/tours/${t.slug}`} onClick={() => setCompareOpen(false)} className="btn-primary px-4 py-2 text-[0.7rem]">
                            View Details
                          </Link>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gallery Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && galleryItems[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-[#0B1B32]/92 p-4 backdrop-blur-md"
          >
            <button type="button" onClick={() => setLightboxIdx(null)} aria-label="Close lightbox" className="absolute right-5 top-5 rounded-full border border-white/25 p-2.5 text-white hover:bg-white/10 cursor-pointer">
              <X className="h-5 w-5" />
            </button>
            {galleryItems.length > 1 && (
              <>
                <button type="button" onClick={(e) => { e.stopPropagation(); setLightboxIdx((lightboxIdx - 1 + galleryItems.length) % galleryItems.length); }} className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-[#0B1B32]/60 p-2.5 text-white cursor-pointer">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); setLightboxIdx((lightboxIdx + 1) % galleryItems.length); }} className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-[#0B1B32]/60 p-2.5 text-white cursor-pointer">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            <div className="max-w-4xl text-center" onClick={(e) => e.stopPropagation()}>
              {galleryItems[lightboxIdx].type === "video" ? (
                <video src={galleryItems[lightboxIdx].url} controls autoPlay className="max-h-[76vh] rounded-2xl shadow-2xl" />
              ) : (
                <img src={galleryItems[lightboxIdx].url} alt={galleryItems[lightboxIdx].alt} className="mx-auto max-h-[76vh] rounded-2xl shadow-2xl" />
              )}
              {galleryItems[lightboxIdx].caption && (
                <p className="mt-3 font-serif text-2xl text-[#FAF8F4]">{galleryItems[lightboxIdx].caption}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Back to top */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="fixed bottom-20 left-4 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C8A45D]/50 bg-[#0B1B32]/90 text-[#C8A45D] shadow-lg backdrop-blur transition hover:bg-[#0B1B32] lg:bottom-5 cursor-pointer"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Sticky Mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-[#E6DFD2] bg-[#FAF8F4]/96 px-4 py-3 shadow-[0_-10px_28px_-14px_rgba(11,27,50,0.2)] backdrop-blur-md lg:hidden">
        <a href="#enquire" className="btn-primary flex-1 py-2.5 text-xs">Plan {destination.name}</a>
        <a href={buildWhatsAppUrl(settings.whatsapp_number, waMsg)} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1E8A4C] px-4 py-2.5 text-xs font-semibold text-white">
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
      </div>
    </div>
  );
}
