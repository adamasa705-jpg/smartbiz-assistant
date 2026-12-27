import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Business, Customer, Expense, Invoice, Payment, Quote } from "@/lib/api-schemas/business";
import { apiGet, apiHandlers } from "@/lib/api-route";
import {
  CUSTOMER_COLUMNS,
  EXPENSE_COLUMNS,
  INVOICE_COLUMNS,
  PAYMENT_COLUMNS,
  QUOTE_COLUMNS,
  readAll,
  toCustomer,
  toExpense,
  toInvoice,
  toPayment,
  toQuote,
} from "@/lib/business-rows.server";

// Everything the signed-in account owns, newest first. The phone works its totals out from these lists.
export const Route = createFileRoute("/api/public/data")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getBusinessData",
        output: z.object({
          business: Business.nullable(),
          customers: z.array(Customer),
          invoices: z.array(Invoice),
          quotes: z.array(Quote),
          expenses: z.array(Expense),
          payments: z.array(Payment),
        }),
        handler: async ({ supabase }) => {
          const newest = { ascending: false } as const;
          const [business, customers, invoices, quotes, expenses, payments] = await Promise.all([
            supabase.from("businesses").select("name, email, phone, address, categories").maybeSingle(),
            readAll((from, to) => supabase.from("customers").select(CUSTOMER_COLUMNS).order("created_at", newest).order("id").range(from, to)),
            readAll((from, to) => supabase.from("invoices").select(INVOICE_COLUMNS).order("created_at", newest).order("id").range(from, to)),
            readAll((from, to) => supabase.from("quotes").select(QUOTE_COLUMNS).order("created_at", newest).order("id").range(from, to)),
            readAll((from, to) => supabase.from("expenses").select(EXPENSE_COLUMNS).order("created_at", newest).order("id").range(from, to)),
            readAll((from, to) => supabase.from("payments").select(PAYMENT_COLUMNS).order("created_at", newest).order("id").range(from, to)),
          ]);
          if (business.error) throw business.error;
          return {
            business: business.data,
            customers: customers.map(toCustomer),
            invoices: invoices.map(toInvoice),
            quotes: quotes.map(toQuote),
            expenses: expenses.map(toExpense),
            payments: payments.map(toPayment),
          };
        },
      }),
    ),
  },
});
