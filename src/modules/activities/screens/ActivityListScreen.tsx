import { AppIcon } from "@/components/ui/AppIcon";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { QueryBoundary } from "@/components/feedback/States";
import { AppBar, Screen, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Badge, Button, Card, Chip } from "@/components/ui";
import {
  formatDate,
  formatDistance,
  formatDuration,
  formatPace,
} from "@/lib/format";
import { getLocale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";

import { useActivities } from "../hooks/useActivities";
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LABELS,
  activityLabel,
  type ActivityType,
} from "../types/activity.types";

type Filter = "all" | ActivityType;

export function ActivityListScreen() {
  const { t } = useTranslation();
  const locale = getLocale();
  const { colors, spacing } = useTheme();
  const [filter, setFilter] = useState<Filter>("all");
  const activities = useActivities();

  const all = activities.data ?? [];
  const data = filter === "all" ? all : all.filter((activity) => activity.type === filter);

  return (
    <Screen edges={["top"]}>
      <AppBar
        title={t("activities:title")}
        right={
          <Button
            label={t("common:add")}
            icon="add"
            fullWidth={false}
            onPress={() => router.push("/activities/new")}
          />
        }
      />
      <ScrollScreen
        withTabBarInset
        topInset={false}
        refreshing={activities.isRefetching}
        onRefresh={() => void activities.refetch()}
      >
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          <Chip
            label={t("activities:filterAll")}
            selected={filter === "all"}
            onPress={() => setFilter("all")}
          />
          {ACTIVITY_TYPES.map((type) => (
            <Chip
              key={type}
              label={activityLabel(type, locale)}
              selected={filter === type}
              onPress={() => setFilter(type)}
            />
          ))}
        </View>

        <QueryBoundary
          isLoading={activities.isLoading}
          isError={activities.isError}
          error={activities.error}
          onRetry={() => void activities.refetch()}
          isEmpty={data.length === 0}
          emptyTitle={t("activities:empty")}
          emptyMessage={t("activities:emptyHint")}
          emptyCtaLabel={t("activities:new")}
          onEmptyCta={() => router.push("/activities/new")}
          emptyIcon="fitness-outline"
        >
          {data.map((activity) => {
            const distance = Number(activity.distance_m ?? 0);
            const pace = distance > 0 ? Number(activity.duration_s) / (distance / 1000) : 0;
            const meta = ACTIVITY_TYPE_LABELS[activity.type];
            return (
              <Pressable
                key={activity.id}
                accessibilityRole="button"
                accessibilityLabel={activity.title}
                onPress={() =>
                  router.push({
                    pathname: "/activities/[activityId]",
                    params: { activityId: activity.id },
                  })
                }
              >
                <Card style={{ gap: spacing.sm }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 22,
                        backgroundColor: colors.accentSoft,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <AppIcon
                        name={(meta?.icon ?? "fitness-outline") as string}
                        size={24}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText variant="heading" numberOfLines={1}>
                        {activity.title}
                      </AppText>
                      <AppText variant="caption" color="textMuted">
                        {activityLabel(activity.type, locale)} ·{" "}
                        {formatDate(activity.started_at, locale, true)}
                      </AppText>
                    </View>
                    {activity.visibility !== "public" ? (
                      <Badge label={t(`social:${activity.visibility}`)} tone="muted" />
                    ) : null}
                  </View>
                  <View style={{ flexDirection: "row", gap: spacing.lg }}>
                    <AppText variant="body">{formatDistance(distance, "metric")}</AppText>
                    <AppText variant="body">{formatDuration(Number(activity.duration_s))}</AppText>
                    {pace > 0 ? (
                      <AppText variant="body" color="textMuted">
                        {formatPace(pace, "metric")}
                      </AppText>
                    ) : null}
                  </View>
                </Card>
              </Pressable>
            );
          })}
        </QueryBoundary>
      </ScrollScreen>
    </Screen>
  );
}
