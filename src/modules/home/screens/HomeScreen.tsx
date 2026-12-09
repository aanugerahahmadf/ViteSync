import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { OfflineBanner } from "@/components/feedback/States";
import { AppBar, ScrollScreen } from "@/components/layout/Screen";
import {
  AppText,
  Card,
  ListRow,
  ProgressBar,
  SectionHeader,
  StatTile,
} from "@/components/ui";
import { useSession } from "@/lib/auth/SessionProvider";
import {
  formatDate,
  formatDistance,
  formatDuration,
  formatNumber,
  startOfWeekISO,
  toISODate,
} from "@/lib/format";
import { getLocale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";
import type { UnitSystem } from "@/modules/profile/types/profile.types";

import { useActivities } from "@/modules/activities/hooks/useActivities";
import { useHealthMetrics } from "@/modules/health/hooks/useHealth";
import { useDevicePedometer } from "@/modules/health/hooks/useDevicePedometer";
import { useReadiness } from "@/modules/insights/hooks/useReadiness";
import { useProfile } from "@/modules/profile/hooks/useProfile";

function greetingKey(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "home:morning";
  if (hour < 18) return "home:afternoon";
  return "home:evening";
}

export function HomeScreen() {
  const { t } = useTranslation();
  const locale = getLocale();
  const { spacing } = useTheme();
  const { user } = useSession();
  const profile = useProfile();
  const activities = useActivities();
  const health = useHealthMetrics(7);
  const pedometer = useDevicePedometer();
  const { readiness } = useReadiness();

  const units: UnitSystem = profile.data?.units ?? "metric";
  const firstName =
    profile.data?.full_name?.split(" ").filter(Boolean)[0] ??
    user?.firstName ??
    t("home:guestName");

  const today = toISODate();
  const weekStart = startOfWeekISO();
  const list = activities.data ?? [];
  const weekly = list.filter((activity) => activity.started_at.slice(0, 10) >= weekStart);
  const weeklyDistance = weekly.reduce((sum, activity) => sum + Number(activity.distance_m ?? 0), 0);
  const weeklySeconds = weekly.reduce((sum, activity) => sum + Number(activity.duration_s ?? 0), 0);

  const latest = health.data?.latest;
  const latestSteps = latest?.steps;
  const latestSleep = latest?.sleep;
  const latestWeight = latest?.weight;
  const latestWater = latest?.water;
  const latestHeartRate = latest?.heart_rate;
  const latestCalories = latest?.calories;
  const loggedSteps = latestSteps?.recorded_on === today ? Number(latestSteps.value) : null;
  const steps = loggedSteps ?? pedometer.steps;
  const sleep = latestSleep && latestSleep.recorded_on >= today ? Number(latestSleep.value) : null;
  const weight = latestWeight ? Number(latestWeight.value) : null;
  const water = latestWater?.recorded_on === today ? Number(latestWater.value) : null;
  const heartRate = latestHeartRate?.recorded_on === today ? Number(latestHeartRate.value) : null;
  const calories = latestCalories?.recorded_on === today ? Number(latestCalories.value) : null;

  const readinessValue = readiness.ready ? readiness.score : null;

  return (
    <View style={{ flex: 1 }}>
      <AppBar
        title={t("home:greeting", { name: firstName })}
        subtitle={t(greetingKey())}
      />
      <ScrollScreen refreshing={activities.isRefetching} onRefresh={() => void activities.refetch()}>
        <OfflineBanner />

        <Card style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <AppText variant="heading">{t("home:readiness")}</AppText>
            <AppText variant="title" color={readinessValue != null && readinessValue >= 60 ? "success" : "warning"}>
              {readinessValue ?? "—"}
            </AppText>
          </View>
          <ProgressBar value={(readinessValue ?? 0) / 100} />
          <AppText variant="caption" color="textMuted">
            {readiness.ready ? t(readiness.recommendationKey) : t("home:insufficient")}
          </AppText>
          <ListRow
            icon="sparkles-outline"
            label={t("home:viewInsights")}
            onPress={() => router.push("/insights/readiness")}
          />
        </Card>

        <SectionHeader title={t("home:todayTitle")} />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          <StatTile
            icon="footsteps-outline"
            label={t("health:steps")}
            value={steps != null ? formatNumber(steps, locale) : "—"}
            unit={steps != null ? t("common:steps") : undefined}
          />
          <StatTile
            icon="moon-outline"
            label={t("health:sleep")}
            value={sleep != null ? sleep.toFixed(1) : "—"}
            unit={sleep != null ? t("common:hours") : undefined}
          />
          <StatTile
            icon="water-outline"
            label={t("health:water")}
            value={water != null ? formatNumber(water, locale) : "—"}
            unit={water != null ? "ml" : undefined}
          />
          <StatTile
            icon="scale-outline"
            label={t("health:weight")}
            value={weight != null ? weight.toFixed(1) : "—"}
            unit={weight != null ? (units === "metric" ? t("common:kg") : t("common:lb")) : undefined}
          />
          <StatTile
            icon="heart-outline"
            label={t("health:heartRateLive")}
            value={heartRate != null ? heartRate.toFixed(0) : "—"}
            unit={heartRate != null ? t("common:bpm") : undefined}
          />
          <StatTile
            icon="flame-outline"
            label={t("health:calories")}
            value={calories != null ? formatNumber(calories, locale) : "—"}
            unit={calories != null ? t("common:kcal") : undefined}
          />
        </View>

        <SectionHeader title={t("home:quickActions")} />
        <Card style={{ paddingVertical: 0 }}>
          <ListRow
            icon="play-circle-outline"
            label={t("home:startRecord")}
            onPress={() => router.push("/record")}
          />
          <ListRow
            icon="scale-outline"
            label={t("home:logWeight")}
            onPress={() => router.push({ pathname: "/health/log", params: { metric: "weight" } })}
          />
          <ListRow
            icon="water-outline"
            label={t("home:logWater")}
            onPress={() => router.push({ pathname: "/health/log", params: { metric: "water" } })}
          />
          <ListRow
            icon="moon-outline"
            label={t("home:logSleep")}
            onPress={() => router.push({ pathname: "/health/log", params: { metric: "sleep" } })}
          />
          <ListRow
            icon="heart-outline"
            label={t("home:openHealth")}
            onPress={() => router.push("/health" as never)}
          />
          <ListRow
            icon="fitness-outline"
            label={t("home:homeWorkouts")}
            onPress={() => router.push("/workouts" as never)}
          />
          <ListRow
            icon="alert-circle-outline"
            label={t("home:logSymptoms")}
            onPress={() => router.push("/health/symptoms")}
          />
        </Card>

        <SectionHeader title={t("home:weeklyTitle")} actionLabel={t("nav:activities")} onAction={() => router.push("/activities")} />
        {weekly.length === 0 ? (
          <Card>
            <AppText variant="caption" color="textMuted">
              {t("home:weeklyEmpty")}
            </AppText>
          </Card>
        ) : (
          <Card style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <StatTile label={t("activities:totalActivities")} value={formatNumber(weekly.length, locale)} />
              <StatTile label={t("activities:totalDistance")} value={formatDistance(weeklyDistance, units)} />
              <StatTile label={t("activities:totalTime")} value={formatDuration(weeklySeconds)} />
            </View>
            {list.slice(0, 3).map((activity) => (
              <ListRow
                key={activity.id}
                icon="fitness-outline"
                label={activity.title}
                value={formatDistance(Number(activity.distance_m), units)}
                onPress={() => router.push({ pathname: "/activities/[activityId]", params: { activityId: activity.id } })}
              />
            ))}
          </Card>
        )}

        <AppText variant="caption" color="textMuted" align="center" style={{ marginTop: spacing.lg }}>
          {formatDate(new Date().toISOString(), locale)}
        </AppText>
        <View style={{ height: spacing.lg }} />
      </ScrollScreen>
    </View>
  );
}
