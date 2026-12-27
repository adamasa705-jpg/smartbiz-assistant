# SmartBiz Assistant

- The product is a phone app (Expo) under `expo/`; there is no web app yet. Why: the owner asked for an iPhone and Android app.
- Business rules (totals, invoice status, periods, quote-to-invoice) live as pure functions in `expo/lib/ledger.ts`, tested with `bun test lib` from `expo/`. Why: screens stay thin and the maths is checked once.
- All data goes through `expo/lib/store.ts` (`useData`, `actions`); screens never touch storage directly. It saves on the device for now. Why: a real backend with accounts can replace the store without rewriting screens.
- Currency, locale and free-plan allowance are constants in `expo/lib/config.ts`; format amounts only with `money`/`amountText`. Why: one place to change them.
- Invoices and quotations share `components/app/DocumentEditor.tsx` and `lib/documentHtml.ts` (the PDF page). Why: they are the same document with different states.
- PDF export goes through `expo/lib/pdf.ts` (phone) and `pdf.web.ts` (browser); `expo-print` is loaded behind a native-module check. Why: older builds of the app lack it.
