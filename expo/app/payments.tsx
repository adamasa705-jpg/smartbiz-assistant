import { router } from "expo-router";
import { SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyNote, ListRow, Separator, useStatusLook } from "@/components/app/ui";
import { HeaderActions } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { amountText, invoiceLines, money, shortDate, type InvoiceLine } from "@/lib/ledger";
import { today, useData } from "@/lib/store";
import { space, useThemeColors } from "@/lib/theme";
import type { Payment } from "@/lib/types";

type Row = { key: string; open?: InvoiceLine; payment?: Payment };

export default function Payments() {
  const data = useData();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const look = useStatusLook();
  const names = new Map(data.customers.map((x) => [x.id, x.name]));
  const invoices = new Map(data.invoices.map((i) => [i.id, i]));
  const open = invoiceLines(data, today()).filter((l) => l.balance > 0);
  const received = [...data.payments].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const owed = open.reduce((s, l) => s + l.balance, 0);

  const sections: { title: string; note: string; data: Row[] }[] = [
    { title: "Outstanding balances", note: open.length ? `${money(owed)} still to collect` : "Everything is paid.", data: open.map((l) => ({ key: `o-${l.invoice.id}`, open: l })) },
    { title: "Payments received", note: received.length ? "" : "No payments recorded yet.", data: received.map((p) => ({ key: `p-${p.id}`, payment: p })) },
  ];

  return (
    <View className="flex-1 bg-background">
      <HeaderActions actions={[{ icon: "plus", label: "Record payment", onPress: () => router.push("/payment/new") }]} />
      <SectionList
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        contentContainerStyle={[readable, { paddingBottom: insets.bottom + space.group }]}
        sections={sections}
        keyExtractor={(r) => r.key}
        stickySectionHeadersEnabled={false}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={<EmptyNote text="Payments from customers will be listed here." />}
        renderSectionHeader={({ section }) => (
          <View className="px-margin pb-stack pt-group">
            <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground">
              {section.title}
            </Text>
            {section.title === "Outstanding balances" || section.data.length === 0 ? <Text className="text-[15px] text-muted-foreground">{section.note}</Text> : null}
          </View>
        )}
        renderItem={({ item }) => {
          if (item.open) {
            const l = item.open;
            const s = look.invoice(l.status);
            return (
              <ListRow
                title={names.get(l.invoice.customerId) ?? "Customer"}
                subtitle={l.paid > 0 ? `${l.invoice.number}, ${money(l.paid)} paid of ${money(l.total)}` : `${l.invoice.number}, due ${shortDate(l.invoice.dueDate)}`}
                value={amountText(l.balance)}
                note={s.label}
                noteColor={s.color}
                onPress={() => router.push(`/invoice/${l.invoice.id}`)}
              />
            );
          }
          const p = item.payment as Payment;
          const invoice = invoices.get(p.invoiceId);
          return (
            <ListRow
              title={(invoice && names.get(invoice.customerId)) ?? "Customer"}
              subtitle={`${invoice?.number ?? "Invoice"}, ${p.method}, ${shortDate(p.date)}`}
              value={`+${amountText(p.amount)}`}
              valueColor={c.positive}
              onPress={() => router.push(`/invoice/${p.invoiceId}`)}
            />
          );
        }}
      />
    </View>
  );
}
