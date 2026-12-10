import { AppIcon } from "@/components/ui/AppIcon";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { OfflineBanner } from "@/components/feedback/States";
import { AppBar, Screen, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card, ListRow, SectionHeader } from "@/components/ui";
import { getLocale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";

import { useActivities } from "../hooks/useActivities";
import { ACTIVITY_TYPES, ACTIVITY_TYPE_LABELS, activityLabel } from "../types/activity.types";

const GYM_TYPES = new Set(["gym", "hiit", "yoga"]);

export function RecordHubScreen() {
  const { t } = useTranslation();
  const locale = getLocale();
  const { colors, radii, spacing } = useTheme();
  const activities = useActivities();
  const recent = (activities.data ?? []).slice(0, 3);

  return (
    <Screen edges={["top"]}>
      <AppBar title={t("activities:record")} subtitle={t("home:startRecord")} />
      <ScrollScreen withTabBarInset topInset={false}>
        <OfflineBanner />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {ACTIVITY_TYPES.map((type) => {
            const meta = activityLabel(type, locale);
            const typeMeta = ACTIVITY_TYPE_LABELS[type];
            const isGym = GYM_TYPES.has(type);
            return (
              <Pressable
                key={type}
                accessibilityRole="button"
                accessibilityLabel={meta}
                onPress={() =>
                  isGym
                    ? router.push({ pathname: "/activities/new", params: { type } })
                    : router.push({
                        pathname: "/activities/record/[type]",
                        params: { type },
                      })
                }
                style={({ pressed }) => ({
                  width: "47%",
                  flexGrow: 1,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <View
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderWidth: 1,
                    borderRadius: radii.lg,
                    padding: spacing.lg,
                    gap: spacing.sm,
                    minHeight: 108,
                  }}
                >
                  <AppIcon
                    name={(typeMeta?.icon ?? "fitness-outline") as string}
                    size={30}
                  />
                  <AppText variant="heading">{meta}</AppText>
                  <AppText variant="caption" color="textMuted">
                    {isGym ? t("activities:manual") : t("activities:record")}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>

        <Button
          label={t("activities:manual")}
          icon="create-outline"
          variant="secondary"
          onPress={() => router.push("/activities/new")}
        />
        <Button
          label="Start a home workout"
          icon="barbell-outline"
          variant="secondary"
          onPress={() => router.push("/workouts")}
        />
        <Button
          label="Open strength logger"
          icon="fitness-outline"
          variant="secondary"
          onPress={() => router.push("/gym")}
        />

        <SectionHeader title={t("activities:title")} actionLabel={t("common:all")} onAction={() => router.push("/activities")} />
        <Card style={{ paddingVertical: 0 }}>
          {recent.length === 0 ? (
            <AppText variant="caption" color="textMuted" style={{ padding: spacing.md }}>
              {t("activities:emptyHint")}
            </AppText>
          ) : (
            recent.map((activity) => (
              <ListRow
                key={activity.id}
                icon="fitness-outline"
                label={activity.title}
                value={activityLabel(activity.type, locale)}
                onPress={() =>
                  router.push({
                    pathname: "/activities/[activityId]",
                    params: { activityId: activity.id },
                  })
                }
              />
            ))
          )}
        </Card>
      </ScrollScreen>
    </Screen>
  );
}
