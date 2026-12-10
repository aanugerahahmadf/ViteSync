import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { DisclaimerBanner } from "@/components/feedback/States";
import { AppText, Card, ListRow, SectionHeader } from "@/components/ui";
import { useHealthMetrics } from "../hooks/useHealth";
import type { HealthMetricKind } from "../types/health.types";

const categories: { key: HealthMetricKind; titleKey: string; icon: "heart-outline" | "moon-outline" | "water-outline" | "scale-outline" | "walk-outline" | "pulse-outline" }[] = [
  { key: "resting_hr", titleKey: "health:heartRate", icon: "heart-outline" },
  { key: "heart_rate", titleKey: "health:heartRateLive", icon: "pulse-outline" },
  { key: "blood_glucose", titleKey: "health:bloodGlucose", icon: "pulse-outline" },
  { key: "blood_pressure_systolic", titleKey: "health:bloodPressure", icon: "pulse-outline" },
  { key: "hrv", titleKey: "health:hrv", icon: "pulse-outline" },
  { key: "sleep", titleKey: "health:sleep", icon: "moon-outline" },
  { key: "steps", titleKey: "health:steps", icon: "walk-outline" },
  { key: "water", titleKey: "health:water", icon: "water-outline" },
  { key: "weight", titleKey: "health:weight", icon: "scale-outline" },
];

export function HealthHubScreen() {
  const { t } = useTranslation();
  const query = useHealthMetrics(30);
  return <Screen edges={["top"]}><AppBar title={t("health:title")} /><ScrollScreen topInset={false} refreshing={query.isRefetching} onRefresh={() => void query.refetch()}><DisclaimerBanner text={t("health:disclaimer")} /><SectionHeader title={t("health:todayValues")} /><Card><AppText variant="heading">{t("health:title")}</AppText><AppText color="textMuted">{t("health:measurementCount", { count: query.data?.metrics.length ?? 0 })}</AppText></Card><SectionHeader title={t("health:subtitle")} />{categories.map((category) => { const item = query.data?.latest[category.key]; return <Card key={category.key}><ListRow icon={category.icon} label={t(category.titleKey)} value={item ? `${item.value} ${item.unit}` : t("common:notSet")} onPress={() => router.push({ pathname: "/health/metric/[metric]", params: { metric: category.key } })} /></Card>; })}<Card><ListRow icon="add-circle-outline" label={t("health:add")} onPress={() => router.push("/health/log")} /><ListRow icon="alert-circle-outline" label={t("health:symptomTitle")} onPress={() => router.push("/health/symptoms")} /></Card></ScrollScreen></Screen>;
}
