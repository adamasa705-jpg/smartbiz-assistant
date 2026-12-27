import { expect, test } from "bun:test";

import { invoiceStatus, money, parseAmount, quoteToInvoice, totals } from "./ledger";
import type { Invoice, Quote } from "./types";

const items = [
  { id: "a", description: "Design", quantity: 2, unitPrice: 100 },
  { id: "b", description: "Hosting", quantity: 1, unitPrice: 50 },
];
const invoice: Invoice = { id: "i", number: "INV-0001", customerId: "c", issueDate: "2026-12-01", dueDate: "2026-12-15", items, taxRate: 20, discountRate: 10 };

test("totals add the lines, take the discount off, then add tax", () => {
  expect(totals(invoice)).toEqual({ subtotal: 250, discount: 25, tax: 45, total: 270 });
});

test("an invoice is unpaid, part paid, overdue or paid", () => {
  expect(invoiceStatus(invoice, 0, "2026-12-10")).toBe("unpaid");
  expect(invoiceStatus(invoice, 100, "2026-12-10")).toBe("partial");
  expect(invoiceStatus(invoice, 100, "2026-12-16")).toBe("overdue");
  expect(invoiceStatus(invoice, 0, "2026-12-15")).toBe("unpaid");
  expect(invoiceStatus(invoice, 270, "2026-12-30")).toBe("paid");
});

test("an accepted quotation converts into an invoice with the same lines and rates", () => {
  const quote: Quote = { ...invoice, id: "q", number: "QUO-0001", status: "accepted" };
  const made = quoteToInvoice(quote, "n", "INV-0002", "2026-12-20");
  expect(totals(made).total).toBe(270);
  expect(made).toMatchObject({ customerId: "c", quoteId: "q", number: "INV-0002", issueDate: "2026-12-20", dueDate: "2027-01-03" });
});

test("amounts are read the way people type them", () => {
  expect(parseAmount("1 234,50")).toBe(1234.5);
  expect(parseAmount("$1,234.50")).toBe(1234.5);
  expect(parseAmount("40")).toBe(40);
  expect(parseAmount("150.000")).toBe(150000);
  expect(parseAmount("abc")).toBeNull();
});

test("amounts are shown in FCFA, grouped by thousands, without cents", () => {
  expect(money(1250000)).toBe("1\u00a0250\u00a0000\u00a0FCFA");
  expect(money(-500)).toBe("-500\u00a0FCFA");
});
