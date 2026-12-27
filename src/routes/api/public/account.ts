import { createFileRoute } from "@tanstack/react-router";

import { Deleted } from "@/lib/api-schemas/business";
import { apiDelete, apiHandlers } from "@/lib/api-route";

// Removes the signed-in account for good: first everything it saved, then the sign-in itself.
export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteAccount",
        output: Deleted,
        handler: async ({ supabase, userId }) => {
          // Customers take their invoices, quotations and payments with them.
          const customers = await supabase.from("customers").delete().eq("user_id", userId);
          if (customers.error) throw customers.error;
          const expenses = await supabase.from("expenses").delete().eq("user_id", userId);
          if (expenses.error) throw expenses.error;
          const business = await supabase.from("businesses").delete().eq("user_id", userId);
          if (business.error) throw business.error;
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { deleted: true as const };
        },
      }),
    ),
  },
});
