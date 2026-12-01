import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "نور | NOOR — المنصة الإسلامية المتكاملة لمصر",
    short_name: "نور | NOOR",
    description:
      "مواقيت الصلاة في جميع محافظات مصر الـ 27، اتجاه القبلة، القرآن الكريم بالرسم العثماني وورد القراءة، الأحاديث والتفسير، وأذكار الصباح والمساء.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    dir: "rtl",
    lang: "ar",
    background_color: "#FAF8F3",
    theme_color: "#0D6B4B",
    categories: ["lifestyle", "education", "books"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "مواقيت الصلاة",
        short_name: "المواقيت",
        description: "مواقيت الصلاة الدقيقة في محافظات مصر الـ 27",
        url: "/prayer-times",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "القرآن الكريم",
        short_name: "القرآن",
        description: "المصحف الشريف كاملًا بالرسم العثماني والتلاوات",
        url: "/quran",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "اتجاه القبلة",
        short_name: "القبلة",
        description: "بوصلة القبلة التفاعلية وأقرب المساجد",
        url: "/qibla",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "أذكار المسلم",
        short_name: "الأذكار",
        description: "أذكار الصباح والمساء وحصن المسلم",
        url: "/adhkar",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
