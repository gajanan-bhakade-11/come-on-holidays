import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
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
import { formatIndianPrice, type GalleryItem, type Review } from "@shared/types";
import { AnimatedCounter, FadeIn } from "@/components/MotionPrimitives";
import { TourCard } from "@/components/TourCard";
import { EnquiryForm } from "@/components/EnquiryForm";
import { TiltCard3D } from "@/components/TiltCard3D";
import { getGsap, prefersReducedMotion } from "@/lib/gsapSetup";
import type { HeroBeacon } from "@/components/HeroGlobe3D";

const HeroGlobe3D = lazy(() =>
  import("@/components/HeroGlobe3D").then((m) => ({ default: m.HeroGlobe3D }))
);

const HERO_SLIDES = [
  {
    id: "switzerland",
    label: "Switzerland",
    src: "/images/hero-switzerland.jpg",
    alt: "Snow-covered Swiss Alps reflecting over a calm turquoise alpine lake at golden hour",
  },
  {
    id: "bali",
    label: "Bali",
    src: "/images/hero-bali.jpg",
    alt: "Lush Bali limestone cliffs, tropical palms, and turquoise ocean cove at sunset",
  },
  {
    id: "dubai",
    label: "Dubai",
    src: "/images/hero-dubai.jpg",
    alt: "Downtown Dubai skyline with Burj Khalifa illuminated by warm golden-hour sunset light",
  },
] as const;

const FLOATING_SPOTLIGHTS = [
  {
    id: "paris",
    name: "Paris",
    country: "France",
    tag: "Romantic Escape",
    coords: [2.35, 48.85] as [number, number],
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
    to: "/tours/europe",
    position: "hidden xl:flex -left-8 top-14 animate-float-slow",
  },
  {
    id: "goa",
    name: "Goa",
    country: "India",
    tag: "Coastal Retreat",
    coords: [73.83, 15.49] as [number, number],
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80",
    to: "/destinations/goa",
    position: "hidden xl:flex -right-4 top-28 animate-float-alt",
  },
  {
    id: "dubai",
    name: "Dubai",
    country: "UAE",
    tag: "Skyline Luxury",
    coords: [55.27, 25.2] as [number, number],
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
    to: "/destinations/dubai",
    position: "hidden xl:flex left-2 bottom-10 animate-float-alt",
  },
];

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
  const rootRef = useRef<HTMLDivElement>(null);

  // Ambient hero slideshow backdrop
  const [activeSlide, setActiveSlide] = useState(0);
  const [focusCoords, setFocusCoords] = useState<[number, number] | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    setReducedMotion(mq.matches);
    const onChange = (ev: MediaQueryListEvent) => setReducedMotion(ev.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setActiveSlide((s) => (s + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  // GSAP ScrollTrigger reveals & parallax accents (safe across async loads & tab switches)
  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return;
    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".gsap-hero-enter",
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );

      gsap.utils.toArray<HTMLElement>(".gsap-reveal-section").forEach((section) => {
        const items = section.querySelectorAll(".gsap-reveal-item");
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            stagger: 0.06,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: section,
              start: "top 86%",
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>(".gsap-parallax-bg").forEach((el) => {
        if (!el.parentElement) return;
        gsap.to(el, {
          yPercent: 9,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      ScrollTrigger.refresh();
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Search panel state
  const [heroSearch, setHeroSearch] = useState({
    destination: "",
    region: "all",
    date: "",
    travellers: "2",
  });

  // Popular destinations filter tab
  const [destTab, setDestTab] = useState<"all" | "india" | "international">("all");
  const [activeFilter, setActiveFilter] = useState("all");

  // Live reviews & gallery
  const [reviews, setReviews] = useState<Review[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [galleryFilter, setGalleryFilter] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    document.title = "COME ON HOLIDAYS – Latur | The World Is Yours To Explore";
    api.getReviews(true).then(setReviews).catch(() => {});
    api.getGallery().then(setGallery).catch(() => {});
  }, []);

  // Compute lowest verified package price for a destination (never invent prices!)
  const priceByDestSlug = useMemo(() => {
    const map: Record<string, { price: number | null; currency: string }> = {};
    for (const d of destinations) {
      const matching = tours.filter(
        (t) =>
          (t.destination_slug === d.slug || t.title.toLowerCase().includes(d.name.toLowerCase())) &&
          typeof t.starting_price === "number" &&
          t.starting_price > 0
      );
      if (matching.length > 0) {
        const minTour = matching.reduce((min, cur) =>
          (cur.starting_price ?? Infinity) < (min.starting_price ?? Infinity) ? cur : min
        );
        map[d.slug] = { price: minTour.starting_price ?? null, currency: minTour.currency || "INR" };
      } else {
        map[d.slug] = { price: null, currency: "INR" };
      }
    }
    return map;
  }, [destinations, tours]);

  const displayedDestinations = useMemo(() => {
    const list =
      destTab === "all" ? destinations : destinations.filter((d) => d.region === destTab);
    return destTab === "all" ? list.slice(0, 10) : list;
  }, [destinations, destTab]);

  const filteredTours = tours
    .filter((t) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "domestic") return t.region === "india";
      if (activeFilter === "international") return t.region === "international";
      return t.categories.includes(activeFilter as any);
    })
    .slice(0, 6);

  const filteredGallery =
    galleryFilter === "all" ? gallery : gallery.filter((g) => g.category === galleryFilter);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroSearch.destination.trim()) params.set("q", heroSearch.destination.trim());
    if (heroSearch.region !== "all") params.set("region", heroSearch.region);
    if (heroSearch.date) params.set("date", heroSearch.date);
    if (heroSearch.travellers) params.set("travellers", heroSearch.travellers);
    navigate(`/tours?${params.toString()}`);
  };

  const handleBeaconSelect = (beacon: HeroBeacon) => {
    navigate(beacon.to);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight")
        setLightboxIndex((i) => (i === null ? null : (i + 1) % filteredGallery.length));
      if (e.key === "ArrowLeft")
        setLightboxIndex((i) =>
          i === null ? null : (i - 1 + filteredGallery.length) % filteredGallery.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, filteredGallery.length]);

  return (
    <div ref={rootRef} className="bg-[#F8F9FC]">
      {/* =====================================================================
          SECTION 1: 3D INTERACTIVE HERO — VISUAL CENTERPIECE
      ====================================================================== */}
      <section className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#071B35] pb-12 pt-28 text-white sm:pb-14 sm:pt-32">
        {/* Ambient Cinematic Photography Backdrop with Deep Navy/Sunset Tint */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {HERO_SLIDES.map((slide, idx) => (
            <img
              key={slide.id}
              src={slide.src}
              alt={slide.alt}
              loading="eager"
              className={`gsap-parallax-bg absolute inset-0 h-[112%] w-full object-cover transition-opacity duration-[1600ms] ease-in-out ${
                idx === activeSlide ? "opacity-28" : "opacity-0"
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_42%,rgba(245,185,76,0.16)_0%,rgba(11,37,69,0.72)_45%,#071B35_82%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#071B35]/78 via-transparent to-[#071B35]" />
          {/* Soft atmospheric glow orbs */}
          <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#FF9B54]/12 blur-[120px]" />
          <div className="absolute right-10 top-1/4 h-96 w-96 rounded-full bg-[#F5B94C]/12 blur-[140px]" />
        </div>

        {/* Main Hero Split Grid: Copy Left + Interactive 3D Earth & Floating Cards Right */}
        <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-6 lg:px-8">
          {/* Left Copy Column */}
          <div className="lg:col-span-6">
            <p className="gsap-hero-enter eyebrow-light mb-5 inline-flex items-center gap-2 rounded-full border border-[#F5B94C]/40 bg-[#0B2545]/65 px-4 py-1.5 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#F5B94C]" />
              {settings.years_experience}+ Years · Signal, Latur · {settings.google_rating}/5 Google Rating
            </p>

            <h1 className="gsap-hero-enter font-serif text-[2.95rem] font-medium leading-[1.02] tracking-tight text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.5)] sm:text-6xl lg:text-[4.65rem]">
              THE WORLD IS{" "}
              <span className="bg-gradient-to-r from-[#F5B94C] via-[#FFD88A] to-[#FF9B54] bg-clip-text text-transparent">
                YOURS
              </span>{" "}
              TO EXPLORE
            </h1>

            <p className="gsap-hero-enter mt-5 max-w-xl text-base leading-relaxed text-white/86 sm:text-lg">
              Discover breathtaking destinations, create unforgettable memories.
            </p>

            <div className="gsap-hero-enter mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/tours" className="btn-sunset px-7 py-3.5 text-sm">
                Explore Tours
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#plan-holiday" className="btn-outline-light px-7 py-3.5 text-sm">
                Plan Your Trip
              </a>
              <Link
                to="/budget-planner"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-semibold text-[#F5B94C] transition hover:text-[#FF9B54]"
              >
                <Calculator className="h-4 w-4" />
                Budget Planner →
              </Link>
            </div>

            {/* Compact live stats row */}
            <div className="gsap-hero-enter mt-9 flex flex-wrap items-center gap-6 border-t border-white/12 pt-6 text-xs text-white/75">
              <div>
                <span className="block font-serif text-2xl font-semibold text-[#F5B94C]">
                  {destinations.length || 23}+
                </span>
                <span>Destinations</span>
              </div>
              <div>
                <span className="block font-serif text-2xl font-semibold text-white">
                  {settings.years_experience}+ yrs
                </span>
                <span>Experience</span>
              </div>
              <div>
                <span className="flex items-center gap-1 font-serif text-2xl font-semibold text-[#FF9B54]">
                  {settings.google_rating}
                  <Star className="h-4 w-4 fill-current" />
                </span>
                <span>{settings.google_review_count}+ Reviews</span>
              </div>
              <Link
                to="/explorer"
                className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#F5B94C]/40 bg-[#F5B94C]/10 px-3.5 py-1.5 text-[0.72rem] font-semibold text-[#F5B94C] transition hover:bg-[#F5B94C]/20"
              >
                <Globe2 className="h-3.5 w-3.5" />
                Full 3D World Map
              </Link>
            </div>
          </div>

          {/* Right 3D Globe & Floating Destination Cards */}
          <div className="relative lg:col-span-6">
            <Suspense
              fallback={
                <div className="flex h-[340px] items-center justify-center sm:h-[460px] lg:h-[560px]">
                  <div className="h-12 w-12 animate-spin rounded-full border-2 border-[#F5B94C] border-t-transparent" />
                </div>
              }
            >
              <HeroGlobe3D onSelectBeacon={handleBeaconSelect} focusCoords={focusCoords} />
            </Suspense>

            {/* Floating 3D Destination Glass Cards (Paris, Goa, Dubai) */}
            {FLOATING_SPOTLIGHTS.map((card) => (
              <Link
                key={card.id}
                to={card.to}
                onMouseEnter={() => setFocusCoords(card.coords)}
                onMouseLeave={() => setFocusCoords(null)}
                className={`absolute z-20 w-44 items-center gap-2.5 rounded-2xl border border-[#F5B94C]/40 bg-[#071B35]/80 p-2 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:border-[#F5B94C] ${card.position}`}
              >
                <img
                  src={card.image}
                  alt={card.name}
                  className="h-12 w-12 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-[#FF9B54]">
                    {card.tag}
                  </p>
                  <p className="truncate font-serif text-base font-semibold leading-tight text-white">
                    {card.name}
                  </p>
                  <p className="truncate text-[0.65rem] text-white/65">{card.country}</p>
                </div>
              </Link>
            ))}

            <p className="mt-1 text-center text-[0.68rem] font-medium tracking-wide text-white/60">
              Drag globe to rotate · Click any glowing golden beacon to explore
            </p>
          </div>
        </div>

        {/* Floating Glassmorphic Travel Search Panel */}
        <div className="relative z-10 mx-auto mt-10 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <form
            onSubmit={handleHeroSearch}
            className="gsap-hero-enter rounded-3xl border border-[#F5B94C]/32 bg-[#0B2545]/75 p-3.5 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-4"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
              <div className="md:col-span-4">
                <label className="mb-1.5 flex items-center gap-1.5 px-2 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#F5B94C]">
                  <MapPin className="h-3 w-3" /> Select Destination
                </label>
                <input
                  type="text"
                  list="hero-dest-list"
                  placeholder="Paris, Switzerland, Kashmir, Goa, Dubai..."
                  value={heroSearch.destination}
                  onChange={(e) => setHeroSearch({ ...heroSearch, destination: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white placeholder-white/50 focus:border-[#F5B94C] focus:outline-none focus:ring-2 focus:ring-[#F5B94C]/30"
                />
                <datalist id="hero-dest-list">
                  {destinations.map((d) => (
                    <option key={d.id} value={d.name} />
                  ))}
                </datalist>
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 flex items-center gap-1.5 px-2 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#F5B94C]">
                  <Globe2 className="h-3 w-3" /> Region
                </label>
                <select
                  value={heroSearch.region}
                  onChange={(e) => setHeroSearch({ ...heroSearch, region: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#071B35] px-3 py-2.5 text-sm font-medium text-white focus:border-[#F5B94C] focus:outline-none"
                >
                  <option value="all">All Regions</option>
                  <option value="india">India</option>
                  <option value="international">International</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 flex items-center gap-1.5 px-2 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#F5B94C]">
                  <Calendar className="h-3 w-3" /> Travel Date
                </label>
                <input
                  type="date"
                  value={heroSearch.date}
                  onChange={(e) => setHeroSearch({ ...heroSearch, date: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-sm font-medium text-white [color-scheme:dark] focus:border-[#F5B94C] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 flex items-center gap-1.5 px-2 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#F5B94C]">
                  <Users className="h-3 w-3" /> Travelers
                </label>
                <select
                  value={heroSearch.travellers}
                  onChange={(e) => setHeroSearch({ ...heroSearch, travellers: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#071B35] px-3 py-2.5 text-sm font-medium text-white focus:border-[#F5B94C] focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10, 15, 20].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Traveler" : "Travelers"}
                    </option>
                  ))}
                  <option value="25+">Group (25+)</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <button type="submit" className="btn-sunset w-full py-3">
                  <Search className="h-4 w-4" />
                  Find Tours
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: POPULAR DESTINATIONS (3D INTERACTIVE TILT CARDS)
      ====================================================================== */}
      <section
        id="destinations"
        className="gsap-reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="gsap-reveal-item flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Popular Destinations</p>
            <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#071B35] sm:text-5xl">
              India &amp; The World, In Stunning Detail
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-full border border-[#D7DFEC] bg-[#EEF2F8] p-1">
              {(
                [
                  { id: "all", label: `All (${destinations.length})` },
                  {
                    id: "india",
                    label: `India (${destinations.filter((d) => d.region === "india").length})`,
                  },
                  {
                    id: "international",
                    label: `World (${destinations.filter((d) => d.region === "international").length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDestTab(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition cursor-pointer ${
                    destTab === tab.id
                      ? "bg-[#071B35] text-[#F5B94C] shadow-sm"
                      : "text-[#071B35] hover:text-[#B07F20]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          {displayedDestinations.map((dest) => {
            const pInfo = priceByDestSlug[dest.slug];
            const tariffText = pInfo ? formatIndianPrice(pInfo.price, pInfo.currency) : "Request a Quote";
            return (
              <TiltCard3D key={dest.id} className="gsap-reveal-item rounded-2xl" maxTilt={8}>
                <Link
                  to={`/destinations/${dest.slug}`}
                  className="glow-border-hover group relative flex h-[22rem] flex-col justify-end overflow-hidden rounded-2xl border border-[#DCE3EE] bg-[#071B35] shadow-md"
                >
                  <img
                    src={dest.image_url}
                    alt={dest.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071B35]/94 via-[#071B35]/30 to-transparent" />
                  <div className="relative z-10 p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[0.64rem] font-bold uppercase tracking-[0.18em] text-[#F5B94C]">
                        {dest.country}
                      </p>
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[0.62rem] font-semibold text-white backdrop-blur-sm">
                        {tariffText}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-2xl font-semibold text-white">
                      {dest.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/78">
                      {dest.tagline || dest.description}
                    </p>
                    <span className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5B94C] transition group-hover:gap-2.5 group-hover:text-[#FF9B54]">
                      Explore Destination <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </TiltCard3D>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: EXPLORE INDIA (DARK MIDNIGHT SHOWCASE)
      ====================================================================== */}
      <section className="gsap-reveal-section bg-[#071B35] py-20 text-white lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="gsap-reveal-item flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow-light">Incredible Domestic Journeys</p>
              <h2 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
                Explore India
              </h2>
            </div>
            <Link
              to="/tours?region=india"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5B94C] hover:text-[#FF9B54]"
            >
              All India Packages <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INDIA_EXPERIENCES.map((item, idx) => (
              <TiltCard3D
                key={item.slug}
                className={`gsap-reveal-item rounded-2xl ${
                  idx === 0 ? "sm:col-span-2 lg:col-span-2" : ""
                }`}
                maxTilt={6}
              >
                <Link
                  to={`/destinations/${item.slug}`}
                  className="glow-border-hover group relative block h-80 overflow-hidden rounded-2xl border border-white/12 bg-[#0B2545]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071B35]/92 via-[#071B35]/28 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="text-[0.66rem] font-bold uppercase tracking-[0.18em] text-[#FF9B54]">
                      India
                    </p>
                    <h3 className="mt-1 font-serif text-3xl font-medium">{item.name}</h3>
                    <p className="mt-1 text-xs text-white/78">{item.tagline}</p>
                  </div>
                </Link>
              </TiltCard3D>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: INTERNATIONAL DESTINATIONS
      ====================================================================== */}
      <section className="gsap-reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="gsap-reveal-item flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Across The Globe</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#071B35] sm:text-5xl">
              International Destinations
            </h2>
          </div>
          <Link
            to="/tours?region=international"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#071B35] hover:text-[#B07F20]"
          >
            Browse All International Tours <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRENDING_INTL_CARDS.map((card, idx) => (
            <TiltCard3D
              key={card.name}
              className={`gsap-reveal-item rounded-2xl ${
                idx === 0 || idx === 7 ? "sm:col-span-2" : ""
              }`}
              maxTilt={6}
            >
              <Link
                to={card.to}
                className="glow-border-hover group relative block h-72 overflow-hidden rounded-2xl border border-[#DCE3EE] bg-[#071B35] sm:h-80"
              >
                <img
                  src={card.image}
                  alt={card.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071B35]/88 via-[#071B35]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="text-[0.66rem] font-bold uppercase tracking-[0.18em] text-[#F5B94C]">
                    {card.sub}
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <h3 className="font-serif text-3xl font-medium text-white">{card.name}</h3>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-white transition group-hover:border-[#F5B94C] group-hover:bg-gradient-to-r group-hover:from-[#F5B94C] group-hover:to-[#FF9B54] group-hover:text-[#071B35]">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </TiltCard3D>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: FEATURED TOUR PACKAGES
      ====================================================================== */}
      <section className="gsap-reveal-section bg-[#EEF2F8]/85 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center">
            <p className="eyebrow">Signature Itineraries</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#071B35] sm:text-5xl">
              Featured Tour Packages
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#526179] sm:text-base">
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
                    ? "bg-[#071B35] text-[#F5B94C] shadow-md"
                    : "border border-[#D1DAEA] bg-white text-[#071B35] hover:border-[#F5B94C]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredTours.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredTours.map((tour) => (
                <div key={tour.id} className="gsap-reveal-item">
                  <TourCard tour={tour} />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-3xl border border-[#DCE3EE] bg-white p-12 text-center">
              <p className="font-serif text-2xl text-[#071B35]">
                No packages match this filter right now.
              </p>
              <p className="mt-2 text-sm text-[#526179]">
                Contact our team to craft a custom itinerary for your travel style.
              </p>
              <Link to="/custom-holidays" className="btn-primary mt-5">
                Plan a Custom Holiday
              </Link>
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

      {/* =====================================================================
          INTERACTIVE 3D WORLD MAP SPOTLIGHT BRIDGE
      ====================================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071B35] via-[#0B2545] to-[#071B35] py-16 text-white">
        <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-[#F5B94C]/12 blur-[120px]" />
        <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow-light inline-flex items-center gap-2">
              <Globe2 className="h-3.5 w-3.5 text-[#F5B94C]" />
              Interactive 3D Destination Explorer
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium sm:text-4xl lg:text-5xl">
              Spin the Globe, Click Any Country &amp; Discover Packages
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/78">
              Explore all {destinations.length}+ Indian and international destinations on our full-screen interactive 3D world map with live region filters, instant country search, flight arcs from Latur, and verified tour details.
            </p>
          </div>
          <Link to="/explorer" className="btn-sunset shrink-0 px-8 py-4 text-sm">
            Launch 3D World Map
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: WHY CHOOSE US
      ====================================================================== */}
      <section className="gsap-reveal-section border-y border-[#E2E8F2] bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center">
            <p className="eyebrow">Trust &amp; Experience</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#071B35] sm:text-5xl">
              Why Choose Us?
            </h2>
          </FadeIn>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <TiltCard3D className="gsap-reveal-item rounded-3xl" maxTilt={6}>
              <div className="glow-border-hover rounded-3xl border border-[#DCE3EE] bg-gradient-to-br from-[#071B35] to-[#0B2545] p-8 text-center text-white shadow-lg">
                <p className="font-serif text-5xl font-semibold text-[#F5B94C] sm:text-6xl">
                  <AnimatedCounter target={Number(settings.years_experience) || 13} suffix="+" />
                </p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#FF9B54]">
                  Years of Experience
                </p>
                <p className="mt-1 text-xs text-white/70">Serving Latur &amp; Marathwada travellers</p>
              </div>
            </TiltCard3D>
            <TiltCard3D className="gsap-reveal-item rounded-3xl" maxTilt={6}>
              <div className="glow-border-hover rounded-3xl border border-[#DCE3EE] bg-gradient-to-br from-[#071B35] to-[#0B2545] p-8 text-center text-white shadow-lg">
                <p className="font-serif text-5xl font-semibold text-[#F5B94C] sm:text-6xl">
                  <AnimatedCounter
                    target={Number(settings.google_rating) || 4.7}
                    decimals={1}
                    suffix="/5"
                  />
                </p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#FF9B54]">
                  Google Rating
                </p>
                <div className="mt-1.5 flex justify-center gap-0.5 text-[#F5B94C]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
              </div>
            </TiltCard3D>
            <TiltCard3D className="gsap-reveal-item rounded-3xl" maxTilt={6}>
              <div className="glow-border-hover rounded-3xl border border-[#DCE3EE] bg-gradient-to-br from-[#071B35] to-[#0B2545] p-8 text-center text-white shadow-lg">
                <p className="font-serif text-5xl font-semibold text-[#F5B94C] sm:text-6xl">
                  <AnimatedCounter target={Number(settings.google_review_count) || 158} suffix="+" />
                </p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#FF9B54]">
                  Verified Google Reviews
                </p>
                <p className="mt-1 text-xs text-white/70">Real feedback from happy families &amp; groups</p>
              </div>
            </TiltCard3D>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Compass,
                title: "Personalized Travel Planning",
                text: "Itineraries built around your travel pace, budget range, and family preferences—never one-size-fits-all.",
              },
              {
                icon: Globe2,
                title: "Domestic & International",
                text: "From Kashmir, Kerala, and Ladakh to Europe, Switzerland, Dubai, Singapore, Bali, and Japan.",
              },
              {
                icon: Headphones,
                title: "Travel & Visa Assistance",
                text: "End-to-end help with passport guidance, flights, rail tickets, visas, and round-the-clock trip support.",
              },
              {
                icon: BedDouble,
                title: "Comfortable Arrangements",
                text: "Verified accommodation, dependable private transport, and clearly explained inclusions before departure.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="gsap-reveal-item glow-border-hover rounded-2xl border border-[#E2E8F2] bg-[#F8F9FC] p-6"
              >
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#071B35] to-[#0B2545] text-[#F5B94C]">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#071B35]">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#526179]">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 7: TRAVEL EXPERIENCES (STYLES)
      ====================================================================== */}
      <section className="gsap-reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <FadeIn className="text-center">
          <p className="eyebrow">Tailored To You</p>
          <h2 className="mt-2 font-serif text-4xl font-medium text-[#071B35] sm:text-5xl">
            Travel Experiences
          </h2>
        </FadeIn>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRAVEL_STYLES.map((style, idx) => (
            <TiltCard3D
              key={style.title}
              className={`gsap-reveal-item rounded-2xl ${
                idx === 6 ? "sm:col-span-2 lg:col-span-2" : ""
              }`}
              maxTilt={6}
            >
              <Link
                to={style.to}
                className="glow-border-hover group block h-full overflow-hidden rounded-2xl border border-[#DCE3EE] bg-white shadow-sm"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#071B35]">
                  <img
                    src={style.image}
                    alt={style.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-108"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-2xl font-semibold text-[#071B35] group-hover:text-[#B07F20]">
                    {style.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#526179]">{style.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#071B35]">
                    Explore Style <ArrowRight className="h-3.5 w-3.5 text-[#FF9B54]" />
                  </span>
                </div>
              </Link>
            </TiltCard3D>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 8: CUSTOMER TESTIMONIALS (VERIFIED GOOGLE REVIEWS)
      ====================================================================== */}
      <section className="gsap-reveal-section bg-[#EEF2F8]/80 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="gsap-reveal-item flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Real Voices · Google Reviews</p>
              <h2 className="mt-2 font-serif text-4xl font-medium text-[#071B35] sm:text-5xl">
                Customer Testimonials
              </h2>
            </div>
            <a
              href={settings.google_reviews_url}
              target="_blank"
              rel="noreferrer"
              className="btn-outline-navy text-xs"
            >
              <Award className="h-3.5 w-3.5 text-[#B07F20]" />
              Read All Reviews on Google
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 6).map((r) => (
              <article
                key={r.id}
                className="gsap-reveal-item glow-border-hover flex flex-col rounded-2xl border border-[#DCE3EE] bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5 text-[#F5B94C]">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <span className="rounded-full bg-[#EEF2F8] px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-[#071B35]">
                    {r.source}
                  </span>
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-[#132033]">“{r.comment}”</p>
                <div className="mt-5 border-t border-[#E9EDF5] pt-4">
                  <p className="font-serif text-lg font-semibold text-[#071B35]">
                    {r.customer_name}
                  </p>
                  <p className="text-xs text-[#526179]">
                    {[r.trip_label, r.review_date].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 9: TRAVEL GALLERY
      ====================================================================== */}
      <section className="gsap-reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="gsap-reveal-item flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Visual Inspiration</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#071B35] sm:text-5xl">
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
                    ? "bg-[#071B35] text-[#F5B94C]"
                    : "border border-[#D1DAEA] bg-white text-[#071B35] hover:border-[#F5B94C]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {filteredGallery.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="gsap-reveal-item glow-border-hover group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#DCE3EE] bg-[#071B35] text-left cursor-pointer"
            >
              <img
                src={item.image_url}
                alt={item.alt_text || item.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071B35]/85 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
              <div className="absolute bottom-3 left-3.5 right-3.5 translate-y-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <p className="font-serif text-lg font-medium text-white">{item.title}</p>
                <p className="text-[0.68rem] uppercase tracking-wider text-[#F5B94C]">
                  {item.location}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#071B35]/94 p-4 backdrop-blur-md"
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
                setLightboxIndex(
                  (lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length
                );
              }}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-[#071B35]/60 p-2.5 text-white hover:bg-white/15 cursor-pointer"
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
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-[#071B35]/60 p-2.5 text-white hover:bg-white/15 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="max-w-4xl text-center" onClick={(e) => e.stopPropagation()}>
              <img
                src={filteredGallery[lightboxIndex].image_url}
                alt={filteredGallery[lightboxIndex].alt_text || filteredGallery[lightboxIndex].title}
                className="mx-auto max-h-[75vh] w-auto rounded-2xl shadow-2xl"
              />
              <h3 className="mt-4 font-serif text-2xl text-white">
                {filteredGallery[lightboxIndex].title}
              </h3>
              <p className="text-xs uppercase tracking-[0.2em] text-[#F5B94C]">
                {filteredGallery[lightboxIndex].location}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          SECTION 10: CONTACT & INQUIRY SECTION
      ====================================================================== */}
      <section id="plan-holiday" className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-[#F5B94C]/28 bg-gradient-to-br from-[#071B35] via-[#0B2545] to-[#071B35] shadow-2xl lg:grid lg:grid-cols-12">
          <div className="relative flex flex-col justify-between p-8 sm:p-12 lg:col-span-5">
            <div>
              <p className="eyebrow-light">Contact &amp; Inquiry</p>
              <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-white sm:text-5xl">
                LET&apos;S PLAN YOUR NEXT{" "}
                <span className="text-[#F5B94C]">ADVENTURE.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/78">
                Tell us where you dream of going. Whether it&apos;s a family trip to Kashmir, a Swiss honeymoon, or a group departure to Europe, our experienced Latur team prepares a clear, customized itinerary for you.
              </p>
            </div>

            <div className="mt-10 space-y-4 border-t border-white/12 pt-6 text-sm text-white/82">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B94C]" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="h-4 w-4 shrink-0 text-[#FF9B54]" />
                <span>
                  {settings.google_rating}/5 rating from {settings.google_review_count}+ Google reviews
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#0B2545]/72 p-8 sm:p-12 lg:col-span-7">
            <EnquiryForm source="homepage_plan_form" dark submitLabel="Get My Holiday Plan" />
          </div>
        </div>
      </section>
    </div>
  );
}
