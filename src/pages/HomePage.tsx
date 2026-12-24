import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Award,
  BedDouble,
  Calculator,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Globe2,
  Headphones,
  MapPin,
  Search,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { useSite } from "@/context/SiteContext";
import { api } from "@/lib/api";
import type { GalleryItem, Review } from "@shared/types";
import { AnimatedCounter, FadeIn } from "@/components/MotionPrimitives";
import { TourCard } from "@/components/TourCard";
import { EnquiryForm } from "@/components/EnquiryForm";

const HERO_SLIDES = [
  {
    id: "switzerland",
    label: "Switzerland",
    src: "/images/hero-switzerland.jpg",
    alt: "Snow-covered Swiss Alps reflecting over a calm turquoise alpine lake at golden hour",
    position: "object-[60%_45%] sm:object-[55%_45%] lg:object-center",
  },
  {
    id: "bali",
    label: "Bali",
    src: "/images/hero-bali.jpg",
    alt: "Lush Bali limestone cliffs, tropical palms, and turquoise ocean cove at sunset",
    position: "object-[62%_45%] sm:object-[58%_45%] lg:object-center",
  },
  {
    id: "dubai",
    label: "Dubai",
    src: "/images/hero-dubai.jpg",
    alt: "Downtown Dubai skyline with Burj Khalifa illuminated by warm golden-hour sunset light",
    position: "object-[58%_42%] sm:object-[54%_42%] lg:object-center",
  },
] as const;

const PACKAGE_FILTERS = [
  { id: "all", label: "All Tours" },
  { id: "domestic", label: "Domestic" },
  { id: "international", label: "International" },
  { id: "group", label: "Group Tours" },
  { id: "family", label: "Family Holidays" },
  { id: "honeymoon", label: "Honeymoon" },
  { id: "adventure", label: "Adventure" },
  { id: "customized", label: "Customized Tours" },
];

const TRENDING_INTL_CARDS = [
  {
    name: "Switzerland",
    sub: "Alps, Lucerne & Jungfrau",
    image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
    to: "/destinations/switzerland",
    tall: true,
  },
  {
    name: "Paris",
    sub: "Eiffel Tower & Seine",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
    to: "/tours/europe",
  },
  {
    name: "Italy",
    sub: "Venice Canals & Rome",
    image: "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=1200&q=80",
    to: "/tours/europe",
  },
  {
    name: "London",
    sub: "Thames & Royal Heritage",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    to: "/tours/europe",
  },
  {
    name: "Dubai",
    sub: "Skylines & Golden Dunes",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    to: "/destinations/dubai",
  },
  {
    name: "Singapore",
    sub: "Gardens & Sentosa Fun",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    to: "/destinations/singapore",
  },
  {
    name: "Bali",
    sub: "Villas & Sacred Temples",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    to: "/destinations/bali",
  },
  {
    name: "Japan",
    sub: "Mt. Fuji & Kyoto Streets",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    to: "/destinations/japan",
  },
];

const INDIA_EXPERIENCES = [
  { name: "Kashmir", slug: "kashmir", tagline: "Dal Lake & Alpine Valleys", image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80" },
  { name: "Himachal", slug: "himachal-pradesh", tagline: "Shimla, Manali & Pine Peaks", image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80" },
  { name: "Kerala", slug: "kerala", tagline: "Backwaters & Tea Estates", image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80" },
  { name: "Rajasthan", slug: "rajasthan", tagline: "Royal Forts & Palaces", image: "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80" },
  { name: "Uttarakhand", slug: "uttarakhand", tagline: "Lakes, Forests & Sacred Rivers", image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80" },
  { name: "North East India", slug: "meghalaya", tagline: "Waterfalls & Living Bridges", image: "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=1200&q=80" },
  { name: "Goa", slug: "goa", tagline: "Golden Coasts & Heritage", image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80" },
];

const TRAVEL_STYLES = [
  { title: "Family Holidays", desc: "Unhurried itineraries, family rooms & joyful pacing for every generation.", image: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1000&q=80", to: "/tours?category=family" },
  { title: "Honeymoon Holidays", desc: "Private villas, scenic retreats & romantic moments curated just for two.", image: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1000&q=80", to: "/tours?category=honeymoon" },
  { title: "Group Adventures", desc: "Shared departures, lively camaraderie & smooth end-to-end management.", image: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=1000&q=80", to: "/group-tours" },
  { title: "Senior Citizen Tours", desc: "Comfortable transport, thoughtful rest stops & caring on-trip support.", image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1000&q=80", to: "/tours?category=senior" },
  { title: "Corporate Travel", desc: "Seamless offsites, dealer meets, conferences & executive incentives.", image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80", to: "/tours?category=corporate" },
  { title: "Student Tours", desc: "Educational excursions, campus visits & memorable college expeditions.", image: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=1000&q=80", to: "/tours?category=student" },
  { title: "Customized Holidays", desc: "Tailor-made routes designed around your dates, hotels & travel wishlist.", image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=80", to: "/custom-holidays" },
];

export function HomePage() {
  const { settings, destinations, tours } = useSite();
  const navigate = useNavigate();

  // Hero slideshow state (exact 6s interval, 1.5s crossfade, smooth hover pause/resume)
  const SLIDE_INTERVAL_MS = 6000;
  const CROSSFADE_MS = 1500;
  const [activeSlide, setActiveSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState<number | null>(null);
  const [heroPaused, setHeroPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const remainingRef = useRef(SLIDE_INTERVAL_MS);
  const startedAtRef = useRef(Date.now());
  const fadeTimerRef = useRef<number | null>(null);
  const activeSlideRef = useRef(0);
  activeSlideRef.current = activeSlide;

  const goToSlide = (targetIdx: number) => {
    const cur = activeSlideRef.current;
    if (targetIdx === cur) return;
    setPrevSlide(cur);
    setActiveSlide(targetIdx);
    activeSlideRef.current = targetIdx;
    if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    fadeTimerRef.current = window.setTimeout(() => setPrevSlide(null), CROSSFADE_MS + 100);
    remainingRef.current = SLIDE_INTERVAL_MS;
    startedAtRef.current = Date.now();
  };

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    setReducedMotion(mq.matches);
    const onChange = (ev: MediaQueryListEvent) => setReducedMotion(ev.matches);
    mq.addEventListener?.("change", onChange);
    return () => {
      mq.removeEventListener?.("change", onChange);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  // Preload next slide proactively
  useEffect(() => {
    const nextIdx = (activeSlide + 1) % HERO_SLIDES.length;
    const preloader = new Image();
    preloader.src = HERO_SLIDES[nextIdx].src;
  }, [activeSlide]);

  // Smooth auto-advance timer with pause & resume of remaining display duration
  useEffect(() => {
    if (reducedMotion || heroPaused) return;
    let completed = false;
    startedAtRef.current = Date.now();
    const wait = Math.max(250, remainingRef.current);
    const timer = window.setTimeout(() => {
      completed = true;
      remainingRef.current = SLIDE_INTERVAL_MS;
      goToSlide((activeSlide + 1) % HERO_SLIDES.length);
    }, wait);
    return () => {
      window.clearTimeout(timer);
      if (!completed && heroPaused) {
        const elapsed = Date.now() - startedAtRef.current;
        remainingRef.current = Math.max(250, wait - elapsed);
      }
    };
  }, [heroPaused, reducedMotion, activeSlide]);

  const handleHeroMouseEnter = () => {
    if (window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(250, remainingRef.current - elapsed);
      setHeroPaused(true);
    }
  };
  const handleHeroMouseLeave = () => {
    startedAtRef.current = Date.now();
    setHeroPaused(false);
  };

  // Hero search state
  const [heroSearch, setHeroSearch] = useState({
    destination: "",
    departure: "Latur",
    date: "",
    travellers: "2",
  });

  // Destination region tab
  const [destTab, setDestTab] = useState<"india" | "international">("india");

  // Package category filter
  const [activeFilter, setActiveFilter] = useState("all");

  // Reviews & gallery from live API
  const [reviews, setReviews] = useState<Review[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [galleryFilter, setGalleryFilter] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    document.title = "COME ON HOLIDAYS | Premier Travel Agency in Latur — India & International Tours";
    api.getReviews(true).then(setReviews).catch(() => {});
    api.getGallery().then(setGallery).catch(() => {});
  }, []);

  const displayedDestinations = destinations.filter((d) => d.region === destTab);

  const filteredTours = tours
    .filter((t) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "domestic") return t.region === "india";
      if (activeFilter === "international") return t.region === "international";
      return t.categories.includes(activeFilter as any);
    })
    .slice(0, 6);

  const filteredGallery = galleryFilter === "all" ? gallery : gallery.filter((g) => g.category === galleryFilter);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroSearch.destination.trim()) params.set("q", heroSearch.destination.trim());
    if (heroSearch.departure.trim()) params.set("from", heroSearch.departure.trim());
    if (heroSearch.date) params.set("date", heroSearch.date);
    if (heroSearch.travellers) params.set("travellers", heroSearch.travellers);
    navigate(`/tours?${params.toString()}`);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") setLightboxIndex((i) => (i === null ? null : (i + 1) % filteredGallery.length));
      if (e.key === "ArrowLeft") setLightboxIndex((i) => (i === null ? null : (i - 1 + filteredGallery.length) % filteredGallery.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, filteredGallery.length]);

  return (
    <div className="bg-[#FAF8F4]">
      {/* SECTION 2: HERO */}
      <section
        className="relative flex min-h-[96vh] flex-col justify-end overflow-hidden bg-[#0B1B32] pb-12 pt-32 sm:pb-14"
        onMouseEnter={handleHeroMouseEnter}
        onMouseLeave={handleHeroMouseLeave}
      >
        {/* Crossfading Ken Burns Background Slides (exact 1.5s opacity crossfade, zero snap-back flicker) */}
        <div className="absolute inset-0 overflow-hidden bg-[#0B1B32]" aria-hidden="true">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeSlide;
            const isLeaving = idx === prevSlide;
            const shouldZoom = (isActive || isLeaving) && !reducedMotion;
            return (
              <div
                key={slide.id}
                style={{
                  transitionDuration: reducedMotion ? "0ms" : `${CROSSFADE_MS}ms`,
                }}
                className={`absolute inset-0 transition-opacity ease-in-out ${
                  isActive ? "z-[2] opacity-100" : isLeaving ? "z-[1] opacity-0" : "z-0 opacity-0"
                }`}
              >
                <img
                  src={slide.src}
                  alt={slide.alt}
                  loading="eager"
                  decoding={idx === 0 ? "sync" : "async"}
                  fetchPriority={idx === 0 ? "high" : "low"}
                  className={`h-full w-full object-cover ${slide.position} ${
                    shouldZoom ? "hero-ken-burns" : ""
                  } ${heroPaused && isActive ? "hero-ken-burns-paused" : ""}`}
                />
              </div>
            );
          })}
        </div>

        {/* Consistent dark navy gradient overlay for flawless readability across all slides */}
        <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-r from-[#0B1B32]/82 via-[#0B1B32]/42 to-[#0B1B32]/14" />
        <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-[#0B1B32]/92 via-[#0B1B32]/24 to-[#0B1B32]/48" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <p className="eyebrow-light mb-4 inline-flex items-center gap-2 rounded-full border border-[#C8A45D]/45 bg-[#0B1B32]/45 px-4 py-1.5 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#C8A45D]" />
              {settings.years_experience}+ Years · Signal, Latur · {settings.google_rating}/5 Google Rating
            </p>
            <h1 className="font-serif text-[2.85rem] font-medium leading-[1.03] tracking-tight text-[#FAF8F4] drop-shadow-[0_4px_24px_rgba(11,27,50,0.45)] sm:text-6xl lg:text-[4.9rem]">
              {settings.hero_headline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#FAF8F4]/92 drop-shadow-[0_2px_12px_rgba(11,27,50,0.4)] sm:text-lg">
              {settings.hero_subheadline}
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <a href="#destinations" className="btn-gold">
                Explore Destinations
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link to="/budget-planner" className="btn-outline-light">
                <Calculator className="h-4 w-4 text-[#C8A45D]" />
                Smart Budget Planner
              </Link>
              <a href="#plan-holiday" className="btn-outline-light">
                Plan My Holiday
              </a>
            </div>
          </motion.div>

          {/* Floating Travel Search Bar */}
          <motion.form
            onSubmit={handleHeroSearch}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 rounded-3xl border border-white/15 bg-[#FAF8F4]/96 p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-4"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
              <div className="relative md:col-span-4">
                <label className="mb-1 flex items-center gap-1.5 px-3 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#9A7734]">
                  <MapPin className="h-3 w-3" /> Where do you want to go?
                </label>
                <input
                  type="text"
                  list="hero-dest-list"
                  placeholder="Switzerland, Kashmir, Dubai, Bali..."
                  value={heroSearch.destination}
                  onChange={(e) => setHeroSearch({ ...heroSearch, destination: e.target.value })}
                  className="w-full rounded-xl bg-white px-3 py-2.5 text-sm font-medium text-[#0B1B32] placeholder-[#8A94A3] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40"
                />
                <datalist id="hero-dest-list">
                  {destinations.map((d) => (
                    <option key={d.id} value={d.name} />
                  ))}
                </datalist>
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 flex items-center gap-1.5 px-3 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#9A7734]">
                  <Compass className="h-3 w-3" /> Departure City
                </label>
                <input
                  type="text"
                  value={heroSearch.departure}
                  onChange={(e) => setHeroSearch({ ...heroSearch, departure: e.target.value })}
                  placeholder="Latur"
                  className="w-full rounded-xl bg-white px-3 py-2.5 text-sm font-medium text-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 flex items-center gap-1.5 px-3 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#9A7734]">
                  <Calendar className="h-3 w-3" /> Travel Date
                </label>
                <input
                  type="date"
                  value={heroSearch.date}
                  onChange={(e) => setHeroSearch({ ...heroSearch, date: e.target.value })}
                  className="w-full rounded-xl bg-white px-3 py-2.5 text-sm font-medium text-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 flex items-center gap-1.5 px-3 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#9A7734]">
                  <Users className="h-3 w-3" /> Travellers
                </label>
                <select
                  value={heroSearch.travellers}
                  onChange={(e) => setHeroSearch({ ...heroSearch, travellers: e.target.value })}
                  className="w-full rounded-xl bg-white px-3 py-2.5 text-sm font-medium text-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/40"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10, 15, 20].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Traveller" : "Travellers"}
                    </option>
                  ))}
                  <option value="25+">Group (25+)</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <button type="submit" className="btn-primary w-full py-3.5 md:mt-5">
                  <Search className="h-4 w-4" />
                  Search Tours
                </button>
              </div>
            </div>
          </motion.form>

          {/* Subtle champagne-gold slide indicators */}
          <div
            className="mt-6 flex items-center justify-center gap-2.5"
            role="tablist"
            aria-label="Hero destination slideshow"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${slide.label} background`}
                  onClick={() => goToSlide(idx)}
                  title={slide.label}
                  className="group flex items-center py-2 cursor-pointer"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-500 ${
                      isActive
                        ? "w-9 bg-[#C8A45D] shadow-[0_0_10px_rgba(200,164,93,0.65)]"
                        : "w-2.5 bg-[#FAF8F4]/45 group-hover:bg-[#FAF8F4]/80"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: EXPLORE DESTINATIONS */}
      <section id="destinations" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <FadeIn className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Explore Destinations</p>
            <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#0B1B32] sm:text-5xl">
              India &amp; The World, Thoughtfully Curated
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/explorer" className="btn-outline-navy px-4 py-2.5 text-xs">
              <Globe2 className="h-3.5 w-3.5 text-[#9A7734]" />
              Interactive World Map
            </Link>
            <div className="inline-flex rounded-full border border-[#DED6C6] bg-[#F2EDE3] p-1">
            <button
              type="button"
              onClick={() => setDestTab("india")}
              className={`rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition cursor-pointer ${
                destTab === "india" ? "bg-[#0B1B32] text-[#FAF8F4] shadow-sm" : "text-[#0B1B32] hover:text-[#9A7734]"
              }`}
            >
              India ({destinations.filter((d) => d.region === "india").length})
            </button>
            <button
              type="button"
              onClick={() => setDestTab("international")}
              className={`rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition cursor-pointer ${
                destTab === "international" ? "bg-[#0B1B32] text-[#FAF8F4] shadow-sm" : "text-[#0B1B32] hover:text-[#9A7734]"
              }`}
            >
              International ({destinations.filter((d) => d.region === "international").length})
            </button>
            </div>
          </div>
        </FadeIn>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          {displayedDestinations.map((dest) => (
            <Link
              key={dest.id}
              to={`/destinations/${dest.slug}`}
              className="group relative flex h-80 flex-col justify-end overflow-hidden rounded-2xl bg-[#0B1B32] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <img
                src={dest.image_url}
                alt={dest.name}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B32]/90 via-[#0B1B32]/25 to-transparent" />
              <div className="relative z-10 p-5">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#C8A45D]">
                  {dest.country}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#FAF8F4]">
                  {dest.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#FAF8F4]/78">
                  {dest.tagline}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8A45D] transition group-hover:gap-2.5">
                  Explore Tours <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 4: FEATURED HOLIDAY PACKAGES */}
      <section className="bg-[#F2EDE3]/70 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center">
            <p className="eyebrow">Signature Itineraries</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
              Featured Holiday Packages
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#5A6577] sm:text-base">
              Every journey can be tailored to your dates, group size, and hotel preference. Quotes are prepared transparently with no hidden surprises.
            </p>
          </FadeIn>

          <div className="mt-9 flex flex-wrap justify-center gap-2">
            {PACKAGE_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  activeFilter === f.id
                    ? "bg-[#0B1B32] text-[#FAF8F4] shadow-sm"
                    : "border border-[#DCD3C2] bg-white text-[#1C2431] hover:border-[#C8A45D]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredTours.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredTours.map((tour) => (
                <TourCard key={tour.id} tour={tour} />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-3xl border border-[#E6DFD2] bg-white p-12 text-center">
              <p className="font-serif text-2xl text-[#0B1B32]">No packages match this filter right now.</p>
              <p className="mt-2 text-sm text-[#5A6577]">Contact our team to craft a custom itinerary for your travel style.</p>
              <Link to="/custom-holidays" className="btn-primary mt-5">Plan a Custom Holiday</Link>
            </div>
          )}

          <div className="mt-12 text-center">
            <Link to="/tours" className="btn-outline-navy px-7 py-3">
              View All Tour Packages
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 5: TRENDING INTERNATIONAL HOLIDAYS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <FadeIn className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Across The Globe</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
              Trending International Holidays
            </h2>
          </div>
          <Link to="/tours?region=international" className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1B32] hover:text-[#9A7734]">
            Browse All International Tours <ArrowRight className="h-4 w-4" />
          </Link>
        </FadeIn>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRENDING_INTL_CARDS.map((card, idx) => (
            <Link
              key={card.name}
              to={card.to}
              className={`group relative overflow-hidden rounded-2xl bg-[#0B1B32] ${
                idx === 0 || idx === 7 ? "sm:col-span-2 h-72 sm:h-80" : "h-72 sm:h-80"
              }`}
            >
              <img
                src={card.image}
                alt={card.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B32]/85 via-[#0B1B32]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#C8A45D]">
                  {card.sub}
                </p>
                <div className="mt-1 flex items-center justify-between">
                  <h3 className="font-serif text-3xl font-medium text-[#FAF8F4]">{card.name}</h3>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-[#FAF8F4] transition group-hover:border-[#C8A45D] group-hover:bg-[#C8A45D] group-hover:text-[#0B1B32]">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 6: INDIA TRAVEL EXPERIENCES */}
      <section className="bg-[#0B1B32] py-20 text-[#FAF8F4] lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow-light">Incredible Domestic Journeys</p>
              <h2 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
                India Travel Experiences
              </h2>
            </div>
            <Link to="/tours?region=india" className="inline-flex items-center gap-2 text-sm font-semibold text-[#C8A45D] hover:underline">
              All India Packages <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeIn>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INDIA_EXPERIENCES.map((item, idx) => (
              <Link
                key={item.slug}
                to={`/destinations/${item.slug}`}
                className={`group relative overflow-hidden rounded-2xl border border-white/10 ${
                  idx === 0 ? "sm:col-span-2 lg:col-span-2 h-80" : "h-80"
                }`}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B32]/90 via-[#0B1B32]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#C8A45D]">
                    India
                  </p>
                  <h3 className="mt-1 font-serif text-3xl font-medium">{item.name}</h3>
                  <p className="mt-1 text-xs text-[#FAF8F4]/78">{item.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: DISCOVER YOUR TRAVEL STYLE */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <FadeIn className="text-center">
          <p className="eyebrow">Tailored To You</p>
          <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
            Discover Your Travel Style
          </h2>
        </FadeIn>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRAVEL_STYLES.map((style, idx) => (
            <Link
              key={style.title}
              to={style.to}
              className={`group overflow-hidden rounded-2xl border border-[#E6DFD2] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
                idx === 6 ? "sm:col-span-2 lg:col-span-2" : ""
              }`}
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#EAE3D5]">
                <img
                  src={style.image}
                  alt={style.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <h3 className="font-serif text-2xl font-semibold text-[#0B1B32] group-hover:text-[#9A7734]">
                  {style.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5A6577]">{style.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1B32]">
                  Explore Style <ArrowRight className="h-3.5 w-3.5 text-[#9A7734]" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 8: WHY CHOOSE US */}
      <section className="border-y border-[#E6DFD2] bg-[#F2EDE3]/80 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center">
            <p className="eyebrow">Trust &amp; Experience</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
              Why Travel With COME ON HOLIDAYS?
            </h2>
          </FadeIn>

          {/* Verified Animated Statistics */}
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="rounded-3xl border border-[#E0D7C5] bg-white p-8 text-center shadow-sm">
              <p className="font-serif text-5xl font-semibold text-[#0B1B32] sm:text-6xl">
                <AnimatedCounter target={Number(settings.years_experience) || 13} suffix="+" />
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9A7734]">
                Years of Experience
              </p>
              <p className="mt-1 text-xs text-[#5A6577]">Serving Latur &amp; Marathwada travellers</p>
            </div>
            <div className="rounded-3xl border border-[#E0D7C5] bg-white p-8 text-center shadow-sm">
              <p className="font-serif text-5xl font-semibold text-[#0B1B32] sm:text-6xl">
                <AnimatedCounter target={Number(settings.google_rating) || 4.7} decimals={1} suffix="/5" />
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9A7734]">
                Google Rating
              </p>
              <div className="mt-1.5 flex justify-center gap-0.5 text-[#C8A45D]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
            </div>
            <div className="rounded-3xl border border-[#E0D7C5] bg-white p-8 text-center shadow-sm">
              <p className="font-serif text-5xl font-semibold text-[#0B1B32] sm:text-6xl">
                <AnimatedCounter target={Number(settings.google_review_count) || 158} suffix="+" />
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9A7734]">
                Verified Google Reviews
              </p>
              <p className="mt-1 text-xs text-[#5A6577]">Real feedback from happy families &amp; groups</p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Compass, title: "Personalized Travel Planning", text: "Itineraries built around your travel pace, budget range, and family preferences—never one-size-fits-all." },
              { icon: Globe2, title: "Domestic & International", text: "From Kashmir, Kerala, and Ladakh to Europe, Switzerland, Dubai, Singapore, Bali, and Japan." },
              { icon: Headphones, title: "Travel & Visa Assistance", text: "End-to-end help with passport guidance, flights, rail tickets, visas, and round-the-clock trip support." },
              { icon: BedDouble, title: "Comfortable Arrangements", text: "Verified accommodation, dependable private transport, and clearly explained inclusions before departure." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-[#E6DFD2] bg-[#FAF8F4] p-6">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1B32] text-[#C8A45D]">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#0B1B32]">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5A6577]">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: VERIFIED CUSTOMER TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <FadeIn className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Real Voices · Google Reviews</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
              Stories From Our Travellers
            </h2>
          </div>
          <a
            href={settings.google_reviews_url}
            target="_blank"
            rel="noreferrer"
            className="btn-outline-navy text-xs"
          >
            <Award className="h-3.5 w-3.5 text-[#9A7734]" />
            Read All Reviews on Google
            <ExternalLink className="h-3 w-3" />
          </a>
        </FadeIn>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.slice(0, 6).map((r) => (
            <article
              key={r.id}
              className="flex flex-col rounded-2xl border border-[#E6DFD2] bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5 text-[#C8A45D]">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="rounded-full bg-[#F2EDE3] px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-[#0B1B32]">
                  {r.source}
                </span>
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-[#1C2431]">
                “{r.comment}”
              </p>
              <div className="mt-5 border-t border-[#EFEAE0] pt-4">
                <p className="font-serif text-lg font-semibold text-[#0B1B32]">{r.customer_name}</p>
                <p className="text-xs text-[#5A6577]">
                  {[r.trip_label, r.review_date].filter(Boolean).join(" · ")}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 10: TRAVEL GALLERY */}
      <section className="bg-[#F2EDE3]/70 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Visual Inspiration</p>
              <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
                Travel Gallery
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", label: "All" },
                { id: "domestic", label: "India" },
                { id: "international", label: "International" },
                { id: "group", label: "Group" },
                { id: "family", label: "Family" },
                { id: "experiences", label: "Experiences" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setGalleryFilter(cat.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    galleryFilter === cat.id
                      ? "bg-[#0B1B32] text-[#FAF8F4]"
                      : "border border-[#DCD3C2] bg-white text-[#1C2431] hover:border-[#C8A45D]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </FadeIn>

          <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {filteredGallery.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#0B1B32] text-left cursor-pointer"
              >
                <img
                  src={item.image_url}
                  alt={item.alt_text || item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B32]/80 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
                <div className="absolute bottom-3 left-3.5 right-3.5 translate-y-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <p className="font-serif text-lg font-medium text-[#FAF8F4]">{item.title}</p>
                  <p className="text-[0.68rem] uppercase tracking-wider text-[#C8A45D]">{item.location}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B1B32]/92 p-4 backdrop-blur-md"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="absolute right-5 top-5 rounded-full border border-white/25 p-2.5 text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length);
              }}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-[#0B1B32]/60 p-2.5 text-white hover:bg-white/15 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex + 1) % filteredGallery.length);
              }}
              aria-label="Next image"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-[#0B1B32]/60 p-2.5 text-white hover:bg-white/15 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="max-w-4xl text-center" onClick={(e) => e.stopPropagation()}>
              <img
                src={filteredGallery[lightboxIndex].image_url}
                alt={filteredGallery[lightboxIndex].alt_text || filteredGallery[lightboxIndex].title}
                className="max-h-[75vh] w-auto mx-auto rounded-2xl shadow-2xl"
              />
              <h3 className="mt-4 font-serif text-2xl text-[#FAF8F4]">
                {filteredGallery[lightboxIndex].title}
              </h3>
              <p className="text-xs uppercase tracking-[0.2em] text-[#C8A45D]">
                {filteredGallery[lightboxIndex].location}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECTION 11: PLAN YOUR HOLIDAY */}
      <section id="plan-holiday" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="overflow-hidden rounded-[2rem] bg-[#0B1B32] shadow-2xl lg:grid lg:grid-cols-12">
          <div className="relative flex flex-col justify-between p-8 sm:p-12 lg:col-span-5">
            <div>
              <p className="eyebrow-light">Start Planning Today</p>
              <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#FAF8F4] sm:text-5xl">
                LET&apos;S PLAN YOUR NEXT ADVENTURE.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#FAF8F4]/78">
                Tell us where you dream of going. Whether it&apos;s a family trip to Kashmir, a Swiss honeymoon, or a group departure to Europe, our experienced Latur team prepares a clear, customized itinerary for you.
              </p>
            </div>

            <div className="mt-10 space-y-4 border-t border-white/10 pt-6 text-sm text-[#FAF8F4]/80">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A45D]" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="h-4 w-4 shrink-0 text-[#C8A45D]" />
                <span>{settings.google_rating}/5 rating from {settings.google_review_count}+ Google reviews</span>
              </div>
            </div>
          </div>

          <div className="bg-[#13294B]/70 p-8 sm:p-12 lg:col-span-7">
            <EnquiryForm source="homepage_plan_form" dark submitLabel="Get My Holiday Plan" />
          </div>
        </div>
      </section>
    </div>
  );
}
