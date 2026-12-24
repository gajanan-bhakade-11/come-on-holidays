import { z } from "zod";

const phoneRegex = /^[+]?[\d\s\-()]{10,18}$/;

export const enquirySchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your full name.").max(120),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid 10+ digit phone or WhatsApp number.")
    .refine((val) => val.replace(/\D/g, "").length >= 10, {
      message: "Phone number must contain at least 10 digits.",
    }),
  email: z.string().trim().email("Please enter a valid email address.").or(z.literal("")).optional().default(""),
  destination: z.string().trim().min(2, "Please specify your desired destination.").max(160),
  tour_id: z.number().int().positive().nullable().optional().default(null),
  departure_city: z.string().trim().max(100).optional().default("Latur"),
  travel_date: z.string().trim().max(60).optional().default(""),
  travellers: z.coerce.number().int().min(1, "At least 1 traveller is required.").max(200).optional().default(2),
  travel_type: z.string().trim().max(80).optional().default("Family Holiday"),
  budget_preference: z.string().trim().max(80).optional().default(""),
  requirements: z.string().trim().max(2000).optional().default(""),
  source: z.string().trim().max(60).optional().default("website"),
});

export const enquiryStatusSchema = z.object({
  status: z.enum(["new", "contacted", "quoted", "confirmed", "closed"]),
  admin_notes: z.string().max(2000).optional(),
});

export const destinationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  region: z.enum(["india", "international"]),
  country: z.string().trim().min(2).max(80).default("India"),
  tagline: z.string().trim().max(240).default(""),
  description: z.string().trim().max(4000).default(""),
  overview_extended: z.string().trim().max(8000).optional().default(""),
  image_url: z.string().trim().min(1).max(1000),
  best_time: z.string().trim().max(160).default(""),
  ideal_duration: z.string().trim().max(100).default(""),
  highlights: z.array(z.string().trim()).default([]),
  featured: z.boolean().default(false),
  is_published: z.boolean().optional().default(true),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  seo_title: z.string().trim().max(180).optional().default(""),
  seo_description: z.string().trim().max(320).optional().default(""),
  attractions: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        location: z.string().trim().default(""),
        description: z.string().trim().default(""),
        why_visit: z.string().trim().default(""),
        image_url: z.string().trim().default(""),
        coords: z.tuple([z.number(), z.number()]).optional(),
      })
    )
    .optional()
    .default([]),
  gallery: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        alt: z.string().trim().default(""),
        caption: z.string().trim().optional().default(""),
        type: z.enum(["image", "video"]).optional().default("image"),
        poster_url: z.string().trim().optional().default(""),
      })
    )
    .optional()
    .default([]),
  hotels: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        category: z.string().trim().default(""),
        location: z.string().trim().default(""),
        meal_plan: z.string().trim().default(""),
        facilities: z.array(z.string().trim()).default([]),
        image_url: z.string().trim().optional().default(""),
        note: z.string().trim().optional().default(""),
      })
    )
    .optional()
    .default([]),
  season_info: z
    .object({
      best_months: z.string().optional(),
      peak_season: z.string().optional(),
      off_season: z.string().optional(),
      weather_summary: z.string().optional(),
      temperature_range: z.string().optional(),
      recommended_duration: z.string().optional(),
      seasons: z
        .array(
          z.object({
            name: z.string(),
            months: z.string(),
            temp: z.string(),
            note: z.string(),
          })
        )
        .optional(),
    })
    .optional()
    .default({}),
  travel_info: z
    .object({
      visa: z.string().optional(),
      passport: z.string().optional(),
      currency: z.string().optional(),
      local_transport: z.string().optional(),
      language: z.string().optional(),
      customs: z.string().optional(),
      tips: z.array(z.string()).optional(),
      insurance: z.string().optional(),
    })
    .optional()
    .default({}),
  faqs: z
    .array(z.object({ question: z.string().trim().min(1), answer: z.string().trim().min(1) }))
    .optional()
    .default([]),
  related_slugs: z.array(z.string().trim()).optional().default([]),
  map_coords: z.tuple([z.number(), z.number()]).nullable().optional().default(null),
});

export const itineraryDaySchema = z.object({
  day_number: z.coerce.number().int().min(1).max(60),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().min(2).max(3000),
  overnight_city: z.string().trim().max(120).default(""),
  meals: z.array(z.string().trim()).default([]),
  highlights: z.array(z.string().trim()).default([]),
});

export const departureSchema = z.object({
  departure_date: z.string().trim().min(4).max(60),
  departure_city: z.string().trim().min(2).max(120).default("Latur / Mumbai / Pune"),
  status: z.string().trim().max(60).default("Enquiry Open"),
  price_override: z.coerce.number().nonnegative().nullable().optional().default(null),
  notes: z.string().trim().max(300).default(""),
});

export const tourSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  destination_id: z.coerce.number().int().positive().nullable().optional().default(null),
  region: z.enum(["india", "international"]),
  categories: z.array(z.string().trim()).default([]),
  duration_days: z.coerce.number().int().min(1).max(60),
  duration_nights: z.coerce.number().int().min(0).max(59),
  duration_label: z.string().trim().min(2).max(60),
  starting_price: z.union([z.coerce.number().positive(), z.null(), z.literal("")]).optional().transform((v) => {
    if (v === "" || v === undefined || v === null) return null;
    return Number(v);
  }),
  currency: z.string().trim().max(10).default("INR"),
  departure_city: z.string().trim().max(140).default("Latur / Pune / Mumbai"),
  departure_info: z.string().trim().max(300).default("Custom dates & scheduled departures available on enquiry"),
  short_description: z.string().trim().min(5).max(400),
  overview: z.string().trim().min(5).max(5000),
  hero_image: z.string().trim().min(1).max(1000),
  gallery_images: z.array(z.string().trim()).default([]),
  highlights: z.array(z.string().trim()).default([]),
  accommodation_info: z.string().trim().max(1500).default(""),
  meals_info: z.string().trim().max(1500).default(""),
  inclusions: z.array(z.string().trim()).default([]),
  exclusions: z.array(z.string().trim()).default([]),
  important_info: z.array(z.string().trim()).default([]),
  payment_policy: z.string().trim().max(2000).default(""),
  cancellation_policy: z.string().trim().max(2000).default(""),
  faqs: z.array(z.object({ question: z.string().trim().min(1), answer: z.string().trim().min(1) })).default([]),
  is_featured: z.boolean().default(false),
  is_trending: z.boolean().default(false),
  is_active: z.boolean().default(true),
  itinerary_pdf_url: z.string().trim().nullable().optional().default(null),
  itinerary: z.array(itineraryDaySchema).optional(),
  departures: z.array(departureSchema).optional(),
});

export const reviewSchema = z.object({
  customer_name: z.string().trim().min(2).max(120),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(2).max(2000),
  trip_label: z.string().trim().max(120).default(""),
  review_date: z.string().trim().max(60).default(""),
  source: z.string().trim().max(40).default("Google"),
  is_verified: z.boolean().default(true),
  is_featured: z.boolean().default(true),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2).max(140),
  category: z.enum(["domestic", "international", "group", "family", "experiences"]),
  location: z.string().trim().max(120).default(""),
  image_url: z.string().trim().min(1).max(1000),
  alt_text: z.string().trim().max(240).default(""),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required."),
  password: z.string().min(1, "Password is required."),
});

export const settingsSchema = z.record(z.string(), z.string().max(2000));

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
