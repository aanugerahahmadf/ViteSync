import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { forwardRef, type ComponentRef, type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import { useTheme } from "@/lib/theme/ThemeProvider";
import type { ThemeColors } from "@/lib/theme/tokens";

type Variant =
  | "display"
  | "title"
  | "heading"
  | "body"
  | "label"
  | "caption";

export function AppText({
  children,
  variant = "body",
  color,
  align,
  numberOfLines,
  style,
}: {
  children: ReactNode;
  variant?: Variant;
  color?: keyof ThemeColors | string;
  align?: TextStyle["textAlign"];
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
}) {
  const { typography, colors } = useTheme();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        typography[variant],
        { color: color ? (colors[color as keyof ThemeColors] ?? color) : colors.text },
        align ? { textAlign: align } : null,
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  loading,
  icon,
  fullWidth = true,
  testID,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ComponentProps<typeof Ionicons>["name"];
  fullWidth?: boolean;
  testID?: string;
}) {
  const { colors, radii, spacing } = useTheme();
  const isDisabled = disabled || loading;

  const background =
    variant === "primary"
      ? colors.accent
      : variant === "danger"
        ? colors.danger
        : variant === "secondary"
          ? colors.surfaceMuted
          : "transparent";

  const foreground =
    variant === "primary" || variant === "danger"
      ? colors.onAccent
      : variant === "secondary"
        ? colors.text
        : colors.accent;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: background,
          borderRadius: radii.pill,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.xl,
          alignSelf: fullWidth ? "stretch" : "flex-start",
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={foreground} /> : null}
          <AppText variant="label" color={foreground} style={styles.buttonLabel}>
            {label}
          </AppText>
        </>
      )}
    </Pressable>
  );
}

export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const { colors, radii, spacing } = useTheme();
  const content = (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radii.lg,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          padding: spacing.lg,
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
    >
      {content}
    </Pressable>
  );
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
  children,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children?: ReactNode;
}) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xs, marginTop: spacing.lg, marginBottom: spacing.sm }}>
      <View style={styles.rowBetween}>
        <AppText variant="heading">{title}</AppText>
        {actionLabel && onAction ? (
          <Pressable accessibilityRole="button" onPress={onAction}>
            <AppText variant="label" color="accent">
              {actionLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export const FormField = forwardRef<ComponentRef<typeof TextInput>, {
  label: string;
  error?: string | null;
  hint?: string;
  required?: boolean;
} & TextInputProps>(function FormField(
  { label, error, hint, required, style, ...rest },
  ref,
) {
  const { colors, radii, spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="label" color="textMuted">
        {label}
        {required ? " *" : ""}
      </AppText>
      <TextInput
        ref={ref}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={label}
        style={[
          {
            backgroundColor: colors.surface,
            color: colors.text,
            borderColor: error ? colors.danger : colors.border,
            borderWidth: 1,
            borderRadius: radii.md,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.md,
            fontSize: 16,
            minHeight: 48,
          },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <AppText variant="caption" color="danger">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" color="textMuted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
});

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  const { colors, radii, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        borderRadius: radii.pill,
        backgroundColor: selected ? colors.accent : colors.surfaceMuted,
        borderWidth: 1,
        borderColor: selected ? colors.accent : colors.border,
      }}
    >
      <AppText variant="label" color={selected ? colors.onAccent : colors.text}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function StatTile({
  label,
  value,
  unit,
  icon,
}: {
  label: string;
  value: string;
  unit?: string;
  icon?: React.ComponentProps<typeof Ionicons>["name"];
}) {
  const { colors, radii, spacing } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        minWidth: 100,
        backgroundColor: colors.surface,
        borderRadius: radii.md,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.border,
        padding: spacing.md,
        gap: 2,
      }}
    >
      {icon ? <Ionicons name={icon} size={18} color={colors.accent} /> : null}
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 4 }}>
        <AppText variant="heading">{value}</AppText>
        {unit ? (
          <AppText variant="caption" color="textMuted">
            {unit}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

export function ProgressBar({
  value,
  height = 8,
  color,
}: {
  value: number;
  height?: number;
  color?: string;
}) {
  const { colors, radii } = useTheme();
  const clamped = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={{
        height,
        backgroundColor: colors.surfaceMuted,
        borderRadius: radii.pill,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          width: `${clamped * 100}%`,
          height,
          borderRadius: radii.pill,
          backgroundColor: color ?? colors.accent,
        }}
      />
    </View>
  );
}

export function Avatar({
  name,
  size = 40,
  uri,
}: {
  name?: string | null;
  size?: number;
  uri?: string | null;
}) {
  const { colors } = useTheme();
  const initials = (name ?? "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.accentSoft,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} contentFit="cover" />
      ) : (
        <AppText variant="label" color="accent">
          {initials || "?"}
        </AppText>
      )}
    </View>
  );
}

export function ListRow({
  label,
  value,
  onPress,
  icon,
  destructive,
  right,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  icon?: React.ComponentProps<typeof Ionicons>["name"];
  destructive?: boolean;
  right?: ReactNode;
}) {
  const { colors, spacing } = useTheme();
  const content = (
    <View style={[styles.rowBetween, { paddingVertical: spacing.md, gap: spacing.md }]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, flex: 1 }}>
        {icon ? (
          <Ionicons name={icon} size={20} color={destructive ? colors.danger : colors.textMuted} />
        ) : null}
        <AppText variant="body" color={destructive ? "danger" : "text"} style={{ flex: 1 }}>
          {label}
        </AppText>
      </View>
      {right ?? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          {value ? (
            <AppText variant="caption" color="textMuted">
              {value}
            </AppText>
          ) : null}
          {onPress ? (
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          ) : null}
        </View>
      )}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      {content}
    </Pressable>
  );
}

export function ToggleRow({
  label,
  value,
  onValueChange,
  hint,
}: {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  hint?: string;
}) {
  const { spacing, colors } = useTheme();
  return (
    <View style={[styles.rowBetween, { paddingVertical: spacing.sm, gap: spacing.md }]}>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="body">{label}</AppText>
        {hint ? (
          <AppText variant="caption" color="textMuted">
            {hint}
          </AppText>
        ) : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: colors.accent, false: colors.surfaceMuted }}
      />
    </View>
  );
}

export function Badge({ label, tone = "accent" }: { label: string; tone?: "accent" | "success" | "muted" }) {
  const { colors, radii, spacing } = useTheme();
  const background =
    tone === "accent" ? colors.accentSoft : tone === "success" ? colors.success : colors.surfaceMuted;
  const foreground = tone === "accent" ? colors.accent : tone === "success" ? "#FFFFFF" : colors.textMuted;
  return (
    <View
      style={{
        backgroundColor: background,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: radii.pill,
        alignSelf: "flex-start",
      }}
    >
      <AppText variant="caption" color={foreground}>
        {label}
      </AppText>
    </View>
  );
}

export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />;
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 48,
  },
  buttonLabel: {
    fontWeight: "600",
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
