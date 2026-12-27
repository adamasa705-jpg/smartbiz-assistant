import { router } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar, EmptyNote, ListRow, Separator } from "@/components/app/ui";
import { HeaderActions, SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useT } from "@/lib/language";
import { readable } from "@/lib/layout";
import { amountText, invoiceLines } from "@/lib/ledger";
import { today, useData } from "@/lib/store";
import { space, useThemeColors } from "@/lib/theme";

type Filter = "all" | "owing";

export default function Customers() {
  const tr = useT();
  const data = useData();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const owed = new Map<string, number>();
  for (const l of invoiceLines(data, today())) owed.set(l.invoice.customerId, (owed.get(l.invoice.customerId) ?? 0) + l.balance);
  const q = query.trim().toLowerCase();
  const list = [...data.customers]
    .filter((x) => (filter === "owing" ? (owed.get(x.id) ?? 0) > 0 : true))
    .filter((x) => !q || [x.name, x.email, x.phone, x.address].some((v) => v.toLowerCase().includes(q)))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <HeaderActions actions={[{ icon: "plus", label: tr("New customer"), onPress: () => router.push("/customer/edit") }]} />
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        className="flex-1 bg-background"
        contentContainerStyle={[readable, { paddingTop: space.stack, paddingBottom: insets.bottom + space.group }]}
        data={list}
        keyExtractor={(x) => x.id}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={
          <View className="gap-item px-margin pb-stack">
            <Input accessibilityLabel={tr("Search customers")} placeholder={tr("Search by name, email or phone")} value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" />
            <SegmentedControl
              options={[
                { label: tr("All customers"), value: "all" },
                { label: tr("Owing money"), value: "owing" },
              ]}
              value={filter}
              onChange={setFilter}
            />
          </View>
        }
        ListEmptyComponent={
          data.customers.length === 0 ? (
            <View className="gap-item px-margin py-group">
              <EmptyNote text={tr("Save the people and businesses you work for, so invoices and quotations fill in their details.")} />
              <Button onPress={() => router.push("/customer/edit")}>{tr("Add your first customer")}</Button>
            </View>
          ) : (
            <EmptyNote text={tr("No customer matches.")} />
          )
        }
        renderItem={({ item: x }) => {
          const balance = owed.get(x.id) ?? 0;
          return (
            <ListRow
              leading={<Avatar name={x.name} />}
              title={x.name}
              subtitle={x.email || x.phone}
              value={balance > 0 ? amountText(balance) : undefined}
              note={balance > 0 ? tr("Owes") : undefined}
              noteColor={c.warning}
              onPress={() => router.push(`/customer/${x.id}`)}
            />
          );
        }}
      />
    </KeyboardAvoidingView>
  );
}
