import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui";
import { useTheme } from "@/lib/theme/ThemeProvider";

const ICONS: Record<string, React.ComponentProps<typeof Ionicons>["name"]> = {
  index: "home-outline",
  activities: "list-outline",
  record: "add",
  community: "people-outline",
  profile: "person-outline",
};

const ACTIVE_ICONS: Record<string, React.ComponentProps<typeof Ionicons>["name"]> = {
  index: "home",
  activities: "list",
  record: "add",
  community: "people",
  profile: "person",
};

function withAlpha(color: string, alpha: number): string {
  if (!color.startsWith("#") || (color.length !== 7 && color.length !== 4)) return color;
  const hex = color.length === 4
    ? color.slice(1).split("").map((value) => value + value).join("")
    : color.slice(1);
  const red = Number.parseInt(hex.slice(0, 2), 16);
  const green = Number.parseInt(hex.slice(2, 4), 16);
  const blue = Number.parseInt(hex.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function CapsuleNavBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { colors, radii, spacing } = useTheme();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { bottom: Math.max(insets.bottom, spacing.md) }]}
    >
      <View
        style={[
           styles.bar,
           {
             backgroundColor: "transparent",
             borderColor: colors.border,
            borderRadius: radii.pill,
            paddingHorizontal: spacing.sm,
             shadowColor: "#000",
           },
         ]}
       >
         <BlurView
           intensity={50}
           tint="default"
           blurMethod="dimezisBlurViewSdk31Plus"
           style={[StyleSheet.absoluteFill, { backgroundColor: withAlpha(colors.surface, 0.5) }]}
         />
         {state.routes.map((route, index) => {
          const focused = state.index === index;
          const isRecord = route.name === "record";
          const label =
            descriptors[route.key]?.options.tabBarLabel ??
            descriptors[route.key]?.options.title ??
            route.name;

          const onPress = () => {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          if (isRecord) {
            return (
              <Pressable
                key={route.key}
                accessibilityRole="button"
                accessibilityLabel={String(label)}
                onPress={onPress}
                style={({ pressed }) => [
                  styles.recordButton,
                  {
                    backgroundColor: colors.accent,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Ionicons name="add" size={30} color={colors.onAccent} />
              </Pressable>
            );
          }

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={String(label)}
              onPress={onPress}
              style={styles.item}
            >
              <Ionicons
                name={focused ? ACTIVE_ICONS[route.name] ?? "ellipse" : ICONS[route.name] ?? "ellipse"}
                size={22}
                color={focused ? colors.accent : colors.textMuted}
              />
              {focused ? (
                <AppText variant="caption" color="accent" numberOfLines={1}>
                  {String(label)}
                </AppText>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "center",
  },
  bar: {
    position: "relative",
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 520,
    minHeight: 64,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 6,
    ...Platform.select({
      ios: {
        shadowOpacity: 0.12,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 6 },
      },
      android: { elevation: 12 },
      default: {},
    }),
  },
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    gap: 2,
  },
  recordButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -18,
    marginHorizontal: 4,
  },
});
