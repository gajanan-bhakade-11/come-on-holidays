import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ExternalLink,
  Globe2,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  Settings,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { api } from "@/lib/api";
import type {
  AdminUser,
  DashboardStats,
  Destination,
  Enquiry,
  GalleryItem,
  Review,
  SiteSettings,
  TourPackage,
} from "@shared/types";
import { buildWhatsAppUrl, formatIndianPrice } from "@shared/types";
import { BrandLogo } from "@/components/MotionPrimitives";
import { AdminTourEditor } from "./AdminTourEditor";
import { AdminDestinationEditor } from "./AdminDestinationEditor";
import { useSite } from "@/context/SiteContext";

type Tab = "overview" | "enquiries" | "tours" | "destinations" | "reviews" | "gallery" | "settings";

export function AdminPage() {
  const { refreshPublicData } = useSite();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<(DashboardStats & { cloudinaryConfigured?: boolean; emailConfigured?: boolean }) | null>(null);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [tours, setTours] = useState<TourPackage[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [settingsForm, setSettingsForm] = useState<Partial<SiteSettings>>({});
  const [toast, setToast] = useState("");

  const [editingTour, setEditingTour] = useState<TourPackage | null | "new">(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [editingDestination, setEditingDestination] = useState<Destination | null>(null);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [enquiryFilter, setEnquiryFilter] = useState("all");
  const [enquirySearch, setEnquirySearch] = useState("");

  // Simple add forms
  const [destForm, setDestForm] = useState({ name: "", slug: "", region: "india", country: "India", tagline: "", description: "", image_url: "", best_time: "", ideal_duration: "" });
  const [reviewForm, setReviewForm] = useState({ customer_name: "", rating: 5, comment: "", trip_label: "", review_date: "", source: "Google" });
  const [galleryForm, setGalleryForm] = useState({ title: "", category: "domestic", location: "", image_url: "", alt_text: "" });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const loadAll = useCallback(async () => {
    try {
      const [st, enq, trs, dsts, revs, gal, sett] = await Promise.all([
        api.admin.getStats(),
        api.admin.getEnquiries(),
        api.admin.getTours(),
        api.admin.getDestinations(),
        api.getReviews(),
        api.getGallery(),
        api.getSettings(),
      ]);
      setStats(st);
      setEnquiries(enq);
      setTours(trs);
      setDestinations(dsts);
      setReviews(revs);
      setGallery(gal);
      setSettingsForm(sett);
    } catch (err) {
      console.error("Admin load failed:", err);
    }
  }, []);

  useEffect(() => {
    document.title = "Admin Dashboard | COME ON HOLIDAYS";
    api
      .me()
      .then((res) => {
        if (res.authenticated && res.user) {
          setUser(res.user);
        }
      })
      .finally(() => setAuthChecking(false));
  }, []);

  useEffect(() => {
    if (user) loadAll();
  }, [user, loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await api.login(loginEmail, loginPassword);
      setUser(res.user);
    } catch (err: any) {
      setLoginError(err.message || "Sign in failed.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
  };

  const uploadToField = async (file: File, onUrl: (url: string) => void) => {
    try {
      const res = await api.admin.uploadImage(file);
      onUrl(res.url);
      showToast(`Image uploaded (${res.provider}).`);
    } catch (err: any) {
      showToast(err.message || "Upload failed.");
    }
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1B32]">
        <Loader2 className="h-8 w-8 animate-spin text-[#C8A45D]" />
      </div>
    );
  }

  // Protected Login Gate
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1B32] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#FAF8F4] p-8 shadow-2xl">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <h1 className="mt-6 text-center font-serif text-3xl font-semibold text-[#0B1B32]">
            Admin Portal Sign In
          </h1>
          <p className="mt-1 text-center text-xs text-[#5A6577]">
            Protected area for authorized COME ON HOLIDAYS team members.
          </p>

          {loginError && (
            <div className="mt-5 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#0B1B32]/80">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@comeonholidays.local"
                className="w-full rounded-xl border border-[#DED6C6] bg-white px-4 py-3 text-sm focus:border-[#0B1B32] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#0B1B32]/80">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-[#DED6C6] bg-white px-4 py-3 text-sm focus:border-[#0B1B32] focus:outline-none"
              />
            </div>
            <button type="submit" disabled={loginLoading} className="btn-primary w-full py-3.5">
              {loginLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In to Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/" className="text-xs font-semibold text-[#9A7734] hover:underline">
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: Tab; label: string; icon: any; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "enquiries", label: "Enquiries", icon: Inbox, badge: stats?.newEnquiries || undefined },
    { id: "tours", label: "Tour Packages", icon: Globe2 },
    { id: "destinations", label: "Destinations", icon: MapPin },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "gallery", label: "Gallery", icon: ImageIcon },
    { id: "settings", label: "Banners & Settings", icon: Settings },
  ];

  const inp = "w-full rounded-xl border border-[#DED6C6] bg-white px-3 py-2 text-sm focus:border-[#0B1B32] focus:outline-none";

  return (
    <div className="flex min-h-screen bg-[#F5F2EB]">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-full bg-[#0B1B32] px-5 py-3 text-xs font-semibold text-[#FAF8F4] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#C8A45D]" />
          {toast}
        </div>
      )}

      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#0B1B32] text-[#FAF8F4] lg:flex">
        <div className="border-b border-white/10 p-5">
          <BrandLogo light />
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition cursor-pointer ${
                tab === item.id ? "bg-[#C8A45D] text-[#0B1B32]" : "text-[#FAF8F4]/78 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.badge ? (
                <span className={`rounded-full px-2 py-0.5 text-[0.65rem] font-bold ${tab === item.id ? "bg-[#0B1B32] text-[#C8A45D]" : "bg-[#C8A45D] text-[#0B1B32]"}`}>
                  {item.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4 space-y-2">
          <Link to="/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-[#FAF8F4]/75 hover:bg-white/10">
            <ExternalLink className="h-3.5 w-3.5" /> View Live Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/15 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out ({user.name})
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-x-hidden">
        {/* Mobile Tab Bar */}
        <div className="flex items-center justify-between border-b border-[#E6DFD2] bg-white px-4 py-3 lg:hidden">
          <span className="font-serif text-xl font-semibold text-[#0B1B32]">Admin Portal</span>
          <button type="button" onClick={handleLogout} className="text-xs font-semibold text-rose-600 cursor-pointer">
            Sign Out
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto border-b border-[#E6DFD2] bg-white px-4 py-2 lg:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                tab === item.id ? "bg-[#0B1B32] text-white" : "bg-[#F2EDE3] text-[#0B1B32]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="p-5 sm:p-8">
          {/* OVERVIEW */}
          {tab === "overview" && stats && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-4xl font-semibold text-[#0B1B32]">Dashboard Overview</h1>
                <p className="text-sm text-[#5A6577]">Manage destinations, holiday packages, customer enquiries &amp; site content.</p>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { label: "Total Enquiries", val: stats.totalEnquiries },
                  { label: "New Enquiries", val: stats.newEnquiries, accent: true },
                  { label: "Active Packages", val: stats.activePackages },
                  { label: "Total Destinations", val: stats.totalDestinations },
                ].map((card) => (
                  <div key={card.label} className={`rounded-2xl border p-5 ${card.accent ? "border-[#C8A45D] bg-[#0B1B32] text-white" : "border-[#E6DFD2] bg-white text-[#0B1B32]"}`}>
                    <p className={`text-[0.68rem] font-bold uppercase tracking-wider ${card.accent ? "text-[#C8A45D]" : "text-[#5A6577]"}`}>{card.label}</p>
                    <p className="mt-2 font-serif text-4xl font-semibold">{card.val}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E6DFD2] bg-white p-5 text-xs">
                  <p className="font-bold uppercase tracking-wider text-[#9A7734]">Media Storage</p>
                  <p className="mt-1 text-sm font-semibold text-[#0B1B32]">
                    {stats.cloudinaryConfigured ? "Cloudinary Connected" : "Local Disk Uploads (/uploads)"}
                  </p>
                  <p className="mt-1 text-[#5A6577]">
                    {stats.cloudinaryConfigured ? "Uploaded images are stored on Cloudinary CDN." : "Set CLOUDINARY_* keys in .env to enable cloud CDN storage."}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E6DFD2] bg-white p-5 text-xs">
                  <p className="font-bold uppercase tracking-wider text-[#9A7734]">Email Alerts</p>
                  <p className="mt-1 text-sm font-semibold text-[#0B1B32]">
                    {stats.emailConfigured ? "Resend Email Active" : "Database Logging Active (SMTP/Resend optional)"}
                  </p>
                  <p className="mt-1 text-[#5A6577]">
                    {stats.emailConfigured ? "New enquiries email your notification inbox." : "Set RESEND_API_KEY & NOTIFICATION_EMAIL in .env for email alerts."}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E6DFD2] bg-white p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-semibold text-[#0B1B32]">Recent Enquiries</h2>
                  <button type="button" onClick={() => setTab("enquiries")} className="text-xs font-semibold text-[#9A7734] hover:underline cursor-pointer">
                    View All →
                  </button>
                </div>
                {stats.recentEnquiries.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#5A6577]">No enquiries yet. New website submissions will appear here immediately.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#EFEAE0] text-[0.68rem] uppercase tracking-wider text-[#5A6577]">
                        <tr><th className="py-2.5 pr-4">Name</th><th className="py-2.5 pr-4">Destination</th><th className="py-2.5 pr-4">Phone</th><th className="py-2.5">Status</th></tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFEAE0]">
                        {stats.recentEnquiries.map((e) => (
                          <tr key={e.id}>
                            <td className="py-3 pr-4 font-medium text-[#0B1B32]">{e.full_name}</td>
                            <td className="py-3 pr-4 text-[#5A6577]">{e.destination}</td>
                            <td className="py-3 pr-4 text-[#5A6577]">{e.phone}</td>
                            <td className="py-3">
                              <span className="rounded-full bg-[#F2EDE3] px-2.5 py-0.5 text-[0.68rem] font-bold uppercase text-[#0B1B32]">{e.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ENQUIRIES */}
          {tab === "enquiries" && (() => {
            const visibleEnquiries = enquiries.filter((e) => {
              if (enquiryFilter !== "all" && e.status !== enquiryFilter) return false;
              if (enquirySearch.trim()) {
                const s = enquirySearch.toLowerCase();
                return (
                  e.full_name.toLowerCase().includes(s) ||
                  e.destination.toLowerCase().includes(s) ||
                  e.phone.toLowerCase().includes(s)
                );
              }
              return true;
            });
            return (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h1 className="font-serif text-4xl font-semibold text-[#0B1B32]">Customer Enquiries</h1>
                <input
                  type="text"
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  placeholder="Search name, destination, phone..."
                  className="w-full rounded-full border border-[#DED6C6] bg-white px-4 py-2 text-xs focus:border-[#0B1B32] focus:outline-none sm:w-64"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {(["all", "new", "contacted", "quoted", "confirmed", "closed"] as const).map((st) => {
                  const count = st === "all" ? enquiries.length : enquiries.filter((e) => e.status === st).length;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEnquiryFilter(st)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition cursor-pointer ${
                        enquiryFilter === st
                          ? "bg-[#0B1B32] text-[#FAF8F4]"
                          : "border border-[#DED6C6] bg-white text-[#5A6577] hover:border-[#C8A45D]"
                      }`}
                    >
                      {st} ({count})
                    </button>
                  );
                })}
              </div>

              {visibleEnquiries.length === 0 ? (
                <div className="rounded-2xl border border-[#E6DFD2] bg-white p-12 text-center text-sm text-[#5A6577]">
                  No enquiries match the selected filter.
                </div>
              ) : (
                <div className="space-y-3">
                  {visibleEnquiries.map((e) => (
                    <div key={e.id} className="rounded-2xl border border-[#E6DFD2] bg-white p-5 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <h3 className="font-serif text-xl font-semibold text-[#0B1B32]">{e.full_name}</h3>
                            <span className="rounded-full bg-[#F2EDE3] px-2.5 py-0.5 text-[0.65rem] font-bold uppercase text-[#9A7734]">
                              {e.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#5A6577]">
                            <strong>{e.destination}</strong> · {e.travellers} travellers · {e.travel_type} · Date: {e.travel_date || "Flexible"}
                          </p>
                          <p className="mt-0.5 text-xs text-[#5A6577]">
                            Phone: <strong>{e.phone}</strong> {e.email ? `· ${e.email}` : ""} · Source: {e.source}
                          </p>
                          {e.requirements && <p className="mt-2 rounded-lg bg-[#FAF8F4] p-2.5 text-xs text-[#1C2431]">{e.requirements}</p>}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={e.status}
                            onChange={async (ev) => {
                              await api.admin.updateEnquiry(e.id, { status: ev.target.value });
                              await loadAll();
                              showToast("Enquiry status updated.");
                            }}
                            className="rounded-xl border border-[#DED6C6] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#0B1B32]"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="quoted">Quoted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="closed">Closed</option>
                          </select>
                          <a
                            href={buildWhatsAppUrl(e.phone, `Hello ${e.full_name}, thank you for contacting COME ON HOLIDAYS regarding your ${e.destination} enquiry.`)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-[#1E8A4C] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={() => setSelectedEnquiry(e)}
                            className="rounded-full border border-[#DED6C6] px-3 py-1.5 text-xs font-semibold text-[#0B1B32] cursor-pointer"
                          >
                            Notes
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!confirm("Delete this enquiry?")) return;
                              await api.admin.deleteEnquiry(e.id);
                              await loadAll();
                              showToast("Enquiry deleted.");
                            }}
                            className="rounded-full p-2 text-red-500 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            );
          })()}

          {/* TOUR PACKAGES */}
          {tab === "tours" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-serif text-4xl font-semibold text-[#0B1B32]">Tour Packages</h1>
                <button type="button" onClick={() => setEditingTour("new")} className="btn-primary">
                  <Plus className="h-4 w-4" /> Add Tour Package
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {tours.map((t) => (
                  <div key={t.id} className="flex gap-4 rounded-2xl border border-[#E6DFD2] bg-white p-4 shadow-sm">
                    <img src={t.hero_image} alt={t.title} className="h-24 w-28 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate font-serif text-xl font-semibold text-[#0B1B32]">{t.title}</h3>
                        <span className={`rounded-full px-2 py-0.5 text-[0.62rem] font-bold uppercase ${t.is_active ? "bg-emerald-50 text-emerald-700" : "bg-stone-100 text-stone-500"}`}>
                          {t.is_active ? "Active" : "Hidden"}
                        </span>
                      </div>
                      <p className="text-xs text-[#5A6577]">{t.duration_label} · {t.region} · {formatIndianPrice(t.starting_price, t.currency)}</p>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => setEditingTour(t)} className="inline-flex items-center gap-1 rounded-full border border-[#DED6C6] px-3 py-1 text-xs font-semibold text-[#0B1B32] hover:bg-[#F2EDE3] cursor-pointer">
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        <Link to={`/tours/${t.slug}`} target="_blank" className="inline-flex items-center gap-1 rounded-full border border-[#DED6C6] px-3 py-1 text-xs font-semibold text-[#5A6577]">
                          <ExternalLink className="h-3 w-3" /> View
                        </Link>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm(`Delete "${t.title}"?`)) return;
                            await api.admin.deleteTour(t.id);
                            await loadAll();
                            await refreshPublicData();
                            showToast("Package deleted.");
                          }}
                          className="ml-auto rounded-full p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DESTINATIONS */}
          {tab === "destinations" && (
            <div className="space-y-6">
              <h1 className="font-serif text-4xl font-semibold text-[#0B1B32]">Destinations</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.admin.createDestination({
                    ...destForm,
                    region: destForm.region as "india" | "international",
                    highlights: [],
                    featured: true,
                    sort_order: destinations.length + 1,
                  });
                  setDestForm({ name: "", slug: "", region: "india", country: "India", tagline: "", description: "", image_url: "", best_time: "", ideal_duration: "" });
                  await loadAll();
                  await refreshPublicData();
                  showToast("Destination added.");
                }}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E6DFD2] bg-white p-5 sm:grid-cols-3"
              >
                <input required placeholder="Destination name" className={inp} value={destForm.name} onChange={(e) => setDestForm({ ...destForm, name: e.target.value })} />
                <select className={inp} value={destForm.region} onChange={(e) => setDestForm({ ...destForm, region: e.target.value })}>
                  <option value="india">India</option>
                  <option value="international">International</option>
                </select>
                <input required placeholder="Country" className={inp} value={destForm.country} onChange={(e) => setDestForm({ ...destForm, country: e.target.value })} />
                <input required placeholder="Tagline" className={`${inp} sm:col-span-2`} value={destForm.tagline} onChange={(e) => setDestForm({ ...destForm, tagline: e.target.value })} />
                <div className="flex gap-2">
                  <input required placeholder="Image URL" className={inp} value={destForm.image_url} onChange={(e) => setDestForm({ ...destForm, image_url: e.target.value })} />
                  <label className="inline-flex cursor-pointer items-center rounded-xl border border-[#DED6C6] px-3 hover:bg-[#F2EDE3]">
                    <Upload className="h-4 w-4" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadToField(e.target.files[0], (url) => setDestForm((p) => ({ ...p, image_url: url })))} />
                  </label>
                </div>
                <button type="submit" className="btn-primary sm:col-span-3 justify-self-end"><Plus className="h-4 w-4" /> Add Destination</button>
              </form>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {destinations.map((d) => (
                  <div key={d.id} className="overflow-hidden rounded-2xl border border-[#E6DFD2] bg-white">
                    <img src={d.image_url} alt={d.name} className="h-28 w-full object-cover" />
                    <div className="flex items-center justify-between p-3">
                      <div>
                        <p className="font-serif text-lg font-semibold text-[#0B1B32]">{d.name}</p>
                        <p className="text-[0.65rem] uppercase text-[#9A7734]">{d.region}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingDestination(d)}
                          className="rounded-lg p-1.5 text-[#0B1B32] hover:bg-[#F2EDE3] cursor-pointer"
                          aria-label={`Edit ${d.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm(`Delete ${d.name}?`)) return;
                            await api.admin.deleteDestination(d.id);
                            await loadAll();
                            await refreshPublicData();
                            showToast("Destination deleted.");
                          }}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                          aria-label={`Delete ${d.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* REVIEWS */}
          {tab === "reviews" && (
            <div className="space-y-6">
              <h1 className="font-serif text-4xl font-semibold text-[#0B1B32]">Verified Reviews</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.admin.createReview({ ...reviewForm, is_verified: true, is_featured: true });
                  setReviewForm({ customer_name: "", rating: 5, comment: "", trip_label: "", review_date: "", source: "Google" });
                  await loadAll();
                  showToast("Review saved.");
                }}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E6DFD2] bg-white p-5 sm:grid-cols-3"
              >
                <input required placeholder="Customer Name" className={inp} value={reviewForm.customer_name} onChange={(e) => setReviewForm({ ...reviewForm, customer_name: e.target.value })} />
                <input placeholder="Trip Label (e.g. Family Trip)" className={inp} value={reviewForm.trip_label} onChange={(e) => setReviewForm({ ...reviewForm, trip_label: e.target.value })} />
                <select className={inp} value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                </select>
                <textarea required rows={2} placeholder="Authentic review text..." className={`${inp} sm:col-span-3`} value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} />
                <button type="submit" className="btn-primary sm:col-span-3 justify-self-end"><Plus className="h-4 w-4" /> Add Verified Review</button>
              </form>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-[#E6DFD2] bg-white p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-serif text-xl font-semibold text-[#0B1B32]">{r.customer_name}</p>
                        <p className="text-xs text-[#9A7734]">{r.rating}/5 · {r.source} · {r.review_date}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingReview(r)}
                          className="rounded-lg p-1.5 text-[#0B1B32] hover:bg-[#F2EDE3] cursor-pointer"
                          aria-label={`Edit review by ${r.customer_name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm("Delete this review?")) return;
                            await api.admin.deleteReview(r.id);
                            await loadAll();
                            showToast("Review deleted.");
                          }}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                          aria-label={`Delete review by ${r.customer_name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#5A6577]">“{r.comment}”</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GALLERY */}
          {tab === "gallery" && (
            <div className="space-y-6">
              <h1 className="font-serif text-4xl font-semibold text-[#0B1B32]">Travel Gallery</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.admin.createGalleryItem({ ...galleryForm, category: galleryForm.category as any, sort_order: gallery.length + 1 });
                  setGalleryForm({ title: "", category: "domestic", location: "", image_url: "", alt_text: "" });
                  await loadAll();
                  showToast("Photo added to gallery.");
                }}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E6DFD2] bg-white p-5 sm:grid-cols-4"
              >
                <input required placeholder="Title" className={inp} value={galleryForm.title} onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })} />
                <select className={inp} value={galleryForm.category} onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}>
                  <option value="domestic">Domestic</option>
                  <option value="international">International</option>
                  <option value="group">Group</option>
                  <option value="family">Family</option>
                  <option value="experiences">Experiences</option>
                </select>
                <input placeholder="Location" className={inp} value={galleryForm.location} onChange={(e) => setGalleryForm({ ...galleryForm, location: e.target.value })} />
                <div className="flex gap-2">
                  <input required placeholder="Image URL" className={inp} value={galleryForm.image_url} onChange={(e) => setGalleryForm({ ...galleryForm, image_url: e.target.value })} />
                  <label className="inline-flex cursor-pointer items-center rounded-xl border border-[#DED6C6] px-3 hover:bg-[#F2EDE3]">
                    <Upload className="h-4 w-4" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadToField(e.target.files[0], (url) => setGalleryForm((p) => ({ ...p, image_url: url })))} />
                  </label>
                </div>
                <button type="submit" className="btn-primary sm:col-span-4 justify-self-end"><Plus className="h-4 w-4" /> Add Photo</button>
              </form>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {gallery.map((g) => (
                  <div key={g.id} className="overflow-hidden rounded-2xl border border-[#E6DFD2] bg-white">
                    <img src={g.image_url} alt={g.title} className="aspect-[4/3] w-full object-cover" />
                    <div className="flex items-center justify-between p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0B1B32]">{g.title}</p>
                        <p className="text-[0.65rem] uppercase text-[#9A7734]">{g.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.admin.deleteGalleryItem(g.id);
                          await loadAll();
                          showToast("Photo removed.");
                        }}
                        className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {tab === "settings" && (
            <div className="space-y-6">
              <h1 className="font-serif text-4xl font-semibold text-[#0B1B32]">Homepage Banners &amp; Site Settings</h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.admin.updateSettings(settingsForm);
                  await refreshPublicData();
                  showToast("Site settings saved successfully.");
                }}
                className="space-y-5 rounded-3xl border border-[#E6DFD2] bg-white p-6 shadow-sm sm:p-8"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6577]">Hero Headline</label>
                    <input className={inp} value={settingsForm.hero_headline || ""} onChange={(e) => setSettingsForm({ ...settingsForm, hero_headline: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6577]">Hero Banner Image</label>
                    <div className="flex gap-2">
                      <input className={inp} value={settingsForm.hero_image_url || ""} onChange={(e) => setSettingsForm({ ...settingsForm, hero_image_url: e.target.value })} />
                      <label className="inline-flex cursor-pointer items-center rounded-xl border border-[#DED6C6] px-3 hover:bg-[#F2EDE3]">
                        <Upload className="h-4 w-4" />
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadToField(e.target.files[0], (url) => setSettingsForm((p) => ({ ...p, hero_image_url: url })))} />
                      </label>
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6577]">Hero Supporting Copy</label>
                    <textarea rows={2} className={inp} value={settingsForm.hero_subheadline || ""} onChange={(e) => setSettingsForm({ ...settingsForm, hero_subheadline: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6577]">Phone Number</label>
                    <input className={inp} value={settingsForm.phone || ""} onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6577]">WhatsApp Digits (e.g. 919970349995)</label>
                    <input className={inp} value={settingsForm.whatsapp_number || ""} onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6577]">Public Email (Optional)</label>
                    <input className={inp} value={settingsForm.email || ""} onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6577]">Google Maps URL</label>
                    <input className={inp} value={settingsForm.google_maps_url || ""} onChange={(e) => setSettingsForm({ ...settingsForm, google_maps_url: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6577]">Office Address</label>
                    <input className={inp} value={settingsForm.address || ""} onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6577]">Years of Experience</label>
                    <input className={inp} value={settingsForm.years_experience || ""} onChange={(e) => setSettingsForm({ ...settingsForm, years_experience: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5A6577]">Google Rating / Reviews</label>
                    <div className="flex gap-2">
                      <input className={inp} value={settingsForm.google_rating || ""} onChange={(e) => setSettingsForm({ ...settingsForm, google_rating: e.target.value })} />
                      <input className={inp} value={settingsForm.google_review_count || ""} onChange={(e) => setSettingsForm({ ...settingsForm, google_review_count: e.target.value })} />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button type="submit" className="btn-primary">Save Settings</button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Tour Editor Modal */}
      {editingTour && (
        <AdminTourEditor
          initial={editingTour === "new" ? null : editingTour}
          destinations={destinations}
          onClose={() => setEditingTour(null)}
          onSaved={async () => {
            await loadAll();
            await refreshPublicData();
            showToast("Tour package saved.");
          }}
        />
      )}

      {/* Edit Destination Modal */}
      {editingDestination && (
        <AdminDestinationEditor
          initial={editingDestination}
          onClose={() => setEditingDestination(null)}
          onSaved={async () => {
            await loadAll();
            await refreshPublicData();
            showToast("Destination updated.");
          }}
        />
      )}

      {/* Edit Review Modal */}
      {editingReview && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0B1B32]/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await api.admin.updateReview(editingReview.id, {
                customer_name: editingReview.customer_name,
                rating: editingReview.rating,
                comment: editingReview.comment,
                trip_label: editingReview.trip_label,
                review_date: editingReview.review_date,
                source: editingReview.source,
                is_verified: editingReview.is_verified,
                is_featured: editingReview.is_featured,
              });
              setEditingReview(null);
              await loadAll();
              showToast("Review updated.");
            }}
            className="w-full max-w-md space-y-3 rounded-3xl bg-white p-6 shadow-2xl"
          >
            <h3 className="font-serif text-2xl font-semibold text-[#0B1B32]">Edit Review</h3>
            <input required className={inp} placeholder="Customer Name" value={editingReview.customer_name} onChange={(e) => setEditingReview({ ...editingReview, customer_name: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <select className={inp} value={editingReview.rating} onChange={(e) => setEditingReview({ ...editingReview, rating: Number(e.target.value) })}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
              </select>
              <input className={inp} placeholder="Source (e.g. Google)" value={editingReview.source} onChange={(e) => setEditingReview({ ...editingReview, source: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input className={inp} placeholder="Trip Label" value={editingReview.trip_label} onChange={(e) => setEditingReview({ ...editingReview, trip_label: e.target.value })} />
              <input className={inp} placeholder="Date" value={editingReview.review_date} onChange={(e) => setEditingReview({ ...editingReview, review_date: e.target.value })} />
            </div>
            <textarea required rows={3} className={inp} value={editingReview.comment} onChange={(e) => setEditingReview({ ...editingReview, comment: e.target.value })} />
            <div className="flex gap-5 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={editingReview.is_verified} onChange={(e) => setEditingReview({ ...editingReview, is_verified: e.target.checked })} />
                Verified
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={editingReview.is_featured} onChange={(e) => setEditingReview({ ...editingReview, is_featured: e.target.checked })} />
                Featured on homepage
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingReview(null)} className="btn-outline-navy text-xs">Cancel</button>
              <button type="submit" className="btn-primary text-xs">Save Review</button>
            </div>
          </form>
        </div>
      )}

      {/* Enquiry Notes Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0B1B32]/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="font-serif text-2xl font-semibold text-[#0B1B32]">Notes: {selectedEnquiry.full_name}</h3>
            <textarea
              rows={4}
              className={`${inp} mt-4`}
              value={selectedEnquiry.admin_notes || ""}
              onChange={(e) => setSelectedEnquiry({ ...selectedEnquiry, admin_notes: e.target.value })}
              placeholder="Add follow-up notes, quoted tariff, preferred hotel..."
            />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setSelectedEnquiry(null)} className="btn-outline-navy text-xs">Cancel</button>
              <button
                type="button"
                onClick={async () => {
                  await api.admin.updateEnquiry(selectedEnquiry.id, { status: selectedEnquiry.status, admin_notes: selectedEnquiry.admin_notes });
                  setSelectedEnquiry(null);
                  await loadAll();
                  showToast("Notes saved.");
                }}
                className="btn-primary text-xs"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
