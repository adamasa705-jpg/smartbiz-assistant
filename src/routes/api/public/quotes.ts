import { createFileRoute } from "@tanstack/react-router";

import { Quote } from "@/lib/api-schemas/business";
import { apiHandlers, apiPut } from "@/lib/api-route";
import { QUOTE_COLUMNS, toQuote } from "@/lib/business-rows.server";

export const Route = createFileRoute("/api/public/quotes")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "saveQuote",
        input: Quote,
        output: Quote,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("quotes")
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
                status: input.status,
                invoice_id: input.invoiceId,
              },
              { onConflict: "id" },
            )
            .select(QUOTE_COLUMNS)
            .single();
          if (error) throw error;
          return toQuote(data);
        },
      }),
    ),
  },
});
