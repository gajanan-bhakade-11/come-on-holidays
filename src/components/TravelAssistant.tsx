import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Compass,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  Minus,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useSite } from "@/context/SiteContext";
import { api } from "@/lib/api";
import { buildWhatsAppUrl, formatIndianPrice, type TourPackage } from "@shared/types";

type MsgKind = "text" | "tours" | "destinations" | "error" | "lead_confirmed";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  kind?: MsgKind;
  tours?: TourPackage[];
  showLeadButton?: boolean;
}

interface AIStatus {
  configured: boolean;
  provider: "gemini" | "openai" | null;
  model: string | null;
  missingEnv?: string[];
}

function renderFormattedText(text: string, onNavigate: () => void) {
  const lines = text.split("\n");
  return lines.map((line, li) => {
    // Parse **bold** and internal paths (/tours/..., /destinations/..., /budget-planner, /explorer)
    const tokenRegex = /(\*\*[^*]+\*\*|\/(?:tours|destinations)(?:\/[a-z0-9-]+)?|\/budget-planner|\/explorer|\/custom-holidays|\/group-tours)/g;
    const parts = line.split(tokenRegex);
    return (
      <p key={li} className={li > 0 ? "mt-1.5" : ""}>
        {parts.map((part, pi) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={pi} className="font-semibold text-[#0A2E6D]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (
            /^\/(?:tours|destinations)(?:\/[a-z0-9-]+)?$/.test(part) ||
            ["/budget-planner", "/explorer", "/custom-holidays", "/group-tours"].includes(part)
          ) {
            return (
              <Link
                key={pi}
                to={part}
                onClick={onNavigate}
                className="font-semibold text-[#02a8fc] underline decoration-[#02a8fc]/60 underline-offset-2 hover:text-[#0A2E6D]"
              >
                {part}
              </Link>
            );
          }
          return <React.Fragment key={pi}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

const INITIAL_WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Welcome to **COME ON HOLIDAYS**. I am your personal travel assistant. Ask me about Indian or international destinations, curated itineraries, budgets, or let me help submit a booking enquiry for our Latur team.",
  kind: "text",
};

export function TravelAssistant() {
  const { settings, destinations, tours } = useSite();
  const { pathname } = useLocation();
  const isTourDetail = pathname.startsWith("/tours/") && pathname.length > 7;

  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [status, setStatus] = useState<AIStatus | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [showLeadForm, setShowLeadForm] = useState(false);

  // Lead collection state
  const [lead, setLead] = useState({
    full_name: "",
    phone: "",
    departure_city: "Latur",
    destination: "",
    travel_date: "",
    travellers: "2",
    budget_preference: "",
    requirements: "",
  });
  const [leadError, setLeadError] = useState("");
  const [leadSubmitting, setLeadSubmitting] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open || status !== null) return;
    fetch("/api/assistant/status")
      .then((r) => r.json())
      .then((d: AIStatus) => setStatus(d))
      .catch(() => setStatus({ configured: false, provider: null, model: null }));
  }, [open, status]);

  useEffect(() => {
    if (open && !minimized) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, sending, showLeadForm, open, minimized]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Allow Destination Detail Pages (and other pages) to open assistant with context
  useEffect(() => {
    const onExternalOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<{ destination?: string; prompt?: string }>).detail;
      setOpen(true);
      setMinimized(false);
      if (detail?.destination) {
        setLead((prev) => ({ ...prev, destination: detail.destination! }));
      }
      if (detail?.prompt) {
        setInput(detail.prompt);
        setTimeout(() => inputRef.current?.focus(), 180);
      }
    };
    window.addEventListener("coh:open-assistant", onExternalOpen);
    return () => window.removeEventListener("coh:open-assistant", onExternalOpen);
  }, []);

  const honeymoonTours = useMemo(
    () => tours.filter((t) => t.categories.includes("honeymoon")).slice(0, 4),
    [tours]
  );

  const featuredTours = useMemo(
    () => tours.filter((t) => t.is_featured).slice(0, 4),
    [tours]
  );

  const pushMessage = (msg: Omit<ChatMessage, "id">) => {
    setMessages((prev) => [...prev, { ...msg, id: `${Date.now()}-${Math.random()}` }]);
  };

  const sendToAI = async (userText: string) => {
    const trimmed = userText.trim();
    if (!trimmed || sending) return;

    setShowLeadForm(false);
    setInput("");
    const userMsg: ChatMessage = { id: `${Date.now()}-u`, role: "user", content: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setSending(true);

    const apiMessages = nextHistory
      .filter((m) => m.kind !== "error" && m.id !== "welcome")
      .slice(-16)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages.length ? apiMessages : [{ role: "user", content: trimmed }],
          currentPath: pathname,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data?.code === "AI_NOT_CONFIGURED") {
          setStatus({
            configured: false,
            provider: null,
            model: null,
            missingEnv: data.requiredEnv || ["GEMINI_API_KEY", "OPENAI_API_KEY"],
          });
        }
        pushMessage({
          role: "assistant",
          kind: "error",
          content:
            data?.error ||
            "I couldn't connect to the AI service right now. You can use the booking enquiry form below or chat directly with our travel expert on WhatsApp.",
          showLeadButton: true,
        });
        return;
      }

      pushMessage({
        role: "assistant",
        kind: "text",
        content: data.reply,
      });
    } catch {
      pushMessage({
        role: "assistant",
        kind: "error",
        content:
          "Network issue reaching the Travel Assistant. Please try again or reach our Latur travel experts directly on WhatsApp.",
        showLeadButton: true,
      });
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleQuickAction = (action: string) => {
    if (action === "destinations") {
      pushMessage({ role: "user", content: "Explore Destinations" });
      pushMessage({
        role: "assistant",
        kind: "destinations",
        content: `Here are popular destinations from our live catalog (${destinations.length} total). Click any destination to explore, or open our interactive map at /explorer.`,
      });
      return;
    }
    if (action === "packages") {
      pushMessage({ role: "user", content: "Find Holiday Packages" });
      pushMessage({
        role: "assistant",
        kind: "tours",
        content:
          "Here are featured packages from our database. Tariffs marked **Request a Quote** are customized to your dates, flights, and hotel category.",
        tours: featuredTours,
        showLeadButton: true,
      });
      return;
    }
    if (action === "honeymoon") {
      pushMessage({ role: "user", content: "Honeymoon Packages" });
      pushMessage({
        role: "assistant",
        kind: "tours",
        content:
          "Here are curated **honeymoon-friendly** itineraries from our live catalog. We can also customize private villas, resorts, and romantic experiences.",
        tours: honeymoonTours.length ? honeymoonTours : featuredTours,
        showLeadButton: true,
      });
      return;
    }
    if (action === "budget") {
      pushMessage({ role: "user", content: "Calculate My Budget" });
      pushMessage({
        role: "assistant",
        kind: "text",
        content:
          "Open our interactive Smart Budget Planner at /budget-planner to model stays, flights, meals, season, visa, savings goal & download a PDF report—or share your starting city, destination, dates, travellers & approximate budget here!",
        showLeadButton: true,
      });
      return;
    }
    if (action === "plan") {
      if (status?.configured) {
        sendToAI(
          "Help me plan a holiday. Ask me about my starting city, destination preference, travel dates, number of travellers, and approximate budget."
        );
      } else {
        setShowLeadForm(true);
      }
      return;
    }
    if (action === "expert") {
      window.open(
        buildWhatsAppUrl(
          settings.whatsapp_number,
          "Hello COME ON HOLIDAYS! I'd like to speak with a travel expert to plan my next holiday."
        ),
        "_blank",
        "noopener,noreferrer"
      );
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError("");
    if (lead.full_name.trim().length < 2) {
      setLeadError("Please enter your name.");
      return;
    }
    if (lead.phone.replace(/\D/g, "").length < 10) {
      setLeadError("Please enter a valid 10+ digit mobile number.");
      return;
    }
    if (lead.destination.trim().length < 2) {
      setLeadError("Please enter your destination.");
      return;
    }

    setLeadSubmitting(true);
    try {
      const res = await api.submitEnquiry({
        full_name: lead.full_name.trim(),
        phone: lead.phone.trim(),
        destination: lead.destination.trim(),
        departure_city: lead.departure_city.trim() || "Latur",
        travel_date: lead.travel_date,
        travellers: Number(lead.travellers) || 2,
        travel_type: "Customized Holiday",
        budget_preference: lead.budget_preference.trim(),
        requirements: lead.requirements.trim(),
        source: "ai_chatbot",
      });
      setShowLeadForm(false);
      pushMessage({
        role: "assistant",
        kind: "lead_confirmed",
        content: res.message,
      });
      setLead({
        full_name: "",
        phone: "",
        departure_city: "Latur",
        destination: "",
        travel_date: "",
        travellers: "2",
        budget_preference: "",
        requirements: "",
      });
    } catch (err: any) {
      setLeadError(err.message || "Could not save your enquiry. Please try again.");
    } finally {
      setLeadSubmitting(false);
    }
  };

  const expertWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello COME ON HOLIDAYS! I was chatting with Your Travel Assistant and would like to speak with a travel expert.${
      lead.destination ? ` Destination: ${lead.destination}.` : ""
    }`
  );

  const launcherPos = isTourDetail ? "bottom-20 right-4 lg:bottom-5 lg:right-5" : "bottom-5 right-5";
  const closeOnNav = () => setOpen(false);

  return (
    <>
      {/* Floating Circular Launcher (replaces floating WhatsApp button) */}
      <AnimatePresence>
        {(!open || minimized) && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className={`group fixed z-50 ${launcherPos}`}
          >
            {/* Hover Tooltip */}
            <div className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-full border border-[#02a8fc]/40 bg-[#0A2E6D] px-3.5 py-1.5 text-[0.72rem] font-semibold text-[#FFFFFF] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 sm:block">
              Ask Our AI Travel Assistant
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(true);
                setMinimized(false);
              }}
              aria-label="Ask Our AI Travel Assistant"
              className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#02a8fc]/60 bg-[#0A2E6D] text-[#02a8fc] shadow-[0_14px_34px_-8px_rgba(10,46,109,0.65)] transition hover:scale-105 hover:bg-[#0E3982] cursor-pointer"
            >
              {/* Subtle pulsing champagne-gold aura */}
              <span className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#02a8fc]/60 animate-ping opacity-25 motion-reduce:hidden" />
              <Sparkles className="relative h-6 w-6" />
              {minimized && (
                <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#FFFFFF] bg-[#02a8fc]" />
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Chat Window */}
      <AnimatePresence>
        {open && !minimized && (
          <motion.section
            role="dialog"
            aria-label="Your Travel Assistant"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-3 right-3 z-[65] flex h-[min(630px,calc(100dvh-1.5rem))] w-[calc(100vw-1.5rem)] max-w-[400px] flex-col overflow-hidden rounded-3xl border border-[#02a8fc]/35 bg-[#FFFFFF] shadow-[0_28px_70px_-18px_rgba(10,46,109,0.45)] sm:bottom-5 sm:right-5"
          >
            {/* Header */}
            <header className="flex shrink-0 items-center justify-between gap-3 bg-[#0A2E6D] px-4 py-3.5 text-[#FFFFFF]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#02a8fc]/45 bg-[#02a8fc]/15 text-[#02a8fc]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-serif text-xl font-semibold leading-tight text-[#FFFFFF]">
                    Your Travel Assistant
                  </h2>
                  <p className="truncate text-[0.7rem] text-[#87CEEB]">
                    Let&apos;s plan your next adventure.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMinimized(true)}
                  aria-label="Minimize chat"
                  className="rounded-full p-2 text-[#FFFFFF]/75 transition hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  className="rounded-full p-2 text-[#FFFFFF]/75 transition hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            <div className="h-[2px] shrink-0 bg-gradient-to-r from-[#0A2E6D] via-[#02a8fc] to-[#0A2E6D]" />

            {/* Honest AI Key Notice when unconfigured */}
            {status && !status.configured && (
              <div className="flex shrink-0 items-start gap-2 border-b border-amber-200 bg-amber-50/90 px-4 py-2 text-[0.68rem] leading-snug text-amber-900">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                <span>
                  Live AI replies await <code className="font-semibold">GEMINI_API_KEY</code> or{" "}
                  <code className="font-semibold">OPENAI_API_KEY</code> in <code className="font-semibold">.env</code>.
                  Live catalog lookups, enquiry submission &amp; WhatsApp work immediately.
                </span>
              </div>
            )}

            {/* Message Feed */}
            <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[0.82rem] leading-relaxed shadow-xs ${
                      m.role === "user"
                        ? "rounded-br-md bg-[#0A2E6D] text-[#FFFFFF]"
                        : m.kind === "lead_confirmed"
                        ? "rounded-bl-md border border-emerald-200 bg-emerald-50 text-emerald-950"
                        : m.kind === "error"
                        ? "rounded-bl-md border border-amber-200 bg-amber-50 text-amber-950"
                        : "rounded-bl-md border border-[#D2E7FA] bg-white text-[#000000]"
                    }`}
                  >
                    {m.kind === "lead_confirmed" && (
                      <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" /> Enquiry Saved
                      </div>
                    )}

                    <div>{renderFormattedText(m.content, closeOnNav)}</div>

                    {/* Live DB Destinations Chips */}
                    {m.kind === "destinations" && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {destinations.slice(0, 12).map((d) => (
                          <Link
                            key={d.id}
                            to={`/destinations/${d.slug}`}
                            onClick={closeOnNav}
                            className="inline-flex items-center gap-1 rounded-full border border-[#C5E1F8] bg-[#FFFFFF] px-2.5 py-1 text-[0.68rem] font-semibold text-[#0A2E6D] hover:border-[#02a8fc]"
                          >
                            <MapPin className="h-2.5 w-2.5 text-[#02a8fc]" />
                            {d.name}
                          </Link>
                        ))}
                        <Link
                          to="/explorer"
                          onClick={closeOnNav}
                          className="inline-flex items-center gap-1 rounded-full bg-[#0A2E6D] px-2.5 py-1 text-[0.68rem] font-semibold text-[#02a8fc]"
                        >
                          Open World Map <ArrowUpRight className="h-2.5 w-2.5" />
                        </Link>
                      </div>
                    )}

                    {/* Live DB Tour Cards */}
                    {m.kind === "tours" && m.tours && m.tours.length > 0 && (
                      <div className="mt-2.5 space-y-2">
                        {m.tours.map((t) => (
                          <Link
                            key={t.id}
                            to={`/tours/${t.slug}`}
                            onClick={closeOnNav}
                            className="flex items-center gap-2.5 rounded-xl border border-[#E3F1FC] bg-[#FFFFFF] p-2 transition hover:border-[#02a8fc]"
                          >
                            <img src={t.hero_image} alt={t.title} className="h-11 w-14 shrink-0 rounded-lg object-cover" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-serif text-sm font-semibold text-[#0A2E6D]">{t.title}</p>
                              <p className="text-[0.66rem] text-[#2D4A6F]">
                                {t.duration_label} · <strong className="text-[#02a8fc]">{formatIndianPrice(t.starting_price, t.currency)}</strong>
                              </p>
                            </div>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#02a8fc]" />
                          </Link>
                        ))}
                      </div>
                    )}

                    {m.showLeadButton && (
                      <button
                        type="button"
                        onClick={() => setShowLeadForm(true)}
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#87CEEB]/55 bg-[#02a8fc]/15 px-3 py-1.5 text-[0.7rem] font-semibold text-white hover:bg-[#02a8fc] cursor-pointer"
                      >
                        <ClipboardList className="h-3 w-3" />
                        Submit Booking Enquiry
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {/* Quick Actions shown near start */}
              {messages.length <= 2 && !showLeadForm && (
                <div className="pt-1">
                  <p className="mb-2 text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[#02a8fc]">
                    Quick Actions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "destinations", label: "Explore Destinations", icon: Compass },
                      { id: "packages", label: "Find Holiday Packages", icon: MapPin },
                      { id: "plan", label: "Plan My Holiday", icon: ClipboardList },
                      { id: "budget", label: "Calculate My Budget", icon: Calculator },
                      { id: "honeymoon", label: "Honeymoon Packages", icon: Heart },
                      { id: "expert", label: "Talk to Our Team", icon: MessageCircle },
                    ].map((qa) => (
                      <button
                        key={qa.id}
                        type="button"
                        onClick={() => handleQuickAction(qa.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#C5E1F8] bg-white px-3 py-1.5 text-[0.71rem] font-semibold text-[#0A2E6D] transition hover:border-[#02a8fc] hover:bg-[#02a8fc]/12 cursor-pointer"
                      >
                        <qa.icon className="h-3 w-3 text-[#02a8fc]" />
                        {qa.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* In-Chat Lead Collection Form */}
              {showLeadForm && (
                <form
                  onSubmit={handleLeadSubmit}
                  className="space-y-2.5 rounded-2xl border border-[#02a8fc]/45 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0A2E6D]">
                      Submit Booking Enquiry
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowLeadForm(false)}
                      className="text-xs text-[#2D4A6F] hover:text-[#0A2E6D] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  {leadError && <p className="text-[0.7rem] font-medium text-red-600">{leadError}</p>}
                  <input
                    required
                    placeholder="Full Name *"
                    value={lead.full_name}
                    onChange={(e) => setLead({ ...lead, full_name: e.target.value })}
                    className="w-full rounded-xl border border-[#C5E1F8] px-3 py-2 text-xs focus:border-[#0A2E6D] focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      type="tel"
                      placeholder="Mobile / WhatsApp *"
                      value={lead.phone}
                      onChange={(e) => setLead({ ...lead, phone: e.target.value })}
                      className="w-full rounded-xl border border-[#C5E1F8] px-3 py-2 text-xs focus:border-[#0A2E6D] focus:outline-none"
                    />
                    <input
                      placeholder="Departure City"
                      value={lead.departure_city}
                      onChange={(e) => setLead({ ...lead, departure_city: e.target.value })}
                      className="w-full rounded-xl border border-[#C5E1F8] px-3 py-2 text-xs focus:border-[#0A2E6D] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="Destination *"
                      value={lead.destination}
                      onChange={(e) => setLead({ ...lead, destination: e.target.value })}
                      className="w-full rounded-xl border border-[#C5E1F8] px-3 py-2 text-xs focus:border-[#0A2E6D] focus:outline-none"
                    />
                    <input
                      type="date"
                      value={lead.travel_date}
                      onChange={(e) => setLead({ ...lead, travel_date: e.target.value })}
                      className="w-full rounded-xl border border-[#C5E1F8] px-3 py-2 text-xs focus:border-[#0A2E6D] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      placeholder="Travellers"
                      value={lead.travellers}
                      onChange={(e) => setLead({ ...lead, travellers: e.target.value })}
                      className="w-full rounded-xl border border-[#C5E1F8] px-3 py-2 text-xs focus:border-[#0A2E6D] focus:outline-none"
                    />
                    <input
                      placeholder="Approx. Budget (₹)"
                      value={lead.budget_preference}
                      onChange={(e) => setLead({ ...lead, budget_preference: e.target.value })}
                      className="w-full rounded-xl border border-[#C5E1F8] px-3 py-2 text-xs focus:border-[#0A2E6D] focus:outline-none"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Special requirements (Jain meals, hotel tier, etc.)"
                    value={lead.requirements}
                    onChange={(e) => setLead({ ...lead, requirements: e.target.value })}
                    className="w-full rounded-xl border border-[#C5E1F8] px-3 py-2 text-xs focus:border-[#0A2E6D] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={leadSubmitting}
                    className="btn-primary w-full py-2.5 text-xs"
                  >
                    {leadSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Send Enquiry to Our Team
                  </button>
                </form>
              )}

              {/* Typing Indicator */}
              {sending && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[#D2E7FA] bg-white px-4 py-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#02a8fc] animate-bounce [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#02a8fc] animate-bounce [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#02a8fc] animate-bounce" />
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Footer: Expert WhatsApp + Enquiry Toggle + Input */}
            <div className="shrink-0 border-t border-[#D2E7FA] bg-white px-3 pb-3 pt-2">
              <div className="mb-2 flex items-center justify-between gap-2 px-1">
                <a
                  href={expertWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold text-[#1E8A4C] hover:underline"
                >
                  <MessageCircle className="h-3 w-3" />
                  Talk to Our Travel Expert
                </a>
                <button
                  type="button"
                  onClick={() => setShowLeadForm((v) => !v)}
                  className="inline-flex items-center gap-1 text-[0.68rem] font-semibold text-[#02a8fc] hover:text-[#0A2E6D] cursor-pointer"
                >
                  <ClipboardList className="h-3 w-3" />
                  {showLeadForm ? "Hide Form" : "Booking Enquiry"}
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendToAI(input);
                }}
                className="flex items-center gap-2 rounded-full border border-[#C5E1F8] bg-[#FFFFFF] px-3 py-1.5 focus-within:border-[#0A2E6D]"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about destinations, itineraries, budgets..."
                  className="flex-1 bg-transparent px-1 py-1.5 text-xs text-[#0A2E6D] placeholder-[#4E6B8F] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || sending}
                  aria-label="Send message"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0A2E6D] text-[#02a8fc] transition hover:bg-[#0E3982] disabled:opacity-40 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
