import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyNote, IconDisc, ListRow, MenuField, Separator } from "@/components/app/ui";
import { SegmentedControl } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useT } from "@/lib/language";
import { readable } from "@/lib/layout";
import { addDays, amountText, money, PAYMENT_CATEGORY, periodStart, shortDate, transactions } from "@/lib/ledger";
import { today, useData } from "@/lib/store";
import { space, useThemeColors } from "@/lib/theme";

type Kind = "all" | "in" | "out";
const RANGES = ["All dates", "This month", "Last 30 days", "Last 90 days", "This year"] as const;
type Range = (typeof RANGES)[number];

export default function Transactions() {
  const tr = useT();
  const data = useData();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const now = useMemo(() => new Date(), []);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind>("all");
  const [range, setRange] = useState<Range>("All dates");
  const [category, setCategory] = useState<string | null>(null);

  const from =
    range === "This month" ? periodStart("month", now) : range === "This year" ? periodStart("year", now) : range === "Last 30 days" ? addDays(today(), -30) : range === "Last 90 days" ? addDays(today(), -90) : "";
  const q = query.trim().toLowerCase();
  const list = transactions(data).filter(
    (t) =>
      (kind === "all" || t.kind === kind) &&
      t.date >= from &&
      (!category || t.category === category) &&
      (!q || t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || tr(t.category).toLowerCase().includes(q)),
  );
  const net = list.reduce((s, t) => s + (t.kind === "in" ? t.amount : -t.amount), 0);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        className="flex-1 bg-background"
        contentContainerStyle={[readable, { paddingTop: space.stack, paddingBottom: insets.bottom + space.group }]}
        data={list}
        keyExtractor={(t) => t.id}
        ItemSeparatorComponent={Separator}
        ListHeaderComponentStyle={{ zIndex: 10 }}
        ListHeaderComponent={
          <View className="gap-item px-margin pb-stack">
            <Input accessibilityLabel={tr("Search transactions")} placeholder={tr("Search by name or category")} value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" />
            <SegmentedControl
              options={[
                { label: tr("All"), value: "all" },
                { label: tr("Money in"), value: "in" },
                { label: tr("Money out"), value: "out" },
              ]}
              value={kind}
              onChange={setKind}
            />
            <View>
              <MenuField label={tr("Dates")} value={tr(range)} z={30} actions={RANGES.map((r) => ({ label: tr(r), onPress: () => setRange(r) }))} />
              <MenuField
                label={tr("Category")}
                value={tr(category ?? "All categories")}
                z={20}
                actions={[
                  { label: tr("All categories"), onPress: () => setCategory(null) },
                  { label: tr(PAYMENT_CATEGORY), onPress: () => setCategory(PAYMENT_CATEGORY) },
                  ...data.categories.map((name) => ({ label: tr(name), onPress: () => setCategory(name) })),
                ]}
              />
            </View>
            <Text className="text-[13px] text-muted-foreground">{tr(list.length === 1 ? "{n} entry, net {amount}" : "{n} entries, net {amount}", { n: list.length, amount: money(net) })}</Text>
          </View>
        }
        ListEmptyComponent={<EmptyNote text={tr(data.payments.length + data.expenses.length === 0 ? "Every payment you receive and expense you record will be listed here." : "Nothing matches these filters.")} />}
        renderItem={({ item: t }) => (
          <ListRow
            leading={<IconDisc symbol={t.kind === "in" ? "arrow.down" : "arrow.up"} tone={t.kind === "in" ? c.positive : c.mutedForeground} />}
            title={tr(t.title)}
            subtitle={`${tr(t.category)}, ${shortDate(t.date)}`}
            value={`${t.kind === "in" ? "+" : "-"}${amountText(t.amount)}`}
            valueColor={t.kind === "in" ? c.positive : c.foreground}
            onPress={() => (t.invoiceId ? router.push(`/invoice/${t.invoiceId}`) : router.push(`/expense/edit?id=${t.expenseId}`))}
          />
        )}
      />
    </KeyboardAvoidingView>
  );
}
