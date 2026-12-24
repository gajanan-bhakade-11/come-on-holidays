import { db } from "./db";

const P = {
  swissHero: "/images/hero-switzerland.jpg",
  baliHero: "/images/hero-bali.jpg",
  dubaiHero: "/images/hero-dubai.jpg",
  coastHero: "/images/hero-coastline.jpg",
  kashmir: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
  himachal: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80",
  manali: "https://images.unsplash.com/photo-1571401835393-8c5f35328320?auto=format&fit=crop&w=1200&q=80",
  kerala: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
  rajasthan: "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80",
  goa: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
  ladakh: "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80",
  uttarakhand: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
  andaman: "https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?auto=format&fit=crop&w=1200&q=80",
  meghalaya: "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=1200&q=80",
  europe: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80",
  switzerland: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
  paris: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
  italy: "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=1200&q=80",
  london: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
  dubai: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
  singapore: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
  bali: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
  thailand: "https://images.unsplash.com/photo-1504214208698-ea1916a2195a?auto=format&fit=crop&w=1200&q=80",
  vietnam: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
  malaysia: "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80",
  japan: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
  maldives: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
  australia: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1200&q=80",
  africa: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80",
  custom: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=80",
  honeymoon: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1000&q=80",
  family: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1000&q=80",
  corporate: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80",
  palawan: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
};

interface RichDestContent {
  image_url?: string;
  overview_extended: string;
  seo_title: string;
  seo_description: string;
  map_coords: [number, number];
  related_slugs: string[];
  attractions: { name: string; location: string; description: string; why_visit: string; image_url: string; coords: [number, number] }[];
  gallery: { url: string; alt: string; caption: string; type?: "image" }[];
  hotels: { name: string; category: string; location: string; meal_plan: string; facilities: string[]; image_url: string; note: string }[];
  season_info: {
    best_months: string;
    peak_season: string;
    off_season: string;
    weather_summary: string;
    temperature_range: string;
    recommended_duration: string;
    seasons: { name: string; months: string; temp: string; note: string }[];
  };
  travel_info: {
    visa: string;
    passport: string;
    currency: string;
    local_transport: string;
    language: string;
    customs: string;
    tips: string[];
    insurance: string;
  };
  faqs: { question: string; answer: string }[];
}

const INDIA_TRAVEL_DEFAULTS = {
  visa: "No visa required for Indian citizens (domestic travel). Foreign nationals require an applicable Indian visa.",
  passport: "Passport is not required for Indian citizens on domestic trips. Carry original Aadhaar, Voter ID, Driving Licence, or Passport.",
  currency: "Indian Rupee (INR ₹). UPI & cards work widely in cities; carry modest cash for remote valleys and mountain stops.",
  insurance: "Optional domestic travel & medical cover can be arranged for peace of mind, especially for high-altitude trips.",
};

const RICH_CONTENT: Record<string, RichDestContent> = {
  kashmir: {
    overview_extended:
      "Often celebrated as heaven on earth, Kashmir rewards slow travel across shimmering alpine lakes, terraced Mughal gardens, saffron plains, and cedar-scented valleys. Families love gentle Dal Lake shikara rides and clearly explained houseboat stays, while couples and nature seekers head to Gulmarg's gondola and Pahalgam's riverbanks. COME ON HOLIDAYS plans comfortable transfers, warm hospitality, and transparent local sightseeing terms from Latur.",
    seo_title: "Kashmir Tour Packages from Latur & India | Dal Lake, Gulmarg & Pahalgam | COME ON HOLIDAYS",
    seo_description:
      "Explore curated Kashmir holiday packages covering Srinagar houseboats, Dal Lake shikara rides, Gulmarg Gondola, Sonmarg, and Pahalgam. Request a custom quote from Latur.",
    map_coords: [74.8, 34.08],
    related_slugs: ["leh-ladakh", "himachal-pradesh", "manali"],
    attractions: [
      { name: "Dal Lake & Shikara", location: "Srinagar", description: "Mirror-calm Himalayan lake lined with cedar houseboats, floating gardens, and vibrant evening shikara rides.", why_visit: "Signature serene experience suitable for every generation.", image_url: P.kashmir, coords: [74.84, 34.12] },
      { name: "Gulmarg Gondola", location: "Gulmarg", description: "High-altitude cable car ascending pine ridges toward Apharwat's sweeping snowfields and summer meadows.", why_visit: "Unforgettable mountain panoramas and winter snow experiences.", image_url: P.himachal, coords: [74.38, 34.05] },
      { name: "Pahalgam & Lidder Valley", location: "Anantnag District", description: "Peaceful valley town bordered by rushing glacial rivers, saffron roads, and the Aru and Betaab valleys.", why_visit: "Classic Bollywood landscapes and relaxing riverside stays.", image_url: P.manali, coords: [75.32, 34.01] },
      { name: "Sonmarg Glacier Valley", location: "Ganderbal District", description: "Dramatic Meadow of Gold framed by jagged glaciers along the sparkling Sindh River.", why_visit: "Breathtaking alpine drive and day excursions.", image_url: P.ladakh, coords: [75.29, 34.3] },
    ],
    gallery: [
      { url: P.kashmir, alt: "Dal Lake shikara boat in Srinagar", caption: "Morning calm on Dal Lake, Srinagar" },
      { url: P.himachal, alt: "Himalayan pine valley view", caption: "Alpine valleys en route to Gulmarg" },
      { url: P.ladakh, alt: "Mountain pass panorama", caption: "Dramatic Himalayan heights" },
    ],
    hotels: [
      { name: "Traditional Srinagar Houseboat", category: "Heritage Houseboat", location: "Dal / Nigeen Lake", meal_plan: "Breakfast & Dinner (MAP)", facilities: ["Lake views", "Wooden carvings", "Shikara transfer"], image_url: P.kashmir, note: "Specific houseboat name & boarding access confirmed before booking." },
      { name: "Comfort / Deluxe Valley Hotel", category: "3★ – 4★ Equivalent", location: "Srinagar & Pahalgam", meal_plan: "Breakfast & Dinner (MAP)", facilities: ["Heated rooms (seasonal)", "Family rooms", "Indian dining"], image_url: P.corporate, note: "Verified partner properties confirmed inside your written quote." },
    ],
    season_info: {
      best_months: "March – October (Snow Season: December – February)",
      peak_season: "April – June (Tulips & Summer) and late Dec – Jan (Snow)",
      off_season: "November offers quieter sightseeing and crisp autumn Chinar hues",
      weather_summary: "Pleasant summers in meadows, vibrant golden autumn leaves, and snowy winters across Gulmarg and Srinagar.",
      temperature_range: "0°C – 12°C (Winter) | 15°C – 28°C (Summer)",
      recommended_duration: "5–7 Days",
      seasons: [
        { name: "Spring & Tulips", months: "Mar – May", temp: "10°C – 22°C", note: "Blooming orchards and Srinagar's Indira Gandhi Tulip Garden." },
        { name: "Summer Escape", months: "Jun – Aug", temp: "16°C – 29°C", note: "Peak family holiday season across Pahalgam & Sonmarg." },
        { name: "Golden Autumn", months: "Sep – Nov", temp: "8°C – 20°C", note: "Crisp skies and crimson Chinar foliage across Mughal gardens." },
        { name: "Winter Snow", months: "Dec – Feb", temp: "-2°C – 10°C", note: "Snowy Gulmarg landscapes; pack layered thermal wear." },
      ],
    },
    travel_info: {
      ...INDIA_TRAVEL_DEFAULTS,
      local_transport: "Private AC chauffeur-driven cabs between Srinagar, Gulmarg, and Sonmarg. Local union vehicles operate inside Pahalgam valleys.",
      language: "Kashmiri, Urdu, Hindi & English widely understood in tourism hubs.",
      customs: "Dress modestly around shrines and mosques; ask politely before photographing locals.",
      tips: ["Pre-book Gulmarg Gondola tickets early during peak months.", "Carry warm layers even in summer for high-altitude meadows.", "Postpaid SIM cards work reliably across Kashmir; prepaid SIMs from outside J&K may not roam."],
    },
    faqs: [
      { question: "How many nights should we stay on a Srinagar houseboat?", answer: "One night on a houseboat paired with hotel nights in Srinagar and Pahalgam gives you the classic lake experience alongside full hotel comfort." },
      { question: "Is Kashmir suitable for senior citizens and kids?", answer: "Yes. We discuss stair access, heating, and smooth road pacing beforehand so every age group travels comfortably." },
    ],
  },

  "himachal-pradesh": {
    overview_extended:
      "Stretching from pine-clad colonial ridges in Shimla to Tibetan prayer flags in Dharamshala and emerald alpine meadows in Khajjiar, Himachal Pradesh is one of India's most versatile mountain escapes. Ideal for families, honeymooners, and student groups seeking crisp mountain air, scenic drives, and warm hospitality.",
    seo_title: "Himachal Pradesh Tour Packages | Shimla, Dharamshala & Dalhousie | COME ON HOLIDAYS",
    seo_description: "Discover tailored Himachal Pradesh holiday packages from Latur covering Shimla, Kufri, Kullu, Manali, Dharamshala, and Dalhousie. Request a custom quote.",
    map_coords: [77.17, 31.1],
    related_slugs: ["manali", "kashmir", "uttarakhand"],
    attractions: [
      { name: "Shimla Ridge & Mall Road", location: "Shimla", description: "Pedestrian heritage promenade framed by Christ Church, mountain panoramas, and colonial timber facades.", why_visit: "Timeless hill-station charm with relaxed evening walks.", image_url: P.himachal, coords: [77.17, 31.1] },
      { name: "Khajjiar Meadow", location: "Dalhousie", description: "Lush saucer-shaped alpine glade ringed by tall deodar cedars and distant snow peaks.", why_visit: "Serene picnic landscapes often nicknamed Mini Switzerland.", image_url: P.manali, coords: [76.06, 32.55] },
      { name: "McLeod Ganj & Monasteries", location: "Dharamshala", description: "Peaceful Dhauladhar mountain town known for Tibetan heritage, Namgyal Monastery, and scenic cafés.", why_visit: "Unique blend of mountain scenery and calm culture.", image_url: P.uttarakhand, coords: [76.32, 32.24] },
      { name: "Kufri & Jakhoo Viewpoints", location: "Near Shimla", description: "Elevated ridge viewpoints overlooking sweeping Himalayan foothills and crisp cedar valleys.", why_visit: "Panoramic photography and winter snow play.", image_url: P.himachal, coords: [77.27, 31.1] },
    ],
    gallery: [
      { url: P.himachal, alt: "Himachal mountain valley", caption: "Cedar-draped slopes of Himachal" },
      { url: P.manali, alt: "Snow peaks in Himachal", caption: "High mountain passes" },
      { url: P.uttarakhand, alt: "Himalayan hillside", caption: "Tranquil mountain retreats" },
    ],
    hotels: [
      { name: "Hill-View Comfort Resorts", category: "3★ – 4★ Equivalent", location: "Shimla / Dharamshala / Dalhousie", meal_plan: "Breakfast & Dinner (MAP)", facilities: ["Valley views", "Family rooms", "Parking & heater option"], image_url: P.corporate, note: "Exact hotels confirmed inside your written itinerary quote." },
    ],
    season_info: {
      best_months: "March – June & October – December",
      peak_season: "April – June (School Holidays) & late December",
      off_season: "July – August monsoon brings lush views but occasional hill road delays",
      weather_summary: "Crisp cool mornings, pleasant sunny afternoons, and brisk winter evenings.",
      temperature_range: "2°C – 14°C (Winter) | 14°C – 26°C (Summer)",
      recommended_duration: "6–8 Days",
      seasons: [
        { name: "Spring & Summer", months: "Mar – Jun", temp: "14°C – 26°C", note: "Ideal weather for family circuits and scenic sightseeing." },
        { name: "Monsoon Mist", months: "Jul – Sep", temp: "15°C – 22°C", note: "Lush emerald hills; keep buffer time for mountain drives." },
        { name: "Autumn & Winter", months: "Oct – Feb", temp: "2°C – 18°C", note: "Crystal clear peak views and winter snowfall in upper ridges." },
      ],
    },
    travel_info: {
      ...INDIA_TRAVEL_DEFAULTS,
      local_transport: "Private AC Sedan/Innova/Tempo Traveller from Chandigarh, Delhi, or Kalka.",
      language: "Hindi, Pahari & English.",
      customs: "Maintain silence inside monasteries and spin prayer wheels clockwise.",
      tips: ["Start mountain drives early to enjoy daylight views and avoid evening fog.", "Pack motion-sickness tablets for winding hill roads."],
    },
    faqs: [
      { question: "Can we combine Shimla and Manali in one trip?", answer: "Yes, a 6-day Shimla–Kullu–Manali circuit via Chandigarh is one of our most requested family itineraries." },
    ],
  },

  manali: {
    overview_extended:
      "Cradled along the rushing Beas River in the Kullu Valley, Manali blends cozy riverside cafés, ancient cedar temples, and thrilling high-altitude escapes through Atal Tunnel and Solang Valley. Equally loved by newlyweds, adventure-seeking friends, and families escaping summer heat.",
    seo_title: "Manali Tour Packages | Solang Valley & Atal Tunnel Holidays | COME ON HOLIDAYS",
    seo_description: "Plan memorable Manali holidays covering Solang Valley, Atal Tunnel, Sissu, Hadimba Temple, and Kullu Valley with reliable transfers from Chandigarh or Delhi.",
    map_coords: [77.19, 32.24],
    related_slugs: ["himachal-pradesh", "leh-ladakh", "kashmir"],
    attractions: [
      { name: "Solang Valley", location: "14 km from Manali", description: "Wide alpine bowl famous for ropeway rides, paragliding views, and winter snow activities.", why_visit: "Action-packed day surrounded by towering peaks.", image_url: P.manali, coords: [77.15, 32.32] },
      { name: "Atal Tunnel & Sissu", location: "Lahaul Valley", description: "Engineering marvel opening into dramatic stark Lahaul landscapes and waterfall vistas.", why_visit: "High-altitude Himalayan views without lengthy pass climbs.", image_url: P.ladakh, coords: [77.12, 32.48] },
      { name: "Hadimba Devi Temple", location: "Manali Town", description: "16th-century pagoda-style wooden temple set silently amidst towering deodar cedar trees.", why_visit: "Iconic architecture and tranquil forested setting.", image_url: P.himachal, coords: [77.18, 32.25] },
      { name: "Old Manali & Vashisht", location: "Beas River", description: "Charming riverside lanes, artisan cafés, and natural hot springs overlooking apple orchards.", why_visit: "Relaxed evening strolls and scenic dining.", image_url: P.uttarakhand, coords: [77.18, 32.26] },
    ],
    gallery: [
      { url: P.manali, alt: "Snow peaks above Manali", caption: "Alpine peaks framing Manali" },
      { url: P.himachal, alt: "Pine valley landscape", caption: "Kullu Valley vistas" },
    ],
    hotels: [
      { name: "Riverside / Mountain-View Stays", category: "3★ – 4★ Equivalent", location: "Manali & Mall Road Area", meal_plan: "Breakfast & Dinner (MAP)", facilities: ["Balcony views", "Heating (winter)", "Honeymoon decor option"], image_url: P.corporate, note: "Verified property options shared on enquiry." },
    ],
    season_info: {
      best_months: "March – June & December – February",
      peak_season: "May – June (Summer) & late Dec – Jan (Snow)",
      off_season: "September – November brings crisp skies and quieter stays",
      weather_summary: "Warm sunlit valley days in spring/summer; crisp sub-zero nights in mid-winter.",
      temperature_range: "-2°C – 12°C (Winter) | 12°C – 25°C (Summer)",
      recommended_duration: "4–6 Days",
      seasons: [
        { name: "Spring & Summer", months: "Mar – Jun", temp: "12°C – 25°C", note: "Flowering orchards, pleasant riverside weather & rafting." },
        { name: "Autumn Calm", months: "Sep – Nov", temp: "8°C – 20°C", note: "Clear skies and ideal Atal Tunnel road trips." },
        { name: "Snow Season", months: "Dec – Feb", temp: "-2°C – 10°C", note: "Classic snow holiday season; carry waterproof footwear." },
      ],
    },
    travel_info: {
      ...INDIA_TRAVEL_DEFAULTS,
      local_transport: "Private cab from Chandigarh/Delhi/Bhuntar Airport; permits apply for Rohtang Pass when open.",
      language: "Hindi, Kulluvi & English.",
      customs: "Remove footwear before entering Hadimba Temple and keep riverbanks clean.",
      tips: ["Confirm snow-chain vehicles during heavy snowfall.", "Keep warm gloves and sunglasses ready for high-altitude snow glare."],
    },
    faqs: [
      { question: "Is Rohtang Pass open year-round?", answer: "No. Rohtang Pass typically opens around May–October subject to snow & permits, whereas Atal Tunnel remains accessible most of the year weather permitting." },
    ],
  },

  kerala: {
    overview_extended:
      "Lush, unhurried, and endlessly soothing, Kerala weaves emerald tea plantations in Munnar, fragrant spice hills in Thekkady, drifting houseboats on Alleppey's tranquil backwaters, and Portuguese-era lanes in Fort Kochi. It is among India's finest choices for multi-generational family trips, honeymoons, and calm senior citizen holidays.",
    seo_title: "Kerala Tour Packages | Munnar, Thekkady & Alleppey Houseboat | COME ON HOLIDAYS",
    seo_description: "Book curated Kerala backwater and hill station tours covering Munnar tea gardens, Periyar wildlife, Alleppey private houseboats, and Fort Kochi.",
    map_coords: [76.27, 10.1],
    related_slugs: ["goa", "andaman", "maldives"],
    attractions: [
      { name: "Alleppey Backwater Houseboat", location: "Alappuzha", description: "Traditional wooden kettuvallam gliding silently across palm-fringed lagoons and paddy islets.", why_visit: "Iconic slow-travel experience with freshly cooked onboard meals.", image_url: P.kerala, coords: [76.34, 9.49] },
      { name: "Munnar Tea Gardens", location: "Western Ghats", description: "Rolling misty hills carpeted with immaculate tea estates, reservoirs, and viewpoints.", why_visit: "Cool refreshing climate and sweeping green photography.", image_url: P.meghalaya, coords: [77.06, 10.09] },
      { name: "Periyar Wildlife Reserve", location: "Thekkady", description: "Protected forest lake teeming with elephants, birds, and fragrant cardamom plantations.", why_visit: "Gentle lake boat cruise and spice garden walks.", image_url: P.kerala, coords: [77.17, 9.59] },
      { name: "Fort Kochi Heritage", location: "Kochi", description: "Cantilevered Chinese fishing nets, historic churches, spice warehouses, and seaside cafés.", why_visit: "Atmospheric sunset strolls and coastal history.", image_url: P.goa, coords: [76.24, 9.97] },
    ],
    gallery: [
      { url: P.kerala, alt: "Alleppey houseboat", caption: "Tranquil lagoons of Alleppey" },
      { url: P.meghalaya, alt: "Emerald hills and waterfalls", caption: "Western Ghats greenery" },
      { url: P.goa, alt: "Coastal sunset", caption: "Malabar coast evenings" },
    ],
    hotels: [
      { name: "Hillside Tea-View Resorts", category: "3★ – 4★ Equivalent", location: "Munnar & Thekkady", meal_plan: "Breakfast & Dinner (MAP)", facilities: ["Nature views", "Family suites", "Ayurveda spa option"], image_url: P.custom, note: "Verified partner resorts confirmed on quotation." },
      { name: "Private AC Deluxe Houseboat", category: "Private Kettuvallam", location: "Alleppey / Kumarakom", meal_plan: "All Meals Onboard (AP)", facilities: ["Private deck", "Fresh Kerala cuisine", "AC bedrooms (timing per boat tier)"], image_url: P.kerala, note: "Boat AC schedules & bedroom categories confirmed prior to booking." },
    ],
    season_info: {
      best_months: "September – March",
      peak_season: "November – February (Cool dry coastal weather)",
      off_season: "June – August monsoon is celebrated for lush greenery & Ayurveda retreats",
      weather_summary: "Cool misty mountains in Munnar balanced with warm tropical breeze along the coast.",
      temperature_range: "12°C – 22°C (Hills) | 24°C – 32°C (Backwaters)",
      recommended_duration: "5–7 Days",
      seasons: [
        { name: "Peak Winter Calm", months: "Nov – Feb", temp: "20°C – 30°C", note: "Crisp pleasant sightseeing across hills, lagoons, and beaches." },
        { name: "Warm Spring", months: "Mar – May", temp: "24°C – 34°C", note: "Great for hill escapes in Munnar and Wayanad." },
        { name: "Lush Monsoon", months: "Jun – Sep", temp: "22°C – 29°C", note: "Dramatic waterfalls, verdant tea estates & calm resorts." },
      ],
    },
    travel_info: {
      ...INDIA_TRAVEL_DEFAULTS,
      local_transport: "Dedicated AC chauffeur-driven vehicle from Kochi Airport / Railway Station throughout.",
      language: "Malayalam, English & Hindi understood widely.",
      customs: "Dress respectfully at temples; traditional kasavu attire is appreciated during festivals.",
      tips: ["Pre-confirm vegetarian/Jain onboard meals for houseboat stays.", "Book Periyar boat safari tickets early."],
    },
    faqs: [
      { question: "Are meals included on the Alleppey houseboat?", answer: "Yes, standard private houseboat stays include welcome drink, traditional lunch, evening tea/snacks, dinner, and breakfast." },
    ],
  },

  rajasthan: {
    overview_extended:
      "Rajasthan unfolds like a living royal chronicle—rose-hued sandstone palaces in Jaipur, indigo alleys beneath Jodhpur's mighty Mehrangarh Fort, shimmering lakes in Udaipur, and starlit dunes in Jaisalmer. Well-paced private road transfers make it an iconic heritage circuit for families and senior travellers.",
    seo_title: "Royal Rajasthan Tour Packages | Jaipur, Jodhpur & Udaipur | COME ON HOLIDAYS",
    seo_description: "Explore royal forts, palace hotels, Lake Pichola, and golden desert camps with curated Rajasthan tour packages from Latur.",
    map_coords: [73.8, 26.2],
    related_slugs: ["kashmir", "goa", "uttarakhand"],
    attractions: [
      { name: "Amber Fort & Hawa Mahal", location: "Jaipur", description: "Intricate honeycombed palace facades, mirrored courtyards, and sweeping hilltop ramparts.", why_visit: "Crown jewels of Rajput architecture.", image_url: P.rajasthan, coords: [75.85, 26.99] },
      { name: "Lake Pichola & City Palace", location: "Udaipur", description: "White marble lake palaces glowing gold at dusk with tranquil boat rides across glassy waters.", why_visit: "India's most romantic heritage skyline.", image_url: P.corporate, coords: [73.68, 24.57] },
      { name: "Mehrangarh Fort", location: "Jodhpur", description: "Towering citadel rising sheer above Jodhpur's cobalt-blue old quarters.", why_visit: "Unrivalled panoramic views and museum artistry.", image_url: P.rajasthan, coords: [73.02, 26.3] },
      { name: "Sam Sand Dunes", location: "Jaisalmer", description: "Sweeping golden Thar desert dunes with sunset camel rides and folk evenings.", why_visit: "Memorable desert camp night under desert stars.", image_url: P.dubai, coords: [70.51, 26.83] },
    ],
    gallery: [
      { url: P.rajasthan, alt: "Hawa Mahal Jaipur", caption: "Iconic facade of Jaipur's Pink City" },
      { url: P.corporate, alt: "Luxury heritage architecture", caption: "Regal heritage hospitality" },
    ],
    hotels: [
      { name: "Heritage & Comfort Hotels", category: "3★ – 5★ Heritage Options", location: "Jaipur, Jodhpur & Udaipur", meal_plan: "Breakfast (CP) or MAP", facilities: ["Courtyard architecture", "Vegetarian Rajasthani dining", "Family rooms"], image_url: P.corporate, note: "Exact hotels confirmed inside your written quote." },
    ],
    season_info: {
      best_months: "October – March",
      peak_season: "November – February (Festive & Winter Season)",
      off_season: "April – June is hot outdoors; ideal for quiet luxury palace resorts",
      weather_summary: "Crisp sunny winter days paired with cool pleasant evenings ideal for fort exploration.",
      temperature_range: "8°C – 24°C (Winter) | 28°C – 42°C (Summer)",
      recommended_duration: "6–9 Days",
      seasons: [
        { name: "Prime Winter", months: "Oct – Mar", temp: "10°C – 26°C", note: "Perfect weather for forts, lakes, and desert camps." },
        { name: "Monsoon Heritage", months: "Jul – Sep", temp: "24°C – 34°C", note: "Refreshing breezes in Udaipur's lakeside Aravalli hills." },
      ],
    },
    travel_info: {
      ...INDIA_TRAVEL_DEFAULTS,
      local_transport: "Private AC car/coach linking Jaipur, Jodhpur, Ranakpur, and Udaipur seamlessly.",
      language: "Hindi, Rajasthani & English.",
      customs: "Respect local dress norms in active temples; carry modest wraps.",
      tips: ["Wear comfortable walking shoes for fort ramps.", "Keep light jackets handy for cool desert evenings."],
    },
    faqs: [
      { question: "Can we add Jaisalmer desert camping?", answer: "Yes, extend the standard 7-day circuit by 2 nights to experience Jaisalmer's Golden Fort and Sam Sand Dunes." },
    ],
  },

  goa: {
    overview_extended:
      "Golden Arabian Sea beaches, pastel Portuguese quarters in Fontainhas, tranquil coconut groves in South Goa, and lively coastal sunsets make Goa an effortless favorite from Latur—perfect for long weekend getaways, family resorts, honeymoons, and corporate offsites.",
    seo_title: "Goa Holiday Packages from Latur | North & South Goa Resorts | COME ON HOLIDAYS",
    seo_description: "Book curated Goa beach packages from Latur with private AC transport options, family resorts, sunset cruises, and heritage sightseeing.",
    map_coords: [73.83, 15.4],
    related_slugs: ["kerala", "andaman", "bali"],
    attractions: [
      { name: "South Goa Quiet Beaches", location: "Benaulim / Colva / Palolem", description: "Wide palm-fringed shorelines with serene family resorts and golden sunsets.", why_visit: "Unwind in peaceful coastal elegance.", image_url: P.goa, coords: [73.92, 15.25] },
      { name: "Basilica of Bom Jesus", location: "Old Goa", description: "UNESCO Baroque architectural treasure surrounded by manicured heritage lawns.", why_visit: "Window into Goa's storied maritime past.", image_url: P.coastHero, coords: [73.91, 15.5] },
      { name: "Fort Aguada & Candolim", location: "North Goa", description: "17th-century coastal lighthouse ramparts overlooking sweeping Arabian Sea curves.", why_visit: "Panoramic photography and lively promenade access.", image_url: P.goa, coords: [73.77, 15.49] },
      { name: "Mandovi River Sunset Cruise", location: "Panaji", description: "Relaxing evening boat cruise featuring Goan music and illuminated riverfront views.", why_visit: "Family-friendly coastal evening highlight.", image_url: P.palawan, coords: [73.83, 15.5] },
    ],
    gallery: [
      { url: P.goa, alt: "Goa beach sunset", caption: "Golden evenings along the Goan shore" },
      { url: P.palawan, alt: "Tropical coastal horizon", caption: "Sunlit turquoise sea views" },
    ],
    hotels: [
      { name: "Beachfront & Pool Resorts", category: "3★ – 5★ Resorts", location: "Calangute, Candolim, Benaulim & Colva", meal_plan: "Breakfast (CP) or MAP", facilities: ["Swimming pool", "Beach proximity", "Group event venues"], image_url: P.custom, note: "Verified resort availability confirmed upon enquiry." },
    ],
    season_info: {
      best_months: "November – February",
      peak_season: "Mid-December – early January (Festive New Year)",
      off_season: "June – September monsoon offers serene resorts & lush coastal hills",
      weather_summary: "Warm tropical sunshine with breezy evenings from autumn through winter.",
      temperature_range: "20°C – 32°C (Winter) | 25°C – 35°C (Summer)",
      recommended_duration: "3–5 Days",
      seasons: [
        { name: "Peak Beach Season", months: "Nov – Feb", temp: "20°C – 31°C", note: "Calm seas, open water sports, and vibrant evening dining." },
        { name: "Green Monsoon", months: "Jun – Sep", temp: "24°C – 29°C", note: "Quiet luxury resort stays and lush Dudhsagar waterfalls." },
      ],
    },
    travel_info: {
      ...INDIA_TRAVEL_DEFAULTS,
      local_transport: "Private AC cabs, coaches directly from Latur, or airport/station transfers to resorts.",
      language: "Konkani, Marathi, Hindi & English.",
      customs: "Respect beach safety flags and local village serenity.",
      tips: ["Pre-book festive December dates well in advance.", "Choose South Goa for calm family stays and North Goa for vibrant cafés."],
    },
    faqs: [
      { question: "Can we arrange AC bus or SUV travel directly from Latur to Goa?", answer: "Yes, we regularly organize comfortable road transfers directly from Latur for families, friends, and corporate groups." },
    ],
  },

  "leh-ladakh": {
    overview_extended:
      "A high-altitude dreamscape of luminous cobalt lakes, fluttering prayer flags, stark mountain passes, and centuries-old Buddhist monasteries. Properly acclimatized itineraries are essential—our Ladakh tours dedicate Day 1 to calm rest in Leh and include oxygen cylinder support inside tour vehicles.",
    seo_title: "Leh Ladakh Tour Packages | Pangong Lake, Nubra Valley & Khardung La | COME ON HOLIDAYS",
    seo_description: "Discover well-acclimatized Leh Ladakh holiday packages covering Pangong Tso, Nubra Valley, Khardung La Pass, and ancient monasteries.",
    map_coords: [77.58, 34.15],
    related_slugs: ["kashmir", "manali", "himachal-pradesh"],
    attractions: [
      { name: "Pangong Tso Lake", location: "Indo-Tibetan Border", description: "High-altitude saltwater lake famous for ever-shifting shades of turquoise, cobalt, and indigo.", why_visit: "Unrivalled sunrise views over silent Himalayan mirrors.", image_url: P.ladakh, coords: [78.66, 33.76] },
      { name: "Khardung La Pass", location: "North of Leh", description: "Dramatic high-altitude mountain pass gateway linking Leh to Nubra Valley.", why_visit: "Iconic milestone with breathtaking snow panoramas.", image_url: P.manali, coords: [77.6, 34.28] },
      { name: "Nubra Valley & Hunder Dunes", location: "Shyok River Basin", description: "Surreal silver sand dunes framed by snowy peaks and towering Diskit Monastery.", why_visit: "Contrast of cold desert dunes beside alpine rivers.", image_url: P.ladakh, coords: [77.49, 34.58] },
      { name: "Shanti Stupa & Thiksey", location: "Leh", description: "White-domed peace stupa and tiered cliffside monastery glowing at sunset.", why_visit: "Spiritual calm and sweeping Leh valley panoramas.", image_url: P.uttarakhand, coords: [77.57, 34.17] },
    ],
    gallery: [
      { url: P.ladakh, alt: "Pangong Lake Ladakh", caption: "Electric blues of Pangong Tso" },
      { url: P.manali, alt: "High mountain road", caption: "Dramatic Himalayan passes" },
    ],
    hotels: [
      { name: "Heated Leh Hotels & Deluxe Camps", category: "3★ – Deluxe Eco-Camps", location: "Leh, Nubra Valley & Pangong", meal_plan: "Breakfast & Dinner (MAP)", facilities: ["Backup oxygen in vehicles", "Inner Line Permits", "Warm regional meals"], image_url: P.corporate, note: "Camp comforts & room categories confirmed inside quotation." },
    ],
    season_info: {
      best_months: "May – September",
      peak_season: "June – August (Clear high passes)",
      off_season: "October – April brings extreme cold and seasonal road closures",
      weather_summary: "Intense sunlit alpine days paired with crisp cold nights even in summer.",
      temperature_range: "5°C – 24°C (Summer) | Below -10°C (Winter)",
      recommended_duration: "6–8 Days",
      seasons: [
        { name: "Summer Clear Skies", months: "May – Sep", temp: "5°C – 24°C", note: "Prime touring season with open passes and accessible lakes." },
        { name: "Early Autumn", months: "Late Sep – Oct", temp: "-2°C – 15°C", note: "Golden poplar trees and tranquil quieter monasteries." },
      ],
    },
    travel_info: {
      ...INDIA_TRAVEL_DEFAULTS,
      local_transport: "Dedicated SUV / Tempo Traveller with experienced mountain drivers. Inner Line Permits arranged.",
      language: "Ladakhi, Hindi & English.",
      customs: "Walk clockwise around stupas & prayer wheels; avoid photography inside restricted shrine rooms.",
      tips: ["Rest strictly on Day 1 for safe acclimatization and hydrate continuously.", "Carry postpaid SIM (BSNL/Airtel/Jio postpaid).", "Pack sunglasses, sunscreen, lip balm, and thermal layers."],
    },
    faqs: [
      { question: "How do you prevent altitude sickness?", answer: "Our itineraries keep Day 1 strictly for rest in Leh, avoid rushing passes, and carry backup oxygen support in vehicles." },
    ],
  },

  uttarakhand: {
    overview_extended:
      "Land of tranquil emerald lakes, sacred Himalayan rivers, misty colonial hill stations, and Jim Corbett's sal-forest safaris—Uttarakhand offers deeply restoring journeys suited for families, spiritual travellers, and senior citizens alike.",
    seo_title: "Uttarakhand Tour Packages | Nainital, Mussoorie, Rishikesh & Corbett | COME ON HOLIDAYS",
    seo_description: "Plan peaceful Uttarakhand holidays covering Nainital Lake, Jim Corbett safari, Mussoorie hills, Haridwar, and Rishikesh Ganga Aarti.",
    map_coords: [79.01, 30.07],
    related_slugs: ["himachal-pradesh", "manali", "kashmir"],
    attractions: [
      { name: "Nainital Lake & Mall Road", location: "Kumaon", description: "Pear-shaped emerald mountain lake cradled by wooded hills and charming lakeside walks.", why_visit: "Relaxed boating and pleasant summer climate.", image_url: P.uttarakhand, coords: [79.46, 29.39] },
      { name: "Rishikesh Ganga Aarti", location: "Garhwal", description: "Glowing evening lamps, sacred chants, and serene riverbanks framing suspension bridges.", why_visit: "Moving spiritual and peaceful mountain setting.", image_url: P.himachal, coords: [78.27, 30.09] },
      { name: "Jim Corbett National Park", location: "Ramnagar", description: "India's oldest national park spanning riverine grasslands and dense sal forests.", why_visit: "Exciting guided jeep safaris for families and wildlife lovers.", image_url: P.africa, coords: [78.77, 29.53] },
      { name: "Mussoorie Ridge", location: "Dehradun", description: "Queen of the Hills overlooking shimmering Doon Valley lights and misty Himalayan ridges.", why_visit: "Classic scenic getaway with gentle viewpoints.", image_url: P.manali, coords: [78.07, 30.46] },
    ],
    gallery: [
      { url: P.uttarakhand, alt: "Uttarakhand mountain view", caption: "Sacred Himalayan foothills" },
      { url: P.himachal, alt: "Forested valley", caption: "Tranquil pine horizons" },
    ],
    hotels: [
      { name: "Lake-View & Forest Resorts", category: "3★ – 4★ Equivalent", location: "Nainital, Mussoorie & Corbett", meal_plan: "Breakfast & Dinner (MAP)", facilities: ["Nature settings", "Vegetarian dining", "Family comfort"], image_url: P.custom, note: "Verified hotels confirmed on quotation." },
    ],
    season_info: {
      best_months: "March – June & September – November",
      peak_season: "April – June (Summer escapes) & October festive period",
      off_season: "Heavy monsoon affects upper hill roads; lower Corbett stays lush",
      weather_summary: "Crisp pleasant hill weather most of the year with cool mountain mornings.",
      temperature_range: "5°C – 18°C (Winter) | 15°C – 28°C (Summer)",
      recommended_duration: "5–7 Days",
      seasons: [
        { name: "Spring & Summer", months: "Mar – Jun", temp: "15°C – 28°C", note: "Prime family vacation and rafting/sightseeing season." },
        { name: "Autumn Clarity", months: "Sep – Nov", temp: "12°C – 24°C", note: "Clear Himalayan peaks and comfortable safari openings." },
      ],
    },
    travel_info: {
      ...INDIA_TRAVEL_DEFAULTS,
      local_transport: "Private AC vehicle from Delhi / Dehradun / Kathgodam stations.",
      language: "Hindi, Garhwali, Kumaoni & English.",
      customs: "Maintain reverence and strictly vegetarian dining expectations in Haridwar & Rishikesh.",
      tips: ["Advance permits are essential for Jim Corbett safari zones.", "Pack light woollens for pleasant evening breezes."],
    },
    faqs: [
      { question: "Can we combine Rishikesh with Haridwar and Mussoorie?", answer: "Yes, a 5-day Haridwar–Rishikesh–Mussoorie itinerary is ideal for families and senior travellers." },
    ],
  },

  andaman: {
    overview_extended:
      "Suspended in the crystalline Bay of Bengal, the Andaman Islands pair powdery white beaches like Radhanagar with thriving coral gardens, serene island resorts, and poignant Indian history at Cellular Jail.",
    seo_title: "Andaman Tour Packages | Havelock, Neil Island & Radhanagar Beach | COME ON HOLIDAYS",
    seo_description: "Book curated Andaman & Nicobar island holidays featuring Port Blair, Havelock Island, Radhanagar Beach, Neil Island, and coral snorkelling.",
    map_coords: [92.73, 11.62],
    related_slugs: ["maldives", "kerala", "goa"],
    attractions: [
      { name: "Radhanagar Beach", location: "Havelock (Swaraj Dweep)", description: "Broad arc of silky white sand bordering turquoise waves and tropical forest.", why_visit: "Widely cherished for glowing island sunsets.", image_url: P.andaman, coords: [92.95, 11.98] },
      { name: "Elephant Beach Reefs", location: "Havelock Island", description: "Calm coral shallows brimming with reef fish and easy water activities.", why_visit: "Accessible snorkelling and glass-bottom boat rides.", image_url: P.palawan, coords: [92.94, 12.01] },
      { name: "Neil Island (Shaheed Dweep)", location: "Ritchie's Archipelago", description: "Laid-back coral island known for Natural Bridge rock formations and Bharatpur lagoon.", why_visit: "Unhurried tropical tranquility.", image_url: P.andaman, coords: [93.04, 11.84] },
      { name: "Cellular Jail Light Show", location: "Port Blair", description: "Moving historic memorial recounting India's freedom struggle.", why_visit: "Meaningful evening cultural highlight.", image_url: P.goa, coords: [92.75, 11.67] },
    ],
    gallery: [
      { url: P.andaman, alt: "Andaman turquoise shore", caption: "Crystal waters of the Andamans" },
      { url: P.palawan, alt: "Island coastline", caption: "Calm tropical lagoons" },
    ],
    hotels: [
      { name: "Island Beach Resorts", category: "3★ – 5★ Island Stays", location: "Port Blair, Havelock & Neil Island", meal_plan: "Breakfast (CP) or MAP", facilities: ["Pool & garden access", "Inter-island ferry transfers", "Honeymoon setups"], image_url: P.custom, note: "Verified island resorts confirmed on quotation." },
    ],
    season_info: {
      best_months: "October – May",
      peak_season: "November – March (Calm dry seas)",
      off_season: "June – September brings tropical rains and occasional ferry schedule shifts",
      weather_summary: "Warm sunlit island weather with clear underwater visibility in winter and spring.",
      temperature_range: "23°C – 32°C year-round",
      recommended_duration: "5–6 Days",
      seasons: [
        { name: "Prime Dry Season", months: "Oct – May", temp: "24°C – 31°C", note: "Ideal ferry connections, calm lagoons, and snorkelling." },
      ],
    },
    travel_info: {
      ...INDIA_TRAVEL_DEFAULTS,
      local_transport: "Private cabs on islands + high-speed private ferries (Makruzz / Nautika) connecting Port Blair, Havelock & Neil.",
      language: "Hindi, Bengali, Tamil & English.",
      customs: "Do not collect coral or shells; help protect fragile reef ecosystems.",
      tips: ["Pre-book private inter-island ferries well in advance.", "Mobile connectivity can be limited on outer islands—offline maps help."],
    },
    faqs: [
      { question: "Is scuba diving possible for non-swimmers?", answer: "Yes, certified introductory dives with 1-on-1 instructors are available at Havelock for beginners." },
    ],
  },

  meghalaya: {
    overview_extended:
      "Home to living root bridges hand-guided over centuries, dramatic canyon waterfalls in Cherrapunji, and the mirror-clear Umngot River at Dawki, Meghalaya reveals North East India at its most pristine and soulful.",
    seo_title: "Meghalaya Tour Packages | Shillong, Cherrapunji & Dawki | COME ON HOLIDAYS",
    seo_description: "Explore Meghalaya and North East India holidays covering Shillong, Cherrapunji waterfalls, Dawki crystal river, and Mawlynnong village.",
    map_coords: [91.89, 25.57],
    related_slugs: ["kashmir", "kerala", "uttarakhand"],
    attractions: [
      { name: "Dawki Umngot River", location: "West Jaintia Hills", description: "Remarkably transparent river where boats appear suspended mid-air above smooth pebbles.", why_visit: "Iconic serene boating highlight.", image_url: P.meghalaya, coords: [92.02, 25.19] },
      { name: "Nohkalikai & Seven Sisters Falls", location: "Cherrapunji (Sohra)", description: "Dramatic plunge waterfalls tumbling over sheer misty limestone plateaus.", why_visit: "Spectacular monsoon and post-monsoon drama.", image_url: P.meghalaya, coords: [91.69, 25.27] },
      { name: "Living Root Bridges", location: "Mawlynnong / Nongriat", description: "Bio-engineered rubber-tree root walkways crafted patiently by Khasi communities.", why_visit: "One of India's most extraordinary natural wonders.", image_url: P.kerala, coords: [91.91, 25.2] },
      { name: "Umiam Lake & Shillong", location: "Shillong", description: "Pine-framed reservoir gateway to Meghalaya's charming music-loving hill capital.", why_visit: "Welcoming cafés, lakes, and scenic drives.", image_url: P.himachal, coords: [91.89, 25.66] },
    ],
    gallery: [
      { url: P.meghalaya, alt: "Meghalaya waterfall", caption: "Cascading waterfalls of Sohra" },
      { url: P.kerala, alt: "Lush green waterways", caption: "Emerald North East valleys" },
    ],
    hotels: [
      { name: "Boutique Hill Lodges & Eco Stays", category: "3★ – Boutique Nature Stays", location: "Shillong & Cherrapunji", meal_plan: "Breakfast (CP) or MAP", facilities: ["Scenic views", "Warm hospitality", "Parking"], image_url: P.corporate, note: "Verified properties shared inside formal quote." },
    ],
    season_info: {
      best_months: "October – April",
      peak_season: "November – March (Crystal clarity at Dawki River)",
      off_season: "May – September monsoon brings thunderous waterfalls and heavy mists",
      weather_summary: "Cool pleasant hill days with lush mist and clear dry winters ideal for boating.",
      temperature_range: "8°C – 22°C (Winter) | 16°C – 26°C (Summer)",
      recommended_duration: "5–6 Days",
      seasons: [
        { name: "Crystal River Season", months: "Oct – Apr", temp: "10°C – 22°C", note: "Clear sunny vistas and transparent Dawki waters." },
        { name: "Waterfall Peak", months: "Jun – Sep", temp: "17°C – 24°C", note: "Mist-veiled dramatic waterfalls across Cherrapunji." },
      ],
    },
    travel_info: {
      ...INDIA_TRAVEL_DEFAULTS,
      local_transport: "Private AC SUV/Innova/Tempo Traveller from Guwahati Airport or Railway Station.",
      language: "Khasi, Garo, English & Hindi.",
      customs: "Meghalaya prides itself on cleanliness (especially Mawlynnong)—use designated bins and respect village paths.",
      tips: ["Wear grippy walking shoes for damp stone steps at waterfalls and root bridges.", "Pack a light rain jacket regardless of the month."],
    },
    faqs: [
      { question: "Can we combine Meghalaya with Kaziranga National Park?", answer: "Yes, adding 2 nights in Kaziranga makes a rewarding 7–8 day North East wildlife and waterfall circuit." },
    ],
  },

  europe: {
    overview_extended:
      "Unite Europe's timeless capitals and Alpine marvels inside one thoughtfully paced holiday—pairing Paris's grand boulevards, Dutch windmill canals, Brussels' gilded squares, Germany's Black Forest, Switzerland's snow-crowned peaks, and Italy's romantic Venetian lagoons with dedicated Indian meal and visa guidance from Latur.",
    seo_title: "Europe Tour Packages from India & Latur | Paris, Switzerland & Italy | COME ON HOLIDAYS",
    seo_description: "Explore curated multi-country Europe holiday packages covering France, Switzerland, Italy, Belgium, Netherlands & UK with visa guidance from Latur.",
    map_coords: [9.0, 48.0],
    related_slugs: ["switzerland", "dubai", "japan"],
    attractions: [
      { name: "Eiffel Tower & Seine Cruise", location: "Paris, France", description: "Paris's timeless iron landmark paired with a serene sunset river glide beneath historic bridges.", why_visit: "Unmistakable European highlight.", image_url: P.paris, coords: [2.29, 48.86] },
      { name: "Mt. Titlis & Lucerne", location: "Switzerland", description: "Rotair revolving cable car rising into year-round snow beside sparkling Lake Lucerne.", why_visit: "Signature Alpine day for Indian families.", image_url: P.switzerland, coords: [8.44, 46.77] },
      { name: "Venice Grand Canal", location: "Italy", description: "Historic lagoon island lined with palaces, arched bridges, and St. Mark's Square.", why_visit: "Car-free timeless romance and artisan glassmaking.", image_url: P.italy, coords: [12.33, 45.44] },
      { name: "London Thames Icons", location: "United Kingdom (Add-on)", description: "Big Ben, Westminster Bridge, Tower Bridge, and royal parks.", why_visit: "Ideal pre/post extension with UK visitor visa.", image_url: P.london, coords: [-0.12, 51.5] },
    ],
    gallery: [
      { url: P.europe, alt: "Europe city panorama", caption: "Timeless boulevards across Europe" },
      { url: P.paris, alt: "Eiffel Tower Paris", caption: "Paris golden-hour charm" },
      { url: P.italy, alt: "Venice Grand Canal", caption: "Venetian island waterways" },
      { url: P.london, alt: "London skyline", caption: "Historic Thames icons" },
    ],
    hotels: [
      { name: "International Standard City Hotels", category: "3★ – 4★ Equivalent", location: "Paris, Amsterdam, Central Switzerland & Venice Area", meal_plan: "Daily Breakfast (Indian/Veg dinners optional)", facilities: ["Coach access", "Elevator access", "Wi-Fi"], image_url: P.corporate, note: "Final confirmed hotel list provided with your official quote." },
    ],
    season_info: {
      best_months: "April – October",
      peak_season: "May – August (Long daylight hours & family school holidays)",
      off_season: "November – March offers festive Christmas markets & winter Alpine beauty",
      weather_summary: "Crisp pleasant spring/autumn days and bright sunny summers stretching past 9 PM.",
      temperature_range: "12°C – 26°C (Spring–Autumn) | 0°C – 10°C (Winter)",
      recommended_duration: "10–15 Days",
      seasons: [
        { name: "Spring Bloom", months: "Apr – May", temp: "10°C – 20°C", note: "Tulip season at Keukenhof and gentle crowds." },
        { name: "Golden Summer", months: "Jun – Aug", temp: "16°C – 27°C", note: "Peak sightseeing with long sunlit evenings." },
        { name: "Crisp Autumn", months: "Sep – Oct", temp: "10°C – 19°C", note: "Warm golden foliage and comfortable city walking." },
      ],
    },
    travel_info: {
      visa: "Schengen tourist visa required for continental Europe (separate UK visa required for London). Verify latest appointment rules before booking.",
      passport: "Valid passport with at least 6 months validity beyond return date and blank pages.",
      currency: "Euro (EUR €) across France, Italy, Belgium, Netherlands & Germany; Swiss Franc (CHF) in Switzerland; GBP (£) in UK.",
      local_transport: "Private luxury touring coach on group tours or Eurail / Swiss Pass for customized rail itineraries.",
      language: "French, German, Italian, Dutch & English widely understood in tourist districts.",
      customs: "Keep copies of passport/insurance while exploring; watch personal belongings in crowded plazas.",
      tips: ["Carry a universal European travel adapter.", "Apply for Schengen visa early during peak April–June demand."],
      insurance: "Mandatory travel medical insurance meeting Schengen minimum coverage requirements (arranged on request).",
    },
    faqs: [
      { question: "Can vegetarian or Jain meals be arranged on Europe tours?", answer: "Yes, vegetarian and Jain preferences are coordinated in advance with Indian restaurants along key touring routes." },
    ],
  },

  switzerland: {
    image_url: P.swissHero,
    overview_extended:
      "Postcard precision meets wild Alpine grandeur in Switzerland. Glide over mirror-calm lakes in Lucerne, ascend eternal snow aboard the Rotair revolving gondola at Mt. Titlis, experience the high-altitude rail journey to Jungfraujoch, and unwind amidst waterfall-draped Interlaken and Lauterbrunnen valleys—crafted seamlessly for Indian families and honeymooners.",
    seo_title: "Switzerland Tour Packages from India & Latur | Interlaken, Lucerne & Mt. Titlis | COME ON HOLIDAYS",
    seo_description: "Plan unforgettable Switzerland holidays covering Zurich, Lucerne, Interlaken, Mt. Titlis, Jungfraujoch & Lake Geneva with visa guidance from Latur.",
    map_coords: [8.23, 46.82],
    related_slugs: ["europe", "dubai", "japan"],
    attractions: [
      { name: "Interlaken & Lauterbrunnen", location: "Bernese Oberland", description: "Resort town nestled between turquoise Lakes Thun & Brienz beside dramatic cliffside waterfalls.", why_visit: "Gateway to Europe's highest scenic mountain excursions.", image_url: P.swissHero, coords: [7.86, 46.69] },
      { name: "Lucerne & Chapel Bridge", location: "Central Switzerland", description: "Medieval covered wooden bridge, Lion Monument, and shimmering lake framed by Mt. Pilatus.", why_visit: "Walkable fairytale lakeside charm.", image_url: P.switzerland, coords: [8.31, 47.05] },
      { name: "Jungfraujoch — Top of Europe", location: "3,454 m Elevation", description: "Iconic mountain railway ascending past rock tunnels to sweeping Aletsch Glacier terraces.", why_visit: "Once-in-a-lifetime high-Alpine panorama.", image_url: P.switzerland, coords: [7.98, 46.55] },
      { name: "Mount Titlis & Cliff Walk", location: "Engelberg", description: "World's first revolving cable car carrying travellers into year-round snowfields and glacier cave.", why_visit: "Guaranteed snow atmosphere and exhilarating views.", image_url: P.swissHero, coords: [8.44, 46.77] },
      { name: "Lake Geneva & Rhine Falls", location: "West & North Switzerland", description: "Cosmopolitan lakeside promenades and Europe's mightiest roaring waterfall near Schaffhausen.", why_visit: "Effortless blend of dramatic water power and elegance.", image_url: P.coastHero, coords: [6.15, 46.2] },
    ],
    gallery: [
      { url: P.swissHero, alt: "Golden hour Swiss Alps and turquoise lake", caption: "Alpine peaks at golden hour" },
      { url: P.switzerland, alt: "Swiss mountain valley village", caption: "Scenic lakeside Swiss towns" },
      { url: P.europe, alt: "European architecture", caption: "Seamless rail links to Paris & Italy" },
    ],
    hotels: [
      { name: "Lakeside & Alpine Comfort Hotels", category: "3★ – 4★ Swiss Standard", location: "Lucerne, Interlaken & Zurich", meal_plan: "Daily Buffet Breakfast (Indian dining tips included)", facilities: ["Scenic proximity", "Rail station access", "Family rooms on request"], image_url: P.corporate, note: "Confirmed hotel list shared inside your personalized quote." },
    ],
    season_info: {
      best_months: "April – October (Snow Sports & Winter Markets: December – February)",
      peak_season: "May – August (Clear mountain peaks & emerald lakes)",
      off_season: "November offers peaceful alpine towns and lower seasonal rates",
      weather_summary: "Crisp fresh mountain air year-round; snow stays permanently atop Mt. Titlis & Jungfraujoch.",
      temperature_range: "-2°C – 6°C (Winter) | 14°C – 24°C (Summer)",
      recommended_duration: "6–8 Days",
      seasons: [
        { name: "Spring Clarity", months: "Apr – May", temp: "8°C – 17°C", note: "Snow-dusted peaks beside blooming alpine meadows." },
        { name: "Peak Summer", months: "Jun – Aug", temp: "14°C – 24°C", note: "Best lake cruising, green valleys & extended daylight." },
        { name: "Golden Autumn", months: "Sep – Oct", temp: "8°C – 16°C", note: "Crisp visibility and glowing larch forests." },
        { name: "Winter Wonderland", months: "Dec – Feb", temp: "-2°C – 5°C", note: "Snow-blanketed villages & scenic winter trains." },
      ],
    },
    travel_info: {
      visa: "Schengen tourist visa required for Indian passport holders. Always verify latest VFS checklist before scheduling.",
      passport: "Valid passport with minimum 6 months remaining validity from return date.",
      currency: "Swiss Franc (CHF). Cards and contactless payments are accepted nearly everywhere.",
      local_transport: "Swiss Travel Pass covers scenic trains, lake boats, and city buses seamlessly—or choose private chauffeur transfers.",
      language: "German, French, Italian & Romansh; English widely spoken in travel hubs.",
      customs: "Punctuality is cherished—arrive a few minutes early for scenic rail connections.",
      tips: ["Pack a warm jacket and sunglasses even in July for high-altitude peaks.", "Check mountain webcams before ascending Jungfraujoch for clear skies."],
      insurance: "Mandatory Schengen travel medical insurance (arranged on request).",
    },
    faqs: [
      { question: "Should we choose Swiss Travel Pass or private cab?", answer: "Swiss Travel Pass offers unmatched panoramic rail & lake cruise value for couples and small families; private transfers suit large multi-generational groups." },
      { question: "Can we combine Switzerland with Paris?", answer: "Yes! A 9–10 day Paris & Switzerland combination via TGV high-speed rail is our most loved international escape." },
    ],
  },

  dubai: {
    image_url: P.dubaiHero,
    overview_extended:
      "Rising seamlessly between serene Arabian Gulf shores and shimmering golden desert dunes, Dubai pairs record-breaking architectural icons with thrilling family entertainment, evening marina cruises, and world-class shopping. Short direct flights from Mumbai, Pune, and Hyderabad make it one of the most convenient international escapes from Latur.",
    seo_title: "Dubai Tour Packages from Latur & India | Burj Khalifa, Desert Safari & Marina | COME ON HOLIDAYS",
    seo_description: "Plan unforgettable Dubai holidays featuring Burj Khalifa, Palm Jumeirah, Dubai Marina Dhow Cruise, Desert Safari, Dubai Mall & Abu Dhabi.",
    map_coords: [55.27, 25.2],
    related_slugs: ["singapore", "maldives", "europe"],
    attractions: [
      { name: "Burj Khalifa", location: "Downtown Dubai", description: "World's tallest tower offering breathtaking 360° observation deck panoramas over city & sea.", why_visit: "Iconic sunset-to-twilight skyline experience.", image_url: P.dubaiHero, coords: [55.27, 25.2] },
      { name: "Palm Jumeirah", location: "Dubai Coast", description: "Architectural palm-shaped island lined with luxury beachfront resorts and boardwalk views.", why_visit: "Sweeping monorail and skyline photography.", image_url: P.dubai, coords: [55.14, 25.11] },
      { name: "Dubai Marina", location: "New Dubai", description: "Glittering canal district framed by yachts, cafés, and illuminated waterfront towers.", why_visit: "Relaxing evening Dhow Cruise with dinner.", image_url: P.dubaiHero, coords: [55.14, 25.08] },
      { name: "Red Dunes Desert Safari", location: "Arabian Desert", description: "4x4 dune bashing across golden sands concluding with camel rides, cultural shows & BBQ dinner.", why_visit: "Unforgettable contrast to Dubai's urban skyline.", image_url: P.dubai, coords: [55.66, 24.98] },
      { name: "Dubai Mall & Fountain", location: "Downtown Dubai", description: "Vast shopping & dining wonderland featuring the Dubai Aquarium and choreographed dancing fountains.", why_visit: "Evening entertainment suited for every age group.", image_url: P.dubaiHero, coords: [55.28, 25.2] },
    ],
    gallery: [
      { url: P.dubaiHero, alt: "Burj Khalifa Dubai skyline at golden hour", caption: "Burj Khalifa glowing at twilight" },
      { url: P.dubai, alt: "Dubai skyscrapers at sunset", caption: "Architectural icons of Downtown Dubai" },
    ],
    hotels: [
      { name: "Central City & Marina Hotels", category: "3★ – 5★ Options", location: "Bur Dubai, Deira, Downtown & Marina", meal_plan: "Daily Breakfast (CP)", facilities: ["Rooftop pools", "Metro access", "Indian dining nearby"], image_url: P.corporate, note: "Tourism Dirham fee payable locally per room/night; confirmed properties shared in quote." },
    ],
    season_info: {
      best_months: "October – April",
      peak_season: "November – March (Outdoor attractions, Miracle Garden & Global Village)",
      off_season: "May – September offers hot outdoor afternoons ideal for indoor attractions & value luxury hotels",
      weather_summary: "Crisp sunlit winter evenings perfect for outdoor promenades and desert camps.",
      temperature_range: "16°C – 26°C (Winter) | 30°C – 42°C (Summer)",
      recommended_duration: "4–6 Days",
      seasons: [
        { name: "Prime Winter", months: "Nov – Mar", temp: "16°C – 27°C", note: "Ideal temperatures for Miracle Garden, Desert Safari & beaches." },
        { name: "Shoulder Months", months: "Apr & Oct", temp: "24°C – 35°C", note: "Warm sunny days and attractive resort values." },
      ],
    },
    travel_info: {
      visa: "UAE tourist e-visa required for Indian citizens (verify current eligibility rules & documentation timelines before booking).",
      passport: "Passport valid for minimum 6 months from date of entry.",
      currency: "UAE Dirham (AED). International cards & Forex cards accepted widely.",
      local_transport: "Private airport/tour transfers, Dubai Metro, taxis & Careem/Uber.",
      language: "Arabic official; English & Hindi spoken everywhere.",
      customs: "Respect modest dress when visiting mosques (e.g., Sheikh Zayed Grand Mosque in Abu Dhabi) and avoid public photography of locals without consent.",
      tips: ["Pre-book Burj Khalifa sunset slots early.", "Carry a light shawl for crisp air-conditioned malls and desert nights."],
      insurance: "Travel insurance strongly recommended (arranged on request).",
    },
    faqs: [
      { question: "Can we include Abu Dhabi in a 5-day Dubai trip?", answer: "Yes! Dedicate Day 4 to a comfortable full-day excursion visiting Sheikh Zayed Grand Mosque and Yas Island." },
    ],
  },

  singapore: {
    overview_extended:
      "Immaculately green, ultra-safe, and brimming with futuristic wonder, Singapore delights families, kids, and seniors alike. Walk beneath glowing Supertrees at Gardens by the Bay, enjoy thrilling rides at Universal Studios, explore Sentosa Island, and glide through nocturnal wildlife habitats at Night Safari.",
    seo_title: "Singapore Tour Packages from Latur & India | Sentosa, Universal Studios & Gardens by the Bay | COME ON HOLIDAYS",
    seo_description: "Book family-friendly Singapore holiday packages with Universal Studios, Gardens by the Bay, Sentosa Island, Night Safari & visa guidance.",
    map_coords: [103.82, 1.35],
    related_slugs: ["malaysia", "bali", "dubai"],
    attractions: [
      { name: "Gardens by the Bay", location: "Marina Bay", description: "Biodome Cloud Forest waterfall, vibrant Flower Dome, and illuminated evening Supertree light show.", why_visit: "Iconic fusion of nature and futuristic architecture.", image_url: P.singapore, coords: [103.86, 1.28] },
      { name: "Universal Studios Singapore", location: "Sentosa Island", description: "World-class movie-themed roller coasters, shows, and family entertainment zones.", why_visit: "Unforgettable full day for families and kids.", image_url: P.singapore, coords: [103.82, 1.25] },
      { name: "Night Safari", location: "Mandai", description: "Nocturnal wildlife park explored aboard open-sided trams and serene walking trails.", why_visit: "Unique evening experience found nowhere else.", image_url: P.africa, coords: [103.79, 1.4] },
      { name: "Jewel Changi Rain Vortex", location: "Changi Airport", description: "Soaring indoor waterfall encircled by lush multi-story terraced forest gardens.", why_visit: "Effortless highlight before departing home.", image_url: P.malaysia, coords: [103.99, 1.36] },
    ],
    gallery: [
      { url: P.singapore, alt: "Singapore Marina Bay skyline", caption: "Illuminated Marina Bay waterfront" },
      { url: P.malaysia, alt: "Modern Southeast Asian skyline", caption: "Easy twin-city pairing with Malaysia" },
    ],
    hotels: [
      { name: "Family-Friendly City Hotels", category: "3★ – 4★ Equivalent", location: "Orchard, Little India & Clarke Quay", meal_plan: "Daily Breakfast (CP)", facilities: ["Transit proximity", "Indian dining nearby", "Connecting rooms on request"], image_url: P.corporate, note: "Verified hotels confirmed inside formal quote." },
    ],
    season_info: {
      best_months: "Year-round (Driest: February – April)",
      peak_season: "May – June (Indian school vacations) & December",
      off_season: "Brief tropical showers occur year-round; indoor attractions remain comfortable",
      weather_summary: "Warm tropical warmth year-round cooled by sea breezes and immaculate indoor transit.",
      temperature_range: "25°C – 32°C year-round",
      recommended_duration: "4–6 Days",
      seasons: [
        { name: "Dry Peak", months: "Feb – Apr", temp: "26°C – 32°C", note: "Bright clear skies ideal for Sentosa & Marina Bay." },
        { name: "Tropical Green", months: "May – Jan", temp: "25°C – 31°C", note: "Short refreshing afternoon showers; great year-round appeal." },
      ],
    },
    travel_info: {
      visa: "Singapore tourist e-visa required for Indian citizens (complete SG Arrival Card online within 3 days before arrival). Verify latest official guidance.",
      passport: "Valid passport with minimum 6 months remaining validity.",
      currency: "Singapore Dollar (SGD). Contactless cards accepted virtually everywhere.",
      local_transport: "Private coach/transfers, immaculate MRT rail network, and Grab rides.",
      language: "English spoken universally alongside Mandarin, Malay & Tamil.",
      customs: "Strictly observe cleanliness rules (no littering, no eating/drinking on MRT).",
      tips: ["Check ride height limits in advance for younger children at Universal Studios.", "Carry a light umbrella for brief tropical showers."],
      insurance: "Recommended for peace of mind during international family travel.",
    },
    faqs: [
      { question: "Can we pair Singapore with Malaysia?", answer: "Yes, a 7-day Singapore & Kuala Lumpur holiday is a perennial favorite for families from Latur." },
    ],
  },

  bali: {
    image_url: P.baliHero,
    overview_extended:
      "Bali enchants every traveller with its effortless blend of terraced emerald rice fields in Ubud, dramatic cliffside ocean temples, warm Hindu hospitality, and serene private pool villas. Whether celebrating a romantic honeymoon or enjoying a relaxed family holiday, every day balances calm nature with memorable island discovery.",
    seo_title: "Bali Tour Packages from Latur & India | Ubud, Nusa Penida & Private Villas | COME ON HOLIDAYS",
    seo_description: "Discover tailored Bali holiday packages covering Ubud rice terraces, private pool villas, Tanah Lot, Uluwatu Temple & Nusa Penida island tours.",
    map_coords: [115.18, -8.4],
    related_slugs: ["thailand", "maldives", "singapore"],
    attractions: [
      { name: "Uluwatu Cliff Temple", location: "Bukit Peninsula", description: "Dramatic sea-cliff Hindu sanctuary famed for flaming sunsets and evening Kecak fire dances.", why_visit: "Unforgettable ocean-cliff golden hour.", image_url: P.baliHero, coords: [115.09, -8.83] },
      { name: "Tegallalang Rice Terraces", location: "Ubud", description: "Sculpted emerald valleys dotted with swaying palms, scenic cafés, and jungle swings.", why_visit: "Iconic serene cultural landscape.", image_url: P.bali, coords: [115.28, -8.43] },
      { name: "Nusa Penida Island", location: "Southeast Coast", description: "Raw limestone sea cliffs, Kelingking ridge viewpoint, and clear turquoise coves.", why_visit: "Dramatic full-day island boat adventure.", image_url: P.palawan, coords: [115.54, -8.73] },
      { name: "Tanah Lot Sea Temple", location: "Tabanan", description: "Revered pilgrimage shrine perched gracefully atop an ocean-swept rock formation.", why_visit: "Classic silhouette against glowing twilight waves.", image_url: P.baliHero, coords: [115.09, -8.62] },
    ],
    gallery: [
      { url: P.baliHero, alt: "Bali cliffs and turquoise ocean at sunset", caption: "Golden hour along Bali's limestone coast" },
      { url: P.bali, alt: "Bali temple and jungle", caption: "Sacred serenity across Ubud" },
      { url: P.honeymoon, alt: "Romantic tropical escape", caption: "Private pool villa experiences" },
    ],
    hotels: [
      { name: "Beach Resorts & Ubud Pool Villas", category: "4★ Resorts & Private Villas", location: "Seminyak, Kuta & Ubud", meal_plan: "Daily Breakfast (Floating breakfast optional)", facilities: ["Private pool options", "Spa & wellness", "Romantic decor on request"], image_url: P.honeymoon, note: "Exact resort/villa confirmed inside your written quote." },
    ],
    season_info: {
      best_months: "April – October (Dry Season)",
      peak_season: "June – September (Sunny clear ocean skies)",
      off_season: "November – March offers lush green jungles & tranquil resort values",
      weather_summary: "Pleasant warm island sunshine with refreshing highland breezes in Ubud.",
      temperature_range: "24°C – 31°C year-round",
      recommended_duration: "5–7 Days",
      seasons: [
        { name: "Dry Sunny Season", months: "Apr – Oct", temp: "24°C – 30°C", note: "Ideal beach clarity, island trips, and cliff sunsets." },
        { name: "Lush Green Season", months: "Nov – Mar", temp: "24°C – 31°C", note: "Occasional tropical showers & serene villa rates." },
      ],
    },
    travel_info: {
      visa: "Visa on Arrival / e-VOA available for Indian passport holders (verify current fee and Bali Tourist Levy online prior to travel).",
      passport: "Valid passport with minimum 6 months validity from arrival.",
      currency: "Indonesian Rupiah (IDR). Carry modest cash for temple entries & local markets.",
      local_transport: "Private AC car with dedicated English-speaking Balinese driver throughout.",
      language: "Bahasa Indonesia & Balinese; English widely spoken in tourism hubs.",
      customs: "Wear a sarong & sash when entering Hindu temples (usually provided at entrances).",
      tips: ["Split stays between 3 nights beachside and 2 nights Ubud jungle villa.", "Start early for Nusa Penida boat departures."],
      insurance: "Recommended for island boat trips and water activities.",
    },
    faqs: [
      { question: "Are vegetarian and Indian restaurants easy to find in Bali?", answer: "Yes, Seminyak, Kuta, and Ubud all feature abundant Indian, vegetarian, and Jain-friendly dining options." },
    ],
  },

  thailand: {
    overview_extended:
      "Vibrant golden temples, emerald Andaman islands, welcoming hospitality, and lively evening cruises make Thailand one of Asia's most rewarding short-haul international holidays for groups, couples, and families.",
    seo_title: "Thailand Tour Packages | Phuket, Krabi & Bangkok Holidays | COME ON HOLIDAYS",
    seo_description: "Explore Thailand tour packages covering Phi Phi Islands, Krabi, Phuket, Bangkok temples & evening cruises. Request a customized quote.",
    map_coords: [100.5, 13.75],
    related_slugs: ["bali", "vietnam", "malaysia"],
    attractions: [
      { name: "Phi Phi Islands", location: "Phuket / Krabi", description: "Speedboat excursion amid soaring karst cliffs, crystal lagoons, and coral bays.", why_visit: "Iconic Southeast Asian island-hopping highlight.", image_url: P.thailand, coords: [98.78, 7.74] },
      { name: "Grand Palace & River Cruise", location: "Bangkok", description: "Gilded royal spires paired with a serene Chao Phraya dinner cruise.", why_visit: "Rich heritage illuminated at night.", image_url: P.thailand, coords: [100.49, 13.75] },
      { name: "Krabi 4-Island Hopping", location: "Krabi", description: "Turquoise bays, white sandbars, and dramatic limestone formations.", why_visit: "Relaxed family & couple coastal day.", image_url: P.palawan, coords: [98.82, 8.03] },
      { name: "Coral Island", location: "Pattaya", description: "Quick speedboat escape featuring clear shallow waters and coastal activities.", why_visit: "Easy fun add-on for group trips.", image_url: P.andaman, coords: [100.78, 12.93] },
    ],
    gallery: [
      { url: P.thailand, alt: "Thailand turquoise island bay", caption: "Andaman limestone islands" },
      { url: P.palawan, alt: "Tropical coastal water", caption: "Clear coral lagoons" },
    ],
    hotels: [
      { name: "Coastal Resorts & City Hotels", category: "3★ – 4★ Equivalent", location: "Phuket, Krabi & Bangkok", meal_plan: "Daily Breakfast (CP)", facilities: ["Swimming pools", "Central locations", "Group options"], image_url: P.custom, note: "Verified hotel list confirmed on quotation." },
    ],
    season_info: {
      best_months: "November – April",
      peak_season: "December – February (Dry cool seas)",
      off_season: "May – October brings lush greenery and great resort value",
      weather_summary: "Warm tropical sunshine ideal for island cruises during dry winter months.",
      temperature_range: "24°C – 33°C year-round",
      recommended_duration: "5–7 Days",
      seasons: [
        { name: "Prime Dry Season", months: "Nov – Apr", temp: "24°C – 32°C", note: "Calm Andaman seas and sunny beach days." },
        { name: "Green Season", months: "May – Oct", temp: "25°C – 33°C", note: "Fewer crowds and refreshing tropical rains." },
      ],
    },
    travel_info: {
      visa: "Verify the latest India-to-Thailand visa exemption / entry policy & digital arrival card requirements before departure.",
      passport: "Valid passport with minimum 6 months validity.",
      currency: "Thai Baht (THB).",
      local_transport: "Private airport/tour transfers, speedboats for island tours, BTS Skytrain in Bangkok.",
      language: "Thai official; English understood across hotels & attractions.",
      customs: "Cover shoulders and knees inside royal temples; show respect for Thai royal heritage.",
      tips: ["Confirm marine national park fees upfront in your quote.", "Pack reef-safe sunscreen and light breathable clothes."],
      insurance: "Recommended for international trips and boat excursions.",
    },
    faqs: [
      { question: "Should we pick Phuket–Krabi or Bangkok–Pattaya?", answer: "Phuket & Krabi shine for scenic islands and beaches; Bangkok & Pattaya excel for shopping, temples, and quick group getaways." },
    ],
  },

  vietnam: {
    overview_extended:
      "Soaring limestone bays, glowing lantern-lit river towns, dramatic mountain bridges, and warm gracious culture make Vietnam one of the world's fastest-rising holiday stars—balanced seamlessly for families, couples, and curious cultural explorers.",
    seo_title: "Vietnam Tour Packages | Ha Long Bay, Da Nang Golden Bridge & Hoi An | COME ON HOLIDAYS",
    seo_description: "Discover curated Vietnam holidays covering Hanoi, Ha Long Bay cruise, Da Nang Golden Hands Bridge, and Hoi An lantern town.",
    map_coords: [105.85, 21.02],
    related_slugs: ["thailand", "bali", "japan"],
    attractions: [
      { name: "Ha Long Bay Cruise", location: "Quang Ninh", description: "Emerald bay punctuated by thousands of misty karst islands explored by scenic cruise.", why_visit: "UNESCO natural spectacle.", image_url: P.vietnam, coords: [107.18, 20.91] },
      { name: "Ba Na Hills Golden Bridge", location: "Da Nang", description: "Sky-high pedestrian walkway cradled symbolically by giant sculpted stone hands.", why_visit: "Dramatic mountain cable car and sweeping views.", image_url: P.vietnam, coords: [107.99, 15.99] },
      { name: "Hoi An Lantern Town", location: "Central Vietnam", description: "Atmospheric riverside heritage district shimmering warmly with silk lanterns each dusk.", why_visit: "Unforgettable evening strolls and tailoring boutiques.", image_url: P.bali, coords: [108.33, 15.88] },
      { name: "Hanoi Old Quarter", location: "North Vietnam", description: "Historic lakeside avenues, French-colonial charm, and rich heritage cafés.", why_visit: "Vibrant cultural heart of northern Vietnam.", image_url: P.vietnam, coords: [105.85, 21.03] },
    ],
    gallery: [
      { url: P.vietnam, alt: "Ha Long Bay Vietnam", caption: "Emerald karst islets of Ha Long Bay" },
      { url: P.bali, alt: "Scenic Asian landscapes", caption: "Cultural serenity & warm nights" },
    ],
    hotels: [
      { name: "Boutique City Hotels & Bay Cruise", category: "4★ Equivalent", location: "Hanoi, Da Nang & Ha Long", meal_plan: "Daily Breakfast (Indian meals coordinated)", facilities: ["Scenic river/bay views", "Guided excursions", "Private transfers"], image_url: P.corporate, note: "Verified hotels confirmed inside formal quote." },
    ],
    season_info: {
      best_months: "February – April & August – October",
      peak_season: "March – April & October (Pleasant skies nationwide)",
      off_season: "Central coast rains peak Oct–Nov; plan routes seasonally",
      weather_summary: "Varied by north/central/south latitude—check exact month for the ideal circuit.",
      temperature_range: "16°C – 28°C (Spring/Autumn)",
      recommended_duration: "6–8 Days",
      seasons: [
        { name: "Balanced Spring", months: "Feb – Apr", temp: "18°C – 28°C", note: "Comfortable temperatures across Hanoi, Ha Long & Da Nang." },
        { name: "Warm Autumn", months: "Aug – Oct", temp: "22°C – 30°C", note: "Lush northern rice terraces and scenic coastal evenings." },
      ],
    },
    travel_info: {
      visa: "Vietnam e-visa required for Indian passport holders (verify current online portal rules prior to travel).",
      passport: "Valid passport with minimum 6 months validity.",
      currency: "Vietnamese Dong (VND).",
      local_transport: "Private touring vehicles plus short domestic flights linking Hanoi & Da Nang.",
      language: "Vietnamese official; English spoken widely in hotels and touring hubs.",
      customs: "Dress modestly at temples and remove shoes before entering sacred halls.",
      tips: ["Carry a light jacket for misty morning cable car rides at Ba Na Hills.", "Confirm vegetarian dining preferences in advance."],
      insurance: "Recommended for international holidays.",
    },
    faqs: [
      { question: "Is Vietnam comfortable for senior travellers?", answer: "Yes, gentle bay cruises and cable car access at Ba Na Hills make it very comfortable at a relaxed pace." },
    ],
  },

  malaysia: {
    overview_extended:
      "Modern skyscrapers, misty mountain theme parks, colourful limestone shrines, and island heritage unite seamlessly in Malaysia—easy to pair alongside Singapore for an effortless twin-country family vacation.",
    seo_title: "Malaysia Tour Packages | Kuala Lumpur, Genting Highlands & Langkawi | COME ON HOLIDAYS",
    seo_description: "Explore Malaysia tour packages covering Petronas Twin Towers, Batu Caves, Genting Highlands, Penang & Langkawi from Latur.",
    map_coords: [101.69, 3.14],
    related_slugs: ["singapore", "thailand", "bali"],
    attractions: [
      { name: "Petronas Twin Towers", location: "Kuala Lumpur", description: "World-famous twin stainless spires framing illuminated KLCC parkland.", why_visit: "Iconic Southeast Asian skyline photo.", image_url: P.malaysia, coords: [101.71, 3.16] },
      { name: "Batu Caves", location: "Selangor", description: "Rainbow staircase climbing into dramatic limestone cathedral shrines.", why_visit: "Vibrant cultural landmark near KL.", image_url: P.malaysia, coords: [101.68, 3.24] },
      { name: "Genting Highlands", location: "Titiwangsa Mountains", description: "Cool mountain resort reached aboard scenic glass-floor SkyWay cable cars.", why_visit: "Refreshing family theme park escape.", image_url: P.singapore, coords: [101.79, 3.42] },
      { name: "Penang & Langkawi", location: "Northwest Coast", description: "UNESCO heritage streets in George Town or tranquil sunset island beaches.", why_visit: "Rewarding extended coastal add-on.", image_url: P.andaman, coords: [100.33, 5.41] },
    ],
    gallery: [
      { url: P.malaysia, alt: "Petronas Twin Towers night view", caption: "Illuminated skyline of Kuala Lumpur" },
      { url: P.singapore, alt: "Modern city gardens", caption: "Seamless Singapore–Malaysia twin trip" },
    ],
    hotels: [
      { name: "Central KL & Highland Hotels", category: "3★ – 4★ Equivalent", location: "Kuala Lumpur & Genting / Langkawi", meal_plan: "Daily Breakfast (CP)", facilities: ["City center access", "Indian dining nearby", "Family rooms"], image_url: P.corporate, note: "Verified properties confirmed inside your written quote." },
    ],
    season_info: {
      best_months: "December – April",
      peak_season: "December – March (Clear skies on west coast)",
      off_season: "Short afternoon tropical showers possible year-round",
      weather_summary: "Warm tropical city weather contrasted by refreshing cool air atop Genting Highlands.",
      temperature_range: "24°C – 33°C (KL) | 16°C – 24°C (Genting)",
      recommended_duration: "4–6 Days",
      seasons: [
        { name: "Dry West Coast", months: "Dec – Apr", temp: "24°C – 32°C", note: "Prime touring window for KL, Penang & Langkawi." },
      ],
    },
    travel_info: {
      visa: "Verify current Malaysia visa / Malaysia Digital Arrival Card (MDAC) requirements prior to departure.",
      passport: "Valid passport with minimum 6 months validity.",
      currency: "Malaysian Ringgit (MYR).",
      local_transport: "Private airport/tour transfers, KL transit rail, and scenic cable car.",
      language: "Bahasa Melayu official; English & Tamil widely understood.",
      customs: "Respect modest attire at Batu Caves and national mosques.",
      tips: ["Pack a light sweater for cool air in Genting Highlands.", "Plan travel buffers between Kuala Lumpur and Penang/Langkawi."],
      insurance: "Recommended for international holidays.",
    },
    faqs: [
      { question: "How many nights should we stay in Kuala Lumpur vs Penang?", answer: "We recommend 3 nights in Kuala Lumpur (with Genting day trip) and 2 nights in Penang or Langkawi so travel days remain unhurried." },
    ],
  },

  japan: {
    overview_extended:
      "Graceful, spotless, and deeply captivating, Japan bridges neon-lit modernity in Tokyo with quiet wooden temples in Kyoto, serene bamboo groves, iconic Mt. Fuji views, and effortless high-speed Shinkansen rail.",
    seo_title: "Japan Tour Packages from India | Tokyo, Mt. Fuji, Kyoto & Osaka | COME ON HOLIDAYS",
    seo_description: "Plan unforgettable Japan holidays featuring Tokyo highlights, Mt. Fuji, Shinkansen bullet train, Kyoto temples, Nara & Osaka.",
    map_coords: [139.69, 35.68],
    related_slugs: ["switzerland", "europe", "singapore"],
    attractions: [
      { name: "Mt. Fuji & Lake Ashi", location: "Hakone", description: "Snow-crowned volcanic icon framed by serene lake cruises and ropeway panoramas.", why_visit: "Timeless emblem of Japan.", image_url: P.japan, coords: [138.73, 35.36] },
      { name: "Fushimi Inari & Kinkaku-ji", location: "Kyoto", description: "Thousands of vermilion torii gates beside the shimmering Golden Pavilion.", why_visit: "Spiritual beauty and iconic photography.", image_url: P.japan, coords: [135.77, 34.97] },
      { name: "Shibuya & Asakusa", location: "Tokyo", description: "Sensory blend of historic Senso-ji lanterns and dazzling modern crossings.", why_visit: "Unmistakable contrast of old and new Japan.", image_url: P.singapore, coords: [139.7, 35.66] },
      { name: "Shinkansen Bullet Train", location: "Tokyo – Kyoto", description: "Silky high-speed rail gliding cleanly across Japan's scenic heartland.", why_visit: "Seamless world-famous travel experience.", image_url: P.japan, coords: [136.88, 35.17] },
    ],
    gallery: [
      { url: P.japan, alt: "Kyoto pagoda and cherry blossoms", caption: "Timeless heritage of Kyoto" },
      { url: P.singapore, alt: "Modern illuminated skyline", caption: "Dazzling evening cityscapes" },
    ],
    hotels: [
      { name: "Transit-Connected City Hotels", category: "3★ – 4★ Japanese Standard", location: "Tokyo, Kyoto & Osaka", meal_plan: "Daily Breakfast (Indian dining options mapped)", facilities: ["Near rail hubs", "Spotless modern rooms", "Wi-Fi"], image_url: P.corporate, note: "Verified properties confirmed inside your written quote." },
    ],
    season_info: {
      best_months: "March – May (Cherry Blossoms) & October – November (Autumn Foliage)",
      peak_season: "Late March – Mid-April (Sakura Peak) & November",
      off_season: "June – September brings warm lush summers; winter shines for illumination & snow",
      weather_summary: "Crisp magical springs and golden autumns with distinct four-season beauty.",
      temperature_range: "2°C – 12°C (Winter) | 12°C – 24°C (Spring/Autumn)",
      recommended_duration: "7–10 Days",
      seasons: [
        { name: "Sakura Spring", months: "Mar – May", temp: "10°C – 21°C", note: "Cherry blossoms frame Kyoto temples and parks." },
        { name: "Autumn Colors", months: "Oct – Nov", temp: "10°C – 20°C", note: "Fiery maple leaves and crisp comfortable sightseeing." },
      ],
    },
    travel_info: {
      visa: "Japan tourist visa required for Indian passport holders (apply early through authorized centers).",
      passport: "Valid passport with minimum 6 months validity.",
      currency: "Japanese Yen (JPY). Carry modest cash alongside cards for smaller shops & shrines.",
      local_transport: "Efficient Shinkansen bullet trains, urban metro, and private touring coaches.",
      language: "Japanese official; clear English signage across major stations.",
      customs: "Maintain quiet voices on trains, queue neatly, and bow politely in greetings.",
      tips: ["Pack comfortable slip-on walking shoes for temple entries.", "Book Sakura season flights and hotels several months ahead."],
      insurance: "Strongly recommended for international medical peace of mind.",
    },
    faqs: [
      { question: "Are vegetarian options available in Japan?", answer: "Yes, major cities offer dedicated Indian, vegetarian, and vegan restaurants—we share a curated dining guide before departure." },
    ],
  },

  maldives: {
    overview_extended:
      "Stringed like turquoise jewels across the Indian Ocean, the Maldives defines serene island luxury—overwater villas stepping directly into glassy coral lagoons, effortless speedboat or seaplane transfers, golden horizon sunsets, and intimate calm tailored for honeymooners and families seeking true rest.",
    seo_title: "Maldives Tour Packages | Overwater Villas & Honeymoon Resorts | COME ON HOLIDAYS",
    seo_description: "Discover bespoke Maldives holiday packages with beach & water villas, speedboat/seaplane transfers, snorkelling, and sunset cruises.",
    map_coords: [73.22, 3.2],
    related_slugs: ["bali", "andaman", "dubai"],
    attractions: [
      { name: "Overwater Lagoon Villas", location: "Private Atoll Resorts", description: "Signature wooden sanctuaries perched above crystal-clear turquoise reefs.", why_visit: "Direct ladder access to warm calm waters.", image_url: P.maldives, coords: [73.5, 4.18] },
      { name: "House Reef Snorkelling", location: "Coral Atolls", description: "Vibrant coral gardens teeming with tropical reef fish, rays, and gentle sea turtles.", why_visit: "Effortless marine wonder right off the shore.", image_url: P.palawan, coords: [73.42, 3.92] },
      { name: "Seaplane Atoll Views", location: "Malé to Resorts", description: "Aerial panoramas of ring-shaped sapphire islands encircled by white coral reefs.", why_visit: "Unforgettable arrival transfer experience.", image_url: P.maldives, coords: [73.53, 4.19] },
      { name: "Sunset Dolphin Cruise", location: "Indian Ocean", description: "Golden-hour sailing across mirror-calm equatorial seas.", why_visit: "Romantic evening highlight.", image_url: P.honeymoon, coords: [73.3, 3.8] },
    ],
    gallery: [
      { url: P.maldives, alt: "Maldives overwater villas", caption: "Turquoise lagoon sanctuary" },
      { url: P.honeymoon, alt: "Luxury island horizon", caption: "Effortless honeymoon calm" },
    ],
    hotels: [
      { name: "Beach & Water Villa Resorts", category: "4★ – 5★ Island Resorts", location: "Private Atoll Islands (Speedboat / Seaplane)", meal_plan: "Half Board / Full Board / All-Inclusive options", facilities: ["Lagoon access", "Water sports", "Indian dining menus at select resorts"], image_url: P.maldives, note: "Exact villa category & transfer mode confirmed on quotation." },
    ],
    season_info: {
      best_months: "November – April (Dry Sunny Season)",
      peak_season: "December – March (Clear skies & calm glassy lagoons)",
      off_season: "May – October offers tranquil island luxury and attractive seasonal rates",
      weather_summary: "Warm equatorial sunshine and gentle sea breezes year-round.",
      temperature_range: "26°C – 31°C year-round",
      recommended_duration: "4–5 Days",
      seasons: [
        { name: "Dry Peak", months: "Nov – Apr", temp: "27°C – 31°C", note: "Highest visibility for snorkelling and golden sunsets." },
      ],
    },
    travel_info: {
      visa: "Free short-term tourist visa on arrival for Indian passport holders (complete online IMUGA Traveller Declaration before flying). Verify latest rules.",
      passport: "Valid passport with minimum 6 months validity.",
      currency: "Maldivian Rufiyaa (MVR); USD widely accepted inside resorts.",
      local_transport: "Resort-coordinated speedboat or scenic seaplane transfers directly from Malé Airport.",
      language: "Dhivehi official; English spoken fluently at all resorts.",
      customs: "Dress modestly on inhabited local islands; resort islands are private and relaxed.",
      tips: ["Consider a split stay: 2 nights Beach Villa + 2 nights Water Villa.", "Pack reef-safe sunscreen and underwater camera."],
      insurance: "Recommended for international travel.",
    },
    faqs: [
      { question: "Are meals included on Maldives island resorts?", answer: "Yes, we recommend Half Board, Full Board, or All-Inclusive plans since dining happens exclusively within the resort island." },
    ],
  },

  australia: {
    overview_extended:
      "Vast horizons, gleaming harbours, wildlife sanctuaries, scenic ocean cliffs, and sunlit Gold Coast beaches make Australia an expansive family adventure filled with unforgettable diversity.",
    seo_title: "Australia Tour Packages | Sydney, Gold Coast & Melbourne | COME ON HOLIDAYS",
    seo_description: "Explore curated Australia holidays covering Sydney Opera House, Blue Mountains, Gold Coast theme parks, Melbourne & Great Ocean Road.",
    map_coords: [134.5, -25.5],
    related_slugs: ["singapore", "japan", "europe"],
    attractions: [
      { name: "Sydney Opera House & Harbour", location: "Sydney", description: "World-renowned sail-shaped icon framing shimmering harbour ferry routes.", why_visit: "Unmistakable Australian centerpiece.", image_url: P.australia, coords: [151.22, -33.86] },
      { name: "Great Ocean Road", location: "Victoria", description: "Sweeping coastal cliff highway anchored by the dramatic Twelve Apostles sea stacks.", why_visit: "One of the world's finest coastal drives.", image_url: P.coastHero, coords: [143.1, -38.67] },
      { name: "Blue Mountains", location: "New South Wales", description: "Eucalyptus-mist canyons, Three Sisters rock peaks, and Scenic World cableways.", why_visit: "Effortless mountain day escape from Sydney.", image_url: P.himachal, coords: [150.31, -33.73] },
      { name: "Gold Coast Theme Parks", location: "Queensland", description: "Sunlit surf beaches paired with movie & wildlife family theme parks.", why_visit: "Beloved by children and families.", image_url: P.palawan, coords: [153.43, -28.0] },
    ],
    gallery: [
      { url: P.australia, alt: "Sydney Opera House harbour", caption: "Iconic harbour horizon of Sydney" },
      { url: P.coastHero, alt: "Dramatic coastal drive", caption: "Scenic ocean roads" },
    ],
    hotels: [
      { name: "Harbour & City Comfort Hotels", category: "3★ – 4★ Equivalent", location: "Sydney, Gold Coast & Melbourne", meal_plan: "Daily Breakfast (CP)", facilities: ["Central hubs", "Family apartments optional", "Easy transit"], image_url: P.corporate, note: "Verified properties confirmed inside your formal quote." },
    ],
    season_info: {
      best_months: "September – November & March – May",
      peak_season: "December – February (Warm Australian summer)",
      off_season: "June – August brings crisp cool southern winter days",
      weather_summary: "Seasons are opposite to India—pleasant spring/autumn across major coastal cities.",
      temperature_range: "12°C – 26°C (Spring/Autumn) | 20°C – 30°C (Summer)",
      recommended_duration: "9–12 Days",
      seasons: [
        { name: "Ideal Spring & Autumn", months: "Sep–Nov / Mar–May", temp: "14°C – 25°C", note: "Comfortable sightseeing across Sydney & Melbourne." },
      ],
    },
    travel_info: {
      visa: "Australian Visitor Visa (Subclass 600) required in advance for Indian citizens. Apply early with complete financials.",
      passport: "Valid passport with minimum 6 months validity.",
      currency: "Australian Dollar (AUD). Card/contactless payments universal.",
      local_transport: "Domestic flights between Sydney, Brisbane/Gold Coast & Melbourne plus private touring coaches.",
      language: "English.",
      customs: "Strict biosecurity—declare all food, seeds, or wooden items honestly upon arrival.",
      tips: ["Pack layered clothing as coastal breezes shift quickly.", "Apply for visas well in advance of target school holiday departures."],
      insurance: "Strongly recommended for long-haul international travel.",
    },
    faqs: [
      { question: "Can we visit Sydney and Gold Coast in 9 days?", answer: "Yes, a 9–10 day Sydney–Gold Coast–Melbourne circuit balances cities, theme parks, and coastal scenery smoothly." },
    ],
  },

  africa: {
    overview_extended:
      "Witness golden savannah dawns alive with iconic wildlife across Kenya's Maasai Mara or unite dramatic Cape Town peaks, ocean roads, and safari lodges in South Africa—curated for travellers seeking life-changing natural wonder.",
    seo_title: "Africa Safari & South Africa Tour Packages | Kenya & Cape Town | COME ON HOLIDAYS",
    seo_description: "Explore curated Kenya Maasai Mara safari and South Africa Cape Town, Garden Route & Kruger National Park holiday packages from Latur.",
    map_coords: [30.0, -14.0],
    related_slugs: ["dubai", "australia", "maldives"],
    attractions: [
      { name: "Maasai Mara Game Drives", location: "Kenya", description: "Endless golden grasslands hosting lions, elephants, giraffes, and seasonal wildebeest herds.", why_visit: "Unrivalled sunrise wildlife immersion.", image_url: P.africa, coords: [35.14, -1.41] },
      { name: "Table Mountain & Cape Point", location: "Cape Town, South Africa", description: "Dramatic flat-topped mountain rising above Atlantic bays and vibrant harbour fronts.", why_visit: "Iconic coastal skyline and cableway panorama.", image_url: P.coastHero, coords: [18.41, -33.96] },
      { name: "Garden Route Scenic Drive", location: "South Africa", description: "Coastal highway winding past serene lagoons, forest cliffs, and boutique towns.", why_visit: "Diverse relaxed scenic road trip.", image_url: P.palawan, coords: [23.05, -34.04] },
      { name: "Kruger National Park", location: "South Africa", description: "Vast protected wildlife reserve offering guided morning and dusk game drives.", why_visit: "Comfortable lodge-based Big Five safaris.", image_url: P.africa, coords: [31.55, -23.99] },
    ],
    gallery: [
      { url: P.africa, alt: "African savannah wildlife", caption: "Golden dawn across the savannah" },
      { url: P.coastHero, alt: "Dramatic ocean cliff coastline", caption: "Scenic South African coastal vistas" },
    ],
    hotels: [
      { name: "Safari Lodges & Coastal Hotels", category: "4★ – Luxury Lodges", location: "Maasai Mara / Cape Town / Garden Route", meal_plan: "Full Board on Safari; Breakfast in cities", facilities: ["Guided game drives", "Scenic lodge decks", "Private airport transfers"], image_url: P.custom, note: "Verified lodge list confirmed on quotation." },
    ],
    season_info: {
      best_months: "June – October (Safari Peak & Great Migration)",
      peak_season: "July – September (Kenya) & Nov – Mar (Cape Town summer)",
      off_season: "April – May green season offers calm lodges and lush savannah views",
      weather_summary: "Crisp early safari mornings warming gently to sunlit afternoons.",
      temperature_range: "10°C – 26°C (Dry Safari Season)",
      recommended_duration: "7–10 Days",
      seasons: [
        { name: "Peak Safari Season", months: "Jun – Oct", temp: "10°C – 26°C", note: "Dry grasslands deliver extraordinary wildlife visibility." },
      ],
    },
    travel_info: {
      visa: "Kenya eTA or South Africa Visitor Visa required prior to travel (verify latest requirements & yellow fever health rules).",
      passport: "Valid passport with minimum 6 months validity and blank pages.",
      currency: "Kenyan Shilling (KES) / South African Rand (ZAR); USD widely used for safari parks.",
      local_transport: "4x4 safari Land Cruisers with expert driver-guides plus domestic flights.",
      language: "English spoken fluently across tourism lodges and cities.",
      customs: "Keep respectful silence during wildlife sightings and always stay inside safari vehicles.",
      tips: ["Pack neutral-toned layered clothing, binoculars, and sun hat.", "Check required health/vaccination certificates early."],
      insurance: "Mandatory/strongly recommended for comprehensive international & safari medical cover.",
    },
    faqs: [
      { question: "Are yellow fever certificates required for Kenya?", answer: "Yes, travellers arriving from or transiting certain regions require valid yellow fever vaccination certificates—verify current health guidance before departure." },
    ],
  },

  turkey: {
    image_url: P.coastHero,
    overview_extended:
      "Bridging Europe and Asia across sunlit straits and ancient Anatolian valleys, Turkey weaves Istanbul's historic domes and Bosphorus cruises with Cappadocia's surreal dawn hot-air balloons, Pamukkale's gleaming travertine pools, and turquoise Mediterranean coastlines.",
    seo_title: "Turkey Tour Packages from India | Istanbul, Cappadocia & Pamukkale | COME ON HOLIDAYS",
    seo_description: "Discover tailored Turkey holidays covering Istanbul mosques, Bosphorus cruises, Cappadocia balloon views, Pamukkale & Antalya coasts.",
    map_coords: [35.24, 38.96],
    related_slugs: ["europe", "dubai", "switzerland"],
    attractions: [
      { name: "Cappadocia Balloon Valley", location: "Central Anatolia", description: "Surreal volcanic fairy chimneys framed at sunrise by drifting colourful hot-air balloons.", why_visit: "Unforgettable bucket-list sunrise vista.", image_url: P.coastHero, coords: [34.83, 38.64] },
      { name: "Hagia Sophia & Blue Mosque", location: "Istanbul", description: "Monumental domed sanctuaries standing across Sultanahmet's historic gardens.", why_visit: "Spanning Byzantine and Ottoman architectural splendor.", image_url: P.europe, coords: [28.98, 41.01] },
      { name: "Bosphorus Strait Cruise", location: "Istanbul", description: "Scenic ferry voyage gliding directly between European and Asian waterfront palaces.", why_visit: "Unique two-continent twilight experience.", image_url: P.italy, coords: [29.04, 41.05] },
      { name: "Pamukkale Thermal Pools", location: "Denizli", description: "Cascading white limestone travertine terraces filled with mineral-rich turquoise pools.", why_visit: "Natural wonder paired with ancient Hierapolis ruins.", image_url: P.palawan, coords: [29.12, 37.92] },
    ],
    gallery: [
      { url: P.coastHero, alt: "Mediterranean Turkish coastline", caption: "Sunlit turquoise shores" },
      { url: P.europe, alt: "Historic European architecture", caption: "Timeless domes & bazaars" },
    ],
    hotels: [
      { name: "Boutique City & Cave Hotels", category: "4★ – Boutique Cave Stays", location: "Istanbul, Cappadocia & Pamukkale", meal_plan: "Daily Breakfast (CP)", facilities: ["Historic atmosphere", "Guided transfers", "Indian dining tips"], image_url: P.corporate, note: "Verified hotel list confirmed inside formal quote." },
    ],
    season_info: {
      best_months: "April – June & September – November",
      peak_season: "May – June & September (Ideal balloon weather)",
      off_season: "December – February offers crisp winter charm & lower hotel rates",
      weather_summary: "Mild sunlit springs and warm crisp autumns across Istanbul and Cappadocia.",
      temperature_range: "12°C – 26°C (Spring/Autumn)",
      recommended_duration: "7–9 Days",
      seasons: [
        { name: "Ideal Spring & Autumn", months: "Apr–Jun / Sep–Nov", temp: "14°C – 26°C", note: "Prime sightseeing and clear sunrise balloon mornings." },
      ],
    },
    travel_info: {
      visa: "Turkey sticker visa / eligible e-visa required for Indian passport holders depending on valid Schengen/US/UK visas. Verify latest official rules.",
      passport: "Valid passport with minimum 6 months validity.",
      currency: "Turkish Lira (TRY). Cards accepted widely in cities.",
      local_transport: "Domestic flights between Istanbul, Cappadocia & Antalya plus private touring coaches.",
      language: "Turkish official; English widely understood in tourism hubs.",
      customs: "Cover head/shoulders modestly inside active mosques and remove shoes at prayer halls.",
      tips: ["Keep buffer mornings in Cappadocia in case winds reschedule balloon flights.", "Pack a light jacket for brisk sunrise valleys."],
      insurance: "Recommended for international holidays.",
    },
    faqs: [
      { question: "Can we include a Bosphorus dinner cruise and Cappadocia cave hotel?", answer: "Yes, both are popular highlights that we happily include in your personalized Turkey quotation." },
    ],
  },
};

export function ensureTurkeyDestination() {
  const exists = db.query("SELECT id FROM destinations WHERE slug = 'turkey'").get();
  if (!exists) {
    db.query(
      `INSERT INTO destinations (name, slug, region, country, tagline, description, image_url, best_time, ideal_duration, highlights_json, featured, is_published, sort_order)
       VALUES (?, 'turkey', 'international', 'Turkey', ?, ?, ?, ?, ?, ?, 1, 1, 23)`
    ).run(
      "Turkey",
      "Historic Istanbul domes, Cappadocia dawn balloons & turquoise coasts",
      "Explore where East meets West—combining Istanbul's Bosphorus palaces and Grand Bazaar with Cappadocia's fairy-chimney valleys and Pamukkale's travertine pools.",
      P.coastHero,
      "April – June, September – November",
      "7–9 Days",
      JSON.stringify(["Cappadocia Sunrise Balloons", "Hagia Sophia & Blue Mosque", "Bosphorus Cruise", "Pamukkale Pools"])
    );
    console.log("[seed] Added Turkey destination for 3D World Map Explorer.");
  }
}

export function backfillDestinationRichContent() {
  const rows = db
    .query("SELECT id, slug, attractions_json FROM destinations")
    .all() as { id: number; slug: string; attractions_json: string }[];

  const update = db.query(`
    UPDATE destinations SET
      image_url = COALESCE(?, image_url),
      overview_extended = ?,
      seo_title = ?,
      seo_description = ?,
      attractions_json = ?,
      gallery_json = ?,
      hotels_json = ?,
      season_info_json = ?,
      travel_info_json = ?,
      faqs_json = ?,
      related_slugs_json = ?,
      map_coords_json = ?
    WHERE id = ?
  `);

  let updated = 0;
  for (const row of rows) {
    // Only backfill if attractions_json hasn't been populated yet (preserves admin edits!)
    if (row.attractions_json && row.attractions_json !== "[]") continue;
    const rich = RICH_CONTENT[row.slug];
    if (!rich) continue;
    update.run(
      rich.image_url || null,
      rich.overview_extended,
      rich.seo_title,
      rich.seo_description,
      JSON.stringify(rich.attractions),
      JSON.stringify(rich.gallery),
      JSON.stringify(rich.hotels),
      JSON.stringify(rich.season_info),
      JSON.stringify(rich.travel_info),
      JSON.stringify(rich.faqs),
      JSON.stringify(rich.related_slugs),
      JSON.stringify(rich.map_coords),
      row.id
    );
    updated++;
  }
  if (updated > 0) {
    console.log(`[seed] Backfilled rich Destination Detail content for ${updated} destination(s).`);
  }
}
