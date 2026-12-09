"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  Check,
  ChevronLeft,
  Globe2,
  Home,
  Loader2,
  MapPin,
  Navigation,
  Search,
  X,
} from "lucide-react";
import type { CityLocation, Governorate, UserLocation } from "@/types";
import {
  EGYPT_GOVERNORATES,
  TOTAL_EGYPT_MARKAZES_COUNT,
  TOTAL_EGYPT_VILLAGES_COUNT,
} from "@/data/egypt-governorates";
import {
  GLOBAL_CITIES_WEATHER,
  GLOBAL_REGION_LABELS_AR,
  getGlobalCitiesByRegion,
} from "@/data/world-cities-weather";
import { requestBrowserLocation } from "@/lib/location";
import {
  globalCityToUserLocation,
  searchAllLocations,
  type LocationSearchMatch,
} from "@/lib/weather/locations";
import { cn, normalizeArabicText, toArabicDigits } from "@/lib/utils";

interface WeatherLocationPickerProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation: UserLocation;
  onSelectLocation: (location: UserLocation) => void;
}

type TabKey = "egypt" | "world" | "search";

const TABS: Array<{ key: TabKey; label: string; icon: React.ElementType }> = [
  { key: "egypt", label: "محافظات مصر", icon: MapPin },
  { key: "world", label: "عواصم العالم", icon: Globe2 },
  { key: "search", label: "بحث شامل", icon: Search },
];

const MATCH_ICON: Record<LocationSearchMatch["kind"], React.ElementType> = {
  governorate: MapPin,
  markaz: Building2,
  village: Home,
  world: Globe2,
};

/**
 * Location picker for the weather section: all 27 governorates, 456
 * markazes/cities, 5,892 villages and the world capitals/major cities.
 */
export function WeatherLocationPicker({
  isOpen,
  onClose,
  currentLocation,
  onSelectLocation,
}: WeatherLocationPickerProps) {
  const [tab, setTab] = useState<TabKey>("egypt");
  const [govId, setGovId] = useState<string>(
    currentLocation.governorateId || EGYPT_GOVERNORATES[0].id
  );
  const [cityId, setCityId] = useState<string>(
    currentLocation.cityId || EGYPT_GOVERNORATES[0].capitalId
  );
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<string>("all");
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setGovId(currentLocation.governorateId || EGYPT_GOVERNORATES[0].id);
    setCityId(currentLocation.cityId || EGYPT_GOVERNORATES[0].capitalId);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, currentLocation.governorateId, currentLocation.cityId, onClose]);

  const governorate: Governorate = useMemo(
    () => EGYPT_GOVERNORATES.find((g) => g.id === govId) ?? EGYPT_GOVERNORATES[0],
    [govId]
  );

  const city: CityLocation | undefined = useMemo(
    () => governorate.cities.find((c) => c.id === cityId) ?? governorate.cities[0],
    [governorate, cityId]
  );

  const searchResults = useMemo(
    () => (query.trim().length > 0 ? searchAllLocations(query, { limit: 60 }) : []),
    [query]
  );

  const worldGroups = useMemo(
    () => getGlobalCitiesByRegion().filter((group) => group.cities.length > 0),
    []
  );

  const worldCities = useMemo(() => {
    const normalized = normalizeArabicText(query).trim();
    const list =
      region === "all"
        ? GLOBAL_CITIES_WEATHER
        : worldGroups.find((group) => group.region === region)?.cities ??
          GLOBAL_CITIES_WEATHER;
    if (!normalized) return list;
    return list.filter(
      (c) =>
        normalizeArabicText(c.nameAr).includes(normalized) ||
        normalizeArabicText(c.countryAr).includes(normalized) ||
        c.nameEn.toLowerCase().includes(normalized)
    );
  }, [region, query, worldGroups]);

  if (!isOpen) return null;

  const choose = (location: UserLocation) => {
    onSelectLocation(location);
    onClose();
  };

  const chooseCity = (gov: Governorate, target: CityLocation) => {
    choose({
      governorateId: gov.id,
      cityId: target.id,
      governorateNameAr: gov.nameAr,
      cityNameAr: target.nameAr,
      latitude: target.latitude,
      longitude: target.longitude,
      timezone: "Africa/Cairo",
      updatedAt: new Date().toISOString(),
    });
  };

  const chooseVillage = (
    gov: Governorate,
    parent: CityLocation,
    villageId: string,
    villageNameAr: string,
    latitude: number,
    longitude: number
  ) => {
    choose({
      governorateId: gov.id,
      cityId: parent.id,
      villageId,
      governorateNameAr: gov.nameAr,
      cityNameAr: parent.nameAr,
      villageNameAr,
      latitude,
      longitude,
      timezone: "Africa/Cairo",
      updatedAt: new Date().toISOString(),
    });
  };

  const handleGps = async () => {
    setGpsLoading(true);
    setGpsError(null);
    const result = await requestBrowserLocation();
    if (result.success && result.location) {
      choose({ ...result.location, timezone: "Africa/Cairo" });
    } else {
      setGpsError(
        result.errorAr ?? "تعذر تحديد موقعك، يمكنك اختيار المحافظة يدويًا."
      );
    }
    setGpsLoading(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="اختيار الموقع لعرض الطقس"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-border bg-background shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-foreground sm:text-base">
              اختر موقع الطقس
            </h2>
            <p className="mt-0.5 text-[10.5px] font-medium text-muted-foreground">
              {toArabicDigits(EGYPT_GOVERNORATES.length)} محافظة •{" "}
              {toArabicDigits(TOTAL_EGYPT_MARKAZES_COUNT)} مركز ومدينة •{" "}
              {toArabicDigits(TOTAL_EGYPT_VILLAGES_COUNT)} قرية • عواصم العالم
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="rounded-xl border border-border p-1.5 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-border px-3 py-2">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-bold transition-colors",
                tab === key
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-4">
          {tab === "egypt" ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGps}
                disabled={gpsLoading}
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-primary/40 bg-primary/5 px-3 py-2 text-[11.5px] font-bold text-primary disabled:opacity-60"
              >
                {gpsLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Navigation className="h-3.5 w-3.5" />
                )}
                استخدام موقعي الحالي (اختياري)
              </button>
              {gpsError ? (
                <p className="rounded-xl bg-amber-500/10 px-2.5 py-1.5 text-[10.5px] font-semibold text-amber-700">
                  {gpsError}
                </p>
              ) : null}

              <div>
                <label className="mb-1 block text-[11px] font-bold text-muted-foreground">
                  المحافظة
                </label>
                <div className="grid max-h-44 grid-cols-2 gap-1.5 overflow-y-auto rounded-2xl border border-border p-1.5 sm:grid-cols-3">
                  {EGYPT_GOVERNORATES.map((gov) => (
                    <button
                      key={gov.id}
                      type="button"
                      onClick={() => {
                        setGovId(gov.id);
                        setCityId(gov.capitalId);
                      }}
                      className={cn(
                        "truncate rounded-xl px-2 py-1.5 text-[11px] font-bold transition-colors",
                        govId === gov.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/40 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {gov.nameAr}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-muted-foreground">
                  المركز / المدينة — {governorate.nameAr} (
                  {toArabicDigits(governorate.cities.length)})
                </label>
                <div className="grid max-h-52 grid-cols-2 gap-1.5 overflow-y-auto rounded-2xl border border-border p-1.5 sm:grid-cols-3">
                  {governorate.cities.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setCityId(c.id);
                        chooseCity(governorate, c);
                      }}
                      className={cn(
                        "inline-flex items-center justify-between gap-1 truncate rounded-xl px-2 py-1.5 text-[11px] font-bold transition-colors",
                        cityId === c.id
                          ? "bg-primary/15 text-primary"
                          : "bg-muted/40 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="truncate">{c.nameAr}</span>
                      {cityId === c.id ? <Check className="h-3 w-3 shrink-0" /> : null}
                    </button>
                  ))}
                </div>
              </div>

              {city && (city.villages?.length ?? 0) > 0 ? (() => {
                const villages = city.villages ?? [];
                return (
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-muted-foreground">
                    القرى التابعة لـ {city.nameAr} (
                    {toArabicDigits(city.villages?.length ?? 0)} قرية)
                  </label>
                  <div className="grid max-h-52 grid-cols-2 gap-1.5 overflow-y-auto rounded-2xl border border-border p-1.5 sm:grid-cols-3">
                    {villages.map((village) => (
                      <button
                        key={village.id}
                        type="button"
                        onClick={() =>
                          chooseVillage(
                            governorate,
                            city,
                            village.id,
                            village.nameAr,
                            village.latitude,
                            village.longitude
                          )
                        }
                        className="inline-flex items-center gap-1 truncate rounded-xl bg-muted/40 px-2 py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Home className="h-3 w-3 shrink-0 text-primary/70" />
                        <span className="truncate">{village.nameAr}</span>
                      </button>
                    ))}
                  </div>
                </div>
                );
              })() : null}

              {city ? (
                <button
                  type="button"
                  onClick={() => chooseCity(governorate, city)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-primary px-3 py-2 text-[12px] font-bold text-primary-foreground"
                >
                  <Check className="h-3.5 w-3.5" />
                  عرض طقس {city.nameAr} — {governorate.nameAr}
                </button>
              ) : null}
            </div>
          ) : null}

          {tab === "world" ? (
            <div className="space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute inset-y-0 start-2.5 my-auto h-3.5 w-3.5 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="ابحث عن مدينة أو دولة…"
                  className="w-full rounded-2xl border border-border bg-card py-2 pe-3 ps-8 text-[12px] font-semibold text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setRegion("all")}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10.5px] font-bold",
                    region === "all"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/60 text-muted-foreground"
                  )}
                >
                  كل القارات
                </button>
                {worldGroups.map((group) => (
                  <button
                    key={group.region}
                    type="button"
                    onClick={() => setRegion(group.region)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10.5px] font-bold",
                      region === group.region
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/60 text-muted-foreground"
                    )}
                  >
                    {group.labelAr}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {worldCities.map((worldCity) => (
                  <button
                    key={worldCity.id}
                    type="button"
                    onClick={() => choose(globalCityToUserLocation(worldCity))}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card px-3 py-2 text-start transition-colors hover:border-primary/50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[12px] font-bold text-foreground">
                        {worldCity.nameAr}
                      </span>
                      <span className="block truncate text-[10px] font-medium text-muted-foreground">
                        {worldCity.countryAr} • {worldCity.timezone}
                      </span>
                    </span>
                    <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-primary" />
                  </button>
                ))}
                {worldCities.length === 0 ? (
                  <p className="col-span-full py-6 text-center text-xs font-semibold text-muted-foreground">
                    لا توجد مدينة مطابقة لبحثك.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {tab === "search" ? (
            <div className="space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute inset-y-0 start-2.5 my-auto h-3.5 w-3.5 text-muted-foreground" />
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="اكتب اسم محافظة أو مركز أو قرية أو مدينة عالمية…"
                  className="w-full rounded-2xl border border-border bg-card py-2 pe-3 ps-8 text-[12px] font-semibold text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <p className="px-1 text-[10.5px] font-medium text-muted-foreground">
                يبحث في {toArabicDigits(EGYPT_GOVERNORATES.length)} محافظة و
                {toArabicDigits(TOTAL_EGYPT_MARKAZES_COUNT)} مركزًا و
                {toArabicDigits(TOTAL_EGYPT_VILLAGES_COUNT)} قرية و
                {toArabicDigits(GLOBAL_CITIES_WEATHER.length)} مدينة عالمية.
              </p>
              {query.trim().length === 0 ? (
                <p className="py-8 text-center text-xs font-semibold text-muted-foreground">
                  ابدأ الكتابة للبحث في كل مواقع مصر والعالم.
                </p>
              ) : searchResults.length === 0 ? (
                <p className="py-8 text-center text-xs font-semibold text-muted-foreground">
                  لا نتائج مطابقة. جرّب كتابة جزء من الاسم بدون «ال» التعريف.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {searchResults.map((match) => {
                    const Icon = MATCH_ICON[match.kind];
                    const key = `${match.location.governorateId}-${match.location.cityId}-${match.location.villageId ?? ""}`;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => choose(match.location)}
                        className="flex w-full items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2 text-start transition-colors hover:border-primary/50"
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-bold text-foreground">
                            {match.location.villageNameAr ||
                              match.location.cityNameAr ||
                              match.location.governorateNameAr}
                          </span>
                          <span className="block truncate text-[10px] font-medium text-muted-foreground">
                            {match.displayPathAr}
                          </span>
                        </span>
                        <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="border-t border-border bg-muted/30 px-4 py-2 text-[10px] font-semibold text-muted-foreground">
          الموقع الحالي:{" "}
          {[currentLocation.villageNameAr, currentLocation.cityNameAr, currentLocation.governorateNameAr]
            .filter(Boolean)
            .join(" • ")}
        </div>
      </div>
    </div>
  );
}
