import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  Download,
  Lightbulb,
  Link2,
  Loader2,
  MessageCircle,
  PiggyBank,
  Plane,
  Plus,
  Minus,
  Shield,
  Sparkles,
  Trash2,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";
import {
  calculateBudgetEstimate,
  CURRENCY_RATES,
  DEPARTURE_HUBS,
  formatMoney,
  type BudgetPlanInput,
  type BudgetTier,
  type DisplayCurrency,
  type MealPlan,
  type SeasonType,
  type TransportMode,
} from "@shared/budget";
import { buildWhatsAppUrl } from "@shared/types";
import { useSite } from "@/context/SiteContext";
import { api } from "@/lib/api";

interface SavedPlan {
  id: string;
  savedAt: string;
  input: BudgetPlanInput;
  expectedTotal: number;
  perPerson: number;
}

const STORAGE_KEY = "coh_saved_budget_plans_v1";

const POPULAR_CHIPS: { name: string; region: "india" | "international" }[] = [
  { name: "Kashmir", region: "india" },
  { name: "Kerala", region: "india" },
  { name: "Rajasthan", region: "india" },
  { name: "Leh Ladakh", region: "india" },
  { name: "Goa", region: "india" },
  { name: "Europe", region: "international" },
  { name: "Switzerland", region: "international" },
  { name: "Dubai", region: "international" },
  { name: "Singapore", region: "international" },
  { name: "Bali", region: "international" },
  { name: "Japan", region: "international" },
  { name: "Maldives", region: "international" },
];

function CounterControl({
  label,
  sub,
  value,
  min = 0,
  max = 40,
  onChange,
}: {
  label: string;
  sub?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-[#E6DFD2] bg-[#FAF8F4] px-3.5 py-2.5">
      <div>
        <p className="text-xs font-semibold text-[#0B1B32]">{label}</p>
        {sub && <p className="text-[0.65rem] text-[#5A6577]">{sub}</p>}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          aria-label={`Decrease ${label}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#D8CEBC] bg-white text-[#0B1B32] hover:border-[#0B1B32] cursor-pointer"
        >
          <Minus className="h-3 w-3" />
        </button>
        <span className="w-6 text-center text-sm font-bold text-[#0B1B32]">{value}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          aria-label={`Increase ${label}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#D8CEBC] bg-white text-[#0B1B32] hover:border-[#0B1B32] cursor-pointer"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

function DonutChart({
  items,
  centerLabel,
  centerSub,
}: {
  items: { key: string; label: string; amount: number; percent: number; color: string }[];
  centerLabel: string;
  centerSub: string;
}) {
  const radius = 64;
  const stroke = 20;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="relative mx-auto flex h-48 w-48 items-center justify-center">
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
        <circle cx="90" cy="90" r={radius} fill="none" stroke="#EFEAE0" strokeWidth={stroke} />
        {items.map((item) => {
          const dash = Math.max(0, (item.percent / 100) * circumference);
          const curOffset = offset;
          offset += dash;
          return (
            <circle
              key={item.key}
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={item.color}
              strokeWidth={stroke}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-curOffset}
              className="transition-all duration-500"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <span className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#9A7734]">
          {centerSub}
        </span>
        <span className="mt-0.5 font-serif text-xl font-bold text-[#0B1B32] leading-tight">
          {centerLabel}
        </span>
      </div>
    </div>
  );
}

export function BudgetPlannerPage() {
  const [searchParams] = useSearchParams();
  const { settings, destinations } = useSite();

  const initialDest = searchParams.get("destination") || "Switzerland";
  const initialRegion = (searchParams.get("region") === "india" ? "india" : "international") as "india" | "international";
  const initialDays = Math.min(21, Math.max(2, Number(searchParams.get("days")) || (initialRegion === "india" ? 6 : 7)));
  const initialTier = (["budget", "standard", "luxury"].includes(searchParams.get("tier") || "")
    ? searchParams.get("tier")
    : "standard") as BudgetTier;

  const [currency, setCurrency] = useState<DisplayCurrency>("INR");
  const [input, setInput] = useState<BudgetPlanInput>({
    planName: `${initialDest} Holiday Plan`,
    destination: initialDest,
    region: initialRegion,
    adults: Math.max(1, Number(searchParams.get("adults")) || 2),
    childrenWithBed: 0,
    childrenNoBed: 0,
    infants: 0,
    days: initialDays,
    tier: initialTier,
    departureHub: DEPARTURE_HUBS[0],
    transport: "flight_economy",
    mealPlan: initialRegion === "india" ? "map" : "cp",
    season: "standard",
    rooms: 0,
    addons: {
      visa: initialRegion === "international",
      insurance: true,
      privateTransfers: true,
      sightseeing: true,
      adventure: true,
    },
    bufferPercent: 10,
    targetBudget: null,
    travelDate: "",
  });

  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>([]);
  const [toast, setToast] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);

  // Send budget plan as DB enquiry
  const [showSendForm, setShowSendForm] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [sendingLead, setSendingLead] = useState(false);
  const [leadSent, setLeadSent] = useState(false);
  const [leadError, setLeadError] = useState("");

  useEffect(() => {
    document.title = "Smart Holiday Budget Planner | COME ON HOLIDAYS Latur";
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSavedPlans(JSON.parse(raw));
    } catch {}
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const estimate = useMemo(() => calculateBudgetEstimate(input), [input]);

  const selectDestination = (name: string, regionHint?: "india" | "international") => {
    const match = destinations.find((d) => d.name.toLowerCase() === name.toLowerCase());
    const region = regionHint || match?.region || input.region;
    setInput((prev) => ({
      ...prev,
      destination: name,
      region,
      planName: `${name} Holiday Plan`,
      mealPlan: region === "india" ? "map" : "cp",
      transport: region === "india" && prev.transport === "flight_premium" ? "flight_economy" : prev.transport === "road_latur" && region === "international" ? "flight_economy" : prev.transport,
      addons: {
        ...prev.addons,
        visa: region === "international",
      },
    }));
  };

  const handleSavePlan = () => {
    const entry: SavedPlan = {
      id: String(Date.now()),
      savedAt: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      input: { ...input, addons: { ...input.addons } },
      expectedTotal: estimate.expectedTotal,
      perPerson: estimate.perPerson,
    };
    const next = [entry, ...savedPlans].slice(0, 6);
    setSavedPlans(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    showToast(`Saved "${input.planName}" locally.`);
  };

  const handleDeleteSaved = (id: string) => {
    const next = savedPlans.filter((p) => p.id !== id);
    setSavedPlans(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    showToast("Saved plan removed.");
  };

  const handleCopyLink = async () => {
    const params = new URLSearchParams({
      destination: input.destination,
      region: input.region,
      days: String(input.days),
      adults: String(input.adults),
      tier: input.tier,
    });
    const url = `${window.location.origin}/budget-planner?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Shareable budget link copied!");
    } catch {
      showToast(url);
    }
  };

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    try {
      const res = await fetch("/api/budget-plan/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, currency }),
      });
      if (!res.ok) throw new Error("Failed to generate PDF report.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Come-On-Holidays-${input.destination.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-Budget-Plan.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Budget Plan PDF downloaded!");
    } catch (err: any) {
      showToast(err.message || "Could not generate PDF.");
    } finally {
      setPdfLoading(false);
    }
  };

  const handleSendBudgetEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError("");
    if (leadName.trim().length < 2) {
      setLeadError("Please enter your full name.");
      return;
    }
    if (leadPhone.replace(/\D/g, "").length < 10) {
      setLeadError("Please enter a valid 10+ digit phone/WhatsApp number.");
      return;
    }
    setSendingLead(true);
    const addonList = Object.entries(input.addons)
      .filter(([, v]) => v)
      .map(([k]) => k)
      .join(", ");
    const summary = `BUDGET PLANNER ESTIMATE — Plan: ${input.planName} | Tier: ${input.tier} | Duration: ${input.days}D/${estimate.nights}N | Travellers: ${input.adults}A/${input.childrenWithBed}CWB/${input.childrenNoBed}CNB/${input.infants}Inf | Rooms: ${estimate.effectiveRooms} | Transport: ${input.transport} | Meals: ${input.mealPlan} | Season: ${input.season} | Add-ons: ${addonList || "None"} | Buffer: ${input.bufferPercent}% | Est. Range: ${formatMoney(estimate.lowTotal, "INR")} - ${formatMoney(estimate.highTotal, "INR")} (Expected: ${formatMoney(estimate.expectedTotal, "INR")})${
      estimate.savings ? ` | Savings Goal: ${formatMoney(estimate.savings.monthlyTarget, "INR")}/mo` : ""
    }`;

    try {
      await api.submitEnquiry({
        full_name: leadName.trim(),
        phone: leadPhone.trim(),
        email: leadEmail.trim(),
        destination: input.destination,
        departure_city: input.departureHub,
        travel_date: input.travelDate,
        travellers: estimate.billableTravellers,
        travel_type: input.tier === "luxury" ? "Luxury Holiday" : input.adults >= 6 ? "Group Tour" : "Customized Holiday",
        budget_preference: `${formatMoney(estimate.expectedTotal, "INR")} (self-estimated)`,
        requirements: summary,
        source: "budget_planner",
      });
      setLeadSent(true);
      showToast("Budget plan sent to COME ON HOLIDAYS!");
    } catch (err: any) {
      setLeadError(err.message || "Could not submit your budget plan.");
    } finally {
      setSendingLead(false);
    }
  };

  const whatsappMessage = `Hello COME ON HOLIDAYS! I created a holiday budget plan on your website:\n• Plan: ${input.planName}\n• Destination: ${input.destination} (${input.region === "india" ? "India" : "International"})\n• Duration: ${input.days} Days / ${estimate.nights} Nights\n• Travellers: ${input.adults} Adults${input.childrenWithBed + input.childrenNoBed > 0 ? `, ${input.childrenWithBed + input.childrenNoBed} Children` : ""}\n• Tier: ${input.tier.toUpperCase()} (${estimate.effectiveRooms} room${estimate.effectiveRooms > 1 ? "s" : ""})\n• Est. Planning Budget: ${formatMoney(estimate.expectedTotal, currency)} (${formatMoney(estimate.perPerson, currency)}/person)\nPlease share an official quote & live availability!`;

  const selCls = "w-full rounded-xl border border-[#DED6C6] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C8A45D]/25";
  const lblCls = "mb-1.5 block text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#9A7734]";

  return (
    <div className="min-h-screen bg-[#FAF8F4] pt-24 pb-24">
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0B1B32] px-5 py-3 text-xs font-semibold text-[#FAF8F4] shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-[#C8A45D]" />
          {toast}
        </div>
      )}

      {/* Hero Header */}
      <section className="border-b border-[#E6DFD2] bg-[#0B1B32] py-14 text-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow-light inline-flex items-center gap-2">
                <Calculator className="h-3.5 w-3.5 text-[#C8A45D]" />
                Smart Holiday Planning Tool
              </p>
              <h1 className="mt-2 font-serif text-4xl font-medium sm:text-5xl lg:text-6xl">
                Advanced Budget Planner
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#FAF8F4]/78 sm:text-base">
                Model stays, flights, meals, visa &amp; insurance, seasonal shifts, and monthly savings goals in real time—then download a branded PDF report or send it directly to our Latur desk for an official quote.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 md:items-end">
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#C8A45D]">
                Display Currency
              </span>
              <div className="inline-flex rounded-full border border-white/20 bg-white/10 p-1 backdrop-blur-sm">
                {(Object.keys(CURRENCY_RATES) as DisplayCurrency[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      currency === cur ? "bg-[#C8A45D] text-[#0B1B32]" : "text-[#FAF8F4]/80 hover:text-white"
                    }`}
                  >
                    {CURRENCY_RATES[cur].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#C8A45D]/35 bg-[#C8A45D]/12 px-4 py-1.5 text-[0.72rem] text-[#E6D3A7]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C8A45D]" />
            Indicative self-planning estimator only — live flight fares, hotel tariffs &amp; final quotes are confirmed by COME ON HOLIDAYS.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* LEFT: INTERACTIVE CONTROLS */}
          <div className="space-y-6 lg:col-span-7">
            {/* 1. Destination & Region */}
            <section className="rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#9A7734]" />
                <h2 className="font-serif text-2xl font-semibold text-[#0B1B32]">1. Destination &amp; Trip Identity</h2>
              </div>

              <div className="mb-4 flex flex-wrap gap-1.5">
                {POPULAR_CHIPS.map((chip) => {
                  const active = input.destination.toLowerCase() === chip.name.toLowerCase();
                  return (
                    <button
                      key={chip.name}
                      type="button"
                      onClick={() => selectDestination(chip.name, chip.region)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "bg-[#0B1B32] text-[#FAF8F4]"
                          : "border border-[#E6DFD2] bg-[#FAF8F4] text-[#1C2431] hover:border-[#C8A45D]"
                      }`}
                    >
                      {chip.name}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className={lblCls}>Destination</label>
                  <input
                    type="text"
                    list="budget-dest-list"
                    value={input.destination}
                    onChange={(e) => {
                      const val = e.target.value;
                      const match = destinations.find((d) => d.name.toLowerCase() === val.toLowerCase());
                      setInput((prev) => ({
                        ...prev,
                        destination: val,
                        region: match ? match.region : prev.region,
                        planName: `${val || "Custom"} Holiday Plan`,
                      }));
                    }}
                    className={selCls}
                    placeholder="Choose or type any destination..."
                  />
                  <datalist id="budget-dest-list">
                    {destinations.map((d) => (
                      <option key={d.id} value={d.name} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className={lblCls}>Region</label>
                  <select
                    value={input.region}
                    onChange={(e) => {
                      const reg = e.target.value as "india" | "international";
                      setInput((prev) => ({
                        ...prev,
                        region: reg,
                        addons: { ...prev.addons, visa: reg === "international" },
                        transport: reg === "international" && prev.transport === "road_latur" ? "flight_economy" : prev.transport,
                      }));
                    }}
                    className={selCls}
                  >
                    <option value="india">India (Domestic)</option>
                    <option value="international">International</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className={lblCls}>Plan Name (for PDF &amp; Saving)</label>
                  <input
                    type="text"
                    value={input.planName}
                    onChange={(e) => setInput((prev) => ({ ...prev, planName: e.target.value }))}
                    className={selCls}
                    placeholder="e.g. Family Summer Vacation 2027"
                  />
                </div>
              </div>
            </section>

            {/* 2. Travellers & Rooms */}
            <section className="rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#9A7734]" />
                  <h2 className="font-serif text-2xl font-semibold text-[#0B1B32]">2. Travellers &amp; Rooms</h2>
                </div>
                <span className="rounded-full bg-[#F2EDE3] px-3 py-1 text-[0.7rem] font-semibold text-[#0B1B32]">
                  {estimate.effectiveRooms} Room{estimate.effectiveRooms > 1 ? "s" : ""} {input.rooms === 0 ? "(Auto)" : "(Custom)"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <CounterControl label="Adults" sub="12+ years" value={input.adults} min={1} max={50} onChange={(v) => setInput((p) => ({ ...p, adults: v }))} />
                <CounterControl label="Children (With Bed)" sub="5–11 years" value={input.childrenWithBed} max={30} onChange={(v) => setInput((p) => ({ ...p, childrenWithBed: v }))} />
                <CounterControl label="Children (No Bed)" sub="2–5 years" value={input.childrenNoBed} max={20} onChange={(v) => setInput((p) => ({ ...p, childrenNoBed: v }))} />
                <CounterControl label="Infants" sub="Under 2 years" value={input.infants} max={10} onChange={(v) => setInput((p) => ({ ...p, infants: v }))} />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EFEAE0] bg-[#FAF8F4] px-4 py-3 text-xs">
                <span className="font-medium text-[#5A6577]">
                  Override Rooms <span className="text-[0.68rem]">(0 = auto double/triple sharing)</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, rooms: Math.max(0, p.rooms - 1) }))}
                    className="h-7 w-7 rounded-full border border-[#D8CEBC] bg-white font-bold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-12 text-center font-bold text-[#0B1B32]">
                    {input.rooms === 0 ? "Auto" : input.rooms}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, rooms: Math.min(25, p.rooms + 1) }))}
                    className="h-7 w-7 rounded-full border border-[#D8CEBC] bg-white font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </section>

            {/* 3. Duration, Season & Tier */}
            <section className="rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#9A7734]" />
                <h2 className="font-serif text-2xl font-semibold text-[#0B1B32]">3. Duration, Season &amp; Stay Tier</h2>
              </div>

              <div className="mb-5">
                <div className="mb-2 flex items-center justify-between">
                  <label className={lblCls}>Trip Duration</label>
                  <span className="font-serif text-xl font-semibold text-[#0B1B32]">
                    {input.days} Days / {estimate.nights} Nights
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={21}
                  value={input.days}
                  onChange={(e) => setInput((p) => ({ ...p, days: Number(e.target.value) }))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#E6DFD2] accent-[#C8A45D]"
                />
                <div className="mt-1 flex justify-between text-[0.65rem] text-[#5A6577]">
                  <span>2 Days</span>
                  <span>7 Days</span>
                  <span>14 Days</span>
                  <span>21 Days</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {([
                  { id: "budget", label: "Comfort 3★", desc: "Value hotels & essentials" },
                  { id: "standard", label: "Signature 4★", desc: "Top-rated comfort stays" },
                  { id: "luxury", label: "Luxury 5★", desc: "Premium resorts & villas" },
                ] as { id: BudgetTier; label: string; desc: string }[]).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, tier: t.id }))}
                    className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                      input.tier === t.id
                        ? "border-[#C8A45D] bg-[#0B1B32] text-[#FAF8F4] shadow-md"
                        : "border-[#E6DFD2] bg-[#FAF8F4] text-[#0B1B32] hover:border-[#C8A45D]"
                    }`}
                  >
                    <p className="font-serif text-lg font-semibold">{t.label}</p>
                    <p className={`mt-0.5 text-[0.68rem] ${input.tier === t.id ? "text-[#E6D3A7]" : "text-[#5A6577]"}`}>{t.desc}</p>
                  </button>
                ))}
              </div>

              <div className="mt-5">
                <label className={lblCls}>Travel Season</label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: "offpeak", label: "Value / Off-Peak", sub: "-15% avg" },
                    { id: "standard", label: "Standard Season", sub: "Baseline" },
                    { id: "peak", label: "Peak / Festival", sub: "+28% avg" },
                  ] as { id: SeasonType; label: string; sub: string }[]).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setInput((p) => ({ ...p, season: s.id }))}
                      className={`rounded-xl border px-3 py-2.5 text-center transition cursor-pointer ${
                        input.season === s.id
                          ? "border-[#0B1B32] bg-[#0B1B32] text-[#FAF8F4]"
                          : "border-[#E6DFD2] bg-[#FAF8F4] text-[#1C2431] hover:border-[#C8A45D]"
                      }`}
                    >
                      <p className="text-xs font-semibold">{s.label}</p>
                      <p className={`text-[0.64rem] ${input.season === s.id ? "text-[#C8A45D]" : "text-[#5A6577]"}`}>{s.sub}</p>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 4. Transport & Meals */}
            <section className="rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Plane className="h-4 w-4 text-[#9A7734]" />
                <h2 className="font-serif text-2xl font-semibold text-[#0B1B32]">4. Transport, Hub &amp; Meals</h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={lblCls}>Departure Hub</label>
                  <select
                    value={input.departureHub}
                    onChange={(e) => setInput((p) => ({ ...p, departureHub: e.target.value }))}
                    className={selCls}
                  >
                    {DEPARTURE_HUBS.map((hub) => (
                      <option key={hub} value={hub}>{hub}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={lblCls}>Transport Mode</label>
                  <select
                    value={input.transport}
                    onChange={(e) => setInput((p) => ({ ...p, transport: e.target.value as TransportMode }))}
                    className={selCls}
                  >
                    <option value="flight_economy">Flights (Economy Round-trip)</option>
                    <option value="flight_premium">Flights (Premium / Business)</option>
                    {input.region === "india" && <option value="train_cab">Train + Private Cab</option>}
                    {input.region === "india" && <option value="road_latur">Private AC Road Trip from Latur</option>}
                    <option value="land_only">Land Only (Own Flights / Tickets)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className={`${lblCls} flex items-center gap-1.5`}>
                    <Utensils className="h-3 w-3" /> Meal Plan Preference
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {([
                      { id: "cp", label: "Breakfast (CP)" },
                      { id: "map", label: "B + Dinner (MAP)" },
                      { id: "ap", label: "All Meals (AP)" },
                      { id: "self", label: "Self-Dining" },
                    ] as { id: MealPlan; label: string }[]).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setInput((p) => ({ ...p, mealPlan: m.id }))}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                          input.mealPlan === m.id
                            ? "border-[#0B1B32] bg-[#0B1B32] text-[#FAF8F4]"
                            : "border-[#E6DFD2] bg-[#FAF8F4] text-[#1C2431] hover:border-[#C8A45D]"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 5. Add-ons, Buffer & Goal */}
            <section className="rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Shield className="h-4 w-4 text-[#9A7734]" />
                <h2 className="font-serif text-2xl font-semibold text-[#0B1B32]">5. Add-Ons, Buffer &amp; Savings Goal</h2>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {([
                  { key: "sightseeing", label: "Guided Sightseeing & Entries", show: true },
                  { key: "privateTransfers", label: "Private Airport & City Transfers", show: true },
                  { key: "adventure", label: "Signature Excursions Reserve", show: true },
                  { key: "insurance", label: "Travel Insurance Buffer", show: true },
                  { key: "visa", label: "Visa & Documentation Assistance", show: input.region === "international" },
                ] as { key: keyof BudgetPlanInput["addons"]; label: string; show: boolean }[])
                  .filter((x) => x.show)
                  .map((addon) => {
                    const checked = input.addons[addon.key];
                    return (
                      <button
                        key={addon.key}
                        type="button"
                        onClick={() =>
                          setInput((p) => ({
                            ...p,
                            addons: { ...p.addons, [addon.key]: !p.addons[addon.key] },
                          }))
                        }
                        className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition cursor-pointer ${
                          checked
                            ? "border-[#C8A45D] bg-[#C8A45D]/12 text-[#0B1B32]"
                            : "border-[#E6DFD2] bg-[#FAF8F4] text-[#5A6577]"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            checked ? "border-[#0B1B32] bg-[#0B1B32] text-[#C8A45D]" : "border-[#C9BFA9] bg-white"
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                        {addon.label}
                      </button>
                    );
                  })}
              </div>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between">
                  <label className={lblCls}>Shopping &amp; Contingency Buffer</label>
                  <span className="text-sm font-bold text-[#0B1B32]">{input.bufferPercent}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={25}
                  value={input.bufferPercent}
                  onChange={(e) => setInput((p) => ({ ...p, bufferPercent: Number(e.target.value) }))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#E6DFD2] accent-[#0B1B32]"
                />
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#EFEAE0] pt-5 sm:grid-cols-2">
                <div>
                  <label className={`${lblCls} flex items-center gap-1.5`}>
                    <Wallet className="h-3 w-3" /> Target Max Budget (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    placeholder="Optional e.g. 250000"
                    value={input.targetBudget ?? ""}
                    onChange={(e) =>
                      setInput((p) => ({
                        ...p,
                        targetBudget: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    className={selCls}
                  />
                </div>
                <div>
                  <label className={`${lblCls} flex items-center gap-1.5`}>
                    <PiggyBank className="h-3 w-3" /> Target Departure Date
                  </label>
                  <input
                    type="date"
                    value={input.travelDate}
                    onChange={(e) => setInput((p) => ({ ...p, travelDate: e.target.value }))}
                    className={selCls}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT: STICKY LIVE ANALYTICS & ACTIONS */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 space-y-5">
              {/* Total Budget Card */}
              <div className="overflow-hidden rounded-3xl bg-[#0B1B32] p-6 text-[#FAF8F4] shadow-2xl">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="eyebrow-light">Estimated Total Budget</p>
                    <p className="mt-1 font-serif text-4xl font-semibold text-white sm:text-[2.85rem] leading-none">
                      {formatMoney(estimate.expectedTotal, currency)}
                    </p>
                  </div>
                  <span className="rounded-full border border-[#C8A45D]/40 bg-[#C8A45D]/15 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-[#C8A45D]">
                    {input.days}D / {estimate.nights}N
                  </span>
                </div>

                {/* Range bar */}
                <div className="mt-4 rounded-2xl bg-white/8 p-3.5 text-xs">
                  <div className="flex justify-between text-[#FAF8F4]/75">
                    <span>Low: {formatMoney(estimate.lowTotal, currency)}</span>
                    <span>Comfort: {formatMoney(estimate.highTotal, currency)}</span>
                  </div>
                  <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                    <div className="h-full w-full bg-gradient-to-r from-emerald-400/70 via-[#C8A45D] to-amber-400/80" />
                    <div className="absolute left-1/2 top-0 h-full w-1 -translate-x-1/2 bg-white shadow" />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-2xl bg-white/8 p-3">
                    <p className="text-[0.64rem] font-bold uppercase tracking-wider text-[#C8A45D]">Per Person</p>
                    <p className="mt-0.5 text-lg font-bold">{formatMoney(estimate.perPerson, currency)}</p>
                  </div>
                  <div className="rounded-2xl bg-white/8 p-3">
                    <p className="text-[0.64rem] font-bold uppercase tracking-wider text-[#C8A45D]">Per Day (Group)</p>
                    <p className="mt-0.5 text-lg font-bold">{formatMoney(estimate.perDay, currency)}</p>
                  </div>
                </div>

                {/* Target Budget Gauge */}
                {estimate.budgetStatus !== "none" && (
                  <div
                    className={`mt-4 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs ${
                      estimate.budgetStatus === "under"
                        ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-100"
                        : estimate.budgetStatus === "tight"
                        ? "border-amber-300/40 bg-amber-500/15 text-amber-100"
                        : "border-rose-400/40 bg-rose-500/15 text-rose-100"
                    }`}
                  >
                    {estimate.budgetStatus === "under" ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    )}
                    <span>
                      {estimate.budgetStatus === "under" &&
                        `Within goal! You have approx. ${formatMoney(Math.abs(estimate.budgetDiff), currency)} cushion under your target budget.`}
                      {estimate.budgetStatus === "tight" &&
                        `Right around your target (${estimate.budgetDiff >= 0 ? `${formatMoney(estimate.budgetDiff, currency)} remaining` : `${formatMoney(Math.abs(estimate.budgetDiff), currency)} above`}).`}
                      {estimate.budgetStatus === "over" &&
                        `About ${formatMoney(Math.abs(estimate.budgetDiff), currency)} over your target. See optimization tips below!`}
                    </span>
                  </div>
                )}

                {/* Savings Goal */}
                {estimate.savings && (
                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#C8A45D]/40 bg-[#C8A45D]/12 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <PiggyBank className="h-5 w-5 text-[#C8A45D]" />
                      <div>
                        <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#C8A45D]">
                          Monthly Savings Goal ({estimate.savings.monthsRemaining} mo left)
                        </p>
                        <p className="text-base font-bold text-white">
                          {formatMoney(estimate.savings.monthlyTarget, currency)} / month
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={pdfLoading}
                    className="btn-gold w-full py-3"
                  >
                    {pdfLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    Download Budget Plan PDF
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowSendForm((v) => !v);
                        setLeadSent(false);
                      }}
                      className="rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 cursor-pointer"
                    >
                      Send for Official Quote
                    </button>
                    <a
                      href={buildWhatsAppUrl(settings.whatsapp_number, whatsappMessage)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1E8A4C] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#197440]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp Plan
                    </a>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleSavePlan}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-[0.72rem] font-semibold text-[#FAF8F4]/85 hover:border-[#C8A45D] hover:text-[#C8A45D] cursor-pointer"
                    >
                      <Bookmark className="h-3.5 w-3.5" /> Save Locally
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-[0.72rem] font-semibold text-[#FAF8F4]/85 hover:border-[#C8A45D] hover:text-[#C8A45D] cursor-pointer"
                    >
                      <Link2 className="h-3.5 w-3.5" /> Copy Share Link
                    </button>
                  </div>
                </div>

                {/* Inline Send to Come On Holidays Form */}
                {showSendForm && (
                  <div className="mt-4 rounded-2xl border border-white/15 bg-[#13294B] p-4">
                    {leadSent ? (
                      <div className="py-2 text-center text-xs text-emerald-200">
                        <CheckCircle2 className="mx-auto mb-1.5 h-6 w-6 text-[#C8A45D]" />
                        Saved! Our Latur team received your itemized budget estimate and will contact you shortly.
                      </div>
                    ) : (
                      <form onSubmit={handleSendBudgetEnquiry} className="space-y-2.5">
                        <p className="text-[0.7rem] font-bold uppercase tracking-wider text-[#C8A45D]">
                          Request Official Quote For This Plan
                        </p>
                        {leadError && <p className="text-[0.7rem] text-rose-300">{leadError}</p>}
                        <input
                          required
                          placeholder="Full Name *"
                          value={leadName}
                          onChange={(e) => setLeadName(e.target.value)}
                          className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder-white/50 focus:border-[#C8A45D] focus:outline-none"
                        />
                        <input
                          required
                          type="tel"
                          placeholder="Phone / WhatsApp (+91...) *"
                          value={leadPhone}
                          onChange={(e) => setLeadPhone(e.target.value)}
                          className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder-white/50 focus:border-[#C8A45D] focus:outline-none"
                        />
                        <input
                          type="email"
                          placeholder="Email (optional)"
                          value={leadEmail}
                          onChange={(e) => setLeadEmail(e.target.value)}
                          className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder-white/50 focus:border-[#C8A45D] focus:outline-none"
                        />
                        <button type="submit" disabled={sendingLead} className="btn-gold w-full py-2.5 text-xs">
                          {sendingLead && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                          Submit Budget Plan to Team
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* Donut Chart Breakdown */}
              <div className="rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm">
                <h3 className="font-serif text-2xl font-semibold text-[#0B1B32]">Cost Breakdown</h3>
                <div className="mt-4">
                  <DonutChart
                    items={estimate.breakdown}
                    centerSub="Expected"
                    centerLabel={formatMoney(estimate.expectedTotal, currency)}
                  />
                </div>
                <div className="mt-5 space-y-2.5">
                  {estimate.breakdown.map((item) => (
                    <div key={item.key}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 font-medium text-[#1C2431]">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                          {item.label}
                        </span>
                        <span className="font-bold text-[#0B1B32]">
                          {formatMoney(item.amount, currency)} <span className="font-normal text-[#5A6577]">({item.percent}%)</span>
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#EFEAE0]">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${item.percent}%`, backgroundColor: item.color }} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-[0.68rem] text-[#5A6577]">
                  Includes approx. 5% tax planning buffer &amp; {input.bufferPercent}% contingency. Currency conversions (if USD/EUR selected) are approximate reference rates.
                </p>
              </div>

              {/* Optimization Tips */}
              <div className="rounded-3xl border border-[#E6DFD2] bg-[#F2EDE3]/70 p-6">
                <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#0B1B32]">
                  <Lightbulb className="h-4 w-4 text-[#9A7734]" /> Smart Optimization Tips
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#5A6577]">
                  {estimate.tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C8A45D]" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>

        {/* Tier Comparison Matrix */}
        <section className="mt-12 rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Compare Comfort Levels</p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#0B1B32]">
                Side-by-Side Tier Comparison for {input.destination}
              </h2>
            </div>
            <Link to={`/tours?q=${encodeURIComponent(input.destination)}`} className="text-xs font-semibold text-[#9A7734] hover:underline">
              Browse Matching Tour Packages →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {estimate.tierComparison.map((tc) => {
              const active = tc.tier === input.tier;
              return (
                <button
                  key={tc.tier}
                  type="button"
                  onClick={() => setInput((p) => ({ ...p, tier: tc.tier }))}
                  className={`rounded-2xl border p-5 text-left transition cursor-pointer ${
                    active
                      ? "border-[#C8A45D] bg-[#0B1B32] text-[#FAF8F4] shadow-lg"
                      : "border-[#E6DFD2] bg-[#FAF8F4] text-[#0B1B32] hover:border-[#C8A45D]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase tracking-wider ${active ? "text-[#C8A45D]" : "text-[#9A7734]"}`}>
                      {tc.label}
                    </span>
                    {active && (
                      <span className="rounded-full bg-[#C8A45D] px-2.5 py-0.5 text-[0.62rem] font-bold text-[#0B1B32]">
                        SELECTED
                      </span>
                    )}
                  </div>
                  <p className="mt-2 font-serif text-3xl font-semibold">{formatMoney(tc.total, currency)}</p>
                  <p className={`mt-1 text-xs ${active ? "text-[#FAF8F4]/75" : "text-[#5A6577]"}`}>
                    {formatMoney(tc.perPerson, currency)} per person · {tc.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Saved Budget Plans Comparison */}
        {savedPlans.length > 0 && (
          <section className="mt-8 rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2">
              <BookmarkCheck className="h-5 w-5 text-[#9A7734]" />
              <h2 className="font-serif text-3xl font-semibold text-[#0B1B32]">Your Saved Budget Plans</h2>
            </div>
            <p className="mt-1 text-xs text-[#5A6577]">Stored privately in your browser so you can revisit and compare destinations anytime.</p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {savedPlans.map((sp) => (
                <div key={sp.id} className="rounded-2xl border border-[#E6DFD2] bg-[#FAF8F4] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-serif text-xl font-semibold text-[#0B1B32]">{sp.input.planName}</p>
                      <p className="text-[0.7rem] text-[#5A6577]">
                        {sp.input.destination} · {sp.input.days}D · {sp.input.tier} · Saved {sp.savedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(sp.id)}
                      aria-label={`Remove saved plan ${sp.input.planName}`}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-3 text-lg font-bold text-[#0B1B32]">
                    {formatMoney(sp.expectedTotal, currency)}{" "}
                    <span className="text-xs font-normal text-[#5A6577]">({formatMoney(sp.perPerson, currency)}/person)</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setInput(sp.input);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                      showToast(`Loaded "${sp.input.planName}".`);
                    }}
                    className="mt-3 w-full rounded-full border border-[#0B1B32] py-1.5 text-xs font-semibold text-[#0B1B32] transition hover:bg-[#0B1B32] hover:text-white cursor-pointer"
                  >
                    Load Into Planner
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
