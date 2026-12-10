import { useState } from "react";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";
import { AppBar, Screen, ScrollScreen } from "@/components/layout/Screen";
import { LoadingState, ErrorState } from "@/components/feedback/States";
import { AppText, Button, Card, FormField } from "@/components/ui";
import { useProfile, useUpdateProfile } from "../hooks/useProfile";

export function ProfileScreen() {
  const { t } = useTranslation();
  const query = useProfile();
  if (query.isLoading) return <Screen edges={["top"]}><AppBar title={t("profile:title")} /><LoadingState /></Screen>;
  if (query.isError) return <Screen edges={["top"]}><AppBar title={t("profile:title")} /><ErrorState onRetry={() => void query.refetch()} /></Screen>;
  const profile = query.data;
  return (
    <Screen edges={["top"]}>
      <AppBar title={t("profile:title")} right={<Button label={t("profile:edit")} onPress={() => router.push("/profile/edit")} fullWidth={false} />} />
      <ScrollScreen withTabBarInset topInset={false}>
        <Card><AppText variant="display">{profile?.full_name ?? t("profile:guest")}</AppText><AppText color="textMuted">@{profile?.username ?? t("profile:guest")}</AppText></Card>
        <Card>
          <AppText variant="heading">{t("onboarding:profileTitle")}</AppText>
          <AppText>{t("onboarding:height", { unit: t("common:cm") })}: {profile?.height_cm ?? "—"}</AppText>
          <AppText>{t("onboarding:weight", { unit: t("common:kg") })}: {profile?.weight_kg ?? "—"}</AppText>
          <AppText>{t("onboarding:goal")}: {profile?.goal ?? "—"}</AppText>
        </Card>
        <Button label={t("profile:settings")} variant="secondary" onPress={() => router.push("/settings")} />
      </ScrollScreen>
    </Screen>
  );
}

export function ProfileEditScreen() {
  const { t } = useTranslation();
  const profile = useProfile();
  const update = useUpdateProfile();
  // null = untouched, fall back to the loaded profile value.
  const [name, setName] = useState<string | null>(null);
  const [bio, setBio] = useState<string | null>(null);
  const nameValue = name ?? profile.data?.full_name ?? "";
  const bioValue = bio ?? profile.data?.bio ?? "";
  async function save() {
    try {
      await update.mutateAsync({ full_name: nameValue, bio: bioValue });
      router.back();
    } catch {
      Alert.alert(t("common:errorTitle"), t("profile:saveFailed"));
    }
  }
  return <Screen edges={["top"]}><AppBar title={t("profile:edit")} back /><ScrollScreen topInset={false}><Card><FormField label={t("profile:fullName")} value={nameValue} onChangeText={setName} /><FormField label={t("profile:bio")} value={bioValue} onChangeText={setBio} multiline /><Button label={t("profile:save")} loading={update.isPending} onPress={() => void save()} /></Card></ScrollScreen></Screen>;
}
