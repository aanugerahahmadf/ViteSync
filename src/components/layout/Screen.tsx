import { router } from "expo-router";
import type { ReactNode } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/ui";
import { AppIcon } from "@/components/ui/AppIcon";
import { useTheme } from "@/lib/theme/ThemeProvider";

// Floating capsule tab bar clearance (bar height + record button overhang + margin).
export const TAB_BAR_CLEARANCE = 132;

export function Screen({
  children,
  style,
  edges = ["top", "bottom"],
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  edges?: ("top" | "bottom" | "left" | "right")[];
}) {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: colors.background }, style]}>
      {children}
    </SafeAreaView>
  );
}

export function ScrollScreen({
  children,
  refreshing,
  onRefresh,
  bottomInset = 0,
  withTabBarInset = false,
  topInset = true,
  style,
}: {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  bottomInset?: number;
  /** Adds clearance for the floating capsule tab bar. Enable on tab screens. */
  withTabBarInset?: boolean;
  /** Applies safe-area top padding. Enable when this scroll view is the top-level screen container. */
  topInset?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const tabClearance = withTabBarInset ? TAB_BAR_CLEARANCE + Math.max(insets.bottom, spacing.md) : 0;
  const paddingBottom = Math.max(bottomInset, tabClearance, spacing.lg);
  const paddingTop = topInset ? Math.max(insets.top, spacing.sm) : 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        { gap: spacing.md, padding: spacing.lg, paddingTop, paddingBottom },
        style,
      ]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={Boolean(refreshing)}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
            progressViewOffset={paddingTop}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

export function AppBar({
  title,
  subtitle,
  back = false,
  right,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  right?: ReactNode;
}) {
  const { spacing } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
      }}
    >
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
          hitSlop={8}
          style={{ padding: 4 }}
        >
          <AppIcon name="chevron-back" size={22} />
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
        <AppText variant="title" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textMuted" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function Section({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { spacing } = useTheme();
  return <View style={[{ gap: spacing.sm }, style]}>{children}</View>;
}

export const layoutStyles = StyleSheet.create({
  grow: { flex: 1 },
});
