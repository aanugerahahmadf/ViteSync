import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { AppBar, Screen, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card, Chip } from "@/components/ui";
import { setLocale, type AppLocale } from "@/lib/i18n";
import { useSession } from "@/lib/auth/SessionProvider";
import { useUpdateProfile } from "@/modules/profile/hooks/useProfile";
import type { UnitSystem } from "@/lib/format";

function SettingsLink({ label, onPress }: { label: string; onPress: () => void }) { return <Button label={label} variant="secondary" onPress={onPress} />; }
export function SettingsHomeScreen() {
  const { t } = useTranslation();
  const links = [
    ["language", t("settings:language")],
    ["units", t("settings:units")],
    ["account", t("settings:account")],
    ["about", t("settings:about")],
  ] as const;
  return <Screen edges={["top"]}><AppBar title={t("settings:title")} back /><ScrollScreen topInset={false}>{links.map(([path, label]) => <SettingsLink key={path} label={label} onPress={() => router.push(`/settings/${path}` as never)} />)}</ScrollScreen></Screen>;
}
export function LanguageSettingsScreen() {
  const { t } = useTranslation();
  return <PreferenceScreen title={t("settings:language")} options={[
    ["English", () => void setLocale("en" as AppLocale)],
    ["Bahasa Indonesia", () => void setLocale("id" as AppLocale)],
  ]} />;
}
export function UnitsSettingsScreen() {
  const { t } = useTranslation();
  const update = useUpdateProfile();
  return <PreferenceScreen title={t("settings:units")} options={[
    [t("settings:metric"), () => void update.mutate({ units: "metric" as UnitSystem })],
    [t("settings:imperial"), () => void update.mutate({ units: "imperial" as UnitSystem })],
  ]} />;
}
export function AccountSettingsScreen() {
  const { t } = useTranslation();
  const { signOut } = useSession();
  return <PreferenceScreen title={t("settings:account")} options={[
    [t("settings:privacy"), undefined],
    [t("settings:signOut"), () => void signOut()],
  ]} />;
}
export function AboutScreen() {
  const { t } = useTranslation();
  return <Screen edges={["top"]}><AppBar title={t("settings:about")} back /><ScrollScreen topInset={false}><Card><AppText variant="heading">ViteSync</AppText><AppText color="textMuted">{t("settings:disclaimerBody")}</AppText></Card></ScrollScreen></Screen>;
}
function PreferenceScreen({ title, options }: { title: string; options: [string, (() => void) | undefined][] }) {
  return <Screen edges={["top"]}><AppBar title={title} back /><ScrollScreen topInset={false}><Card>{options.map(([label, onPress]) => <Chip key={label} label={label} onPress={onPress ?? (() => undefined)} />)}</Card></ScrollScreen></Screen>;
}
