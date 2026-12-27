import type { PostgrestError } from "@supabase/supabase-js";

import { LineItems } from "./api-schemas/business";

const PAGE = 1000;

/** Reads every row of a list, a page at a time, because one answer holds at most 1,000 rows. */
export async function readAll<Row>(
  page: (from: number, to: number) => PromiseLike<{ data: Row[] | null; error: PostgrestError | null }>,
): Promise<Row[]> {
  const rows: Row[] = [];
  for (;;) {
    const { data, error } = await page(rows.length, rows.length + PAGE - 1);
    if (error) throw error;
    if (!data || data.length === 0) return rows;
    rows.push(...data);
  }
}

export const toCustomer = (r: { id: string; name: string; email: string; phone: string; address: string }) => ({
  id: r.id,
  name: r.name,
  email: r.email,
  phone: r.phone,
  address: r.address,
});

type DocumentRow = {
  id: string;
  number: string;
  customer_id: string;
  issue_date: string;
  due_date: string;
  items: unknown;
  tax_rate: number;
  discount_rate: number;
};
const toDocument = (r: DocumentRow) => ({
  id: r.id,
  number: r.number,
  customerId: r.customer_id,
  issueDate: r.issue_date,
  dueDate: r.due_date,
  items: LineItems.parse(r.items),
  taxRate: r.tax_rate,
  discountRate: r.discount_rate,
});
export const toInvoice = (r: DocumentRow & { quote_id: string | null }) => ({ ...toDocument(r), quoteId: r.quote_id });
export const toQuote = (r: DocumentRow & { status: string; invoice_id: string | null }) => ({
  ...toDocument(r),
  status: r.status as "pending" | "accepted" | "rejected",
  invoiceId: r.invoice_id,
});
export const toExpense = (r: { id: string; category: string; amount: number; date: string; description: string }) => ({
  id: r.id,
  category: r.category,
  amount: r.amount,
  date: r.date,
  description: r.description,
});
export const toPayment = (r: { id: string; invoice_id: string; amount: number; date: string; method: string }) => ({
  id: r.id,
  invoiceId: r.invoice_id,
  amount: r.amount,
  date: r.date,
  method: r.method,
});

export const CUSTOMER_COLUMNS = "id, name, email, phone, address";
export const INVOICE_COLUMNS = "id, number, customer_id, issue_date, due_date, items, tax_rate, discount_rate, quote_id";
export const QUOTE_COLUMNS = "id, number, customer_id, issue_date, due_date, items, tax_rate, discount_rate, status, invoice_id";
export const EXPENSE_COLUMNS = "id, category, amount, date, description";
export const PAYMENT_COLUMNS = "id, invoice_id, amount, date, method";
