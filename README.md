# COME ON HOLIDAYS — Premium Travel Agency Platform

Full-stack travel agency web application built for **COME ON HOLIDAYS** (Municipal Complex, Shop No. 7, Mini Market Road, Behind Tata Gold Showroom, Signal, Latur, Maharashtra 413512 · +91 9970349995).

## Stack

- **Runtime & Server:** Bun + Hono (native TypeScript execution, built-in `bun:sqlite`, Argon2id password hashing)
- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, Lucide Icons, React Router v7
- **Database:** SQLite (`bun:sqlite` with WAL mode & foreign keys) at `./data/comeonholidays.sqlite`
- **PDF Itineraries:** `pdf-lib` generating styled A4 downloadable PDF itineraries directly from live DB data (`/api/tours/:slug/pdf`)
- **Validation:** `zod` on all public enquiry and admin CRUD endpoints
- **SEO:** Server-side `<head>` meta & JSON-LD injection (`TravelAgency` / `TouristTrip`), dynamic `/sitemap.xml`, and `/robots.txt`

## Getting Started

```bash
# 1. Install dependencies
bun install

# 2. (Optional) Copy environment config and customize credentials/integrations
cp .env.example .env

# 3. Development (runs API on :3001 + Vite HMR on :5173)
bun run dev

# 4. Production build & run (single server on :3001 serving API + SPA + SEO)
bun run build
bun run start
```

## Admin Dashboard

Access the protected Admin Portal at **`/admin`**.

On first run, an initial admin account is automatically seeded using environment variables:

- `ADMIN_EMAIL` (default if unset: `admin@comeonholidays.local`)
- `ADMIN_PASSWORD` (default if unset: `ChangeMe@2026!`)

> **Important:** Change `ADMIN_PASSWORD` and `SESSION_SECRET` inside `.env` before deploying to production.

Admin capabilities:
- Overview stats (Total Enquiries, New Enquiries, Active Packages, Total Destinations)
- Customer Enquiries management (status workflow, internal notes, direct WhatsApp reply, delete)
- Tour Packages CRUD (day-wise itinerary builder, optional departures, nullable price for "Request a Quote", image upload)
- Destinations CRUD (India & International)
- Verified Reviews & Travel Gallery management
- Homepage Banners & Site Settings (hero copy/image, phone, WhatsApp, email, address, Google Maps, rating/review count)

## Optional Third-Party Integrations

1. **AI Travel Assistant (`GEMINI_API_KEY` or `OPENAI_API_KEY`):** Add either `GEMINI_API_KEY` (default model `gemini-2.5-flash`) or `OPENAI_API_KEY` (default model `gpt-4o-mini`) to `.env` to enable live conversational AI replies grounded strictly in the SQLite destinations & packages catalog (`POST /api/assistant/chat`). Keys are kept strictly server-side. Without a key, the widget transparently reports configuration status while live DB quick actions, the Smart Budget Planner, World Map Explorer, booking enquiry form (`source: "ai_chatbot"`), and WhatsApp Travel Expert handoff continue to work immediately.
2. **Cloudinary Image Hosting:** Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `.env`. Without them, image uploads gracefully store files locally inside `./uploads/` and serve them at `/uploads/:filename`.
3. **Email Notifications (Resend):** Set `RESEND_API_KEY` and `NOTIFICATION_EMAIL` in `.env` to send email alerts whenever a customer submits a new enquiry. Without them, enquiries are still safely persisted in SQLite and viewable in `/admin`.

## Honesty & Data Integrity

- No package prices, departure dates, or seat availabilities are fabricated. Seeded packages display **"Request a Quote"** until real rates are entered in `/admin`.
- All customer reviews displayed by default are real published Google reviews from Come On Holidays Latur (`come-on-holidays.grexa.site`).
- Verified business figures: **13+ years experience**, **4.7/5 Google rating**, **158+ reviews**, **+91 9970349995**.
