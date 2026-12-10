import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Alert, View } from "react-native";
import { useTranslation } from "react-i18next";

import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { QueryBoundary } from "@/components/feedback/States";
import { AppText, Button, Card, Chip, FormField } from "@/components/ui";
import { useHealthMetrics, useLogHealthMetric } from "../hooks/useHealth";
import { HEALTH_METRICS, HEALTH_METRIC_RANGES, HEALTH_METRIC_UNITS, type HealthMetricKind } from "../types/health.types";

export function HealthLogScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ metric?: HealthMetricKind }>();
  const query = useHealthMetrics();
  const mutation = useLogHealthMetric();
  const [metric, setMetric] = useState<HealthMetricKind>(params.metric ?? "weight");
  const [value, setValue] = useState("");
  const unit = HEALTH_METRIC_UNITS[metric];

  async function save() {
    const parsed = Number(value);
    const range = HEALTH_METRIC_RANGES[metric];
    if (!Number.isFinite(parsed) || parsed < range.min || parsed > range.max) {
      Alert.alert(t("health:invalid"), t("health:rangeInvalid"));
      return;
    }
    try {
      await mutation.mutateAsync({ metric, value: parsed, unit });
      setValue("");
      router.back();
    } catch {
      Alert.alert(t("common:errorTitle"), t("health:saveFailed"));
    }
  }

  return (
    <Screen edges={["top"]}>
      <AppBar title={t("health:logTitle")} back />
      <ScrollScreen topInset={false}>
        <Card>
          <AppText variant="heading">{t("health:metric")}</AppText>
          <AppText color="textMuted">{t("health:logSubtitle")}</AppText>
          <FormField label={t("health:value")} value={value} onChangeText={setValue} keyboardType="decimal-pad" placeholder={`72 (${unit})`} />
          <AppText variant="label">{t("health:metric")}</AppText>
          <View style={{ gap: 8 }}>
            {HEALTH_METRICS.map((item) => (
              <Chip key={item} label={item.replaceAll("_", " ")} selected={metric === item} onPress={() => setMetric(item)} />
            ))}
          </View>
           <Button label={t("health:save")} onPress={() => void save()} loading={mutation.isPending} />
        </Card>
        <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error} onRetry={() => void query.refetch()} emptyTitle={t("health:empty")} isEmpty={!query.data?.metrics.length}>
          <AppText variant="heading">{t("health:recent")}</AppText>
          {query.data?.metrics.slice(0, 5).map((item) => <Card key={item.id}><AppText>{item.metric.replaceAll("_", " ")} · {item.value} {item.unit}</AppText></Card>)}
        </QueryBoundary>
      </ScrollScreen>
    </Screen>
  );
}
