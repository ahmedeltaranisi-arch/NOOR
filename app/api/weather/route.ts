import { NextRequest, NextResponse } from "next/server";
import {
  buildOpenMeteoUrl,
  normaliseOpenMeteoResponse,
  type OpenMeteoRawResponse,
} from "@/lib/weather";

/**
 * Server-side proxy for the Open-Meteo forecast API.
 * Keeps the browser requests on the same origin (no CORS issues) and lets us
 * cache responses for 10 minutes to stay within Open-Meteo fair-use limits.
 */
export const revalidate = 600;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const latitude = Number(searchParams.get("lat"));
  const longitude = Number(searchParams.get("lon"));
  const placeNameAr = (searchParams.get("name") || "").slice(0, 120);
  const timezone = (searchParams.get("tz") || "Africa/Cairo").slice(0, 64);
  const daysParam = Number(searchParams.get("days") || "7");
  const forecastDays = Number.isFinite(daysParam)
    ? Math.min(16, Math.max(1, Math.trunc(daysParam)))
    : 7;

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  ) {
    return NextResponse.json(
      { error: "إحداثيات غير صحيحة" },
      { status: 400 }
    );
  }

  const url = buildOpenMeteoUrl({
    latitude,
    longitude,
    forecastDays,
    timezone,
  });

  try {
    const response = await fetch(url, {
      next: { revalidate: 600 },
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "تعذر جلب بيانات الطقس من الخادم الفلكي" },
        { status: 502 }
      );
    }

    const raw = (await response.json()) as OpenMeteoRawResponse;
    const normalised = normaliseOpenMeteoResponse(raw);

    return NextResponse.json(
      {
        latitude: raw.latitude ?? latitude,
        longitude: raw.longitude ?? longitude,
        timezone: raw.timezone ?? timezone,
        placeNameAr,
        updatedAt: new Date().toISOString(),
        ...normalised,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1800",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "تعذر الاتصال بخدمة الطقس، يرجى المحاولة لاحقًا" },
      { status: 503 }
    );
  }
}
