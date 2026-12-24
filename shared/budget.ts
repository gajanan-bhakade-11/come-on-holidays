import { z } from "zod";

export type BudgetTier = "budget" | "standard" | "luxury";
export type TransportMode = "flight_economy" | "flight_premium" | "train_cab" | "road_latur" | "land_only";
export type MealPlan = "cp" | "map" | "ap" | "self";
export type SeasonType = "offpeak" | "standard" | "peak";
export type DisplayCurrency = "INR" | "USD" | "EUR";

export interface BudgetAddons {
  visa: boolean;
  insurance: boolean;
  privateTransfers: boolean;
  sightseeing: boolean;
  adventure: boolean;
}

export interface BudgetPlanInput {
  planName: string;
  destination: string;
  region: "india" | "international";
  adults: number;
  childrenWithBed: number;
  childrenNoBed: number;
  infants: number;
  days: number;
  tier: BudgetTier;
  departureHub: string;
  transport: TransportMode;
  mealPlan: MealPlan;
  season: SeasonType;
  rooms: number; // 0 = auto calculate
  addons: BudgetAddons;
  bufferPercent: number; // 0..25
  targetBudget: number | null;
  travelDate: string; // YYYY-MM-DD or ""
}

export interface BudgetBreakdownItem {
  key: string;
  label: string;
  amount: number;
  percent: number;
  color: string;
}

export interface TierComparisonItem {
  tier: BudgetTier;
  label: string;
  subtitle: string;
  total: number;
  perPerson: number;
}

export interface BudgetEstimate {
  lowTotal: number;
  expectedTotal: number;
  highTotal: number;
  subtotal: number;
  bufferAmount: number;
  gstEstimate: number;
  perPerson: number;
  perDay: number;
  effectiveRooms: number;
  nights: number;
  billableTravellers: number;
  breakdown: BudgetBreakdownItem[];
  tierComparison: TierComparisonItem[];
  savings: {
    monthsRemaining: number;
    monthlyTarget: number;
  } | null;
  budgetStatus: "none" | "under" | "tight" | "over";
  budgetDiff: number;
  tips: string[];
}

export const CURRENCY_RATES: Record<DisplayCurrency, { symbol: string; rateFromInr: number; label: string }> = {
  INR: { symbol: "₹", rateFromInr: 1, label: "INR (₹)" },
  USD: { symbol: "$", rateFromInr: 1 / 84, label: "USD ($)" },
  EUR: { symbol: "€", rateFromInr: 1 / 91, label: "EUR (€)" },
};

export function formatMoney(inrAmount: number, currency: DisplayCurrency = "INR"): string {
  const cfg = CURRENCY_RATES[currency];
  const converted = Math.round(inrAmount * cfg.rateFromInr);
  if (currency === "INR") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(converted);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(converted);
}

interface DestinationProfile {
  hotelPerNight: Record<BudgetTier, number>; // INR per room per night
  flightEconomy: number; // INR per adult round-trip
  mealsPerDay: number; // base AP per adult
  sightseeingPerDay: number;
  visaPerPerson: number;
  insurancePerPerson: number;
  adventureFlat: number;
  transfersFlat: number;
}

const INDIA_BASE: DestinationProfile = {
  hotelPerNight: { budget: 3200, standard: 6200, luxury: 13500 },
  flightEconomy: 11500,
  mealsPerDay: 1100,
  sightseeingPerDay: 900,
  visaPerPerson: 0,
  insurancePerPerson: 450,
  adventureFlat: 2800,
  transfersFlat: 4500,
};

const INTL_BASE: DestinationProfile = {
  hotelPerNight: { budget: 7500, standard: 13500, luxury: 26000 },
  flightEconomy: 42000,
  mealsPerDay: 2800,
  sightseeingPerDay: 2600,
  visaPerPerson: 6500,
  insurancePerPerson: 1600,
  adventureFlat: 8500,
  transfersFlat: 9500,
};

const PROFILE_OVERRIDES: Record<string, Partial<DestinationProfile>> = {
  europe: { hotelPerNight: { budget: 11500, standard: 18500, luxury: 36000 }, flightEconomy: 68000, mealsPerDay: 3800, sightseeingPerDay: 4200, visaPerPerson: 11500, adventureFlat: 15000, transfersFlat: 16000 },
  switzerland: { hotelPerNight: { budget: 14500, standard: 23500, luxury: 45000 }, flightEconomy: 72000, mealsPerDay: 4500, sightseeingPerDay: 5200, visaPerPerson: 11500, adventureFlat: 22000, transfersFlat: 18000 },
  japan: { hotelPerNight: { budget: 10500, standard: 17500, luxury: 34000 }, flightEconomy: 62000, mealsPerDay: 3400, sightseeingPerDay: 3600, visaPerPerson: 4500, adventureFlat: 12000, transfersFlat: 14000 },
  australia: { hotelPerNight: { budget: 11500, standard: 18000, luxury: 35000 }, flightEconomy: 75000, mealsPerDay: 3600, sightseeingPerDay: 4000, visaPerPerson: 14500, adventureFlat: 14000, transfersFlat: 15000 },
  africa: { hotelPerNight: { budget: 11000, standard: 19500, luxury: 38000 }, flightEconomy: 58000, mealsPerDay: 3200, sightseeingPerDay: 4800, visaPerPerson: 6500, adventureFlat: 18000, transfersFlat: 14000 },
  maldives: { hotelPerNight: { budget: 14000, standard: 28000, luxury: 58000 }, flightEconomy: 34000, mealsPerDay: 4000, sightseeingPerDay: 2200, visaPerPerson: 0, adventureFlat: 11000, transfersFlat: 18000 },
  dubai: { hotelPerNight: { budget: 7500, standard: 13000, luxury: 27000 }, flightEconomy: 28000, mealsPerDay: 2600, sightseeingPerDay: 3200, visaPerPerson: 8500, adventureFlat: 8500, transfersFlat: 8500 },
  singapore: { hotelPerNight: { budget: 9500, standard: 16500, luxury: 32000 }, flightEconomy: 32000, mealsPerDay: 3000, sightseeingPerDay: 3800, visaPerPerson: 3800, adventureFlat: 9500, transfersFlat: 8500 },
  bali: { hotelPerNight: { budget: 4800, standard: 9200, luxury: 21000 }, flightEconomy: 36000, mealsPerDay: 1900, sightseeingPerDay: 1900, visaPerPerson: 3200, adventureFlat: 6500, transfersFlat: 7500 },
  thailand: { hotelPerNight: { budget: 4500, standard: 8800, luxury: 19500 }, flightEconomy: 26000, mealsPerDay: 1900, sightseeingPerDay: 2100, visaPerPerson: 2500, adventureFlat: 6500, transfersFlat: 7000 },
  vietnam: { hotelPerNight: { budget: 4200, standard: 8200, luxury: 17500 }, flightEconomy: 29000, mealsPerDay: 1700, sightseeingPerDay: 2000, visaPerPerson: 3000, adventureFlat: 6000, transfersFlat: 7000 },
  malaysia: { hotelPerNight: { budget: 4800, standard: 8800, luxury: 18500 }, flightEconomy: 25000, mealsPerDay: 2000, sightseeingPerDay: 2100, visaPerPerson: 2000, adventureFlat: 5500, transfersFlat: 7000 },
  "leh ladakh": { hotelPerNight: { budget: 4200, standard: 7500, luxury: 15000 }, flightEconomy: 19500, mealsPerDay: 1300, sightseeingPerDay: 1500, adventureFlat: 5500, transfersFlat: 11000 },
  ladakh: { hotelPerNight: { budget: 4200, standard: 7500, luxury: 15000 }, flightEconomy: 19500, mealsPerDay: 1300, sightseeingPerDay: 1500, adventureFlat: 5500, transfersFlat: 11000 },
  kashmir: { hotelPerNight: { budget: 4200, standard: 7800, luxury: 16500 }, flightEconomy: 15500, mealsPerDay: 1200, sightseeingPerDay: 1100, adventureFlat: 4500, transfersFlat: 7500 },
  andaman: { hotelPerNight: { budget: 4500, standard: 8500, luxury: 18000 }, flightEconomy: 16500, mealsPerDay: 1400, sightseeingPerDay: 1600, adventureFlat: 6000, transfersFlat: 8500 },
  kerala: { hotelPerNight: { budget: 3500, standard: 6800, luxury: 14500 }, flightEconomy: 11500, mealsPerDay: 1150, sightseeingPerDay: 950, adventureFlat: 3200, transfersFlat: 6500 },
  rajasthan: { hotelPerNight: { budget: 3400, standard: 6500, luxury: 15500 }, flightEconomy: 10500, mealsPerDay: 1100, sightseeingPerDay: 950, adventureFlat: 3500, transfersFlat: 6500 },
  goa: { hotelPerNight: { budget: 3200, standard: 6500, luxury: 14800 }, flightEconomy: 8500, mealsPerDay: 1200, sightseeingPerDay: 800, adventureFlat: 3200, transfersFlat: 4000 },
  meghalaya: { hotelPerNight: { budget: 3500, standard: 6200, luxury: 12000 }, flightEconomy: 14500, mealsPerDay: 1100, sightseeingPerDay: 1100, adventureFlat: 3500, transfersFlat: 8500 },
};

const SEASON_MULT: Record<SeasonType, number> = {
  offpeak: 0.85,
  standard: 1.0,
  peak: 1.28,
};

const MEAL_MULT: Record<MealPlan, number> = {
  self: 0.25, // light snacks/coffee planning allowance
  cp: 0.45, // breakfast included + modest lunch/dinner estimate
  map: 0.78, // breakfast + dinner
  ap: 1.0, // all meals
};

const TIER_META: Record<BudgetTier, { label: string; subtitle: string; mealFactor: number; expFactor: number }> = {
  budget: { label: "Comfort 3★", subtitle: "Smart value hotels & curated essentials", mealFactor: 0.8, expFactor: 0.85 },
  standard: { label: "Signature 4★", subtitle: "Well-rated resorts, comfort & great pacing", mealFactor: 1.0, expFactor: 1.0 },
  luxury: { label: "Luxury 5★", subtitle: "Premium properties, villas & elevated service", mealFactor: 1.45, expFactor: 1.35 },
};

export const DEPARTURE_HUBS = [
  "Latur (via Pune/Mumbai/Hyd)",
  "Pune",
  "Mumbai",
  "Hyderabad",
  "Delhi",
];

function getProfile(destination: string, region: "india" | "international"): DestinationProfile {
  const base = region === "india" ? INDIA_BASE : INTL_BASE;
  const key = destination.trim().toLowerCase();
  for (const [k, override] of Object.entries(PROFILE_OVERRIDES)) {
    if (key.includes(k)) {
      return {
        ...base,
        ...override,
        hotelPerNight: override.hotelPerNight || base.hotelPerNight,
      };
    }
  }
  return base;
}

function calcForTier(input: BudgetPlanInput, tier: BudgetTier) {
  const profile = getProfile(input.destination, input.region);
  const tMeta = TIER_META[tier];
  const season = SEASON_MULT[input.season];
  const nights = Math.max(1, input.days - 1);

  const adults = Math.max(1, input.adults);
  const cwb = Math.max(0, input.childrenWithBed);
  const cnb = Math.max(0, input.childrenNoBed);
  const infants = Math.max(0, input.infants);
  const billableTravellers = adults + cwb + cnb * 0.65;
  const autoRooms = Math.max(1, Math.ceil((adults + cwb * 0.5) / 2));
  const effectiveRooms = input.rooms > 0 ? input.rooms : autoRooms;

  // 1. Accommodation
  const accommodation = Math.round(effectiveRooms * profile.hotelPerNight[tier] * nights * season);

  // 2. Transport
  let transportPerAdult = 0;
  const hubAdjustment = input.departureHub.toLowerCase().includes("latur")
    ? input.region === "international"
      ? 3200
      : 2200
    : 0;

  if (input.transport === "flight_economy") {
    transportPerAdult = profile.flightEconomy * season + hubAdjustment;
  } else if (input.transport === "flight_premium") {
    transportPerAdult = profile.flightEconomy * 2.15 * season + hubAdjustment;
  } else if (input.transport === "train_cab") {
    transportPerAdult = (input.region === "india" ? 5200 : profile.flightEconomy * 0.9) * season + hubAdjustment * 0.5;
  } else if (input.transport === "road_latur") {
    // Shared vehicle cost amortized across group size
    const vehicleCost = input.days * (adults + cwb + cnb <= 4 ? 4800 : adults + cwb + cnb <= 7 ? 6800 : 12500);
    transportPerAdult = vehicleCost / Math.max(1, adults + cwb * 0.6);
  } else {
    transportPerAdult = 0; // land only
  }
  const transport = Math.round(
    (adults * transportPerAdult + cwb * transportPerAdult * 0.9 + cnb * transportPerAdult * 0.75 + infants * (input.region === "international" ? 6500 : 1200))
  );

  // 3. Meals
  const meals = Math.round(
    billableTravellers * profile.mealsPerDay * MEAL_MULT[input.mealPlan] * tMeta.mealFactor * input.days
  );

  // 4. Sightseeing & Adventure
  const sightseeingBase = input.addons.sightseeing
    ? billableTravellers * profile.sightseeingPerDay * tMeta.expFactor * Math.max(1, input.days - 1)
    : 0;
  const adventureBase = input.addons.adventure
    ? (adults + cwb + cnb * 0.5) * profile.adventureFlat * tMeta.expFactor
    : 0;
  const activities = Math.round(sightseeingBase + adventureBase);

  // 5. Transfers, Visa & Insurance
  const visaCost =
    input.addons.visa && input.region === "international"
      ? (adults + cwb + cnb + infants) * profile.visaPerPerson
      : 0;
  const insuranceCost = input.addons.insurance
    ? (adults + cwb + cnb + infants) * profile.insurancePerPerson
    : 0;
  const transferCost = input.addons.privateTransfers
    ? Math.max(1, Math.ceil((adults + cwb + cnb) / 4)) * profile.transfersFlat * (tier === "luxury" ? 1.45 : 1)
    : 0;
  const essentials = Math.round(visaCost + insuranceCost + transferCost);

  const subtotal = accommodation + transport + meals + activities + essentials;
  const bufferAmount = Math.round(subtotal * (Math.max(0, Math.min(25, input.bufferPercent)) / 100));
  const gstEstimate = Math.round((subtotal - visaCost - insuranceCost) * 0.05);
  const total = subtotal + bufferAmount + gstEstimate;
  const headcount = Math.max(1, adults + cwb + cnb);

  return {
    nights,
    effectiveRooms,
    billableTravellers: headcount,
    accommodation,
    transport,
    meals,
    activities,
    essentials,
    bufferAmount,
    gstEstimate,
    subtotal,
    total,
    perPerson: Math.round(total / headcount),
    perDay: Math.round(total / Math.max(1, input.days)),
  };
}

export function calculateBudgetEstimate(input: BudgetPlanInput): BudgetEstimate {
  const cur = calcForTier(input, input.tier);

  const safeTotal = Math.max(1, cur.total);
  const rawItems: Omit<BudgetBreakdownItem, "percent">[] = [
    { key: "accommodation", label: "Stays & Hotels", amount: cur.accommodation, color: "#0B1B32" },
    { key: "transport", label: input.transport === "land_only" ? "Transport (Excluded)" : "Flights / Transport", amount: cur.transport, color: "#C8A45D" },
    { key: "meals", label: "Dining & Meals", amount: cur.meals, color: "#2D5A88" },
    { key: "activities", label: "Sightseeing & Add-ons", amount: cur.activities, color: "#8C6D2F" },
    { key: "essentials", label: "Visa, Insurance & Transfers", amount: cur.essentials, color: "#527B6D" },
    { key: "buffer", label: "Buffer & Est. Taxes (5%)", amount: cur.bufferAmount + cur.gstEstimate, color: "#A79F8F" },
  ];

  const breakdown: BudgetBreakdownItem[] = rawItems
    .filter((i) => i.amount > 0)
    .map((i) => ({
      ...i,
      percent: Math.round((i.amount / safeTotal) * 1000) / 10,
    }));

  const tierComparison: TierComparisonItem[] = (["budget", "standard", "luxury"] as BudgetTier[]).map((t) => {
    const r = calcForTier(input, t);
    return {
      tier: t,
      label: TIER_META[t].label,
      subtitle: TIER_META[t].subtitle,
      total: r.total,
      perPerson: r.perPerson,
    };
  });

  // Savings goal calculation
  let savings: BudgetEstimate["savings"] = null;
  if (input.travelDate) {
    const target = new Date(input.travelDate);
    const now = new Date();
    const diffDays = (target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays > 14) {
      const monthsRemaining = Math.max(1, Math.round((diffDays / 30.4) * 10) / 10);
      savings = {
        monthsRemaining,
        monthlyTarget: Math.ceil(cur.total / Math.max(1, Math.floor(diffDays / 30.4) || 1)),
      };
    }
  }

  // Budget Goal Status
  let budgetStatus: BudgetEstimate["budgetStatus"] = "none";
  let budgetDiff = 0;
  if (input.targetBudget && input.targetBudget > 0) {
    budgetDiff = input.targetBudget - cur.total;
    const ratio = cur.total / input.targetBudget;
    if (ratio <= 0.94) budgetStatus = "under";
    else if (ratio <= 1.06) budgetStatus = "tight";
    else budgetStatus = "over";
  }

  // Smart optimization tips
  const tips: string[] = [];
  if (input.season === "peak") {
    tips.push("Switching to Standard or Off-Peak dates typically lowers hotel & airfare budgets by 15%–28%.");
  }
  if (input.tier === "luxury") {
    const std = tierComparison.find((x) => x.tier === "standard");
    if (std) {
      tips.push(`Moving from Luxury 5★ to Signature 4★ frees up approximately ${formatMoney(cur.total - std.total)}.`);
    }
  }
  if (input.region === "india" && input.transport === "flight_economy" && input.adults >= 4) {
    tips.push("For 4+ travellers on domestic routes, Train + Cab or a private AC vehicle from Latur can significantly cut transport costs.");
  }
  if (input.transport === "flight_premium") {
    tips.push("Economy flights typically save over half of the airfare allocation compared to premium/business cabins.");
  }
  if (input.bufferPercent < 10) {
    tips.push("Keeping at least a 10% buffer helps absorb seasonal airfare shifts, shopping, and tips smoothly.");
  }
  if (input.region === "international" && !input.addons.insurance) {
    tips.push("Consider enabling Travel Insurance for international journeys—it adds minimal cost for major peace of mind.");
  }
  if (tips.length === 0) {
    tips.push("Your plan looks well-balanced! Share this estimate with our Latur desk to check live flight & hotel availability.");
  }

  return {
    lowTotal: Math.round(cur.total * 0.9),
    expectedTotal: cur.total,
    highTotal: Math.round(cur.total * 1.14),
    subtotal: cur.subtotal,
    bufferAmount: cur.bufferAmount,
    gstEstimate: cur.gstEstimate,
    perPerson: cur.perPerson,
    perDay: cur.perDay,
    effectiveRooms: cur.effectiveRooms,
    nights: cur.nights,
    billableTravellers: cur.billableTravellers,
    breakdown,
    tierComparison,
    savings,
    budgetStatus,
    budgetDiff,
    tips,
  };
}

export const budgetPdfSchema = z.object({
  planName: z.string().trim().max(120).default("Custom Holiday Budget Plan"),
  destination: z.string().trim().min(2).max(120),
  region: z.enum(["india", "international"]),
  adults: z.coerce.number().int().min(1).max(100),
  childrenWithBed: z.coerce.number().int().min(0).max(50).default(0),
  childrenNoBed: z.coerce.number().int().min(0).max(50).default(0),
  infants: z.coerce.number().int().min(0).max(20).default(0),
  days: z.coerce.number().int().min(2).max(30),
  tier: z.enum(["budget", "standard", "luxury"]),
  departureHub: z.string().trim().max(120).default("Latur (via Pune/Mumbai/Hyd)"),
  transport: z.enum(["flight_economy", "flight_premium", "train_cab", "road_latur", "land_only"]),
  mealPlan: z.enum(["cp", "map", "ap", "self"]),
  season: z.enum(["offpeak", "standard", "peak"]),
  rooms: z.coerce.number().int().min(0).max(50).default(0),
  addons: z.object({
    visa: z.boolean(),
    insurance: z.boolean(),
    privateTransfers: z.boolean(),
    sightseeing: z.boolean(),
    adventure: z.boolean(),
  }),
  bufferPercent: z.coerce.number().min(0).max(25).default(10),
  targetBudget: z.number().positive().nullable().optional().default(null),
  travelDate: z.string().max(40).optional().default(""),
  currency: z.enum(["INR", "USD", "EUR"]).optional().default("INR"),
});
