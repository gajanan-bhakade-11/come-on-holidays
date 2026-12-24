export type RegionType = "india" | "international";

export type TourCategory =
  | "group"
  | "family"
  | "honeymoon"
  | "adventure"
  | "senior"
  | "corporate"
  | "student"
  | "customized";

export type EnquiryStatus =
  | "new"
  | "contacted"
  | "quoted"
  | "confirmed"
  | "closed";

export interface DestinationAttraction {
  name: string;
  location: string;
  description: string;
  why_visit: string;
  image_url: string;
  coords?: [number, number]; // [lon, lat]
}

export interface DestinationGalleryMedia {
  url: string;
  alt: string;
  caption?: string;
  type?: "image" | "video";
  poster_url?: string;
}

export interface DestinationHotel {
  name: string;
  category: string;
  location: string;
  meal_plan: string;
  facilities: string[];
  image_url?: string;
  note?: string;
}

export interface DestinationSeasonCard {
  name: string;
  months: string;
  temp: string;
  note: string;
}

export interface DestinationSeasonInfo {
  best_months?: string;
  peak_season?: string;
  off_season?: string;
  weather_summary?: string;
  temperature_range?: string;
  recommended_duration?: string;
  seasons?: DestinationSeasonCard[];
}

export interface DestinationTravelInfo {
  visa?: string;
  passport?: string;
  currency?: string;
  local_transport?: string;
  language?: string;
  customs?: string;
  tips?: string[];
  insurance?: string;
}

export interface Destination {
  id: number;
  name: string;
  slug: string;
  region: RegionType;
  country: string;
  tagline: string;
  description: string;
  overview_extended: string;
  image_url: string;
  best_time: string;
  ideal_duration: string;
  highlights: string[];
  featured: boolean;
  is_published: boolean;
  sort_order: number;
  seo_title: string;
  seo_description: string;
  attractions: DestinationAttraction[];
  gallery: DestinationGalleryMedia[];
  hotels: DestinationHotel[];
  season_info: DestinationSeasonInfo;
  travel_info: DestinationTravelInfo;
  faqs: TourFAQ[];
  related_slugs: string[];
  map_coords: [number, number] | null;
  created_at: string;
  tour_count?: number;
}

export interface ItineraryDay {
  id?: number;
  tour_id?: number;
  day_number: number;
  title: string;
  description: string;
  overnight_city: string;
  meals: string[]; // ["B", "L", "D"]
  highlights: string[];
}

export interface DepartureInfo {
  id?: number;
  tour_id?: number;
  departure_date: string;
  departure_city: string;
  status: string;
  price_override: number | null;
  notes: string;
}

export interface TourFAQ {
  question: string;
  answer: string;
}

export interface TourPackage {
  id: number;
  title: string;
  slug: string;
  destination_id: number | null;
  destination_name?: string;
  destination_slug?: string;
  region: RegionType;
  categories: TourCategory[];
  duration_days: number;
  duration_nights: number;
  duration_label: string;
  starting_price: number | null; // null => "Request a Quote"
  currency: string;
  departure_city: string;
  departure_info: string;
  short_description: string;
  overview: string;
  hero_image: string;
  gallery_images: string[];
  highlights: string[];
  accommodation_info: string;
  meals_info: string;
  inclusions: string[];
  exclusions: string[];
  important_info: string[];
  payment_policy: string;
  cancellation_policy: string;
  faqs: TourFAQ[];
  is_featured: boolean;
  is_trending: boolean;
  is_active: boolean;
  itinerary_pdf_url: string | null;
  created_at: string;
  updated_at: string;
  itinerary?: ItineraryDay[];
  departures?: DepartureInfo[];
}

export interface Review {
  id: number;
  customer_name: string;
  rating: number;
  comment: string;
  trip_label: string;
  review_date: string;
  source: string;
  is_verified: boolean;
  is_featured: boolean;
  created_at: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: "domestic" | "international" | "group" | "family" | "experiences";
  location: string;
  image_url: string;
  alt_text: string;
  sort_order: number;
  created_at: string;
}

export interface Enquiry {
  id: number;
  full_name: string;
  phone: string;
  email: string;
  destination: string;
  tour_id: number | null;
  tour_title?: string | null;
  departure_city: string;
  travel_date: string;
  travellers: number;
  travel_type: string;
  budget_preference: string;
  requirements: string;
  source: string;
  status: EnquiryStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  brand_name: string;
  tagline: string;
  hero_headline: string;
  hero_subheadline: string;
  hero_image_url: string;
  phone: string;
  whatsapp_number: string;
  email: string;
  address: string;
  city: string;
  google_maps_url: string;
  google_reviews_url: string;
  google_rating: string;
  google_review_count: string;
  years_experience: string;
  business_hours: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "staff";
  created_at: string;
}

export interface DashboardStats {
  totalEnquiries: number;
  newEnquiries: number;
  activePackages: number;
  totalDestinations: number;
  totalReviews: number;
  totalGallery: number;
  recentEnquiries: Enquiry[];
  enquiriesByStatus: Record<string, number>;
}

export const CATEGORY_LABELS: Record<TourCategory, string> = {
  group: "Group Tours",
  family: "Family Holidays",
  honeymoon: "Honeymoon",
  adventure: "Adventure",
  senior: "Senior Citizen Tours",
  corporate: "Corporate Travel",
  student: "Student Tours",
  customized: "Customized Holidays",
};

export function formatIndianPrice(price: number | null | undefined, currency = "INR"): string {
  if (price === null || price === undefined || Number.isNaN(Number(price)) || Number(price) <= 0) {
    return "Request a Quote";
  }
  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });
  return `From ${formatter.format(Number(price))}`;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const clean = phoneDigits.replace(/[^0-9]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}
