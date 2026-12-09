"use client";

import React from "react";
import {
  Cloud,
  Droplets,
  Eye,
  Gauge,
  RefreshCw,
  Sun,
  Sunrise,
  Sunset,
  ThermometerSun,
  Wind,
} from "lucide-react";
import type { WeatherCurrentSnapshot, WeatherDayForecast } from "@/types";
import {
  getUvLabel,
  getWeatherEmoji,
  getWindDescriptor,
  getWindDirectionLabel,
} from "@/lib/weather";
import { cn, toArabicDigits } from "@/lib/utils";

interface WeatherCurrentCardProps {
  current: WeatherCurrentSnapshot;
  today: WeatherDayForecast | null;
  placeNameAr: string;
  timezone: string;
  updatedAt: string | null;
  isRefreshing?: boolean;
  onRefresh?: () => void;
}

function StatTile({
  icon: Icon,
  label,
  value,
  hint,
  tone = "default",
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "warn" | "blue";
}) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-3">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
        <Icon
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            tone === "warn"
              ? "text-amber-500"
              : tone === "blue"
              ? "text-sky-500"
              : "text-primary"
          )}
        />
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-1 text-sm font-extrabold text-foreground">{value}</div>
      {hint ? (
        <div className="mt-0.5 text-[10px] font-medium text-muted-foreground">
          {hint}
        </div>
      ) : null}
    </div>
  );
}

/** Big "now" card: temperature, condition, and the key comfort metrics. */
export function WeatherCurrentCard({
  current,
  today,
  placeNameAr,
  timezone,
  updatedAt,
  isRefreshing = false,
  onRefresh,
}: WeatherCurrentCardProps) {
  const uv = getUvLabel(current.uvIndex ?? 0);
  const wind = getWindDescriptor(current.windSpeedKmh);
  const emoji = getWeatherEmoji(current.condition, !current.isDay);

  const formatTime = (iso: string | undefined) => {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleTimeString("ar-EG", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: timezone,
    });
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-card to-gold/10 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-primary">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            الطقس الآن
          </div>
          <h2 className="mt-0.5 truncate text-sm font-extrabold text-foreground sm:text-base">
            {placeNameAr || "موقعك الحالي"}
          </h2>
          <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
            {current.isDay ? "نهارًا" : "ليلًا"} • آخر تحديث {formatTime(updatedAt ?? current.time)}
            {" • "}
            توقيت {timezone}
          </p>
        </div>
        {onRefresh ? (
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-border bg-card px-2.5 py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:text-foreground"
            aria-label="تحديث بيانات الطقس"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")} />
            تحديث
          </button>
        ) : null}
      </div>

      <div className="grid gap-4 px-4 py-4 sm:px-5 md:grid-cols-[auto_1fr] md:items-center">
        <div className="flex items-center gap-4">
          <div className="text-5xl leading-none" aria-hidden="true">
            {emoji}
          </div>
          <div>
            <div className="flex items-start">
              <span className="text-4xl font-black leading-none text-foreground sm:text-5xl">
                {toArabicDigits(Math.round(current.temperatureC))}
              </span>
              <span className="mt-1 text-lg font-bold text-muted-foreground">°</span>
            </div>
            <div className="mt-1 text-xs font-bold text-foreground">
              {current.labelAr}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-muted-foreground">
              يُحسّ كـ {toArabicDigits(Math.round(current.apparentTemperatureC))}°
              {today
                ? ` • العظمى ${toArabicDigits(Math.round(today.maxTempC))}° والصغرى ${toArabicDigits(
                    Math.round(today.minTempC)
                  )}°`
                : ""}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          <StatTile
            icon={Droplets}
            label="الرطوبة"
            value={`${toArabicDigits(current.humidityPercent)}٪`}
            hint={
              current.humidityPercent >= 70
                ? "رطوبة مرتفعة"
                : current.humidityPercent >= 40
                ? "رطوبة معتدلة"
                : "هواء جاف"
            }
            tone="blue"
          />
          <StatTile
            icon={Wind}
            label="الرياح"
            value={`${toArabicDigits(Math.round(current.windSpeedKmh))} كم/س`}
            hint={`${getWindDirectionLabel(current.windDirectionDeg)} • ${wind.labelAr}`}
          />
          <StatTile
            icon={Sun}
            label="الأشعة فوق البنفسجية"
            value={`${toArabicDigits(Math.round(current.uvIndex ?? 0))}`}
            hint={uv.labelAr}
            tone="warn"
          />
          <StatTile
            icon={Eye}
            label="مدى الرؤية"
            value={
              current.visibilityMeters === null
                ? "—"
                : `${toArabicDigits(Math.round((current.visibilityMeters ?? 0) / 1000))} كم`
            }
            hint={
              (current.visibilityMeters ?? 0) < 2000 ? "شبورة كثيفة" : "رؤية واضحة"
            }
          />
          <StatTile
            icon={Cloud}
            label="الغمام"
            value={`${toArabicDigits(current.cloudCoverPercent)}٪`}
            hint={current.cloudCoverPercent > 60 ? "سماء غائمة" : "سماء صافية غالبًا"}
          />
          <StatTile
            icon={Gauge}
            label="الضغط الجوي"
            value={
              current.pressureHpa === null
                ? "—"
                : `${toArabicDigits(Math.round(current.pressureHpa))} hPa`
            }
            hint="الضغط عند سطح البحر"
          />
          <StatTile
            icon={ThermometerSun}
            label="هبات الرياح"
            value={`${toArabicDigits(Math.round(current.windGustKmh))} كم/س`}
            hint={wind.beaufort ? `قوة بوفورت ${toArabicDigits(wind.beaufort)}` : undefined}
          />
          <StatTile
            icon={Sunrise}
            label="الشروق"
            value={formatTime(today?.sunrise)}
            hint={`الغروب ${formatTime(today?.sunset)}`}
          />
        </div>
      </div>

      {today ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border/70 bg-card/50 px-4 py-2 text-[10.5px] font-semibold text-muted-foreground sm:px-5">
          <span className="inline-flex items-center gap-1">
            <Sunrise className="h-3 w-3 text-amber-500" />
            الشروق {formatTime(today.sunrise)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Sunset className="h-3 w-3 text-orange-500" />
            الغروب {formatTime(today.sunset)}
          </span>
          <span>
            احتمالية المطر {toArabicDigits(today.precipitationProbabilityMax)}٪
          </span>
          <span>
            كمية المطر {toArabicDigits(today.precipitationSumMm)} مم
          </span>
        </div>
      ) : null}
    </section>
  );
}
