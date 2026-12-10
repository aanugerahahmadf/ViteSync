import { AppIcon } from "@/components/ui/AppIcon";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/lib/theme/ThemeProvider";

const ICONS: Record<string, string> = {
  index: "home-outline",
  activities: "search",
  record: "add",
  community: "heart-outline",
  profile: "person-outline",
};

const NAV_BLUE = "#2F70D9";

export function CapsuleNavBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { colors } = useTheme();
  const [centerScale] = useState(() => new Animated.Value(1));
  const routes = Array.from(state.routes);

  useEffect(() => {
    centerScale.setValue(0.88);
    Animated.spring(centerScale, {
      toValue: 1,
      useNativeDriver: true,
      damping: 12,
      stiffness: 180,
      mass: 0.7,
    }).start();
  }, [centerScale, state.index]);

  return (
    <View pointerEvents="box-none" style={styles.wrapper}>
      <View
        style={[
          styles.bar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 10),
          },
        ]}
      >
        {routes.map((route, index) => {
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
              <Animated.View key={route.key} style={[styles.recordSlot, { transform: [{ scale: centerScale }] }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={String(label)}
                  onPress={onPress}
                  style={({ pressed }) => [
                    styles.recordButton,
                    {
                      backgroundColor: NAV_BLUE,
                      opacity: pressed ? 0.82 : 1,
                    },
                  ]}
                >
                  <AppIcon name="add" size={32} tintColor="#FFFFFF" />
                </Pressable>
              </Animated.View>
            );
          }

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={String(label)}
              onPress={onPress}
              style={({ pressed }) => [styles.item, { opacity: pressed ? 0.65 : 1 }]}
            >
              <AppIcon
                name={ICONS[route.name] ?? "sparkles-outline"}
                size={focused ? 30 : 28}
                tintColor={NAV_BLUE}
                style={{ opacity: focused ? 1 : 0.82 }}
              />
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
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "stretch",
  },
  bar: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    minHeight: 82,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  recordSlot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    minHeight: 72,
    marginTop: -38,
  },
  recordButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 8,
    borderColor: "#EAF1FC",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: NAV_BLUE,
    shadowOpacity: 0.24,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
});
