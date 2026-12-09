"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WeatherForecastPayload, UserLocation } from "@/types";
import { findCurrentHourIndex, getTimezoneForLocation } from "@/lib/weather";
import {
  getCachedWeatherSnapshot,
  saveWeatherSnapshot,
} from "@/lib/storage/local-storage";

export type WeatherFetchStatus = "idle" | "loading" | "success" | "error";

export interface UseWeatherForecastResult {
  data: WeatherForecastPayload | null;
  status: WeatherFetchStatus;
  errorAr: string | null;
  /** True when the shown data comes from the on-device cached snapshot. */
  isStale: boolean;
  /** Timestamp of the cached snapshot when `isStale` is true. */
  staleSince: string | null;
  /** Hour bucket that matches the current local time (0 … 383). */
  currentHourIndex: number;
  refresh: () => void;
  lastFetchedAt: string | null;
}

const DEFAULT_FORECAST_DAYS = 16;

/**
 * Loads the full 16-day × 24-hour forecast for a location through the
 * same-origin `/api/weather` proxy. Also keeps a small in-memory cache so
 * switching back and forth between tabs does not refetch needlessly.
 */
export function useWeatherForecast(
  location: UserLocation | null,
  forecastDays: number = DEFAULT_FORECAST_DAYS
): UseWeatherForecastResult {
  const [data, setData] = useState<WeatherForecastPayload | null>(null);
  const [status, setStatus] = useState<WeatherFetchStatus>("idle");
  const [errorAr, setErrorAr] = useState<string | null>(null);
  const [lastFetchedAt, setLastFetchedAt] = useState<string | null>(null);
  const [staleSince, setStaleSince] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const latitude = location?.latitude ?? null;
  const longitude = location?.longitude ?? null;
  const timezone = location ? getTimezoneForLocation(location) : "Africa/Cairo";
  const placeNameAr = location
    ? [location.villageNameAr, location.cityNameAr, location.governorateNameAr]
        .filter(Boolean)
        .join(" - ")
    : "";

  useEffect(() => {
    if (latitude === null || longitude === null) {
      setData(null);
      setStatus("idle");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const params = new URLSearchParams({
      lat: String(latitude),
      lon: String(longitude),
      tz: timezone,
      days: String(forecastDays),
      name: placeNameAr,
    });

    setStatus("loading");
    setErrorAr(null);

    fetch(`/api/weather?${params.toString()}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json()) as
          | WeatherForecastPayload
          | { error?: string };
        if (!response.ok) {
          throw new Error(
            ("error" in payload && payload.error) ||
              "تعذر جلب بيانات الطقس، يرجى المحاولة لاحقًا"
          );
        }
        return payload as WeatherForecastPayload;
      })
      .then((payload) => {
        if (controller.signal.aborted) return;
        setData(payload);
        setStatus("success");
        setStaleSince(null);
        setLastFetchedAt(new Date().toISOString());
        saveWeatherSnapshot(latitude, longitude, payload);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        const message =
          error instanceof Error
            ? error.message
            : "تعذر جلب بيانات الطقس، يرجى المحاولة لاحقًا";
        const cached = getCachedWeatherSnapshot(latitude, longitude);
        if (cached) {
          setData(cached.payload as WeatherForecastPayload);
          setStatus("success");
          setStaleSince(cached.fetchedAt);
          setErrorAr(null);
          return;
        }
        setStatus("error");
        setErrorAr(message);
      });

    return () => controller.abort();
  }, [latitude, longitude, timezone, placeNameAr, forecastDays, reloadToken]);

  const refresh = useCallback(() => setReloadToken((n) => n + 1), []);

  return {
    data,
    status,
    errorAr,
    isStale: staleSince !== null,
    staleSince,
    currentHourIndex: data ? findCurrentHourIndex(data.hourly) : 0,
    refresh,
    lastFetchedAt,
  };
}
