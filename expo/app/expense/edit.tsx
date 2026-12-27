import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { Field, MenuField, Page } from "@/components/app/ui";
import { DateField, HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { CURRENCY_LABEL } from "@/lib/config";
import { success } from "@/lib/haptics";
import { dayKey, fromDay, parseAmount } from "@/lib/ledger";
import { actions, newId, today, useData } from "@/lib/store";

export default function EditExpense() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const data = useData();
  const toast = useToast();
  const existing = id ? data.expenses.find((e) => e.id === id) : undefined;
  const [amount, setAmount] = useState(existing ? String(existing.amount) : "");
  const [description, setDescription] = useState(existing?.description ?? "");
  // A new expense starts in the category used last.
  const [category, setCategory] = useState(existing?.category ?? data.expenses[0]?.category ?? data.categories[0] ?? "Other");
  const [adding, setAdding] = useState(false);
  const [custom, setCustom] = useState("");
  const [date, setDate] = useState(existing?.date ?? today());
  const [error, setError] = useState("");

  function save() {
    const value = parseAmount(amount);
    if (value === null || value <= 0) return setError("Enter how much was spent.");
    const chosen = adding ? custom.trim() : category;
    if (!chosen) return setError("Name the new category.");
    actions.saveExpense({ id: existing?.id ?? newId(), amount: value, description: description.trim(), category: chosen, date });
    success();
    toast.show({ message: "Expense saved", symbol: "checkmark.circle" });
    router.back();
  }
  function remove() {
    if (!existing) return;
    const undo = actions.deleteExpense(existing.id);
    router.back();
    toast.show({ message: "Expense deleted", action: { label: "Undo", onPress: undo } });
  }

  return (
    <Page>
      <HeaderActions actions={[{ icon: "xmark", label: "Close", onPress: () => router.back() }]} />
      <Field
        label={`Amount (${CURRENCY_LABEL})`}
        value={amount}
        onChangeText={(t) => (setAmount(t), setError(""))}
        keyboardType="decimal-pad"
        placeholder="0"
        autoFocus={!existing}
        error={error}
      />
      <Field label="What was it for?" value={description} onChangeText={setDescription} placeholder="Taxi to client, printer ink" />
      <MenuField
        label="Category"
        value={adding ? "New category" : category}
        actions={[
          ...data.categories.map((name) => ({ label: name, onPress: () => (setCategory(name), setAdding(false)) })),
          { label: "New category", onPress: () => setAdding(true) },
        ]}
      />
      {adding ? <Field label="New category name" value={custom} onChangeText={(t) => (setCustom(t), setError(""))} autoCapitalize="sentences" /> : null}
      <DateField label="Date" value={fromDay(date)} onChange={(d) => setDate(dayKey(d))} />
      <Button onPress={save}>Save expense</Button>
      {existing ? (
        <Button variant="ghost" onPress={remove}>
          Delete expense
        </Button>
      ) : null}
    </Page>
  );
}
