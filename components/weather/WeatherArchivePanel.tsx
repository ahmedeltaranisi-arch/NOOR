"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Loader2,
  Thermometer,
  TriangleAlert,
} from "lucide-react";
import type {
  UserLocation,
  WeatherArchiveDayPayload,
  WeatherArchiveYearPayload,
} from "@/types";
import { getTimezoneForLocation } from "@/lib/weather";
import {
  ARABIC_MONTH_NAMES,
  getArchiveSafeEndDate,
  getArchiveYearStartDate,
} from "@/lib/weather/archive";
import { HourlyTracker, formatDayTitleAr } from "@/components/weather/HourlyTracker";
import { cn, toArabicDigits } from "@/lib/utils";

interface WeatherArchivePanelProps {
  location: UserLocation;
}

const ARABIC_MONTH_SHORT = [
  "ينا",
  "فبر",
  "مار",
  "أبر",
  "ماي",
  "يون",
  "يول",
  "أغس",
  "سبت",
  "أكت",
  "نوف",
  "ديس",
];

function formatDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Archive browser: real observed weather for the previous 365 days.
 * Lets the user open any single day of the year and see all 24 hourly points.
 */
export function WeatherArchivePanel({ location }: WeatherArchivePanelProps) {
  const timezone = getTimezoneForLocation(location);
  const latitude = location.latitude;
  const longitude = location.longitude;
  const placeNameAr =
    [location.villageNameAr, location.cityNameAr, location.governorateNameAr]
      .filter(Boolean)
      .join(" - ");

  const [yearData, setYearData] = useState<WeatherArchiveYearPayload | null>(null);
  const [yearStatus, setYearStatus] = useState<"idle" | "loading" | "error" | "success">(
    "idle"
  );
  const [yearError, setYearError] = useState<string | null>(null);

  const [activeMonth, setActiveMonth] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [dayData, setDayData] = useState<WeatherArchiveDayPayload | null>(null);
  const [dayStatus, setDayStatus] = useState<"idle" | "loading" | "error" | "success">(
    "idle"
  );
  const [dayError, setDayError] = useState<string | null>(null);

  const endDate = useMemo(() => getArchiveSafeEndDate(), []);
  const startDate = useMemo(() => getArchiveYearStartDate(endDate), [endDate]);

  useEffect(() => {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    const controller = new AbortController();
    setYearStatus("loading");
    setYearError(null);
    const params = new URLSearchParams({
      lat: String(latitude),
      lon: String(longitude),
      tz: timezone,
      mode: "year",
      start: startDate,
      end: endDate,
      name: placeNameAr,
    });
    fetch(`/api/weather/archive?${params.toString()}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json()) as
          | WeatherArchiveYearPayload
          | { error?: string };
        if (!response.ok) {
          throw new Error(
            ("error" in payload && payload.error) || "تعذر جلب أرشيف السنة"
          );
        }
        return payload as WeatherArchiveYearPayload;
      })
      .then((payload) => {
        setYearData(payload);
        setYearStatus("success");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setYearStatus("error");
        setYearError(
          error instanceof Error ? error.message : "تعذر جلب أرشيف السنة"
        );
      });
    return () => controller.abort();
  }, [latitude, longitude, timezone, startDate, endDate, placeNameAr]);

  // Reset when the location changes
  useEffect(() => {
    setActiveMonth(null);
    setSelectedDate(null);
    setDayData(null);
    setDayStatus("idle");
  }, [latitude, longitude]);

  const openDay = (date: string) => {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    setSelectedDate(date);
    setDayStatus("loading");
    setDayError(null);
    setDayData(null);
    const params = new URLSearchParams({
      lat: String(latitude),
      lon: String(longitude),
      tz: timezone,
      mode: "day",
      date,
      name: placeNameAr,
    });
    fetch(`/api/weather/archive?${params.toString()}`)
      .then(async (response) => {
        const payload = (await response.json()) as
          | WeatherArchiveDayPayload
          | { error?: string };
        if (!response.ok) {
          throw new Error(
            ("error" in payload && payload.error) || "تعذر جلب أرشيف هذا اليوم"
          );
        }
        return payload as WeatherArchiveDayPayload;
      })
      .then((payload) => {
        setDayData(payload);
        setDayStatus("success");
      })
      .catch((error: unknown) => {
        setDayStatus("error");
        setDayError(
          error instanceof Error ? error.message : "تعذر جلب أرشيف هذا اليوم"
        );
      });
  };

  const visibleDays = useMemo(() => {
    if (!yearData) return [];
    if (activeMonth === null) return yearData.days.slice(-46).reverse();
    return yearData.days
      .filter((day) => day.month === activeMonth)
      .slice()
      .reverse();
  }, [yearData, activeMonth]);

  const monthStats = useMemo(() => {
    if (!yearData) return { hottest: null, coldest: null, wettest: null };
    const hottest = [...yearData.days].sort((a, b) => b.maxTempC - a.maxTempC)[0] ?? null;
    const coldest = [...yearData.days].sort((a, b) => a.minTempC - b.minTempC)[0] ?? null;
    const wettest =
      [...yearData.days].sort(
        (a, b) => b.precipitationSumMm - a.precipitationSumMm
      )[0] ?? null;
    return { hottest, coldest, wettest };
  }, [yearData]);

  return (
    <section className="space-y-3">
      <div className="rounded-3xl border border-border bg-card p-3 shadow-soft sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-foreground sm:text-base">
              <CalendarDays className="h-4 w-4 text-primary" />
              أرشيف الطقس — كل يوم من أيام السنة
            </h3>
            <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
              بيانات حقيقية مسجّلة (ERA5) من {toArabicDigits(startDate)} إلى{" "}
              {toArabicDigits(endDate)} — {toArabicDigits(yearData?.days.length ?? 0)}{" "}
              يومًا. اضغط على أي يوم لعرض ٢٤ ساعة كاملة.
            </p>
          </div>
          {yearData ? (
            <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
              {monthStats.hottest ? (
                <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-rose-600">
                  أحرّ يوم {toArabicDigits(Math.round(monthStats.hottest.maxTempC))}°
                </span>
              ) : null}
              {monthStats.coldest ? (
                <span className="rounded-full bg-sky-500/10 px-2 py-0.5 text-sky-600">
                  أبرد يوم {toArabicDigits(Math.round(monthStats.coldest.minTempC))}°
                </span>
              ) : null}
              {monthStats.wettest && monthStats.wettest.precipitationSumMm > 0 ? (
                <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-blue-600">
                  أكثر مطر {toArabicDigits(monthStats.wettest.precipitationSumMm)} مم
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        {yearStatus === "loading" ? (
          <div className="flex items-center justify-center gap-2 py-8 text-xs font-bold text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            جارٍ تحميل أرشيف ٣٦٥ يومًا من البيانات الحقيقية…
          </div>
        ) : null}

        {yearStatus === "error" ? (
          <div className="mt-3 flex items-start gap-2 rounded-2xl bg-amber-500/10 p-2.5 text-[11px] font-semibold text-amber-700">
            <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{yearError}</span>
          </div>
        ) : null}

        {yearData && yearStatus === "success" ? (
          <>
            {/* Monthly normals */}
            <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-6">
              <button
                type="button"
                onClick={() => setActiveMonth(null)}
                className={cn(
                  "rounded-2xl border px-1.5 py-2 text-center text-[10.5px] font-extrabold transition-colors",
                  activeMonth === null
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background/60 text-muted-foreground"
                )}
              >
                آخر ٤٦ يومًا
              </button>
              {yearData.months.map((month) => (
                <button
                  key={month.month}
                  type="button"
                  onClick={() => setActiveMonth(month.month)}
                  className={cn(
                    "rounded-2xl border px-1.5 py-2 text-center transition-colors",
                    activeMonth === month.month
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background/60 hover:border-primary/40"
                  )}
                >
                  <span
                    className={cn(
                      "block text-[10.5px] font-extrabold",
                      activeMonth === month.month
                        ? "text-primary"
                        : "text-muted-foreground"
                    )}
                  >
                    {ARABIC_MONTH_SHORT[month.month - 1]}
                  </span>
                  <span className="mt-0.5 flex items-center justify-center gap-0.5 text-[10px] font-bold text-foreground">
                    <Thermometer className="h-2.5 w-2.5 text-rose-500" />
                    {toArabicDigits(Math.round(month.avgMaxC))}°
                    <span className="text-muted-foreground">
                      {toArabicDigits(Math.round(month.avgMinC))}°
                    </span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-center gap-0.5 text-[9px] font-semibold text-sky-600">
                    <CloudRain className="h-2.5 w-2.5" />
                    {toArabicDigits(month.daysWithRain)} يوم
                  </span>
                </button>
              ))}
            </div>

            {/* Daily list */}
            <div className="mt-3 max-h-72 overflow-y-auto rounded-2xl border border-border">
              <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3 lg:grid-cols-4">
                {visibleDays.map((day) => (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => openDay(day.date)}
                    className={cn(
                      "flex items-center justify-between gap-1 bg-card px-2 py-1.5 text-start text-[10.5px] font-bold transition-colors hover:bg-primary/5",
                      selectedDate === day.date && "bg-primary/10 text-primary"
                    )}
                  >
                    <span className="truncate">
                      {toArabicDigits(Number(day.date.slice(8, 10)))} {ARABIC_MONTH_SHORT[day.month - 1]}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      <span className="text-rose-600">
                        {toArabicDigits(Math.round(day.maxTempC))}°
                      </span>
                      <span className="mx-0.5 text-muted-foreground">/</span>
                      <span className="text-sky-600">
                        {toArabicDigits(Math.round(day.minTempC))}°
                      </span>
                    </span>
                    {day.precipitationSumMm >= 0.1 ? (
                      <CloudRain className="h-2.5 w-2.5 shrink-0 text-blue-500" />
                    ) : (
                      <ChevronLeft className="h-2.5 w-2.5 shrink-0 text-muted-foreground/50" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>

      {selectedDate ? (
        dayStatus === "loading" ? (
          <div className="flex items-center justify-center gap-2 rounded-3xl border border-border bg-card py-8 text-xs font-bold text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            جارٍ تحميل ساعات يوم {toArabicDigits(selectedDate)}…
          </div>
        ) : dayStatus === "error" ? (
          <div className="rounded-3xl border border-border bg-card p-4 text-center text-xs font-semibold text-amber-700">
            {dayError}
          </div>
        ) : dayData && dayData.hours.length > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-3 py-2">
              <span className="text-[11.5px] font-extrabold text-foreground">
                أرشيف {formatDayTitleAr(selectedDate, timezone)}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedDate(null);
                  setDayData(null);
                }}
                className="inline-flex items-center gap-1 text-[10.5px] font-bold text-primary"
              >
                إغلاق اليوم
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>
            <HourlyTracker
              hours={dayData.hours}
              day={
                dayData.day
                  ? {
                      date: dayData.day.date,
                      weatherCode: dayData.day.weatherCode,
                      condition: dayData.day.condition,
                      labelAr: dayData.day.labelAr,
                      maxTempC: dayData.day.maxTempC,
                      minTempC: dayData.day.minTempC,
                      apparentMaxC: null,
                      apparentMinC: null,
                      sunrise: "",
                      sunset: "",
                      uvIndexMax:
                        Math.max(
                          ...dayData.hours.map((hour) => hour.uvIndex ?? 0)
                        ) || 0,
                      precipitationSumMm: dayData.day.precipitationSumMm,
                      precipitationProbabilityMax: Math.max(
                        ...dayData.hours.map(
                          (hour) => hour.precipitationProbability
                        )
                      ),
                      windSpeedMaxKmh: Math.max(
                        ...dayData.hours.map((hour) => hour.windSpeedKmh)
                      ),
                      windDirectionDominant: 0,
                    }
                  : null
              }
              nowIndex={-1}
              titleAr={formatDayTitleAr(selectedDate, timezone)}
              timezone={timezone}
            />
          </div>
        ) : null
      ) : null}

      <p className="px-1 text-[10px] leading-relaxed text-muted-foreground">
        الأرشيف يعرض بيانات مسجّلة فعليًا لكل يوم في آخر ٣٦٥ يومًا ({toArabicDigits(365)}{" "}
        يومًا) مع إمكانية فتح أي يوم لعرض تتبّعه الساعي الكامل، والبيانات المستقبلية متاحة
        حتى ١٦ يومًا في قسم التوقعات أعلاه.
      </p>
    </section>
  );
}
