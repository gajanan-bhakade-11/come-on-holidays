import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { TourPackage } from "../shared/types";
import { formatIndianPrice } from "../shared/types";
import type { BudgetEstimate, BudgetPlanInput, DisplayCurrency } from "../shared/budget";
import { formatMoney } from "../shared/budget";

function sanitizePdfText(input: string): string {
  // Standard PDF fonts (Helvetica/TimesRoman) use WinAnsi encoding.
  // Replace non-Latin1 punctuation/symbols cleanly so pdf-lib never throws.
  return (input || "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u20B9/g, "Rs. ")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "");
}

function wrapText(text: string, font: any, size: number, maxWidth: number): string[] {
  const clean = sanitizePdfText(text);
  const words = clean.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    const width = font.widthOfTextAtSize(candidate, size);
    if (width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

export async function generateTourPdf(tour: TourPackage, settings: Record<string, string>): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontSerif = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const navy = rgb(11 / 255, 27 / 255, 50 / 255);
  const gold = rgb(200 / 255, 164 / 255, 93 / 255);
  const warmBg = rgb(250 / 255, 248 / 255, 244 / 255);
  const ink = rgb(28 / 255, 36 / 255, 49 / 255);
  const muted = rgb(92 / 255, 103 / 255, 120 / 255);
  const white = rgb(1, 1, 1);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const margin = 46;
  const contentWidth = pageWidth - margin * 2;

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - 40;

  const addFooter = (p: any, pageNum: number) => {
    p.drawLine({
      start: { x: margin, y: 38 },
      end: { x: pageWidth - margin, y: 38 },
      thickness: 0.6,
      color: rgb(0.84, 0.82, 0.78),
    });
    const phone = settings.phone || "+91 9970349995";
    p.drawText(sanitizePdfText(`COME ON HOLIDAYS  |  Signal, Latur, Maharashtra  |  ${phone}`), {
      x: margin,
      y: 24,
      size: 8,
      font: fontRegular,
      color: muted,
    });
    p.drawText(`Page ${pageNum}`, {
      x: pageWidth - margin - 34,
      y: 24,
      size: 8,
      font: fontRegular,
      color: muted,
    });
  };

  const ensureSpace = (needed: number) => {
    if (y - needed < 60) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - 46;
      // Thin gold accent line at top of subsequent pages
      page.drawRectangle({ x: 0, y: pageHeight - 6, width: pageWidth, height: 6, color: navy });
      page.drawRectangle({ x: 0, y: pageHeight - 8, width: pageWidth, height: 2, color: gold });
    }
  };

  // Hero Header Band on Page 1
  page.drawRectangle({ x: 0, y: pageHeight - 148, width: pageWidth, height: 148, color: navy });
  page.drawRectangle({ x: 0, y: pageHeight - 152, width: pageWidth, height: 4, color: gold });

  page.drawText(sanitizePdfText((settings.brand_name || "COME ON HOLIDAYS").toUpperCase()), {
    x: margin,
    y: pageHeight - 44,
    size: 10,
    font: fontBold,
    color: gold,
  });
  page.drawText("CURATED HOLIDAY ITINERARY", {
    x: pageWidth - margin - 148,
    y: pageHeight - 44,
    size: 8.5,
    font: fontBold,
    color: rgb(0.85, 0.88, 0.92),
  });

  const titleLines = wrapText(tour.title, fontSerif, 22, contentWidth).slice(0, 2);
  let titleY = pageHeight - 80;
  for (const line of titleLines) {
    page.drawText(line, { x: margin, y: titleY, size: 22, font: fontSerif, color: white });
    titleY -= 26;
  }

  const priceText = sanitizePdfText(formatIndianPrice(tour.starting_price, tour.currency));
  const metaText = sanitizePdfText(`${tour.duration_label}   |   ${tour.region === "india" ? "Domestic India" : "International"}   |   ${priceText}`);
  page.drawText(metaText, { x: margin, y: pageHeight - 134, size: 10, font: fontRegular, color: gold });

  y = pageHeight - 178;

  // Quick Facts Box
  page.drawRectangle({ x: margin, y: y - 48, width: contentWidth, height: 52, color: warmBg, borderColor: rgb(0.88, 0.84, 0.76), borderWidth: 0.8 });
  page.drawText("DEPARTURE HUB", { x: margin + 14, y: y - 16, size: 7.5, font: fontBold, color: muted });
  page.drawText(sanitizePdfText(tour.departure_city || "Latur / Pune / Mumbai"), { x: margin + 14, y: y - 32, size: 9.5, font: fontBold, color: navy });

  page.drawText("DURATION", { x: margin + 215, y: y - 16, size: 7.5, font: fontBold, color: muted });
  page.drawText(sanitizePdfText(tour.duration_label), { x: margin + 215, y: y - 32, size: 9.5, font: fontBold, color: navy });

  page.drawText("TARIFF STATUS", { x: margin + 365, y: y - 16, size: 7.5, font: fontBold, color: muted });
  page.drawText(priceText, { x: margin + 365, y: y - 32, size: 9.5, font: fontBold, color: navy });

  y -= 72;

  const drawSectionHeading = (label: string) => {
    ensureSpace(38);
    page.drawText(sanitizePdfText(label.toUpperCase()), {
      x: margin,
      y,
      size: 10.5,
      font: fontBold,
      color: navy,
    });
    page.drawLine({
      start: { x: margin, y: y - 6 },
      end: { x: pageWidth - margin, y: y - 6 },
      thickness: 1.2,
      color: gold,
    });
    y -= 22;
  };

  // Overview
  drawSectionHeading("Tour Overview");
  for (const line of wrapText(tour.overview, fontRegular, 9.8, contentWidth)) {
    ensureSpace(16);
    page.drawText(line, { x: margin, y, size: 9.8, font: fontRegular, color: ink });
    y -= 14;
  }
  y -= 10;

  // Highlights
  if (tour.highlights.length > 0) {
    drawSectionHeading("Key Highlights");
    for (const h of tour.highlights) {
      const hLines = wrapText(`•  ${h}`, fontRegular, 9.5, contentWidth - 10);
      for (const hl of hLines) {
        ensureSpace(15);
        page.drawText(hl, { x: margin + 4, y, size: 9.5, font: fontRegular, color: ink });
        y -= 13.5;
      }
    }
    y -= 10;
  }

  // Day-wise Itinerary
  if (tour.itinerary && tour.itinerary.length > 0) {
    drawSectionHeading("Day-by-Day Itinerary");
    for (const day of tour.itinerary) {
      const descLines = wrapText(day.description, fontRegular, 9.2, contentWidth - 18);
      const needed = 34 + descLines.length * 13;
      ensureSpace(Math.min(needed, 160));

      // Day pill
      page.drawRectangle({ x: margin, y: y - 14, width: 52, height: 18, color: navy });
      page.drawText(`DAY ${day.day_number}`, { x: margin + 10, y: y - 9, size: 8, font: fontBold, color: gold });

      const dTitle = wrapText(day.title, fontBold, 10.5, contentWidth - 64)[0] || "";
      page.drawText(dTitle, { x: margin + 62, y: y - 9, size: 10.5, font: fontBold, color: navy });
      y -= 24;

      const metaParts: string[] = [];
      if (day.overnight_city) metaParts.push(`Overnight: ${day.overnight_city}`);
      if (day.meals?.length) metaParts.push(`Meals: ${day.meals.join(", ")}`);
      if (metaParts.length) {
        page.drawText(sanitizePdfText(metaParts.join("  |  ")), {
          x: margin + 10,
          y,
          size: 8.5,
          font: fontBold,
          color: gold,
        });
        y -= 13;
      }

      for (const dl of descLines) {
        ensureSpace(14);
        page.drawText(dl, { x: margin + 10, y, size: 9.2, font: fontRegular, color: ink });
        y -= 13;
      }
      y -= 10;
    }
  }

  // Inclusions / Exclusions
  if (tour.inclusions.length > 0) {
    drawSectionHeading("Inclusions");
    for (const item of tour.inclusions) {
      for (const l of wrapText(`+  ${item}`, fontRegular, 9.2, contentWidth - 10)) {
        ensureSpace(14);
        page.drawText(l, { x: margin + 4, y, size: 9.2, font: fontRegular, color: ink });
        y -= 13;
      }
    }
    y -= 10;
  }

  if (tour.exclusions.length > 0) {
    drawSectionHeading("Exclusions");
    for (const item of tour.exclusions) {
      for (const l of wrapText(`-  ${item}`, fontRegular, 9.2, contentWidth - 10)) {
        ensureSpace(14);
        page.drawText(l, { x: margin + 4, y, size: 9.2, font: fontRegular, color: muted });
        y -= 13;
      }
    }
    y -= 10;
  }

  // Policies & Contact
  drawSectionHeading("Plan & Customise With Us");
  const noteLines = wrapText(
    "This itinerary is a curated reference plan and can be fully customised for your preferred dates, hotel category, flights, and group size. Final tariff, flight availability, and visa timelines are confirmed at the time of quotation.",
    fontRegular,
    9.2,
    contentWidth
  );
  for (const nl of noteLines) {
    ensureSpace(14);
    page.drawText(nl, { x: margin, y, size: 9.2, font: fontRegular, color: muted });
    y -= 13;
  }
  y -= 8;
  ensureSpace(40);
  page.drawText(sanitizePdfText(`Office: ${settings.address || "Municipal Complex, Shop No.7, Mini Market Road, Behind Tata Gold Showroom, Signal, Latur, Maharashtra 413512"}`), {
    x: margin,
    y,
    size: 8.8,
    font: fontBold,
    color: navy,
  });
  y -= 14;
  page.drawText(sanitizePdfText(`Phone / WhatsApp: ${settings.phone || "+91 9970349995"}   |   Open 24 Hours (Mon - Sun)`), {
    x: margin,
    y,
    size: 8.8,
    font: fontBold,
    color: gold,
  });

  const pages = pdfDoc.getPages();
  pages.forEach((p, idx) => addFooter(p, idx + 1));

  return await pdfDoc.save();
}

export async function generateBudgetPdf(
  input: BudgetPlanInput,
  estimate: BudgetEstimate,
  currency: DisplayCurrency,
  settings: Record<string, string>
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontSerif = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const navy = rgb(11 / 255, 27 / 255, 50 / 255);
  const gold = rgb(200 / 255, 164 / 255, 93 / 255);
  const warmBg = rgb(250 / 255, 248 / 255, 244 / 255);
  const ink = rgb(28 / 255, 36 / 255, 49 / 255);
  const muted = rgb(92 / 255, 103 / 255, 120 / 255);
  const white = rgb(1, 1, 1);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 46;
  const contentWidth = pageWidth - margin * 2;
  const page = pdfDoc.addPage([pageWidth, pageHeight]);

  // Header
  page.drawRectangle({ x: 0, y: pageHeight - 138, width: pageWidth, height: 138, color: navy });
  page.drawRectangle({ x: 0, y: pageHeight - 142, width: pageWidth, height: 4, color: gold });

  page.drawText(sanitizePdfText((settings.brand_name || "COME ON HOLIDAYS").toUpperCase()), {
    x: margin,
    y: pageHeight - 40,
    size: 10,
    font: fontBold,
    color: gold,
  });
  page.drawText("PERSONAL HOLIDAY BUDGET ESTIMATE", {
    x: pageWidth - margin - 196,
    y: pageHeight - 40,
    size: 8.5,
    font: fontBold,
    color: rgb(0.85, 0.88, 0.92),
  });
  page.drawText(sanitizePdfText(input.planName || `${input.destination} Holiday Plan`).slice(0, 48), {
    x: margin,
    y: pageHeight - 78,
    size: 22,
    font: fontSerif,
    color: white,
  });
  page.drawText(
    sanitizePdfText(
      `${input.destination} (${input.region === "india" ? "India" : "International"})  |  ${input.days} Days / ${estimate.nights} Nights  |  ${estimate.billableTravellers} Travellers`
    ),
    { x: margin, y: pageHeight - 108, size: 10, font: fontRegular, color: gold }
  );
  page.drawText("Indicative self-planning estimate. Final confirmed tariff provided on official quotation.", {
    x: margin,
    y: pageHeight - 125,
    size: 8.2,
    font: fontRegular,
    color: rgb(0.78, 0.82, 0.88),
  });

  let y = pageHeight - 170;

  // Highlight KPI Cards
  const cardW = (contentWidth - 20) / 3;
  const kpis = [
    { label: "EST. TOTAL BUDGET", val: formatMoney(estimate.expectedTotal, currency) },
    { label: "PER PERSON", val: formatMoney(estimate.perPerson, currency) },
    { label: "PLANNING RANGE", val: `${formatMoney(estimate.lowTotal, currency)} - ${formatMoney(estimate.highTotal, currency)}` },
  ];
  kpis.forEach((k, i) => {
    const cx = margin + i * (cardW + 10);
    page.drawRectangle({ x: cx, y: y - 52, width: cardW, height: 56, color: i === 0 ? navy : warmBg, borderColor: gold, borderWidth: i === 0 ? 1.2 : 0.7 });
    page.drawText(sanitizePdfText(k.label), { x: cx + 12, y: y - 16, size: 7, font: fontBold, color: i === 0 ? gold : muted });
    page.drawText(sanitizePdfText(k.val), { x: cx + 12, y: y - 36, size: i === 2 ? 9.5 : 13, font: fontBold, color: i === 0 ? white : navy });
  });

  y -= 78;

  // Configuration Summary
  page.drawText("TRIP PARAMETERS", { x: margin, y, size: 10, font: fontBold, color: navy });
  page.drawLine({ start: { x: margin, y: y - 5 }, end: { x: pageWidth - margin, y: y - 5 }, thickness: 1, color: gold });
  y -= 20;

  const transportMap: Record<string, string> = {
    flight_economy: "Economy Flights",
    flight_premium: "Premium / Business Flights",
    train_cab: "Train + Private Cab",
    road_latur: "Private AC Road Trip from Latur",
    land_only: "Land Only (Own Transport)",
  };
  const mealMap: Record<string, string> = {
    cp: "Breakfast Only (CP)",
    map: "Breakfast & Dinner (MAP)",
    ap: "All Meals (AP)",
    self: "Self-Dining Allowance",
  };
  const tierMap: Record<string, string> = { budget: "Comfort 3-Star", standard: "Signature 4-Star", luxury: "Luxury 5-Star" };

  const metaRows = [
    [`Stay Tier: ${tierMap[input.tier]}`, `Rooms: ${estimate.effectiveRooms}`],
    [`Transport: ${transportMap[input.transport]}`, `Departure: ${input.departureHub}`],
    [`Meals: ${mealMap[input.mealPlan]}`, `Season: ${input.season.toUpperCase()}`],
    [
      `Travellers: ${input.adults}A / ${input.childrenWithBed}CWB / ${input.childrenNoBed}CNB / ${input.infants}Inf`,
      `Target Date: ${input.travelDate || "Flexible"}`,
    ],
  ];
  for (const [left, right] of metaRows) {
    page.drawText(sanitizePdfText(left), { x: margin, y, size: 9, font: fontRegular, color: ink });
    page.drawText(sanitizePdfText(right), { x: margin + contentWidth / 2, y, size: 9, font: fontRegular, color: ink });
    y -= 15;
  }

  y -= 14;
  // Itemized Breakdown
  page.drawText("ITEMIZED BUDGET BREAKDOWN", { x: margin, y, size: 10, font: fontBold, color: navy });
  page.drawLine({ start: { x: margin, y: y - 5 }, end: { x: pageWidth - margin, y: y - 5 }, thickness: 1, color: gold });
  y -= 24;

  for (const item of estimate.breakdown) {
    page.drawText(sanitizePdfText(item.label), { x: margin, y, size: 9.5, font: fontRegular, color: ink });
    page.drawText(`${item.percent.toFixed(1)}%`, { x: margin + 280, y, size: 9.2, font: fontRegular, color: muted });
    page.drawText(sanitizePdfText(formatMoney(item.amount, currency)), { x: pageWidth - margin - 95, y, size: 9.5, font: fontBold, color: navy });
    y -= 6;
    // visual proportion bar
    page.drawRectangle({ x: margin, y: y - 4, width: contentWidth, height: 4, color: rgb(0.93, 0.91, 0.87) });
    page.drawRectangle({ x: margin, y: y - 4, width: Math.max(4, (contentWidth * item.percent) / 100), height: 4, color: gold });
    y -= 18;
  }

  // Tier Comparison
  y -= 10;
  page.drawText("SIDE-BY-SIDE TIER COMPARISON", { x: margin, y, size: 10, font: fontBold, color: navy });
  page.drawLine({ start: { x: margin, y: y - 5 }, end: { x: pageWidth - margin, y: y - 5 }, thickness: 1, color: gold });
  y -= 24;

  const tW = (contentWidth - 16) / 3;
  estimate.tierComparison.forEach((tc, i) => {
    const tx = margin + i * (tW + 8);
    const active = tc.tier === input.tier;
    page.drawRectangle({ x: tx, y: y - 46, width: tW, height: 50, color: active ? warmBg : white, borderColor: active ? gold : rgb(0.86, 0.84, 0.78), borderWidth: active ? 1.2 : 0.7 });
    page.drawText(sanitizePdfText(tc.label.toUpperCase()), { x: tx + 10, y: y - 14, size: 7.5, font: fontBold, color: active ? gold : muted });
    page.drawText(sanitizePdfText(formatMoney(tc.total, currency)), { x: tx + 10, y: y - 30, size: 11.5, font: fontBold, color: navy });
    page.drawText(sanitizePdfText(`${formatMoney(tc.perPerson, currency)} / person`), { x: tx + 10, y: y - 41, size: 7.6, font: fontRegular, color: muted });
  });
  y -= 72;

  // Savings Plan
  if (estimate.savings) {
    page.drawRectangle({ x: margin, y: y - 36, width: contentWidth, height: 40, color: warmBg, borderColor: gold, borderWidth: 0.7 });
    page.drawText(
      sanitizePdfText(
        `SAVINGS PLAN: ${estimate.savings.monthsRemaining} months remaining  |  Recommended monthly savings: ${formatMoney(estimate.savings.monthlyTarget, currency)} / month`
      ),
      { x: margin + 14, y: y - 20, size: 9.2, font: fontBold, color: navy }
    );
    y -= 56;
  }

  // Optimization Tips
  page.drawText("SMART PLANNING TIPS", { x: margin, y, size: 10, font: fontBold, color: navy });
  page.drawLine({ start: { x: margin, y: y - 5 }, end: { x: pageWidth - margin, y: y - 5 }, thickness: 1, color: gold });
  y -= 20;

  for (const tip of estimate.tips.slice(0, 4)) {
    for (const line of wrapText(`- ${tip}`, fontRegular, 8.8, contentWidth)) {
      if (y < 90) break;
      page.drawText(line, { x: margin, y, size: 8.8, font: fontRegular, color: muted });
      y -= 13;
    }
    y -= 2;
  }

  // Disclaimer & Footer
  page.drawLine({ start: { x: margin, y: 54 }, end: { x: pageWidth - margin, y: 54 }, thickness: 0.6, color: rgb(0.84, 0.82, 0.78) });
  page.drawText(
    "Disclaimer: This is an indicative self-planning budget estimate, not a binding quote. Live fares, visa fees & hotel rates are confirmed by COME ON HOLIDAYS.",
    { x: margin, y: 40, size: 7.2, font: fontRegular, color: muted }
  );
  page.drawText(
    sanitizePdfText(`COME ON HOLIDAYS  |  Signal, Latur, Maharashtra  |  ${settings.phone || "+91 9970349995"}  |  Open 24 Hours`),
    { x: margin, y: 26, size: 8, font: fontBold, color: navy }
  );

  return await pdfDoc.save();
}
