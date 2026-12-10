import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card } from "@/components/ui";
export function HomeWorkoutDashboardScreen() { const { t } = useTranslation(); return <Screen edges={["top"]}><AppBar title={t("workouts:homeTitle")} /><ScrollScreen topInset={false}><Card><AppText variant="display">{t("workouts:trainAnywhere")}</AppText><AppText color="textMuted">{t("workouts:homeBody")}</AppText><Button label={t("workouts:generateWorkout")} onPress={() => router.push("/workouts/create")} /><Button label={t("workouts:explore")} variant="secondary" onPress={() => router.push("/workouts/discover")} /></Card><Card><AppText variant="heading">{t("workouts:safety")}</AppText><AppText color="textMuted">{t("workouts:safetyBody")}</AppText></Card></ScrollScreen></Screen>; }
