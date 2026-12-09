import { router } from "expo-router";
import { AppBar, ScrollScreen } from "@/components/layout/Screen";
import { DisclaimerBanner } from "@/components/feedback/States";
import { AppText, Card, ListRow, SectionHeader } from "@/components/ui";
import { useHealthMetrics } from "../hooks/useHealth";
import type { HealthMetricKind } from "../types/health.types";

const categories: Array<{ key: HealthMetricKind; title: string; icon: "heart-outline" | "moon-outline" | "water-outline" | "scale-outline" | "walk-outline" | "pulse-outline" }> = [
  { key: "resting_hr", title: "Heart rate", icon: "heart-outline" },
  { key: "hrv", title: "HRV & recovery", icon: "pulse-outline" },
  { key: "sleep", title: "Sleep", icon: "moon-outline" },
  { key: "steps", title: "Steps & movement", icon: "walk-outline" },
  { key: "water", title: "Hydration", icon: "water-outline" },
  { key: "weight", title: "Body composition", icon: "scale-outline" },
];

export function HealthHubScreen() {
  const query = useHealthMetrics(30);
  return <><AppBar title="Health hub" /><ScrollScreen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}><DisclaimerBanner text="Health insights are for education and tracking only. They do not diagnose conditions or replace professional care." /><SectionHeader title="Today" /><Card><AppText variant="heading">Your health snapshot</AppText><AppText color="textMuted">{query.data?.metrics.length ?? 0} measurements in the last 30 days</AppText></Card><SectionHeader title="Track and understand" />{categories.map((category) => { const item = query.data?.latest[category.key]; return <Card key={category.key}><ListRow icon={category.icon} label={category.title} value={item ? `${item.value} ${item.unit}` : "Add data"} onPress={() => router.push({ pathname: "/health/metric/[metric]", params: { metric: category.key } })} /></Card>; })}<Card><ListRow icon="add-circle-outline" label="Log another measurement" onPress={() => router.push("/health/log")} /></Card></ScrollScreen></>;
}
