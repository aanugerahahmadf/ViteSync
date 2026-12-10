/**
 * Design tokens for Sehatku (ViteSync).
 * One accent color, semantic colors, spacing, radii and type scale.
 * Screens must read colors from the theme, never hardcode hex values.
 */

export const palette = {
  accent: "#FC4C02",
  accentSoft: "#FFF0E9",
  ink: "#111318",
  inkMuted: "#646B78",
  line: "#E5E7EB",
  surface: "#FFFFFF",
  canvas: "#F5F6F8",
  danger: "#D92D20",
  warning: "#B54708",
  success: "#067647",
  info: "#175CD3",
} as const;

export type ThemeColors = {
  accent: string;
  accentSoft: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  border: string;
  danger: string;
  warning: string;
  success: string;
  info: string;
  onAccent: string;
};

export const lightColors: ThemeColors = {
  accent: palette.accent,
  accentSoft: palette.accentSoft,
  background: palette.canvas,
  surface: palette.surface,
  surfaceMuted: "#EEF0F4",
  text: palette.ink,
  textMuted: palette.inkMuted,
  border: palette.line,
  danger: palette.danger,
  warning: palette.warning,
  success: palette.success,
  info: palette.info,
  onAccent: "#FFFFFF",
};

export const darkColors: ThemeColors = {
  accent: "#FF6B2C",
  accentSoft: "#3A1B0D",
  background: "#0B0D12",
  surface: "#15181F",
  surfaceMuted: "#1E222B",
  text: "#F3F4F6",
  textMuted: "#9BA1AE",
  border: "#2A2F3A",
  danger: "#F97066",
  warning: "#FDB022",
  success: "#47CD89",
  info: "#84ADFF",
  onAccent: "#FFFFFF",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

export const fontFamilies = {
  regular: "InstrumentSans-Regular",
  semiBold: "InstrumentSans-SemiBold",
} as const;

export const typography = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: "600", fontFamily: fontFamilies.semiBold },
  title: { fontSize: 24, lineHeight: 30, fontWeight: "600", fontFamily: fontFamilies.semiBold },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: "600", fontFamily: fontFamilies.semiBold },
  body: { fontSize: 15, lineHeight: 22, fontWeight: "400", fontFamily: fontFamilies.regular },
  label: { fontSize: 13, lineHeight: 18, fontWeight: "600", fontFamily: fontFamilies.semiBold },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: "400", fontFamily: fontFamilies.regular },
} as const;

export type ThemeMode = "light" | "dark";
