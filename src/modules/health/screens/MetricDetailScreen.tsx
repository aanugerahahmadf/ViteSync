import { router, useLocalSearchParams } from "expo-router";
import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { QueryBoundary } from "@/components/feedback/States";
import { AppText, Button, Card, ProgressBar } from "@/components/ui";
import { useHealthMetrics } from "../hooks/useHealth";
import { HEALTH_METRIC_UNITS, type HealthMetricKind } from "../types/health.types";

export function MetricDetailScreen() {
  const { metric = "weight" } = useLocalSearchParams<{ metric: HealthMetricKind }>();
  const selected = metric as HealthMetricKind;
  const query = useHealthMetrics(90);
  const values = query.data?.metrics.filter((item) => item.metric === selected).slice(0, 14) ?? [];
  const latest = values[0];
  const average = values.length ? values.reduce((sum, item) => sum + Number(item.value), 0) / values.length : 0;
  return <Screen edges={["top"]}><AppBar title={selected.replaceAll("_", " ")} back /><ScrollScreen topInset={false}><Card><AppText variant="caption" color="textMuted">Latest value</AppText><AppText variant="display">{latest ? `${latest.value} ${latest.unit}` : "—"}</AppText><AppText color="textMuted">90-day average: {average ? `${average.toFixed(1)} ${HEALTH_METRIC_UNITS[selected]}` : "—"}</AppText><ProgressBar value={latest ? Math.min(1, Number(latest.value) / (selected === "steps" ? 10000 : selected === "water" ? 2500 : Math.max(Number(latest.value), 1))) : 0} /></Card><Button label="Log measurement" onPress={() => router.push({ pathname: "/health/log", params: { metric: selected } })} /><QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => void query.refetch()} emptyTitle="No measurements yet" isEmpty={!values.length}>{values.map((item) => <Card key={item.id}><AppText>{item.recorded_on}</AppText><AppText variant="heading">{item.value} {item.unit}</AppText></Card>)}</QueryBoundary></ScrollScreen></Screen>;
}
