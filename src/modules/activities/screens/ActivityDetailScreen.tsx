import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Alert, View } from "react-native";

import { EmptyState, QueryBoundary } from "@/components/feedback/States";
import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import {
  AppText,
  Badge,
  Button,
  Card,
  Divider,
  SectionHeader,
  StatTile,
} from "@/components/ui";
import {
  formatDate,
  formatDistance,
  formatDuration,
  formatPace,
} from "@/lib/format";
import { getLocale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";

import { useActivity, useDeleteActivity } from "../hooks/useActivities";
import { buildSplits, calculateRouteStats, paceSecondsPerKm } from "../services/geo.service";
import { activityLabel } from "../types/activity.types";

export function ActivityDetailScreen() {
  const { t } = useTranslation();
  const locale = getLocale();
  const { spacing } = useTheme();
  const params = useLocalSearchParams<{ activityId?: string }>();
  const activity = useActivity(params.activityId);
  const deleteActivity = useDeleteActivity();

  const confirmDelete = (id: string) => {
    Alert.alert(t("activities:deleteTitle"), t("activities:deleteBody"), [
      { text: t("common:cancel"), style: "cancel" },
      {
        text: t("common:delete"),
        style: "destructive",
        onPress: () => {
          void deleteActivity.mutateAsync(id).then(() => {
            Alert.alert(t("activities:deleted"));
            router.replace("/activities");
          });
        },
      },
    ]);
  };

  const data = activity.data;
  const points = data?.route?.points ?? [];
  const splits = buildSplits(points);
  const routeStats = calculateRouteStats(points);
  const pace = data ? paceSecondsPerKm(Number(data.distance_m), Number(data.duration_s)) : 0;

  return (
    <Screen edges={["top"]}>
      <AppBar title={t("activities:detail")} back />
      <ScrollScreen topInset={false}>
        <QueryBoundary
          isLoading={activity.isLoading}
          isError={activity.isError}
          error={activity.error}
          onRetry={() => void activity.refetch()}
          isEmpty={!data}
          emptyTitle={t("activities:notFound")}
          emptyMessage={t("activities:emptyHint")}
          emptyCtaLabel={t("activities:new")}
          onEmptyCta={() => router.push("/activities/new")}
        >
          {data ? (
            <>
              <Card style={{ gap: spacing.sm }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
                  <View style={{ flex: 1 }}>
                    <AppText variant="title" numberOfLines={2}>
                      {data.title}
                    </AppText>
                    <AppText variant="caption" color="textMuted">
                      {activityLabel(data.type, locale)} · {formatDate(data.started_at, locale, true)}
                    </AppText>
                  </View>
                  <Badge label={t(`social:${data.visibility}`)} />
                </View>
                {data.notes ? <Divider /> : null}
                {data.notes ? <AppText variant="body">{data.notes}</AppText> : null}
              </Card>

              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
                <StatTile
                  label={t("activities:totalDistance")}
                  value={formatDistance(Number(data.distance_m), "metric")}
                />
                <StatTile
                  label={t("activities:totalTime")}
                  value={formatDuration(Number(data.duration_s))}
                />
                <StatTile label={t("activities:avgPace")} value={pace > 0 ? formatPace(pace, "metric") : "—"} />
                <StatTile
                  label={t("activities:elevation")}
                  value={routeStats.elevationGainM > 0 ? routeStats.elevationGainM.toFixed(0) : Number(data.elevation_gain_m).toFixed(0)}
                  unit="m"
                />
                <StatTile
                  label={t("activities:maxSpeed")}
                  value={routeStats.maxSpeedMps > 0 ? (routeStats.maxSpeedMps * 3.6).toFixed(1) : "—"}
                  unit={routeStats.maxSpeedMps > 0 ? "km/h" : undefined}
                />
                <StatTile
                  label={t("activities:gpsAccuracy")}
                  value={routeStats.averageAccuracyM != null ? routeStats.averageAccuracyM.toFixed(0) : "—"}
                  unit={routeStats.averageAccuracyM != null ? "m" : undefined}
                />
                <StatTile
                  label={t("activities:highestAltitude")}
                  value={routeStats.highestAltitudeM != null ? routeStats.highestAltitudeM.toFixed(0) : "—"}
                  unit={routeStats.highestAltitudeM != null ? "m" : undefined}
                />
                <StatTile
                  label={t("activities:heartRate")}
                  value={data.avg_hr != null ? String(data.avg_hr) : "—"}
                  unit={data.avg_hr != null ? t("common:bpm") : undefined}
                />
                <StatTile
                  label={t("activities:calories")}
                  value={data.calories != null ? String(data.calories) : "—"}
                  unit={data.calories != null ? t("common:kcal") : undefined}
                />
              </View>

              <SectionHeader title={t("activities:splits")} />
              <Card style={{ gap: spacing.sm }}>
                {splits.length === 0 ? (
                  <AppText variant="caption" color="textMuted">
                    {t("activities:noRoute")}
                  </AppText>
                ) : (
                  splits.map((split) => (
                    <View
                      key={split.index}
                      style={{ flexDirection: "row", justifyContent: "space-between" }}
                    >
                      <AppText variant="body">
                        {split.index}. {formatDistance(split.distanceM, "metric")}
                      </AppText>
                      <AppText variant="body" color="textMuted">
                        {formatDuration(split.durationS)} · {formatPace(split.paceSPerKm, "metric")}
                      </AppText>
                    </View>
                  ))
                )}
              </Card>

              <Button
                label={t("common:delete")}
                variant="danger"
                icon="trash-outline"
                loading={deleteActivity.isPending}
                onPress={() => confirmDelete(data.id)}
              />
            </>
          ) : (
            <EmptyState title={t("activities:notFound")} icon="fitness-outline" />
          )}
        </QueryBoundary>
      </ScrollScreen>
    </Screen>
  );
}
