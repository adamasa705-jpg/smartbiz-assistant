/** Days are local calendar days written "YYYY-MM-DD", so they sort and compare as text. */
export type Day = string;

export type Customer = { id: string; name: string; email: string; phone: string; address: string };
export type LineItem = { id: string; description: string; quantity: number; unitPrice: number };

type Document = {
  id: string;
  number: string;
  customerId: string;
  issueDate: Day;
  /** For a quotation, the day the offer runs out. */
  dueDate: Day;
  items: LineItem[];
  /** Percent, applied after the discount. */
  taxRate: number;
  /** Percent of the subtotal. */
  discountRate: number;
};
export type Invoice = Document & { quoteId: string | null };
export type QuoteStatus = "pending" | "accepted" | "rejected";
export type Quote = Document & { status: QuoteStatus; invoiceId: string | null };

export type Expense = { id: string; category: string; amount: number; date: Day; description: string };
export type Payment = { id: string; invoiceId: string; amount: number; date: Day; method: string };
export type Business = { name: string; email: string; phone: string; address: string };

export type Data = {
  business: Business;
  customers: Customer[];
  invoices: Invoice[];
  quotes: Quote[];
  expenses: Expense[];
  payments: Payment[];
  categories: string[];
};
