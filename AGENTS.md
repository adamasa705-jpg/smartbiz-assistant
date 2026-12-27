<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

# SmartBiz Assistant

- The product is a phone app (Expo) under `expo/`; the web app at the root is only its backend (Lovable Cloud, operations under `src/routes/api/public/`, shared schemas in `src/lib/api-schemas/`). Why: the owner asked for an iPhone and Android app, and the phone needs a server for accounts.
- Every table carries `user_id` with an owner-only policy, child tables point to their parent through `(user_id, id)`, and ids are UUIDs made on the phone. Why: one account can never read or attach to another's rows, and a new entry shows before the server answers.
- Business rules (totals, invoice status, periods, quote-to-invoice) live as pure functions in `expo/lib/ledger.ts`, tested with `bun test lib` from `expo/`. Why: screens stay thin and the maths is checked once.
- All data goes through `expo/lib/store.ts` (`useData`, `actions`); screens never touch storage or the API directly. The store shows a change at once, then `lib/sync.ts` (`diffData`) turns it into saves and deletes sent through `lib/api.gen.ts`; a failed save re-reads the account. Why: screens and Undo stay simple, and one place owns saving.
- Currency, locale and free-plan allowance are constants in `expo/lib/config.ts`; format amounts only with `money`/`amountText`. Why: one place to change them.
- Invoices and quotations share `components/app/DocumentEditor.tsx` and `lib/documentHtml.ts` (the PDF page). Why: they are the same document with different states.
- PDF export goes through `expo/lib/pdf.ts` (phone) and `pdf.web.ts` (browser); `expo-print` is loaded behind a native-module check. Why: older builds of the app lack it.
