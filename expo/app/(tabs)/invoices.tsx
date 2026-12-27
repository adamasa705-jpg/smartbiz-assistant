import { router } from "expo-router";
import { useState } from "react";
import { FlatList, View } from "react-native";

import { EmptyNote, ListRow, ScreenTitle, Separator, useStatusLook, useTabInsets } from "@/components/app/ui";
import { SegmentedControl } from "@/components/native";
import { TabActionFab } from "@/components/tab-action";
import { Button } from "@/components/ui/Button";
import { useT, useTabAction } from "@/lib/language";
import { readable } from "@/lib/layout";
import { amountText, invoiceLines, shortDate } from "@/lib/ledger";
import { today, useData } from "@/lib/store";

type Filter = "all" | "unpaid" | "overdue" | "paid";
const FILTERS: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Unpaid", value: "unpaid" },
  { label: "Overdue", value: "overdue" },
  { label: "Paid", value: "paid" },
];

export default function Invoices() {
  const tr = useT();
  const data = useData();
  const pad = useTabInsets();
  const look = useStatusLook();
  const [filter, setFilter] = useState<Filter>("all");
  const names = new Map(data.customers.map((c) => [c.id, c.name]));
  const lines = invoiceLines(data, today()).filter((l) =>
    filter === "all" ? true : filter === "unpaid" ? l.status !== "paid" : l.status === filter,
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        contentContainerStyle={[readable, pad]}
        data={lines}
        keyExtractor={(l) => l.invoice.id}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={
          <View className="gap-inset pb-stack">
            <ScreenTitle>{tr("Invoices")}</ScreenTitle>
            <View className="px-margin">
              <SegmentedControl options={FILTERS.map((x) => ({ ...x, label: tr(x.label) }))} value={filter} onChange={setFilter} />
            </View>
          </View>
        }
        ListEmptyComponent={
          data.invoices.length === 0 ? (
            <View className="gap-item px-margin py-group">
              <EmptyNote text={tr("Invoices you send to customers will be listed here, with what is still to be paid.")} />
              <Button onPress={() => router.push("/invoice/edit")}>{tr("Create your first invoice")}</Button>
            </View>
          ) : (
            <EmptyNote text={tr("No invoices here right now.")} />
          )
        }
        renderItem={({ item: l }) => {
          const s = look.invoice(l.status);
          return (
            <ListRow
              title={names.get(l.invoice.customerId) ?? tr("Customer")}
              subtitle={tr("{number}, due {date}", { number: l.invoice.number, date: shortDate(l.invoice.dueDate) })}
              value={amountText(l.status === "partial" || l.status === "overdue" ? l.balance : l.total)}
              note={l.status === "overdue" && l.paid > 0 ? tr("Overdue, part paid") : s.label}
              noteColor={s.color}
              onPress={() => router.push(`/invoice/${l.invoice.id}`)}
            />
          );
        }}
      />
      <TabActionFab action={useTabAction()} />
    </View>
  );
}
