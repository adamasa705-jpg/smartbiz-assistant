/** Days are local calendar days written "YYYY-MM-DD", so they sort and compare as text. */
export type Day = string;

export type Customer = { id: string; name: string; email: string; phone: string; address: string };
export type LineItem = { id: string; description: string; quantity: number; unitPrice: number };

export type Invoice = {
  id: string;
  number: string;
  customerId: string;
  issueDate: Day;
  dueDate: Day;
  items: LineItem[];
  /** Percent, applied after the discount. */
  taxRate: number;
  /** Percent of the subtotal. */
  discountRate: number;
  quoteId?: string;
};

export type QuoteStatus = "pending" | "accepted" | "rejected";
export type Quote = {
  id: string;
  number: string;
  customerId: string;
  issueDate: Day;
  /** The day the offer runs out. */
  dueDate: Day;
  items: LineItem[];
  taxRate: number;
  discountRate: number;
  status: QuoteStatus;
  invoiceId?: string;
};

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
  /** True while the example entries are still in the lists. */
  demo: boolean;
};
