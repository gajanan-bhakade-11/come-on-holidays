import { Link } from "react-router-dom";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./MotionPrimitives";
import { useSite } from "@/context/SiteContext";
import { buildWhatsAppUrl } from "@shared/types";

export function Footer() {
  const { settings } = useSite();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#071B35] text-white">
      <div className="h-[3px] w-full bg-gradient-to-r from-[#071B35] via-[#F5B94C] via-50% to-[#FF9B54]" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandLogo light />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/72">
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
                className="btn-sunset px-4 py-2 text-xs"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp Us
              </a>
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/22 px-4 py-2 text-xs font-semibold text-white transition hover:border-[#F5B94C] hover:text-[#F5B94C]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#F5B94C]" />
                Get Directions
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="eyebrow-light mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><Link to="/" className="hover:text-[#F5B94C]">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#F5B94C]">About Us</Link></li>
              <li><Link to="/tours" className="hover:text-[#F5B94C]">All Tours</Link></li>
              <li><Link to="/explorer" className="hover:text-[#F5B94C]">3D World Map</Link></li>
              <li><Link to="/budget-planner" className="hover:text-[#F5B94C]">Budget Planner</Link></li>
              <li><Link to="/group-tours" className="hover:text-[#F5B94C]">Group Tours</Link></li>
              <li><Link to="/custom-holidays" className="hover:text-[#F5B94C]">Custom Holidays</Link></li>
              <li><Link to="/contact" className="hover:text-[#F5B94C]">Contact Us</Link></li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-6 lg:col-span-3">
            <div>
              <h4 className="eyebrow-light mb-4">India</h4>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><Link to="/destinations/kashmir" className="hover:text-[#F5B94C]">Kashmir</Link></li>
                <li><Link to="/destinations/kerala" className="hover:text-[#F5B94C]">Kerala</Link></li>
                <li><Link to="/destinations/rajasthan" className="hover:text-[#F5B94C]">Rajasthan</Link></li>
                <li><Link to="/destinations/himachal-pradesh" className="hover:text-[#F5B94C]">Himachal</Link></li>
                <li><Link to="/destinations/leh-ladakh" className="hover:text-[#F5B94C]">Leh Ladakh</Link></li>
                <li><Link to="/destinations/goa" className="hover:text-[#F5B94C]">Goa</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="eyebrow-light mb-4">World</h4>
              <ul className="space-y-2.5 text-sm text-white/75">
                <li><Link to="/destinations/europe" className="hover:text-[#F5B94C]">Europe</Link></li>
                <li><Link to="/destinations/switzerland" className="hover:text-[#F5B94C]">Switzerland</Link></li>
                <li><Link to="/destinations/dubai" className="hover:text-[#F5B94C]">Dubai</Link></li>
                <li><Link to="/destinations/singapore" className="hover:text-[#F5B94C]">Singapore</Link></li>
                <li><Link to="/destinations/bali" className="hover:text-[#F5B94C]">Bali</Link></li>
                <li><Link to="/destinations/japan" className="hover:text-[#F5B94C]">Japan</Link></li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h4 className="eyebrow-light mb-4">Visit Our Office</h4>
            <ul className="space-y-3.5 text-sm text-white/78">
              <li className="flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#F5B94C]" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#F5B94C]" />
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="font-semibold text-white hover:text-[#F5B94C]">
                  {settings.phone}
                </a>
              </li>
              {settings.email && (
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#F5B94C]" />
                  <a href={`mailto:${settings.email}`} className="hover:text-[#F5B94C]">
                    {settings.email}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#FF9B54]" />
                <span>{settings.business_hours}</span>
              </li>
            </ul>

            <a
              href={settings.google_reviews_url}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#F5B94C] hover:underline"
            >
              <span>Rated {settings.google_rating}/5 ({settings.google_review_count}+ Google reviews)</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/55 sm:flex-row">
          <p>© {year} COME ON HOLIDAYS – Latur. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-[#F5B94C]">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#F5B94C]">Terms &amp; Conditions</Link>
            <Link to="/admin" className="inline-flex items-center gap-1 hover:text-[#F5B94C]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
