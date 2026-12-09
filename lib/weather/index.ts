import { toArabicDigits } from "@/lib/utils";
import type {
  WeatherCondition,
  WeatherCurrentSnapshot,
  WeatherDayForecast,
  WeatherHourlyPoint,
} from "@/types";

/* ============================================================================
 * 1. WMO Weather interpretation codes (used by Open-Meteo)
 * ==========================================================================*/

interface WmoDescriptor {
  condition: WeatherCondition;
  labelAr: string;
  nightLabelAr: string;
}

export const WMO_CODE_MAP: Record<number, WmoDescriptor> = {
  0: { condition: "clear", labelAr: "صحو تمامًا", nightLabelAr: "صحو تمامًا" },
  1: { condition: "mostly-clear", labelAr: "صحو إلى غائم قليلًا", nightLabelAr: "صحو إلى غائم قليلًا" },
  2: { condition: "partly-cloudy", labelAr: "غائم جزئيًا", nightLabelAr: "غائم جزئيًا" },
  3: { condition: "overcast", labelAr: "غائم كليًا", nightLabelAr: "غائم كليًا" },
  45: { condition: "fog", labelAr: "شبورة وضباب", nightLabelAr: "شبورة وضباب" },
  48: { condition: "fog", labelAr: "ضباب متجمد", nightLabelAr: "ضباب متجمد" },
  51: { condition: "drizzle", labelAr: "رذاذ خفيف", nightLabelAr: "رذاذ خفيف" },
  53: { condition: "drizzle", labelAr: "رذاذ", nightLabelAr: "رذاذ" },
  55: { condition: "drizzle", labelAr: "رذاذ كثيف", nightLabelAr: "رذاذ كثيف" },
  56: { condition: "drizzle", labelAr: "رذاذ متجمد خفيف", nightLabelAr: "رذاذ متجمد خفيف" },
  57: { condition: "drizzle", labelAr: "رذاذ متجمد كثيف", nightLabelAr: "رذاذ متجمد كثيف" },
  61: { condition: "rain", labelAr: "مطر خفيف", nightLabelAr: "مطر خفيف" },
  63: { condition: "rain", labelAr: "مطر متواصل", nightLabelAr: "مطر متواصل" },
  65: { condition: "heavy-rain", labelAr: "مطر غزير", nightLabelAr: "مطر غزير" },
  66: { condition: "rain", labelAr: "مطر متجمد خفيف", nightLabelAr: "مطر متجمد خفيف" },
  67: { condition: "heavy-rain", labelAr: "مطر متجمد غزير", nightLabelAr: "مطر متجمد غزير" },
  71: { condition: "snow", labelAr: "ثلج خفيف", nightLabelAr: "ثلج خفيف" },
  73: { condition: "snow", labelAr: "ثلج", nightLabelAr: "ثلج" },
  75: { condition: "snow", labelAr: "ثلج كثيف", nightLabelAr: "ثلج كثيف" },
  77: { condition: "snow", labelAr: "حبيبات ثلجية", nightLabelAr: "حبيبات ثلجية" },
  80: { condition: "rain", labelAr: "زخات مطر خفيفة", nightLabelAr: "زخات مطر خفيفة" },
  81: { condition: "rain", labelAr: "زخات مطر", nightLabelAr: "زخات مطر" },
  82: { condition: "heavy-rain", labelAr: "زخات مطر غزيرة", nightLabelAr: "زخات مطر غزيرة" },
  85: { condition: "snow", labelAr: "زخات ثلجية", nightLabelAr: "زخات ثلجية" },
  86: { condition: "snow", labelAr: "زخات ثلجية كثيفة", nightLabelAr: "زخات ثلجية كثيفة" },
  95: { condition: "thunderstorm", labelAr: "عاصفة رعدية", nightLabelAr: "عاصفة رعدية" },
  96: { condition: "thunderstorm", labelAr: "عاصفة رعدية مع حبيبات برد", nightLabelAr: "عاصفة رعدية مع حبيبات برد" },
  99: { condition: "thunderstorm", labelAr: "عاصفة رعدية شديدة مع برد", nightLabelAr: "عاصفة رعدية شديدة مع برد" },
};

/** Returns the Arabic description of a WMO code. */
export function getWeatherLabelFromCode(code: number): string {
  return WMO_CODE_MAP[code]?.labelAr ?? "حالة جوية غير معروفة";
}

export function getWeatherConditionFromCode(code: number): WeatherCondition {
  return WMO_CODE_MAP[code]?.condition ?? "partly-cloudy";
}

/** Glyph (emoji) used to render the weather condition without extra assets. */
export const WEATHER_CONDITION_EMOJI: Record<WeatherCondition, string> = {
  clear: "☀️",
  "mostly-clear": "🌤️",
  "partly-cloudy": "⛅",
  overcast: "☁️",
  fog: "🌫️",
  drizzle: "🌦️",
  rain: "🌧️",
  "heavy-rain": "⛈️",
  thunderstorm: "⛈️",
  snow: "❄️",
  sandstorm: "🌪️",
};

export const WEATHER_CONDITION_LABEL_AR: Record<WeatherCondition, string> = {
  clear: "صحو",
  "mostly-clear": "صحو غالبًا",
  "partly-cloudy": "غائم جزئيًا",
  overcast: "غائم",
  fog: "شبورة",
  drizzle: "رذاذ",
  rain: "مطر",
  "heavy-rain": "مطر غزير",
  thunderstorm: "عواصف رعدية",
  snow: "ثلج",
  sandstorm: "عواصف رملية",
};

/** Night-aware emoji (moon instead of sun). */
export function getWeatherEmoji(
  condition: WeatherCondition,
  isNight = false
): string {
  if (isNight && condition === "clear") return "🌙";
  if (isNight && condition === "mostly-clear") return "🌙";
  return WEATHER_CONDITION_EMOJI[condition] ?? "🌤️";
}

/* ============================================================================
 * 2. Beaufort scale — wind speed (km/h) → Arabic description + strength
 * ==========================================================================*/

export interface WindDescriptor {
  beaufort: number;
  labelAr: string;
  /** 0 = calm … 12 = hurricane force */
  severity: "calm" | "light" | "moderate" | "fresh" | "strong" | "severe";
}

const BEAUFORT_TABLE: Array<{ max: number; beaufort: number; labelAr: string; severity: WindDescriptor["severity"] }> = [
  { max: 1, beaufort: 0, labelAr: "سكون تام", severity: "calm" },
  { max: 5, beaufort: 1, labelAr: "هواء خفيف جدًا", severity: "calm" },
  { max: 11, beaufort: 2, labelAr: "نسيم خفيف", severity: "light" },
  { max: 19, beaufort: 3, labelAr: "نسيم لطيف", severity: "light" },
  { max: 28, beaufort: 4, labelAr: "نسيم معتدل", severity: "moderate" },
  { max: 38, beaufort: 5, labelAr: "رياح نشطة", severity: "fresh" },
  { max: 49, beaufort: 6, labelAr: "رياح قوية", severity: "fresh" },
  { max: 61, beaufort: 7, labelAr: "رياح قوية جدًا", severity: "strong" },
  { max: 74, beaufort: 8, labelAr: "عاصفة", severity: "strong" },
  { max: 88, beaufort: 9, labelAr: "عاصفة قوية", severity: "severe" },
  { max: 102, beaufort: 10, labelAr: "عاصفة شديدة", severity: "severe" },
  { max: 117, beaufort: 11, labelAr: "عاصفة عنيفة", severity: "severe" },
  { max: Number.POSITIVE_INFINITY, beaufort: 12, labelAr: "إعصار", severity: "severe" },
];

export function getWindDescriptor(speedKmh: number): WindDescriptor {
  const found =
    BEAUFORT_TABLE.find((row) => speedKmh <= row.max) ??
    BEAUFORT_TABLE[BEAUFORT_TABLE.length - 1];
  return { beaufort: found.beaufort, labelAr: found.labelAr, severity: found.severity };
}

/** 16-point Arabic compass rose used for wind direction. */
const COMPASS_AR = [
  "الشمال",
  "الشمال الشرقي",
  "الشرق",
  "الجنوب الشرقي",
  "الجنوب",
  "الجنوب الغربي",
  "الغرب",
  "الشمال الغربي",
];

export function getWindDirectionLabel(degrees: number): string {
  if (!Number.isFinite(degrees)) return "—";
  const normalized = ((degrees % 360) + 360) % 360;
  return COMPASS_AR[Math.round(normalized / 45) % 8];
}

/* ============================================================================
 * 3. Helpers: UV index, comfort, day/night, sunrise reference
 * ==========================================================================*/

export function getUvLabel(uvIndex: number): { labelAr: string; level: "low" | "moderate" | "high" | "very-high" | "extreme" } {
  if (uvIndex < 3) return { labelAr: "منخفض", level: "low" };
  if (uvIndex < 6) return { labelAr: "متوسط", level: "moderate" };
  if (uvIndex < 8) return { labelAr: "مرتفع", level: "high" };
  if (uvIndex < 11) return { labelAr: "مرتفع جدًا", level: "very-high" };
  return { labelAr: "شديد الخطورة", level: "extreme" };
}

/** "الإحساس الفعلي" adjustments are provided by the API; this is a fallback. */
export function estimateApparentTemperature(
  temperatureC: number,
  humidityPercent: number
): number {
  if (humidityPercent === null || !Number.isFinite(humidityPercent)) return temperatureC;
  // Simplified Steadman heat-index style nudge (Egyptian summer humidity).
  if (temperatureC < 26) return Math.round(temperatureC * 10) / 10;
  const humidityFactor = (humidityPercent - 40) * 0.045;
  return Math.round((temperatureC + humidityFactor) * 10) / 10;
}

export function round1(value: number | null | undefined): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  return Math.round(value * 10) / 10;
}

/** Formats an ISO hour string into Arabic-friendly "٣ عصرًا" style labels. */
export function formatHourArabic(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const hours = date.getHours();
  const period =
    hours < 12 ? "صباحًا" : hours < 18 ? "عصرًا" : hours < 21 ? "مساءً" : "ليلًا";
  const display = hours % 12 === 0 ? 12 : hours % 12;
  return `${toArabicDigits(display)} ${period}`;
}

export function isNightHour(iso: string, sunrise: string, sunset: string): boolean {
  const t = new Date(iso).getTime();
  const rise = new Date(sunrise).getTime();
  const set = new Date(sunset).getTime();
  if (Number.isNaN(t) || Number.isNaN(rise) || Number.isNaN(set)) return false;
  return t < rise || t > set;
}

/* ============================================================================
 * 4. Open-Meteo request builder & response normaliser
 * ==========================================================================*/

export const OPEN_METEO_BASE_URL = "https://api.open-meteo.com/v1/forecast";

export interface WeatherQueryOptions {
  latitude: number;
  longitude: number;
  /** Hourly forecast days (Open-Meteo allows up to 16). */
  forecastDays?: number;
  timezone?: string;
}

/**
 * Builds the Open-Meteo request URL. No API key or registration is required,
 * and all data is served anonymously.
 */
export function buildOpenMeteoUrl({
  latitude,
  longitude,
  forecastDays = 7,
  timezone = "Africa/Cairo",
}: WeatherQueryOptions): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "precipitation",
      "weather_code",
      "cloud_cover",
      "pressure_msl",
      "surface_pressure",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
    ].join(","),
    hourly: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation_probability",
      "precipitation",
      "weather_code",
      "cloud_cover",
      "visibility",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
      "uv_index",
      "is_day",
      "dew_point_2m",
    ].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "apparent_temperature_max",
      "apparent_temperature_min",
      "sunrise",
      "sunset",
      "uv_index_max",
      "precipitation_sum",
      "precipitation_probability_max",
      "wind_speed_10m_max",
      "wind_direction_10m_dominant",
    ].join(","),
    timezone,
    forecast_days: String(Math.min(16, Math.max(1, forecastDays))),
  });
  return `${OPEN_METEO_BASE_URL}?${params.toString()}`;
}

/** Raw (loose) Open-Meteo payload shape used for normalisation. */
export interface OpenMeteoRawResponse {
  latitude?: number;
  longitude?: number;
  timezone?: string;
  utc_offset_seconds?: number;
  current?: Record<string, number | string | null>;
  hourly?: Record<string, Array<number | string | null> | undefined>;
  daily?: Record<string, Array<number | string | null> | undefined>;
}

function num(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Normalises the raw Open-Meteo payload into typed, Arabic-ready models. */
export function normaliseOpenMeteoResponse(raw: OpenMeteoRawResponse): {
  current: WeatherCurrentSnapshot;
  hourly: WeatherHourlyPoint[];
  daily: WeatherDayForecast[];
} {
  const hourlyRaw = raw.hourly ?? {};
  const times = (hourlyRaw.time as string[] | undefined) ?? [];
  const dailyRawEarly = raw.daily ?? {};
  const dayTimesRaw = (dailyRawEarly.time as string[] | undefined) ?? [];
  const sunriseList = (dailyRawEarly.sunrise as string[] | undefined) ?? [];
  const sunsetList = (dailyRawEarly.sunset as string[] | undefined) ?? [];

  // Map each calendar day (YYYY-MM-DD) to its sunrise / sunset timestamps
  const dayBounds = dayTimesRaw.map((day, i) => ({
    day,
    sunrise: sunriseList[i] ?? "",
    sunset: sunsetList[i] ?? "",
  }));

  const hourly: WeatherHourlyPoint[] = times.map((time, i) => {
    const code = num(hourlyRaw.weather_code?.[i]) ?? 0;
    const condition = getWeatherConditionFromCode(code);
    const dayKey = time.slice(0, 10);
    const bounds = dayBounds.find((b) => b.day === dayKey);
    const isDayFlag = num(hourlyRaw.is_day?.[i]);
    const isNight =
      isDayFlag !== null
        ? isDayFlag === 0
        : bounds
        ? isNightHour(time, bounds.sunrise || time, bounds.sunset || time)
        : false;

    return {
      time,
      hourLabelAr: formatHourArabic(time),
      temperatureC: round1(num(hourlyRaw.temperature_2m?.[i])) ?? 0,
      apparentTemperatureC:
        round1(num(hourlyRaw.apparent_temperature?.[i])) ??
        round1(num(hourlyRaw.temperature_2m?.[i])) ??
        0,
      humidityPercent: Math.round(num(hourlyRaw.relative_humidity_2m?.[i]) ?? 0),
      precipitationProbability: Math.round(
        num(hourlyRaw.precipitation_probability?.[i]) ?? 0
      ),
      precipitationMm: round1(num(hourlyRaw.precipitation?.[i])) ?? 0,
      cloudCoverPercent: Math.round(num(hourlyRaw.cloud_cover?.[i]) ?? 0),
      visibilityMeters: Math.round(num(hourlyRaw.visibility?.[i]) ?? 0),
      windSpeedKmh: round1(num(hourlyRaw.wind_speed_10m?.[i])) ?? 0,
      windGustKmh: round1(num(hourlyRaw.wind_gusts_10m?.[i])) ?? 0,
      windDirectionDeg: Math.round(num(hourlyRaw.wind_direction_10m?.[i]) ?? 0),
      uvIndex: round1(num(hourlyRaw.uv_index?.[i])) ?? 0,
      dewPointC: round1(num(hourlyRaw.dew_point_2m?.[i])),
      weatherCode: code,
      condition,
      labelAr: getWeatherLabelFromCode(code),
      isNight,
    };
  });

  const dailyRaw = raw.daily ?? {};
  const dayTimes = (dailyRaw.time as string[] | undefined) ?? [];
  const daily: WeatherDayForecast[] = dayTimes.map((day, i) => {
    const code = num(dailyRaw.weather_code?.[i]) ?? 0;
    return {
      date: day,
      weatherCode: code,
      condition: getWeatherConditionFromCode(code),
      labelAr: getWeatherLabelFromCode(code),
      maxTempC: round1(num(dailyRaw.temperature_2m_max?.[i])) ?? 0,
      minTempC: round1(num(dailyRaw.temperature_2m_min?.[i])) ?? 0,
      apparentMaxC: round1(num(dailyRaw.apparent_temperature_max?.[i])),
      apparentMinC: round1(num(dailyRaw.apparent_temperature_min?.[i])),
      sunrise: String(dailyRaw.sunrise?.[i] ?? ""),
      sunset: String(dailyRaw.sunset?.[i] ?? ""),
      uvIndexMax: round1(num(dailyRaw.uv_index_max?.[i])) ?? 0,
      precipitationSumMm: round1(num(dailyRaw.precipitation_sum?.[i])) ?? 0,
      precipitationProbabilityMax: Math.round(
        num(dailyRaw.precipitation_probability_max?.[i]) ?? 0
      ),
      windSpeedMaxKmh: round1(num(dailyRaw.wind_speed_10m_max?.[i])) ?? 0,
      windDirectionDominant: Math.round(
        num(dailyRaw.wind_direction_10m_dominant?.[i]) ?? 0
      ),
    };
  });

  const currentRaw = raw.current ?? {};
  const currentCode = num(currentRaw.weather_code) ?? 0;
  const current: WeatherCurrentSnapshot = {
    time: String(currentRaw.time ?? new Date().toISOString()),
    temperatureC: round1(num(currentRaw.temperature_2m)) ?? 0,
    apparentTemperatureC:
      round1(num(currentRaw.apparent_temperature)) ??
      round1(num(currentRaw.temperature_2m)) ??
      0,
    humidityPercent: Math.round(num(currentRaw.relative_humidity_2m) ?? 0),
    precipitationMm: round1(num(currentRaw.precipitation)) ?? 0,
    cloudCoverPercent: Math.round(num(currentRaw.cloud_cover) ?? 0),
    pressureHpa: round1(num(currentRaw.pressure_msl)),
    surfacePressureHpa: round1(num(currentRaw.surface_pressure)),
    windSpeedKmh: round1(num(currentRaw.wind_speed_10m)) ?? 0,
    windGustKmh: round1(num(currentRaw.wind_gusts_10m)) ?? 0,
    windDirectionDeg: Math.round(num(currentRaw.wind_direction_10m) ?? 0),
    isDay: num(currentRaw.is_day) !== 0,
    weatherCode: currentCode,
    condition: getWeatherConditionFromCode(currentCode),
    labelAr: getWeatherLabelFromCode(currentCode),
    uvIndex: hourly[0]?.uvIndex ?? null,
    visibilityMeters: hourly[0]?.visibilityMeters ?? null,
  };

  return { current, hourly, daily };
}


/** Returns the index of the hourly point closest to "now" (in the API timezone). */
/** Egypt's IANA timezone — the default for all 27 governorates. */
export const EGYPT_TIMEZONE = "Africa/Cairo";

/**
 * IANA timezone for a location: world cities keep their own zone, Egyptian
 * governorates/markazes/villages all use Africa/Cairo.
 */
export function getTimezoneForLocation(location: {
  timezone?: string;
  governorateId?: string;
  isGlobalCity?: boolean;
}): string {
  if (location.timezone && location.timezone.trim()) return location.timezone;
  if (location.isGlobalCity || location.governorateId?.startsWith("world-")) {
    return "UTC";
  }
  return EGYPT_TIMEZONE;
}

/**
 * Current wall-clock date/hour inside a given IANA timezone.
 * Used so "now" is always the *location's* current hour (e.g. Egypt while the
 * visitor's device is elsewhere), and so the page advances by itself at the
 * top of every hour instead of staying frozen on the hour it was opened.
 */
export function getNowInTimezone(
  timezone: string,
  now: Date = new Date()
): { dateKey: string; hourKey: string; hour: number; minute: number } {
  const safeZone = timezone && timezone.trim() ? timezone : EGYPT_TIMEZONE;
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: safeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const pick = (type: string) =>
      parts.find((part) => part.type === type)?.value ?? "";

    const dateKey = `${pick("year")}-${pick("month")}-${pick("day")}`;
    const rawHour = Number(pick("hour"));
    const hour = Number.isFinite(rawHour) ? rawHour % 24 : now.getUTCHours();
    const minute = Number(pick("minute")) || 0;
    const hourKey = `${dateKey}T${String(hour).padStart(2, "0")}:00`;
    return { dateKey, hourKey, hour, minute };
  } catch {
    const iso = now.toISOString();
    const dateKey = iso.slice(0, 10);
    const hour = now.getUTCHours();
    return {
      dateKey,
      hourKey: `${dateKey}T${String(hour).padStart(2, "0")}:00`,
      hour,
      minute: now.getUTCMinutes(),
    };
  }
}

/**
 * The hourly bucket that should be highlighted as "now": derived from the
 * device clock *in the location timezone*, so a cached or slightly stale
 * payload never pins the highlight to an old hour such as 1 PM.
 */
export function resolveCurrentHourKey(
  timezone: string,
  payloadCurrentTime?: string | null
): string {
  if (payloadCurrentTime) {
    const parsed = new Date(payloadCurrentTime);
    if (!Number.isNaN(parsed.getTime())) {
      const ageMinutes = Math.abs(Date.now() - parsed.getTime()) / 60_000;
      if (ageMinutes <= 90) {
        return `${payloadCurrentTime.slice(0, 13)}:00`;
      }
    }
  }
  return getNowInTimezone(timezone).hourKey;
}

/** True when a payload's `current.time` is older than `maxAgeMinutes`. */
export function isWeatherSnapshotFresh(
  currentTime: string | null | undefined,
  maxAgeMinutes = 90
): boolean {
  if (!currentTime) return false;
  const parsed = new Date(currentTime);
  if (Number.isNaN(parsed.getTime())) return false;
  return Math.abs(Date.now() - parsed.getTime()) / 60_000 <= maxAgeMinutes;
}

/** Returns the index of the hourly point closest to "now" (in the API timezone). */
export function findCurrentHourIndex(hourly: WeatherHourlyPoint[]): number {
  if (hourly.length === 0) return 0;
  const now = Date.now();
  let best = 0;
  let bestDiff = Number.POSITIVE_INFINITY;
  for (let i = 0; i < hourly.length; i++) {
    const diff = Math.abs(new Date(hourly[i].time).getTime() - now);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  }
  return best;
}

/** Aggregates a full day of hourly points into a min/max/average summary. */
export function summariseDay(hours: WeatherHourlyPoint[]): {
  minTempC: number | null;
  maxTempC: number | null;
  avgTempC: number | null;
  maxWindKmh: number | null;
  totalPrecipitationMm: number;
  dominantCondition: WeatherCondition | null;
} {
  if (hours.length === 0) {
    return {
      minTempC: null,
      maxTempC: null,
      avgTempC: null,
      maxWindKmh: null,
      totalPrecipitationMm: 0,
      dominantCondition: null,
    };
  }
  const temps = hours.map((h) => h.temperatureC).filter((t) => Number.isFinite(t));
  const winds = hours.map((h) => h.windSpeedKmh).filter((w) => Number.isFinite(w));
  const rain = hours.reduce((sum, h) => sum + (h.precipitationMm || 0), 0);
  const counts = new Map<WeatherCondition, number>();
  for (const h of hours) {
    counts.set(h.condition, (counts.get(h.condition) ?? 0) + 1);
  }
  let dominant: WeatherCondition | null = null;
  let maxCount = -1;
  for (const [condition, count] of counts) {
    if (count > maxCount) {
      maxCount = count;
      dominant = condition;
    }
  }
  return {
    minTempC: temps.length ? Math.min(...temps) : null,
    maxTempC: temps.length ? Math.max(...temps) : null,
    avgTempC: temps.length
      ? Math.round((temps.reduce((a, b) => a + b, 0) / temps.length) * 10) / 10
      : null,
    maxWindKmh: winds.length ? Math.max(...winds) : null,
    totalPrecipitationMm: Math.round(rain * 10) / 10,
    dominantCondition: dominant,
  };
}
