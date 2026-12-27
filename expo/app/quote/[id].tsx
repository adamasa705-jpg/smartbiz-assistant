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
import { success } from "@/lib/haptics";
import { amountText, shortDate, totals } from "@/lib/ledger";
import { actions, useData } from "@/lib/store";

export default function QuoteDetail() {
  const tr = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useData();
  const toast = useToast();
  const look = useStatusLook();
  const quote = data.quotes.find((q) => q.id === id);
  if (!quote) return <EmptyState title={tr("This quotation is gone")} systemImage="doc.on.doc" action={{ label: tr("Back"), onPress: () => router.back() }} />;

  const customer = data.customers.find((c) => c.id === quote.customerId);
  const s = look.quote(quote.status);
  const invoice = quote.invoiceId ? data.invoices.find((i) => i.id === quote.invoiceId) : undefined;

  const pdf = async () => {
    const problem = await exportDocument("Quotation", quote);
    if (problem) toast.show({ message: problem, symbol: "exclamationmark.triangle" });
  };
  const remove = () => {
    const undo = actions.deleteQuote(quote.id);
    router.back();
    toast.show({ message: tr("{number} deleted", { number: quote.number }), action: { label: tr("Undo"), onPress: undo } });
  };
  const answer = (status: "accepted" | "rejected" | "pending") => {
    const undo = actions.setQuoteStatus(quote.id, status);
    toast.show({ message: tr(status === "pending" ? "Marked as pending" : status === "accepted" ? "Marked as accepted" : "Marked as rejected"), action: { label: tr("Undo"), onPress: undo } });
  };
  const convert = () => {
    const invoiceId = actions.convertQuote(quote.id);
    if (!invoiceId) return;
    success();
    toast.show({ message: tr("Invoice created from this quotation"), symbol: "checkmark.circle" });
    router.push(`/invoice/${invoiceId}`);
  };

  return (
    <Page gap={0}>
      <Stack.Screen options={{ title: quote.number }} />
      <HeaderActions
        actions={[
          { icon: "square.and.arrow.up", label: tr("Download PDF"), onPress: pdf },
          {
            icon: "ellipsis.circle",
            label: tr("More"),
            menu: [
              { label: tr("Edit"), icon: "pencil", onPress: () => router.push(`/quote/edit?id=${quote.id}`) },
              ...(quote.status !== "pending" && !invoice ? [{ label: tr("Mark as pending"), icon: "clock" as const, onPress: () => answer("pending") }] : []),
              { label: tr("Delete"), icon: "trash", destructive: true, onPress: remove },
            ],
          },
        ]}
      />

      <Text className="text-[15px] font-semibold" style={{ color: s.color }}>
        {quote.status === "pending" ? tr("Pending, valid until {date}", { date: shortDate(quote.dueDate) }) : s.label}
      </Text>
      <View className="flex-row items-baseline gap-stack">
        <Text className="text-[40px] font-bold text-foreground" style={{ lineHeight: 48, letterSpacing: -0.8, fontVariant: ["tabular-nums"] }}>
          {amountText(totals(quote).total)}
        </Text>
        <Text className="text-[17px] font-semibold text-muted-foreground">{CURRENCY_LABEL}</Text>
      </View>

      <View className="mt-inset gap-stack">
        {quote.status === "pending" ? (
          <>
            <Button onPress={() => answer("accepted")}>{tr("Customer accepted")}</Button>
            <Button variant="tinted" onPress={() => answer("rejected")}>
              {tr("Customer declined")}
            </Button>
          </>
        ) : null}
        {quote.status === "accepted" && !invoice ? <Button onPress={convert}>{tr("Convert to invoice")}</Button> : null}
        {invoice ? (
          <Button variant="tinted" onPress={() => router.push(`/invoice/${invoice.id}`)}>
            {tr("Open invoice {number}", { number: invoice.number })}
          </Button>
        ) : null}
      </View>

      <View className="-mx-margin mt-group">
        <ListRow
          title={customer?.name ?? tr("Customer")}
          subtitle={customer?.email || customer?.phone || tr("Prepared for")}
          chevron={Boolean(customer)}
          onPress={customer ? () => router.push(`/customer/${customer.id}`) : undefined}
        />
      </View>
      <Fact label={tr("Date")} value={shortDate(quote.issueDate)} />
      <Fact label={tr("Valid until")} value={shortDate(quote.dueDate)} />

      <Text accessibilityRole="header" className="mt-group text-[22px] font-bold text-foreground">
        {tr("Items")}
      </Text>
      <ItemLines items={quote.items} />
      <View className="mt-item">
        <TotalsBlock items={quote.items} taxRate={quote.taxRate} discountRate={quote.discountRate} />
      </View>

      <View className="mt-group">
        <Button variant="tinted" onPress={pdf}>
          {tr("Download as PDF")}
        </Button>
      </View>
    </Page>
  );
}
