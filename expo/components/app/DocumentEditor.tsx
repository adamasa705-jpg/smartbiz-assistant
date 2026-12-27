import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { DateField, HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/language";
import { success } from "@/lib/haptics";
import { addDays, dayKey, fromDay, nextNumber, parseAmount } from "@/lib/ledger";
import { actions, newId, today, useData } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import type { Invoice, LineItem, Quote } from "@/lib/types";

import { Field, MenuField, Page, TotalsBlock } from "./ui";

type Draft = { id: string; description: string; quantity: string; unitPrice: string };
const blank = (): Draft => ({ id: newId(), description: "", quantity: "1", unitPrice: "" });

/** The form behind both invoices and quotations: customer, dates, lines, tax and discount, with live totals. */
export function DocumentEditor({ kind, id, customerId: presetCustomer }: { kind: "invoice" | "quote"; id?: string; customerId?: string }) {
  const tr = useT();
  const data = useData();
  const c = useThemeColors();
  const toast = useToast();
  const list: (Invoice | Quote)[] = kind === "invoice" ? data.invoices : data.quotes;
  const existing = id ? list.find((d) => d.id === id) : undefined;
  // A new one starts from last time's tax rate.
  const last = list[0];

  const [customerId, setCustomerId] = useState(existing?.customerId ?? presetCustomer ?? "");
  const [issue, setIssue] = useState(existing?.issueDate ?? today());
  const [due, setDue] = useState(existing?.dueDate ?? addDays(today(), kind === "invoice" ? 14 : 30));
  const [items, setItems] = useState<Draft[]>(
    existing ? existing.items.map((i) => ({ id: i.id, description: i.description, quantity: String(i.quantity), unitPrice: String(i.unitPrice) })) : [blank()],
  );
  const [tax, setTax] = useState(String(existing?.taxRate ?? last?.taxRate ?? 0));
  const [discount, setDiscount] = useState(String(existing?.discountRate ?? 0));
  const [error, setError] = useState("");

  const customer = data.customers.find((x) => x.id === customerId);
  const clean: LineItem[] = items
    .filter((i) => i.description.trim())
    .map((i) => ({ id: i.id, description: i.description.trim(), quantity: parseAmount(i.quantity) ?? 0, unitPrice: parseAmount(i.unitPrice) ?? 0 }));
  const taxRate = Math.min(100, Math.max(0, parseAmount(tax) ?? 0));
  const discountRate = Math.min(100, Math.max(0, parseAmount(discount) ?? 0));

  const patch = (itemId: string, part: Partial<Draft>) => setItems((all) => all.map((i) => (i.id === itemId ? { ...i, ...part } : i)));

  function save() {
    if (!customer) return setError(tr("Choose a customer first."));
    if (clean.length === 0) return setError(tr("Add at least one item with a description."));
    const base = {
      id: existing?.id ?? newId(),
      number: existing?.number ?? nextNumber(kind === "invoice" ? "INV" : "QUO", list),
      customerId,
      issueDate: issue,
      dueDate: due,
      items: clean,
      taxRate,
      discountRate,
    };
    if (kind === "invoice") actions.saveInvoice({ ...(existing as Invoice | undefined), ...base });
    else actions.saveQuote({ status: "pending", ...(existing as Quote | undefined), ...base });
    success();
    toast.show({ message: tr(kind === "invoice" ? "Invoice {number} saved" : "Quotation {number} saved", { number: base.number }), symbol: "checkmark.circle" });
    router.back();
  }

  return (
    <Page>
      <HeaderActions actions={[{ icon: "xmark", label: tr("Close"), onPress: () => router.back() }]} />
      {data.customers.length === 0 ? (
        <Button variant="tinted" onPress={() => router.push("/customer/edit")}>
          {tr("Add your first customer")}
        </Button>
      ) : (
        <MenuField
          label={tr("Customer")}
          value={customer?.name ?? tr("Choose")}
          z={30}
          actions={[...data.customers]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((x) => ({ label: x.name, onPress: () => (setCustomerId(x.id), setError("")) }))}
        />
      )}
      <View>
        <DateField label={tr("Date")} value={fromDay(issue)} onChange={(d) => setIssue(dayKey(d))} />
        <DateField label={tr(kind === "invoice" ? "Due" : "Valid until")} value={fromDay(due)} onChange={(d) => setDue(dayKey(d))} />
      </View>

      <Text accessibilityRole="header" className="mt-inset text-[22px] font-bold text-foreground">
        {tr("Items")}
      </Text>
      {items.map((item, index) => (
        <View key={item.id} className="gap-stack rounded-hero bg-card p-inset">
          <View className="flex-row items-center gap-stack">
            <Input
              className="flex-1 bg-background"
              accessibilityLabel={tr("Item {n} description", { n: index + 1 })}
              placeholder={tr("Product or service")}
              value={item.description}
              onChangeText={(description) => (patch(item.id, { description }), setError(""))}
            />
            {items.length > 1 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={tr("Remove item {n}", { n: index + 1 })}
                onPress={() => setItems((all) => all.filter((i) => i.id !== item.id))}
                className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
              >
                <SymbolView {...symbolProps("minus.circle")} size={22} tintColor={c.destructive} />
              </Pressable>
            ) : null}
          </View>
          <View className="flex-row gap-stack">
            <Field className="w-[88px]" inputClassName="bg-background" label={tr("Quantity")} keyboardType="decimal-pad" value={item.quantity} onChangeText={(quantity) => patch(item.id, { quantity })} />
            <Field className="flex-1" inputClassName="bg-background" label={tr("Unit price")} keyboardType="decimal-pad" placeholder="0" value={item.unitPrice} onChangeText={(unitPrice) => patch(item.id, { unitPrice })} />
          </View>
        </View>
      ))}
      <Button variant="tinted" onPress={() => setItems((all) => [...all, blank()])}>
        {tr("Add another item")}
      </Button>

      <View className="mt-inset flex-row gap-item">
        <Field className="flex-1" label={tr("Discount %")} keyboardType="decimal-pad" value={discount} onChangeText={setDiscount} />
        <Field className="flex-1" label={tr("Tax %")} keyboardType="decimal-pad" value={tax} onChangeText={setTax} />
      </View>
      <TotalsBlock items={clean} taxRate={taxRate} discountRate={discountRate} />

      {error ? <Text className="text-[15px] text-destructive">{error}</Text> : null}
      <Button onPress={save}>{tr(kind === "invoice" ? "Save invoice" : "Save quotation")}</Button>
    </Page>
  );
}
