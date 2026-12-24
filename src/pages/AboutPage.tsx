import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Bus,
  Compass,
  FileCheck2,
  Globe2,
  GraduationCap,
  MapPin,
  Plane,
  Ship,
  Star,
  TrainFront,
  Users,
} from "lucide-react";
import { useSite } from "@/context/SiteContext";
import { AnimatedCounter, FadeIn } from "@/components/MotionPrimitives";

const SERVICES = [
  { icon: Compass, title: "Private & Custom Tours", desc: "Tailor-made holidays designed around your family's schedule, comfort, and interests." },
  { icon: Users, title: "Group & Family Tours", desc: "Coordinated departures across India and worldwide with attentive management." },
  { icon: GraduationCap, title: "Educational & Campus Tours", desc: "Well-supervised school, college, and academic excursion planning from Latur." },
  { icon: Plane, title: "Airline & Railway Ticketing", desc: "Domestic and international flight assistance plus convenient train booking support." },
  { icon: FileCheck2, title: "Passport & Visa Guidance", desc: "Clear documentation support for passports, travel insurance, and tourist visas." },
  { icon: Bus, title: "Bus, Coach & Car Rentals", desc: "Comfortable AC road transport for group sightseeing, weddings, and outstation trips." },
  { icon: Ship, title: "Boat & Backwater Tours", desc: "Kerala houseboats, Dal Lake shikaras, coastal cruises, and island transfers." },
  { icon: Globe2, title: "Domestic & Global Sightseeing", desc: "Verified local guides, curated entry tickets, and transparent day-by-day plans." },
];

export function AboutPage() {
  const { settings } = useSite();

  useEffect(() => {
    document.title = "About Us | COME ON HOLIDAYS Latur";
  }, []);

  return (
    <div className="bg-[#FAF8F4] pt-24 pb-20">
      <section className="bg-[#0B1B32] py-20 text-[#FAF8F4]">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <p className="eyebrow-light">Our Story</p>
          <h1 className="mt-3 font-serif text-4xl font-medium sm:text-6xl">
            Trusted Travel Planning From Latur to the World
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#FAF8F4]/78">
            For over {settings.years_experience} years, COME ON HOLIDAYS has helped families, couples, students, and corporate teams across Latur and Marathwada travel with clarity, comfort, and peace of mind.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <FadeIn>
            <div className="overflow-hidden rounded-3xl border border-[#E6DFD2] bg-white shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1400&q=80"
                alt="Scenic mountain lake travel landscape"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <p className="eyebrow">Who We Are</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32]">
              Built on Honesty, Care &amp; Local Trust
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5A6577] sm:text-base">
              Located conveniently at Municipal Complex, Mini Market Road, Signal in Latur, COME ON HOLIDAYS is built around a simple belief: great holidays start with honest advice and clearly explained plans.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#5A6577] sm:text-base">
              Before you book, our team walks through every detail—hotel locations, transfers, meal preferences, houseboat boarding, sightseeing inclusions, and visa checklists—so you depart feeling confident and cared for.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#E6DFD2] pt-6">
              <div>
                <p className="font-serif text-3xl font-semibold text-[#0B1B32]">
                  <AnimatedCounter target={Number(settings.years_experience) || 13} suffix="+" />
                </p>
                <p className="text-[0.68rem] font-bold uppercase tracking-wider text-[#9A7734]">Years</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-[#0B1B32]">
                  <AnimatedCounter target={Number(settings.google_rating) || 4.7} decimals={1} />
                </p>
                <p className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-wider text-[#9A7734]">
                  <Star className="h-3 w-3 fill-current" /> Google
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-[#0B1B32]">
                  <AnimatedCounter target={Number(settings.google_review_count) || 158} suffix="+" />
                </p>
                <p className="text-[0.68rem] font-bold uppercase tracking-wider text-[#9A7734]">Reviews</p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="bg-[#F2EDE3]/75 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="eyebrow">Full-Service Travel Partner</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B1B32] sm:text-5xl">
              Services We Offer
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s) => (
              <div key={s.title} className="rounded-2xl border border-[#E6DFD2] bg-white p-6 shadow-sm">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1B32] text-[#C8A45D]">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#0B1B32]">{s.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5A6577]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pt-20 text-center sm:px-6 lg:px-8">
        <Award className="mx-auto h-10 w-10 text-[#9A7734]" />
        <h2 className="mt-3 font-serif text-4xl font-medium text-[#0B1B32]">
          Ready to Plan Your Next Journey?
        </h2>
        <p className="mx-auto mt-3 flex max-w-xl items-center justify-center gap-2 text-sm text-[#5A6577]">
          <MapPin className="h-4 w-4 shrink-0 text-[#9A7734]" />
          {settings.address}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/custom-holidays" className="btn-primary">Plan a Custom Holiday</Link>
          <Link to="/contact" className="btn-outline-navy">Contact Our Latur Office</Link>
        </div>
        <div className="mt-4 inline-flex items-center gap-2 text-xs text-[#5A6577]">
          <TrainFront className="h-3.5 w-3.5 text-[#9A7734]" /> Railway, Air, Passport &amp; Holiday Desk · Open 24 Hours
        </div>
      </section>
    </div>
  );
}
