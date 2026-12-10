import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Chip, FormField } from "@/components/ui";
import { useSession } from "@/lib/auth/SessionProvider";
import { setLocale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useQueryClient } from "@tanstack/react-query";

import { useOnboardingDraft } from "../OnboardingContext";
import { bodyGoalSchema } from "../schemas/onboarding.schema";
import { completeOnboarding } from "@/modules/profile/repositories/profile.repository";
import { profileKeys } from "@/modules/profile/hooks/useProfile";
import type { ActivityLevel, FitnessGoal } from "@/modules/profile/types/profile.types";

export function BodyGoalScreen() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const { draft, update } = useOnboardingDraft();
  const { user } = useSession();
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const goals: { value: FitnessGoal; label: string }[] = [
    { value: "lose", label: t("onboarding:goalLose") },
    { value: "maintain", label: t("onboarding:goalMaintain") },
    { value: "gain", label: t("onboarding:goalGain") },
    { value: "endurance", label: t("onboarding:goalEndurance") },
  ];

  const levels: { value: ActivityLevel; label: string }[] = [
    { value: "sedentary", label: t("onboarding:sedentary") },
    { value: "light", label: t("onboarding:light") },
    { value: "moderate", label: t("onboarding:moderate") },
    { value: "active", label: t("onboarding:active") },
    { value: "extreme", label: t("onboarding:extreme") },
  ];

  const submit = async () => {
    const result = bodyGoalSchema.safeParse({
      heightCm: draft.heightCm,
      weightKg: draft.weightKg,
      goal: draft.goal,
      activityLevel: draft.activityLevel,
    });

    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as string;
        next[key] = t("onboarding:invalidNumber", { min: key === "heightCm" ? 80 : 25, max: key === "heightCm" ? 250 : 350 });
      }
      setErrors(next);
      return;
    }
    if (!user) return;

    setErrors({});
    setSubmitError(null);
    setSaving(true);
    try {
      const fullName = [draft.firstName, draft.lastName].filter(Boolean).join(" ").trim();
      await completeOnboarding(user.id, {
        full_name: fullName,
        username: draft.username.toLowerCase(),
        birthdate: draft.birthdate,
        sex: draft.sex,
        locale: draft.locale,
        height_cm: result.data.heightCm,
        weight_kg: result.data.weightKg,
        goal: result.data.goal,
        activity_level: result.data.activityLevel,
      });
      await setLocale(draft.locale);
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
      router.replace("/home");
    } catch (cause) {
      setSubmitError(cause instanceof Error ? cause.message : t("onboarding:saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen edges={["top"]}>
      <AppBar
        title={t("onboarding:bodyTitle")}
        subtitle={t("onboarding:step", { current: 3, total: 3 })}
        back
      />
      <ScrollScreen topInset={false}>
        <FormField
          label={t("onboarding:height", { unit: t("common:cm") })}
          required
          value={draft.heightCm}
          onChangeText={(value) => update({ heightCm: value })}
          keyboardType="numeric"
          error={errors.heightCm}
        />
        <FormField
          label={t("onboarding:weight", { unit: t("common:kg") })}
          required
          value={draft.weightKg}
          onChangeText={(value) => update({ weightKg: value })}
          keyboardType="numeric"
          error={errors.weightKg}
        />
        <View style={{ gap: spacing.sm }}>
          <AppText variant="label" color="textMuted">
            {t("onboarding:goal")} *
          </AppText>
          <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
            {goals.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                selected={draft.goal === option.value}
                onPress={() => update({ goal: option.value })}
              />
            ))}
          </View>
          {errors.goal ? (
            <AppText variant="caption" color="danger">
              {errors.goal}
            </AppText>
          ) : null}
        </View>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="label" color="textMuted">
            {t("onboarding:activityLevel")} *
          </AppText>
          <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
            {levels.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                selected={draft.activityLevel === option.value}
                onPress={() => update({ activityLevel: option.value })}
              />
            ))}
          </View>
          {errors.activityLevel ? (
            <AppText variant="caption" color="danger">
              {errors.activityLevel}
            </AppText>
          ) : null}
        </View>
        {submitError ? (
          <AppText variant="caption" color="danger">
            {submitError}
          </AppText>
        ) : null}
        <Button
          label={t("common:finish")}
          onPress={() => void submit()}
          loading={saving}
          disabled={saving}
          icon="checkmark"
        />
      </ScrollScreen>
    </Screen>
  );
}
