import { expect, test } from "bun:test";

import { diffData } from "./sync";
import type { Data } from "./types";

const empty: Data = { business: { name: "Shop", email: "", phone: "", address: "" }, customers: [], invoices: [], quotes: [], expenses: [], payments: [], categories: ["Rent"] };
const customer = { id: "c1", name: "Awa", email: "", phone: "", address: "" };
const invoice = { id: "i1", number: "INV-0001", customerId: "c1", issueDate: "2026-12-01", dueDate: "2026-12-15", items: [], taxRate: 18, discountRate: 0 };
const payment = { id: "p1", invoiceId: "i1", amount: 5000, date: "2026-12-02", method: "Cash" };
const full: Data = { ...empty, customers: [customer], invoices: [invoice], payments: [payment] };

test("nothing is sent when nothing changed", () => {
  expect(diffData(full, { ...full })).toEqual([]);
});

test("a customer is saved before their invoice, and the invoice before its payment", () => {
  expect(diffData(empty, full).map((op) => op.kind)).toEqual(["saveCustomer", "saveInvoice", "savePayment"]);
});

test("deleting a customer removes their payments and invoices first", () => {
  expect(diffData(full, empty).map((op) => op.kind)).toEqual(["deletePayment", "deleteInvoice", "deleteCustomer"]);
});

test("only the edited entry is saved again", () => {
  const edited = { ...full, customers: [{ ...customer, phone: "70 00 00 00" }] };
  expect(diffData(full, edited)).toEqual([{ kind: "saveCustomer", item: edited.customers[0] }]);
});

test("a new expense category is saved with the business details", () => {
  const next = { ...full, categories: ["Rent", "Fuel"] };
  expect(diffData(full, next)).toEqual([{ kind: "business", business: full.business, categories: ["Rent", "Fuel"] }]);
});
