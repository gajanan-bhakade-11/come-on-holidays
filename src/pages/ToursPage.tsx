import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Filter, Search, X } from "lucide-react";
import { api } from "@/lib/api";
import type { TourPackage } from "@shared/types";
import { TourCard } from "@/components/TourCard";
import { useSite } from "@/context/SiteContext";

const CATEGORIES = [
  { id: "all", label: "All Categories" },
  { id: "family", label: "Family Holidays" },
  { id: "group", label: "Group Tours" },
  { id: "honeymoon", label: "Honeymoon" },
  { id: "adventure", label: "Adventure" },
  { id: "senior", label: "Senior Citizen" },
  { id: "corporate", label: "Corporate Travel" },
  { id: "student", label: "Student Tours" },
  { id: "customized", label: "Customized" },
];

export function ToursPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { destinations } = useSite();

  const [tours, setTours] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get("q") || "";
  const region = searchParams.get("region") || "all";
  const category = searchParams.get("category") || "all";
  const destination = searchParams.get("destination") || "";
  const sort = searchParams.get("sort") || "featured";
  const maxDays = searchParams.get("maxDays") || "";

  const [localSearch, setLocalSearch] = useState(q);

  useEffect(() => {
    setLocalSearch(q);
  }, [q]);

  useEffect(() => {
    document.title =
      region === "india"
        ? "India Holiday Packages | COME ON HOLIDAYS Latur"
        : region === "international"
        ? "International Tour Packages | COME ON HOLIDAYS Latur"
        : "Explore All Tour Packages | COME ON HOLIDAYS Latur";

    setLoading(true);
    const params: Record<string, string> = {};
    if (q) params.q = q;
    if (region !== "all") params.region = region;
    if (category !== "all") params.category = category;
    if (destination) params.destination = destination;
    if (sort) params.sort = sort;
    if (maxDays) params.maxDays = maxDays;

    api
      .getTours(params)
      .then(setTours)
      .catch(() => setTours([]))
      .finally(() => setLoading(false));
  }, [q, region, category, destination, sort, maxDays]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "all") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const clearAll = () => {
    setLocalSearch("");
    setSearchParams({});
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam("q", localSearch.trim());
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] pt-24 pb-20">
      <div className="border-b border-[#E6DFD2] bg-[#0B1B32] py-14 text-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="eyebrow-light">Curated Collection</p>
          <h1 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
            {region === "india"
              ? "India Tour Packages"
              : region === "international"
              ? "International Holiday Packages"
              : q
              ? `Search Results for "${q}"`
              : "Explore All Holiday Packages"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#FAF8F4]/78">
            Filter by region, travel style, or duration. Every package is customizable from Latur, Pune, Mumbai, or Hyderabad.
          </p>

          <form onSubmit={handleSearch} className="mt-6 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7734]" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search destination or package..."
                className="w-full rounded-full bg-white py-3 pl-10 pr-4 text-sm text-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]"
              />
            </div>
            <button type="submit" className="btn-gold">Search</button>
          </form>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter Bar */}
        <div className="flex flex-col gap-4 rounded-2xl border border-[#E6DFD2] bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9A7734]">
              <Filter className="h-3.5 w-3.5" /> Filter:
            </span>

            <select
              value={region}
              onChange={(e) => updateParam("region", e.target.value)}
              className="rounded-xl border border-[#DED6C6] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#0B1B32]"
            >
              <option value="all">All Regions</option>
              <option value="india">India (Domestic)</option>
              <option value="international">International</option>
            </select>

            <select
              value={category}
              onChange={(e) => updateParam("category", e.target.value)}
              className="rounded-xl border border-[#DED6C6] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#0B1B32]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>

            <select
              value={destination}
              onChange={(e) => updateParam("destination", e.target.value)}
              className="rounded-xl border border-[#DED6C6] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#0B1B32]"
            >
              <option value="">All Destinations</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.slug}>{d.name}</option>
              ))}
            </select>

            <select
              value={maxDays}
              onChange={(e) => updateParam("maxDays", e.target.value)}
              className="rounded-xl border border-[#DED6C6] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#0B1B32]"
            >
              <option value="">Any Duration</option>
              <option value="5">Up to 5 Days</option>
              <option value="7">Up to 7 Days</option>
              <option value="10">Up to 10 Days</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={sort}
              onChange={(e) => updateParam("sort", e.target.value)}
              className="rounded-xl border border-[#DED6C6] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#0B1B32]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="duration_asc">Duration: Short to Long</option>
              <option value="duration_desc">Duration: Long to Short</option>
            </select>
            {(q || region !== "all" || category !== "all" || destination || maxDays) && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 rounded-full border border-[#DED6C6] px-3 py-2 text-xs font-semibold text-[#5A6577] hover:text-[#0B1B32] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </div>
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#5A6577]">
          {loading ? "Loading packages..." : `${tours.length} Holiday ${tours.length === 1 ? "Package" : "Packages"} Found`}
        </p>

        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-2xl bg-[#EAE3D5]" />
            ))}
          </div>
        ) : tours.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tours.map((t) => (
              <TourCard key={t.id} tour={t} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-[#E6DFD2] bg-white p-14 text-center">
            <h2 className="font-serif text-3xl text-[#0B1B32]">Looking for a bespoke route?</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#5A6577]">
              We didn&apos;t find an exact pre-listed package for your search, but our Latur specialists can design a custom itinerary for any destination worldwide.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={clearAll} className="btn-outline-navy">Reset Filters</button>
              <Link to="/custom-holidays" className="btn-primary">Request Custom Holiday</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
