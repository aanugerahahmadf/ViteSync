import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Alert, View } from "react-native";

import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card, StatTile } from "@/components/ui";
import { formatDistance, formatDuration, formatPace } from "@/lib/format";
import { useTheme } from "@/lib/theme/ThemeProvider";

import { useCreateActivity } from "../hooks/useActivities";
import { useRecording } from "../hooks/useRecording";
import { ACTIVITY_TYPES, activityLabel, type ActivityType } from "../types/activity.types";

export function RecordingScreen() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const params = useLocalSearchParams<{ type?: string }>();
  const type: ActivityType = ACTIVITY_TYPES.includes(params.type as ActivityType)
    ? (params.type as ActivityType)
    : "run";
  const recorder = useRecording();
  const createActivity = useCreateActivity();

  const pace = recorder.distance > 0 ? recorder.elapsed / (recorder.distance / 1000) : 0;
  const speed = recorder.elapsed > 0 ? (recorder.distance / 1000) / (recorder.elapsed / 3600) : 0;

  const finish = async () => {
    const payload = recorder.finish();
    try {
      const result = await createActivity.mutateAsync({
        type,
        title: activityLabel(type, "id"),
        started_at: payload.started_at,
        duration_s: payload.duration_s,
        distance_m: payload.distance_m,
        elevation_gain_m: payload.elevation_gain_m,
        route: payload.points.length > 0 ? { points: payload.points } : null,
      });
      Alert.alert(
        t("activities:saved"),
        result.queued ? t("activities:offlineQueued") : undefined,
      );
      router.replace("/activities");
    } catch {
      Alert.alert(t("activities:saveFailed"));
    }
  };

  const discard = () => {
    Alert.alert(t("activities:discardTitle"), t("activities:discardBody"), [
      { text: t("common:cancel"), style: "cancel" },
      {
        text: t("activities:discard"),
        style: "destructive",
        onPress: () => {
          recorder.discard();
          if (router.canGoBack()) router.back();
           else router.replace("/record");
        },
      },
    ]);
  };

  const gpsLabel =
    recorder.signal === "good"
      ? t("activities:gpsGood")
      : recorder.signal === "weak"
        ? t("activities:gpsWeak")
        : t("activities:gpsSearching");

  return (
    <Screen edges={["top"]}>
      <AppBar title={activityLabel(type, "id")} subtitle={t("activities:recording")} back />
      <ScrollScreen topInset={false}>
        {recorder.permission === "denied" ? (
          <Card style={{ gap: spacing.sm }}>
            <AppText variant="heading">{t("activities:permissionTitle")}</AppText>
            <AppText variant="body" color="textMuted">
              {t("activities:permissionBody")}
            </AppText>
            <Button label={t("activities:manual")} variant="secondary" onPress={() => router.push("/activities/new")} />
          </Card>
        ) : recorder.permission === "unknown" && recorder.status === "idle" ? (
          <Card style={{ gap: spacing.sm }}>
            <AppText variant="heading">{t("activities:permissionTitle")}</AppText>
            <AppText variant="body" color="textMuted">
              {t("activities:permissionBody")}
            </AppText>
            <Button label={t("activities:allow")} icon="location-outline" onPress={() => void recorder.start()} />
            <Button label={t("activities:deny")} variant="ghost" onPress={() => router.push("/activities/new")} />
          </Card>
        ) : (
          <>
            <Card style={{ gap: spacing.sm }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <AppText variant="heading">
                  {recorder.status === "paused"
                    ? t("activities:paused")
                    : recorder.status === "recording"
                      ? t("activities:recording")
                      : t("activities:start")}
                </AppText>
                <AppText variant="caption" color={recorder.signal === "good" ? "success" : "warning"}>
                  {gpsLabel}
                </AppText>
              </View>
              <AppText variant="display" align="center">
                {formatDuration(recorder.elapsed)}
              </AppText>
              {recorder.status === "paused" ? (
                <AppText variant="caption" color="textMuted" align="center">
                  {t("activities:pausedHint")}
                </AppText>
              ) : null}
            </Card>

            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <StatTile label={t("activities:distance")} value={formatDistance(recorder.distance, "metric")} />
              <StatTile
                label={type === "ride" || type === "mountain_bike" ? t("activities:speed") : t("activities:pace")}
                value={
                  type === "ride" || type === "mountain_bike"
                    ? `${speed.toFixed(1)} km/h`
                    : formatPace(pace, "metric")
                }
              />
            </View>

            {recorder.status === "idle" ? (
              <Button label={t("activities:start")} icon="play" onPress={() => void recorder.start()} />
            ) : recorder.status === "recording" ? (
              <Button label={t("activities:pause")} icon="pause" variant="secondary" onPress={recorder.pause} />
            ) : recorder.status === "paused" ? (
              <Button label={t("activities:resume")} icon="play" variant="secondary" onPress={recorder.resume} />
            ) : null}

            {recorder.status !== "idle" ? (
              <>
                <Button
                  label={t("activities:finish")}
                  icon="checkmark"
                  loading={createActivity.isPending}
                  disabled={createActivity.isPending}
                  onPress={() => void finish()}
                />
                <Button label={t("activities:discard")} variant="ghost" onPress={discard} />
              </>
            ) : null}

            <AppText variant="caption" color="textMuted" align="center">
              {recorder.pointCount > 0 ? `${recorder.pointCount} GPS` : t("activities:noRoute")}
            </AppText>
          </>
        )}
      </ScrollScreen>
    </Screen>
  );
}
