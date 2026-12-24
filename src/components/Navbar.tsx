import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, MessageCircle, Search, X, MapPin, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "./MotionPrimitives";
import { EnquiryForm } from "./EnquiryForm";
import { useSite } from "@/context/SiteContext";
import { buildWhatsAppUrl } from "@shared/types";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "World Map", to: "/explorer" },
  { label: "India Tours", to: "/tours?region=india" },
  { label: "International", to: "/tours?region=international" },
  { label: "Budget Plan", to: "/budget-planner" },
  { label: "Group Tours", to: "/group-tours" },
  { label: "Custom", to: "/custom-holidays" },
  { label: "Contact", to: "/contact" },
];

export function Navbar() {
  const { settings, searchOpen, setSearchOpen, destinations, tours, enquiryModal, closeEnquiryModal } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const isHeroPage = location.pathname === "/" || location.pathname.startsWith("/tours/") || location.pathname.startsWith("/destinations/");
  const solidNav = scrolled || !isHeroPage;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
        closeEnquiryModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen, closeEnquiryModal]);

  const filteredDests = searchTerm.trim()
    ? destinations.filter((d) => d.name.toLowerCase().includes(searchTerm.toLowerCase()) || d.country.toLowerCase().includes(searchTerm.toLowerCase())).slice(0, 5)
    : destinations.filter((d) => d.featured).slice(0, 6);

  const filteredTours = searchTerm.trim()
    ? tours.filter((t) => t.title.toLowerCase().includes(searchTerm.toLowerCase()) || t.short_description.toLowerCase().includes(searchTerm.toLowerCase())).slice(0, 5)
    : tours.filter((t) => t.is_featured).slice(0, 4);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/tours?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          solidNav
            ? "border-b border-[#E6DFD2]/90 bg-[#FAF8F4]/95 py-3 shadow-[0_8px_30px_-18px_rgba(11,27,50,0.22)] backdrop-blur-md"
            : "bg-gradient-to-b from-[#0B1B32]/80 via-[#0B1B32]/35 to-transparent py-4"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0">
            <BrandLogo light={!solidNav} />
          </Link>

          <nav aria-label="Primary Navigation" className="hidden items-center gap-5 xl:flex">
            {NAV_LINKS.map((item) => {
              const active =
                item.to === "/"
                  ? location.pathname === "/"
                  : location.pathname + location.search === item.to ||
                    (item.to !== "/" && !item.to.includes("?") && location.pathname === item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative text-[0.82rem] font-medium tracking-[0.02em] transition-colors whitespace-nowrap ${
                    solidNav
                      ? active
                        ? "text-[#9A7734]"
                        : "text-[#1C2431] hover:text-[#9A7734]"
                      : active
                      ? "text-[#C8A45D]"
                      : "text-[#FAF8F4]/90 hover:text-[#C8A45D]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute -bottom-1.5 left-0 right-0 h-[1.5px] rounded-full bg-[#C8A45D]" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search destinations and tours"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition cursor-pointer ${
                solidNav
                  ? "border-[#DED6C6] text-[#0B1B32] hover:border-[#0B1B32] hover:bg-[#0B1B32]/5"
                  : "border-white/25 text-[#FAF8F4] hover:bg-white/10"
              }`}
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
              className={`hidden items-center gap-2 rounded-full px-4 py-2.5 text-[0.78rem] font-semibold transition sm:inline-flex ${
                solidNav
                  ? "bg-[#0B1B32] text-[#FAF8F4] hover:bg-[#162F54]"
                  : "bg-[#C8A45D] text-[#0B1B32] hover:bg-[#D6B672]"
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open mobile menu"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border xl:hidden cursor-pointer ${
                solidNav
                  ? "border-[#DED6C6] text-[#0B1B32]"
                  : "border-white/25 text-[#FAF8F4]"
              }`}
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
              className="fixed inset-0 z-50 bg-[#0B1B32]/60 backdrop-blur-sm xl:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.28 }}
              className="fixed inset-y-0 right-0 z-50 flex w-[85vw] max-w-sm flex-col bg-[#0B1B32] p-6 text-[#FAF8F4] shadow-2xl xl:hidden"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <BrandLogo light />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close mobile menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#FAF8F4] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="rounded-xl px-4 py-3 text-base font-medium text-[#FAF8F4]/90 transition hover:bg-white/8 hover:text-[#C8A45D]"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="space-y-3 border-t border-white/10 pt-5">
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="block text-center text-sm font-semibold text-[#C8A45D]"
                >
                  {settings.phone}
                </a>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsapp_number,
                    "Hi COME ON HOLIDAYS! I would like to enquire about holiday packages."
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-gold w-full"
                >
                  <MessageCircle className="h-4 w-4" />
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
            className="fixed inset-0 z-[60] flex items-start justify-center bg-[#0B1B32]/70 px-4 pt-20 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E6DFD2] bg-[#FAF8F4] shadow-2xl"
            >
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-[#E6DFD2] px-5 py-4">
                <Search className="h-5 w-5 text-[#9A7734]" />
                <input
                  autoFocus
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search destinations, Europe, Kashmir, Dubai, honeymoon..."
                  className="flex-1 bg-transparent text-base text-[#0B1B32] placeholder-[#8A94A3] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="rounded-full p-1.5 text-[#5A6577] hover:bg-[#EAE3D5] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>

              <div className="max-h-[60vh] space-y-5 overflow-y-auto p-5">
                {filteredDests.length > 0 && (
                  <div>
                    <p className="eyebrow mb-2.5">Destinations</p>
                    <div className="flex flex-wrap gap-2">
                      {filteredDests.map((d) => (
                        <Link
                          key={d.id}
                          to={`/destinations/${d.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#DED6C6] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0B1B32] transition hover:border-[#C8A45D] hover:bg-[#C8A45D]/10"
                        >
                          <MapPin className="h-3 w-3 text-[#9A7734]" />
                          {d.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {filteredTours.length > 0 && (
                  <div>
                    <p className="eyebrow mb-2.5">Holiday Packages</p>
                    <div className="space-y-2">
                      {filteredTours.map((t) => (
                        <Link
                          key={t.id}
                          to={`/tours/${t.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3.5 rounded-2xl border border-[#E6DFD2] bg-white p-2.5 transition hover:border-[#C8A45D]"
                        >
                          <img src={t.hero_image} alt={t.title} className="h-12 w-16 rounded-xl object-cover" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-serif text-base font-semibold text-[#0B1B32]">{t.title}</p>
                            <p className="text-xs text-[#5A6577]">{t.duration_label}</p>
                          </div>
                          <ArrowRight className="mr-1 h-4 w-4 text-[#9A7734]" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-1 text-right">
                  <button type="button" onClick={handleSearchSubmit} className="btn-primary text-xs">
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
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0B1B32]/75 p-4 backdrop-blur-sm"
            onClick={closeEnquiryModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#E6DFD2] bg-[#FAF8F4] p-6 shadow-2xl sm:p-7"
            >
              <button
                type="button"
                onClick={closeEnquiryModal}
                aria-label="Close enquiry dialog"
                className="absolute right-4 top-4 rounded-full p-2 text-[#5A6577] hover:bg-[#EAE3D5] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="eyebrow">Request a Quote</p>
              <h3 className="mt-1 font-serif text-3xl font-semibold text-[#0B1B32]">
                {enquiryModal.tourTitle || "Plan Your Holiday"}
              </h3>
              <p className="mb-5 mt-1 text-sm text-[#5A6577]">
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
