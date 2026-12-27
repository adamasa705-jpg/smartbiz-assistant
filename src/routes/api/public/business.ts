import { createFileRoute } from "@tanstack/react-router";

import { Business } from "@/lib/api-schemas/business";
import { apiHandlers, apiPut } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/business")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "saveBusiness",
        input: Business,
        output: Business,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("businesses")
            .upsert({ user_id: userId, ...input }, { onConflict: "user_id" })
            .select("name, email, phone, address, categories")
            .single();
          if (error) throw error;
          return data;
        },
      }),
    ),
  },
});
