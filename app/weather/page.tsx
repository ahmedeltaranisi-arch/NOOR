import type { Metadata } from "next";
import { WeatherExplorer } from "@/components/weather/WeatherExplorer";

export const metadata: Metadata = {
  title: "حالة الطقس والأرصاد في جميع محافظات مصر وعواصم العالم",
  description:
    "توقعات الطقس الدقيقة لمدة ١٦ يومًا لكل ساعة في جميع محافظات مصر الـ ٢٧ ومراكزها وقراها وعواصم العالم: الحرارة والإحساس الفعلي والرطوبة والرياح والأمطار والأشعة فوق البنفسجية، مع أرشيف حقيقي لكل يوم من أيام السنة.",
  keywords: [
    "الطقس",
    "حالة الطقس",
    "طقس مصر",
    "الأرصاد الجوية",
    "درجة الحرارة",
    "توقعات الطقس",
    "طقس القاهرة",
    "طقس الإسكندرية",
    "طقس دمياط",
    "حالة الطقس اليوم",
  ],
  alternates: { canonical: "/weather" },
  openGraph: {
    title: "الطقس والأرصاد في جميع محافظات مصر وعواصم العالم | نور",
    description:
      "توقعات ١٦ يومًا لكل ساعة، وأرشيف كامل لكل يوم من أيام السنة، لأي محافظة أو مركز أو قرية في مصر وأي عاصمة عالمية.",
    type: "website",
  },
};

export default function WeatherPage() {
  return <WeatherExplorer />;
}
