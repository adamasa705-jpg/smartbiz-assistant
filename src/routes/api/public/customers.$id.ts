import { createFileRoute } from "@tanstack/react-router";

import { Deleted, IdInput } from "@/lib/api-schemas/business";
import { apiDelete, apiHandlers } from "@/lib/api-route";

// The customer's invoices, quotations and payments go with them.
export const Route = createFileRoute("/api/public/customers/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteCustomer",
        input: IdInput,
        output: Deleted,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("customers").delete().eq("id", input.id);
          if (error) throw error;
          return { deleted: true as const };
        },
      }),
    ),
  },
});
