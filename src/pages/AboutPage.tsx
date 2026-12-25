import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Bus,
  Compass,
  FileCheck2,
  Globe2,
  GraduationCap,
  Handshake,
  HeartHandshake,
  MapPin,
  Plane,
  ShieldCheck,
  Ship,
  Sparkles,
  Star,
  TrainFront,
  Users,
} from "lucide-react";
import { useSite } from "@/context/SiteContext";
import { AnimatedCounter, FadeIn } from "@/components/MotionPrimitives";

const BRAND_VALUES = [
  {
    icon: HeartHandshake,
    title: "Customer First",
    desc: "Every itinerary, hotel choice, and transfer is built around your comfort, safety, and travel dreams.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Reliability",
    desc: "13+ years of honest advice, transparent quotes, and dependable assistance from departure to return.",
  },
  {
    icon: Award,
    title: "Quality & Excellence",
    desc: "Verified accommodations, curated experiences, and high standards in every journey we organize.",
  },
];

const BRAND_PERSONALITY = [
  { icon: Compass, label: "Adventurous", desc: "Inspiring journeys across India and worldwide." },
  { icon: Handshake, label: "Trustworthy", desc: "4.7/5 Google rating backed by 158+ real reviews." },
  { icon: Sparkles, label: "Modern & Professional", desc: "Seamless digital planning with personal local care." },
];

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
    document.title = "About Us | Comeon Holidays – Your Journey, Our Passion!";
  }, []);

  return (
    <div className="bg-[#FFFFFF] pt-24 pb-20">
      <section className="bg-[#0A2E6D] py-20 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <p className="eyebrow-light">About The Brand</p>
          <h1 className="mt-3 font-serif text-4xl font-medium sm:text-6xl">
            Comeon Holidays
          </h1>
          <p className="font-script mt-3 text-4xl text-[#87CEEB] sm:text-5xl">
            Your Journey, Our Passion!
          </p>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/85">
            At Comeon Holidays, we believe that travelling is more than just visiting places; it&apos;s about creating unforgettable memories, discovering new cultures, and experiencing the beauty of the world.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <FadeIn>
            <div className="overflow-hidden rounded-3xl border border-[#D2E7FA] bg-white shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1400&q=80"
                alt="Scenic mountain lake travel landscape"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <p className="eyebrow">Who We Are</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0A2E6D]">
              Making Every Journey Comfortable, Exciting &amp; Memorable
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#2D4A6F] sm:text-base">
              We are a travel and tourism company dedicated to making every journey comfortable, exciting, and memorable. From exploring beautiful destinations to planning your dream holidays, we aim to make travel easy, enjoyable, and accessible for everyone.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#2D4A6F] sm:text-base">
              Our goal is to provide reliable travel services, personalized experiences, and memorable journeys that bring people closer to the world. Based in Signal, Latur, we have proudly served families, couples, students, and groups for over {settings.years_experience} years.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#D2E7FA] pt-6">
              <div>
                <p className="font-serif text-3xl font-semibold text-[#0A2E6D]">
                  <AnimatedCounter target={Number(settings.years_experience) || 13} suffix="+" />
                </p>
                <p className="text-[0.68rem] font-bold uppercase tracking-wider text-[#02a8fc]">Years</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-[#0A2E6D]">
                  <AnimatedCounter target={Number(settings.google_rating) || 4.7} decimals={1} />
                </p>
                <p className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-wider text-[#02a8fc]">
                  <Star className="h-3 w-3 fill-current text-[#fc0202]" /> Google
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-[#0A2E6D]">
                  <AnimatedCounter target={Number(settings.google_review_count) || 158} suffix="+" />
                </p>
                <p className="text-[0.68rem] font-bold uppercase tracking-wider text-[#02a8fc]">Reviews</p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Official Brand Values & Personality */}
      <section className="border-y border-[#D2E7FA] bg-[#F0F7FE] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="eyebrow">What Guides Us</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#0A2E6D] sm:text-5xl">
              Our Brand Values
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {BRAND_VALUES.map((v) => (
              <div key={v.title} className="glow-border-hover rounded-2xl border border-[#D2E7FA] bg-white p-7 text-center shadow-sm">
                <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A2E6D] text-[#87CEEB]">
                  <v.icon className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#0A2E6D]">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#2D4A6F]">{v.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 rounded-3xl bg-[#0A2E6D] p-7 text-white md:grid-cols-3">
            {BRAND_PERSONALITY.map((p) => (
              <div key={p.label} className="flex items-start gap-3.5 p-2">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#02a8fc] text-white">
                  <p.icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-serif text-xl font-semibold text-white">{p.label}</h4>
                  <p className="mt-0.5 text-xs text-[#87CEEB]">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="eyebrow">Full-Service Travel Partner</p>
          <h2 className="mt-2 font-serif text-4xl font-medium text-[#0A2E6D] sm:text-5xl">
            Services We Offer
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <div key={s.title} className="glow-border-hover rounded-2xl border border-[#D2E7FA] bg-white p-6 shadow-sm">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A2E6D] text-[#87CEEB]">
                <s.icon className="h-5 w-5" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#0A2E6D]">{s.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#2D4A6F]">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <Award className="mx-auto h-10 w-10 text-[#02a8fc]" />
        <h2 className="mt-3 font-serif text-4xl font-medium text-[#0A2E6D]">
          Ready to Plan Your Next Journey?
        </h2>
        <p className="mx-auto mt-3 flex max-w-xl items-center justify-center gap-2 text-sm text-[#2D4A6F]">
          <MapPin className="h-4 w-4 shrink-0 text-[#fc0202]" />
          {settings.address}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/custom-holidays" className="btn-sunset">Plan a Custom Holiday</Link>
          <Link to="/contact" className="btn-outline-navy">Contact Our Latur Office</Link>
        </div>
        <div className="mt-4 inline-flex items-center gap-2 text-xs text-[#2D4A6F]">
          <TrainFront className="h-3.5 w-3.5 text-[#02a8fc]" /> Railway, Air, Passport &amp; Holiday Desk · Open 24 Hours
        </div>
      </section>
    </div>
  );
}
