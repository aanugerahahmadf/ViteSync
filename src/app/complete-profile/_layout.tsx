import { Stack, Redirect } from "expo-router";

import { getLocale } from "@/lib/i18n";
import { useSession } from "@/lib/auth/SessionProvider";
import { OnboardingProvider } from "@/modules/onboarding/OnboardingContext";

export default function CompleteProfileLayout() {
  const { status } = useSession();

  if (status === "signedOut" || status === "unconfigured") {
    return <Redirect href="/auth" />;
  }

  return (
    <OnboardingProvider initialLocale={getLocale()}>
      <Stack screenOptions={{ headerShown: false }} />
    </OnboardingProvider>
  );
}
