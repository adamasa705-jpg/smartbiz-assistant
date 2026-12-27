import { router, Stack, useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { exportDocument } from "@/components/app/DocumentPdf";
import { Fact, ItemLines, ListRow, Page, TotalsBlock, useStatusLook } from "@/components/app/ui";
import { EmptyState, HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { CURRENCY_LABEL } from "@/lib/config";
import { amountText, invoiceLines, money, shortDate } from "@/lib/ledger";
import { actions, today, useData } from "@/lib/store";

export default function InvoiceDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useData();
  const toast = useToast();
  const look = useStatusLook();
  const line = invoiceLines(data, today()).find((l) => l.invoice.id === id);
  if (!line) return <EmptyState title="This invoice is gone" systemImage="doc.text" action={{ label: "Back", onPress: () => router.back() }} />;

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
    toast.show({ message: `${invoice.number} deleted`, action: { label: "Undo", onPress: undo } });
  };

  return (
    <Page gap={0}>
      <Stack.Screen options={{ title: invoice.number }} />
      <HeaderActions
        actions={[
          { icon: "square.and.arrow.up", label: "Download PDF", onPress: pdf },
          {
            icon: "ellipsis.circle",
            label: "More",
            menu: [
              { label: "Edit", icon: "pencil", onPress: () => router.push(`/invoice/edit?id=${invoice.id}`) },
              { label: "Delete", icon: "trash", destructive: true, onPress: remove },
            ],
          },
        ]}
      />

      <Text className="text-[15px] font-semibold" style={{ color: s.color }}>
        {status === "overdue" ? `Overdue since ${shortDate(invoice.dueDate)}` : status === "paid" ? "Paid in full" : `${s.label}, due ${shortDate(invoice.dueDate)}`}
      </Text>
      <View className="flex-row items-baseline gap-stack">
        <Text className="text-[40px] font-bold text-foreground" style={{ lineHeight: 48, letterSpacing: -0.8, fontVariant: ["tabular-nums"] }}>
          {amountText(status === "paid" ? line.total : balance)}
        </Text>
        <Text className="text-[17px] font-semibold text-muted-foreground">{CURRENCY_LABEL}</Text>
      </View>
      <Text className="text-[13px] text-muted-foreground">{status === "paid" ? "Total received" : "Still to be paid"}</Text>

      {balance > 0 ? (
        <View className="mt-inset">
          <Button onPress={() => router.push(`/payment/new?invoiceId=${invoice.id}`)}>Record a payment</Button>
        </View>
      ) : null}

      <View className="-mx-margin mt-group">
        <ListRow
          title={customer?.name ?? "Customer"}
          subtitle={customer?.email || customer?.phone || "Billed to"}
          chevron={Boolean(customer)}
          onPress={customer ? () => router.push(`/customer/${customer.id}`) : undefined}
        />
      </View>
      <Fact label="Invoice date" value={shortDate(invoice.issueDate)} />
      <Fact label="Due date" value={shortDate(invoice.dueDate)} />

      <Text accessibilityRole="header" className="mt-group text-[22px] font-bold text-foreground">
        Items
      </Text>
      <ItemLines items={invoice.items} />
      <View className="mt-item">
        <TotalsBlock items={invoice.items} taxRate={invoice.taxRate} discountRate={invoice.discountRate} />
        {paid > 0 ? <Fact label="Paid so far" value={`-${money(paid)}`} /> : null}
        {paid > 0 && balance > 0 ? <Fact label="Balance" value={money(balance)} strong /> : null}
      </View>

      {payments.length > 0 ? (
        <>
          <Text accessibilityRole="header" className="mt-group text-[22px] font-bold text-foreground">
            Payments
          </Text>
          {payments.map((p) => (
            <Fact key={p.id} label={`${shortDate(p.date)}, ${p.method}`} value={money(p.amount)} />
          ))}
        </>
      ) : null}

      <View className="mt-group">
        <Button variant="tinted" onPress={pdf}>
          Download as PDF
        </Button>
      </View>
    </Page>
  );
}
