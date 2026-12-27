import { createFileRoute } from "@tanstack/react-router";

import { Deleted, IdInput } from "@/lib/api-schemas/business";
import { apiDelete, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/expenses/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteExpense",
        input: IdInput,
        output: Deleted,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("expenses").delete().eq("id", input.id);
          if (error) throw error;
          return { deleted: true as const };
        },
      }),
    ),
  },
});
