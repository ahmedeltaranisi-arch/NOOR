import type { GlobalCityWeather } from "@/types";

/**
 * Curated list of world capitals & major cities with verified coordinates and
 * IANA timezones (Arabic name first, then English).
 * Order inside each continent group follows prominence/size.
 */
export const GLOBAL_CITIES_WEATHER: GlobalCityWeather[] = [
  // ── Middle East & Arab world ──────────────────────────────────────────────
  { id: "riyadh", nameAr: "الرياض", nameEn: "Riyadh", countryAr: "السعودية", countryCode: "SA", latitude: 24.7136, longitude: 46.6753, timezone: "Asia/Riyadh" },
  { id: "makkah", nameAr: "مكة المكرمة", nameEn: "Makkah", countryAr: "السعودية", countryCode: "SA", latitude: 21.4225, longitude: 39.8262, timezone: "Asia/Riyadh" },
  { id: "madinah", nameAr: "المدينة المنورة", nameEn: "Madinah", countryAr: "السعودية", countryCode: "SA", latitude: 24.5247, longitude: 39.5692, timezone: "Asia/Riyadh" },
  { id: "jeddah", nameAr: "جدة", nameEn: "Jeddah", countryAr: "السعودية", countryCode: "SA", latitude: 21.4858, longitude: 39.1925, timezone: "Asia/Riyadh" },
  { id: "dubai", nameAr: "دبي", nameEn: "Dubai", countryAr: "الإمارات", countryCode: "AE", latitude: 25.2048, longitude: 55.2708, timezone: "Asia/Dubai" },
  { id: "abudhabi", nameAr: "أبوظبي", nameEn: "Abu Dhabi", countryAr: "الإمارات", countryCode: "AE", latitude: 24.4539, longitude: 54.3773, timezone: "Asia/Dubai" },
  { id: "doha", nameAr: "الدوحة", nameEn: "Doha", countryAr: "قطر", countryCode: "QA", latitude: 25.2854, longitude: 51.531, timezone: "Asia/Qatar" },
  { id: "kuwait", nameAr: "الكويت", nameEn: "Kuwait City", countryAr: "الكويت", countryCode: "KW", latitude: 29.3759, longitude: 47.9774, timezone: "Asia/Kuwait" },
  { id: "manama", nameAr: "المنامة", nameEn: "Manama", countryAr: "البحرين", countryCode: "BH", latitude: 26.2285, longitude: 50.586, timezone: "Asia/Bahrain" },
  { id: "muscat", nameAr: "مسقط", nameEn: "Muscat", countryAr: "عُمان", countryCode: "OM", latitude: 23.588, longitude: 58.3829, timezone: "Asia/Muscat" },
  { id: "amman", nameAr: "عمّان", nameEn: "Amman", countryAr: "الأردن", countryCode: "JO", latitude: 31.9454, longitude: 35.9284, timezone: "Asia/Amman" },
  { id: "beirut", nameAr: "بيروت", nameEn: "Beirut", countryAr: "لبنان", countryCode: "LB", latitude: 33.8938, longitude: 35.5018, timezone: "Asia/Beirut" },
  { id: "damascus", nameAr: "دمشق", nameEn: "Damascus", countryAr: "سوريا", countryCode: "SY", latitude: 33.5138, longitude: 36.2765, timezone: "Asia/Damascus" },
  { id: "baghdad", nameAr: "بغداد", nameEn: "Baghdad", countryAr: "العراق", countryCode: "IQ", latitude: 33.3152, longitude: 44.3661, timezone: "Asia/Baghdad" },
  { id: "sanaa", nameAr: "صنعاء", nameEn: "Sanaa", countryAr: "اليمن", countryCode: "YE", latitude: 15.3694, longitude: 44.191, timezone: "Asia/Aden" },
  { id: "khartoum", nameAr: "الخرطوم", nameEn: "Khartoum", countryAr: "السودان", countryCode: "SD", latitude: 15.5007, longitude: 32.5599, timezone: "Africa/Khartoum" },
  { id: "tripoli-ly", nameAr: "طرابلس", nameEn: "Tripoli", countryAr: "ليبيا", countryCode: "LY", latitude: 32.8872, longitude: 13.1913, timezone: "Africa/Tripoli" },
  { id: "tunis", nameAr: "تونس", nameEn: "Tunis", countryAr: "تونس", countryCode: "TN", latitude: 36.8065, longitude: 10.1815, timezone: "Africa/Tunis" },
  { id: "algiers", nameAr: "الجزائر", nameEn: "Algiers", countryAr: "الجزائر", countryCode: "DZ", latitude: 36.7538, longitude: 3.0588, timezone: "Africa/Algiers" },
  { id: "rabat", nameAr: "الرباط", nameEn: "Rabat", countryAr: "المغرب", countryCode: "MA", latitude: 34.0209, longitude: -6.8416, timezone: "Africa/Casablanca" },
  { id: "casablanca", nameAr: "الدار البيضاء", nameEn: "Casablanca", countryAr: "المغرب", countryCode: "MA", latitude: 33.5731, longitude: -7.5898, timezone: "Africa/Casablanca" },
  { id: "nouakchott", nameAr: "نواكشوط", nameEn: "Nouakchott", countryAr: "موريتانيا", countryCode: "MR", latitude: 18.0735, longitude: -15.9582, timezone: "Africa/Nouakchott" },

  // ── Europe ────────────────────────────────────────────────────────────────
  { id: "london", nameAr: "لندن", nameEn: "London", countryAr: "المملكة المتحدة", countryCode: "GB", latitude: 51.5072, longitude: -0.1276, timezone: "Europe/London" },
  { id: "paris", nameAr: "باريس", nameEn: "Paris", countryAr: "فرنسا", countryCode: "FR", latitude: 48.8566, longitude: 2.3522, timezone: "Europe/Paris" },
  { id: "berlin", nameAr: "برلين", nameEn: "Berlin", countryAr: "ألمانيا", countryCode: "DE", latitude: 52.52, longitude: 13.405, timezone: "Europe/Berlin" },
  { id: "madrid", nameAr: "مدريد", nameEn: "Madrid", countryAr: "إسبانيا", countryCode: "ES", latitude: 40.4168, longitude: -3.7038, timezone: "Europe/Madrid" },
  { id: "rome", nameAr: "روما", nameEn: "Rome", countryAr: "إيطاليا", countryCode: "IT", latitude: 41.9028, longitude: 12.4964, timezone: "Europe/Rome" },
  { id: "amsterdam", nameAr: "أمستردام", nameEn: "Amsterdam", countryAr: "هولندا", countryCode: "NL", latitude: 52.3676, longitude: 4.9041, timezone: "Europe/Amsterdam" },
  { id: "brussels", nameAr: "بروكسل", nameEn: "Brussels", countryAr: "بلجيكا", countryCode: "BE", latitude: 50.8503, longitude: 4.3517, timezone: "Europe/Brussels" },
  { id: "vienna", nameAr: "فيينا", nameEn: "Vienna", countryAr: "النمسا", countryCode: "AT", latitude: 48.2082, longitude: 16.3738, timezone: "Europe/Vienna" },
  { id: "zurich", nameAr: "زيورخ", nameEn: "Zurich", countryAr: "سويسرا", countryCode: "CH", latitude: 47.3769, longitude: 8.5417, timezone: "Europe/Zurich" },
  { id: "stockholm", nameAr: "ستوكهولم", nameEn: "Stockholm", countryAr: "السويد", countryCode: "SE", latitude: 59.3293, longitude: 18.0686, timezone: "Europe/Stockholm" },
  { id: "oslo", nameAr: "أوسلو", nameEn: "Oslo", countryAr: "النرويج", countryCode: "NO", latitude: 59.9139, longitude: 10.7522, timezone: "Europe/Oslo" },
  { id: "copenhagen", nameAr: "كوبنهاجن", nameEn: "Copenhagen", countryAr: "الدنمارك", countryCode: "DK", latitude: 55.6761, longitude: 12.5683, timezone: "Europe/Copenhagen" },
  { id: "helsinki", nameAr: "هلسنكي", nameEn: "Helsinki", countryAr: "فنلندا", countryCode: "FI", latitude: 60.1699, longitude: 24.9384, timezone: "Europe/Helsinki" },
  { id: "dublin", nameAr: "دبلن", nameEn: "Dublin", countryAr: "أيرلندا", countryCode: "IE", latitude: 53.3498, longitude: -6.2603, timezone: "Europe/Dublin" },
  { id: "lisbon", nameAr: "لشبونة", nameEn: "Lisbon", countryAr: "البرتغال", countryCode: "PT", latitude: 38.7223, longitude: -9.1393, timezone: "Europe/Lisbon" },
  { id: "athens", nameAr: "أثينا", nameEn: "Athens", countryAr: "اليونان", countryCode: "GR", latitude: 37.9838, longitude: 23.7275, timezone: "Europe/Athens" },
  { id: "istanbul", nameAr: "إستنبول", nameEn: "Istanbul", countryAr: "تركيا", countryCode: "TR", latitude: 41.0082, longitude: 28.9784, timezone: "Europe/Istanbul" },
  { id: "ankara", nameAr: "أنقرة", nameEn: "Ankara", countryAr: "تركيا", countryCode: "TR", latitude: 39.9334, longitude: 32.8597, timezone: "Europe/Istanbul" },
  { id: "moscow", nameAr: "موسكو", nameEn: "Moscow", countryAr: "روسيا", countryCode: "RU", latitude: 55.7558, longitude: 37.6173, timezone: "Europe/Moscow" },
  { id: "kyiv", nameAr: "كييف", nameEn: "Kyiv", countryAr: "أوكرانيا", countryCode: "UA", latitude: 50.4501, longitude: 30.5234, timezone: "Europe/Kyiv" },
  { id: "warsaw", nameAr: "وارسو", nameEn: "Warsaw", countryAr: "بولندا", countryCode: "PL", latitude: 52.2297, longitude: 21.0122, timezone: "Europe/Warsaw" },
  { id: "prague", nameAr: "براغ", nameEn: "Prague", countryAr: "التشيك", countryCode: "CZ", latitude: 50.0755, longitude: 14.4378, timezone: "Europe/Prague" },
  { id: "budapest", nameAr: "بودابست", nameEn: "Budapest", countryAr: "هنغاريا", countryCode: "HU", latitude: 47.4979, longitude: 19.0402, timezone: "Europe/Budapest" },
  { id: "bucharest", nameAr: "بوخارست", nameEn: "Bucharest", countryAr: "رومانيا", countryCode: "RO", latitude: 44.4268, longitude: 26.1025, timezone: "Europe/Bucharest" },

  // ── Africa ────────────────────────────────────────────────────────────────
  { id: "addis", nameAr: "أديس أبابا", nameEn: "Addis Ababa", countryAr: "إثيوبيا", countryCode: "ET", latitude: 9.032, longitude: 38.7469, timezone: "Africa/Addis_Ababa" },
  { id: "nairobi", nameAr: "نيروبي", nameEn: "Nairobi", countryAr: "كينيا", countryCode: "KE", latitude: -1.2921, longitude: 36.8219, timezone: "Africa/Nairobi" },
  { id: "lagos", nameAr: "لاجوس", nameEn: "Lagos", countryAr: "نيجيريا", countryCode: "NG", latitude: 6.5244, longitude: 3.3792, timezone: "Africa/Lagos" },
  { id: "accra", nameAr: "أكرا", nameEn: "Accra", countryAr: "غانا", countryCode: "GH", latitude: 5.6037, longitude: -0.187, timezone: "Africa/Accra" },
  { id: "dakar", nameAr: "داكار", nameEn: "Dakar", countryAr: "السنغال", countryCode: "SN", latitude: 14.7167, longitude: -17.4677, timezone: "Africa/Dakar" },
  { id: "johannesburg", nameAr: "جوهانسبرغ", nameEn: "Johannesburg", countryAr: "جنوب أفريقيا", countryCode: "ZA", latitude: -26.2041, longitude: 28.0473, timezone: "Africa/Johannesburg" },
  { id: "capetown", nameAr: "كيب تاون", nameEn: "Cape Town", countryAr: "جنوب أفريقيا", countryCode: "ZA", latitude: -33.9249, longitude: 18.4241, timezone: "Africa/Johannesburg" },
  { id: "dar-es-salaam", nameAr: "دار السلام", nameEn: "Dar es Salaam", countryAr: "تنزانيا", countryCode: "TZ", latitude: -6.7924, longitude: 39.2083, timezone: "Africa/Dar_es_Salaam" },
  { id: "mogadishu", nameAr: "مقديشو", nameEn: "Mogadishu", countryAr: "الصومال", countryCode: "SO", latitude: 2.0469, longitude: 45.3182, timezone: "Africa/Mogadishu" },

  // ── Asia ──────────────────────────────────────────────────────────────────
  { id: "tokyo", nameAr: "طوكيو", nameEn: "Tokyo", countryAr: "اليابان", countryCode: "JP", latitude: 35.6762, longitude: 139.6503, timezone: "Asia/Tokyo" },
  { id: "seoul", nameAr: "سول", nameEn: "Seoul", countryAr: "كوريا الجنوبية", countryCode: "KR", latitude: 37.5665, longitude: 126.978, timezone: "Asia/Seoul" },
  { id: "beijing", nameAr: "بكين", nameEn: "Beijing", countryAr: "الصين", countryCode: "CN", latitude: 39.9042, longitude: 116.4074, timezone: "Asia/Shanghai" },
  { id: "shanghai", nameAr: "شنغهاي", nameEn: "Shanghai", countryAr: "الصين", countryCode: "CN", latitude: 31.2304, longitude: 121.4737, timezone: "Asia/Shanghai" },
  { id: "hongkong", nameAr: "هونغ كونغ", nameEn: "Hong Kong", countryAr: "الصين", countryCode: "HK", latitude: 22.3193, longitude: 114.1694, timezone: "Asia/Hong_Kong" },
  { id: "singapore", nameAr: "سنغافورة", nameEn: "Singapore", countryAr: "سنغافورة", countryCode: "SG", latitude: 1.3521, longitude: 103.8198, timezone: "Asia/Singapore" },
  { id: "kualalumpur", nameAr: "كوالالمبور", nameEn: "Kuala Lumpur", countryAr: "ماليزيا", countryCode: "MY", latitude: 3.139, longitude: 101.6869, timezone: "Asia/Kuala_Lumpur" },
  { id: "jakarta", nameAr: "جاكرتا", nameEn: "Jakarta", countryAr: "إندونيسيا", countryCode: "ID", latitude: -6.2088, longitude: 106.8456, timezone: "Asia/Jakarta" },
  { id: "bangkok", nameAr: "بانكوك", nameEn: "Bangkok", countryAr: "تايلاند", countryCode: "TH", latitude: 13.7563, longitude: 100.5018, timezone: "Asia/Bangkok" },
  { id: "manila", nameAr: "مانيلا", nameEn: "Manila", countryAr: "الفلبين", countryCode: "PH", latitude: 14.5995, longitude: 120.9842, timezone: "Asia/Manila" },
  { id: "delhi", nameAr: "نيودلهي", nameEn: "New Delhi", countryAr: "الهند", countryCode: "IN", latitude: 28.6139, longitude: 77.209, timezone: "Asia/Kolkata" },
  { id: "mumbai", nameAr: "مومباي", nameEn: "Mumbai", countryAr: "الهند", countryCode: "IN", latitude: 19.076, longitude: 72.8777, timezone: "Asia/Kolkata" },
  { id: "karachi", nameAr: "كراتشي", nameEn: "Karachi", countryAr: "باكستان", countryCode: "PK", latitude: 24.8607, longitude: 67.0011, timezone: "Asia/Karachi" },
  { id: "islamabad", nameAr: "إسلام أباد", nameEn: "Islamabad", countryAr: "باكستان", countryCode: "PK", latitude: 33.6844, longitude: 73.0479, timezone: "Asia/Karachi" },
  { id: "dhaka", nameAr: "دكا", nameEn: "Dhaka", countryAr: "بنغلاديش", countryCode: "BD", latitude: 23.8103, longitude: 90.4125, timezone: "Asia/Dhaka" },
  { id: "tehran", nameAr: "طهران", nameEn: "Tehran", countryAr: "إيران", countryCode: "IR", latitude: 35.6892, longitude: 51.389, timezone: "Asia/Tehran" },
  { id: "kabul", nameAr: "كابول", nameEn: "Kabul", countryAr: "أفغانستان", countryCode: "AF", latitude: 34.5553, longitude: 69.2075, timezone: "Asia/Kabul" },
  { id: "tashkent", nameAr: "طشقند", nameEn: "Tashkent", countryAr: "أوزبكستان", countryCode: "UZ", latitude: 41.2995, longitude: 69.2401, timezone: "Asia/Tashkent" },
  { id: "baku", nameAr: "باكو", nameEn: "Baku", countryAr: "أذربيجان", countryCode: "AZ", latitude: 40.4093, longitude: 49.8671, timezone: "Asia/Baku" },
  { id: "tbilisi", nameAr: "تبليسي", nameEn: "Tbilisi", countryAr: "جورجيا", countryCode: "GE", latitude: 41.7151, longitude: 44.8271, timezone: "Asia/Tbilisi" },

  // ── Americas ──────────────────────────────────────────────────────────────
  { id: "newyork", nameAr: "نيويورك", nameEn: "New York", countryAr: "الولايات المتحدة", countryCode: "US", latitude: 40.7128, longitude: -74.006, timezone: "America/New_York" },
  { id: "washington", nameAr: "واشنطن", nameEn: "Washington, D.C.", countryAr: "الولايات المتحدة", countryCode: "US", latitude: 38.9072, longitude: -77.0369, timezone: "America/New_York" },
  { id: "chicago", nameAr: "شيكاغو", nameEn: "Chicago", countryAr: "الولايات المتحدة", countryCode: "US", latitude: 41.8781, longitude: -87.6298, timezone: "America/Chicago" },
  { id: "losangeles", nameAr: "لوس أنجلوس", nameEn: "Los Angeles", countryAr: "الولايات المتحدة", countryCode: "US", latitude: 34.0522, longitude: -118.2437, timezone: "America/Los_Angeles" },
  { id: "toronto", nameAr: "تورونتو", nameEn: "Toronto", countryAr: "كندا", countryCode: "CA", latitude: 43.6532, longitude: -79.3832, timezone: "America/Toronto" },
  { id: "montreal", nameAr: "مونتريال", nameEn: "Montreal", countryAr: "كندا", countryCode: "CA", latitude: 45.5019, longitude: -73.5674, timezone: "America/Toronto" },
  { id: "mexico", nameAr: "مكسيكو سيتي", nameEn: "Mexico City", countryAr: "المكسيك", countryCode: "MX", latitude: 19.4326, longitude: -99.1332, timezone: "America/Mexico_City" },
  { id: "saopaulo", nameAr: "ساو باولو", nameEn: "São Paulo", countryAr: "البرازيل", countryCode: "BR", latitude: -23.5505, longitude: -46.6333, timezone: "America/Sao_Paulo" },
  { id: "riodejaneiro", nameAr: "ريو دي جانيرو", nameEn: "Rio de Janeiro", countryAr: "البرازيل", countryCode: "BR", latitude: -22.9068, longitude: -43.1729, timezone: "America/Sao_Paulo" },
  { id: "buenosaires", nameAr: "بوينس آيرس", nameEn: "Buenos Aires", countryAr: "الأرجنتين", countryCode: "AR", latitude: -34.6037, longitude: -58.3816, timezone: "America/Argentina/Buenos_Aires" },
  { id: "lima", nameAr: "ليما", nameEn: "Lima", countryAr: "بيرو", countryCode: "PE", latitude: -12.0464, longitude: -77.0428, timezone: "America/Lima" },
  { id: "bogota", nameAr: "بوغوتا", nameEn: "Bogotá", countryAr: "كولومبيا", countryCode: "CO", latitude: 4.711, longitude: -74.0721, timezone: "America/Bogota" },
  { id: "santiago", nameAr: "سانتياغو", nameEn: "Santiago", countryAr: "تشيلي", countryCode: "CL", latitude: -33.4489, longitude: -70.6693, timezone: "America/Santiago" },

  // ── Oceania ───────────────────────────────────────────────────────────────
  { id: "sydney", nameAr: "سيدني", nameEn: "Sydney", countryAr: "أستراليا", countryCode: "AU", latitude: -33.8688, longitude: 151.2093, timezone: "Australia/Sydney" },
  { id: "melbourne", nameAr: "ملبورن", nameEn: "Melbourne", countryAr: "أستراليا", countryCode: "AU", latitude: -37.8136, longitude: 144.9631, timezone: "Australia/Melbourne" },
  { id: "auckland", nameAr: "أوكلاند", nameEn: "Auckland", countryAr: "نيوزيلندا", countryCode: "NZ", latitude: -36.8485, longitude: 174.7633, timezone: "Pacific/Auckland" },
];

/** Arabic label of the continent a country code belongs to (for grouping). */
export const GLOBAL_REGION_LABELS_AR = {
  egypt: "مصر",
  arab: "العالم العربي",
  europe: "أوروبا",
  africa: "أفريقيا",
  asia: "آسيا",
  americas: "الأمريكتان",
  oceania: "أوقيانوسيا",
} as const;

export type GlobalRegionKey = keyof typeof GLOBAL_REGION_LABELS_AR;

const ARAB_COUNTRY_CODES = new Set([
  "SA", "AE", "QA", "KW", "BH", "OM", "JO", "LB", "SY", "IQ",
  "YE", "SD", "LY", "TN", "DZ", "MA", "MR", "PS", "EG",
]);

const EUROPE_CODES = new Set([
  "GB", "FR", "DE", "ES", "IT", "NL", "BE", "AT", "CH", "SE", "NO",
  "DK", "FI", "IE", "PT", "GR", "TR", "RU", "UA", "PL", "CZ", "HU", "RO",
]);

const AFRICA_CODES = new Set([
  "ET", "KE", "NG", "GH", "SN", "ZA", "TZ", "SO",
]);

const ASIA_CODES = new Set([
  "JP", "KR", "CN", "HK", "SG", "MY", "ID", "TH", "PH", "IN",
  "PK", "BD", "IR", "AF", "UZ", "AZ", "GE",
]);

const AMERICAS_CODES = new Set([
  "US", "CA", "MX", "BR", "AR", "PE", "CO", "CL",
]);

export function getGlobalRegionForCountry(countryCode: string): GlobalRegionKey {
  const code = countryCode.toUpperCase();
  if (ARAB_COUNTRY_CODES.has(code)) return "arab";
  if (EUROPE_CODES.has(code)) return "europe";
  if (AFRICA_CODES.has(code)) return "africa";
  if (ASIA_CODES.has(code)) return "asia";
  if (AMERICAS_CODES.has(code)) return "americas";
  return "oceania";
}

export function getGlobalCitiesByRegion(): Array<{
  region: GlobalRegionKey;
  labelAr: string;
  cities: GlobalCityWeather[];
}> {
  const order: GlobalRegionKey[] = [
    "arab",
    "europe",
    "africa",
    "asia",
    "americas",
    "oceania",
  ];
  return order.map((region) => ({
    region,
    labelAr: GLOBAL_REGION_LABELS_AR[region],
    cities: GLOBAL_CITIES_WEATHER.filter(
      (city) => getGlobalRegionForCountry(city.countryCode) === region
    ),
  }));
}

export const TOTAL_GLOBAL_CITIES_COUNT = GLOBAL_CITIES_WEATHER.length;
