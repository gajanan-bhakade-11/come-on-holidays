import { Database } from "bun:sqlite";
import { mkdirSync } from "fs";
import path from "path";

const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "comeonholidays.sqlite");
mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH, { create: true });
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin' CHECK(role IN ('admin', 'staff')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS destinations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      region TEXT NOT NULL CHECK(region IN ('india', 'international')),
      country TEXT NOT NULL DEFAULT 'India',
      tagline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      best_time TEXT NOT NULL DEFAULT '',
      ideal_duration TEXT NOT NULL DEFAULT '',
      highlights_json TEXT NOT NULL DEFAULT '[]',
      featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tour_packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      destination_id INTEGER,
      region TEXT NOT NULL CHECK(region IN ('india', 'international')),
      categories_json TEXT NOT NULL DEFAULT '[]',
      duration_days INTEGER NOT NULL DEFAULT 5,
      duration_nights INTEGER NOT NULL DEFAULT 4,
      duration_label TEXT NOT NULL,
      starting_price REAL,
      currency TEXT NOT NULL DEFAULT 'INR',
      departure_city TEXT NOT NULL DEFAULT 'Latur / Pune / Mumbai',
      departure_info TEXT NOT NULL DEFAULT 'Custom dates & scheduled departures available on enquiry',
      short_description TEXT NOT NULL,
      overview TEXT NOT NULL,
      hero_image TEXT NOT NULL,
      gallery_images_json TEXT NOT NULL DEFAULT '[]',
      highlights_json TEXT NOT NULL DEFAULT '[]',
      accommodation_info TEXT NOT NULL DEFAULT '',
      meals_info TEXT NOT NULL DEFAULT '',
      inclusions_json TEXT NOT NULL DEFAULT '[]',
      exclusions_json TEXT NOT NULL DEFAULT '[]',
      important_info_json TEXT NOT NULL DEFAULT '[]',
      payment_policy TEXT NOT NULL DEFAULT '',
      cancellation_policy TEXT NOT NULL DEFAULT '',
      faqs_json TEXT NOT NULL DEFAULT '[]',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_trending INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      itinerary_pdf_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS itineraries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tour_id INTEGER NOT NULL,
      day_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      overnight_city TEXT NOT NULL DEFAULT '',
      meals_json TEXT NOT NULL DEFAULT '[]',
      highlights_json TEXT NOT NULL DEFAULT '[]',
      FOREIGN KEY (tour_id) REFERENCES tour_packages(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS departures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tour_id INTEGER NOT NULL,
      departure_date TEXT NOT NULL,
      departure_city TEXT NOT NULL DEFAULT 'Latur / Mumbai / Pune',
      status TEXT NOT NULL DEFAULT 'Enquiry Open',
      price_override REAL,
      notes TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (tour_id) REFERENCES tour_packages(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      destination TEXT NOT NULL,
      tour_id INTEGER,
      departure_city TEXT NOT NULL DEFAULT 'Latur',
      travel_date TEXT NOT NULL DEFAULT '',
      travellers INTEGER NOT NULL DEFAULT 2,
      travel_type TEXT NOT NULL DEFAULT 'Family Holiday',
      budget_preference TEXT NOT NULL DEFAULT '',
      requirements TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'website',
      status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'contacted', 'quoted', 'confirmed', 'closed')),
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (tour_id) REFERENCES tour_packages(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      trip_label TEXT NOT NULL DEFAULT '',
      review_date TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'Google',
      is_verified INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL CHECK(category IN ('domestic', 'international', 'group', 'family', 'experiences')),
      location TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      alt_text TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_destinations_region ON destinations(region);
    CREATE INDEX IF NOT EXISTS idx_tours_region ON tour_packages(region);
    CREATE INDEX IF NOT EXISTS idx_tours_destination ON tour_packages(destination_id);
    CREATE INDEX IF NOT EXISTS idx_itineraries_tour ON itineraries(tour_id, day_number);
    CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
    CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries(created_at DESC);
  `);

  // Backward-compatible migrations for rich Destination Detail Pages
  const destCols = (db.query("PRAGMA table_info(destinations)").all() as { name: string }[]).map((c) => c.name);
  const addColIfMissing = (col: string, def: string) => {
    if (!destCols.includes(col)) {
      db.exec(`ALTER TABLE destinations ADD COLUMN ${col} ${def};`);
    }
  };
  addColIfMissing("is_published", "INTEGER NOT NULL DEFAULT 1");
  addColIfMissing("overview_extended", "TEXT NOT NULL DEFAULT ''");
  addColIfMissing("seo_title", "TEXT NOT NULL DEFAULT ''");
  addColIfMissing("seo_description", "TEXT NOT NULL DEFAULT ''");
  addColIfMissing("attractions_json", "TEXT NOT NULL DEFAULT '[]'");
  addColIfMissing("gallery_json", "TEXT NOT NULL DEFAULT '[]'");
  addColIfMissing("hotels_json", "TEXT NOT NULL DEFAULT '[]'");
  addColIfMissing("season_info_json", "TEXT NOT NULL DEFAULT '{}'");
  addColIfMissing("travel_info_json", "TEXT NOT NULL DEFAULT '{}'");
  addColIfMissing("faqs_json", "TEXT NOT NULL DEFAULT '[]'");
  addColIfMissing("related_slugs_json", "TEXT NOT NULL DEFAULT '[]'");
  addColIfMissing("map_coords_json", "TEXT NOT NULL DEFAULT '[]'");
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapDestination(row: any) {
  const rawCoords = safeJsonParse<number[]>(row.map_coords_json, []);
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    region: row.region,
    country: row.country,
    tagline: row.tagline,
    description: row.description,
    overview_extended: row.overview_extended || "",
    image_url: row.image_url,
    best_time: row.best_time,
    ideal_duration: row.ideal_duration,
    highlights: safeJsonParse<string[]>(row.highlights_json, []),
    featured: Boolean(row.featured),
    is_published: row.is_published === undefined ? true : Boolean(row.is_published),
    sort_order: row.sort_order,
    seo_title: row.seo_title || "",
    seo_description: row.seo_description || "",
    attractions: safeJsonParse<any[]>(row.attractions_json, []),
    gallery: safeJsonParse<any[]>(row.gallery_json, []),
    hotels: safeJsonParse<any[]>(row.hotels_json, []),
    season_info: safeJsonParse<any>(row.season_info_json, {}),
    travel_info: safeJsonParse<any>(row.travel_info_json, {}),
    faqs: safeJsonParse<{ question: string; answer: string }[]>(row.faqs_json, []),
    related_slugs: safeJsonParse<string[]>(row.related_slugs_json, []),
    map_coords: rawCoords.length === 2 ? ([Number(rawCoords[0]), Number(rawCoords[1])] as [number, number]) : null,
    created_at: row.created_at,
    tour_count: row.tour_count !== undefined ? Number(row.tour_count) : undefined,
  };
}

export function mapTour(row: any, includeDetails = false) {
  const base: any = {
    id: row.id,
    title: row.title,
    slug: row.slug,
    destination_id: row.destination_id,
    destination_name: row.destination_name ?? undefined,
    destination_slug: row.destination_slug ?? undefined,
    region: row.region,
    categories: safeJsonParse<string[]>(row.categories_json, []),
    duration_days: row.duration_days,
    duration_nights: row.duration_nights,
    duration_label: row.duration_label,
    starting_price: row.starting_price !== null && row.starting_price !== undefined ? Number(row.starting_price) : null,
    currency: row.currency,
    departure_city: row.departure_city,
    departure_info: row.departure_info,
    short_description: row.short_description,
    overview: row.overview,
    hero_image: row.hero_image,
    gallery_images: safeJsonParse<string[]>(row.gallery_images_json, []),
    highlights: safeJsonParse<string[]>(row.highlights_json, []),
    accommodation_info: row.accommodation_info,
    meals_info: row.meals_info,
    inclusions: safeJsonParse<string[]>(row.inclusions_json, []),
    exclusions: safeJsonParse<string[]>(row.exclusions_json, []),
    important_info: safeJsonParse<string[]>(row.important_info_json, []),
    payment_policy: row.payment_policy,
    cancellation_policy: row.cancellation_policy,
    faqs: safeJsonParse<{ question: string; answer: string }[]>(row.faqs_json, []),
    is_featured: Boolean(row.is_featured),
    is_trending: Boolean(row.is_trending),
    is_active: Boolean(row.is_active),
    itinerary_pdf_url: row.itinerary_pdf_url ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };

  if (includeDetails) {
    const itineraryRows = db
      .query("SELECT * FROM itineraries WHERE tour_id = ? ORDER BY day_number ASC")
      .all(row.id) as any[];
    base.itinerary = itineraryRows.map((d) => ({
      id: d.id,
      tour_id: d.tour_id,
      day_number: d.day_number,
      title: d.title,
      description: d.description,
      overnight_city: d.overnight_city,
      meals: safeJsonParse<string[]>(d.meals_json, []),
      highlights: safeJsonParse<string[]>(d.highlights_json, []),
    }));

    const depRows = db
      .query("SELECT * FROM departures WHERE tour_id = ? ORDER BY departure_date ASC")
      .all(row.id) as any[];
    base.departures = depRows.map((dep) => ({
      id: dep.id,
      tour_id: dep.tour_id,
      departure_date: dep.departure_date,
      departure_city: dep.departure_city,
      status: dep.status,
      price_override: dep.price_override !== null && dep.price_override !== undefined ? Number(dep.price_override) : null,
      notes: dep.notes,
    }));
  }

  return base;
}

export function getSettingsMap(): Record<string, string> {
  const rows = db.query("SELECT key, value FROM site_settings").all() as { key: string; value: string }[];
  const map: Record<string, string> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}
