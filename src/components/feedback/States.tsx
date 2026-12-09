import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";

import { AppText, Button } from "@/components/ui";
import { useOnlineStatus } from "@/lib/network/useOnlineStatus";
import { useTheme } from "@/lib/theme/ThemeProvider";

export function LoadingState({ label }: { label?: string }) {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  return (
    <View style={{ paddingVertical: spacing.xxl, alignItems: "center", gap: spacing.md }}>
      <ActivityIndicator color={colors.accent} />
      <AppText variant="caption" color="textMuted">
        {label ?? t("common:loading")}
      </AppText>
    </View>
  );
}

export function ErrorState({
  title,
  message,
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  const { t } = useTranslation();
  const { colors, spacing } = useTheme();
  return (
    <View
      style={{
        padding: spacing.xl,
        alignItems: "center",
        gap: spacing.md,
        backgroundColor: colors.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Ionicons name="alert-circle-outline" size={36} color={colors.danger} />
      <AppText variant="heading" align="center">
        {title ?? t("common:errorTitle")}
      </AppText>
      <AppText variant="body" color="textMuted" align="center">
        {message ?? t("common:errorBody")}
      </AppText>
      {onRetry ? (
        <Button
          label={t("common:retry")}
          variant="secondary"
          onPress={onRetry}
          icon="refresh"
          fullWidth={false}
        />
      ) : null}
    </View>
  );
}

export function EmptyState({
  title,
  message,
  ctaLabel,
  onCta,
  icon = "sparkles-outline",
}: {
  title: string;
  message?: string;
  ctaLabel?: string;
  onCta?: () => void;
  icon?: React.ComponentProps<typeof Ionicons>["name"];
}) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ padding: spacing.xl, alignItems: "center", gap: spacing.md }}>
      <Ionicons name={icon} size={40} color={colors.textMuted} />
      <AppText variant="heading" align="center">
        {title}
      </AppText>
      {message ? (
        <AppText variant="body" color="textMuted" align="center">
          {message}
        </AppText>
      ) : null}
      {ctaLabel && onCta ? (
        <Button label={ctaLabel} onPress={onCta} fullWidth={false} />
      ) : null}
    </View>
  );
}

export function OfflineBanner() {
  const { t } = useTranslation();
  const online = useOnlineStatus();
  const { colors, spacing, radii } = useTheme();
  if (online) return null;
  return (
    <View
      accessibilityRole="alert"
      style={{
        flexDirection: "row",
        gap: spacing.sm,
        alignItems: "center",
        backgroundColor: colors.surfaceMuted,
        borderRadius: radii.md,
        padding: spacing.md,
      }}
    >
      <Ionicons name="cloud-offline-outline" size={18} color={colors.warning} />
      <AppText variant="caption" color="textMuted" style={{ flex: 1 }}>
        {t("common:offline")}
      </AppText>
    </View>
  );
}

export function DisclaimerBanner({ text }: { text?: string }) {
  const { t } = useTranslation();
  const { colors, spacing, radii } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        gap: spacing.sm,
        backgroundColor: colors.accentSoft,
        borderRadius: radii.md,
        padding: spacing.md,
      }}
    >
      <Ionicons name="information-circle-outline" size={18} color={colors.accent} />
      <AppText variant="caption" color="textMuted" style={{ flex: 1 }}>
        {text ?? t("insights:disclaimer")}
      </AppText>
    </View>
  );
}

/**
 * Handles the standard screen states in one place:
 * offline banner, loading, error and empty.
 */
export function QueryBoundary({
  isLoading,
  isError,
  error,
  onRetry,
  isEmpty,
  emptyTitle,
  emptyMessage,
  emptyCtaLabel,
  onEmptyCta,
  emptyIcon,
  children,
}: {
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  onRetry?: () => void;
  isEmpty?: boolean;
  emptyTitle: string;
  emptyMessage?: string;
  emptyCtaLabel?: string;
  onEmptyCta?: () => void;
  emptyIcon?: React.ComponentProps<typeof Ionicons>["name"];
  children: ReactNode;
}) {
  return (
    <View style={{ gap: 12 }}>
      <OfflineBanner />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState message={error instanceof Error ? error.message : undefined} onRetry={onRetry} />
      ) : isEmpty ? (
        <EmptyState
          title={emptyTitle}
          message={emptyMessage}
          ctaLabel={emptyCtaLabel}
          onCta={onEmptyCta}
          icon={emptyIcon}
        />
      ) : (
        children
      )}
    </View>
  );
}
