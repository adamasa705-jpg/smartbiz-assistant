import { router, Stack, useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { Avatar, Fact, ListRow, Page, Separator, useStatusLook } from "@/components/app/ui";
import { EmptyState, HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/language";
import { amountText, invoiceLines, money, shortDate } from "@/lib/ledger";
import { actions, today, useData } from "@/lib/store";

export default function CustomerDetail() {
  const tr = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useData();
  const toast = useToast();
  const look = useStatusLook();
  const customer = data.customers.find((c) => c.id === id);
  if (!customer) return <EmptyState title={tr("This customer is gone")} systemImage="person" action={{ label: tr("Back"), onPress: () => router.back() }} />;

  const lines = invoiceLines(data, today()).filter((l) => l.invoice.customerId === customer.id);
  const owes = lines.reduce((s, l) => s + l.balance, 0);
  const paid = lines.reduce((s, l) => s + l.paid, 0);

  const remove = () => {
    const undo = actions.deleteCustomer(customer.id);
    router.back();
    toast.show({ message: tr("{name} and their invoices deleted", { name: customer.name }), action: { label: tr("Undo"), onPress: undo } });
  };

  return (
    <Page gap={0}>
      <Stack.Screen options={{ title: tr("Customer") }} />
      <HeaderActions
        actions={[
          { icon: "pencil", label: tr("Edit"), onPress: () => router.push(`/customer/edit?id=${customer.id}`) },
          { icon: "ellipsis.circle", label: tr("More"), menu: [{ label: tr("Delete customer"), icon: "trash", destructive: true, onPress: remove }] },
        ]}
      />
      <View className="flex-row items-center gap-item">
        <Avatar name={customer.name} />
        <Text accessibilityRole="header" className="flex-1 text-[28px] font-bold text-foreground" style={{ lineHeight: 34 }}>
          {customer.name}
        </Text>
      </View>

      <View className="mt-inset">
        {customer.email ? <Fact label={tr("Email")} value={customer.email} /> : null}
        {customer.phone ? <Fact label={tr("Phone")} value={customer.phone} /> : null}
        {customer.address ? <Fact label={tr("Address")} value={customer.address} /> : null}
      </View>

      <View className="mt-group">
        <Fact label={tr("Still owes")} value={money(owes)} strong />
        <Fact label={tr("Paid so far")} value={money(paid)} />
      </View>

      <View className="mt-inset flex-row gap-stack">
        <Button className="flex-1" onPress={() => router.push(`/invoice/edit?customerId=${customer.id}`)}>
          {tr("New invoice")}
        </Button>
        <Button className="flex-1" variant="tinted" onPress={() => router.push(`/quote/edit?customerId=${customer.id}`)}>
          {tr("New quotation")}
        </Button>
      </View>

      <Text accessibilityRole="header" className="mt-group text-[22px] font-bold text-foreground">
        {tr("Invoices")}
      </Text>
      {lines.length === 0 ? (
        <Text className="py-item text-[15px] text-muted-foreground">{tr("No invoices for this customer yet.")}</Text>
      ) : (
        <View className="-mx-margin">
          {lines.map((l, i) => {
            const s = look.invoice(l.status);
            return (
              <View key={l.invoice.id}>
                {i ? <Separator /> : null}
                <ListRow
                  title={l.invoice.number}
                  subtitle={tr("Due {date}", { date: shortDate(l.invoice.dueDate) })}
                  value={amountText(l.total)}
                  note={s.label}
                  noteColor={s.color}
                  onPress={() => router.push(`/invoice/${l.invoice.id}`)}
                />
              </View>
            );
          })}
        </View>
      )}
    </Page>
  );
}
