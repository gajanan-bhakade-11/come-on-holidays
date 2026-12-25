import React, { useState } from "react";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import type { DepartureInfo, Destination, ItineraryDay, TourCategory, TourPackage } from "@shared/types";
import { CATEGORY_LABELS } from "@shared/types";
import { api } from "@/lib/api";

interface Props {
  initial?: TourPackage | null;
  destinations: Destination[];
  onClose: () => void;
  onSaved: () => void;
}

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS) as TourCategory[];

export function AdminTourEditor({ initial, destinations, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(initial?.title || "");
  const [slug, setSlug] = useState(initial?.slug || "");
  const [destinationId, setDestinationId] = useState<string>(initial?.destination_id ? String(initial.destination_id) : "");
  const [region, setRegion] = useState<"india" | "international">(initial?.region || "international");
  const [categories, setCategories] = useState<string[]>(initial?.categories || ["family"]);
  const [durationDays, setDurationDays] = useState(initial?.duration_days || 5);
  const [durationNights, setDurationNights] = useState(initial?.duration_nights || 4);
  const [durationLabel, setDurationLabel] = useState(initial?.duration_label || "5 Days / 4 Nights");
  const [startingPrice, setStartingPrice] = useState<string>(
    initial?.starting_price !== null && initial?.starting_price !== undefined ? String(initial.starting_price) : ""
  );
  const [departureCity, setDepartureCity] = useState(initial?.departure_city || "Latur / Pune / Mumbai");
  const [departureInfo, setDepartureInfo] = useState(initial?.departure_info || "Flexible dates & departures confirmed on enquiry");
  const [heroImage, setHeroImage] = useState(initial?.hero_image || "");
  const [shortDescription, setShortDescription] = useState(initial?.short_description || "");
  const [overview, setOverview] = useState(initial?.overview || "");
  const [accommodationInfo, setAccommodationInfo] = useState(initial?.accommodation_info || "");
  const [mealsInfo, setMealsInfo] = useState(initial?.meals_info || "");
  const [highlightsText, setHighlightsText] = useState((initial?.highlights || []).join("\n"));
  const [inclusionsText, setInclusionsText] = useState((initial?.inclusions || []).join("\n"));
  const [exclusionsText, setExclusionsText] = useState((initial?.exclusions || []).join("\n"));
  const [paymentPolicy, setPaymentPolicy] = useState(initial?.payment_policy || "");
  const [cancellationPolicy, setCancellationPolicy] = useState(initial?.cancellation_policy || "");
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);
  const [isTrending, setIsTrending] = useState(initial?.is_trending ?? false);
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [itinerary, setItinerary] = useState<ItineraryDay[]>(
    initial?.itinerary?.length
      ? initial.itinerary
      : [{ day_number: 1, title: "", description: "", overnight_city: "", meals: [], highlights: [] }]
  );
  const [departures, setDepartures] = useState<DepartureInfo[]>(initial?.departures || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const res = await api.admin.uploadImage(file);
      setHeroImage(res.url);
    } catch (err: any) {
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const toggleCategory = (cat: string) => {
    setCategories((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  };

  const updateDay = (idx: number, patch: Partial<ItineraryDay>) => {
    setItinerary((prev) => prev.map((d, i) => (i === idx ? { ...d, ...patch } : d)));
  };

  const toggleMeal = (idx: number, code: string) => {
    const cur = itinerary[idx].meals || [];
    updateDay(idx, { meals: cur.includes(code) ? cur.filter((m) => m !== code) : [...cur, code] });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const splitLines = (txt: string) =>
      txt
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

    const payload: any = {
      title: title.trim(),
      slug:
        slug.trim() ||
        title
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, "")
          .trim()
          .replace(/\s+/g, "-"),
      destination_id: destinationId ? Number(destinationId) : null,
      region,
      categories,
      duration_days: Number(durationDays),
      duration_nights: Number(durationNights),
      duration_label: durationLabel.trim(),
      starting_price: startingPrice.trim() ? Number(startingPrice) : null,
      departure_city: departureCity.trim(),
      departure_info: departureInfo.trim(),
      hero_image: heroImage.trim(),
      short_description: shortDescription.trim(),
      overview: overview.trim(),
      accommodation_info: accommodationInfo.trim(),
      meals_info: mealsInfo.trim(),
      highlights: splitLines(highlightsText),
      inclusions: splitLines(inclusionsText),
      exclusions: splitLines(exclusionsText),
      payment_policy: paymentPolicy.trim(),
      cancellation_policy: cancellationPolicy.trim(),
      is_featured: isFeatured,
      is_trending: isTrending,
      is_active: isActive,
      itinerary: itinerary
        .filter((d) => d.title.trim() && d.description.trim())
        .map((d, i) => ({ ...d, day_number: Number(d.day_number) || i + 1 })),
      departures: departures.filter((dep) => dep.departure_date.trim()),
    };

    try {
      if (initial?.id) {
        await api.admin.updateTour(initial.id, payload);
      } else {
        await api.admin.createTour(payload);
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save tour package.");
    } finally {
      setSaving(false);
    }
  };

  const inp = "w-full rounded-xl border border-[#C5E1F8] bg-white px-3 py-2 text-sm text-[#000000] focus:border-[#0A2E6D] focus:outline-none";
  const lbl = "mb-1 block text-[0.68rem] font-bold uppercase tracking-wider text-[#2D4A6F]";

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0A2E6D]/75 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#D2E7FA] bg-[#FFFFFF] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#D2E7FA] bg-white px-6 py-4">
          <h3 className="font-serif text-2xl font-semibold text-[#0A2E6D]">
            {initial ? `Edit: ${initial.title}` : "Add New Tour Package"}
          </h3>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-[#F0F7FE] cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-6 overflow-y-auto p-6">
          {error && <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-700">{error}</div>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={lbl}>Package Title *</label>
              <input required className={inp} value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className={lbl}>URL Slug (e.g. europe)</label>
              <input className={inp} value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated-from-title" />
            </div>
            <div>
              <label className={lbl}>Region</label>
              <select className={inp} value={region} onChange={(e) => setRegion(e.target.value as any)}>
                <option value="india">India (Domestic)</option>
                <option value="international">International</option>
              </select>
            </div>
            <div>
              <label className={lbl}>Primary Destination</label>
              <select className={inp} value={destinationId} onChange={(e) => setDestinationId(e.target.value)}>
                <option value="">— None —</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.region})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className={lbl}>Days</label>
              <input type="number" min={1} className={inp} value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))} />
            </div>
            <div>
              <label className={lbl}>Nights</label>
              <input type="number" min={0} className={inp} value={durationNights} onChange={(e) => setDurationNights(Number(e.target.value))} />
            </div>
            <div>
              <label className={lbl}>Duration Label</label>
              <input required className={inp} value={durationLabel} onChange={(e) => setDurationLabel(e.target.value)} />
            </div>
            <div>
              <label className={lbl}>Starting Price (₹ blank = Quote)</label>
              <input type="number" min={0} className={inp} value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} placeholder="Request a Quote" />
            </div>
          </div>

          <div>
            <label className={lbl}>Hero Image URL *</label>
            <div className="flex gap-2">
              <input required className={inp} value={heroImage} onChange={(e) => setHeroImage(e.target.value)} placeholder="https://... or upload" />
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#C5E1F8] bg-white px-4 py-2 text-xs font-semibold text-[#0A2E6D] hover:bg-[#F0F7FE]">
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                Upload
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
              </label>
            </div>
          </div>

          <div>
            <label className={lbl}>Categories</label>
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCategory(c)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    categories.includes(c) ? "bg-[#0A2E6D] text-[#FFFFFF]" : "border border-[#C5E1F8] bg-white text-[#2D4A6F]"
                  }`}
                >
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={lbl}>Departure City</label>
              <input className={inp} value={departureCity} onChange={(e) => setDepartureCity(e.target.value)} />
            </div>
            <div>
              <label className={lbl}>Departure Info</label>
              <input className={inp} value={departureInfo} onChange={(e) => setDepartureInfo(e.target.value)} />
            </div>
          </div>

          <div>
            <label className={lbl}>Short Description *</label>
            <textarea required rows={2} className={inp} value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
          </div>
          <div>
            <label className={lbl}>Full Overview *</label>
            <textarea required rows={3} className={inp} value={overview} onChange={(e) => setOverview(e.target.value)} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={lbl}>Highlights (1 per line)</label>
              <textarea rows={4} className={inp} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
            </div>
            <div>
              <label className={lbl}>Inclusions (1 per line)</label>
              <textarea rows={4} className={inp} value={inclusionsText} onChange={(e) => setInclusionsText(e.target.value)} />
            </div>
            <div>
              <label className={lbl}>Exclusions (1 per line)</label>
              <textarea rows={4} className={inp} value={exclusionsText} onChange={(e) => setExclusionsText(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={lbl}>Accommodation Info</label>
              <textarea rows={2} className={inp} value={accommodationInfo} onChange={(e) => setAccommodationInfo(e.target.value)} />
            </div>
            <div>
              <label className={lbl}>Meals Info</label>
              <textarea rows={2} className={inp} value={mealsInfo} onChange={(e) => setMealsInfo(e.target.value)} />
            </div>
            <div>
              <label className={lbl}>Payment Policy</label>
              <textarea rows={2} className={inp} value={paymentPolicy} onChange={(e) => setPaymentPolicy(e.target.value)} />
            </div>
            <div>
              <label className={lbl}>Cancellation Policy</label>
              <textarea rows={2} className={inp} value={cancellationPolicy} onChange={(e) => setCancellationPolicy(e.target.value)} />
            </div>
          </div>

          {/* Day-wise Itinerary */}
          <div className="rounded-2xl border border-[#D2E7FA] bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A2E6D]">Day-wise Itinerary ({itinerary.length} Days)</p>
              <button
                type="button"
                onClick={() =>
                  setItinerary((prev) => [
                    ...prev,
                    { day_number: prev.length + 1, title: "", description: "", overnight_city: "", meals: [], highlights: [] },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full bg-[#0A2E6D] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Day
              </button>
            </div>
            <div className="space-y-3">
              {itinerary.map((day, idx) => (
                <div key={idx} className="space-y-2 rounded-xl border border-[#E3F1FC] bg-[#FFFFFF] p-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#0A2E6D] px-2 py-1 text-[0.65rem] font-bold text-[#02a8fc]">
                      Day {day.day_number}
                    </span>
                    <input
                      placeholder="Day Title"
                      className={`${inp} flex-1`}
                      value={day.title}
                      onChange={(e) => updateDay(idx, { title: e.target.value })}
                    />
                    <input
                      placeholder="Overnight City"
                      className={`${inp} w-36`}
                      value={day.overnight_city}
                      onChange={(e) => updateDay(idx, { overnight_city: e.target.value })}
                    />
                    <button
                      type="button"
                      onClick={() => setItinerary((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Day description..."
                    className={inp}
                    value={day.description}
                    onChange={(e) => updateDay(idx, { description: e.target.value })}
                  />
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[#2D4A6F]">Meals:</span>
                    {["B", "L", "D"].map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => toggleMeal(idx, code)}
                        className={`rounded px-2 py-0.5 font-bold cursor-pointer ${
                          day.meals?.includes(code) ? "bg-[#02a8fc] text-[#0A2E6D]" : "border border-[#C5E1F8] bg-white text-[#2D4A6F]"
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Departures */}
          <div className="rounded-2xl border border-[#D2E7FA] bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A2E6D]">Scheduled Departure Dates (Optional)</p>
              <button
                type="button"
                onClick={() =>
                  setDepartures((prev) => [
                    ...prev,
                    { departure_date: "", departure_city: departureCity, status: "Enquiry Open", price_override: null, notes: "" },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#0A2E6D] px-3 py-1 text-xs font-semibold text-[#0A2E6D] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Date
              </button>
            </div>
            <div className="space-y-2">
              {departures.map((dep, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <input
                    className={`${inp} col-span-4`}
                    placeholder="e.g. 15 May 2027"
                    value={dep.departure_date}
                    onChange={(e) => setDepartures((prev) => prev.map((d, i) => (i === idx ? { ...d, departure_date: e.target.value } : d)))}
                  />
                  <input
                    className={`${inp} col-span-4`}
                    placeholder="Departure city"
                    value={dep.departure_city}
                    onChange={(e) => setDepartures((prev) => prev.map((d, i) => (i === idx ? { ...d, departure_city: e.target.value } : d)))}
                  />
                  <input
                    className={`${inp} col-span-3`}
                    placeholder="Status"
                    value={dep.status}
                    onChange={(e) => setDepartures((prev) => prev.map((d, i) => (i === idx ? { ...d, status: e.target.value } : d)))}
                  />
                  <button
                    type="button"
                    onClick={() => setDepartures((prev) => prev.filter((_, i) => i !== idx))}
                    className="col-span-1 flex items-center justify-center rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
              Active (visible publicly)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              Featured on homepage
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isTrending} onChange={(e) => setIsTrending(e.target.checked)} />
              Trending International
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-[#D2E7FA] pt-4">
            <button type="button" onClick={onClose} className="btn-outline-navy">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? "Saving..." : initial ? "Save Changes" : "Create Package"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
