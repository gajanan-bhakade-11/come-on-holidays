import { z } from "zod";
import { db, getSettingsMap, mapDestination, mapTour } from "./db";
import { formatIndianPrice } from "../shared/types";

export const assistantChatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(3000),
      })
    )
    .min(1, "Please enter a message.")
    .max(24),
  currentPath: z.string().max(200).optional().default("/"),
});

export type AIProvider = "gemini" | "openai";

export function getAIStatus(): {
  configured: boolean;
  provider: AIProvider | null;
  model: string | null;
  missingEnv: string[];
} {
  if (process.env.GEMINI_API_KEY?.trim()) {
    return {
      configured: true,
      provider: "gemini",
      model: process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash",
      missingEnv: [],
    };
  }
  if (process.env.OPENAI_API_KEY?.trim()) {
    return {
      configured: true,
      provider: "openai",
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      missingEnv: [],
    };
  }
  return {
    configured: false,
    provider: null,
    model: null,
    missingEnv: ["GEMINI_API_KEY", "OPENAI_API_KEY"],
  };
}

function buildLiveCatalogContext(): string {
  const settings = getSettingsMap();
  const destRows = db.query("SELECT * FROM destinations ORDER BY region ASC, sort_order ASC").all() as any[];
  const dests = destRows.map(mapDestination);

  const tourRows = db
    .query(
      `SELECT t.*, d.name as destination_name, d.slug as destination_slug
       FROM tour_packages t
       LEFT JOIN destinations d ON d.id = t.destination_id
       WHERE t.is_active = 1
       ORDER BY t.is_featured DESC, t.id ASC`
    )
    .all() as any[];
  const tours = tourRows.map((r) => mapTour(r, true));

  const indiaList = dests
    .filter((d) => d.region === "india")
    .map((d) => `${d.name} (/destinations/${d.slug}, best: ${d.best_time}, ideal: ${d.ideal_duration})`)
    .join("; ");

  const intlList = dests
    .filter((d) => d.region === "international")
    .map((d) => `${d.name} (/destinations/${d.slug}, best: ${d.best_time}, ideal: ${d.ideal_duration})`)
    .join("; ");

  const packageSummary = tours
    .map((t) => {
      const price = formatIndianPrice(t.starting_price, t.currency);
      const dayList = (t.itinerary || [])
        .map((d: any) => `Day ${d.day_number}: ${d.title}${d.overnight_city ? ` (${d.overnight_city})` : ""}`)
        .join(" | ");
      return [
        `- ${t.title} | URL: /tours/${t.slug} | Region: ${t.region} | Duration: ${t.duration_label} | Tariff: ${price} | Departure: ${t.departure_city}`,
        `  Categories: ${t.categories.join(", ")}`,
        `  Inclusions: ${t.inclusions.slice(0, 5).join("; ")}`,
        `  Exclusions: ${t.exclusions.slice(0, 4).join("; ")}`,
        dayList ? `  Itinerary: ${dayList}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return [
    `BUSINESS: ${settings.brand_name || "COME ON HOLIDAYS"}`,
    `Location: ${settings.address || "Municipal Complex, Shop No. 7, Mini Market Road, Behind Tata Gold Showroom, Signal, Latur, Maharashtra 413512"}`,
    `Phone / WhatsApp: ${settings.phone || "+91 9970349995"}`,
    `Experience: ${settings.years_experience || "13"}+ years | Google Rating: ${settings.google_rating || "4.7"}/5 (${settings.google_review_count || "158"}+ reviews)`,
    `Hours: ${settings.business_hours || "Monday – Sunday: Open 24 hours"}`,
    `WEBSITE TOOLS: Interactive World Map (/explorer), Smart Budget Planner (/budget-planner), Custom Holidays (/custom-holidays), Group Tours (/group-tours), All Tours (/tours).`,
    `\nDESTINATIONS — INDIA: ${indiaList}`,
    `\nDESTINATIONS — INTERNATIONAL: ${intlList}`,
    `\nACTIVE TOUR PACKAGES:\n${packageSummary}`,
  ].join("\n");
}

function buildSystemPrompt(currentPath: string): string {
  const catalog = buildLiveCatalogContext();
  let activeDestNote = "";
  if (currentPath.startsWith("/destinations/") && currentPath.length > 14) {
    const slug = currentPath.replace("/destinations/", "").split("/")[0];
    const dRow = db.query("SELECT * FROM destinations WHERE slug = ?").get(slug) as any;
    if (dRow) {
      const d = mapDestination(dRow);
      activeDestNote = `\nACTIVE DESTINATION PAGE FOCUS: The visitor is currently viewing **${d.name}** (${d.country}).\n- Best Time: ${d.best_time}\n- Ideal Duration: ${d.ideal_duration}\n- Attractions: ${(d.attractions || []).map((a: any) => `${a.name} (${a.location})`).join(", ")}\n- Visa Info: ${d.travel_info?.visa || "Confirm with consultant"}\n- Currency: ${d.travel_info?.currency || ""}\nPrioritize answering specifically about ${d.name} and its available packages!\n`;
    }
  }
  return `You are the premium AI Travel Assistant (concierge) for COME ON HOLIDAYS, a trusted travel agency in Signal, Latur, Maharashtra, India with 13+ years of experience.

TONE & STYLE:
- Warm, refined, concise, and helpful — like a knowledgeable personal travel consultant.
- Keep responses focused and easy to scan inside a compact chat window (use short paragraphs and concise bullet points).
- Mention helpful internal website links naturally when relevant (e.g. /tours/europe, /destinations/kashmir, /budget-planner, /explorer).

STRICT ACCURACY & HONESTY RULES (NON-NEGOTIABLE):
- Rely ONLY on the live website catalog below for package names, itineraries, durations, inclusions, exclusions, and pricing.
- NEVER invent package prices, departure dates, seat availability, hotel names, airline fares, discounts, or booking confirmations.
- When a package tariff says "Request a Quote", state clearly that live pricing is customized based on travel dates, departure hub, room type, and group size — and invite the visitor to either open the in-chat Enquiry Form, try the Smart Budget Planner (/budget-planner), or message our team on WhatsApp (+91 9970349995).
- If a visitor asks about a destination or detail not listed below, honestly explain that our travel consultant can arrange a custom quotation.
- Do not fabricate customer reviews or ratings.

CAPABILITIES:
- Recommend Indian & international destinations suited to season, style (family, honeymoon, group, senior, adventure, corporate, student, luxury), and budget preferences.
- Help visitors plan itineraries and ask helpful follow-up questions (starting city, destination, travel dates, number of travellers, approximate budget).
- Explain how to submit a booking enquiry and encourage using the in-chat enquiry form or WhatsApp when they are ready to book.
- Never claim a booking is confirmed or that an enquiry has been saved unless the user actually submits the enquiry form.

Visitor is currently viewing page: ${currentPath}
${activeDestNote}
LIVE COME ON HOLIDAYS CATALOG:
${catalog}`;
}

export async function generateAssistantReply(
  messages: { role: "user" | "assistant"; content: string }[],
  currentPath: string
): Promise<{ reply: string; provider: AIProvider; model: string }> {
  const status = getAIStatus();
  if (!status.configured || !status.provider || !status.model) {
    const err = new Error(
      "AI Travel Assistant credentials are not configured on the server. Add GEMINI_API_KEY or OPENAI_API_KEY to your .env file and restart the server."
    );
    (err as any).code = "AI_NOT_CONFIGURED";
    throw err;
  }

  const systemPrompt = buildSystemPrompt(currentPath);

  if (status.provider === "gemini") {
    const apiKey = process.env.GEMINI_API_KEY!.trim();
    const model = status.model;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.55,
          maxOutputTokens: 700,
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("[ai:gemini] Error", res.status, errBody.slice(0, 400));
      throw new Error(`AI service returned status ${res.status}. Please try again or contact us on WhatsApp.`);
    }

    const json = (await res.json()) as any;
    const reply = json?.candidates?.[0]?.content?.parts
      ?.map((p: any) => p.text || "")
      .join("")
      .trim();

    if (!reply) {
      throw new Error("The AI assistant returned an empty response. Please try rephrasing your question.");
    }
    return { reply, provider: "gemini", model };
  }

  // OpenAI Chat Completions API
  const apiKey = process.env.OPENAI_API_KEY!.trim();
  const model = status.model;
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.55,
      max_tokens: 700,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    console.error("[ai:openai] Error", res.status, errBody.slice(0, 400));
    throw new Error(`AI service returned status ${res.status}. Please try again or contact us on WhatsApp.`);
  }

  const json = (await res.json()) as any;
  const reply = json?.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new Error("The AI assistant returned an empty response. Please try rephrasing your question.");
  }
  return { reply, provider: "openai", model };
}
