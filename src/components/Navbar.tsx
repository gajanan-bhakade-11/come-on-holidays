import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  Compass,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "./MotionPrimitives";
import { EnquiryForm } from "./EnquiryForm";
import { useSite } from "@/context/SiteContext";
import { buildWhatsAppUrl } from "@shared/types";

type DropdownKey = "india" | "international" | "tours" | null;

export function Navbar() {
  const { settings, searchOpen, setSearchOpen, destinations, tours, enquiryModal, closeEnquiryModal } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpand, setMobileExpand] = useState<DropdownKey>(null);
  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const isHeroPage =
    location.pathname === "/" ||
    location.pathname === "/explorer" ||
    location.pathname.startsWith("/tours/") ||
    location.pathname.startsWith("/destinations/");
  const solidNav = scrolled || !isHeroPage;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
    setMobileExpand(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
        setOpenMenu(null);
        closeEnquiryModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen, closeEnquiryModal]);

  const indiaDests = destinations.filter((d) => d.region === "india").slice(0, 8);
  const intlDests = destinations.filter((d) => d.region === "international").slice(0, 8);

  const filteredDests = searchTerm.trim()
    ? destinations
        .filter(
          (d) =>
            d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            d.country.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .slice(0, 5)
    : destinations.filter((d) => d.featured).slice(0, 6);

  const filteredTours = searchTerm.trim()
    ? tours
        .filter(
          (t) =>
            t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.short_description.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .slice(0, 5)
    : tours.filter((t) => t.is_featured).slice(0, 4);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/tours?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  const handlePlanTrip = () => {
    setMobileOpen(false);
    if (location.pathname === "/") {
      const el = document.getElementById("plan-holiday");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    navigate("/custom-holidays");
  };

  const navItemClass = (active: boolean) =>
    `inline-flex items-center gap-1 whitespace-nowrap text-[0.83rem] font-medium tracking-[0.02em] transition-colors py-2 ${
      solidNav
        ? active
          ? "text-[#F5B94C]"
          : "text-white/88 hover:text-[#F5B94C]"
        : active
        ? "text-[#F5B94C]"
        : "text-white/92 hover:text-[#F5B94C]"
    }`;

  return (
    <>
      <header
        onMouseLeave={() => setOpenMenu(null)}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          solidNav
            ? "border-b border-[#F5B94C]/18 bg-[#071B35]/92 py-3 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.6)] backdrop-blur-xl"
            : "bg-gradient-to-b from-[#071B35]/85 via-[#071B35]/40 to-transparent py-4"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0">
            <BrandLogo light />
          </Link>

          <nav aria-label="Primary Navigation" className="hidden items-center gap-6 xl:flex">
            <Link to="/" className={navItemClass(location.pathname === "/")}>
              Home
            </Link>

            {/* India Dropdown */}
            <div className="relative" onMouseEnter={() => setOpenMenu("india")}>
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === "india" ? null : "india")}
                className={`${navItemClass(location.search.includes("region=india"))} cursor-pointer`}
              >
                India
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu === "india" ? "rotate-180 text-[#F5B94C]" : ""}`} />
              </button>
              <AnimatePresence>
                {openMenu === "india" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full mt-2 w-[360px] rounded-2xl border border-[#F5B94C]/28 bg-[#071B35]/96 p-4 shadow-2xl backdrop-blur-xl"
                  >
                    <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="eyebrow-light">Explore India</span>
                      <Link to="/tours?region=india" className="text-[0.7rem] font-semibold text-white/80 hover:text-[#F5B94C]">
                        All India Tours →
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {indiaDests.map((d) => (
                        <Link
                          key={d.id}
                          to={`/destinations/${d.slug}`}
                          className="flex items-center gap-2.5 rounded-xl p-2 text-xs text-white/88 transition hover:bg-white/10 hover:text-[#F5B94C]"
                        >
                          <img src={d.image_url} alt={d.name} className="h-8 w-8 rounded-lg object-cover" />
                          <span className="truncate font-medium">{d.name}</span>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* International Dropdown */}
            <div className="relative" onMouseEnter={() => setOpenMenu("international")}>
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === "international" ? null : "international")}
                className={`${navItemClass(location.search.includes("region=international"))} cursor-pointer`}
              >
                International
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu === "international" ? "rotate-180 text-[#F5B94C]" : ""}`} />
              </button>
              <AnimatePresence>
                {openMenu === "international" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full mt-2 w-[380px] rounded-2xl border border-[#F5B94C]/28 bg-[#071B35]/96 p-4 shadow-2xl backdrop-blur-xl"
                  >
                    <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="eyebrow-light">World Destinations</span>
                      <Link to="/tours?region=international" className="text-[0.7rem] font-semibold text-white/80 hover:text-[#F5B94C]">
                        All International →
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {intlDests.map((d) => (
                        <Link
                          key={d.id}
                          to={`/destinations/${d.slug}`}
                          className="flex items-center gap-2.5 rounded-xl p-2 text-xs text-white/88 transition hover:bg-white/10 hover:text-[#F5B94C]"
                        >
                          <img src={d.image_url} alt={d.name} className="h-8 w-8 rounded-lg object-cover" />
                          <span className="truncate font-medium">{d.name}</span>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Tours Dropdown */}
            <div className="relative" onMouseEnter={() => setOpenMenu("tours")}>
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === "tours" ? null : "tours")}
                className={`${navItemClass(
                  location.pathname === "/tours" ||
                    location.pathname === "/group-tours" ||
                    location.pathname === "/custom-holidays" ||
                    location.pathname === "/budget-planner"
                )} cursor-pointer`}
              >
                Tours
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu === "tours" ? "rotate-180 text-[#F5B94C]" : ""}`} />
              </button>
              <AnimatePresence>
                {openMenu === "tours" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full mt-2 w-64 rounded-2xl border border-[#F5B94C]/28 bg-[#071B35]/96 p-2.5 shadow-2xl backdrop-blur-xl"
                  >
                    {[
                      { to: "/tours", label: "All Tour Packages", sub: "Filter domestic & world" },
                      { to: "/group-tours", label: "Group Tours", sub: "Shared departures from Latur" },
                      { to: "/custom-holidays", label: "Custom Holidays", sub: "Tailor-made itineraries" },
                      { to: "/budget-planner", label: "Smart Budget Planner", sub: "Instant cost estimate & PDF" },
                      { to: "/about", label: "About Us", sub: "13+ years trusted service" },
                    ].map((link) => (
                      <Link
                        key={link.to}
                        to={link.to}
                        className="block rounded-xl px-3.5 py-2.5 transition hover:bg-white/10"
                      >
                        <span className="block text-xs font-semibold text-white">{link.label}</span>
                        <span className="block text-[0.68rem] text-[#F5B94C]/80">{link.sub}</span>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link to="/explorer" className={navItemClass(location.pathname === "/explorer")}>
              World Map
            </Link>
            <Link to="/contact" className={navItemClass(location.pathname === "/contact")}>
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search destinations and tours"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/22 bg-white/5 text-white transition hover:border-[#F5B94C] hover:text-[#F5B94C] cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            <a
              href={buildWhatsAppUrl(
                settings.whatsapp_number,
                "Hi COME ON HOLIDAYS! I visited your website and would like to plan a holiday."
              )}
              target="_blank"
              rel="noreferrer"
              aria-label="Chat on WhatsApp"
              className="hidden items-center gap-1.5 rounded-full border border-white/22 bg-white/8 px-3.5 py-2.5 text-[0.76rem] font-semibold text-white transition hover:border-[#F5B94C] hover:text-[#F5B94C] md:inline-flex"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#F5B94C]" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handlePlanTrip}
              className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F5B94C] to-[#FF9B54] px-4 py-2.5 text-[0.78rem] font-bold text-[#071B35] shadow-[0_8px_24px_-8px_rgba(245,185,76,0.55)] transition hover:scale-[1.03] sm:inline-flex cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Plan Your Trip</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open mobile menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/5 text-white xl:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-[#071B35]/70 backdrop-blur-sm xl:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.28 }}
              className="fixed inset-y-0 right-0 z-50 flex w-[86vw] max-w-sm flex-col border-l border-[#F5B94C]/20 bg-[#071B35] p-6 text-white shadow-2xl xl:hidden"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <BrandLogo light />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close mobile menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="mt-5 flex flex-1 flex-col gap-1 overflow-y-auto">
                <Link to="/" className="rounded-xl px-4 py-3 text-base font-medium hover:bg-white/8 hover:text-[#F5B94C]">
                  Home
                </Link>

                {/* Mobile India */}
                <div>
                  <button
                    type="button"
                    onClick={() => setMobileExpand(mobileExpand === "india" ? null : "india")}
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-base font-medium hover:bg-white/8 cursor-pointer"
                  >
                    <span>India</span>
                    <ChevronDown className={`h-4 w-4 transition ${mobileExpand === "india" ? "rotate-180 text-[#F5B94C]" : ""}`} />
                  </button>
                  {mobileExpand === "india" && (
                    <div className="mb-2 ml-4 space-y-1 border-l border-[#F5B94C]/30 pl-3">
                      <Link to="/tours?region=india" className="block py-1.5 text-sm text-[#F5B94C]">All India Tours</Link>
                      {indiaDests.map((d) => (
                        <Link key={d.id} to={`/destinations/${d.slug}`} className="block py-1.5 text-sm text-white/80 hover:text-white">
                          {d.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mobile International */}
                <div>
                  <button
                    type="button"
                    onClick={() => setMobileExpand(mobileExpand === "international" ? null : "international")}
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-base font-medium hover:bg-white/8 cursor-pointer"
                  >
                    <span>International</span>
                    <ChevronDown className={`h-4 w-4 transition ${mobileExpand === "international" ? "rotate-180 text-[#F5B94C]" : ""}`} />
                  </button>
                  {mobileExpand === "international" && (
                    <div className="mb-2 ml-4 space-y-1 border-l border-[#F5B94C]/30 pl-3">
                      <Link to="/tours?region=international" className="block py-1.5 text-sm text-[#F5B94C]">All International Tours</Link>
                      {intlDests.map((d) => (
                        <Link key={d.id} to={`/destinations/${d.slug}`} className="block py-1.5 text-sm text-white/80 hover:text-white">
                          {d.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mobile Tours */}
                <div>
                  <button
                    type="button"
                    onClick={() => setMobileExpand(mobileExpand === "tours" ? null : "tours")}
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-base font-medium hover:bg-white/8 cursor-pointer"
                  >
                    <span>Tours</span>
                    <ChevronDown className={`h-4 w-4 transition ${mobileExpand === "tours" ? "rotate-180 text-[#F5B94C]" : ""}`} />
                  </button>
                  {mobileExpand === "tours" && (
                    <div className="mb-2 ml-4 space-y-1 border-l border-[#F5B94C]/30 pl-3">
                      <Link to="/tours" className="block py-1.5 text-sm text-white/85">All Tour Packages</Link>
                      <Link to="/group-tours" className="block py-1.5 text-sm text-white/85">Group Tours</Link>
                      <Link to="/custom-holidays" className="block py-1.5 text-sm text-white/85">Custom Holidays</Link>
                      <Link to="/budget-planner" className="block py-1.5 text-sm text-[#F5B94C]">Smart Budget Planner</Link>
                    </div>
                  )}
                </div>

                <Link to="/explorer" className="flex items-center gap-2 rounded-xl px-4 py-3 text-base font-medium hover:bg-white/8 hover:text-[#F5B94C]">
                  <Compass className="h-4 w-4 text-[#F5B94C]" />
                  World Map
                </Link>
                <Link to="/about" className="rounded-xl px-4 py-3 text-base font-medium hover:bg-white/8 hover:text-[#F5B94C]">
                  About Us
                </Link>
                <Link to="/contact" className="rounded-xl px-4 py-3 text-base font-medium hover:bg-white/8 hover:text-[#F5B94C]">
                  Contact
                </Link>
              </nav>
              <div className="space-y-3 border-t border-white/10 pt-5">
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="block text-center text-sm font-semibold text-[#F5B94C]"
                >
                  {settings.phone}
                </a>
                <button type="button" onClick={handlePlanTrip} className="btn-sunset w-full">
                  <Sparkles className="h-4 w-4" />
                  Plan Your Trip
                </button>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsapp_number,
                    "Hi COME ON HOLIDAYS! I would like to enquire about holiday packages."
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline-light w-full"
                >
                  <MessageCircle className="h-4 w-4 text-[#F5B94C]" />
                  Chat on WhatsApp
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-start justify-center bg-[#071B35]/78 px-4 pt-20 backdrop-blur-md"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#F5B94C]/35 bg-[#0B2545] text-white shadow-2xl"
            >
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-white/12 px-5 py-4">
                <Search className="h-5 w-5 text-[#F5B94C]" />
                <input
                  autoFocus
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search destinations, Europe, Kashmir, Dubai, honeymoon..."
                  className="flex-1 bg-transparent text-base text-white placeholder-white/50 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="rounded-full p-1.5 text-white/70 hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>

              <div className="max-h-[60vh] space-y-5 overflow-y-auto p-5">
                {filteredDests.length > 0 && (
                  <div>
                    <p className="eyebrow-light mb-2.5">Destinations</p>
                    <div className="flex flex-wrap gap-2">
                      {filteredDests.map((d) => (
                        <Link
                          key={d.id}
                          to={`/destinations/${d.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-[#F5B94C] hover:bg-[#F5B94C]/15"
                        >
                          <MapPin className="h-3 w-3 text-[#F5B94C]" />
                          {d.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {filteredTours.length > 0 && (
                  <div>
                    <p className="eyebrow-light mb-2.5">Holiday Packages</p>
                    <div className="space-y-2">
                      {filteredTours.map((t) => (
                        <Link
                          key={t.id}
                          to={`/tours/${t.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3.5 rounded-2xl border border-white/12 bg-[#071B35]/65 p-2.5 transition hover:border-[#F5B94C]/60"
                        >
                          <img src={t.hero_image} alt={t.title} className="h-12 w-16 rounded-xl object-cover" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-serif text-base font-semibold text-white">{t.title}</p>
                            <p className="text-xs text-[#F5B94C]/85">{t.duration_label}</p>
                          </div>
                          <ArrowRight className="mr-1 h-4 w-4 text-[#F5B94C]" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-1 text-right">
                  <button type="button" onClick={handleSearchSubmit} className="btn-gold text-xs">
                    View All Matching Tours
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Quick Enquiry Modal */}
      <AnimatePresence>
        {enquiryModal.open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#071B35]/78 p-4 backdrop-blur-sm"
            onClick={closeEnquiryModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#F5B94C]/35 bg-[#F8F9FC] p-6 shadow-2xl sm:p-7"
            >
              <button
                type="button"
                onClick={closeEnquiryModal}
                aria-label="Close enquiry dialog"
                className="absolute right-4 top-4 rounded-full p-2 text-[#526179] hover:bg-[#E6EAF2] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="eyebrow">Request a Quote</p>
              <h3 className="mt-1 font-serif text-3xl font-semibold text-[#071B35]">
                {enquiryModal.tourTitle || "Plan Your Holiday"}
              </h3>
              <p className="mb-5 mt-1 text-sm text-[#526179]">
                Share your dates and group size. Our Latur specialists will send a customized quote with no obligation.
              </p>
              <EnquiryForm
                defaultDestination={enquiryModal.destination}
                tourId={enquiryModal.tourId}
                tourTitle={enquiryModal.tourTitle}
                source="modal"
                compact
                submitLabel="Request Custom Quote"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
