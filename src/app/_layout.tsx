import { Stack, type ErrorBoundaryProps } from "expo-router";
import * as Sentry from "@sentry/react-native";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";

import { AppProviders } from "@/app-providers/AppProviders";
import { i18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

Sentry.init({
  dsn: "https://50ce72391fb2130ed2c176bd63f48a69@o4509859268853760.ingest.de.sentry.io/4512571600142416",
  sendDefaultPii: false,
  tracesSampleRate: 0.2,
  enableAutoSessionTracking: true,
  enabled: !__DEV__,
});

function RootNavigator() {
  const { colors, mode } = useTheme();
  return (
    <>
      <StatusBar style={mode === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)/auth" />
        <Stack.Screen name="complete-profile" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="activities/new" options={{ presentation: "modal" }} />
        <Stack.Screen name="activities/record/[type]" options={{ gestureEnabled: false }} />
        <Stack.Screen name="health/log" options={{ presentation: "modal" }} />
        <Stack.Screen name="health" />
        <Stack.Screen name="health/metric/[metric]" />
        <Stack.Screen name="insights/readiness" />
        <Stack.Screen name="gym" />
        <Stack.Screen name="gym/sessions/[sessionId]" />
        <Stack.Screen name="workouts" />
        <Stack.Screen name="community/compose" options={{ presentation: "modal" }} />
        <Stack.Screen name="community/[postId]" />
        <Stack.Screen name="goals/new" options={{ presentation: "modal" }} />
        <Stack.Screen name="profile/edit" options={{ presentation: "modal" }} />
        <Stack.Screen name="settings" />
        <Stack.Screen name="settings/language" />
        <Stack.Screen name="settings/units" />
        <Stack.Screen name="settings/account" />
        <Stack.Screen name="settings/about" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "InstrumentSans-Regular": require("../../assets/fonts/Instrument_Sans/static/InstrumentSans-Regular.ttf"),
    "InstrumentSans-SemiBold": require("../../assets/fonts/Instrument_Sans/static/InstrumentSans-SemiBold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    if (!__DEV__) {
      Sentry.captureException(error);
    }
  }, [error]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{i18n.t("shell:errorTitle")}</Text>
      <Text style={styles.message}>{error.message}</Text>
      <Pressable accessibilityRole="button" style={styles.button} onPress={() => void retry()}>
        <Text style={styles.buttonText}>{i18n.t("common:retry")}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    gap: 12,
    padding: 24,
    backgroundColor: "#0B0D12",
  },
  title: { fontSize: 20, fontWeight: "600", fontFamily: "InstrumentSans-SemiBold", textAlign: "center", color: "#F3F4F6" },
  message: { fontSize: 14, fontFamily: "InstrumentSans-Regular", textAlign: "center", color: "#9BA1AE" },
  button: {
    alignSelf: "center",
    borderRadius: 999,
    backgroundColor: "#FC4C02",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  buttonText: { color: "#fff", fontWeight: "600", fontFamily: "InstrumentSans-SemiBold" },
});
