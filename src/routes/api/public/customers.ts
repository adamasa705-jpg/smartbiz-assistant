import { createFileRoute } from "@tanstack/react-router";

import { Customer } from "@/lib/api-schemas/business";
import { apiHandlers, apiPut } from "@/lib/api-route";
import { CUSTOMER_COLUMNS, toCustomer } from "@/lib/business-rows.server";

export const Route = createFileRoute("/api/public/customers")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "saveCustomer",
        input: Customer,
        output: Customer,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("customers")
            .upsert({ user_id: userId, ...input }, { onConflict: "id" })
            .select(CUSTOMER_COLUMNS)
            .single();
          if (error) throw error;
          return toCustomer(data);
        },
      }),
    ),
  },
});
