import * as Crypto from "expo-crypto";
import { useSyncExternalStore } from "react";

import { useToast } from "@/components/ui/Toast";

import * as api from "./api.gen";
import { tr } from "./i18n";
import { DEFAULT_BUSINESS_NAME, DEFAULT_CATEGORIES } from "./config";
import { dayKey, nextNumber, quoteToInvoice } from "./ledger";
import { diffData, type SyncOp } from "./sync";
import type { Business, Customer, Data, Expense, Invoice, Payment, Quote, QuoteStatus } from "./types";

// The signed-in account's data lives in Lovable Cloud. Screens read this copy of it; every change shows at once
// and is then saved to the account. A change that cannot be saved is taken back by reading the account again.
const emptyData = (): Data => ({
  business: { name: DEFAULT_BUSINESS_NAME, email: "", phone: "", address: "" },
  customers: [],
  invoices: [],
  quotes: [],
  expenses: [],
  payments: [],
  categories: DEFAULT_CATEGORIES,
});

/** "idle" before sign-in, "loading" on the first read, "failed" when that read did not work. */
export type LoadStatus = "idle" | "loading" | "ready" | "failed";

let state: Data = emptyData();
let status: LoadStatus = "idle";
/** Bumped on sign-out and reload, so answers for an earlier account or an earlier read are dropped. */
let generation = 0;
/** Quotations whose status this version of the app does not know; they are shown but never saved over. */
let frozenQuotes = new Set<string>();
const listeners = new Set<() => void>();

function emit() {
  for (const notify of listeners) notify();
}
function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
const read = () => state;
const readStatus = () => status;

export function useData(): Data {
  return useSyncExternalStore(subscribe, read, read);
}
export function useLoadStatus(): LoadStatus {
  return useSyncExternalStore(subscribe, readStatus, readStatus);
}
export const getData = read;

async function fetchData(): Promise<Data> {
  const d = await api.getBusinessData();
  const frozen = new Set<string>();
  const next: Data = {
    business: d.business
      ? { name: d.business.name || DEFAULT_BUSINESS_NAME, email: d.business.email, phone: d.business.phone, address: d.business.address }
      : emptyData().business,
    categories: d.business?.categories.length ? d.business.categories : DEFAULT_CATEGORIES,
    customers: d.customers,
    invoices: d.invoices.map(({ quoteId, ...rest }) => ({ ...rest, quoteId: quoteId ?? undefined })),
    quotes: d.quotes.map(({ invoiceId, status: s, ...rest }) => {
      if (s === api.UNKNOWN_ENUM_VALUE) frozen.add(rest.id);
      return { ...rest, status: s === api.UNKNOWN_ENUM_VALUE ? "pending" : s, invoiceId: invoiceId ?? undefined };
    }),
    expenses: d.expenses,
    payments: d.payments,
  };
  frozenQuotes = frozen;
  return next;
}

/** Reads the signed-in account's data. Called on sign-in and by Retry. */
export async function loadData(): Promise<void> {
  const mine = ++generation;
  if (status !== "ready") {
    status = "loading";
    emit();
  }
  try {
    const next = await fetchData();
    if (mine !== generation) return;
    state = next;
    status = "ready";
  } catch {
    if (mine !== generation) return;
    if (status !== "ready") status = "failed";
  }
  emit();
}

/** Forgets everything on sign-out, so the next account never sees it. */
export function clearData(): void {
  generation++;
  pending = Promise.resolve();
  frozenQuotes = new Set();
  state = emptyData();
  status = "idle";
  emit();
}

function send(op: SyncOp): Promise<unknown> {
  switch (op.kind) {
    case "business":
      return api.saveBusiness({ ...op.business, categories: op.categories });
    case "saveCustomer":
      return api.saveCustomer(op.item);
    case "saveInvoice":
      return api.saveInvoice({ ...op.item, quoteId: op.item.quoteId ?? null });
    case "saveQuote":
      if (frozenQuotes.has(op.item.id)) return Promise.resolve();
      return api.saveQuote({ ...op.item, invoiceId: op.item.invoiceId ?? null });
    case "savePayment":
      return api.savePayment(op.item);
    case "saveExpense":
      return api.saveExpense(op.item);
    case "deleteCustomer":
      return api.deleteCustomer({ id: op.id });
    case "deleteInvoice":
      return api.deleteInvoice({ id: op.id });
    case "deleteQuote":
      return api.deleteQuote({ id: op.id });
    case "deletePayment":
      return api.deletePayment({ id: op.id });
    case "deleteExpense":
      return api.deleteExpense({ id: op.id });
  }
}

// Changes are saved one after another, in the order they were made.
let pending: Promise<void> = Promise.resolve();
let failing = false;

function save(ops: SyncOp[]) {
  if (!ops.length) return;
  const mine = generation;
  pending = pending.then(async () => {
    if (mine !== generation) return;
    try {
      for (const op of ops) await send(op);
    } catch {
      if (mine !== generation || failing) return;
      failing = true;
      useToast().show({ message: tr("That change could not be saved. Check your connection and try again."), symbol: "exclamationmark.triangle" });
      // Shows what the account really holds; changes waiting behind this one are dropped with it.
      await loadData();
      failing = false;
    }
  });
}

function set(next: Data) {
  const before = state;
  state = next;
  emit();
  if (status === "ready") save(diffData(before, next));
}

export const newId = () => Crypto.randomUUID();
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
};
