import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { Field, MenuField, Page } from "@/components/app/ui";
import { DateField, HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/language";
import { CURRENCY_LABEL } from "@/lib/config";
import { success } from "@/lib/haptics";
import { dayKey, fromDay, parseAmount } from "@/lib/ledger";
import { actions, newId, today, useData } from "@/lib/store";

export default function EditExpense() {
  const tr = useT();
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
    if (value === null || value <= 0) return setError(tr("Enter how much was spent."));
    const chosen = adding ? custom.trim() : category;
    if (!chosen) return setError(tr("Name the new category."));
    actions.saveExpense({ id: existing?.id ?? newId(), amount: value, description: description.trim(), category: chosen, date });
    success();
    toast.show({ message: tr("Expense saved"), symbol: "checkmark.circle" });
    router.back();
  }
  function remove() {
    if (!existing) return;
    const undo = actions.deleteExpense(existing.id);
    router.back();
    toast.show({ message: tr("Expense deleted"), action: { label: tr("Undo"), onPress: undo } });
  }

  return (
    <Page>
      <HeaderActions actions={[{ icon: "xmark", label: tr("Close"), onPress: () => router.back() }]} />
      <Field
        label={tr("Amount ({currency})", { currency: CURRENCY_LABEL })}
        value={amount}
        onChangeText={(t) => (setAmount(t), setError(""))}
        keyboardType="decimal-pad"
        placeholder="0"
        autoFocus={!existing}
        error={error}
      />
      <Field label={tr("What was it for?")} value={description} onChangeText={setDescription} placeholder={tr("Taxi to client, printer ink")} />
      <MenuField
        label={tr("Category")}
        value={tr(adding ? "New category" : category)}
        actions={[
          ...data.categories.map((name) => ({ label: tr(name), onPress: () => (setCategory(name), setAdding(false)) })),
          { label: tr("New category"), onPress: () => setAdding(true) },
        ]}
      />
      {adding ? <Field label={tr("New category name")} value={custom} onChangeText={(t) => (setCustom(t), setError(""))} autoCapitalize="sentences" /> : null}
      <DateField label={tr("Date")} value={fromDay(date)} onChange={(d) => setDate(dayKey(d))} />
      <Button onPress={save}>{tr("Save expense")}</Button>
      {existing ? (
        <Button variant="ghost" onPress={remove}>
          {tr("Delete expense")}
        </Button>
      ) : null}
    </Page>
  );
}
