import { AuthView } from "@clerk/expo/native-components";
import { router } from "expo-router";
import { useEffect, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Screen } from "@/components/layout/Screen";
import { AppText } from "@/components/ui";
import { isClerkConfigured } from "@/lib/auth/clerk";
import { useSession } from "@/lib/auth/SessionProvider";
import { useTheme } from "@/lib/theme/ThemeProvider";

/**
 * Clerk native components ship untyped props in some versions. Cast keeps the
 * call site typed even when the package's own d.ts is a stub.
 */
const ClerkAuthView = AuthView as unknown as ComponentType<{
  mode?: "signIn" | "signUp" | "signInOrUp";
  isDismissible?: boolean;
}>;

/**
 * SSO-only auth (PRD 4.0). There is no custom email/password form: Clerk's
 * native <AuthView /> owns the flow and its own localized copy.
 */
export function AuthScreen() {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  const { status } = useSession();

  useEffect(() => {
    if (status === "signedIn") {
      router.replace("/");
    }
  }, [status]);

  if (!isClerkConfigured) {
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
          <AppText variant="title">{t("auth:configMissingTitle")}</AppText>
          <AppText variant="body" color="textMuted">
            {t("auth:clerkConfigMissingBody")}
          </AppText>
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "bottom"]} style={{ backgroundColor: colors.background }}>
      <ClerkAuthView mode="signInOrUp" isDismissible={false} />
    </Screen>
  );
}
