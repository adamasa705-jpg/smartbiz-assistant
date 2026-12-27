import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { Fact, Field, MenuField, Page } from "@/components/app/ui";
import { DateField, HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { CURRENCY_LABEL } from "@/lib/config";
import { success } from "@/lib/haptics";
import { dayKey, fromDay, invoiceLines, money, parseAmount } from "@/lib/ledger";
import { PAYMENT_METHODS } from "@/lib/config";
import { actions, newId, today, useData } from "@/lib/store";

export default function NewPayment() {
  const params = useLocalSearchParams<{ invoiceId?: string }>();
  const data = useData();
  const toast = useToast();
  const names = new Map(data.customers.map((c) => [c.id, c.name]));
  const open = invoiceLines(data, today()).filter((l) => l.balance > 0);
  const [invoiceId, setInvoiceId] = useState(params.invoiceId ?? open[0]?.invoice.id ?? "");
  const line = open.find((l) => l.invoice.id === invoiceId);
  // Starts at the full balance; type less for a part payment.
  const [amount, setAmount] = useState(line ? String(line.balance) : "");
  const [method, setMethod] = useState(data.payments[0]?.method ?? PAYMENT_METHODS[0]);
  const [date, setDate] = useState(today());
  const [error, setError] = useState("");

  const value = parseAmount(amount);
  const left = line && value !== null ? Math.max(0, line.balance - value) : null;

  function save() {
    if (!line) return setError("Choose the invoice this payment is for.");
    if (value === null || value <= 0) return setError("Enter the amount received.");
    if (value > line.balance + 0.005) return setError(`That is more than the ${money(line.balance)} still owed on this invoice.`);
    actions.addPayment({ id: newId(), invoiceId: line.invoice.id, amount: value, date, method });
    success();
    toast.show({ message: left === 0 ? `${line.invoice.number} is paid in full` : `Payment recorded, ${money(left ?? 0)} left`, symbol: "checkmark.circle" });
    router.back();
  }

  return (
    <Page>
      <HeaderActions actions={[{ icon: "xmark", label: "Close", onPress: () => router.back() }]} />
      {open.length === 0 ? (
        <Text className="text-[17px] text-muted-foreground">Every invoice is paid. A payment is recorded against an invoice that still has a balance.</Text>
      ) : (
        <>
          <MenuField
            label="Invoice"
            value={line ? `${line.invoice.number}, ${names.get(line.invoice.customerId) ?? ""}` : "Choose"}
            z={30}
            actions={open.map((l) => ({
              label: `${l.invoice.number}, ${names.get(l.invoice.customerId) ?? "Customer"}`,
              onPress: () => (setInvoiceId(l.invoice.id), setAmount(String(l.balance)), setError("")),
            }))}
          />
          {line ? <Fact label="Still owed on this invoice" value={money(line.balance)} /> : null}
          <Field label={`Amount received (${CURRENCY_LABEL})`} value={amount} onChangeText={(t) => (setAmount(t), setError(""))} keyboardType="decimal-pad" error={error} />
          {left !== null && left > 0 ? <Text className="text-[15px] text-muted-foreground">{`Part payment: ${money(left)} will remain to be paid.`}</Text> : null}
          <MenuField label="Paid by" value={method} z={20} actions={PAYMENT_METHODS.map((m) => ({ label: m, onPress: () => setMethod(m) }))} />
          <DateField label="Date" value={fromDay(date)} onChange={(d) => setDate(dayKey(d))} />
          <Button onPress={save}>Save payment</Button>
        </>
      )}
    </Page>
  );
}
