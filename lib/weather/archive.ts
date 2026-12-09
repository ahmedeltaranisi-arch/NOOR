import { toArabicDigits } from "@/lib/utils";
import type {
  WeatherArchiveDay,
  WeatherArchiveDayPayload,
  WeatherArchiveMonth,
  WeatherArchiveYearPayload,
  WeatherCondition,
  WeatherHourlyPoint,
} from "@/types";
import {
  findCurrentHourIndex,
  getWeatherConditionFromCode,
  getWeatherLabelFromCode,
  round1,
} from "@/lib/weather";

/**
 * Weather archive — real observed data (ERA5 reanalysis) from Open-Meteo.
 * This is what makes "all days of the year" possible: the past ~12 months are
 * fetched day by day, not synthesised.
 */
export const OPEN_METEO_ARCHIVE_BASE_URL =
  "https://archive-api.open-meteo.com/v1/archive";

export interface OpenMeteoArchiveRaw {
  latitude?: number;
  longitude?: number;
  timezone?: string;
  hourly?: Record<string, Array<number | string | null> | undefined>;
  daily?: Record<string, Array<number | string | null> | undefined>;
}

/** Builds the archive URL for daily summaries over a date range (≤ 366 days). */
export function buildArchiveUrl({
  latitude,
  longitude,
  startDate,
  endDate,
  timezone = "Africa/Cairo",
}: {
  latitude: number;
  longitude: number;
  startDate: string;
  endDate: string;
  timezone?: string;
}): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    start_date: startDate,
    end_date: endDate,
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_sum",
    ].join(","),
    timezone,
  });
  return `${OPEN_METEO_ARCHIVE_BASE_URL}?${params.toString()}`;
}

/** Builds the archive URL for one specific historical day (hourly detail). */
export function buildArchiveDayUrl({
  latitude,
  longitude,
  date,
  timezone = "Africa/Cairo",
}: {
  latitude: number;
  longitude: number;
  date: string;
  timezone?: string;
}): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    start_date: date,
    end_date: date,
    hourly: [
      "temperature_2m",
      "apparent_temperature",
      "relative_humidity_2m",
      "precipitation",
      "precipitation_probability",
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
    timezone,
  });
  return `${OPEN_METEO_ARCHIVE_BASE_URL}?${params.toString()}`;
}

function num(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export const ARABIC_MONTH_NAMES = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
] as const;

/** "١١ ص / ٣ ع / ٧ م" style label for an archive hour string. */
export function formatArchiveHourArabic(iso: string): string {
  const rawHour = Number(iso.slice(11, 13));
  if (!Number.isFinite(rawHour)) return "—";
  const hour = ((rawHour % 24) + 24) % 24;
  const period =
    hour < 12 ? "ص" : hour < 15 ? "ظ" : hour < 18 ? "ع" : hour < 21 ? "م" : "ل";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${toArabicDigits(display)} ${period}`;
}

function conditionOf(code: number): WeatherCondition {
  return getWeatherConditionFromCode(code);
}

/** Normalises the archive daily payload into a full list of days. */
export function normaliseArchiveDays(raw: OpenMeteoArchiveRaw): WeatherArchiveDay[] {
  const daily = raw.daily ?? {};
  const dates = (daily.time as string[] | undefined) ?? [];
  const maxes = (daily.temperature_2m_max as number[] | undefined) ?? [];
  const mins = (daily.temperature_2m_min as number[] | undefined) ?? [];
  const rain = (daily.precipitation_sum as number[] | undefined) ?? [];
  const codes = (daily.weather_code as number[] | undefined) ?? [];

  const days: WeatherArchiveDay[] = [];
  for (let i = 0; i < dates.length; i++) {
    const maxTemp = num(maxes[i]);
    const minTemp = num(mins[i]);
    if (maxTemp === null || minTemp === null) continue;
    const code = num(codes[i]) ?? 0;
    days.push({
      date: dates[i],
      month: Number(dates[i].slice(5, 7)),
      maxTempC: round1(maxTemp) ?? maxTemp,
      minTempC: round1(minTemp) ?? minTemp,
      precipitationSumMm: round1(num(rain[i])) ?? 0,
      weatherCode: code,
      condition: conditionOf(code),
      labelAr: getWeatherLabelFromCode(code),
    });
  }
  return days;
}

/** Aggregates days into the 12 monthly normals. */
export function summariseArchiveMonths(
  days: WeatherArchiveDay[]
): WeatherArchiveMonth[] {
  const months: WeatherArchiveMonth[] = [];
  for (let month = 1; month <= 12; month++) {
    const bucket = days.filter((day) => day.month === month);
    if (bucket.length === 0) {
      months.push({
        month,
        labelAr: ARABIC_MONTH_NAMES[month - 1],
        avgMaxC: 0,
        avgMinC: 0,
        totalPrecipitationMm: 0,
        daysWithRain: 0,
        hottestDay: null,
        coldestDay: null,
      });
      continue;
    }
    const avgMax =
      bucket.reduce((sum, day) => sum + day.maxTempC, 0) / bucket.length;
    const avgMin =
      bucket.reduce((sum, day) => sum + day.minTempC, 0) / bucket.length;
    const totalRain = bucket.reduce(
      (sum, day) => sum + day.precipitationSumMm,
      0
    );
    const hottest = bucket.reduce((best, day) =>
      day.maxTempC > best.maxTempC ? day : best
    );
    const coldest = bucket.reduce((best, day) =>
      day.minTempC < best.minTempC ? day : best
    );
    months.push({
      month,
      labelAr: ARABIC_MONTH_NAMES[month - 1],
      avgMaxC: Math.round(avgMax * 10) / 10,
      avgMinC: Math.round(avgMin * 10) / 10,
      totalPrecipitationMm: Math.round(totalRain * 10) / 10,
      daysWithRain: bucket.filter((day) => day.precipitationSumMm >= 0.1).length,
      hottestDay: hottest,
      coldestDay: coldest,
    });
  }
  return months;
}

/** Normalises the archive hourly payload for a single historical day. */
export function normaliseArchiveHours(
  raw: OpenMeteoArchiveRaw
): WeatherHourlyPoint[] {
  const hourly = raw.hourly ?? {};
  const times = (hourly.time as string[] | undefined) ?? [];
  return times.map((time, i) => {
    const code = num(hourly.weather_code?.[i]) ?? 0;
    const isDayFlag = num(hourly.is_day?.[i]);
    return {
      time,
      hourLabelAr: formatArchiveHourArabic(time),
      temperatureC: round1(num(hourly.temperature_2m?.[i])) ?? 0,
      apparentTemperatureC: round1(num(hourly.apparent_temperature?.[i])) ?? 0,
      humidityPercent: Math.round(num(hourly.relative_humidity_2m?.[i]) ?? 0),
      precipitationProbability: Math.round(
        num(hourly.precipitation_probability?.[i]) ?? 0
      ),
      precipitationMm: round1(num(hourly.precipitation?.[i])) ?? 0,
      cloudCoverPercent: Math.round(num(hourly.cloud_cover?.[i]) ?? 0),
      visibilityMeters: Math.round(num(hourly.visibility?.[i]) ?? 0),
      windSpeedKmh: round1(num(hourly.wind_speed_10m?.[i])) ?? 0,
      windGustKmh: round1(num(hourly.wind_gusts_10m?.[i])) ?? 0,
      windDirectionDeg: Math.round(num(hourly.wind_direction_10m?.[i]) ?? 0),
      uvIndex: round1(num(hourly.uv_index?.[i])) ?? 0,
      dewPointC: round1(num(hourly.dew_point_2m?.[i])),
      weatherCode: code,
      condition: conditionOf(code),
      labelAr: getWeatherLabelFromCode(code),
      isNight: isDayFlag !== null ? isDayFlag === 0 : false,
    };
  });
}

/** Yesterday's date key (local, Africa/Cairo) — archive lags ~5 days. */
export function getArchiveSafeEndDate(now: Date = new Date()): string {
  const safe = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
  return safe.toISOString().slice(0, 10);
}

/** Start date for a "whole year" archive window (366 days back). */
export function getArchiveYearStartDate(endDate: string): string {
  const end = new Date(`${endDate}T00:00:00Z`);
  const start = new Date(end.getTime() - 365 * 24 * 60 * 60 * 1000);
  return start.toISOString().slice(0, 10);
}

/** Builds a full year archive payload from raw days. */
export function buildArchiveYearPayload({
  raw,
  latitude,
  longitude,
  timezone,
  placeNameAr,
  startDate,
  endDate,
}: {
  raw: OpenMeteoArchiveRaw;
  latitude: number;
  longitude: number;
  timezone: string;
  placeNameAr: string;
  startDate: string;
  endDate: string;
}): WeatherArchiveYearPayload {
  const days = normaliseArchiveDays(raw);
  return {
    latitude: raw.latitude ?? latitude,
    longitude: raw.longitude ?? longitude,
    timezone: raw.timezone ?? timezone,
    placeNameAr,
    startDate,
    endDate,
    days,
    months: summariseArchiveMonths(days),
  };
}

/** Builds the single-day archive payload (24 hourly points). */
export function buildArchiveDayPayload({
  raw,
  latitude,
  longitude,
  timezone,
  placeNameAr,
  date,
}: {
  raw: OpenMeteoArchiveRaw;
  latitude: number;
  longitude: number;
  timezone: string;
  placeNameAr: string;
  date: string;
}): WeatherArchiveDayPayload {
  const hours = normaliseArchiveHours(raw);
  const dailyRaw = raw.daily ?? {};
  const days = normaliseArchiveDays(raw);
  const summary = days[0] ?? {
    date,
    month: Number(date.slice(5, 7)),
    maxTempC: hours.length
      ? Math.max(...hours.map((hour) => hour.temperatureC))
      : 0,
    minTempC: hours.length
      ? Math.min(...hours.map((hour) => hour.temperatureC))
      : 0,
    precipitationSumMm: Math.round(
      hours.reduce((sum, hour) => sum + hour.precipitationMm, 0) * 10
    ) / 10,
    weatherCode:
      (dailyRaw.weather_code?.[0] as number | undefined) ??
      hours.find((hour) => hour.weatherCode !== 0)?.weatherCode ??
      0,
    condition: conditionOf(
      (dailyRaw.weather_code?.[0] as number | undefined) ?? 0
    ),
    labelAr: getWeatherLabelFromCode(
      (dailyRaw.weather_code?.[0] as number | undefined) ?? 0
    ),
  };
  return {
    latitude: raw.latitude ?? latitude,
    longitude: raw.longitude ?? longitude,
    timezone: raw.timezone ?? timezone,
    placeNameAr,
    date,
    hours,
    day: summary,
  };
}

export { findCurrentHourIndex };
