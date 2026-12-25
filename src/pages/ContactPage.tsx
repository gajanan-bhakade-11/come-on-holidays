import { useEffect } from "react";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useSite } from "@/context/SiteContext";
import { EnquiryForm } from "@/components/EnquiryForm";
import { buildWhatsAppUrl } from "@shared/types";

export function ContactPage() {
  const { settings } = useSite();

  useEffect(() => {
    document.title = "Contact Us | COME ON HOLIDAYS — Signal, Latur";
  }, []);

  return (
    <div className="bg-[#FFFFFF] pt-24 pb-20">
      <section className="bg-[#0A2E6D] py-16 text-[#FFFFFF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="eyebrow-light">Get In Touch</p>
          <h1 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
            Let&apos;s Talk About Your Next Trip
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#FFFFFF]/78">
            Visit our Latur office, call us anytime, or message directly on WhatsApp for quick holiday guidance and transparent quotes.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-[#D2E7FA] bg-white p-7 shadow-sm">
              <h2 className="font-serif text-2xl font-semibold text-[#0A2E6D]">Office Details</h2>

              <div className="mt-6 space-y-5 text-sm text-[#2D4A6F]">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A2E6D] text-[#02a8fc]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#0A2E6D]">Address</p>
                    <p className="mt-0.5 leading-relaxed">{settings.address}</p>
                    <a
                      href={settings.google_maps_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#02a8fc] hover:underline"
                    >
                      Get Directions on Google Maps <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A2E6D] text-[#02a8fc]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#0A2E6D]">Phone</p>
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                      className="mt-0.5 block font-semibold text-[#0A2E6D] hover:text-[#02a8fc]"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                {settings.email && (
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A2E6D] text-[#02a8fc]">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#0A2E6D]">Email</p>
                      <a href={`mailto:${settings.email}`} className="hover:text-[#02a8fc]">
                        {settings.email}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A2E6D] text-[#02a8fc]">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#0A2E6D]">Business Hours</p>
                    <p className="mt-0.5">{settings.business_hours}</p>
                  </div>
                </div>
              </div>

              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp_number,
                  "Hello COME ON HOLIDAYS! I would like to speak with your travel desk."
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1E8A4C] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#197440]"
              >
                <MessageCircle className="h-4 w-4" />
                Message Us on WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#D2E7FA] bg-white p-6 shadow-sm sm:p-9">
              <p className="eyebrow">Request a Callback</p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0A2E6D]">
                Send Us an Enquiry
              </h2>
              <p className="mb-6 mt-1 text-sm text-[#2D4A6F]">
                We respond promptly with holiday suggestions, availability checks, and personalized quotes.
              </p>
              <EnquiryForm source="contact_page" submitLabel="Submit Enquiry" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
