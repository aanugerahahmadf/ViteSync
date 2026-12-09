import { router } from "expo-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { LoadingState } from "@/components/feedback/States";
import { AppText } from "@/components/ui";
import { Screen } from "@/components/layout/Screen";
import { isClerkConfigured } from "@/lib/auth/clerk";
import { useSession } from "@/lib/auth/SessionProvider";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useTheme } from "@/lib/theme/ThemeProvider";

import { useProfile } from "@/modules/profile/hooks/useProfile";

export function BootGateScreen() {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const { status } = useSession();
  const profile = useProfile();

  const configured = isClerkConfigured && isSupabaseConfigured;

  useEffect(() => {
    if (!configured) return;
    if (status === "signedOut") {
      router.replace("/onboarding");
      return;
    }
    if (status !== "signedIn") return;
    if (profile.isLoading) return;
    if (profile.isError) {
      // Network failure: let the user into the app, the tabs guard retries.
      router.replace("/home");
      return;
    }
    if (!profile.data?.onboarding_completed) {
      // A newly-created Clerk/Google account must complete its profile before
      // entering the app. The route aliases the existing three-step profile
      // flow so auth navigation has one explicit destination.
      router.replace("/complete-profile");
      return;
    }
    router.replace("/home");
  }, [configured, status, profile.isLoading, profile.isError, profile.data]);

  if (!configured) {
    return (
      <Screen edges={["top", "bottom"]}>
        <View style={{ flex: 1, justifyContent: "center", padding: spacing.xl, gap: spacing.md }}>
          <AppText variant="title">{t("auth:configMissingTitle")}</AppText>
          <AppText variant="body" color="textMuted">
            {t("auth:configMissingBody")}
          </AppText>
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ flex: 1, justifyContent: "center", padding: spacing.xl, gap: spacing.md }}>
        <AppText variant="display" color="accent" align="center">
          {t("common:appName")}
        </AppText>
        <AppText variant="body" color="textMuted" align="center">
          {t("auth:tagline")}
        </AppText>
        <View style={{ height: spacing.xl }} />
        <LoadingState />
        <View
          style={{
            height: 4,
            borderRadius: 2,
            backgroundColor: colors.surfaceMuted,
            overflow: "hidden",
          }}
        />
      </View>
    </Screen>
  );
}
