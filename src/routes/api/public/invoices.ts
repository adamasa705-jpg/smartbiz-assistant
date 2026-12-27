import { createFileRoute } from "@tanstack/react-router";

import { Invoice } from "@/lib/api-schemas/business";
import { apiHandlers, apiPut } from "@/lib/api-route";
import { INVOICE_COLUMNS, toInvoice } from "@/lib/business-rows.server";

export const Route = createFileRoute("/api/public/invoices")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "saveInvoice",
        input: Invoice,
        output: Invoice,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("invoices")
            .upsert(
              {
                id: input.id,
                user_id: userId,
                number: input.number,
                customer_id: input.customerId,
                issue_date: input.issueDate,
                due_date: input.dueDate,
                items: input.items,
                tax_rate: input.taxRate,
                discount_rate: input.discountRate,
                quote_id: input.quoteId,
              },
              { onConflict: "id" },
            )
            .select(INVOICE_COLUMNS)
            .single();
          if (error) throw error;
          return toInvoice(data);
        },
      }),
    ),
  },
});
