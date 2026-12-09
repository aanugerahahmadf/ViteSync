import { Tabs, Redirect } from "expo-router";
import { useTranslation } from "react-i18next";

import { CapsuleNavBar } from "@/components/layout/CapsuleNavBar";
import { LoadingState } from "@/components/feedback/States";
import { Screen } from "@/components/layout/Screen";
import { useSession } from "@/lib/auth/SessionProvider";

export default function TabsLayout() {
  const { t } = useTranslation();
  const { status } = useSession();

  if (status === "signedOut") {
    return <Redirect href="/auth" />;
  }

  if (status === "loading") {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }

  return (
    <Tabs
      tabBar={(props) => <CapsuleNavBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: "transparent" } }}
    >
      <Tabs.Screen name="home" options={{ title: t("nav:home") }} />
      <Tabs.Screen name="activities" options={{ title: t("nav:activities") }} />
      <Tabs.Screen name="record" options={{ title: t("nav:record") }} />
      <Tabs.Screen name="community" options={{ title: t("nav:community") }} />
      <Tabs.Screen name="profile" options={{ title: t("nav:profile") }} />
    </Tabs>
  );
}
