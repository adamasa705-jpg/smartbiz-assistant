import { router, Stack, useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { exportDocument } from "@/components/app/DocumentPdf";
import { Fact, ItemLines, ListRow, Page, TotalsBlock, useStatusLook } from "@/components/app/ui";
import { EmptyState, HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/language";
import { CURRENCY_LABEL } from "@/lib/config";
import { amountText, invoiceLines, money, shortDate } from "@/lib/ledger";
import { actions, today, useData } from "@/lib/store";

export default function InvoiceDetail() {
  const tr = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useData();
  const toast = useToast();
  const look = useStatusLook();
  const line = invoiceLines(data, today()).find((l) => l.invoice.id === id);
  if (!line) return <EmptyState title={tr("This invoice is gone")} systemImage="doc.text" action={{ label: tr("Back"), onPress: () => router.back() }} />;

  const { invoice, balance, paid, status } = line;
  const customer = data.customers.find((c) => c.id === invoice.customerId);
  const payments = data.payments.filter((p) => p.invoiceId === invoice.id).sort((a, b) => (a.date < b.date ? 1 : -1));
  const s = look.invoice(status);

  const pdf = async () => {
    const problem = await exportDocument("Invoice", invoice);
    if (problem) toast.show({ message: problem, symbol: "exclamationmark.triangle" });
  };
  const remove = () => {
    const undo = actions.deleteInvoice(invoice.id);
    router.back();
    toast.show({ message: tr("{number} deleted", { number: invoice.number }), action: { label: tr("Undo"), onPress: undo } });
  };

  return (
    <Page gap={0}>
      <Stack.Screen options={{ title: invoice.number }} />
      <HeaderActions
        actions={[
          { icon: "square.and.arrow.up", label: tr("Download PDF"), onPress: pdf },
          {
            icon: "ellipsis.circle",
            label: tr("More"),
            menu: [
              { label: tr("Edit"), icon: "pencil", onPress: () => router.push(`/invoice/edit?id=${invoice.id}`) },
              { label: tr("Delete"), icon: "trash", destructive: true, onPress: remove },
            ],
          },
        ]}
      />

      <Text className="text-[15px] font-semibold" style={{ color: s.color }}>
        {status === "overdue" ? tr("Overdue since {date}", { date: shortDate(invoice.dueDate) }) : status === "paid" ? tr("Paid in full") : tr("{status}, due {date}", { status: s.label, date: shortDate(invoice.dueDate) })}
      </Text>
      <View className="flex-row items-baseline gap-stack">
        <Text className="text-[40px] font-bold text-foreground" style={{ lineHeight: 48, letterSpacing: -0.8, fontVariant: ["tabular-nums"] }}>
          {amountText(status === "paid" ? line.total : balance)}
        </Text>
        <Text className="text-[17px] font-semibold text-muted-foreground">{CURRENCY_LABEL}</Text>
      </View>
      <Text className="text-[13px] text-muted-foreground">{tr(status === "paid" ? "Total received" : "Still to be paid")}</Text>

      {balance > 0 ? (
        <View className="mt-inset">
          <Button onPress={() => router.push(`/payment/new?invoiceId=${invoice.id}`)}>{tr("Record a payment")}</Button>
        </View>
      ) : null}

      <View className="-mx-margin mt-group">
        <ListRow
          title={customer?.name ?? tr("Customer")}
          subtitle={customer?.email || customer?.phone || tr("Billed to")}
          chevron={Boolean(customer)}
          onPress={customer ? () => router.push(`/customer/${customer.id}`) : undefined}
        />
      </View>
      <Fact label={tr("Invoice date")} value={shortDate(invoice.issueDate)} />
      <Fact label={tr("Due date")} value={shortDate(invoice.dueDate)} />

      <Text accessibilityRole="header" className="mt-group text-[22px] font-bold text-foreground">
        {tr("Items")}
      </Text>
      <ItemLines items={invoice.items} />
      <View className="mt-item">
        <TotalsBlock items={invoice.items} taxRate={invoice.taxRate} discountRate={invoice.discountRate} />
        {paid > 0 ? <Fact label={tr("Paid so far")} value={`-${money(paid)}`} /> : null}
        {paid > 0 && balance > 0 ? <Fact label={tr("Balance")} value={money(balance)} strong /> : null}
      </View>

      {payments.length > 0 ? (
        <>
          <Text accessibilityRole="header" className="mt-group text-[22px] font-bold text-foreground">
            {tr("Payments")}
          </Text>
          {payments.map((p) => (
            <Fact key={p.id} label={`${shortDate(p.date)}, ${tr(p.method)}`} value={money(p.amount)} />
          ))}
        </>
      ) : null}

      <View className="mt-group">
        <Button variant="tinted" onPress={pdf}>
          {tr("Download as PDF")}
        </Button>
      </View>
    </Page>
  );
}
