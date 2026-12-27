import { z } from "zod/v4";

// Shapes the phone app sends and receives. Days are calendar days written "YYYY-MM-DD".
export const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const short = z.string().trim().max(200);
const long = z.string().trim().max(2000);
const rate = z.number().min(0).max(100);

export const LineItem = z.object({
  id: z.string().min(1).max(64),
  description: long,
  quantity: z.number().min(0).max(1_000_000),
  unitPrice: z.number().min(0).max(1_000_000_000_000),
});
export const LineItems = z.array(LineItem).max(200);

export const Business = z.object({
  name: short,
  email: short,
  phone: short,
  address: long,
  categories: z.array(z.string().trim().min(1).max(60)).max(100),
});

export const Customer = z.object({ id: z.uuid(), name: short.min(1), email: short, phone: short, address: long });

export const Invoice = z.object({
  id: z.uuid(),
  number: z.string().trim().min(1).max(40),
  customerId: z.uuid(),
  issueDate: Day,
  dueDate: Day,
  items: LineItems,
  taxRate: rate,
  discountRate: rate,
  quoteId: z.uuid().nullable(),
});

export const QuoteStatus = z.enum(["pending", "accepted", "rejected"]);
export const Quote = z.object({
  id: z.uuid(),
  number: z.string().trim().min(1).max(40),
  customerId: z.uuid(),
  issueDate: Day,
  dueDate: Day,
  items: LineItems,
  taxRate: rate,
  discountRate: rate,
  status: QuoteStatus,
  invoiceId: z.uuid().nullable(),
});

const amount = z.number().positive().max(1_000_000_000_000);
export const Expense = z.object({ id: z.uuid(), category: z.string().trim().min(1).max(60), amount, date: Day, description: long });
export const Payment = z.object({ id: z.uuid(), invoiceId: z.uuid(), amount, date: Day, method: short });

export const IdInput = z.object({ id: z.uuid() });
export const Deleted = z.object({ deleted: z.literal(true) });
