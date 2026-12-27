// Gesture handler must load before navigation modules (Expo Router requirement).
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import Constants from "expo-constants";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { useEffect, useLayoutEffect } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AccountLoading } from "../components/app/AccountGate";
import { LovableApiGate } from "../components/lovable-api-gate";
import { LovablePreviewErrorReporter } from "../components/lovable-preview-error-reporter";
import { isEmbeddedWeb, LovablePreviewSafeArea } from "../components/lovable-preview-safe-area";
import { LovablePreviewTextSelection } from "../components/lovable-preview-text-selection";
import { LovableSimulatorGuard } from "../components/lovable-simulator-guard";
import { platformStackOptions } from "../components/native/stackOptions";
import { OSBridge } from "../components/os/OSBridge";
import { ExpandHost } from "../components/ui/ExpandCard";
import { useLanguageReady, useT } from "../lib/language";
import { ReduceMotionSync, useEntranceReady } from "../lib/motion";
import { clearData, loadData, useLoadStatus } from "../lib/store";
import { useSession } from "../lib/supabase-auth";
import { navigationThemes, useAppColorScheme, useThemeColors } from "../lib/theme";
import { ToastHost } from "../components/ui/Toast";

// Only Quick view has a document; the phone's type check has no DOM types.
declare const document: {
  documentElement: { classList: { toggle(token: string, force?: boolean): void } };
};

const userInterfaceStyle = Constants.expoConfig?.userInterfaceStyle ?? "light";

// A screen opened directly by a reload gets the home screen under it, so back works.
// Resolved from existing routes: an anchor naming a missing route throws on launch.
const homeRoutes =
  __DEV__ && isEmbeddedWeb
    ? require.context("./", true, /^\.\/(?:(?:\([^/]+\)\/)?index|\([^/]+\)\/_layout)\.[jt]sx?$/)
    : null;

/** Returns the route name of the app's home screen, or undefined when there is no single one. */
function findHomeRoute(routeFiles: string[]): string | undefined {
  const groups = routeFiles
    .filter((file) => /\/index\.[jt]sx?$/.test(file))
    .map((file) => /^\.\/(\([^/]+\))\//.exec(file)?.[1]);
  if (groups.includes(undefined)) return "index";
  if (groups.length !== 1) return undefined;
  // A group without its own _layout names its home route "(group)/index".
  const group = groups[0];
  // Expo Router splits an array group such as "(home,search)" into routes named per member.
  if (group?.includes(",")) return undefined;
  return routeFiles.some((file) => file.startsWith(`./${group}/_layout.`)) ? group : `${group}/index`;
}

export const unstable_settings = {
  get anchor() {
    return homeRoutes ? findHomeRoute(homeRoutes.keys()) : undefined;
  },
};

export default function RootLayout() {
  const scheme = useAppColorScheme();
  const c = useThemeColors();
  // Pages that open over the tabs carry the native bar; forms slide up as their own task.
  const bar = {
    headerShown: true,
    headerShadowVisible: false,
    headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
    headerTintColor: c.primary,
    headerTitleStyle: { color: c.foreground },
    headerBackButtonDisplayMode: "minimal",
    contentStyle: { backgroundColor: c.background },
  } as const;
  const form = { ...bar, presentation: "modal" } as const;
  const entranceReady = useEntranceReady();
  const languageReady = useLanguageReady();
  const tr = useT();
  const { session, loading: checkingSession } = useSession();
  const userId = session?.user.id;
  const signedIn = Boolean(userId);
  const loadStatus = useLoadStatus();

  // Each account reads its own data on sign-in, and nothing of it stays after sign-out.
  useEffect(() => {
    if (userId) void loadData();
    else clearData();
  }, [userId]);

  useLayoutEffect(() => {
    // Native applies app.json's userInterfaceStyle itself; on web nothing reads it, so seed NativeWind's store.
    if (Platform.OS !== "web") return;
    colorScheme.set(userInterfaceStyle === "automatic" ? "system" : userInterfaceStyle);
  }, []);

  useLayoutEffect(() => {
    // NativeWind's web store follows the OS while unpinned but only toggles <html>'s `dark` class from set().
    if (Platform.OS !== "web") return;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  // A few milliseconds on Android and web, while storage answers which screens have had their entrance.
  if (!entranceReady || !languageReady || checkingSession) return null;

  return (
    // Native gesture components need this root, and Expo Router does not provide it.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LovablePreviewErrorReporter>
          <LovablePreviewSafeArea>
            <LovableSimulatorGuard>
              <ThemeProvider value={navigationThemes[scheme]}>
                <LovablePreviewTextSelection />
                <ReduceMotionSync />
                <OSBridge />
                <StatusBar style="auto" />
                <ExpandHost>
                  <LovableApiGate>
                    {signedIn && loadStatus !== "ready" ? (
                      <AccountLoading failed={loadStatus === "failed"} />
                    ) : (
                      <Stack
                        screenOptions={{
                          headerShown: false,
                          ...platformStackOptions,
                        }}
                      >
                        <Stack.Protected guard={signedIn}>
                          <Stack.Screen name="(tabs)" />
                          <Stack.Screen name="invoice/[id]" options={{ ...bar, title: tr("Invoice") }} />
                          <Stack.Screen name="quote/[id]" options={{ ...bar, title: tr("Quotation") }} />
                          <Stack.Screen name="customer/[id]" options={{ ...bar, title: tr("Customer") }} />
                          <Stack.Screen name="customers" options={{ ...bar, title: tr("Customers") }} />
                          <Stack.Screen name="quotes" options={{ ...bar, title: tr("Quotations") }} />
                          <Stack.Screen name="payments" options={{ ...bar, title: tr("Payments") }} />
                          <Stack.Screen name="transactions" options={{ ...bar, title: tr("All transactions") }} />
                          <Stack.Screen name="plan" options={{ ...bar, title: tr("Plans") }} />
                          <Stack.Screen name="new" options={{ ...form, title: tr("New") }} />
                          <Stack.Screen name="invoice/edit" options={{ ...form, title: tr("Invoice") }} />
                          <Stack.Screen name="quote/edit" options={{ ...form, title: tr("Quotation") }} />
                          <Stack.Screen name="customer/edit" options={{ ...form, title: tr("Customer") }} />
                          <Stack.Screen name="expense/edit" options={{ ...form, title: tr("Expense") }} />
                          <Stack.Screen name="payment/new" options={{ ...form, title: tr("Record payment") }} />
                          <Stack.Screen name="business" options={{ ...form, title: tr("Business details") }} />
                          <Stack.Screen name="account" options={{ ...bar, title: tr("Account") }} />
                        </Stack.Protected>
                        <Stack.Protected guard={!signedIn}>
                          <Stack.Screen name="sign-in" />
                        </Stack.Protected>
                        <Stack.Screen name="oauth-callback" />
                      </Stack>
                    )}
                  </LovableApiGate>
                </ExpandHost>
                <ToastHost />
              </ThemeProvider>
            </LovableSimulatorGuard>
          </LovablePreviewSafeArea>
        </LovablePreviewErrorReporter>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
