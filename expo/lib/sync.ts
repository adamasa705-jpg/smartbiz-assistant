import type { Business, Customer, Data, Expense, Invoice, Payment, Quote } from "./types";

/** One change to send to the account's saved data. */
export type SyncOp =
  | { kind: "business"; business: Business; categories: string[] }
  | { kind: "saveCustomer"; item: Customer }
  | { kind: "saveInvoice"; item: Invoice }
  | { kind: "saveQuote"; item: Quote }
  | { kind: "savePayment"; item: Payment }
  | { kind: "saveExpense"; item: Expense }
  | { kind: "deleteCustomer" | "deleteInvoice" | "deleteQuote" | "deletePayment" | "deleteExpense"; id: string };

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

function changes<T extends { id: string }>(before: T[], after: T[]): { saved: T[]; removed: string[] } {
  if (before === after) return { saved: [], removed: [] };
  const old = new Map(before.map((x) => [x.id, x]));
  const kept = new Set(after.map((x) => x.id));
  return {
    saved: after.filter((x) => !same(old.get(x.id), x)),
    removed: before.filter((x) => !kept.has(x.id)).map((x) => x.id),
  };
}

/**
 * What must be saved to turn `before` into `after`. Saves go parents first (a customer before their invoice,
 * an invoice before its payment) and removals children first, so every step is valid on its own.
 */
export function diffData(before: Data, after: Data): SyncOp[] {
  const ops: SyncOp[] = [];
  if (!same(before.business, after.business) || !same(before.categories, after.categories)) {
    ops.push({ kind: "business", business: after.business, categories: after.categories });
  }
  const customers = changes(before.customers, after.customers);
  const invoices = changes(before.invoices, after.invoices);
  const quotes = changes(before.quotes, after.quotes);
  const payments = changes(before.payments, after.payments);
  const expenses = changes(before.expenses, after.expenses);

  for (const item of customers.saved) ops.push({ kind: "saveCustomer", item });
  for (const item of invoices.saved) ops.push({ kind: "saveInvoice", item });
  for (const item of quotes.saved) ops.push({ kind: "saveQuote", item });
  for (const item of payments.saved) ops.push({ kind: "savePayment", item });
  for (const item of expenses.saved) ops.push({ kind: "saveExpense", item });

  for (const id of payments.removed) ops.push({ kind: "deletePayment", id });
  for (const id of quotes.removed) ops.push({ kind: "deleteQuote", id });
  for (const id of invoices.removed) ops.push({ kind: "deleteInvoice", id });
  for (const id of customers.removed) ops.push({ kind: "deleteCustomer", id });
  for (const id of expenses.removed) ops.push({ kind: "deleteExpense", id });
  return ops;
}
