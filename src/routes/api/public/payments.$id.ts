import { createFileRoute } from "@tanstack/react-router";

import { Deleted, IdInput } from "@/lib/api-schemas/business";
import { apiDelete, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/payments/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deletePayment",
        input: IdInput,
        output: Deleted,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("payments").delete().eq("id", input.id);
          if (error) throw error;
          return { deleted: true as const };
        },
      }),
    ),
  },
});
