import { Hono } from "hono";
import { logger } from "hono/logger";
import { secureHeaders } from "hono/secure-headers";
import { existsSync, mkdirSync, readFileSync } from "fs";
import path from "path";
import crypto from "crypto";
import { db, getSettingsMap, mapDestination, mapTour, safeJsonParse } from "./db";
import { runSeed } from "./seed";
import { clearSession, createSession, getAuthUser, requireAdmin, setSessionCookie } from "./auth";
import {
  destinationSchema,
  enquirySchema,
  enquiryStatusSchema,
  gallerySchema,
  loginSchema,
  reviewSchema,
  settingsSchema,
  slugify,
  tourSchema,
} from "./validation";
import { generateBudgetPdf, generateTourPdf } from "./pdf";
import { budgetPdfSchema, calculateBudgetEstimate } from "../shared/budget";
import { assistantChatSchema, generateAssistantReply, getAIStatus } from "./ai";

await runSeed();

const app = new Hono();
const PORT = Number(process.env.PORT || 3001);
const SITE_URL = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, "");
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const DIST_DIR = path.join(process.cwd(), "dist");
mkdirSync(UPLOADS_DIR, { recursive: true });

app.use("*", logger());
app.use(
  "*",
  secureHeaders({
    crossOriginResourcePolicy: "cross-origin",
    contentSecurityPolicy: undefined,
  })
);

// Helper: send optional Resend email notification when configured
async function sendEnquiryNotification(enquiry: any) {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.NOTIFICATION_EMAIL;
  if (!apiKey || !toEmail) {
    return { configured: false, sent: false };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "COME ON HOLIDAYS <onboarding@resend.dev>",
        to: [toEmail],
        subject: `New Holiday Enquiry: ${enquiry.destination} (${enquiry.full_name})`,
        html: `
          <h2>New Travel Enquiry — COME ON HOLIDAYS</h2>
          <p><strong>Name:</strong> ${enquiry.full_name}</p>
          <p><strong>Phone / WhatsApp:</strong> ${enquiry.phone}</p>
          <p><strong>Email:</strong> ${enquiry.email || "Not provided"}</p>
          <p><strong>Destination:</strong> ${enquiry.destination}</p>
          <p><strong>Departure City:</strong> ${enquiry.departure_city}</p>
          <p><strong>Travel Date:</strong> ${enquiry.travel_date || "Flexible"}</p>
          <p><strong>Travellers:</strong> ${enquiry.travellers}</p>
          <p><strong>Travel Type:</strong> ${enquiry.travel_type}</p>
          <p><strong>Requirements:</strong> ${enquiry.requirements || "None"}</p>
        `,
      }),
    });
    return { configured: true, sent: res.ok };
  } catch (err) {
    console.error("[email] Failed to send notification:", err);
    return { configured: true, sent: false };
  }
}

// ---------- Health ----------
app.get("/api/health", (c) => {
  return c.json({ ok: true, service: "come-on-holidays", timestamp: new Date().toISOString() });
});

// ---------- Public Settings ----------
app.get("/api/settings", (c) => {
  const settings = getSettingsMap();
  return c.json(settings);
});

// ---------- AI Travel Assistant ----------
app.get("/api/assistant/status", (c) => {
  return c.json(getAIStatus());
});

app.post("/api/assistant/chat", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON payload." }, 400);
  }
  const parsed = assistantChatSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid chat message." }, 400);
  }

  const status = getAIStatus();
  if (!status.configured) {
    return c.json(
      {
        error:
          "Live AI replies require setting GEMINI_API_KEY (or OPENAI_API_KEY) on the server (.env). Meanwhile, you can explore live destinations/packages, use the Smart Budget Planner, submit an enquiry directly below, or chat with our travel experts on WhatsApp.",
        code: "AI_NOT_CONFIGURED",
        requiredEnv: status.missingEnv,
      },
      503
    );
  }

  try {
    const result = await generateAssistantReply(parsed.data.messages, parsed.data.currentPath);
    return c.json({ ok: true, ...result });
  } catch (err: any) {
    console.error("[assistant] Chat error:", err);
    return c.json({ error: err.message || "Could not reach the AI Travel Assistant." }, 502);
  }
});

// ---------- Public Destinations ----------
app.get("/api/destinations", (c) => {
  const region = c.req.query("region");
  const featured = c.req.query("featured");
  const q = c.req.query("q")?.trim().toLowerCase();
  const includeAll = c.req.query("all") === "1" && Boolean(getAuthUser(c));

  let sql = `
    SELECT d.*,
      (SELECT COUNT(*) FROM tour_packages t WHERE t.destination_id = d.id AND t.is_active = 1) as tour_count
    FROM destinations d
    WHERE 1=1
  `;
  const params: any[] = [];
  if (!includeAll) {
    sql += " AND d.is_published = 1";
  }
  if (region === "india" || region === "international") {
    sql += " AND d.region = ?";
    params.push(region);
  }
  if (featured === "true" || featured === "1") {
    sql += " AND d.featured = 1";
  }
  if (q) {
    sql += " AND (LOWER(d.name) LIKE ? OR LOWER(d.country) LIKE ? OR LOWER(d.tagline) LIKE ?)";
    const pattern = `%${q}%`;
    params.push(pattern, pattern, pattern);
  }
  sql += " ORDER BY d.sort_order ASC, d.name ASC";

  const rows = db.query(sql).all(...params) as any[];
  return c.json(rows.map(mapDestination));
});

app.get("/api/destinations/:slug", (c) => {
  const slug = c.req.param("slug");
  const isAdmin = Boolean(getAuthUser(c));
  const row = db
    .query(
      `SELECT d.*,
        (SELECT COUNT(*) FROM tour_packages t WHERE t.destination_id = d.id AND t.is_active = 1) as tour_count
       FROM destinations d WHERE d.slug = ? ${isAdmin ? "" : "AND d.is_published = 1"}`
    )
    .get(slug) as any;

  if (!row) {
    return c.json({ error: "Destination not found." }, 404);
  }

  const dest = mapDestination(row);
  const tourRows = db
    .query(
      `SELECT t.*, d.name as destination_name, d.slug as destination_slug
       FROM tour_packages t
       LEFT JOIN destinations d ON d.id = t.destination_id
       WHERE t.is_active = 1 AND (t.destination_id = ? OR LOWER(t.title) LIKE ? OR LOWER(t.overview) LIKE ?)
       ORDER BY t.is_featured DESC, t.id ASC`
    )
    .all(row.id, `%${row.name.toLowerCase()}%`, `%${row.name.toLowerCase()}%`) as any[];

  // Genuine reviews matching destination name/label (fallback to empty array — never fabricate)
  const allReviews = db.query("SELECT * FROM reviews WHERE is_verified = 1 ORDER BY id ASC").all() as any[];
  const destKw = dest.name.toLowerCase().split(/\s+/)[0];
  const matchedReviews = allReviews
    .filter((r) => `${r.trip_label} ${r.comment}`.toLowerCase().includes(destKw))
    .map((r) => ({ ...r, is_verified: Boolean(r.is_verified), is_featured: Boolean(r.is_featured) }));

  // Related destinations
  let relatedDestinations: any[] = [];
  if (dest.related_slugs?.length) {
    const placeholders = dest.related_slugs.map(() => "?").join(",");
    const relRows = db
      .query(
        `SELECT d.*, (SELECT COUNT(*) FROM tour_packages t WHERE t.destination_id = d.id AND t.is_active = 1) as tour_count
         FROM destinations d WHERE d.is_published = 1 AND d.slug IN (${placeholders}) AND d.slug != ?`
      )
      .all(...dest.related_slugs, dest.slug) as any[];
    relatedDestinations = relRows.map(mapDestination);
  }
  if (relatedDestinations.length === 0) {
    const fallbackRows = db
      .query(
        `SELECT d.*, (SELECT COUNT(*) FROM tour_packages t WHERE t.destination_id = d.id AND t.is_active = 1) as tour_count
         FROM destinations d WHERE d.is_published = 1 AND d.region = ? AND d.slug != ?
         ORDER BY d.featured DESC, d.sort_order ASC LIMIT 3`
      )
      .all(dest.region, dest.slug) as any[];
    relatedDestinations = fallbackRows.map(mapDestination);
  }

  return c.json({
    destination: dest,
    tours: tourRows.map((t) => mapTour(t, true)),
    reviews: matchedReviews,
    relatedDestinations,
  });
});

// ---------- Public Tour Packages ----------
app.get("/api/tours", (c) => {
  const region = c.req.query("region");
  const category = c.req.query("category");
  const destination = c.req.query("destination");
  const featured = c.req.query("featured");
  const trending = c.req.query("trending");
  const q = c.req.query("q")?.trim().toLowerCase();
  const maxDays = Number(c.req.query("maxDays") || 0);
  const sort = c.req.query("sort") || "featured";
  const includeInactive = c.req.query("all") === "1" && Boolean(getAuthUser(c));

  let sql = `
    SELECT t.*, d.name as destination_name, d.slug as destination_slug
    FROM tour_packages t
    LEFT JOIN destinations d ON d.id = t.destination_id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (!includeInactive) {
    sql += " AND t.is_active = 1";
  }
  if (region === "india" || region === "international") {
    sql += " AND t.region = ?";
    params.push(region);
  }
  if (featured === "1" || featured === "true") {
    sql += " AND t.is_featured = 1";
  }
  if (trending === "1" || trending === "true") {
    sql += " AND t.is_trending = 1";
  }
  if (destination) {
    sql += " AND (d.slug = ? OR LOWER(t.title) LIKE ? OR LOWER(t.overview) LIKE ?)";
    const pat = `%${destination.toLowerCase()}%`;
    params.push(destination.toLowerCase(), pat, pat);
  }
  if (q) {
    sql += " AND (LOWER(t.title) LIKE ? OR LOWER(t.short_description) LIKE ? OR LOWER(t.overview) LIKE ? OR LOWER(COALESCE(d.name, '')) LIKE ? OR LOWER(COALESCE(d.country, '')) LIKE ?)";
    const pat = `%${q}%`;
    params.push(pat, pat, pat, pat, pat);
  }
  if (maxDays > 0) {
    sql += " AND t.duration_days <= ?";
    params.push(maxDays);
  }

  switch (sort) {
    case "duration_asc":
      sql += " ORDER BY t.duration_days ASC, t.title ASC";
      break;
    case "duration_desc":
      sql += " ORDER BY t.duration_days DESC, t.title ASC";
      break;
    case "newest":
      sql += " ORDER BY t.created_at DESC";
      break;
    default:
      sql += " ORDER BY t.is_featured DESC, t.is_trending DESC, t.id ASC";
  }

  let rows = db.query(sql).all(...params) as any[];
  let tours = rows.map((r) => mapTour(r, false));

  if (category && category !== "all") {
    const cat = category.toLowerCase();
    tours = tours.filter((t) => {
      if (cat === "domestic" || cat === "india") return t.region === "india";
      if (cat === "international") return t.region === "international";
      return t.categories.includes(cat);
    });
  }

  return c.json(tours);
});

app.get("/api/tours/:slug", (c) => {
  const slug = c.req.param("slug");
  const row = db
    .query(
      `SELECT t.*, d.name as destination_name, d.slug as destination_slug
       FROM tour_packages t
       LEFT JOIN destinations d ON d.id = t.destination_id
       WHERE t.slug = ? AND t.is_active = 1`
    )
    .get(slug) as any;

  if (!row) {
    return c.json({ error: "Tour package not found." }, 404);
  }

  const relatedRows = db
    .query(
      `SELECT t.*, d.name as destination_name, d.slug as destination_slug
       FROM tour_packages t
       LEFT JOIN destinations d ON d.id = t.destination_id
       WHERE t.is_active = 1 AND t.id != ? AND t.region = ?
       ORDER BY t.is_featured DESC, t.id ASC
       LIMIT 3`
    )
    .all(row.id, row.region) as any[];

  return c.json({
    tour: mapTour(row, true),
    related: relatedRows.map((r) => mapTour(r, false)),
  });
});

// ---------- Downloadable PDF Itinerary ----------
app.get("/api/tours/:slug/pdf", async (c) => {
  const slug = c.req.param("slug");
  const row = db
    .query(
      `SELECT t.*, d.name as destination_name, d.slug as destination_slug
       FROM tour_packages t
       LEFT JOIN destinations d ON d.id = t.destination_id
       WHERE t.slug = ? AND t.is_active = 1`
    )
    .get(slug) as any;

  if (!row) {
    return c.json({ error: "Tour package not found." }, 404);
  }

  const tour = mapTour(row, true);
  const settings = getSettingsMap();
  const pdfBytes = await generateTourPdf(tour, settings);
  const filename = `Come-On-Holidays-${slug}-Itinerary.pdf`;

  return new Response(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
});

// ---------- Downloadable Budget Plan PDF ----------
app.post("/api/budget-plan/pdf", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON payload." }, 400);
  }
  const parsed = budgetPdfSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid budget plan details." }, 400);
  }
  const { currency, ...input } = parsed.data;
  const estimate = calculateBudgetEstimate(input);
  const settings = getSettingsMap();
  const pdfBytes = await generateBudgetPdf(input, estimate, currency, settings);
  const safeSlug = slugify(input.destination) || "holiday";
  return new Response(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Come-On-Holidays-${safeSlug}-Budget-Plan.pdf"`,
      "Cache-Control": "no-store",
    },
  });
});

// ---------- Public Reviews & Gallery ----------
app.get("/api/reviews", (c) => {
  const featured = c.req.query("featured");
  let sql = "SELECT * FROM reviews WHERE 1=1";
  if (featured === "1" || featured === "true") {
    sql += " AND is_featured = 1";
  }
  sql += " ORDER BY id ASC";
  const rows = db.query(sql).all() as any[];
  return c.json(
    rows.map((r) => ({
      ...r,
      is_verified: Boolean(r.is_verified),
      is_featured: Boolean(r.is_featured),
    }))
  );
});

app.get("/api/gallery", (c) => {
  const category = c.req.query("category");
  let sql = "SELECT * FROM gallery WHERE 1=1";
  const params: any[] = [];
  if (category && category !== "all") {
    sql += " AND category = ?";
    params.push(category);
  }
  sql += " ORDER BY sort_order ASC, id DESC";
  return c.json(db.query(sql).all(...params));
});

// ---------- Public Enquiry Submission ----------
app.post("/api/enquiries", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON payload." }, 400);
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        error: parsed.error.issues[0]?.message || "Please check your form details.",
        issues: parsed.error.issues,
      },
      400
    );
  }

  const data = parsed.data;
  if (data.tour_id !== null) {
    const exists = db.query("SELECT id FROM tour_packages WHERE id = ?").get(data.tour_id);
    if (!exists) data.tour_id = null;
  }

  const res = db
    .query(
      `INSERT INTO enquiries (
        full_name, phone, email, destination, tour_id,
        departure_city, travel_date, travellers, travel_type,
        budget_preference, requirements, source, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`
    )
    .run(
      data.full_name,
      data.phone,
      data.email || "",
      data.destination,
      data.tour_id,
      data.departure_city,
      data.travel_date,
      data.travellers,
      data.travel_type,
      data.budget_preference,
      data.requirements,
      data.source
    );

  const created = db
    .query("SELECT * FROM enquiries WHERE id = ?")
    .get(Number(res.lastInsertRowid)) as any;

  const emailStatus = await sendEnquiryNotification(created);

  return c.json(
    {
      ok: true,
      id: created.id,
      message: "Thank you! Your holiday enquiry has been received. Our Latur travel specialists will contact you shortly.",
      emailNotification: emailStatus,
    },
    201
  );
});

// ---------- Admin Auth ----------
app.post("/api/auth/login", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON payload." }, 400);
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid credentials." }, 400);
  }

  const user = db
    .query("SELECT * FROM users WHERE email = ?")
    .get(parsed.data.email) as any;

  if (!user) {
    return c.json({ error: "Invalid email or password." }, 401);
  }

  const valid = await Bun.password.verify(parsed.data.password, user.password_hash);
  if (!valid) {
    return c.json({ error: "Invalid email or password." }, 401);
  }

  const { token } = createSession(user.id);
  setSessionCookie(c, token);

  return c.json({
    ok: true,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

app.post("/api/auth/logout", (c) => {
  clearSession(c);
  return c.json({ ok: true });
});

app.get("/api/auth/me", (c) => {
  const user = getAuthUser(c);
  if (!user) return c.json({ authenticated: false, user: null }, 200);
  return c.json({ authenticated: true, user });
});

// ---------- Protected Admin APIs ----------
const admin = new Hono();
admin.use("*", requireAdmin);

admin.get("/stats", (c) => {
  const totalEnquiries = (db.query("SELECT COUNT(*) as c FROM enquiries").get() as any).c;
  const newEnquiries = (db.query("SELECT COUNT(*) as c FROM enquiries WHERE status = 'new'").get() as any).c;
  const activePackages = (db.query("SELECT COUNT(*) as c FROM tour_packages WHERE is_active = 1").get() as any).c;
  const totalDestinations = (db.query("SELECT COUNT(*) as c FROM destinations").get() as any).c;
  const totalReviews = (db.query("SELECT COUNT(*) as c FROM reviews").get() as any).c;
  const totalGallery = (db.query("SELECT COUNT(*) as c FROM gallery").get() as any).c;

  const statusRows = db
    .query("SELECT status, COUNT(*) as count FROM enquiries GROUP BY status")
    .all() as { status: string; count: number }[];
  const enquiriesByStatus: Record<string, number> = {
    new: 0,
    contacted: 0,
    quoted: 0,
    confirmed: 0,
    closed: 0,
  };
  for (const row of statusRows) {
    enquiriesByStatus[row.status] = row.count;
  }

  const recentEnquiries = db
    .query(
      `SELECT e.*, t.title as tour_title
       FROM enquiries e
       LEFT JOIN tour_packages t ON t.id = e.tour_id
       ORDER BY e.created_at DESC
       LIMIT 6`
    )
    .all();

  return c.json({
    totalEnquiries,
    newEnquiries,
    activePackages,
    totalDestinations,
    totalReviews,
    totalGallery,
    recentEnquiries,
    enquiriesByStatus,
    cloudinaryConfigured: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
    ),
    emailConfigured: Boolean(process.env.RESEND_API_KEY && process.env.NOTIFICATION_EMAIL),
  });
});

// Admin Enquiries
admin.get("/enquiries", (c) => {
  const status = c.req.query("status");
  let sql = `
    SELECT e.*, t.title as tour_title
    FROM enquiries e
    LEFT JOIN tour_packages t ON t.id = e.tour_id
    WHERE 1=1
  `;
  const params: any[] = [];
  if (status && status !== "all") {
    sql += " AND e.status = ?";
    params.push(status);
  }
  sql += " ORDER BY e.created_at DESC";
  return c.json(db.query(sql).all(...params));
});

admin.patch("/enquiries/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const body = await c.req.json();
  const parsed = enquiryStatusSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid status update." }, 400);
  }
  const existing = db.query("SELECT id FROM enquiries WHERE id = ?").get(id);
  if (!existing) return c.json({ error: "Enquiry not found." }, 404);

  if (parsed.data.admin_notes !== undefined) {
    db.query("UPDATE enquiries SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?").run(
      parsed.data.status,
      parsed.data.admin_notes,
      id
    );
  } else {
    db.query("UPDATE enquiries SET status = ?, updated_at = datetime('now') WHERE id = ?").run(
      parsed.data.status,
      id
    );
  }

  return c.json(db.query("SELECT * FROM enquiries WHERE id = ?").get(id));
});

admin.delete("/enquiries/:id", (c) => {
  const id = Number(c.req.param("id"));
  db.query("DELETE FROM enquiries WHERE id = ?").run(id);
  return c.json({ ok: true });
});

// Admin Destinations
admin.get("/destinations", (c) => {
  const rows = db
    .query(
      `SELECT d.*,
        (SELECT COUNT(*) FROM tour_packages t WHERE t.destination_id = d.id AND t.is_active = 1) as tour_count
       FROM destinations d
       ORDER BY d.sort_order ASC, d.name ASC`
    )
    .all() as any[];
  return c.json(rows.map(mapDestination));
});

admin.post("/destinations", async (c) => {
  const body = await c.req.json();
  if (body && typeof body.name === "string" && !body.slug) {
    body.slug = slugify(body.name);
  }
  const parsed = destinationSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid destination data." }, 400);
  }
  const d = parsed.data;
  try {
    const res = db
      .query(
        `INSERT INTO destinations (
          name, slug, region, country, tagline, description, overview_extended,
          image_url, best_time, ideal_duration, highlights_json, featured, is_published, sort_order,
          seo_title, seo_description, attractions_json, gallery_json, hotels_json,
          season_info_json, travel_info_json, faqs_json, related_slugs_json, map_coords_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        d.name,
        d.slug,
        d.region,
        d.country,
        d.tagline,
        d.description,
        d.overview_extended,
        d.image_url,
        d.best_time,
        d.ideal_duration,
        JSON.stringify(d.highlights),
        d.featured ? 1 : 0,
        d.is_published ? 1 : 0,
        d.sort_order,
        d.seo_title,
        d.seo_description,
        JSON.stringify(d.attractions),
        JSON.stringify(d.gallery),
        JSON.stringify(d.hotels),
        JSON.stringify(d.season_info),
        JSON.stringify(d.travel_info),
        JSON.stringify(d.faqs),
        JSON.stringify(d.related_slugs),
        JSON.stringify(d.map_coords || [])
      );
    const created = db.query("SELECT * FROM destinations WHERE id = ?").get(Number(res.lastInsertRowid));
    return c.json(mapDestination(created), 201);
  } catch (err: any) {
    if (String(err.message).includes("UNIQUE")) {
      return c.json({ error: "A destination with that slug already exists." }, 409);
    }
    return c.json({ error: "Failed to create destination." }, 500);
  }
});

admin.put("/destinations/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const body = await c.req.json();
  const parsed = destinationSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid destination data." }, 400);
  }
  const d = parsed.data;
  try {
    db.query(
      `UPDATE destinations SET
        name = ?, slug = ?, region = ?, country = ?, tagline = ?, description = ?, overview_extended = ?,
        image_url = ?, best_time = ?, ideal_duration = ?, highlights_json = ?,
        featured = ?, is_published = ?, sort_order = ?,
        seo_title = ?, seo_description = ?, attractions_json = ?, gallery_json = ?,
        hotels_json = ?, season_info_json = ?, travel_info_json = ?, faqs_json = ?,
        related_slugs_json = ?, map_coords_json = ?
       WHERE id = ?`
    ).run(
      d.name,
      d.slug,
      d.region,
      d.country,
      d.tagline,
      d.description,
      d.overview_extended,
      d.image_url,
      d.best_time,
      d.ideal_duration,
      JSON.stringify(d.highlights),
      d.featured ? 1 : 0,
      d.is_published ? 1 : 0,
      d.sort_order,
      d.seo_title,
      d.seo_description,
      JSON.stringify(d.attractions),
      JSON.stringify(d.gallery),
      JSON.stringify(d.hotels),
      JSON.stringify(d.season_info),
      JSON.stringify(d.travel_info),
      JSON.stringify(d.faqs),
      JSON.stringify(d.related_slugs),
      JSON.stringify(d.map_coords || []),
      id
    );
    const updated = db.query("SELECT * FROM destinations WHERE id = ?").get(id);
    if (!updated) return c.json({ error: "Destination not found." }, 404);
    return c.json(mapDestination(updated));
  } catch (err: any) {
    if (String(err.message).includes("UNIQUE")) {
      return c.json({ error: "Slug already in use by another destination." }, 409);
    }
    return c.json({ error: "Failed to update destination." }, 500);
  }
});

admin.delete("/destinations/:id", (c) => {
  const id = Number(c.req.param("id"));
  db.query("DELETE FROM destinations WHERE id = ?").run(id);
  return c.json({ ok: true });
});

// Admin Tours
admin.get("/tours", (c) => {
  const rows = db
    .query(
      `SELECT t.*, d.name as destination_name, d.slug as destination_slug
       FROM tour_packages t
       LEFT JOIN destinations d ON d.id = t.destination_id
       ORDER BY t.is_featured DESC, t.updated_at DESC`
    )
    .all() as any[];
  return c.json(rows.map((r) => mapTour(r, true)));
});

admin.post("/tours", async (c) => {
  const body = await c.req.json();
  if (body && typeof body.title === "string" && !body.slug) {
    body.slug = slugify(body.title);
  }
  const parsed = tourSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid tour package data.", issues: parsed.error.issues }, 400);
  }
  const t = parsed.data;
  try {
    const res = db
      .query(
        `INSERT INTO tour_packages (
          title, slug, destination_id, region, categories_json,
          duration_days, duration_nights, duration_label, starting_price, currency,
          departure_city, departure_info, short_description, overview,
          hero_image, gallery_images_json, highlights_json,
          accommodation_info, meals_info, inclusions_json, exclusions_json,
          important_info_json, payment_policy, cancellation_policy, faqs_json,
          is_featured, is_trending, is_active, itinerary_pdf_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        t.title,
        t.slug,
        t.destination_id,
        t.region,
        JSON.stringify(t.categories),
        t.duration_days,
        t.duration_nights,
        t.duration_label,
        t.starting_price,
        t.currency,
        t.departure_city,
        t.departure_info,
        t.short_description,
        t.overview,
        t.hero_image,
        JSON.stringify(t.gallery_images),
        JSON.stringify(t.highlights),
        t.accommodation_info,
        t.meals_info,
        JSON.stringify(t.inclusions),
        JSON.stringify(t.exclusions),
        JSON.stringify(t.important_info),
        t.payment_policy,
        t.cancellation_policy,
        JSON.stringify(t.faqs),
        t.is_featured ? 1 : 0,
        t.is_trending ? 1 : 0,
        t.is_active ? 1 : 0,
        t.itinerary_pdf_url ?? null
      );

    const tourId = Number(res.lastInsertRowid);
    if (t.itinerary?.length) {
      const insertDay = db.query(
        `INSERT INTO itineraries (tour_id, day_number, title, description, overnight_city, meals_json, highlights_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      );
      for (const day of t.itinerary) {
        insertDay.run(
          tourId,
          day.day_number,
          day.title,
          day.description,
          day.overnight_city,
          JSON.stringify(day.meals),
          JSON.stringify(day.highlights)
        );
      }
    }

    if (t.departures?.length) {
      const insertDep = db.query(
        `INSERT INTO departures (tour_id, departure_date, departure_city, status, price_override, notes)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      for (const dep of t.departures) {
        insertDep.run(tourId, dep.departure_date, dep.departure_city, dep.status, dep.price_override, dep.notes);
      }
    }

    const created = db.query("SELECT * FROM tour_packages WHERE id = ?").get(tourId);
    return c.json(mapTour(created, true), 201);
  } catch (err: any) {
    if (String(err.message).includes("UNIQUE")) {
      return c.json({ error: "A tour package with that slug already exists." }, 409);
    }
    return c.json({ error: "Failed to create tour package." }, 500);
  }
});

admin.put("/tours/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const body = await c.req.json();
  const parsed = tourSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || "Invalid tour package data.", issues: parsed.error.issues }, 400);
  }
  const existing = db.query("SELECT id FROM tour_packages WHERE id = ?").get(id);
  if (!existing) return c.json({ error: "Tour package not found." }, 404);

  const t = parsed.data;
  try {
    db.query(
      `UPDATE tour_packages SET
        title = ?, slug = ?, destination_id = ?, region = ?, categories_json = ?,
        duration_days = ?, duration_nights = ?, duration_label = ?, starting_price = ?, currency = ?,
        departure_city = ?, departure_info = ?, short_description = ?, overview = ?,
        hero_image = ?, gallery_images_json = ?, highlights_json = ?,
        accommodation_info = ?, meals_info = ?, inclusions_json = ?, exclusions_json = ?,
        important_info_json = ?, payment_policy = ?, cancellation_policy = ?, faqs_json = ?,
        is_featured = ?, is_trending = ?, is_active = ?, itinerary_pdf_url = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      t.title,
      t.slug,
      t.destination_id,
      t.region,
      JSON.stringify(t.categories),
      t.duration_days,
      t.duration_nights,
      t.duration_label,
      t.starting_price,
      t.currency,
      t.departure_city,
      t.departure_info,
      t.short_description,
      t.overview,
      t.hero_image,
      JSON.stringify(t.gallery_images),
      JSON.stringify(t.highlights),
      t.accommodation_info,
      t.meals_info,
      JSON.stringify(t.inclusions),
      JSON.stringify(t.exclusions),
      JSON.stringify(t.important_info),
      t.payment_policy,
      t.cancellation_policy,
      JSON.stringify(t.faqs),
      t.is_featured ? 1 : 0,
      t.is_trending ? 1 : 0,
      t.is_active ? 1 : 0,
      t.itinerary_pdf_url ?? null,
      id
    );

    if (t.itinerary !== undefined) {
      db.query("DELETE FROM itineraries WHERE tour_id = ?").run(id);
      const insertDay = db.query(
        `INSERT INTO itineraries (tour_id, day_number, title, description, overnight_city, meals_json, highlights_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      );
      for (const day of t.itinerary) {
        insertDay.run(
          id,
          day.day_number,
          day.title,
          day.description,
          day.overnight_city,
          JSON.stringify(day.meals),
          JSON.stringify(day.highlights)
        );
      }
    }

    if (t.departures !== undefined) {
      db.query("DELETE FROM departures WHERE tour_id = ?").run(id);
      const insertDep = db.query(
        `INSERT INTO departures (tour_id, departure_date, departure_city, status, price_override, notes)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      for (const dep of t.departures) {
        insertDep.run(id, dep.departure_date, dep.departure_city, dep.status, dep.price_override, dep.notes);
      }
    }

    const updated = db.query("SELECT * FROM tour_packages WHERE id = ?").get(id);
    return c.json(mapTour(updated, true));
  } catch (err: any) {
    if (String(err.message).includes("UNIQUE")) {
      return c.json({ error: "Slug already used by another tour package." }, 409);
    }
    return c.json({ error: "Failed to update tour package." }, 500);
  }
});

admin.delete("/tours/:id", (c) => {
  const id = Number(c.req.param("id"));
  db.query("DELETE FROM tour_packages WHERE id = ?").run(id);
  return c.json({ ok: true });
});

// Admin Reviews
admin.post("/reviews", async (c) => {
  const body = await c.req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || "Invalid review." }, 400);
  const r = parsed.data;
  const res = db
    .query(
      `INSERT INTO reviews (customer_name, rating, comment, trip_label, review_date, source, is_verified, is_featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(r.customer_name, r.rating, r.comment, r.trip_label, r.review_date, r.source, r.is_verified ? 1 : 0, r.is_featured ? 1 : 0);
  const row = db.query("SELECT * FROM reviews WHERE id = ?").get(Number(res.lastInsertRowid)) as any;
  return c.json({ ...row, is_verified: Boolean(row.is_verified), is_featured: Boolean(row.is_featured) }, 201);
});

admin.put("/reviews/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const body = await c.req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || "Invalid review." }, 400);
  const r = parsed.data;
  db.query(
    `UPDATE reviews SET customer_name = ?, rating = ?, comment = ?, trip_label = ?, review_date = ?, source = ?, is_verified = ?, is_featured = ? WHERE id = ?`
  ).run(r.customer_name, r.rating, r.comment, r.trip_label, r.review_date, r.source, r.is_verified ? 1 : 0, r.is_featured ? 1 : 0, id);
  const row = db.query("SELECT * FROM reviews WHERE id = ?").get(id) as any;
  if (!row) return c.json({ error: "Review not found." }, 404);
  return c.json({ ...row, is_verified: Boolean(row.is_verified), is_featured: Boolean(row.is_featured) });
});

admin.delete("/reviews/:id", (c) => {
  db.query("DELETE FROM reviews WHERE id = ?").run(Number(c.req.param("id")));
  return c.json({ ok: true });
});

// Admin Gallery
admin.post("/gallery", async (c) => {
  const body = await c.req.json();
  const parsed = gallerySchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message || "Invalid gallery item." }, 400);
  const g = parsed.data;
  const res = db
    .query(
      `INSERT INTO gallery (title, category, location, image_url, alt_text, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(g.title, g.category, g.location, g.image_url, g.alt_text || g.title, g.sort_order);
  return c.json(db.query("SELECT * FROM gallery WHERE id = ?").get(Number(res.lastInsertRowid)), 201);
});

admin.delete("/gallery/:id", (c) => {
  db.query("DELETE FROM gallery WHERE id = ?").run(Number(c.req.param("id")));
  return c.json({ ok: true });
});

// Admin Site Settings
admin.put("/settings", async (c) => {
  const body = await c.req.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "Invalid settings payload." }, 400);
  const upsert = db.query(
    `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
  );
  for (const [k, v] of Object.entries(parsed.data)) {
    upsert.run(k, v);
  }
  return c.json(getSettingsMap());
});

// Admin Image Upload (Cloudinary when configured, otherwise safe local ./uploads/)
admin.post("/upload", async (c) => {
  const form = await c.req.parseBody();
  const file = form["file"];
  if (!(file instanceof File)) {
    return c.json({ error: "Please attach an image file." }, 400);
  }

  const allowedTypes = new Map([
    ["image/jpeg", ".jpg"],
    ["image/png", ".png"],
    ["image/webp", ".webp"],
    ["image/gif", ".gif"],
  ]);
  const ext = allowedTypes.get(file.type);
  if (!ext) {
    return c.json({ error: "Only JPG, PNG, WebP, or GIF images are allowed." }, 400);
  }
  if (file.size > 6 * 1024 * 1024) {
    return c.json({ error: "Image must be 6 MB or smaller." }, 400);
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "come-on-holidays";
    const sigBase = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash("sha1").update(sigBase).digest("hex");
    const uploadData = new FormData();
    uploadData.append("file", file);
    uploadData.append("api_key", apiKey);
    uploadData.append("timestamp", String(timestamp));
    uploadData.append("folder", folder);
    uploadData.append("signature", signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: uploadData,
    });
    if (!res.ok) {
      return c.json({ error: "Cloudinary upload failed. Check credentials." }, 502);
    }
    const json = (await res.json()) as any;
    return c.json({ url: json.secure_url, provider: "cloudinary" });
  }

  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const outPath = path.join(UPLOADS_DIR, filename);
  await Bun.write(outPath, await file.arrayBuffer());
  return c.json({ url: `/uploads/${filename}`, provider: "local" });
});

app.route("/api/admin", admin);

// ---------- Uploaded Media Serving ----------
app.get("/uploads/:filename", (c) => {
  const filename = path.basename(c.req.param("filename"));
  const filePath = path.join(UPLOADS_DIR, filename);
  if (!existsSync(filePath)) return c.text("Not found", 404);
  const f = Bun.file(filePath);
  return new Response(f, { headers: { "Content-Type": f.type || "application/octet-stream", "Cache-Control": "public, max-age=31536000, immutable" } });
});

// ---------- Dynamic SEO: sitemap.xml & robots.txt ----------
app.get("/sitemap.xml", (c) => {
  const staticRoutes = ["", "/tours", "/explorer", "/budget-planner", "/about", "/custom-holidays", "/group-tours", "/contact", "/privacy-policy", "/terms"];
  const dests = db.query("SELECT slug FROM destinations").all() as { slug: string }[];
  const tours = db.query("SELECT slug, updated_at FROM tour_packages WHERE is_active = 1").all() as { slug: string; updated_at: string }[];

  const urls = [
    ...staticRoutes.map((p) => `<url><loc>${SITE_URL}${p}</loc><changefreq>weekly</changefreq><priority>${p === "" ? "1.0" : "0.8"}</priority></url>`),
    ...dests.map((d) => `<url><loc>${SITE_URL}/destinations/${d.slug}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`),
    ...tours.map((t) => `<url><loc>${SITE_URL}/tours/${t.slug}</loc><lastmod>${(t.updated_at || "").slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>`),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;
  return c.text(xml, 200, { "Content-Type": "application/xml" });
});

app.get("/robots.txt", (c) => {
  return c.text(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nSitemap: ${SITE_URL}/sitemap.xml\n`);
});

// ---------- Static SPA Serving + Dynamic Head SEO Injection ----------
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".ico": "image/x-icon",
};

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch] || ch));
}

function injectSeoMeta(template: string, pathname: string): string {
  const settings = getSettingsMap();
  let title = `${settings.brand_name || "COME ON HOLIDAYS"} | Best Travel Agency in Latur — India & International Tours`;
  let description =
    "COME ON HOLIDAYS is a trusted travel agency in Signal, Latur with 13+ years of experience and a 4.7/5 Google rating. Explore domestic and international tour packages.";
  let ogImage = settings.hero_image_url || "";
  let jsonLd: any = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: settings.brand_name || "COME ON HOLIDAYS",
    telephone: settings.phone || "+91 9970349995",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Municipal Complex, Shop No. 7, Mini Market Road, Behind Tata Gold Showroom, Signal",
      addressLocality: "Latur",
      addressRegion: "Maharashtra",
      postalCode: "413512",
      addressCountry: "IN",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: settings.google_rating || "4.7",
      reviewCount: settings.google_review_count || "158",
    },
  };

  if (pathname.startsWith("/tours/") && pathname.length > 7) {
    const slug = pathname.replace("/tours/", "").split("/")[0];
    const row = db.query("SELECT * FROM tour_packages WHERE slug = ? AND is_active = 1").get(slug) as any;
    if (row) {
      title = `${row.title} (${row.duration_label}) | COME ON HOLIDAYS`;
      description = row.short_description;
      ogImage = row.hero_image;
      jsonLd = {
        "@context": "https://schema.org",
        "@type": "TouristTrip",
        name: row.title,
        description: row.short_description,
        image: row.hero_image,
        provider: { "@type": "TravelAgency", name: "COME ON HOLIDAYS", telephone: settings.phone || "+91 9970349995" },
      };
    }
  } else if (pathname.startsWith("/destinations/") && pathname.length > 14) {
    const slug = pathname.replace("/destinations/", "").split("/")[0];
    const row = db.query("SELECT * FROM destinations WHERE slug = ?").get(slug) as any;
    if (row) {
      const d = mapDestination(row);
      title = d.seo_title || `${d.name} Tour Packages from Latur & India | COME ON HOLIDAYS`;
      description = d.seo_description || d.tagline || d.description.slice(0, 155);
      ogImage = d.image_url;
      jsonLd = {
        "@context": "https://schema.org",
        "@type": "TouristDestination",
        name: d.name,
        description: description,
        image: d.image_url,
        touristType: ["Families", "Couples", "Group Travellers"],
        includesAttraction: (d.attractions || []).map((a: any) => ({
          "@type": "TouristAttraction",
          name: a.name,
          description: a.description,
        })),
      };
    }
  } else if (pathname === "/tours") {
    title = "India & International Tour Packages | COME ON HOLIDAYS Latur";
    description = "Browse curated domestic and international tour packages from Latur, Pune, Mumbai, and Hyderabad. Filter by destination, travel style, or duration.";
  } else if (pathname === "/explorer") {
    title = "Interactive World Map & Destination Explorer | COME ON HOLIDAYS Latur";
    description = "Click countries on our interactive world map to discover popular attractions, live domestic & international tour packages, best seasons, and budget estimates.";
  } else if (pathname === "/budget-planner") {
    title = "Smart Holiday Budget Planner & Cost Estimator | COME ON HOLIDAYS Latur";
    description = "Estimate your domestic or international holiday budget with room, flight, meal, season, visa, savings timeline, tier comparison, and downloadable PDF report.";
  } else if (pathname === "/about") {
    title = "About Us | COME ON HOLIDAYS Latur — 13+ Years of Travel Expertise";
  } else if (pathname === "/contact") {
    title = "Contact Us | COME ON HOLIDAYS — Signal, Latur (+91 9970349995)";
  } else if (pathname === "/custom-holidays") {
    title = "Plan a Custom Holiday | COME ON HOLIDAYS Latur";
  } else if (pathname === "/group-tours") {
    title = "Group Tours from Latur | Domestic & International — COME ON HOLIDAYS";
  } else if (pathname === "/privacy-policy") {
    title = "Privacy Policy | COME ON HOLIDAYS Latur";
  } else if (pathname === "/terms") {
    title = "Terms & Conditions | COME ON HOLIDAYS Latur";
  } else if (pathname.startsWith("/admin")) {
    title = "Admin Portal | COME ON HOLIDAYS";
  }

  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${escapeHtml(description)}" />`);
  html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${escapeHtml(title)}" />`);
  html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${escapeHtml(description)}" />`);
  const robotsTag = pathname.startsWith("/admin") ? `<meta name="robots" content="noindex, nofollow" />` : "";
  const extraHead = `
    ${robotsTag}
    <link rel="canonical" href="${escapeHtml(SITE_URL + pathname)}" />
    ${ogImage ? `<meta property="og:image" content="${escapeHtml(ogImage)}" />` : ""}
    <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>
  `;
  return html.replace("</head>", `${extraHead}\n</head>`);
}

app.get("*", (c) => {
  const reqPath = c.req.path;
  if (reqPath.startsWith("/api/")) {
    return c.json({ error: "API route not found." }, 404);
  }
  const safePath = path.normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, "");
  const assetPath = path.join(DIST_DIR, safePath);
  if (safePath !== "/" && existsSync(assetPath) && path.extname(assetPath)) {
    const ext = path.extname(assetPath).toLowerCase();
    return new Response(Bun.file(assetPath), {
      headers: {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=31536000, immutable",
      },
    });
  }

  const indexPath = path.join(DIST_DIR, "index.html");
  if (existsSync(indexPath)) {
    const template = readFileSync(indexPath, "utf-8");
    return c.html(injectSeoMeta(template, reqPath));
  }

  return c.text("Frontend build not found. Run `bun run build` first, or use `bun run dev` for development.", 200);
});

// Prevent unused import lint warnings
void safeJsonParse;

console.log(`[server] COME ON HOLIDAYS API running on http://localhost:${PORT}`);

export default {
  hostname: "0.0.0.0",
  port: PORT,
  fetch: app.fetch,
};
