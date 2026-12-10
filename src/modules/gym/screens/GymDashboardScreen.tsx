import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card, ListRow } from "@/components/ui";
import { useWorkoutTemplates } from "../hooks/useGym";

export function GymDashboardScreen() {
  const { t } = useTranslation();
  const templates = useWorkoutTemplates();
  return <Screen edges={["top"]}><AppBar title={t("gym:title")} /><ScrollScreen topInset={false}><Card><AppText variant="heading">{t("gym:introTitle")}</AppText><AppText color="textMuted">{t("gym:introBody")}</AppText><Button label={t("gym:browseExercises")} onPress={() => router.push("/gym/exercises")} /><Button label={t("gym:startSession")} variant="secondary" onPress={() => router.push("/gym/sessions/start")} /></Card><AppText variant="heading">{t("gym:programs")}</AppText>{templates.data?.map((item) => <Card key={item.id}><ListRow icon="barbell-outline" label={item.name} value={`${item.duration_minutes} min · ${item.level}`} onPress={() => router.push({ pathname: "/gym/programs/[programId]", params: { programId: item.id } })} /></Card>)}</ScrollScreen></Screen>;
}
