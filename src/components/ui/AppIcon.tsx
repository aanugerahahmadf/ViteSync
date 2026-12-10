import { Image } from "expo-image";
import { memo } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

/**
 * Local animated GIF icon assets (Flaticon).
 * All icons use GIFs from the same Flaticon pack for consistent color/style.
 * Static requires are required by Metro bundler.
 *
 * Source: https://www.flaticon.com/free-animated-icons
 * Note: Flaticon free assets may require attribution per Flaticon license.
 */
export const ICON_SOURCES = {
  // navigation / common
  "home-outline": require("../../../assets/icons/flaticon/gif_home.gif"),
  home: require("../../../assets/icons/flaticon/gif_home.gif"),
  "person-outline": require("../../../assets/icons/flaticon/gif_02.gif"),
  person: require("../../../assets/icons/flaticon/gif_02.gif"),
  "people-outline": require("../../../assets/icons/flaticon/gif_03.gif"),
  people: require("../../../assets/icons/flaticon/gif_03.gif"),
  "list-outline": require("../../../assets/icons/flaticon/gif_04.gif"),
  list: require("../../../assets/icons/flaticon/gif_04.gif"),
  add: require("../../../assets/icons/flaticon/gif_05.gif"),
  "add-circle-outline": require("../../../assets/icons/flaticon/gif_05.gif"),

  // actions / ui
  "chevron-forward": require("../../../assets/icons/flaticon/gif_06.gif"),
  "chevron-back": require("../../../assets/icons/flaticon/gif_06.gif"),
  "arrow-forward": require("../../../assets/icons/flaticon/gif_06.gif"),
  checkmark: require("../../../assets/icons/flaticon/gif_07.gif"),
  checkbox: require("../../../assets/icons/flaticon/gif_07.gif"),
  "square-outline": require("../../../assets/icons/flaticon/gif_04.gif"),
  "create-outline": require("../../../assets/icons/flaticon/gif_08.gif"),
  "trash-outline": require("../../../assets/icons/flaticon/gif_09.gif"),
  refresh: require("../../../assets/icons/flaticon/gif_10.gif"),
  search: require("../../../assets/icons/flaticon/gif_11.gif"),
  settings: require("../../../assets/icons/flaticon/gif_01.gif"),
  "ellipsis-horizontal": require("../../../assets/icons/flaticon/gif_04.gif"),

  // health / activity
  "fitness-outline": require("../../../assets/icons/flaticon/gif_03.gif"),
  "barbell-outline": require("../../../assets/icons/flaticon/gif_03.gif"),
  barbell: require("../../../assets/icons/flaticon/gif_03.gif"),
  "play-circle-outline": require("../../../assets/icons/flaticon/gif_05.gif"),
  play: require("../../../assets/icons/flaticon/gif_05.gif"),
  pause: require("../../../assets/icons/flaticon/gif_05.gif"),
  "footsteps-outline": require("../../../assets/icons/flaticon/gif_06.gif"),
  footsteps: require("../../../assets/icons/flaticon/gif_06.gif"),
  walk: require("../../../assets/icons/flaticon/gif_06.gif"),
  "walk-outline": require("../../../assets/icons/flaticon/gif_06.gif"),
  "moon-outline": require("../../../assets/icons/flaticon/gif_10.gif"),
  "water-outline": require("../../../assets/icons/flaticon/gif_11.gif"),
  water: require("../../../assets/icons/flaticon/gif_11.gif"),
  "scale-outline": require("../../../assets/icons/flaticon/gif_08.gif"),
  "heart-outline": require("../../../assets/icons/flaticon/gif_07.gif"),
  "flame-outline": require("../../../assets/icons/flaticon/gif_09.gif"),
  flash: require("../../../assets/icons/flaticon/gif_09.gif"),
  "sparkles-outline": require("../../../assets/icons/flaticon/gif_01.gif"),
  "alert-circle-outline": require("../../../assets/icons/flaticon/gif_09.gif"),
  "information-circle-outline": require("../../../assets/icons/flaticon/gif_01.gif"),
  "cloud-offline-outline": require("../../../assets/icons/flaticon/gif_10.gif"),
  "location-outline": require("../../../assets/icons/flaticon/gif_08.gif"),
  map: require("../../../assets/icons/flaticon/gif_08.gif"),
  "trail-sign": require("../../../assets/icons/flaticon/gif_08.gif"),
  bicycle: require("../../../assets/icons/flaticon/gif_03.gif"),
  body: require("../../../assets/icons/flaticon/gif_02.gif"),
  boat: require("../../../assets/icons/flaticon/gif_11.gif"),
  "pulse-outline": require("../../../assets/icons/flaticon/gif_07.gif"),
  pulse: require("../../../assets/icons/flaticon/gif_07.gif"),
} as const;

export type IconName = keyof typeof ICON_SOURCES;

const FALLBACK = ICON_SOURCES["sparkles-outline"];

export function resolveIconSource(name: string) {
  return (ICON_SOURCES as Record<string, number>)[name] ?? FALLBACK;
}

export const AppIcon = memo(function AppIcon({
  name,
  size = 20,
  style,
  tintColor,
  accessibilityLabel,
}: {
  name: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
  tintColor?: string;
  accessibilityLabel?: string;
}) {
  const source = resolveIconSource(name);
  return (
    <View style={[{ width: size, height: size }, style]} accessibilityLabel={accessibilityLabel}>
      <Image
        source={source}
        style={{ width: size, height: size }}
        contentFit="contain"
        tintColor={tintColor}
        transition={100}
        autoplay
      />
    </View>
  );
});
