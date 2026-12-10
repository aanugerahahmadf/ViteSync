import { useTranslation } from "react-i18next";
import { useState } from "react";
import { router } from "expo-router";
import { View } from "react-native";

import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Chip, FormField } from "@/components/ui";
import { setLocale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";

import { useOnboardingDraft } from "../OnboardingContext";
import { profileBasicsSchema } from "../schemas/onboarding.schema";
import type { Sex } from "@/modules/profile/types/profile.types";

export function ProfileBasicsScreen() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const { draft, update } = useOnboardingDraft();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const result = profileBasicsSchema.safeParse({
      firstName: draft.firstName,
      lastName: draft.lastName,
      username: draft.username,
      birthdate: draft.birthdate,
      sex: draft.sex,
    });

    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as string;
        next[key] =
          key === "birthdate" ? t("onboarding:invalidBirthdate") : t("onboarding:required");
      }
      setErrors(next);
      return;
    }
    setErrors({});
     router.push("/complete-profile/body");
  };

  const sexes: { value: Sex; label: string }[] = [
    { value: "male", label: t("onboarding:male") },
    { value: "female", label: t("onboarding:female") },
    { value: "other", label: t("onboarding:other") },
  ];

  return (
    <Screen edges={["top"]}>
      <AppBar
        title={t("onboarding:profileTitle")}
        subtitle={t("onboarding:step", { current: 2, total: 3 })}
        back
      />
      <ScrollScreen topInset={false}>
        <AppText variant="body" color="textMuted">
          {t("onboarding:profileSubtitle")}
        </AppText>
        <FormField
          label={t("onboarding:firstName")}
          required
          value={draft.firstName}
          onChangeText={(value) => update({ firstName: value })}
          autoCapitalize="words"
          error={errors.firstName}
        />
        <FormField
          label={t("onboarding:lastName")}
          value={draft.lastName}
          onChangeText={(value) => update({ lastName: value })}
          autoCapitalize="words"
        />
        <FormField
          label={t("onboarding:username")}
          required
          value={draft.username}
          onChangeText={(value) => update({ username: value.replace(/\s/g, "").toLowerCase() })}
          autoCapitalize="none"
          autoCorrect={false}
          error={errors.username}
          hint="@username"
        />
        <FormField
          label={t("onboarding:birthdate")}
          required
          value={draft.birthdate}
          onChangeText={(value) => update({ birthdate: value })}
          placeholder={t("onboarding:birthdateHint")}
          keyboardType="numbers-and-punctuation"
          error={errors.birthdate}
        />
        <View style={{ gap: spacing.sm }}>
          <AppText variant="label" color="textMuted">
            {t("onboarding:sex")} *
          </AppText>
          <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
            {sexes.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                selected={draft.sex === option.value}
                onPress={() => update({ sex: option.value })}
              />
            ))}
          </View>
          {errors.sex ? (
            <AppText variant="caption" color="danger">
              {errors.sex}
            </AppText>
          ) : null}
        </View>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="label" color="textMuted">
            {t("onboarding:locale")}
          </AppText>
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <Chip
              label="Bahasa Indonesia"
              selected={draft.locale === "id"}
              onPress={() => {
                update({ locale: "id" });
                void setLocale("id");
              }}
            />
            <Chip
              label="English"
              selected={draft.locale === "en"}
              onPress={() => {
                update({ locale: "en" });
                void setLocale("en");
              }}
            />
          </View>
        </View>
        <Button label={t("onboarding:continue")} onPress={submit} />
      </ScrollScreen>
    </Screen>
  );
}
