import { router } from "expo-router";
import { useState } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyNote, ListRow, Separator, useStatusLook } from "@/components/app/ui";
import { HeaderActions, SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useT } from "@/lib/language";
import { readable } from "@/lib/layout";
import { amountText, shortDate, totals } from "@/lib/ledger";
import { useData } from "@/lib/store";
import { space } from "@/lib/theme";
import type { QuoteStatus } from "@/lib/types";

type Filter = "all" | QuoteStatus;
const FILTERS: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Accepted", value: "accepted" },
  { label: "Rejected", value: "rejected" },
];

export default function Quotes() {
  const tr = useT();
  const data = useData();
  const insets = useSafeAreaInsets();
  const look = useStatusLook();
  const [filter, setFilter] = useState<Filter>("all");
  const names = new Map(data.customers.map((c) => [c.id, c.name]));
  const list = [...data.quotes].filter((q) => filter === "all" || q.status === filter).sort((a, b) => b.number.localeCompare(a.number));

  return (
    <View className="flex-1 bg-background">
      <HeaderActions actions={[{ icon: "plus", label: tr("New quotation"), onPress: () => router.push("/quote/edit") }]} />
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        contentContainerStyle={[readable, { paddingTop: space.stack, paddingBottom: insets.bottom + space.group }]}
        data={list}
        keyExtractor={(q) => q.id}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={
          <View className="px-margin pb-stack">
            <SegmentedControl options={FILTERS.map((x) => ({ ...x, label: tr(x.label) }))} value={filter} onChange={setFilter} />
          </View>
        }
        ListEmptyComponent={
          data.quotes.length === 0 ? (
            <View className="gap-item px-margin py-group">
              <EmptyNote text={tr("A quotation tells a customer the price before work starts. Accepted ones turn into invoices in one tap.")} />
              <Button onPress={() => router.push("/quote/edit")}>{tr("Create your first quotation")}</Button>
            </View>
          ) : (
            <EmptyNote text={tr("No quotations here right now.")} />
          )
        }
        renderItem={({ item: q }) => {
          const s = look.quote(q.status);
          return (
            <ListRow
              title={names.get(q.customerId) ?? tr("Customer")}
              subtitle={`${q.number}, ${shortDate(q.issueDate)}`}
              value={amountText(totals(q).total)}
              note={q.invoiceId ? tr("Invoiced") : s.label}
              noteColor={s.color}
              onPress={() => router.push(`/quote/${q.id}`)}
            />
          );
        }}
      />
    </View>
  );
}
