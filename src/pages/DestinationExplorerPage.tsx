import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Globe2,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { InteractiveGlobe3D, type GlobeFilter } from "@/components/InteractiveGlobe3D";
import { useSite } from "@/context/SiteContext";
import { api } from "@/lib/api";
import type { Destination, TourPackage } from "@shared/types";
import { buildWhatsAppUrl, formatIndianPrice } from "@shared/types";

export function DestinationExplorerPage() {
  const { settings, destinations, tours, openEnquiryModal } = useSite();

  const [filter, setFilter] = useState<GlobeFilter>("all");
  const [selectedSlug, setSelectedSlug] = useState<string | null>("switzerland");
  const [otherCountryName, setOtherCountryName] = useState<string | null>(null);
  const [detailCache, setDetailCache] = useState<Record<string, { destination: Destination; tours: TourPackage[] }>>({});
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [zoomCmd, setZoomCmd] = useState<{ id: number; action: "in" | "out" | "reset" } | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    document.title = "Explore the World — Interactive 3D Map | COME ON HOLIDAYS Latur";
  }, []);

  // Ensure a valid initial selection from live DB
  const filteredDestinations = useMemo(() => {
    return destinations.filter((d) => {
      if (filter === "india") return d.region === "india";
      if (filter === "international") return d.region === "international";
      return true;
    });
  }, [destinations, filter]);

  const selectedBaseDest = useMemo(() => {
    if (otherCountryName) return null;
    if (!selectedSlug) return filteredDestinations[0] || destinations[0] || null;
    return destinations.find((d) => d.slug === selectedSlug) || filteredDestinations[0] || null;
  }, [destinations, filteredDestinations, selectedSlug, otherCountryName]);

  // Lazy-fetch full destination details + packages on selection (avoids loading all rich data upfront!)
  useEffect(() => {
    if (!selectedBaseDest || otherCountryName) return;
    if (detailCache[selectedBaseDest.slug]) return;
    let cancelled = false;
    setLoadingDetail(true);
    api
      .getDestinationBySlug(selectedBaseDest.slug)
      .then((res) => {
        if (!cancelled) {
          setDetailCache((prev) => ({ ...prev, [selectedBaseDest.slug]: { destination: res.destination, tours: res.tours } }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedBaseDest, otherCountryName, detailCache]);

  const activeDest = selectedBaseDest
    ? detailCache[selectedBaseDest.slug]?.destination || selectedBaseDest
    : null;

  const activeTours = useMemo(() => {
    if (!activeDest) return [];
    if (detailCache[activeDest.slug]?.tours) return detailCache[activeDest.slug].tours;
    const kw = activeDest.name.toLowerCase();
    return tours.filter(
      (t) =>
        t.destination_slug === activeDest.slug ||
        t.title.toLowerCase().includes(kw) ||
        t.overview.toLowerCase().includes(kw)
    );
  }, [activeDest, detailCache, tours]);

  // Search suggestions across destination name, country, tagline & attractions
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return destinations
      .filter((d) => {
        const attrNames = (d.attractions || []).map((a) => `${a.name} ${a.location}`).join(" ").toLowerCase();
        return (
          d.name.toLowerCase().includes(q) ||
          d.country.toLowerCase().includes(q) ||
          d.tagline.toLowerCase().includes(q) ||
          attrNames.includes(q)
        );
      })
      .slice(0, 7);
  }, [searchQuery, destinations]);

  const handleSelectDest = (dest: Destination) => {
    setOtherCountryName(null);
    setSelectedSlug(dest.slug);
    setSearchFocused(false);
    setSearchQuery("");
  };

  const handleFilterChange = (next: GlobeFilter) => {
    setFilter(next);
    setOtherCountryName(null);
    if (next === "india") {
      const firstIndia = destinations.find((d) => d.region === "india");
      if (firstIndia) setSelectedSlug(firstIndia.slug);
    } else if (next === "international") {
      const firstIntl = destinations.find((d) => d.region === "international" && d.slug === "switzerland") ||
        destinations.find((d) => d.region === "international");
      if (firstIntl) setSelectedSlug(firstIntl.slug);
    }
  };

  const triggerZoom = (action: "in" | "out" | "reset") => {
    setZoomCmd({ id: Date.now(), action });
  };

  return (
    <div className="min-h-screen bg-[#071B35] pt-24 pb-20 text-white">
      {/* Subtle Top Atmospheric Gradient */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading & Controls */}
        <div className="flex flex-col gap-6 pb-8 pt-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow-light inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#C8A45D]" />
              YOUR JOURNEY STARTS HERE
            </p>
            <h1 className="mt-2 font-serif text-5xl font-medium tracking-tight text-[#FAF8F4] sm:text-6xl">
              EXPLORE THE WORLD
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#FAF8F4]/76 sm:text-base">
              From breathtaking Indian landscapes to extraordinary international escapes, discover your next journey with COME ON HOLIDAYS.
            </p>
          </div>

          {/* Search & Region Filter Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8A45D]" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country, city, or attraction..."
                aria-label="Search destinations"
                className="w-full rounded-full border border-white/20 bg-white/10 py-2.5 pl-10 pr-8 text-xs font-medium text-white placeholder-white/55 backdrop-blur-md focus:border-[#C8A45D] focus:outline-none sm:w-64"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {searchFocused && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 overflow-hidden rounded-2xl border border-[#C8A45D]/40 bg-[#0B1B32]/96 shadow-2xl backdrop-blur-xl">
                  {searchResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectDest(res);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-white/10 cursor-pointer"
                    >
                      <img src={res.image_url} alt={res.name} className="h-8 w-10 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-base font-semibold text-white">{res.name}</p>
                        <p className="truncate text-[0.65rem] uppercase tracking-wider text-[#C8A45D]">
                          {res.country} · {res.region}
                        </p>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-[#C8A45D]" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="inline-flex rounded-full border border-white/18 bg-white/8 p-1 backdrop-blur-md">
              {([
                { id: "all", label: "All Destinations" },
                { id: "india", label: "India" },
                { id: "international", label: "International" },
              ] as { id: GlobeFilter; label: string }[]).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleFilterChange(f.id)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    filter === f.id
                      ? "bg-gradient-to-r from-[#F5B94C] to-[#FF9B54] text-[#071B35] shadow-sm"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main 3D Globe + Glassmorphism Panel Grid */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* LEFT: 3D Interactive Globe */}
          <div className="relative xl:col-span-7">
            {!webglFailed ? (
              <>
                <InteractiveGlobe3D
                  destinations={destinations}
                  filter={filter}
                  selectedSlug={otherCountryName ? null : activeDest?.slug || null}
                  onSelectDestination={handleSelectDest}
                  onSelectOtherCountry={(name) => {
                    setOtherCountryName(name);
                    setSelectedSlug(null);
                  }}
                  onWebGLUnavailable={() => setWebglFailed(true)}
                  zoomCommand={zoomCmd}
                />

                {/* Globe Toolbar Controls */}
                <div className="absolute right-4 top-4 z-20 flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => triggerZoom("in")}
                    aria-label="Zoom in"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-[#0B1B32]/85 text-[#FAF8F4] backdrop-blur transition hover:border-[#C8A45D] hover:text-[#C8A45D] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerZoom("out")}
                    aria-label="Zoom out"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-[#0B1B32]/85 text-[#FAF8F4] backdrop-blur transition hover:border-[#C8A45D] hover:text-[#C8A45D] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerZoom("reset")}
                    aria-label="Reset globe view"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-[#0B1B32]/85 text-[#FAF8F4] backdrop-blur transition hover:border-[#C8A45D] hover:text-[#C8A45D] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Subtle Interaction Hint */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[0.72rem] text-[#FAF8F4]/65">
                  <span className="inline-flex items-center gap-2">
                    <Globe2 className="h-3.5 w-3.5 text-[#C8A45D]" />
                    Drag to rotate · Scroll or pinch to zoom · Click any gold pin or country
                  </span>
                  <span>{filteredDestinations.length} active destinations</span>
                </div>
              </>
            ) : (
              /* Graceful Non-WebGL Fallback */
              <div className="rounded-3xl border border-[#C8A45D]/40 bg-[#0D213D] p-8 text-center">
                <Globe2 className="mx-auto h-12 w-12 text-[#C8A45D]" />
                <h2 className="mt-3 font-serif text-3xl text-white">Interactive Destination Directory</h2>
                <p className="mx-auto mt-2 max-w-md text-xs text-[#FAF8F4]/75">
                  3D WebGL rendering isn&apos;t supported on this device, so browse all {filteredDestinations.length} destinations directly below.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {filteredDestinations.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleSelectDest(d)}
                      className={`rounded-2xl border p-3 text-left transition cursor-pointer ${
                        activeDest?.slug === d.slug
                          ? "border-[#C8A45D] bg-[#C8A45D]/20 text-white"
                          : "border-white/15 bg-white/5 text-[#FAF8F4]/85"
                      }`}
                    >
                      <p className="font-serif text-lg font-semibold">{d.name}</p>
                      <p className="text-[0.65rem] uppercase text-[#C8A45D]">{d.country}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Select Destination Pills */}
            <div className="mt-5">
              <p className="eyebrow-light mb-2.5">
                {filter === "all"
                  ? "All Destinations"
                  : filter === "india"
                  ? "India Destinations"
                  : "International Destinations"}{" "}
                ({filteredDestinations.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {filteredDestinations.map((d) => {
                  const selected = !otherCountryName && activeDest?.slug === d.slug;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleSelectDest(d)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        selected
                          ? "bg-[#C8A45D] text-[#0B1B32] shadow-[0_0_16px_rgba(200,164,93,0.4)]"
                          : "border border-white/15 bg-white/8 text-[#FAF8F4]/85 hover:border-[#C8A45D]/60 hover:text-white"
                      }`}
                    >
                      <MapPin className={`h-3 w-3 ${selected ? "text-[#0B1B32]" : "text-[#C8A45D]"}`} />
                      {d.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: GLASSMORPHISM DESTINATION & PACKAGE PANEL */}
          <aside className="xl:col-span-5">
            {otherCountryName ? (
              <div className="rounded-3xl border border-[#C8A45D]/35 bg-white/8 p-7 backdrop-blur-xl shadow-2xl">
                <p className="eyebrow-light">Custom Global Travel</p>
                <h2 className="mt-2 font-serif text-4xl font-semibold text-white">
                  {otherCountryName}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#FAF8F4]/80">
                  We don&apos;t list a pre-set package for <strong>{otherCountryName}</strong> yet, but COME ON HOLIDAYS crafts personalized international holidays, flights, hotels, and visa guidance worldwide from Latur.
                </p>
                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => openEnquiryModal({ destination: otherCountryName })}
                    className="btn-gold w-full"
                  >
                    Enquire for {otherCountryName}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    to={`/budget-planner?destination=${encodeURIComponent(otherCountryName)}&region=international`}
                    className="btn-outline-light w-full"
                  >
                    <Calculator className="h-4 w-4 text-[#C8A45D]" />
                    Estimate Budget
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsapp_number,
                      `Hello COME ON HOLIDAYS! I selected ${otherCountryName} on your 3D World Map and would like a customized holiday plan.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1E8A4C] px-5 py-3 text-xs font-semibold text-white hover:bg-[#197440]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Enquire on WhatsApp
                  </a>
                </div>
              </div>
            ) : activeDest ? (
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/8 backdrop-blur-xl shadow-2xl">
                {/* Destination Photo Header */}
                <div className="relative h-56 overflow-hidden bg-[#0B1B32]">
                  <img
                    src={activeDest.image_url}
                    alt={`${activeDest.name}, ${activeDest.country}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B32] via-[#0B1B32]/38 to-transparent" />
                  <span className="absolute left-5 top-4 rounded-full bg-[#C8A45D] px-3 py-1 text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[#0B1B32]">
                    {activeDest.region === "india" ? "India" : "International"} · {activeDest.country}
                  </span>
                  <div className="absolute inset-x-5 bottom-4">
                    <h2 className="font-serif text-4xl font-semibold text-white">
                      {activeDest.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#E6D3A7]">{activeDest.tagline}</p>
                  </div>
                </div>

                {/* Info Body */}
                <div className="space-y-5 p-5 sm:p-6">
                  <p className="text-xs leading-relaxed text-[#FAF8F4]/82">
                    {activeDest.description}
                  </p>

                  {/* Best Time & Duration */}
                  <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-[#0B1B32]/55 p-3.5 text-xs">
                    <div className="flex items-start gap-2">
                      <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A45D]" />
                      <div>
                        <span className="block text-[0.6rem] uppercase tracking-wider text-white/55">Best Time</span>
                        <span className="font-semibold text-white">{activeDest.best_time || "Year-round"}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A45D]" />
                      <div>
                        <span className="block text-[0.6rem] uppercase tracking-wider text-white/55">Ideal Stay</span>
                        <span className="font-semibold text-white">{activeDest.ideal_duration || "5–7 Days"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Popular Cities & Attractions */}
                  <div>
                    <p className="eyebrow-light mb-2">Popular Attractions</p>
                    {loadingDetail && !(activeDest.attractions?.length > 0) ? (
                      <div className="h-12 animate-pulse rounded-xl bg-white/10" />
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {(activeDest.attractions?.length
                          ? activeDest.attractions.map((a) => a.name)
                          : activeDest.highlights
                        ).slice(0, 6).map((label) => (
                          <span
                            key={label}
                            className="inline-flex items-center gap-1 rounded-full border border-[#C8A45D]/35 bg-[#C8A45D]/12 px-2.5 py-1 text-[0.68rem] font-medium text-[#E6D3A7]"
                          >
                            <CheckCircle2 className="h-2.5 w-2.5 text-[#C8A45D]" />
                            {label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Primary Navigation CTAs */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link to={`/destinations/${activeDest.slug}`} className="btn-gold py-2.5 text-xs">
                      Explore Destination
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to={`/tours?destination=${encodeURIComponent(activeDest.slug)}`}
                      className="btn-outline-light py-2.5 text-xs"
                    >
                      View Tour Packages
                    </Link>
                  </div>

                  {/* Available Tour Packages Preview */}
                  <div className="border-t border-white/10 pt-4">
                    <p className="eyebrow-light mb-3">
                      Available Packages ({activeTours.length})
                    </p>

                    {activeTours.length > 0 ? (
                      <div className="max-h-[310px] space-y-3 overflow-y-auto pr-1">
                        {activeTours.map((t) => {
                          const waPkgUrl = buildWhatsAppUrl(
                            settings.whatsapp_number,
                            `Hello COME ON HOLIDAYS! I found "${t.title}" (${t.duration_label}) on your 3D World Map. Please share availability and a quote.`
                          );
                          return (
                            <article
                              key={t.id}
                              className="overflow-hidden rounded-2xl border border-white/12 bg-[#0B1B32]/70 p-3"
                            >
                              <div className="flex gap-3">
                                <img
                                  src={t.hero_image}
                                  alt={t.title}
                                  loading="lazy"
                                  className="h-20 w-24 shrink-0 rounded-xl object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                  <h3 className="truncate font-serif text-lg font-semibold text-white">
                                    {t.title}
                                  </h3>
                                  <p className="text-[0.68rem] text-[#C8A45D]">
                                    {t.duration_label} · <strong className="text-white">{formatIndianPrice(t.starting_price, t.currency)}</strong>
                                  </p>
                                  <p className="mt-1 line-clamp-2 text-[0.7rem] text-white/70">
                                    {t.short_description}
                                  </p>
                                </div>
                              </div>

                              {t.inclusions?.length > 0 && (
                                <p className="mt-2 truncate border-t border-white/8 pt-2 text-[0.66rem] text-white/65">
                                  <strong className="text-[#E6D3A7]">Includes:</strong> {t.inclusions.slice(0, 3).join(" · ")}
                                </p>
                              )}

                              <div className="mt-2.5 flex gap-2">
                                <Link
                                  to={`/tours/${t.slug}`}
                                  className="flex-1 rounded-full border border-white/25 py-1.5 text-center text-[0.68rem] font-semibold text-white hover:border-[#C8A45D] hover:text-[#C8A45D]"
                                >
                                  View Details
                                </Link>
                                <a
                                  href={waPkgUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#1E8A4C] py-1.5 text-[0.68rem] font-semibold text-white hover:bg-[#197440]"
                                >
                                  <MessageCircle className="h-3 w-3" />
                                  WhatsApp
                                </a>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-white/12 bg-[#0B1B32]/60 p-5 text-center">
                        <Compass className="mx-auto h-7 w-7 text-[#C8A45D]" />
                        <p className="mt-2 font-serif text-xl text-white">Packages coming soon</p>
                        <p className="mt-1 text-xs text-white/70">
                          Ready-made {activeDest.name} packages are being added. Enquire now for a custom quotation from our Latur team.
                        </p>
                        <button
                          type="button"
                          onClick={() => openEnquiryModal({ destination: activeDest.name })}
                          className="btn-gold mt-3 px-4 py-2 text-xs"
                        >
                          Request Custom Quote
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
