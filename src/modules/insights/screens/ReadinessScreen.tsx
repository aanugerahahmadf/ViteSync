import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { QueryBoundary } from "@/components/feedback/States";
import { Screen, AppBar, ScrollScreen } from "@/components/layout/Screen";
import { AppText, Button, Card, ProgressBar, SectionHeader, StatTile } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { getLocale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme/ThemeProvider";

import { DisclaimerBanner } from "@/components/feedback/States";

import { useReadiness } from "../hooks/useReadiness";

function scoreColor(score: number): "success" | "warning" | "danger" {
  if (score >= 70) return "success";
  if (score >= 45) return "warning";
  return "danger";
}

export function ReadinessScreen() {
  const { t } = useTranslation();
  const { spacing } = useTheme();
  const locale = getLocale();
  const { readiness, smartReport, isLoading, isError, refetch } = useReadiness();

  return (
    <Screen edges={["top"]}>
      <AppBar title={t("insights:readiness")} subtitle={t("insights:subtitle")} back />
      <ScrollScreen topInset={false}>
        <QueryBoundary
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
          emptyTitle={t("insights:insufficient")}
          >
          {smartReport.safetySignals.length > 0 ? (
            <>
              <SectionHeader title={t("insights:safetySignals")} />
              {smartReport.safetySignals.slice(0, 5).map((signal: (typeof smartReport.safetySignals)[number]) => (
                <Card key={`${signal.metric}-${signal.date}-${signal.value}`} style={{ gap: spacing.xs }}>
                  <AppText variant="heading" color={signal.level === "urgent" ? "danger" : "warning"}>
                    {t(`health:${signal.metric}`)}
                  </AppText>
                  <AppText color="textMuted">{signal.message}</AppText>
                  <AppText>{signal.action}</AppText>
                </Card>
              ))}
            </>
          ) : null}
          {!readiness.ready ? (
            <Card style={{ gap: spacing.sm }}>
              <AppText variant="heading">{t("insights:insufficient")}</AppText>
              <AppText variant="body" color="textMuted">
                {t("insights:insufficientBody")}
              </AppText>
              <Button
                label={t("health:add")}
                variant="secondary"
                onPress={() => router.push("/health/log")}
              />
            </Card>
          ) : (
            <>
              <Card style={{ alignItems: "center", gap: spacing.sm }}>
                <AppText variant="caption" color="textMuted">
                  {t("insights:readiness")}
                </AppText>
                <AppText variant="display" color={scoreColor(readiness.score)}>
                  {readiness.score}
                </AppText>
                <AppText variant="caption" color="textMuted">
                  {t("insights:scoreLabel")}
                </AppText>
                <View style={{ alignSelf: "stretch", marginTop: spacing.sm }}>
                  <ProgressBar value={readiness.score / 100} height={10} />
                </View>
                <AppText variant="body" align="center" style={{ marginTop: spacing.sm }}>
                  {t(readiness.recommendationKey)}
                </AppText>
              </Card>

              <SectionHeader title={t("insights:factors")} />
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
                {readiness.components.map((component) => (
                  <StatTile
                    key={component.key}
                    label={t(component.labelKey)}
                    value={component.display}
                    unit={component.score != null ? `${Math.round(component.score)}/100` : undefined}
                  />
                ))}
              </View>

              <SectionHeader title={t("insights:trainingLoad")} />
              <Card style={{ gap: spacing.sm }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <AppText variant="body" color="textMuted">
                    {t("insights:loadRatio")}
                  </AppText>
                  <AppText variant="heading">
                    {readiness.loadRatio != null ? `${readiness.loadRatio.toFixed(2)}×` : "—"}
                  </AppText>
                </View>
                <AppText variant="caption" color="textMuted">
                  {readiness.loadRatio == null
                    ? t("insights:loadLow")
                    : readiness.loadRatio > 1.3
                      ? t("insights:loadHigh")
                      : readiness.loadRatio < 0.8
                        ? t("insights:loadLow")
                        : t("insights:loadOptimal")}
                </AppText>
              </Card>

              <AppText variant="caption" color="textMuted">
                {t("insights:updated", { date: formatDate(readiness.updatedAt, locale, true) })}
              </AppText>
            </>
          )}
          <DisclaimerBanner />
        </QueryBoundary>
      </ScrollScreen>
    </Screen>
  );
}
