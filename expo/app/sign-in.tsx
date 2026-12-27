import { useState } from "react";
import { Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SvgXml } from "react-native-svg";

import { Field, Page } from "@/components/app/ui";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { lovable, NativeSignInError } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { signIn, signUp } from "@/lib/supabase-auth";

// Google's own logo, unchanged, as its sign-in branding requires.
const GOOGLE_G = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>`;

const MIN_PASSWORD = 8;

/** Says what went wrong in plain words, never the raw error. */
function explain(error: unknown, creating: boolean): string {
  const text = error instanceof Error ? error.message.toLowerCase() : "";
  if (text.includes("invalid login")) return "Wrong email or password.";
  if (text.includes("not confirmed")) return "Confirm your email first: open the link we sent you, then sign in.";
  if (text.includes("already registered")) return "An account with this email already exists. Sign in instead.";
  if (text.includes("password")) return "Choose a stronger password, one you do not use elsewhere.";
  if (text.includes("rate") || text.includes("seconds")) return "Too many tries. Wait a minute and try again.";
  return creating ? "The account could not be created. Check your connection and try again." : "Sign-in did not work. Check your connection and try again.";
}

export default function SignIn() {
  const insets = useSafeAreaInsets();
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  async function submit() {
    const address = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(address)) return setError("Enter your email address.");
    if (password.length < (creating ? MIN_PASSWORD : 1)) {
      return setError(creating ? `Use at least ${MIN_PASSWORD} characters for the password.` : "Enter your password.");
    }
    setError("");
    setBusy(true);
    try {
      if (creating) {
        await signUp(address, password);
        // Until the email is confirmed there is no session yet.
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          setSentTo(address);
          setCreating(false);
          setPassword("");
        }
      } else {
        await signIn(address, password);
      }
    } catch (e) {
      setError(explain(e, creating));
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setError("");
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google");
    setBusy(false);
    if (!result.error) return;
    // Closing the Google page is not an error.
    if (result.error instanceof NativeSignInError && result.error.code === "cancelled") return;
    setError("Google sign-in did not work. Try again.");
  }

  const side = Platform.OS === "ios" ? 16 : 12;

  return (
    <Page>
      <View style={{ height: insets.top + 24 }} />
      <View className="gap-inline">
        <Text className="text-[28px] font-bold text-foreground">SmartBiz Assistant</Text>
        <Text className="text-[15px] text-muted-foreground">
          {creating ? "Create your account. Your customers, invoices, quotations and expenses are saved to it, private to you." : "Sign in to your business."}
        </Text>
      </View>

      {sentTo ? (
        <View className="rounded-card bg-card p-inset">
          <Text className="text-[15px] text-foreground">
            We sent a confirmation link to {sentTo}. Open it, then come back here and sign in.
          </Text>
        </View>
      ) : null}

      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete={creating ? "new-password" : "current-password"}
        textContentType={creating ? "newPassword" : "password"}
        onSubmitEditing={submit}
        returnKeyType="go"
      />
      {error ? (
        <Text accessibilityRole="alert" className="text-[15px] text-destructive">
          {error}
        </Text>
      ) : null}

      <Button onPress={submit} disabled={busy} className={busy ? "opacity-60" : undefined}>
        {busy ? "One moment…" : creating ? "Create account" : "Sign in"}
      </Button>

      <View className="flex-row items-center gap-item">
        <View className="h-px flex-1 bg-border" />
        <Text className="text-[13px] text-muted-foreground">or</Text>
        <View className="h-px flex-1 bg-border" />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={google}
        disabled={busy}
        className="min-h-[44px] flex-row items-center justify-center rounded-control border border-[#747775] bg-white py-3 active:opacity-80 dark:border-[#8E918F] dark:bg-[#131314]"
        style={{ paddingHorizontal: side, gap: Platform.OS === "ios" ? 12 : 10 }}
      >
        <View accessible={false}>
          <SvgXml xml={GOOGLE_G} width={18} height={18} />
        </View>
        <Text className="text-[14px] font-medium leading-5 text-[#1F1F1F] dark:text-[#E3E3E3]">Continue with Google</Text>
      </Pressable>

      <Button
        variant="ghost"
        onPress={() => {
          setCreating(!creating);
          setError("");
        }}
      >
        {creating ? "I already have an account" : "New here? Create an account"}
      </Button>
    </Page>
  );
}
