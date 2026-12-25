import React, { useState, useEffect } from "react";
import { CheckCircle2, Loader2, MessageCircle, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import { useSite } from "@/context/SiteContext";
import { buildWhatsAppUrl } from "@shared/types";

interface EnquiryFormProps {
  defaultDestination?: string;
  tourId?: number | null;
  tourTitle?: string;
  source?: string;
  compact?: boolean;
  submitLabel?: string;
  dark?: boolean;
  onSuccess?: () => void;
}

export function EnquiryForm({
  defaultDestination = "",
  tourId = null,
  tourTitle,
  source = "website",
  compact = false,
  submitLabel = "Get My Holiday Plan",
  dark = false,
  onSuccess,
}: EnquiryFormProps) {
  const { settings, destinations } = useSite();
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    destination: defaultDestination,
    departure_city: "Latur",
    travel_date: "",
    travellers: 2,
    travel_type: "Family Holiday",
    requirements: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (defaultDestination) {
      setForm((prev) => ({ ...prev, destination: defaultDestination }));
    }
  }, [defaultDestination]);

  const inputBase = dark
    ? "w-full rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder-white/45 focus:border-[#02a8fc] focus:outline-none focus:ring-2 focus:ring-[#02a8fc]/25"
    : "w-full rounded-xl border border-[#C5E1F8] bg-white px-3.5 py-2.5 text-sm text-[#000000] placeholder-[#4E6B8F] focus:border-[#0A2E6D] focus:outline-none focus:ring-2 focus:ring-[#02a8fc]/25";

  const labelBase = dark
    ? "mb-1.5 block text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#87CEEB]"
    : "mb-1.5 block text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#0A2E6D]/75";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (form.full_name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (form.phone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10+ digit phone or WhatsApp number.");
      return;
    }
    if (form.destination.trim().length < 2) {
      setError("Please enter or choose a destination.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitEnquiry({
        ...form,
        tour_id: tourId,
        travellers: Number(form.travellers) || 2,
        source,
      });
      setSuccessMsg(res.message);
      setForm({
        full_name: "",
        phone: "",
        email: "",
        destination: defaultDestination,
        departure_city: "Latur",
        travel_date: "",
        travellers: 2,
        travel_type: "Family Holiday",
        requirements: "",
      });
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || "Could not submit your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappMessage = `Hello COME ON HOLIDAYS! I would like to enquire about ${
    tourTitle ? `the "${tourTitle}" package` : form.destination || "a holiday package"
  }.${form.travel_date ? ` Preferred date: ${form.travel_date}.` : ""} Travellers: ${
    form.travellers
  }. Travel type: ${form.travel_type}.${form.full_name ? ` Name: ${form.full_name}.` : ""}`;

  if (successMsg) {
    return (
      <div
        className={`rounded-2xl border p-6 text-center ${
          dark ? "border-[#02a8fc]/40 bg-[#02a8fc]/10 text-[#FFFFFF]" : "border-[#02a8fc]/40 bg-[#FFFFFF] text-[#0A2E6D]"
        }`}
      >
        <CheckCircle2 className="mx-auto h-11 w-11 text-[#02a8fc]" />
        <h4 className="mt-3 font-serif text-2xl font-semibold">Enquiry Received</h4>
        <p className={`mt-2 text-sm leading-relaxed ${dark ? "text-[#FFFFFF]/80" : "text-[#2D4A6F]"}`}>
          {successMsg}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a
            href={buildWhatsAppUrl(settings.whatsapp_number, whatsappMessage)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#1E8A4C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#197440]"
          >
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp Now
          </a>
          <button
            type="button"
            onClick={() => setSuccessMsg("")}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold transition cursor-pointer ${
              dark ? "border border-white/25 text-white hover:bg-white/10" : "border border-[#0A2E6D]/25 text-[#0A2E6D] hover:bg-[#0A2E6D]/5"
            }`}
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-300/60 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className={compact ? "space-y-3.5" : "grid grid-cols-1 gap-4 sm:grid-cols-2"}>
        <div>
          <label className={labelBase}>Full Name *</label>
          <input
            type="text"
            required
            placeholder="Your full name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className={inputBase}
          />
        </div>
        <div>
          <label className={labelBase}>Phone / WhatsApp *</label>
          <input
            type="tel"
            required
            placeholder="+91 98XXXXXXXX"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className={inputBase}
          />
        </div>
      </div>

      <div className={compact ? "space-y-3.5" : "grid grid-cols-1 gap-4 sm:grid-cols-2"}>
        <div>
          <label className={labelBase}>Email Address</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={inputBase}
          />
        </div>
        <div>
          <label className={labelBase}>Destination *</label>
          <input
            type="text"
            required
            list="coh-dest-options"
            placeholder="e.g. Switzerland, Kashmir, Dubai"
            value={form.destination}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
            className={inputBase}
          />
          <datalist id="coh-dest-options">
            {destinations.map((d) => (
              <option key={d.id} value={d.name} />
            ))}
          </datalist>
        </div>
      </div>

      <div className={compact ? "grid grid-cols-2 gap-3" : "grid grid-cols-1 gap-4 sm:grid-cols-3"}>
        <div>
          <label className={labelBase}>Travel Date</label>
          <input
            type="date"
            value={form.travel_date}
            onChange={(e) => setForm({ ...form, travel_date: e.target.value })}
            className={inputBase}
          />
        </div>
        <div>
          <label className={labelBase}>Travellers</label>
          <input
            type="number"
            min={1}
            max={200}
            value={form.travellers}
            onChange={(e) => setForm({ ...form, travellers: Number(e.target.value) })}
            className={inputBase}
          />
        </div>
        <div className={compact ? "col-span-2" : ""}>
          <label className={labelBase}>Travel Type</label>
          <select
            value={form.travel_type}
            onChange={(e) => setForm({ ...form, travel_type: e.target.value })}
            className={inputBase}
          >
            <option value="Family Holiday" className="text-[#000000]">Family Holiday</option>
            <option value="Honeymoon" className="text-[#000000]">Honeymoon</option>
            <option value="Group Tour" className="text-[#000000]">Group Tour</option>
            <option value="Customized Holiday" className="text-[#000000]">Customized Holiday</option>
            <option value="Senior Citizen Tour" className="text-[#000000]">Senior Citizen Tour</option>
            <option value="Corporate Travel" className="text-[#000000]">Corporate Travel</option>
            <option value="Student Tour" className="text-[#000000]">Student Tour</option>
            <option value="Adventure Tour" className="text-[#000000]">Adventure Tour</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelBase}>Additional Requirements</label>
        <textarea
          rows={compact ? 2 : 3}
          placeholder="Preferred departure city, hotel category, meal preferences (Veg/Jain), or special requests..."
          value={form.requirements}
          onChange={(e) => setForm({ ...form, requirements: e.target.value })}
          className={inputBase}
        />
      </div>

      <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
        <button
          type="submit"
          disabled={submitting}
          className={`flex-1 ${dark ? "btn-gold" : "btn-primary"}`}
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? "Submitting..." : submitLabel}
        </button>
        <a
          href={buildWhatsAppUrl(settings.whatsapp_number, whatsappMessage)}
          target="_blank"
          rel="noreferrer"
          className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-xs font-semibold transition ${
            dark
              ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
              : "border-emerald-600/30 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
          }`}
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp Instead
        </a>
      </div>
    </form>
  );
}
