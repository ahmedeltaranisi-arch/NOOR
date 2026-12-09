"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Droplets, Umbrella, Wind } from "lucide-react";
import type { WeatherDayForecast, WeatherHourlyPoint } from "@/types";
import {
  getWeatherEmoji,
  getWindDescriptor,
  getWindDirectionLabel,
} from "@/lib/weather";
import { cn, toArabicDigits } from "@/lib/utils";

interface HourlyTrackerProps {
  /** All hourly points of the selected day (24 points normally). */
  hours: WeatherHourlyPoint[];
  day: WeatherDayForecast | null;
  /** Index inside `hours` that matches "now" — highlighted when present. */
  nowIndex: number;
  /** Arabic date title e.g. "الثلاثاء ٢٠ أكتوبر ٢٠٢٦". */
  titleAr: string;
  timezone: string;
}

/**
 * Temperature curve + 24-hour strips.
 * - SVG sparkline of the day's temperature (no chart library needed).
 * - Horizontal, RTL-safe hour cards: temp, condition, rain chance, wind.
 * - Produces zero horizontal page scroll: the strip scrolls inside itself.
 */
export function HourlyTracker({
  hours,
  day,
  nowIndex,
  titleAr,
  timezone,
}: HourlyTrackerProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const nowRef = useRef<HTMLButtonElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  // Bring the current hour into view inside the strip (never scrolls the page).
  useEffect(() => {
    if (nowIndex < 0) return;
    const strip = stripRef.current;
    const card = nowRef.current;
    if (!strip || !card) return;
    const target =
      card.offsetLeft - strip.clientWidth / 2 + card.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [nowIndex, hours.length]);

  const temps = hours.map((h) => h.temperatureC);
  const minTemp = temps.length ? Math.min(...temps) : 0;
  const maxTemp = temps.length ? Math.max(...temps) : 0;
  const span = Math.max(1, maxTemp - minTemp);

  const points = useMemo(() => {
    if (hours.length === 0) return "";
    const width = 100;
    const height = 30;
    return hours
      .map((hour, i) => {
        const x = hours.length === 1 ? 0 : (i / (hours.length - 1)) * width;
        const y = height - ((hour.temperatureC - minTemp) / span) * height;
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(" ");
  }, [hours, minTemp, span]);

  const active = activeIndex !== null ? hours[activeIndex] : null;
  const daytimeCount = hours.filter((h) => !h.isNight).length;

  if (hours.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card/60 p-6 text-center text-xs font-semibold text-muted-foreground">
        لا تتوفر بيانات ساعية لهذا اليوم.
      </div>
    );
  }

  const labelForHour = (iso: string) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    const rawHour = Number(
      date.toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: timezone })
    );
    const hour = Number.isFinite(rawHour) ? rawHour % 24 : 0;
    const period =
      hour < 12 ? "ص" : hour < 15 ? "ظ" : hour < 18 ? "ع" : hour < 21 ? "م" : "ل";
    const display = hour % 12 === 0 ? 12 : hour % 12;
    return `${toArabicDigits(display)} ${period}`;
  };

  return (
    <section className="rounded-3xl border border-border bg-card p-3 shadow-soft sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-foreground sm:text-base">
            التتبع الساعي — كل ساعة من ساعات اليوم
          </h3>
          <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
            {titleAr} • {toArabicDigits(hours.length)} ساعة •{" "}
            {toArabicDigits(daytimeCount)} ساعة نهار
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-2.5 py-1 text-[10.5px] font-bold text-muted-foreground">
          <span className="text-rose-500">—</span> الحرارة
          <span className="text-sky-500">—</span> الأمطار
        </div>
      </div>

      {/* Temperature sparkline */}
      <div className="mb-3 rounded-2xl border border-border/70 bg-gradient-to-b from-primary/5 to-transparent p-2">
        <svg
          viewBox="0 0 100 30"
          preserveAspectRatio="none"
          className="h-16 w-full"
          role="img"
          aria-label={`منحنى الحرارة من ${toArabicDigits(Math.round(minTemp))} إلى ${toArabicDigits(
            Math.round(maxTemp)
          )} درجة`}
        >
          <defs>
            <linearGradient id="weather-temp-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(244 63 94)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="rgb(244 63 94)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <polyline
            points={`0,30 ${points} 100,30`}
            fill="url(#weather-temp-fill)"
            stroke="none"
          />
          <polyline
            points={points}
            fill="none"
            stroke="rgb(244 63 94)"
            strokeWidth="0.8"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground">
          <span>الصغرى {toArabicDigits(Math.round(minTemp))}°</span>
          <span>العظمى {toArabicDigits(Math.round(maxTemp))}°</span>
        </div>
      </div>

      {/* Hour strip — scrolls internally, never the page */}
      <div
        ref={stripRef}
        className="max-w-full overflow-x-auto pb-1 [scrollbar-width:thin]"
      >
        <div className="flex min-w-full gap-1.5">
          {hours.map((hour, index) => {
            const isNow = index === nowIndex;
            const isActive = index === activeIndex;
            return (
              <button
                key={hour.time}
                ref={isNow ? nowRef : undefined}
                type="button"
                onClick={() => setActiveIndex(isActive ? null : index)}
                aria-pressed={isActive}
                className={cn(
                  "flex w-[62px] shrink-0 flex-col items-center gap-1 rounded-2xl border px-1 py-2 text-center transition-colors",
                  isNow
                    ? "border-primary bg-primary/10"
                    : isActive
                    ? "border-gold bg-gold/10"
                    : "border-border bg-background/60 hover:border-primary/40"
                )}
              >
                <span
                  className={cn(
                    "text-[10.5px] font-extrabold",
                    isNow ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {isNow ? "الآن" : labelForHour(hour.time)}
                </span>
                <span className="text-lg leading-none" aria-hidden="true">
                  {getWeatherEmoji(hour.condition, hour.isNight)}
                </span>
                <span className="text-xs font-black text-foreground">
                  {toArabicDigits(Math.round(hour.temperatureC))}°
                </span>
                {hour.precipitationProbability > 0 ? (
                  <span className="inline-flex items-center gap-0.5 text-[9.5px] font-bold text-sky-600">
                    <Umbrella className="h-2.5 w-2.5" />
                    {toArabicDigits(hour.precipitationProbability)}٪
                  </span>
                ) : (
                  <span className="text-[9.5px] font-medium text-muted-foreground">
                    جاف
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Detail of the selected hour */}
      <div className="mt-3 rounded-2xl border border-border bg-muted/30 p-3">
        {active ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[12px] font-extrabold text-foreground">
                {labelForHour(active.time)} • {active.labelAr}
                <span className="ms-2 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary">
                  {active.isNight ? "ليل" : "نهار"}
                </span>
              </div>
              <div className="text-[11px] font-bold text-muted-foreground">
                الحرارة {toArabicDigits(Math.round(active.temperatureC))}° • الإحساس{" "}
                {toArabicDigits(Math.round(active.apparentTemperatureC))}°
              </div>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] font-semibold text-muted-foreground sm:grid-cols-4">
              <span className="inline-flex items-center gap-1">
                <Droplets className="h-3 w-3 text-sky-500" />
                رطوبة {toArabicDigits(active.humidityPercent)}٪
              </span>
              <span className="inline-flex items-center gap-1">
                <Wind className="h-3 w-3 text-primary" />
                {toArabicDigits(Math.round(active.windSpeedKmh))} كم/س{" "}
                {getWindDirectionLabel(active.windDirectionDeg)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Umbrella className="h-3 w-3 text-sky-600" />
                مطر {toArabicDigits(active.precipitationProbability)}٪
              </span>
              <span>
                {getWindDescriptor(active.windSpeedKmh).labelAr} • غمام{" "}
                {toArabicDigits(active.cloudCoverPercent)}٪
              </span>
            </div>
          </div>
        ) : (
          <p className="text-center text-[11px] font-semibold text-muted-foreground">
            اضغط على أي ساعة لعرض تفاصيلها الكاملة (الرطوبة، الرياح، الأمطار، الإحساس
            الفعلي).
          </p>
        )}
      </div>

      {day ? (
        <p className="mt-2 text-center text-[10px] font-medium text-muted-foreground">
          أعلى احتمال مطر {toArabicDigits(day.precipitationProbabilityMax)}٪ • أقصى
          رياح {toArabicDigits(Math.round(day.windSpeedMaxKmh))} كم/س • مؤشر UV الأقصى{" "}
          {toArabicDigits(Math.round(day.uvIndexMax))}
        </p>
      ) : null}
    </section>
  );
}

/** Utility used by the page: how many hours of a given day are available. */
export function countHoursForDay(hours: WeatherHourlyPoint[], dateKey: string) {
  return hours.filter((h) => h.time.slice(0, 10) === dateKey).length;
}

/** Human Arabic weekday for a YYYY-MM-DD key. */
export function formatDayTitleAr(dateKey: string, timezone: string): string {
  const date = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: timezone,
  });
}

/** Short weekday + day-of-month chip label. */
export function formatDayChipAr(dateKey: string, timezone: string) {
  const date = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(date.getTime())) return { weekday: dateKey, day: "" };
  return {
    weekday: date.toLocaleDateString("ar-EG", { weekday: "short", timeZone: timezone }),
    day: date.toLocaleDateString("ar-EG", { day: "numeric", month: "short", timeZone: timezone }),
  };
}
