import { AppIcon } from "@/components/ui/AppIcon";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";

import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card } from "@/components/ui";
import { useTheme } from "@/lib/theme/ThemeProvider";

import { useOnboardingDraft } from "../OnboardingContext";

function ConsentRow({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: boolean;
  onChange: (next: boolean) => void;
  required?: boolean;
}) {
  const { spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      onPress={() => onChange(!value)}
      style={{ flexDirection: "row", gap: spacing.md, alignItems: "flex-start", paddingVertical: 6 }}
    >
      <AppIcon
        name={value ? "checkbox" : "square-outline"}
        size={22}
        style={{ opacity: value ? 1 : 0.55 }}
      />
      <AppText variant="body" style={{ flex: 1 }}>
        {label}
        {required ? " *" : ""}
      </AppText>
    </Pressable>
  );
}

export function ConsentScreen() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const { draft, updateConsent } = useOnboardingDraft();
  const valid = draft.consents.health && draft.consents.terms;

  return (
    <Screen edges={["top"]}>
      <AppBar title={t("onboarding:disclaimerTitle")} subtitle={t("onboarding:step", { current: 1, total: 3 })} />
      <ScrollScreen topInset={false}>
        <Card>
          <AppText variant="body">{t("onboarding:disclaimerBody")}</AppText>
        </Card>
        <Card style={{ gap: spacing.sm }}>
          <ConsentRow
            required
            label={t("onboarding:consentHealth")}
            value={draft.consents.health}
            onChange={(next) => updateConsent("health", next)}
          />
          <ConsentRow
            required
            label={t("onboarding:consentTerms")}
            value={draft.consents.terms}
            onChange={(next) => updateConsent("terms", next)}
          />
          <ConsentRow
            label={t("onboarding:consentAnalytics")}
            value={draft.consents.analytics}
            onChange={(next) => updateConsent("analytics", next)}
          />
        </Card>
        {!valid ? (
          <AppText variant="caption" color="textMuted">
            {t("onboarding:consentRequired")}
          </AppText>
        ) : null}
        <Button
          label={t("onboarding:continue")}
          disabled={!valid}
           onPress={() => router.push("/complete-profile/profile")}
        />
      </ScrollScreen>
    </Screen>
  );
}
