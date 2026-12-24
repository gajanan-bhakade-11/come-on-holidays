import { Link } from "react-router-dom";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./MotionPrimitives";
import { useSite } from "@/context/SiteContext";
import { buildWhatsAppUrl } from "@shared/types";

export function Footer() {
  const { settings } = useSite();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0B1B32] text-[#FAF8F4]">
      <div className="h-[3px] w-full bg-gradient-to-r from-[#0B1B32] via-[#C8A45D] to-[#0B1B32]" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <BrandLogo light />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#FAF8F4]/72">
              Trusted among the leading travel agencies in Latur with {settings.years_experience}+ years of experience crafting domestic and international holidays, group tours, honeymoons, and seamless travel assistance.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp_number,
                  "Hello COME ON HOLIDAYS! I'd like help planning my next holiday."
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#C8A45D] px-4 py-2 text-xs font-bold text-[#0B1B32] transition hover:bg-[#D6B672]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp Us
              </a>
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-[#FAF8F4] transition hover:border-[#C8A45D] hover:text-[#C8A45D]"
              >
                <MapPin className="h-3.5 w-3.5" />
                Get Directions
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="eyebrow-light mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-[#FAF8F4]/75">
              <li><Link to="/" className="hover:text-[#C8A45D]">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#C8A45D]">About Us</Link></li>
              <li><Link to="/tours" className="hover:text-[#C8A45D]">All Tours</Link></li>
              <li><Link to="/explorer" className="hover:text-[#C8A45D]">World Map Explorer</Link></li>
              <li><Link to="/budget-planner" className="hover:text-[#C8A45D]">Budget Planner</Link></li>
              <li><Link to="/group-tours" className="hover:text-[#C8A45D]">Group Tours</Link></li>
              <li><Link to="/custom-holidays" className="hover:text-[#C8A45D]">Custom Holidays</Link></li>
              <li><Link to="/contact" className="hover:text-[#C8A45D]">Contact Us</Link></li>
            </ul>
          </div>

          {/* Domestic & International */}
          <div className="lg:col-span-3 grid grid-cols-2 gap-6">
            <div>
              <h4 className="eyebrow-light mb-4">India</h4>
              <ul className="space-y-2.5 text-sm text-[#FAF8F4]/75">
                <li><Link to="/destinations/kashmir" className="hover:text-[#C8A45D]">Kashmir</Link></li>
                <li><Link to="/destinations/kerala" className="hover:text-[#C8A45D]">Kerala</Link></li>
                <li><Link to="/destinations/rajasthan" className="hover:text-[#C8A45D]">Rajasthan</Link></li>
                <li><Link to="/destinations/himachal-pradesh" className="hover:text-[#C8A45D]">Himachal</Link></li>
                <li><Link to="/destinations/leh-ladakh" className="hover:text-[#C8A45D]">Leh Ladakh</Link></li>
                <li><Link to="/destinations/goa" className="hover:text-[#C8A45D]">Goa</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="eyebrow-light mb-4">World</h4>
              <ul className="space-y-2.5 text-sm text-[#FAF8F4]/75">
                <li><Link to="/destinations/europe" className="hover:text-[#C8A45D]">Europe</Link></li>
                <li><Link to="/destinations/switzerland" className="hover:text-[#C8A45D]">Switzerland</Link></li>
                <li><Link to="/destinations/dubai" className="hover:text-[#C8A45D]">Dubai</Link></li>
                <li><Link to="/destinations/singapore" className="hover:text-[#C8A45D]">Singapore</Link></li>
                <li><Link to="/destinations/bali" className="hover:text-[#C8A45D]">Bali</Link></li>
                <li><Link to="/destinations/japan" className="hover:text-[#C8A45D]">Japan</Link></li>
              </ul>
            </div>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h4 className="eyebrow-light mb-4">Visit Our Office</h4>
            <ul className="space-y-3.5 text-sm text-[#FAF8F4]/78">
              <li className="flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#C8A45D]" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#C8A45D]" />
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="font-semibold text-[#FAF8F4] hover:text-[#C8A45D]">
                  {settings.phone}
                </a>
              </li>
              {settings.email && (
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#C8A45D]" />
                  <a href={`mailto:${settings.email}`} className="hover:text-[#C8A45D]">
                    {settings.email}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#C8A45D]" />
                <span>{settings.business_hours}</span>
              </li>
            </ul>

            <a
              href={settings.google_reviews_url}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#C8A45D] hover:underline"
            >
              <span>Rated {settings.google_rating}/5 ({settings.google_review_count}+ Google reviews)</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#FAF8F4]/55 sm:flex-row">
          <p>© {year} COME ON HOLIDAYS, Latur. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-[#C8A45D]">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#C8A45D]">Terms &amp; Conditions</Link>
            <Link to="/admin" className="inline-flex items-center gap-1 hover:text-[#C8A45D]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
