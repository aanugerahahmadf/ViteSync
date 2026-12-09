import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Screen } from "@/components/layout/Screen";
import { AppText, Button } from "@/components/ui";
import { useTheme } from "@/lib/theme/ThemeProvider";

export function WelcomeScreen() {
  const { t } = useTranslation();
  const { spacing } = useTheme();

  return (
    <Screen edges={["top", "bottom"]}>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          padding: spacing.xl,
          gap: spacing.md,
        }}
      >
        <AppText variant="display" color="accent" align="center">
          {t("auth:title")}
        </AppText>
        <AppText variant="body" color="textMuted" align="center">
          {t("auth:subtitle")}
        </AppText>
        <View style={{ height: spacing.md }} />
        <Button
          label={t("onboarding:continue")}
          onPress={() => router.replace("/auth")}
          icon="arrow-forward"
        />
      </View>
    </Screen>
  );
}
