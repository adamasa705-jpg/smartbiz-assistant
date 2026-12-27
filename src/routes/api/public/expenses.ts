import { createFileRoute } from "@tanstack/react-router";

import { Expense } from "@/lib/api-schemas/business";
import { apiHandlers, apiPut } from "@/lib/api-route";
import { EXPENSE_COLUMNS, toExpense } from "@/lib/business-rows.server";

export const Route = createFileRoute("/api/public/expenses")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "saveExpense",
        input: Expense,
        output: Expense,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("expenses")
            .upsert({ user_id: userId, ...input }, { onConflict: "id" })
            .select(EXPENSE_COLUMNS)
            .single();
          if (error) throw error;
          return toExpense(data);
        },
      }),
    ),
  },
});
