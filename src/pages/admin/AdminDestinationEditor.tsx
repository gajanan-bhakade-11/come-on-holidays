import React, { useState } from "react";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import type {
  Destination,
  DestinationAttraction,
  DestinationGalleryMedia,
  DestinationHotel,
  TourFAQ,
} from "@shared/types";
import { api } from "@/lib/api";

interface Props {
  initial: Destination;
  onClose: () => void;
  onSaved: () => void;
}

export function AdminDestinationEditor({ initial, onClose, onSaved }: Props) {
  const [form, setForm] = useState({
    name: initial.name,
    slug: initial.slug,
    region: initial.region,
    country: initial.country,
    tagline: initial.tagline,
    description: initial.description,
    overview_extended: initial.overview_extended || "",
    image_url: initial.image_url,
    best_time: initial.best_time,
    ideal_duration: initial.ideal_duration,
    featured: initial.featured,
    is_published: initial.is_published ?? true,
    sort_order: initial.sort_order,
    seo_title: initial.seo_title || "",
    seo_description: initial.seo_description || "",
    highlightsText: (initial.highlights || []).join("\n"),
    relatedSlugsText: (initial.related_slugs || []).join(", "),
    lon: initial.map_coords ? String(initial.map_coords[0]) : "",
    lat: initial.map_coords ? String(initial.map_coords[1]) : "",
  });

  const [attractions, setAttractions] = useState<DestinationAttraction[]>(initial.attractions || []);
  const [gallery, setGallery] = useState<DestinationGalleryMedia[]>(initial.gallery || []);
  const [hotels, setHotels] = useState<DestinationHotel[]>(initial.hotels || []);
  const [faqs, setFaqs] = useState<TourFAQ[]>(initial.faqs || []);
  const [season, setSeason] = useState(initial.season_info || {});
  const [travel, setTravel] = useState({
    ...(initial.travel_info || {}),
    tipsText: (initial.travel_info?.tips || []).join("\n"),
  });

  const [tab, setTab] = useState<"basics" | "attractions" | "media" | "info" | "faqs">("basics");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file: File, onUrl: (u: string) => void) => {
    setUploading(true);
    try {
      const res = await api.admin.uploadImage(file);
      onUrl(res.url);
    } catch (err: any) {
      setError(err.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload: Partial<Destination> = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      region: form.region,
      country: form.country.trim(),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      overview_extended: form.overview_extended.trim(),
      image_url: form.image_url.trim(),
      best_time: form.best_time.trim(),
      ideal_duration: form.ideal_duration.trim(),
      featured: form.featured,
      is_published: form.is_published,
      sort_order: Number(form.sort_order) || 0,
      seo_title: form.seo_title.trim(),
      seo_description: form.seo_description.trim(),
      highlights: form.highlightsText.split("\n").map((s) => s.trim()).filter(Boolean),
      related_slugs: form.relatedSlugsText.split(",").map((s) => s.trim()).filter(Boolean),
      attractions: attractions.filter((a) => a.name.trim()),
      gallery: gallery.filter((g) => g.url.trim()),
      hotels: hotels.filter((h) => h.name.trim()),
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      season_info: season,
      travel_info: {
        visa: travel.visa || "",
        passport: travel.passport || "",
        currency: travel.currency || "",
        local_transport: travel.local_transport || "",
        language: travel.language || "",
        customs: travel.customs || "",
        insurance: travel.insurance || "",
        tips: travel.tipsText.split("\n").map((s) => s.trim()).filter(Boolean),
      },
      map_coords:
        form.lon.trim() !== "" && form.lat.trim() !== "" && !Number.isNaN(Number(form.lon)) && !Number.isNaN(Number(form.lat))
          ? [Number(form.lon), Number(form.lat)]
          : null,
    };
    try {
      await api.admin.updateDestination(initial.id, payload);
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save destination.");
    } finally {
      setSaving(false);
    }
  };

  const inp = "w-full rounded-xl border border-[#C5E1F8] bg-white px-3 py-2 text-xs text-[#000000] focus:border-[#0A2E6D] focus:outline-none";
  const lbl = "mb-1 block text-[0.65rem] font-bold uppercase tracking-wider text-[#2D4A6F]";

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0A2E6D]/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#D2E7FA] bg-[#FFFFFF] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#D2E7FA] bg-white px-6 py-4">
          <h3 className="font-serif text-2xl font-semibold text-[#0A2E6D]">Edit Destination: {initial.name}</h3>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-[#F0F7FE] cursor-pointer"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-[#D2E7FA] bg-white px-6 py-2">
          {[
            { id: "basics", label: "Basics & SEO" },
            { id: "attractions", label: `Attractions (${attractions.length})` },
            { id: "media", label: `Gallery & Stays (${gallery.length}/${hotels.length})` },
            { id: "info", label: "Seasons & Travel Info" },
            { id: "faqs", label: `FAQs (${faqs.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as any)}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                tab === t.id ? "bg-[#0A2E6D] text-[#FFFFFF]" : "bg-[#F0F7FE] text-[#0A2E6D]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSave} className="flex-1 space-y-4 overflow-y-auto p-6">
          {error && <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}

          {tab === "basics" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={lbl}>Name</label><input required className={inp} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div><label className={lbl}>Slug</label><input required className={inp} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
                <div><label className={lbl}>Region</label><select className={inp} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value as any })}><option value="india">India</option><option value="international">International</option></select></div>
                <div><label className={lbl}>Country</label><input required className={inp} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></div>
                <div><label className={lbl}>Best Time</label><input className={inp} value={form.best_time} onChange={(e) => setForm({ ...form, best_time: e.target.value })} /></div>
                <div><label className={lbl}>Ideal Duration</label><input className={inp} value={form.ideal_duration} onChange={(e) => setForm({ ...form, ideal_duration: e.target.value })} /></div>
              </div>
              <div>
                <label className={lbl}>Hero Image</label>
                <div className="flex gap-2">
                  <input required className={inp} value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#C5E1F8] bg-white px-3 text-xs font-semibold hover:bg-[#F0F7FE]">
                    {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Upload
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], (url) => setForm((p) => ({ ...p, image_url: url })))} />
                  </label>
                </div>
              </div>
              <div><label className={lbl}>Tagline</label><input className={inp} value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></div>
              <div><label className={lbl}>Short Description</label><textarea rows={2} className={inp} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div><label className={lbl}>Extended Overview Narrative</label><textarea rows={4} className={inp} value={form.overview_extended} onChange={(e) => setForm({ ...form, overview_extended: e.target.value })} /></div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={lbl}>Highlights (1 per line)</label><textarea rows={3} className={inp} value={form.highlightsText} onChange={(e) => setForm({ ...form, highlightsText: e.target.value })} /></div>
                <div><label className={lbl}>Related Slugs (comma-separated)</label><input className={inp} value={form.relatedSlugsText} onChange={(e) => setForm({ ...form, relatedSlugsText: e.target.value })} placeholder="europe, dubai, japan" /></div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><label className={lbl}>SEO Title</label><input className={inp} value={form.seo_title} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} /></div>
                <div><label className={lbl}>SEO Meta Description</label><input className={inp} value={form.seo_description} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} /></div>
                <div><label className={lbl}>3D Globe Longitude (-180 to 180)</label><input type="number" step="any" className={inp} placeholder="e.g. 74.8" value={form.lon} onChange={(e) => setForm({ ...form, lon: e.target.value })} /></div>
                <div><label className={lbl}>3D Globe Latitude (-90 to 90)</label><input type="number" step="any" className={inp} placeholder="e.g. 34.08" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} /></div>
              </div>
              <div className="flex flex-wrap gap-6 text-xs">
                <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} /> Published (visible publicly)</label>
                <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured destination</label>
              </div>
            </div>
          )}

          {tab === "attractions" && (
            <div className="space-y-3">
              <button type="button" onClick={() => setAttractions((p) => [...p, { name: "", location: "", description: "", why_visit: "", image_url: form.image_url }])} className="inline-flex items-center gap-1 rounded-full bg-[#0A2E6D] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">
                <Plus className="h-3.5 w-3.5" /> Add Attraction
              </button>
              {attractions.map((a, idx) => (
                <div key={idx} className="space-y-2 rounded-2xl border border-[#D2E7FA] bg-white p-4">
                  <div className="flex gap-2">
                    <input className={inp} placeholder="Attraction name" value={a.name} onChange={(e) => setAttractions((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} />
                    <input className={inp} placeholder="Location" value={a.location} onChange={(e) => setAttractions((p) => p.map((x, i) => (i === idx ? { ...x, location: e.target.value } : x)))} />
                    <button type="button" onClick={() => setAttractions((p) => p.filter((_, i) => i !== idx))} className="text-red-500 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <textarea rows={2} className={inp} placeholder="Description" value={a.description} onChange={(e) => setAttractions((p) => p.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))} />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input className={inp} placeholder="Why it is worth visiting" value={a.why_visit} onChange={(e) => setAttractions((p) => p.map((x, i) => (i === idx ? { ...x, why_visit: e.target.value } : x)))} />
                    <input className={inp} placeholder="Image URL" value={a.image_url} onChange={(e) => setAttractions((p) => p.map((x, i) => (i === idx ? { ...x, image_url: e.target.value } : x)))} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "media" && (
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className={lbl}>Gallery Photos &amp; Videos</p>
                  <button type="button" onClick={() => setGallery((p) => [...p, { url: "", alt: form.name, caption: "", type: "image" }])} className="inline-flex items-center gap-1 rounded-full bg-[#0A2E6D] px-3 py-1 text-[0.68rem] font-semibold text-white cursor-pointer"><Plus className="h-3 w-3" /> Add Media</button>
                </div>
                {gallery.map((g, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 rounded-xl border border-[#D2E7FA] bg-white p-2.5">
                    <select className={`${inp} col-span-2`} value={g.type || "image"} onChange={(e) => setGallery((p) => p.map((x, j) => (j === i ? { ...x, type: e.target.value as any } : x)))}><option value="image">Image</option><option value="video">Video</option></select>
                    <input className={`${inp} col-span-5`} placeholder="Media URL" value={g.url} onChange={(e) => setGallery((p) => p.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
                    <input className={`${inp} col-span-4`} placeholder="Caption" value={g.caption || ""} onChange={(e) => setGallery((p) => p.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))} />
                    <button type="button" onClick={() => setGallery((p) => p.filter((_, j) => j !== i))} className="col-span-1 flex items-center justify-center text-red-500 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className={lbl}>Hotels / Stay Categories</p>
                  <button type="button" onClick={() => setHotels((p) => [...p, { name: "", category: "3★ – 4★ Equivalent", location: "", meal_plan: "Daily Breakfast", facilities: [] }])} className="inline-flex items-center gap-1 rounded-full border border-[#0A2E6D] px-3 py-1 text-[0.68rem] font-semibold text-[#0A2E6D] cursor-pointer"><Plus className="h-3 w-3" /> Add Stay</button>
                </div>
                {hotels.map((h, i) => (
                  <div key={i} className="space-y-2 rounded-xl border border-[#D2E7FA] bg-white p-3">
                    <div className="flex gap-2">
                      <input className={inp} placeholder="Stay name / category label" value={h.name} onChange={(e) => setHotels((p) => p.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                      <input className={inp} placeholder="Tier (e.g. 4★ Resort)" value={h.category} onChange={(e) => setHotels((p) => p.map((x, j) => (j === i ? { ...x, category: e.target.value } : x)))} />
                      <button type="button" onClick={() => setHotels((p) => p.filter((_, j) => j !== i))} className="text-red-500 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input className={inp} placeholder="Location" value={h.location} onChange={(e) => setHotels((p) => p.map((x, j) => (j === i ? { ...x, location: e.target.value } : x)))} />
                      <input className={inp} placeholder="Meal Plan" value={h.meal_plan} onChange={(e) => setHotels((p) => p.map((x, j) => (j === i ? { ...x, meal_plan: e.target.value } : x)))} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "info" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div><label className={lbl}>Best Months</label><input className={inp} value={season.best_months || ""} onChange={(e) => setSeason({ ...season, best_months: e.target.value })} /></div>
              <div><label className={lbl}>Temperature Range</label><input className={inp} value={season.temperature_range || ""} onChange={(e) => setSeason({ ...season, temperature_range: e.target.value })} /></div>
              <div><label className={lbl}>Peak Season</label><input className={inp} value={season.peak_season || ""} onChange={(e) => setSeason({ ...season, peak_season: e.target.value })} /></div>
              <div><label className={lbl}>Off-Season Note</label><input className={inp} value={season.off_season || ""} onChange={(e) => setSeason({ ...season, off_season: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className={lbl}>Weather Summary</label><textarea rows={2} className={inp} value={season.weather_summary || ""} onChange={(e) => setSeason({ ...season, weather_summary: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className={lbl}>Visa Requirements</label><textarea rows={2} className={inp} value={travel.visa || ""} onChange={(e) => setTravel({ ...travel, visa: e.target.value })} /></div>
              <div><label className={lbl}>Passport / ID</label><input className={inp} value={travel.passport || ""} onChange={(e) => setTravel({ ...travel, passport: e.target.value })} /></div>
              <div><label className={lbl}>Currency</label><input className={inp} value={travel.currency || ""} onChange={(e) => setTravel({ ...travel, currency: e.target.value })} /></div>
              <div><label className={lbl}>Local Transport</label><input className={inp} value={travel.local_transport || ""} onChange={(e) => setTravel({ ...travel, local_transport: e.target.value })} /></div>
              <div><label className={lbl}>Language</label><input className={inp} value={travel.language || ""} onChange={(e) => setTravel({ ...travel, language: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className={lbl}>Travel Tips (1 per line)</label><textarea rows={3} className={inp} value={travel.tipsText} onChange={(e) => setTravel({ ...travel, tipsText: e.target.value })} /></div>
            </div>
          )}

          {tab === "faqs" && (
            <div className="space-y-3">
              <button type="button" onClick={() => setFaqs((p) => [...p, { question: "", answer: "" }])} className="inline-flex items-center gap-1 rounded-full bg-[#0A2E6D] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"><Plus className="h-3.5 w-3.5" /> Add FAQ</button>
              {faqs.map((f, i) => (
                <div key={i} className="space-y-2 rounded-xl border border-[#D2E7FA] bg-white p-3">
                  <div className="flex gap-2">
                    <input className={inp} placeholder="Question" value={f.question} onChange={(e) => setFaqs((p) => p.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)))} />
                    <button type="button" onClick={() => setFaqs((p) => p.filter((_, j) => j !== i))} className="text-red-500 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <textarea rows={2} className={inp} placeholder="Answer" value={f.answer} onChange={(e) => setFaqs((p) => p.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)))} />
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-[#D2E7FA] pt-4">
            <button type="button" onClick={onClose} className="btn-outline-navy text-xs">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary text-xs">
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {saving ? "Saving..." : "Save Destination"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
