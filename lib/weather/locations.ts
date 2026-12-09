import type { GlobalCityWeather, UserLocation } from "@/types";
import { EGYPT_GOVERNORATES } from "@/data/egypt-governorates";
import { GLOBAL_CITIES_WEATHER } from "@/data/world-cities-weather";
import { normalizeArabicText } from "@/lib/utils";
import { EGYPT_TIMEZONE } from "@/lib/weather";

/** Converts a curated world city into a selectable application location. */
export function globalCityToUserLocation(
  city: GlobalCityWeather
): UserLocation {
  return {
    governorateId: `world-${city.countryCode.toLowerCase()}`,
    cityId: `world-${city.id}`,
    governorateNameAr: city.countryAr,
    cityNameAr: city.nameAr,
    latitude: city.latitude,
    longitude: city.longitude,
    isCustomGps: false,
    isGlobalCity: true,
    timezone: city.timezone,
    countryNameAr: city.countryAr,
    updatedAt: new Date().toISOString(),
  };
}

export { getTimezoneForLocation } from "@/lib/weather";

export interface LocationSearchMatch {
  location: UserLocation;
  /** "governorate" | "markaz" | "village" | "world" */
  kind: "governorate" | "markaz" | "village" | "world";
  /** Full display path e.g. "الدقهلية • مركز المنصورة • قرية …". */
  displayPathAr: string;
}

export interface LocationSearchOptions {
  limit?: number;
  includeVillages?: boolean;
  includeWorld?: boolean;
}

/**
 * Searches all Egyptian governorates (27), markazes/cities (456) and
 * villages (5,892) plus the curated world cities in one pass.
 * Arabic normalization removes diacritics, unifies alef/yaa/taa-marbuta.
 */
export function searchAllLocations(
  query: string,
  options: LocationSearchOptions = {}
): LocationSearchMatch[] {
  const { limit = 40, includeVillages = true, includeWorld = true } = options;
  const q = normalizeArabicText(query).trim();
  if (!q) return [];

  const results: LocationSearchMatch[] = [];
  const seen = new Set<string>();

  const push = (match: LocationSearchMatch) => {
    const key = `${match.location.governorateId}|${match.location.cityId}|${match.location.villageId ?? ""}`;
    if (seen.has(key)) return;
    seen.add(key);
    results.push(match);
  };

  for (const gov of EGYPT_GOVERNORATES) {
    const govMatches =
      normalizeArabicText(gov.nameAr).includes(q) ||
      normalizeArabicText(gov.nameEn).includes(q);
    if (govMatches) {
      const capital =
        gov.cities.find((c) => c.id === gov.capitalId) ?? gov.cities[0];
      push({
        kind: "governorate",
        displayPathAr: `محافظة ${gov.nameAr} — ${gov.region}`,
        location: {
          governorateId: gov.id,
          cityId: capital?.id ?? gov.capitalId,
          governorateNameAr: gov.nameAr,
          cityNameAr: capital?.nameAr ?? gov.nameAr,
          latitude: capital?.latitude ?? gov.latitude,
          longitude: capital?.longitude ?? gov.longitude,
          timezone: EGYPT_TIMEZONE,
        },
      });
      if (results.length >= limit) break;
    }

    for (const city of gov.cities) {
      if (results.length >= limit) break;
      if (
        normalizeArabicText(city.nameAr).includes(q) ||
        normalizeArabicText(city.nameEn).includes(q)
      ) {
        push({
          kind: "markaz",
          displayPathAr: `محافظة ${gov.nameAr} • ${city.nameAr}`,
          location: {
            governorateId: gov.id,
            cityId: city.id,
            governorateNameAr: gov.nameAr,
            cityNameAr: city.nameAr,
            latitude: city.latitude,
            longitude: city.longitude,
            timezone: EGYPT_TIMEZONE,
          },
        });
      }
    }

    if (includeVillages) {
      for (const city of gov.cities) {
        if (results.length >= limit) break;
        for (const village of city.villages ?? []) {
          if (results.length >= limit) break;
          if (
            normalizeArabicText(village.nameAr).includes(q) ||
            normalizeArabicText(village.nameEn).includes(q)
          ) {
            push({
              kind: "village",
              displayPathAr: `محافظة ${gov.nameAr} • ${city.nameAr} • ${village.nameAr}`,
              location: {
                governorateId: gov.id,
                cityId: city.id,
                villageId: village.id,
                governorateNameAr: gov.nameAr,
                cityNameAr: city.nameAr,
                villageNameAr: village.nameAr,
                latitude: village.latitude,
                longitude: village.longitude,
                timezone: EGYPT_TIMEZONE,
              },
            });
          }
        }
      }
    }
  }

  if (includeWorld) {
    for (const city of GLOBAL_CITIES_WEATHER) {
      if (results.length >= limit) break;
      if (
        normalizeArabicText(city.nameAr).includes(q) ||
        normalizeArabicText(city.nameEn).toLowerCase().includes(q) ||
        normalizeArabicText(city.countryAr).includes(q)
      ) {
        push({
          kind: "world",
          displayPathAr: `${city.nameAr} • ${city.countryAr}`,
          location: globalCityToUserLocation(city),
        });
      }
    }
  }

  return results.slice(0, limit);
}

/** Full Arabic display name for a saved location. */
export function formatLocationNameAr(location: UserLocation): string {
  if (location.isGlobalCity) {
    return `${location.cityNameAr} — ${location.governorateNameAr}`;
  }
  return [location.villageNameAr, location.cityNameAr, location.governorateNameAr]
    .filter(Boolean)
    .join(" • ");
}

/** Counts for the UI (27 governorates • 456 markazes • 5,892 villages). */
export const WEATHER_LOCATION_COUNTS = EGYPT_GOVERNORATES.reduce(
  (acc, gov) => {
    acc.governorates += 1;
    acc.markazes += gov.cities.length;
    acc.villages += gov.cities.reduce(
      (sum, city) => sum + (city.villages?.length ?? 0),
      0
    );
    return acc;
  },
  { governorates: 0, markazes: 0, villages: 0 }
);
