"use client";

import React from "react";
import { Wind } from "lucide-react";
import type { WeatherDayForecast } from "@/types";
import { getWeatherEmoji } from "@/lib/weather";
import { cn, toArabicDigits } from "@/lib/utils";
import { formatDayChipAr } from "@/components/weather/HourlyTracker";

interface DailyForecastGridProps {
  days: WeatherDayForecast[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  timezone: string;
  /** How many days to show per row of the "full year view" filter. */
  titleAr?: string;
}

/**
 * 16-day forecast (Open-Meteo maximum). Each day is a button that drives the
 * hourly tracker, so all 24 hours of every forecast day can be inspected.
 */
export function DailyForecastGrid({
  days,
  selectedDate,
  onSelectDate,
  timezone,
  titleAr = "توقعات الأيام القادمة — اضغط على أي يوم لتتبع ساعاته",
}: DailyForecastGridProps) {
  if (days.length === 0) return null;

  return (
    <section className="rounded-3xl border border-border bg-card p-3 shadow-soft sm:p-4">
      <h3 className="mb-2 text-sm font-extrabold text-foreground sm:text-base">
        {titleAr}
      </h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8">
        {days.map((day) => {
          const isActive = day.date === selectedDate;
          const chip = formatDayChipAr(day.date, timezone);
          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDate(day.date)}
              aria-pressed={isActive}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-2xl border p-2 text-center transition-colors",
                isActive
                  ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                  : "border-border bg-background/60 hover:border-primary/40"
              )}
            >
              <span
                className={cn(
                  "text-[10.5px] font-extrabold",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                {chip.weekday}
              </span>
              <span className="text-[9.5px] font-medium text-muted-foreground">
                {chip.day}
              </span>
              <span className="my-0.5 text-2xl leading-none" aria-hidden="true">
                {getWeatherEmoji(day.condition)}
              </span>
              <span className="text-[11px] font-black text-foreground">
                {toArabicDigits(Math.round(day.maxTempC))}°
                <span className="mx-0.5 font-medium text-muted-foreground">/</span>
                <span className="font-bold text-muted-foreground">
                  {toArabicDigits(Math.round(day.minTempC))}°
                </span>
              </span>
              <span className="line-clamp-1 text-[9.5px] font-semibold text-muted-foreground">
                {day.labelAr}
              </span>
              {day.precipitationProbabilityMax > 0 ? (
                <span className="text-[9.5px] font-bold text-sky-600">
                  {toArabicDigits(day.precipitationProbabilityMax)}٪ مطر
                </span>
              ) : day.windSpeedMaxKmh >= 30 ? (
                <span className="inline-flex items-center gap-0.5 text-[9.5px] font-bold text-amber-600">
                  <Wind className="h-2.5 w-2.5" />
                  {toArabicDigits(Math.round(day.windSpeedMaxKmh))} كم/س
                </span>
              ) : (
                <span className="text-[9.5px] font-medium text-muted-foreground">
                  بلا أمطار
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-center text-[10px] font-medium text-muted-foreground">
        يغطي التتبع الساعي كل ساعة من الأيام المعروضة (حتى {toArabicDigits(16)} يومًا،
        وهي أقصى مدة تسمح بها خدمة الأرصاد المفتوحة).
      </p>
    </section>
  );
}
