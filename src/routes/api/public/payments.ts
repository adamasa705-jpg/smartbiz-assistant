import { createFileRoute } from "@tanstack/react-router";

import { Payment } from "@/lib/api-schemas/business";
import { apiHandlers, apiPut } from "@/lib/api-route";
import { PAYMENT_COLUMNS, toPayment } from "@/lib/business-rows.server";

export const Route = createFileRoute("/api/public/payments")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "savePayment",
        input: Payment,
        output: Payment,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("payments")
            .upsert(
              { id: input.id, user_id: userId, invoice_id: input.invoiceId, amount: input.amount, date: input.date, method: input.method },
              { onConflict: "id" },
            )
            .select(PAYMENT_COLUMNS)
            .single();
          if (error) throw error;
          return toPayment(data);
        },
      }),
    ),
  },
});
