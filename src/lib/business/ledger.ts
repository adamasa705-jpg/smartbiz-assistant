import { CURRENCY_DECIMALS, CURRENCY_LABEL } from "../config";
import { locale } from "../i18n";
import type { Data, Day, Invoice, LineItem, Payment, Quote } from "./types";

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

const two = (n: number) => String(n).padStart(2, "0");
export const dayKey = (d: Date): Day => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
export function fromDay(day: Day): Date {
  const [y = 1970, m = 1, d = 1] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(day: Day, days: number): Day {
  const d = fromDay(day);
  d.setDate(d.getDate() + days);
  return dayKey(d);
}

/** The figure alone, in groups of three as it is said: "1 250 000". */
export function amountText(amount: number): string {
  const fixed = Math.abs(amount).toFixed(CURRENCY_DECIMALS);
  const [whole = "0", cents] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return (amount < 0 && Number(fixed) !== 0 ? "-" : "") + grouped + (cents ? `.${cents}` : "");
}
export function money(amount: number): string {
  return `${amountText(amount)}\u00a0${CURRENCY_LABEL}`;
}
/** For chart axes: "1.2M", "450k". */
export function compactMoney(amount: number): string {
  const a = Math.abs(amount);
  if (a >= 1_000_000) return `${(amount / 1_000_000).toFixed(a >= 10_000_000 ? 0 : 1)}M`;
  if (a >= 1_000) return `${Math.round(amount / 1_000)}k`;
  return String(Math.round(amount));
}
export function shortDate(day: Day): string {
  return fromDay(day).toLocaleDateString(locale(), { month: "short", day: "numeric", year: "numeric" });
}

/** Reads an amount the way people type it: "1 234,50", "1,234.50", "$40". Null when it is not a number. */
export function parseAmount(text: string): number | null {
  let t = text.replace(/[^\d.,-]/g, "");
  if (!/\d/.test(t)) return null;
  const comma = t.lastIndexOf(",");
  const dot = t.lastIndexOf(".");
  if (comma >= 0 && dot >= 0) {
    t = comma > dot ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  } else if (comma >= 0) {
    t = /,\d{1,2}$/.test(t) ? t.replace(",", ".") : t.replace(/,/g, "");
  } else if (CURRENCY_DECIMALS === 0 && /\.\d{3}$/.test(t)) {
    // "150.000" in a currency without cents is a hundred and fifty thousand.
    t = t.replace(/\./g, "");
  }
  const n = Number(t);
  return Number.isFinite(n) ? round2(n) : null;
}

type Priced = { items: LineItem[]; taxRate: number; discountRate: number };

/** The discount comes off the subtotal first; tax is charged on what is left. */
export function totals(doc: Priced) {
  const subtotal = round2(doc.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0));
  const discount = round2((subtotal * doc.discountRate) / 100);
  const tax = round2(((subtotal - discount) * doc.taxRate) / 100);
  return { subtotal, discount, tax, total: round2(subtotal - discount + tax) };
}

export function paidFor(invoiceId: string, payments: Payment[]): number {
  return round2(payments.filter((p) => p.invoiceId === invoiceId).reduce((sum, p) => sum + p.amount, 0));
}

export type InvoiceStatus = "paid" | "partial" | "overdue" | "unpaid";

/** Paid in full wins; otherwise an invoice past its due day is overdue, even when part of it was paid. */
export function invoiceStatus(invoice: Invoice, paid: number, today: Day): InvoiceStatus {
  if (paid >= totals(invoice).total - 0.005) return "paid";
  if (invoice.dueDate < today) return "overdue";
  return paid > 0 ? "partial" : "unpaid";
}

export type InvoiceLine = { invoice: Invoice; total: number; paid: number; balance: number; status: InvoiceStatus };

export function invoiceLines(data: Data, today: Day): InvoiceLine[] {
  return data.invoices
    .map((invoice) => {
      const total = totals(invoice).total;
      const paid = paidFor(invoice.id, data.payments);
      return { invoice, total, paid, balance: round2(Math.max(0, total - paid)), status: invoiceStatus(invoice, paid, today) };
    })
    .sort((a, b) => (a.invoice.issueDate < b.invoice.issueDate ? 1 : a.invoice.issueDate > b.invoice.issueDate ? -1 : b.invoice.number.localeCompare(a.invoice.number)));
}

export function outstanding(data: Data, today: Day) {
  const open = invoiceLines(data, today).filter((l) => l.status !== "paid");
  return {
    total: round2(open.reduce((sum, l) => sum + l.balance, 0)),
    count: open.length,
    overdue: open.filter((l) => l.status === "overdue").length,
  };
}

export type Transaction = {
  id: string;
  kind: "in" | "out";
  date: Day;
  amount: number;
  title: string;
  category: string;
  invoiceId?: string;
  expenseId?: string;
  method?: string;
};

export const PAYMENT_CATEGORY = "Invoice payments";

/** Every payment received and every expense, newest first. */
export function transactions(data: Data): Transaction[] {
  const customerOf = new Map(data.customers.map((c) => [c.id, c.name]));
  const invoiceOf = new Map(data.invoices.map((i) => [i.id, i]));
  const incoming: Transaction[] = data.payments.map((p) => {
    const invoice = invoiceOf.get(p.invoiceId);
    return {
      id: `p-${p.id}`,
      kind: "in",
      date: p.date,
      amount: p.amount,
      title: (invoice && customerOf.get(invoice.customerId)) || "Payment",
      category: PAYMENT_CATEGORY,
      invoiceId: p.invoiceId,
    };
  });
  const outgoing: Transaction[] = data.expenses.map((e) => ({
    id: `e-${e.id}`,
    kind: "out",
    date: e.date,
    amount: e.amount,
    title: e.description || e.category,
    category: e.category,
    expenseId: e.id,
  }));
  return [...incoming, ...outgoing].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export type Period = "month" | "year" | "all";

/** The first day a period covers; "" for all time. */
export function periodStart(period: Period, now: Date): Day {
  if (period === "month") return dayKey(new Date(now.getFullYear(), now.getMonth(), 1));
  if (period === "year") return dayKey(new Date(now.getFullYear(), 0, 1));
  return "";
}

/** Revenue is money actually received; profit is revenue less expenses. */
export function periodSums(data: Data, from: Day) {
  const revenue = round2(data.payments.filter((p) => p.date >= from).reduce((s, p) => s + p.amount, 0));
  const expenses = round2(data.expenses.filter((e) => e.date >= from).reduce((s, e) => s + e.amount, 0));
  return { revenue, expenses, profit: round2(revenue - expenses) };
}

export type MonthPoint = { key: string; label: string; long: string; revenue: number; expenses: number };

export function monthSeries(data: Data, months: number, now: Date): MonthPoint[] {
  const out: MonthPoint[] = [];
  for (let back = months - 1; back >= 0; back--) {
    const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
    const key = dayKey(d).slice(0, 7);
    out.push({
      key,
      label: d.toLocaleDateString(locale(), { month: "short" }),
      long: d.toLocaleDateString(locale(), { month: "long", year: "numeric" }),
      revenue: round2(data.payments.filter((p) => p.date.startsWith(key)).reduce((s, p) => s + p.amount, 0)),
      expenses: round2(data.expenses.filter((e) => e.date.startsWith(key)).reduce((s, e) => s + e.amount, 0)),
    });
  }
  return out;
}

export function nextNumber(prefix: string, used: { number: string }[]): string {
  const highest = used.reduce((max, d) => Math.max(max, Number(d.number.replace(/\D/g, "")) || 0), 0);
  return `${prefix}-${String(highest + 1).padStart(4, "0")}`;
}

/** An accepted quotation becomes an invoice with the same customer, lines, tax and discount. */
export function quoteToInvoice(quote: Quote, id: string, number: string, today: Day): Invoice {
  return {
    id,
    number,
    customerId: quote.customerId,
    issueDate: today,
    dueDate: addDays(today, 14),
    items: quote.items.map((i) => ({ ...i })),
    taxRate: quote.taxRate,
    discountRate: quote.discountRate,
    quoteId: quote.id,
  };
}

export function invoicesThisMonth(invoices: Invoice[], now: Date): number {
  const key = dayKey(now).slice(0, 7);
  return invoices.filter((i) => i.issueDate.startsWith(key)).length;
}
