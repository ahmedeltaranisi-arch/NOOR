export interface VillageLocation {
  id: string;
  nameAr: string;
  nameEn: string;
  latitude: number;
  longitude: number;
}

export interface CityLocation {
  id: string;
  nameAr: string;
  nameEn: string;
  latitude: number;
  longitude: number;
  villages?: VillageLocation[];
}

export interface Governorate {
  id: string;
  nameAr: string;
  nameEn: string;
  region: "القاهرة الكبرى" | "الدلتا" | "الإسكندرية والساحل" | "مدن القناة وسيناء" | "شمال الصعيد" | "جنوب الصعيد" | "المحافظات الحدودية";
  capitalId: string;
  latitude: number;
  longitude: number;
  cities: CityLocation[];
}

export interface UserLocation {
  governorateId: string;
  cityId: string;
  villageId?: string;
  governorateNameAr: string;
  cityNameAr: string;
  villageNameAr?: string;
  latitude: number;
  longitude: number;
  isCustomGps?: boolean;
  updatedAt?: string;
  /**
   * IANA timezone of the location (e.g. "Europe/London").
   * Egyptian locations default to "Africa/Cairo"; world cities set their own.
   */
  timezone?: string;
  /** Arabic label of the country, used for world-city weather search results. */
  countryNameAr?: string;
  /** True when the location is one of the curated world cities. */
  isGlobalCity?: boolean;
}

export type PrayerId = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";
export type MandatoryPrayerId = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

export type CalculationMethodId =
  | "Egyptian"
  | "MuslimWorldLeague"
  | "UmmAlQura"
  | "Karachi"
  | "Dubai"
  | "Kuwait"
  | "Qatar"
  | "NorthAmerica";

export type MadhabId = "Shafi" | "Hanafi";

export interface PrayerAdjustments {
  fajr: number;
  sunrise: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export interface PrayerCalculationSettings {
  method: CalculationMethodId;
  madhab: MadhabId;
  adjustments: PrayerAdjustments;
}

export interface PrayerTimeEntry {
  id: PrayerId;
  nameAr: string;
  time: Date;
  formattedTime12: string;
  formattedTime24: string;
  isObligatory: boolean;
  status: "passed" | "next" | "upcoming";
}

export interface DailyPrayerSchedule {
  date: Date;
  dateKey: string;
  gregorianFormatted: string;
  hijriFormatted: string;
  hijriDay: number;
  hijriMonthName: string;
  hijriYear: number;
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  middleOfTheNight: Date;
  lastThirdOfTheNight: Date;
  entries: PrayerTimeEntry[];
  nextPrayer: {
    id: PrayerId;
    nameAr: string;
    time: Date;
    isTomorrowFajr: boolean;
    remainingSeconds: number;
    progressPercent: number;
  };
  currentPrayerId: PrayerId | null;
}

export type NotificationToneId =
  | "approaching-only"
  | "approaching-voice"
  | "takbeer-voice"
  | "takbeer-echo"
  | "salawat-afasy"
  | "salawat-maher"
  | "spiritual-chime"
  | "soft-bell"
  | "silent";

export type AdhanSoundId =
  | "abdulbasit"
  | "refaat"
  | "minshawi"
  | "hussary"
  | "mustafa-ismail"
  | "banna"
  | "naqshbandi"
  | "tobar"
  | "shuaisha"
  | "nuinaa"
  | "islam-sobhi"
  | "makkah"
  | "madinah"
  | "aqsa"
  | "afasy"
  | "qatami"
  | "egypt-radio"
  | "takbeer-only";

export interface SinglePrayerAlertConfig {
  enabled: boolean;
  preAlertMinutes: number; // 0, 5, 10, 15, 20, 30
  iqamahMinutes: number; // 0 = disabled, or 10, 15, 20, 30
  tone: NotificationToneId;
  adhanSound?: AdhanSoundId;
  voiceAnnouncementEnabled?: boolean;
}

export interface PrayerNotificationSettings {
  masterEnabled: boolean;
  adhanEnabled: boolean;
  selectedAdhanSound: AdhanSoundId;
  prePrayerVoiceEnabled: boolean;
  browserPermission: "default" | "granted" | "denied" | "unsupported";
  prayers: Record<PrayerId, SinglePrayerAlertConfig>;
}

export interface QiblaInfo {
  bearingDegrees: number;
  distanceKm: number;
  cardinalDirectionAr: string;
  kaabaCoordinates: {
    latitude: number;
    longitude: number;
  };
}

export interface Ayah {
  id: number;
  text: string;
}

export interface SurahMeta {
  id: number;
  name: string;
  transliteration: string;
  type: "meccan" | "medinan";
  typeAr: "مكية" | "مدنية";
  totalVerses: number;
  juzStart: number;
  pageStart: number;
}

export interface SurahDetail extends SurahMeta {
  verses: Ayah[];
}

export interface JuzMeta {
  id: number;
  nameAr: string;
  titleAr: string;
  startSurahId: number;
  startSurahName: string;
  startAyah: number;
  endSurahId: number;
  endSurahName: string;
  endAyah: number;
  pageStart: number;
  pageEnd: number;
}

export interface JuzSurahSegment {
  surahId: number;
  surahName: string;
  surahTypeAr: "مكية" | "مدنية";
  totalSurahVerses: number;
  startAyah: number;
  endAyah: number;
  showBismillah: boolean;
  verses: Ayah[];
}

export interface HizbQuarterMeta {
  id: number; // 1..240 across the entire Holy Quran
  hizbId: number; // 1..60
  juzId: number; // 1..30
  quarterInHizb: 1 | 2 | 3 | 4;
  quarterInJuz: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  labelAr: string;
  shortLabelAr: string;
  startSurahId: number;
  startSurahName: string;
  startAyah: number;
  endSurahId: number;
  endSurahName: string;
  endAyah: number;
  totalVerses: number;
  openingSnippet: string;
}

export interface HizbMeta {
  id: number; // 1..60 across the entire Holy Quran
  juzId: number; // 1..30
  orderInJuz: 1 | 2; // 1 = الحزب الأول من الجزء, 2 = الحزب الثاني من الجزء
  nameAr: string; // "الحزب الأول" .. "الحزب الستون"
  orderInJuzLabelAr: string; // "الحزب الأول من الجزء الأول", etc.
  titleAr: string; // Opening words of the Hizb
  startSurahId: number;
  startSurahName: string;
  startAyah: number;
  endSurahId: number;
  endSurahName: string;
  endAyah: number;
  totalVerses: number;
  quarters: HizbQuarterMeta[];
}

export interface HizbDetail extends HizbMeta {
  segments: JuzSurahSegment[];
}

export interface JuzDetail extends JuzMeta {
  totalVersesInJuz: number;
  segments: JuzSurahSegment[];
  hizbs: [HizbDetail, HizbDetail];
}

export interface QuranSearchResult {
  surahId: number;
  surahName: string;
  ayahNumber: number;
  text: string;
}

export interface QuranBookmark {
  id: string;
  surahId: number;
  surahName: string;
  ayahNumber: number;
  ayahSnippet: string;
  createdAt: string;
  note?: string;
}

export interface LastReadPosition {
  surahId: number;
  surahName: string;
  ayahNumber: number;
  updatedAt: string;
}

export type WirdUnit = "ayahs" | "pages" | "juz";

export interface DailyWirdSettings {
  unit: WirdUnit;
  dailyTarget: number;
  weeklyTarget: number;
  reminderTime: string; // e.g. "20:00"
  reminderEnabled: boolean;
  currentProgressToday: number;
  lastUpdatedDate: string; // YYYY-MM-DD
  completedDates: string[]; // Array of YYYY-MM-DD
  history: Record<string, { target: number; unit: WirdUnit; completedAmount: number; completed: boolean }>;
}

export type QuranAudioMode = "gapless-ayah" | "continuous-surah";

export interface ReciterInfo {
  id: string;
  nameAr: string;
  styleAr: string;
  /** Folder on everyayah.com for verse-by-verse (SSSAAA.mp3) recitation. */
  everyAyahFolder: string;
  /** Base URL on mp3quran.net for whole-Surah (SSS.mp3) continuous recitation. */
  surahAudioServerUrl?: string;
  /**
   * "surah-only" reciters have no verse-by-verse audio available: the reader
   * always streams the whole Surah and follows verse positions via timing.
   */
  audioAvailability?: "ayah-and-surah" | "surah-only";
}

export type AdhkarCategoryId =
  | "morning"
  | "evening"
  | "after-prayer"
  | "sleep"
  | "waking"
  | "general"
  | "prophetic-duas";

export interface AdhkarCategoryMeta {
  id: AdhkarCategoryId;
  titleAr: string;
  subtitleAr: string;
  recommendedTimeAr: string;
  iconName: string;
}

export interface DhikrItem {
  id: string;
  category: AdhkarCategoryId;
  titleAr?: string;
  text: string;
  count: number;
  virtueAr?: string;
  sourceAr: string;
  gradeAr?: string;
}

export interface AdhkarDailyProgress {
  dateKey: string; // YYYY-MM-DD
  counts: Record<string, number>; // dhikrId -> currentCount
  favorites: string[]; // array of dhikrIds
}

export interface TasbeehPhrase {
  id: string;
  text: string;
  virtueAr: string;
  recommendedTarget: number;
  isCustom?: boolean;
}

export interface TasbeehState {
  activePhraseId: string;
  currentCount: number;
  targetCount: number;
  cyclesCompleted: number;
  vibrateEnabled: boolean;
  customPhrases: TasbeehPhrase[];
  dailyHistory: Record<string, { total: number; byPhrase: Record<string, number> }>;
  lifetimeTotal: number;
}

export interface HijriDateInfo {
  day: number;
  monthNumber: number;
  monthNameAr: string;
  year: number;
  formattedAr: string;
  weekdayAr: string;
}

export interface IslamicOccasion {
  id: string;
  titleAr: string;
  hijriMonth: number;
  hijriDay: number;
  descriptionAr: string;
  category: "عيد" | "عبادة" | "ذكرى تاريخية";
  requiresMoonSighting: boolean;
}

export interface AllahName {
  number: number;
  name: string;
  meaningAr: string;
}

export interface DailyInspirationContent {
  ayah: {
    surahId: number;
    surahName: string;
    ayahNumber: number;
    text: string;
    reflectionAr: string;
  };
  hadith: {
    text: string;
    narratorAr: string;
    sourceAr: string;
    gradeAr: string;
    explanationAr: string;
  };
  dhikr: {
    text: string;
    virtueAr: string;
    sourceAr: string;
  };
  dua: {
    text: string;
    sourceAr: string;
    occasionAr: string;
  };
}

export type HadithBookSlug =
  | "bukhari"
  | "muslim"
  | "abudawud"
  | "tirmidhi"
  | "nasai"
  | "ibnmajah"
  | "malik"
  | "ahmed"
  | "darimi"
  | "riyad_assalihin"
  | "bulugh_almaram"
  | "aladab_almufrad"
  | "mishkat_almasabih"
  | "shamail_muhammadiyah"
  | "nawawi40"
  | "qudsi40"
  | "shahwaliullah40";

export type HadithBookCategory =
  | "الكتب التسعة (الأمهات)"
  | "جوامع السنة والأخلاق والأحكام"
  | "متون الأربعينات الجامعة";

export interface HadithBookMeta {
  slug: HadithBookSlug;
  titleAr: string;
  shortTitleAr: string;
  authorAr: string;
  categoryAr: HadithBookCategory;
  descriptionAr: string;
  gradeBadgeAr: string;
  totalHadiths: number;
  totalChapters: number;
}

export interface HadithChapterItem {
  id: number;
  title: string;
  count: number;
}

export interface HadithItem {
  id: number; // idInBook
  cid: number; // chapterId
  text: string;
  chapterTitle?: string;
  bookSlug?: HadithBookSlug;
  bookTitleAr?: string;
  gradeBadgeAr?: string;
}

export interface HadithPageResult {
  bookSlug: HadithBookSlug | "all";
  bookMeta?: HadithBookMeta;
  chapters: HadithChapterItem[];
  selectedChapterId: number | null;
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  items: HadithItem[];
}

export interface SavedHadithBookmark {
  key: string; // `${bookSlug}:${id}`
  bookSlug: HadithBookSlug;
  bookTitleAr: string;
  hadithId: number;
  chapterTitle: string;
  text: string;
  createdAt: string;
}

export type TafsirBookSlug =
  | "muyassar"
  | "saadi"
  | "katheer"
  | "qurtubi"
  | "baghawi"
  | "ma3any"
  | "e3rab";

export interface TafsirBookMeta {
  slug: TafsirBookSlug;
  titleAr: string;
  shortTitleAr: string;
  authorAr: string;
  categoryAr: string;
  descriptionAr: string;
  badgeAr: string;
}

export interface AyahTafsirEntry {
  ayahNumber: number;
  ayahText: string;
  tafsirText: string;
  wordMeaningsText?: string;
}

export interface SurahTafsirResult {
  tafsirMeta: TafsirBookMeta;
  surahId: number;
  surahName: string;
  surahTypeAr: "مكية" | "مدنية";
  totalVerses: number;
  juzStart: number;
  pageStart: number;
  entries: AyahTafsirEntry[];
}

export interface AyahCompareTafsirResult {
  surahId: number;
  surahName: string;
  ayahNumber: number;
  ayahText: string;
  totalVerses: number;
  comparisons: {
    bookMeta: TafsirBookMeta;
    text: string;
  }[];
}



/* ============================================================================
 * Weather (الطقس) — Open-Meteo WMO based models
 * ==========================================================================*/

export type WeatherCondition =
  | "clear"
  | "mostly-clear"
  | "partly-cloudy"
  | "overcast"
  | "fog"
  | "drizzle"
  | "rain"
  | "heavy-rain"
  | "thunderstorm"
  | "snow"
  | "sandstorm";

export interface WeatherHourlyPoint {
  /** ISO local time as returned by the API (e.g. 2026-11-22T14:00). */
  time: string;
  hourLabelAr: string;
  temperatureC: number;
  apparentTemperatureC: number;
  humidityPercent: number;
  precipitationProbability: number;
  precipitationMm: number;
  cloudCoverPercent: number;
  visibilityMeters: number;
  windSpeedKmh: number;
  windGustKmh: number;
  windDirectionDeg: number;
  uvIndex: number;
  dewPointC: number | null;
  weatherCode: number;
  condition: WeatherCondition;
  labelAr: string;
  isNight: boolean;
}

export interface WeatherDayForecast {
  /** YYYY-MM-DD in the location timezone. */
  date: string;
  weatherCode: number;
  condition: WeatherCondition;
  labelAr: string;
  maxTempC: number;
  minTempC: number;
  apparentMaxC: number | null;
  apparentMinC: number | null;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  precipitationSumMm: number;
  precipitationProbabilityMax: number;
  windSpeedMaxKmh: number;
  windDirectionDominant: number;
}

export interface WeatherCurrentSnapshot {
  time: string;
  temperatureC: number;
  apparentTemperatureC: number;
  humidityPercent: number;
  precipitationMm: number;
  cloudCoverPercent: number;
  pressureHpa: number | null;
  surfacePressureHpa: number | null;
  windSpeedKmh: number;
  windGustKmh: number;
  windDirectionDeg: number;
  isDay: boolean;
  weatherCode: number;
  condition: WeatherCondition;
  labelAr: string;
  uvIndex: number | null;
  visibilityMeters: number | null;
}

export interface WeatherForecastPayload {
  latitude: number;
  longitude: number;
  timezone: string;
  placeNameAr: string;
  updatedAt: string;
  current: WeatherCurrentSnapshot;
  hourly: WeatherHourlyPoint[];
  daily: WeatherDayForecast[];
}

export interface GlobalCityWeather {
  id: string;
  nameAr: string;
  nameEn: string;
  countryAr: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

/* ============================================================================
 * Weather archive (أرشيف الطقس) — real ERA5 reanalysis data from Open-Meteo
 * ==========================================================================*/

/** One day of the past year, summarised from the ERA5 reanalysis archive. */
export interface WeatherArchiveDay {
  /** YYYY-MM-DD */
  date: string;
  month: number;
  maxTempC: number;
  minTempC: number;
  precipitationSumMm: number;
  weatherCode: number;
  condition: WeatherCondition;
  labelAr: string;
}

/** Monthly normal computed from the archive days (real observed data). */
export interface WeatherArchiveMonth {
  /** 1 … 12 */
  month: number;
  labelAr: string;
  avgMaxC: number;
  avgMinC: number;
  totalPrecipitationMm: number;
  daysWithRain: number;
  hottestDay: WeatherArchiveDay | null;
  coldestDay: WeatherArchiveDay | null;
}

/** Payload of `/api/weather/archive?mode=year`. */
export interface WeatherArchiveYearPayload {
  latitude: number;
  longitude: number;
  timezone: string;
  placeNameAr: string;
  startDate: string;
  endDate: string;
  days: WeatherArchiveDay[];
  months: WeatherArchiveMonth[];
}

/** Payload of `/api/weather/archive?mode=day&date=YYYY-MM-DD`. */
export interface WeatherArchiveDayPayload {
  latitude: number;
  longitude: number;
  timezone: string;
  placeNameAr: string;
  date: string;
  hours: WeatherHourlyPoint[];
  day: WeatherArchiveDay | null;
}
