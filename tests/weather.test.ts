import { describe, expect, it } from "vitest";
import {
  getNowInTimezone,
  isWeatherSnapshotFresh,
  resolveCurrentHourKey,
  buildOpenMeteoUrl,
  formatHourArabic,
  getUvLabel,
  getWeatherConditionFromCode,
  getWeatherEmoji,
  getWeatherLabelFromCode,
  getWindDescriptor,
  getWindDirectionLabel,
  isNightHour,
  normaliseOpenMeteoResponse,
  summariseDay,
  OPEN_METEO_BASE_URL,
} from "@/lib/weather";
import {
  buildArchiveDayUrl,
  buildArchiveUrl,
  normaliseArchiveDays,
  normaliseArchiveHours,
  summariseArchiveMonths,
  getArchiveYearStartDate,
  ARABIC_MONTH_NAMES,
} from "@/lib/weather/archive";
import {
  searchAllLocations,
  globalCityToUserLocation,
  formatLocationNameAr,
  WEATHER_LOCATION_COUNTS,
} from "@/lib/weather/locations";
import { GLOBAL_CITIES_WEATHER } from "@/data/world-cities-weather";
import { EGYPT_GOVERNORATES } from "@/data/egypt-governorates";

describe("Weather — WMO mapping", () => {
  it("maps the main WMO codes to Arabic labels and conditions", () => {
    expect(getWeatherLabelFromCode(0)).toBe("صحو تمامًا");
    expect(getWeatherLabelFromCode(3)).toBe("غائم كليًا");
    expect(getWeatherLabelFromCode(65)).toBe("مطر غزير");
    expect(getWeatherLabelFromCode(95)).toBe("عاصفة رعدية");
    expect(getWeatherConditionFromCode(0)).toBe("clear");
    expect(getWeatherConditionFromCode(61)).toBe("rain");
    expect(getWeatherConditionFromCode(95)).toBe("thunderstorm");
  });

  it("falls back gracefully for unknown codes", () => {
    expect(getWeatherLabelFromCode(999)).toBe("حالة جوية غير معروفة");
    expect(getWeatherConditionFromCode(999)).toBe("partly-cloudy");
  });

  it("uses a moon emoji at night for clear skies only", () => {
    expect(getWeatherEmoji("clear", false)).toBe("☀️");
    expect(getWeatherEmoji("clear", true)).toBe("🌙");
    expect(getWeatherEmoji("rain", true)).toBe("🌧️");
  });
});

describe("Weather — wind & UV scales", () => {
  it("converts wind speeds to Beaufort bands", () => {
    expect(getWindDescriptor(0).beaufort).toBe(0);
    expect(getWindDescriptor(8).beaufort).toBe(2);
    expect(getWindDescriptor(45).beaufort).toBe(6);
    expect(getWindDescriptor(150).beaufort).toBe(12);
    expect(getWindDescriptor(150).severity).toBe("severe");
  });

  it("labels the 8-point Arabic compass", () => {
    expect(getWindDirectionLabel(0)).toBe("الشمال");
    expect(getWindDirectionLabel(90)).toBe("الشرق");
    expect(getWindDirectionLabel(180)).toBe("الجنوب");
    expect(getWindDirectionLabel(270)).toBe("الغرب");
    expect(getWindDirectionLabel(359)).toBe("الشمال");
    expect(getWindDirectionLabel(Number.NaN)).toBe("—");
  });

  it("labels UV bands", () => {
    expect(getUvLabel(1).level).toBe("low");
    expect(getUvLabel(4).level).toBe("moderate");
    expect(getUvLabel(7).level).toBe("high");
    expect(getUvLabel(9).level).toBe("very-high");
    expect(getUvLabel(12).level).toBe("extreme");
  });
});

describe("Weather — Open-Meteo request building", () => {
  it("clamps forecast days between 1 and 16", () => {
    const low = buildOpenMeteoUrl({ latitude: 30.04, longitude: 31.23, forecastDays: 0 });
    const high = buildOpenMeteoUrl({ latitude: 30.04, longitude: 31.23, forecastDays: 99 });
    expect(low).toContain("forecast_days=1");
    expect(high).toContain("forecast_days=16");
    expect(low.startsWith(OPEN_METEO_BASE_URL)).toBe(true);
  });

  it("requests current, hourly and daily blocks with the location timezone", () => {
    const url = buildOpenMeteoUrl({
      latitude: 25.69,
      longitude: 32.64,
      forecastDays: 7,
      timezone: "Africa/Cairo",
    });
    expect(url).toContain("temperature_2m");
    expect(url).toContain("uv_index");
    expect(url).toContain("sunrise");
    expect(url).toContain("timezone=Africa%2FCairo");
  });
});

describe("Weather — response normalisation", () => {
  const raw = {
    latitude: 30.04,
    longitude: 31.23,
    timezone: "Africa/Cairo",
    current: {
      time: "2026-10-20T14:00",
      temperature_2m: 31.4,
      apparent_temperature: 34.2,
      relative_humidity_2m: 55,
      precipitation: 0,
      cloud_cover: 20,
      pressure_msl: 1012.5,
      wind_speed_10m: 18,
      wind_direction_10m: 315,
      wind_gusts_10m: 30,
      weather_code: 1,
      is_day: 1,
    },
    hourly: {
      time: ["2026-10-20T00:00", "2026-10-20T12:00", "2026-10-20T23:00"],
      temperature_2m: [22, 31, 25],
      apparent_temperature: [21, 34, 26],
      relative_humidity_2m: [70, 40, 60],
      precipitation_probability: [0, 0, 10],
      precipitation: [0, 0, 0.2],
      weather_code: [0, 1, 3],
      cloud_cover: [0, 10, 80],
      visibility: [20000, 24000, 12000],
      wind_speed_10m: [8, 20, 12],
      wind_direction_10m: [0, 315, 270],
      wind_gusts_10m: [12, 32, 18],
      uv_index: [0, 7.5, 0],
      is_day: [0, 1, 0],
      dew_point_2m: [16, 18, 19],
    },
    daily: {
      time: ["2026-10-20"],
      weather_code: [1],
      temperature_2m_max: [33],
      temperature_2m_min: [21],
      apparent_temperature_max: [36],
      apparent_temperature_min: [20],
      sunrise: ["2026-10-20T06:01"],
      sunset: ["2026-10-20T17:44"],
      uv_index_max: [7.5],
      precipitation_sum: [0.2],
      precipitation_probability_max: [10],
      wind_speed_10m_max: [20],
      wind_direction_10m_dominant: [315],
    },
  };

  it("normalises current, hourly and daily sections", () => {
    const { current, hourly, daily } = normaliseOpenMeteoResponse(raw);
    expect(current.temperatureC).toBe(31.4);
    expect(current.apparentTemperatureC).toBe(34.2);
    expect(current.isDay).toBe(true);
    expect(current.labelAr).toBe("صحو إلى غائم قليلًا");
    expect(hourly).toHaveLength(3);
    expect(daily).toHaveLength(1);
    expect(daily[0].maxTempC).toBe(33);
    expect(daily[0].sunrise).toBe("2026-10-20T06:01");
  });

  it("marks night hours correctly", () => {
    const { hourly } = normaliseOpenMeteoResponse(raw);
    expect(hourly[0].isNight).toBe(true);
    expect(hourly[1].isNight).toBe(false);
    expect(hourly[2].isNight).toBe(true);
  });

  it("summarises a day of hourly points", () => {
    const { hourly } = normaliseOpenMeteoResponse(raw);
    const summary = summariseDay(hourly);
    expect(summary.minTempC).toBe(22);
    expect(summary.maxTempC).toBe(31);
    expect(summary.totalPrecipitationMm).toBe(0.2);
    expect(summary.dominantCondition).not.toBeNull();
  });

  it("tolerates a completely empty payload", () => {
    const { current, hourly, daily } = normaliseOpenMeteoResponse({});
    expect(hourly).toEqual([]);
    expect(daily).toEqual([]);
    expect(current.temperatureC).toBe(0);
  });

  it("detects night via sunrise/sunset when is_day is missing", () => {
    expect(
      isNightHour("2026-10-20T05:00", "2026-10-20T06:01", "2026-10-20T17:44")
    ).toBe(true);
    expect(
      isNightHour("2026-10-20T12:00", "2026-10-20T06:01", "2026-10-20T17:44")
    ).toBe(false);
  });

  it("formats hour labels in Arabic", () => {
    expect(formatHourArabic("2026-10-20T15:00")).toContain("عصرًا");
    expect(formatHourArabic("nonsense")).toBe("—");
  });
});

describe("Weather — live clock (auto current hour)", () => {
  // 2026-10-20T09:05:00Z → Cairo (UTC+3 in DST) = 12:05 local
  const now = new Date("2026-10-20T09:05:00Z");

  it("derives the local date and hour in the location timezone", () => {
    const cairo = getNowInTimezone("Africa/Cairo", now);
    expect(cairo.hour).toBe(12);
    expect(cairo.minute).toBe(5);
    expect(cairo.hourKey).toBe("2026-10-20T12:00");
    expect(cairo.dateKey).toBe("2026-10-20");

    const london = getNowInTimezone("Europe/London", now);
    expect(london.hourKey).toBe("2026-10-20T10:00");
  });

  it("falls back safely for unknown timezones", () => {
    const zone = getNowInTimezone("Not/AZone", now);
    expect(zone.hourKey).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:00$/);
  });

  it("trusts a fresh payload hour but ignores a stale one", () => {
    const fresh = new Date().toISOString().slice(0, 16);
    expect(resolveCurrentHourKey("Africa/Cairo", fresh)).toBe(
      `${fresh.slice(0, 13)}:00`
    );
    const live = resolveCurrentHourKey("Africa/Cairo", "2025-01-01T13:00");
    expect(live).toBe(getNowInTimezone("Africa/Cairo").hourKey);
    expect(live).not.toBe("2025-01-01T13:00");
  });

  it("detects snapshot freshness", () => {
    expect(isWeatherSnapshotFresh(new Date().toISOString())).toBe(true);
    expect(isWeatherSnapshotFresh("2020-01-01T13:00")).toBe(false);
    expect(isWeatherSnapshotFresh(null)).toBe(false);
  });
});

describe("Weather — archive engine", () => {
  const archiveRaw = {
    latitude: 30.04,
    longitude: 31.23,
    timezone: "Africa/Cairo",
    daily: {
      time: ["2025-11-01", "2025-11-02", "2025-11-03"],
      weather_code: [0, 61, 2],
      temperature_2m_max: [28.5, 24, 27],
      temperature_2m_min: [17, 15.5, 16],
      precipitation_sum: [0, 5.5, 0],
    },
  };

  it("builds archive URLs for ranges and single days", () => {
    const range = buildArchiveUrl({
      latitude: 30.04,
      longitude: 31.23,
      startDate: "2025-01-01",
      endDate: "2025-12-31",
    });
    expect(range).toContain("archive-api.open-meteo.com");
    expect(range).toContain("start_date=2025-01-01");
    expect(range).toContain("end_date=2025-12-31");
    const single = buildArchiveDayUrl({
      latitude: 30.04,
      longitude: 31.23,
      date: "2025-06-15",
    });
    expect(single).toContain("start_date=2025-06-15");
    expect(single).toContain("end_date=2025-06-15");
  });

  it("normalises daily archive rows and skips incomplete ones", () => {
    const withGap = {
      ...archiveRaw,
      daily: {
        ...archiveRaw.daily,
        temperature_2m_max: [28.5, null, 27],
      },
    };
    const days = normaliseArchiveDays(archiveRaw);
    expect(days).toHaveLength(3);
    expect(days[1].precipitationSumMm).toBe(5.5);
    expect(days[1].condition).toBe("rain");
    expect(days[0].month).toBe(11);
    expect(normaliseArchiveDays(withGap)).toHaveLength(2);
  });

  it("aggregates monthly normals including hottest/coldest days", () => {
    const months = summariseArchiveMonths(normaliseArchiveDays(archiveRaw));
    expect(months).toHaveLength(12);
    expect(months[10].labelAr).toBe(ARABIC_MONTH_NAMES[10]);
    expect(months[10].avgMaxC).toBeCloseTo(26.5, 1);
    expect(months[10].daysWithRain).toBe(1);
    expect(months[10].hottestDay?.date).toBe("2025-11-01");
    expect(months[10].coldestDay?.date).toBe("2025-11-02");
    expect(months[0].avgMaxC).toBe(0);
  });

  it("normalises archive hours for a single historical day", () => {
    const hours = normaliseArchiveHours({
      hourly: {
        time: ["2025-06-15T00:00", "2025-06-15T13:00"],
        temperature_2m: [24, 36],
        apparent_temperature: [25, 40],
        relative_humidity_2m: [65, 30],
        precipitation: [0, 0],
        precipitation_probability: [0, 0],
        weather_code: [0, 0],
        cloud_cover: [0, 5],
        visibility: [24000, 24000],
        wind_speed_10m: [10, 22],
        wind_direction_10m: [0, 315],
        wind_gusts_10m: [15, 30],
        uv_index: [0, 10],
        is_day: [0, 1],
        dew_point_2m: [17, 15],
      },
    });
    expect(hours).toHaveLength(2);
    expect(hours[1].temperatureC).toBe(36);
    expect(hours[0].isNight).toBe(true);
    expect(hours[1].isNight).toBe(false);
  });

  it("computes a 365-day archive window", () => {
    expect(getArchiveYearStartDate("2026-10-20")).toBe("2025-10-20");
  });
});

describe("Weather — location search across Egypt and the world", () => {
  it("counts all governorates, markazes and villages", () => {
    expect(WEATHER_LOCATION_COUNTS.governorates).toBe(EGYPT_GOVERNORATES.length);
    expect(WEATHER_LOCATION_COUNTS.governorates).toBe(27);
    expect(WEATHER_LOCATION_COUNTS.markazes).toBeGreaterThan(400);
    expect(WEATHER_LOCATION_COUNTS.villages).toBeGreaterThan(5000);
  });

  it("finds a governorate by Arabic name", () => {
    const results = searchAllLocations("دمياط", { limit: 20 });
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].location.governorateId).toBe("damietta");
  });

  it("finds villages and reports their parents", () => {
    const results = searchAllLocations("كفر سعد", { includeVillages: true });
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((match) => match.kind === "markaz" || match.kind === "village")).toBe(
      true
    );
  });

  it("returns nothing for an empty query", () => {
    expect(searchAllLocations("   ")).toEqual([]);
  });

  it("finds world capitals and converts them to locations", () => {
    const results = searchAllLocations("لندن", { limit: 5 });
    expect(results.some((match) => match.kind === "world")).toBe(true);
    const london = GLOBAL_CITIES_WEATHER.find((city) => city.nameEn === "London");
    expect(london).toBeDefined();
    const location = globalCityToUserLocation(london!);
    expect(location.isGlobalCity).toBe(true);
    expect(location.timezone).toBe("Europe/London");
    expect(formatLocationNameAr(location)).toContain("لندن");
  });

  it("exposes at least 80 curated world cities with valid coordinates", () => {
    expect(GLOBAL_CITIES_WEATHER.length).toBeGreaterThanOrEqual(80);
    for (const city of GLOBAL_CITIES_WEATHER) {
      expect(Math.abs(city.latitude)).toBeLessThanOrEqual(90);
      expect(Math.abs(city.longitude)).toBeLessThanOrEqual(180);
      expect(city.timezone.length).toBeGreaterThan(0);
    }
  });

  it("respects the result limit", () => {
    expect(searchAllLocations("ا", { limit: 5 }).length).toBeLessThanOrEqual(5);
  });
});
