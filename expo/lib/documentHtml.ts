import { getLang, tr } from "./i18n";
import { money, shortDate, totals } from "./ledger";
import type { Business, Customer, Invoice, Quote } from "./types";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const lines = (s: string) => esc(s).replace(/\n/g, "<br/>");

/** The printable page for an invoice or a quotation; the PDF is made from it. */
export function documentHtml(kind: "Invoice" | "Quotation", doc: Invoice | Quote, customer: Customer | undefined, business: Business, paid = 0): string {
  const t = totals(doc);
  const rows = doc.items
    .map(
      (i) =>
        `<tr><td>${esc(i.description)}</td><td class="n">${i.quantity}</td><td class="n">${money(i.unitPrice)}</td><td class="n">${money(i.quantity * i.unitPrice)}</td></tr>`,
    )
    .join("");
  const sum = (label: string, value: string, cls = "") => `<tr class="${cls}"><td>${label}</td><td class="n">${value}</td></tr>`;
  return `<!doctype html><html lang="${getLang()}"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(doc.number)}</title>
<style>
  @page { margin: 18mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Helvetica Neue", Roboto, Arial, sans-serif; color: #0b1b3f; font-size: 12px; line-height: 1.5; margin: 0; padding: 24px; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #2447d6; padding-bottom: 16px; }
  h1 { font-size: 28px; margin: 0; color: #2447d6; letter-spacing: -0.5px; }
  .biz { font-size: 16px; font-weight: 700; }
  .muted { color: #54607a; }
  .meta { display: flex; justify-content: space-between; margin: 24px 0; }
  .label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.6px; color: #54607a; margin-bottom: 2px; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.6px; color: #54607a; border-bottom: 1px solid #e2e6ee; padding: 8px 0; }
  td { padding: 10px 0; border-bottom: 1px solid #e2e6ee; vertical-align: top; }
  .n { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .sums { width: 46%; margin-left: auto; margin-top: 12px; }
  .sums td { border: 0; padding: 4px 0; }
  .sums .total td { font-size: 15px; font-weight: 700; border-top: 2px solid #0b1b3f; padding-top: 8px; }
  .sums .due td { color: #2447d6; font-weight: 700; }
  .foot { margin-top: 40px; color: #54607a; font-size: 11px; }
</style></head><body>
  <div class="top">
    <div><div class="biz">${esc(tr(business.name))}</div><div class="muted">${lines([business.address, business.email, business.phone].filter(Boolean).join("\n"))}</div></div>
    <div style="text-align:right"><h1>${tr(kind)}</h1><div class="muted">${esc(doc.number)}</div></div>
  </div>
  <div class="meta">
    <div><div class="label">${tr(kind === "Invoice" ? "Billed to" : "Prepared for")}</div><strong>${esc(customer?.name ?? tr("Customer"))}</strong><div class="muted">${lines([customer?.address, customer?.email, customer?.phone].filter(Boolean).join("\n"))}</div></div>
    <div style="text-align:right"><div class="label">${tr("Date")}</div>${shortDate(doc.issueDate)}<div class="label" style="margin-top:8px">${tr(kind === "Invoice" ? "Due" : "Valid until")}</div>${shortDate(doc.dueDate)}</div>
  </div>
  <table><thead><tr><th>${tr("Description")}</th><th class="n">${tr("Qty")}</th><th class="n">${tr("Price")}</th><th class="n">${tr("Amount")}</th></tr></thead><tbody>${rows}</tbody></table>
  <table class="sums">
    ${sum(tr("Subtotal"), money(t.subtotal))}
    ${doc.discountRate ? sum(tr("Discount ({rate}%)", { rate: doc.discountRate }), `-${money(t.discount)}`) : ""}
    ${doc.taxRate ? sum(tr("Tax ({rate}%)", { rate: doc.taxRate }), money(t.tax)) : ""}
    ${sum(tr("Total"), money(t.total), "total")}
    ${kind === "Invoice" && paid > 0 ? sum(tr("Paid"), `-${money(paid)}`) + sum(tr("Balance due"), money(Math.max(0, t.total - paid)), "due") : ""}
  </table>
  <div class="foot">${tr(kind === "Invoice" ? "Thank you for your business." : "This quotation is valid until the date shown above.")}</div>
</body></html>`;
}
