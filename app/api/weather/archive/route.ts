import { NextRequest, NextResponse } from "next/server";
import {
  buildArchiveDayUrl,
  buildArchiveUrl,
  buildArchiveDayPayload,
  buildArchiveYearPayload,
  type OpenMeteoArchiveRaw,
} from "@/lib/weather/archive";

/**
 * Archive proxy — real observed weather (ERA5 reanalysis) for any past day.
 * `?mode=year`  → the last 12 months of daily summaries + monthly normals
 * `?mode=day`   → 24 hourly points for one historical date (`&date=YYYY-MM-DD`)
 */
export const revalidate = 86_400;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MIN_ARCHIVE_DATE = "1940-01-01";

function clampDate(value: string | null): string | null {
  if (!value || !DATE_PATTERN.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  const today = new Date().toISOString().slice(0, 10);
  if (value < MIN_ARCHIVE_DATE || value > today) return null;
  return value;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const latitude = Number(params.get("lat"));
  const longitude = Number(params.get("lon"));
  const placeNameAr = (params.get("name") || "").slice(0, 120);
  const timezone = (params.get("tz") || "Africa/Cairo").slice(0, 64);
  const mode = params.get("mode") === "day" ? "day" : "year";

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  ) {
    return NextResponse.json({ error: "إحداثيات غير صحيحة" }, { status: 400 });
  }

  try {
    if (mode === "day") {
      const date = clampDate(params.get("date"));
      if (!date) {
        return NextResponse.json(
          { error: "تاريخ غير صحيح، الصيغة المطلوبة YYYY-MM-DD" },
          { status: 400 }
        );
      }
      const response = await fetch(
        buildArchiveDayUrl({ latitude, longitude, date, timezone }),
        { next: { revalidate: 86_400 }, headers: { Accept: "application/json" } }
      );
      if (!response.ok) {
        return NextResponse.json(
          { error: "تعذر جلب أرشيف هذا اليوم من خدمة الأرصاد" },
          { status: 502 }
        );
      }
      const raw = (await response.json()) as OpenMeteoArchiveRaw;
      return NextResponse.json(
        buildArchiveDayPayload({
          raw,
          latitude,
          longitude,
          timezone,
          placeNameAr,
          date,
        }),
        {
          headers: {
            "Cache-Control":
              "public, s-maxage=86400, stale-while-revalidate=604800",
          },
        }
      );
    }

    // Defaults: the last 366 days (ERA5 lags ~5 days, so stop 6 days back).
    const defaultEnd = new Date(Date.now() - 6 * 86_400_000)
      .toISOString()
      .slice(0, 10);
    const defaultStart = new Date(Date.now() - 371 * 86_400_000)
      .toISOString()
      .slice(0, 10);

    const endDate = clampDate(params.get("end")) ?? defaultEnd;
    const startDate = clampDate(params.get("start")) ?? defaultStart;

    if (startDate > endDate) {
      return NextResponse.json(
        { error: "تاريخ البداية يجب أن يسبق تاريخ النهاية" },
        { status: 400 }
      );
    }
    const spanDays =
      (new Date(`${endDate}T00:00:00Z`).getTime() -
        new Date(`${startDate}T00:00:00Z`).getTime()) /
      86_400_000;
    if (spanDays > 366) {
      return NextResponse.json(
        { error: "أقصى فترة يسمح بها الأرشيف هي ٣٦٦ يومًا" },
        { status: 400 }
      );
    }

    const response = await fetch(
      buildArchiveUrl({ latitude, longitude, startDate, endDate, timezone }),
      { next: { revalidate: 86_400 }, headers: { Accept: "application/json" } }
    );
    if (!response.ok) {
      return NextResponse.json(
        { error: "تعذر جلب أرشيف الطقس لهذه الفترة" },
        { status: 502 }
      );
    }
    const raw = (await response.json()) as OpenMeteoArchiveRaw;
    return NextResponse.json(
      buildArchiveYearPayload({
        raw,
        latitude,
        longitude,
        timezone,
        placeNameAr,
        startDate,
        endDate,
      }),
      {
        headers: {
          "Cache-Control":
            "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "تعذر الاتصال بأرشيف الطقس، يرجى المحاولة لاحقًا" },
      { status: 503 }
    );
  }
}
