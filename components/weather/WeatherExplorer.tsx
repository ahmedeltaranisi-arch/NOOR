"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CloudSun,
  Info,
  Loader2,
  MapPin,
  RefreshCw,
  TriangleAlert,
} from "lucide-react";
import type {
  UserLocation,
  WeatherDayForecast,
  WeatherHourlyPoint,
} from "@/types";
import { DEFAULT_USER_LOCATION, EGYPT_GOVERNORATES } from "@/data/egypt-governorates";
import {
  getSavedLocation,
  saveLocation,
  STORAGE_CHANGE_EVENT,
} from "@/lib/storage/local-storage";
import { findCurrentHourIndex, getTimezoneForLocation } from "@/lib/weather";
import { useWeatherForecast } from "@/lib/weather/use-weather-forecast";
import { WeatherCurrentCard } from "@/components/weather/WeatherCurrentCard";
import { HourlyTracker, formatDayTitleAr } from "@/components/weather/HourlyTracker";
import { DailyForecastGrid } from "@/components/weather/DailyForecastGrid";
import { WeatherLocationPicker } from "@/components/weather/WeatherLocationPicker";
import { WeatherArchivePanel } from "@/components/weather/WeatherArchivePanel";
import { cn, toArabicDigits } from "@/lib/utils";

const FEATURED_GOVERNORATES = [
  "cairo",
  "giza",
  "alexandria",
  "dakahlia",
  "sharqia",
  "beheira",
  "qalyubia",
  "port-said",
  "aswan",
  "luxor",
  "matrouh",
  "north-sinai",
];

export function WeatherExplorer() {
  const [location, setLocation] = useState<UserLocation>(DEFAULT_USER_LOCATION);
  const [hydrated, setHydrated] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"forecast" | "archive" | "guide">(
    "forecast"
  );

  const {
    data,
    status,
    errorAr,
    isStale,
    staleSince,
    refresh,
    todayKey,
    currentHourKey,
    needsRefresh,
  } = useWeatherForecast(location, 16);

  useEffect(() => {
    setLocation(getSavedLocation());
    setHydrated(true);
    const handleChange = () => setLocation(getSavedLocation());
    window.addEventListener(STORAGE_CHANGE_EVENT, handleChange);
    return () => window.removeEventListener(STORAGE_CHANGE_EVENT, handleChange);
  }, []);

  useEffect(() => {
    setSelectedDate(null);
  }, [location.latitude, location.longitude]);

  const timezone = getTimezoneForLocation(location);

  /**
   * The default day is *today in the location timezone* — recomputed as the
   * clock advances, so the page never stays pinned on the day/hour it was
   * opened at (e.g. 1 PM from a cached payload).
   */
  const activeDate = useMemo(() => {
    if (selectedDate) return selectedDate;
    const hasToday = data?.daily.some((day) => day.date === todayKey);
    if (hasToday) return todayKey;
    return data?.daily[0]?.date ?? null;
  }, [selectedDate, data, todayKey]);

  const activeDay: WeatherDayForecast | null = useMemo(() => {
    if (!data || !activeDate) return null;
    return data.daily.find((day) => day.date === activeDate) ?? data.daily[0] ?? null;
  }, [data, activeDate]);

  const activeHours: WeatherHourlyPoint[] = useMemo(() => {
    if (!data || !activeDate) return [];
    return data.hourly.filter((hour) => hour.time.slice(0, 10) === activeDate);
  }, [data, activeDate]);

  /**
   * Index of the current hour *within the shown day*. Derived from the live
   * location clock (`currentHourKey`), so the highlight moves automatically
   * every hour and stays correct for any timezone in the world.
   */
  const nowIndex = useMemo(() => {
    if (!data || activeDate !== todayKey || activeHours.length === 0) return -1;
    const within = activeHours.findIndex((hour) => hour.time === currentHourKey);
    if (within !== -1) return within;
    return findCurrentHourIndex(activeHours);
  }, [data, activeDate, todayKey, currentHourKey, activeHours]);

  const handleSelectLocation = (next: UserLocation) => {
    saveLocation(next);
    setLocation(next);
  };

  const placeNameAr = [
    location.villageNameAr,
    location.cityNameAr,
    location.governorateNameAr,
  ]
    .filter(Boolean)
    .join(" • ");

  const quickGovernorates = useMemo(
    () =>
      FEATURED_GOVERNORATES.map((id) =>
        EGYPT_GOVERNORATES.find((gov) => gov.id === id)
      ).filter((gov): gov is (typeof EGYPT_GOVERNORATES)[number] => Boolean(gov)),
    []
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-3 px-3 py-3 sm:px-4 sm:py-4">
      {/* Hero header */}
      <header className="rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-card to-gold/10 p-4 shadow-soft sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <CloudSun className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-lg font-black leading-tight text-foreground sm:text-xl">
                  الطقس والأرصاد في مصر والعالم
                </h1>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  توقعات ١٦ يومًا × ٢٤ ساعة + أرشيف ٣٦٥ يومًا للأيام الماضية
                </p>
              </div>
            </div>
            <p className="mt-2 max-w-2xl text-[11.5px] leading-relaxed text-muted-foreground">
              اختر أي محافظة أو مركز أو قرية من محافظات مصر الـ{" "}
              {toArabicDigits(EGYPT_GOVERNORATES.length)}، أو أي عاصمة/مدينة عالمية،
              وستحصل على درجة الحرارة والإحساس الفعلي والرطوبة والرياح والأمطار
              والأشعة فوق البنفسجية لكل ساعة، مع تتبّع كامل لكل يوم من أيام السنة.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-primary px-3 py-2 text-[12px] font-bold text-primary-foreground shadow-sm"
          >
            <MapPin className="h-3.5 w-3.5" />
            تغيير الموقع
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex max-w-full min-w-0 items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[10.5px] font-bold text-primary">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">
              {hydrated ? placeNameAr : "جارٍ تحديد موقعك…"}
            </span>
          </span>
          {quickGovernorates.map((gov) => (
            <button
              key={gov.id}
              type="button"
              onClick={() => {
                const capital =
                  gov.cities.find((city) => city.id === gov.capitalId) ?? gov.cities[0];
                handleSelectLocation({
                  governorateId: gov.id,
                  cityId: capital.id,
                  governorateNameAr: gov.nameAr,
                  cityNameAr: capital.nameAr,
                  latitude: capital.latitude,
                  longitude: capital.longitude,
                  timezone: "Africa/Cairo",
                });
              }}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition-colors",
                location.governorateId === gov.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
              )}
            >
              {gov.nameAr}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className="rounded-full border border-dashed border-border px-2.5 py-1 text-[10.5px] font-bold text-muted-foreground hover:text-foreground"
          >
            كل المحافظات والعالم…
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex gap-1 rounded-2xl border border-border bg-card p-1">
        {(
          [
            { key: "forecast", label: "التوقعات والتتبع الساعي" },
            { key: "archive", label: "أرشيف أيام السنة" },
            { key: "guide", label: "دليل الأرصاد" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "flex-1 rounded-xl px-2 py-1.5 text-[11.5px] font-bold transition-colors",
              activeTab === tab.key
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "forecast" ? (
        <>
          {!hydrated || status === "loading" ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-border bg-card py-14">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p className="text-xs font-bold text-muted-foreground">
                جارٍ تحميل توقعات {toArabicDigits(16)} يومًا ×{" "}
                {toArabicDigits(24)} ساعة…
              </p>
            </div>
          ) : null}

          {status === "error" ? (
            <div className="rounded-3xl border border-amber-300 bg-amber-500/10 p-4">
              <div className="flex items-start gap-2">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div className="min-w-0">
                  <p className="text-[12px] font-extrabold text-amber-800">
                    تعذر تحميل بيانات الطقس
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-amber-700">
                    {errorAr}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={refresh}
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      <RefreshCw className="h-3 w-3" />
                      إعادة المحاولة
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPickerOpen(true)}
                      className="inline-flex items-center gap-1 rounded-xl border border-amber-400 px-2.5 py-1 text-[11px] font-bold text-amber-800"
                    >
                      <MapPin className="h-3 w-3" />
                      تغيير الموقع
                    </button>
                  </div>
                </div>
              </div>
              <p className="mt-2 text-[10px] font-medium text-amber-700">
                ملاحظة: بيانات الطقس تُجلب مباشرة من خدمة Open-Meteo المفتوحة، فإن
                تعذّر الاتصال بها مؤقتًا فأعد المحاولة بعد قليل.
              </p>
            </div>
          ) : null}

          {data && status === "success" ? (
            <>
              {needsRefresh && !isStale ? (
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-muted/40 px-3 py-2 text-[11px] font-semibold text-muted-foreground">
                  <span>بيانات هذه النسخة قديمة — جارٍ تحديثها تلقائيًا…</span>
                  <button
                    type="button"
                    onClick={refresh}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary px-2 py-1 text-[10.5px] font-bold text-primary-foreground"
                  >
                    <RefreshCw className="h-3 w-3" />
                    تحديث الآن
                  </button>
                </div>
              ) : null}

              {isStale ? (
                <div className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-500/10 p-3 text-[11px] font-semibold text-amber-800">
                  <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    تعذّر الاتصال بخدمة الأرصاد الآن، ونعرض لك آخر نسخة محفوظة على جهازك
                    {staleSince
                      ? ` (${new Date(staleSince).toLocaleString("ar-EG")})`
                      : ""}
                    . اضغط «تحديث» عند توفر الإنترنت.
                  </span>
                </div>
              ) : null}
              <WeatherCurrentCard
                current={data.current}
                today={data.daily[0] ?? null}
                placeNameAr={placeNameAr}
                timezone={data.timezone || timezone}
                updatedAt={data.updatedAt}
                onRefresh={refresh}
              />

              {activeDay ? (
                <HourlyTracker
                  hours={activeHours}
                  day={activeDay}
                  nowIndex={nowIndex}
                  titleAr={formatDayTitleAr(activeDay.date, timezone)}
                  timezone={timezone}
                />
              ) : null}

              <DailyForecastGrid
                days={data.daily}
                selectedDate={activeDate ?? ""}
                onSelectDate={setSelectedDate}
                timezone={timezone}
              />
            </>
          ) : null}
        </>
      ) : null}

      {activeTab === "archive" && hydrated ? (
        <WeatherArchivePanel location={location} />
      ) : null}

      {activeTab === "guide" ? (
        <div className="space-y-3">
          <section className="rounded-3xl border border-border bg-card p-4 shadow-soft">
            <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-foreground">
              <Info className="h-4 w-4 text-primary" />
              كيف تعمل صفحة الطقس؟
            </h2>
            <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
              <li>
                <span className="font-bold text-foreground">التوقعات:</span> تُجلب من
                خدمة Open-Meteo المفتوحة (بدون مفتاح أو تسجيل) بمعدل كل ١٠ دقائق،
                وتغطي حتى ١٦ يومًا قادمًا لكل ساعة.
              </li>
              <li>
                <span className="font-bold text-foreground">الأرشيف:</span> بيانات
                حقيقية مسجّلة (ERA5) لكل يوم من آخر ٣٦٥ يومًا، مع إمكانية فتح أي يوم
                ورؤية ساعاته الـ ٢٤.
              </li>
              <li>
                <span className="font-bold text-foreground">المواقع:</span>{" "}
                {toArabicDigits(EGYPT_GOVERNORATES.length)} محافظة مصرية، وكل مراكزها
                ومدنها وقريها، بالإضافة إلى عواصم ومدن العالم الكبرى.
              </li>
              <li>
                <span className="font-bold text-foreground">التوقيت:</span> تُعرض
                المواعيد بالتوقيت المحلي للموقع المختار (مصر: Africa/Cairo)، ويُحفظ
                اختيارك في متصفحك دون الحاجة لأي حساب.
              </li>
            </ul>
          </section>

          <section className="rounded-3xl border border-border bg-card p-4 shadow-soft">
            <h2 className="text-sm font-extrabold text-foreground">
              مقياس شدة الرياح (بوفورت)
            </h2>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10.5px] font-semibold text-muted-foreground sm:grid-cols-3 lg:grid-cols-4">
              {[
                ["سكون تام", "٠ – ١ كم/س"],
                ["نسيم خفيف", "٢ – ١١ كم/س"],
                ["نسيم معتدل", "١٢ – ٢٨ كم/س"],
                ["رياح نشطة", "٢٩ – ٤٩ كم/س"],
                ["رياح قوية", "٥٠ – ٧٤ كم/س"],
                ["عاصفة", "٧٥ – ١٠٢ كم/س"],
                ["عاصفة شديدة", "١٠٣+ كم/س"],
              ].map(([label, range]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-2 py-1.5"
                >
                  <span className="text-foreground">{label}</span>
                  <span>{range}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-4 shadow-soft">
            <h2 className="text-sm font-extrabold text-foreground">
              مؤشر الأشعة فوق البنفسجية
            </h2>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10.5px] font-semibold text-muted-foreground sm:grid-cols-5">
              {[
                ["منخفض", "٠ – ٢"],
                ["متوسط", "٣ – ٥"],
                ["مرتفع", "٦ – ٧"],
                ["مرتفع جدًا", "٨ – ١٠"],
                ["شديد الخطورة", "١١+"],
              ].map(([label, range]) => (
                <div
                  key={label}
                  className="rounded-xl border border-border bg-background/60 px-2 py-1.5 text-center"
                >
                  <div className="font-bold text-foreground">{label}</div>
                  <div>{range}</div>
                </div>
              ))}
            </div>
          </section>

          <Link
            href="/prayer-times"
            className="flex items-center justify-between rounded-3xl border border-border bg-card p-4 text-[12px] font-bold text-primary shadow-soft"
          >
            <span>مواقيت الصلاة في نفس الموقع المختار</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      ) : null}

      <WeatherLocationPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        currentLocation={location}
        onSelectLocation={handleSelectLocation}
      />
    </div>
  );
}
