import { tr } from "@/lib/i18n";
import { documentHtml } from "@/lib/documentHtml";
import { sharePdf } from "@/lib/pdf";
import { paidFor } from "@/lib/ledger";
import { getData } from "@/lib/store";
import type { Invoice, Quote } from "@/lib/types";

/** Makes and shares the PDF of an invoice or quotation. Returns a line to show when it could not. */
export async function exportDocument(kind: "Invoice" | "Quotation", doc: Invoice | Quote): Promise<string | null> {
  const data = getData();
  const customer = data.customers.find((c) => c.id === doc.customerId);
  const paid = kind === "Invoice" ? paidFor(doc.id, data.payments) : 0;
  try {
    const done = await sharePdf(documentHtml(kind, doc, customer, data.business, paid), `${tr(kind)} ${doc.number}`);
    return done ? null : tr("PDF needs the latest version of the app");
  } catch {
    return tr("The PDF could not be made. Try again.");
  }
}
