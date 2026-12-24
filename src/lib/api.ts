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

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    throw new Error((data && (data.error || data.message)) || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Public
  getSettings: () => request<SiteSettings>("/api/settings"),
  getDestinations: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : "";
    return request<Destination[]>(`/api/destinations${qs}`);
  },
  getDestinationBySlug: (slug: string) =>
    request<{
      destination: Destination;
      tours: TourPackage[];
      reviews: Review[];
      relatedDestinations: Destination[];
    }>(`/api/destinations/${encodeURIComponent(slug)}`),
  getTours: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : "";
    return request<TourPackage[]>(`/api/tours${qs}`);
  },
  getTourBySlug: (slug: string) =>
    request<{ tour: TourPackage; related: TourPackage[] }>(`/api/tours/${encodeURIComponent(slug)}`),
  getReviews: (featured?: boolean) =>
    request<Review[]>(`/api/reviews${featured ? "?featured=1" : ""}`),
  getGallery: (category?: string) =>
    request<GalleryItem[]>(`/api/gallery${category && category !== "all" ? `?category=${encodeURIComponent(category)}` : ""}`),
  submitEnquiry: (payload: {
    full_name: string;
    phone: string;
    email?: string;
    destination: string;
    tour_id?: number | null;
    departure_city?: string;
    travel_date?: string;
    travellers?: number;
    travel_type?: string;
    budget_preference?: string;
    requirements?: string;
    source?: string;
  }) =>
    request<{ ok: boolean; id: number; message: string }>("/api/enquiries", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Auth
  login: (email: string, password: string) =>
    request<{ ok: boolean; user: AdminUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request<{ ok: boolean }>("/api/auth/logout", { method: "POST" }),
  me: () => request<{ authenticated: boolean; user: AdminUser | null }>("/api/auth/me"),

  // Admin
  admin: {
    getStats: () => request<DashboardStats & { cloudinaryConfigured: boolean; emailConfigured: boolean }>("/api/admin/stats"),
    getEnquiries: (status?: string) =>
      request<Enquiry[]>(`/api/admin/enquiries${status && status !== "all" ? `?status=${encodeURIComponent(status)}` : ""}`),
    updateEnquiry: (id: number, payload: { status: string; admin_notes?: string }) =>
      request<Enquiry>(`/api/admin/enquiries/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
    deleteEnquiry: (id: number) =>
      request<{ ok: boolean }>(`/api/admin/enquiries/${id}`, { method: "DELETE" }),

    getTours: () => request<TourPackage[]>("/api/admin/tours"),
    createTour: (payload: Partial<TourPackage>) =>
      request<TourPackage>("/api/admin/tours", { method: "POST", body: JSON.stringify(payload) }),
    updateTour: (id: number, payload: Partial<TourPackage>) =>
      request<TourPackage>(`/api/admin/tours/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
    deleteTour: (id: number) =>
      request<{ ok: boolean }>(`/api/admin/tours/${id}`, { method: "DELETE" }),

    getDestinations: () => request<Destination[]>("/api/admin/destinations"),
    createDestination: (payload: Partial<Destination>) =>
      request<Destination>("/api/admin/destinations", { method: "POST", body: JSON.stringify(payload) }),
    updateDestination: (id: number, payload: Partial<Destination>) =>
      request<Destination>(`/api/admin/destinations/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
    deleteDestination: (id: number) =>
      request<{ ok: boolean }>(`/api/admin/destinations/${id}`, { method: "DELETE" }),

    createReview: (payload: Partial<Review>) =>
      request<Review>("/api/admin/reviews", { method: "POST", body: JSON.stringify(payload) }),
    updateReview: (id: number, payload: Partial<Review>) =>
      request<Review>(`/api/admin/reviews/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
    deleteReview: (id: number) =>
      request<{ ok: boolean }>(`/api/admin/reviews/${id}`, { method: "DELETE" }),

    createGalleryItem: (payload: Partial<GalleryItem>) =>
      request<GalleryItem>("/api/admin/gallery", { method: "POST", body: JSON.stringify(payload) }),
    deleteGalleryItem: (id: number) =>
      request<{ ok: boolean }>(`/api/admin/gallery/${id}`, { method: "DELETE" }),

    updateSettings: (payload: Partial<SiteSettings>) =>
      request<SiteSettings>("/api/admin/settings", { method: "PUT", body: JSON.stringify(payload) }),

    uploadImage: (file: File) => {
      const fd = new FormData();
      fd.append("file", file);
      return request<{ url: string; provider: string }>("/api/admin/upload", { method: "POST", body: fd });
    },
  },
};
