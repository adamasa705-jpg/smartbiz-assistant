import { useState } from "react";
import { View } from "react-native";

import { Fact, Page } from "@/components/app/ui";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { deleteAccount } from "@/lib/api.gen";
import { signOut, useSession } from "@/lib/supabase-auth";

export default function Account() {
  const { session } = useSession();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await deleteAccount();
      await signOut();
    } catch {
      setError("The account could not be deleted. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <Page>
      <View className="rounded-card bg-card p-inset">
        <Fact label="Signed in as" value={session?.user.email ?? ""} />
      </View>
      <Text className="text-[15px] text-muted-foreground">
        Everything you record is saved to this account and is private to it. Sign in on another phone to find it there.
      </Text>
      <Button variant="tinted" onPress={() => signOut()}>
        Sign out
      </Button>

      <View className="mt-group gap-item">
        <Text className="text-[13px] font-medium text-muted-foreground">Delete account</Text>
        {confirming ? (
          <View className="gap-item rounded-card bg-card p-inset">
            <Text className="text-[15px] text-foreground">
              This removes your account with every customer, invoice, quotation, expense and payment in it. It cannot be undone.
            </Text>
            {error ? (
              <Text accessibilityRole="alert" className="text-[15px] text-destructive">
                {error}
              </Text>
            ) : null}
            <Button onPress={remove} disabled={busy} className="bg-destructive active:bg-destructive/90">
              {busy ? "Deleting…" : "Delete everything"}
            </Button>
            <Button variant="ghost" onPress={() => setConfirming(false)} disabled={busy}>
              Keep my account
            </Button>
          </View>
        ) : (
          <Button variant="ghost" onPress={() => setConfirming(true)}>
            Delete my account and data
          </Button>
        )}
      </View>
    </Page>
  );
}
