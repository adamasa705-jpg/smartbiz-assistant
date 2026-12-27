import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#0b1b3f",
    card: "#f4f6fa",
    cardForeground: "#0b1b3f",
    primary: "#2447d6",
    primaryForeground: "#ffffff",
    secondary: "#eceff5",
    secondaryForeground: "#0b1b3f",
    muted: "#eceff5",
    mutedForeground: "#54607a",
    destructive: "#c81e2d",
    destructiveForeground: "#ffffff",
    border: "#e2e6ee",
    input: "#f0f2f7",
    // Money that came in, and a bill that is only part paid; text only, never a fill.
    positive: "#0b7a55",
    warning: "#8a5200",
  },
  dark: {
    background: "#091022",
    foreground: "#eef2fb",
    card: "#131c36",
    cardForeground: "#eef2fb",
    primary: "#8fa8ff",
    primaryForeground: "#091022",
    secondary: "#1c2746",
    secondaryForeground: "#eef2fb",
    muted: "#1c2746",
    mutedForeground: "#a0abc6",
    destructive: "#ff6b63",
    destructiveForeground: "#091022",
    border: "#26314f",
    input: "#1c2746",
    positive: "#4fd1a1",
    warning: "#f0b45a",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
