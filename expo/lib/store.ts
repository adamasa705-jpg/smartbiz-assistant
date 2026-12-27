import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { dayKey, nextNumber, quoteToInvoice } from "./ledger";
import { buildSeed } from "./seed";
import type { Business, Customer, Data, Expense, Invoice, Payment, Quote, QuoteStatus } from "./types";

// Everything lives on this phone for now. When accounts arrive, these actions become calls to the server
// and the screens stay as they are.
const KEY = "smartbiz.data.v1";

let state: Data = buildSeed();
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  for (const notify of listeners) notify();
}
function set(next: Data) {
  state = next;
  emit();
  if (hydrated) AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (raw) {
      try {
        state = { ...state, ...(JSON.parse(raw) as Data) };
        emit();
      } catch {
        // A damaged save falls back to the examples.
      }
    }
  })
  .catch(() => {})
  .finally(() => {
    hydrated = true;
  });

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
const read = () => state;

export function useData(): Data {
  return useSyncExternalStore(subscribe, read, read);
}
export const getData = read;

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const today = () => dayKey(new Date());

type Undo = () => void;
/** Applies a change at once and returns the way back, for an Undo toast. */
function change(fn: (d: Data) => Data): Undo {
  const before = state;
  set(fn(before));
  return () => set(before);
}
function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  return list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];
}

export const actions = {
  saveBusiness: (business: Business) => change((d) => ({ ...d, business })),
  saveCustomer: (customer: Customer) => change((d) => ({ ...d, customers: upsert(d.customers, customer) })),
  /** A customer goes with their invoices, quotations and payments. */
  deleteCustomer: (id: string) =>
    change((d) => {
      const gone = new Set(d.invoices.filter((i) => i.customerId === id).map((i) => i.id));
      return {
        ...d,
        customers: d.customers.filter((c) => c.id !== id),
        invoices: d.invoices.filter((i) => i.customerId !== id),
        quotes: d.quotes.filter((q) => q.customerId !== id),
        payments: d.payments.filter((p) => !gone.has(p.invoiceId)),
      };
    }),
  saveInvoice: (invoice: Invoice) => change((d) => ({ ...d, invoices: upsert(d.invoices, invoice) })),
  deleteInvoice: (id: string) =>
    change((d) => ({
      ...d,
      invoices: d.invoices.filter((i) => i.id !== id),
      payments: d.payments.filter((p) => p.invoiceId !== id),
      quotes: d.quotes.map((q) => (q.invoiceId === id ? { ...q, invoiceId: undefined } : q)),
    })),
  saveQuote: (quote: Quote) => change((d) => ({ ...d, quotes: upsert(d.quotes, quote) })),
  deleteQuote: (id: string) => change((d) => ({ ...d, quotes: d.quotes.filter((q) => q.id !== id) })),
  setQuoteStatus: (id: string, status: QuoteStatus) =>
    change((d) => ({ ...d, quotes: d.quotes.map((q) => (q.id === id ? { ...q, status } : q)) })),
  /** Makes the invoice for an accepted quotation and links the two. Returns the new invoice's id. */
  convertQuote(id: string): string | null {
    const quote = state.quotes.find((q) => q.id === id);
    if (!quote || quote.status !== "accepted" || quote.invoiceId) return null;
    const invoice = quoteToInvoice(quote, newId(), nextNumber("INV", state.invoices), today());
    set({
      ...state,
      invoices: [invoice, ...state.invoices],
      quotes: state.quotes.map((q) => (q.id === id ? { ...q, invoiceId: invoice.id } : q)),
    });
    return invoice.id;
  },
  saveExpense: (expense: Expense) =>
    change((d) => ({
      ...d,
      expenses: upsert(d.expenses, expense),
      categories: d.categories.includes(expense.category) ? d.categories : [...d.categories, expense.category],
    })),
  deleteExpense: (id: string) => change((d) => ({ ...d, expenses: d.expenses.filter((e) => e.id !== id) })),
  addPayment: (payment: Payment) => change((d) => ({ ...d, payments: [payment, ...d.payments] })),
  deletePayment: (id: string) => change((d) => ({ ...d, payments: d.payments.filter((p) => p.id !== id) })),
  clearExamples: () =>
    change((d) => ({ ...d, customers: [], invoices: [], quotes: [], expenses: [], payments: [], demo: false })),
};
