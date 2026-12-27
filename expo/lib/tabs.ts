import type { TabAction } from "@/components/tab-action-shared";

/** The app's places, most used first. Both tab layouts map over this list. */
export const tabs = [
  { name: "index", title: "Overview", sf: { default: "chart.bar", selected: "chart.bar.fill" }, md: "bar_chart" },
  { name: "invoices", title: "Invoices", sf: { default: "doc.text", selected: "doc.text.fill" }, md: "description" },
  { name: "expenses", title: "Expenses", sf: { default: "creditcard", selected: "creditcard.fill" }, md: "credit_card" },
  { name: "more", title: "More", sf: { default: "ellipsis.circle", selected: "ellipsis.circle.fill" }, md: "more_horiz" },
] as const;

/** The + beside the tab bar: start an invoice, quotation, expense, payment or customer. */
export const tabAction: TabAction = { title: "New", sf: "plus", md: "add", web: "add", href: "/new" };
