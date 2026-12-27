import { createFileRoute } from "@tanstack/react-router";

import { Deleted, IdInput } from "@/lib/api-schemas/business";
import { apiDelete, apiHandlers } from "@/lib/api-route";

// The invoice's payments go with it.
export const Route = createFileRoute("/api/public/invoices/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteInvoice",
        input: IdInput,
        output: Deleted,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("invoices").delete().eq("id", input.id);
          if (error) throw error;
          return { deleted: true as const };
        },
      }),
    ),
  },
});
