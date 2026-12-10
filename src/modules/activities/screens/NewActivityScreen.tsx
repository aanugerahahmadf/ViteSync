import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, View } from "react-native";

import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Chip, FormField } from "@/components/ui";
import { getLocale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";

import { useCreateActivity } from "../hooks/useActivities";
import { activityFormSchema } from "../schemas/activity.schema";
import {
  ACTIVITY_TYPES,
  activityLabel,
  type ActivityType,
  type ActivityVisibility,
} from "../types/activity.types";

const NUMERIC = /^\d*([.,]\d+)?$/;

export function NewActivityScreen() {
  const { t } = useTranslation();
  const locale = getLocale();
  const { spacing } = useTheme();
  const params = useLocalSearchParams<{ type?: string }>();
  const createActivity = useCreateActivity();

  const initialType = ACTIVITY_TYPES.includes(params.type as ActivityType)
    ? (params.type as ActivityType)
    : "run";

  const [type, setType] = useState<ActivityType>(initialType);
  const [title, setTitle] = useState(activityLabel(initialType, locale));
  const [distance, setDistance] = useState("");
  const [duration, setDuration] = useState("");
  const [elevation, setElevation] = useState("");
  const [heartRate, setHeartRate] = useState("");
  const [calories, setCalories] = useState("");
  const [effort, setEffort] = useState("");
  const [notes, setNotes] = useState("");
  const [visibility, setVisibility] = useState<ActivityVisibility>("public");
  const [error, setError] = useState<string | null>(null);

  const toNumber = (value: string): number | undefined => {
    if (!value.trim()) return undefined;
    const parsed = Number(value.replace(",", "."));
    return Number.isFinite(parsed) ? parsed : undefined;
  };

  const save = async () => {
    setError(null);
    const parsed = activityFormSchema.safeParse({
      type,
      title,
      distanceKm: distance || 0,
      durationMin: duration || 0,
      elevationM: toNumber(elevation),
      avgHr: toNumber(heartRate),
      calories: toNumber(calories),
      effort: toNumber(effort),
      notes: notes.trim() || undefined,
      visibility,
    });

    if (!parsed.success) {
      setError(t("activities:invalid"));
      return;
    }

    const values = parsed.data;
    try {
      const result = await createActivity.mutateAsync({
        type: values.type,
        title: values.title,
        notes: values.notes ?? null,
        started_at: new Date().toISOString(),
        duration_s: Math.round(values.durationMin * 60),
        distance_m: Math.round(values.distanceKm * 1000),
        elevation_gain_m: values.elevationM ?? 0,
        avg_hr: values.avgHr != null ? Math.round(values.avgHr) : null,
        calories: values.calories != null ? Math.round(values.calories) : null,
        perceived_effort: values.effort != null ? Math.round(values.effort) : null,
        visibility: values.visibility,
        route: null,
      });
      Alert.alert(
        t("activities:saved"),
        result.queued ? t("activities:offlineQueued") : undefined,
      );
      if (router.canGoBack()) router.back();
      else router.replace("/activities");
    } catch {
      setError(t("activities:saveFailed"));
    }
  };

  const visibilities: ActivityVisibility[] = ["public", "followers", "private"];

  return (
    <Screen edges={["top"]}>
      <AppBar title={t("activities:new")} back />
      <ScrollScreen topInset={false}>
        <AppText variant="label" color="textMuted">
          {t("activities:type")}
        </AppText>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {ACTIVITY_TYPES.map((option) => (
            <Chip
              key={option}
              label={activityLabel(option, locale)}
              selected={type === option}
              onPress={() => {
                setType(option);
                if (!title.trim() || ACTIVITY_TYPES.some((value) => activityLabel(value, locale) === title)) {
                  setTitle(activityLabel(option, locale));
                }
              }}
            />
          ))}
        </View>

        <FormField label={t("activities:titleField")} required value={title} onChangeText={setTitle} />
        <FormField
          label={t("activities:distance")}
          value={distance}
          onChangeText={(value) => NUMERIC.test(value) && setDistance(value)}
          keyboardType="decimal-pad"
          placeholder="0.0"
        />
        <FormField
          label={t("activities:duration")}
          value={duration}
          onChangeText={(value) => NUMERIC.test(value) && setDuration(value)}
          keyboardType="decimal-pad"
          placeholder="0"
        />
        <FormField
          label={t("activities:elevation")}
          value={elevation}
          onChangeText={(value) => NUMERIC.test(value) && setElevation(value)}
          keyboardType="decimal-pad"
        />
        <FormField
          label={t("activities:heartRate")}
          value={heartRate}
          onChangeText={(value) => NUMERIC.test(value) && setHeartRate(value)}
          keyboardType="decimal-pad"
          hint="bpm"
        />
        <FormField
          label={t("activities:calories")}
          value={calories}
          onChangeText={(value) => NUMERIC.test(value) && setCalories(value)}
          keyboardType="decimal-pad"
          hint="kcal"
        />
        <FormField
          label={t("activities:effort")}
          value={effort}
          onChangeText={(value) => NUMERIC.test(value) && setEffort(value)}
          keyboardType="number-pad"
        />
        <FormField
          label={t("activities:notes")}
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          style={{ minHeight: 92, textAlignVertical: "top" }}
        />

        <AppText variant="label" color="textMuted">
          {t("social:visibility")}
        </AppText>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {visibilities.map((option) => (
            <Chip
              key={option}
              label={t(`social:${option}`)}
              selected={visibility === option}
              onPress={() => setVisibility(option)}
            />
          ))}
        </View>

        {error ? (
          <AppText variant="caption" color="danger">
            {error}
          </AppText>
        ) : null}
        <Button
          label={t("activities:save")}
          icon="checkmark"
          loading={createActivity.isPending}
          disabled={createActivity.isPending}
          onPress={() => void save()}
        />
      </ScrollScreen>
    </Screen>
  );
}
