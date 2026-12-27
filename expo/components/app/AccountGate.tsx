import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { loadData } from "@/lib/store";
import { signOut } from "@/lib/supabase-auth";

/** Shown after sign-in while the account's data is read, and when that read fails. */
export function AccountLoading({ failed }: { failed: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background px-margin" style={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}>
      {failed ? (
        <View className="flex-1 justify-center gap-inset">
          <Text className="text-[20px] font-semibold text-foreground">Your business data could not be loaded</Text>
          <Text className="text-[15px] text-muted-foreground">Check your internet connection and try again.</Text>
          <Button onPress={() => loadData()}>Try again</Button>
          <Button variant="ghost" onPress={() => signOut()}>
            Sign out
          </Button>
        </View>
      ) : (
        <View accessibilityLabel="Loading your business" className="gap-inset">
          <View className="h-8 w-40 rounded-control bg-muted" />
          <View className="h-36 rounded-card bg-muted" />
          <View className="h-48 rounded-card bg-muted" />
          {[0, 1, 2, 3].map((i) => (
            <View key={i} className="h-14 rounded-card bg-muted" />
          ))}
        </View>
      )}
    </View>
  );
}
