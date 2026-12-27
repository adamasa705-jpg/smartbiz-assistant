import { addDays, dayKey, totals } from "./ledger";
import type { Customer, Data, Day, Expense, Invoice, LineItem, Payment, Quote } from "./types";

export const DEFAULT_CATEGORIES = ["Rent", "Software", "Internet & phone", "Travel", "Marketing", "Supplies", "Bank fees", "Other"];
export const PAYMENT_METHODS = ["Bank transfer", "Cash", "Card", "Mobile money", "Other"];

const customers: Customer[] = [
  { id: "c1", name: "Baobab Coffee Roasters", email: "orders@baobabcoffee.example", phone: "+226 70 12 34 56", address: "Avenue Kwame Nkrumah, Ouagadougou" },
  { id: "c2", name: "Lagos Fit Studio", email: "hello@lagosfit.example", phone: "+234 802 555 0142", address: "14 Admiralty Way, Lekki, Lagos" },
  { id: "c3", name: "Atelier Moreau", email: "claire@ateliermoreau.example", phone: "+33 6 12 34 56 78", address: "22 rue des Martyrs, 75009 Paris" },
  { id: "c4", name: "Northwind Dental", email: "office@northwinddental.example", phone: "+1 416 555 0198", address: "310 King St W, Toronto, ON" },
  { id: "c5", name: "Savanna Tours", email: "bookings@savannatours.example", phone: "+254 712 555 077", address: "Ngong Road, Nairobi" },
  { id: "c6", name: "Priya Nair", email: "priya.nair@example.com", phone: "+91 98200 55512", address: "Bandra West, Mumbai" },
  { id: "c7", name: "Casa Verde Bakery", email: "contato@casaverde.example", phone: "+55 11 95555 0133", address: "Rua Augusta 900, São Paulo" },
];

// The example prices are written small and scaled to everyday FCFA amounts.
const SCALE = 500;
const scaled = (n: number) => Math.round((n * SCALE) / 100) * 100;
const line = (id: string, description: string, quantity: number, unitPrice: number): LineItem => ({ id, description, quantity, unitPrice: scaled(unitPrice) });

// [customer, months ago, day, lines, tax %, discount %, share paid]
const invoiceSpecs: [string, number, number, LineItem[], number, number, number][] = [
  ["c1", 5, 6, [line("a", "Website design", 1, 1800), line("b", "Logo and brand kit", 1, 650)], 18, 0, 1],
  ["c3", 5, 19, [line("a", "Product photography", 2, 420)], 18, 0, 1],
  ["c2", 4, 4, [line("a", "Social media management", 1, 600), line("b", "Ad design", 4, 85)], 18, 5, 1],
  ["c4", 4, 21, [line("a", "Booking page setup", 1, 1250)], 18, 0, 1],
  ["c5", 3, 9, [line("a", "Brochure design", 1, 780), line("b", "Print coordination", 1, 150)], 18, 0, 1],
  ["c2", 3, 24, [line("a", "Social media management", 1, 600)], 18, 0, 1],
  ["c7", 2, 3, [line("a", "Menu redesign", 1, 540), line("b", "Photo retouching", 6, 35)], 18, 0, 1],
  ["c1", 2, 17, [line("a", "Online shop setup", 1, 2400)], 18, 10, 1],
  ["c6", 1, 5, [line("a", "Consulting", 5, 90)], 0, 0, 1],
  ["c2", 1, 12, [line("a", "Social media management", 1, 600)], 18, 0, 0],
  ["c4", 1, 20, [line("a", "Hosting and maintenance", 3, 120), line("b", "Staff training", 2, 200)], 18, 0, 0.5],
  ["c3", 0, 3, [line("a", "Lookbook design", 1, 1450)], 18, 0, 1],
  ["c5", 0, 10, [line("a", "Website refresh", 1, 1900), line("b", "Copywriting", 4, 110)], 18, 5, 0.4],
  ["c7", 0, 18, [line("a", "Packaging labels", 3, 160)], 18, 0, 0],
];

// [category, description, amount, day]
const monthly: [string, string, number, number][] = [
  ["Rent", "Co-working desk", 320, 1],
  ["Software", "Design software", 54.99, 3],
  ["Internet & phone", "Mobile and fibre", 62, 5],
];
const oneOff: [number, string, string, number, number][] = [
  [5, "Supplies", "Printer ink and paper", 86.4, 12],
  [5, "Marketing", "Business cards", 120, 22],
  [4, "Travel", "Client visit, train", 74, 9],
  [4, "Bank fees", "Transfer fees", 18.5, 27],
  [3, "Marketing", "Online ads", 210, 14],
  [3, "Supplies", "Camera battery", 59, 20],
  [2, "Travel", "Taxi to photo shoot", 32, 6],
  [2, "Software", "Stock photo pack", 79, 18],
  [1, "Marketing", "Online ads", 180, 8],
  [1, "Other", "Accountant, yearly review", 260, 23],
  [0, "Travel", "Client lunch", 46.8, 9],
  [0, "Supplies", "Label samples", 38, 16],
  [0, "Bank fees", "Transfer fees", 12.75, 22],
];

/** Six months of believable business, dated back from today, so every total and chart has something in it. */
export function buildSeed(now: Date = new Date()): Data {
  const today = dayKey(now);
  const at = (monthsAgo: number, day: number): Day => {
    const d = dayKey(new Date(now.getFullYear(), now.getMonth() - monthsAgo, day));
    return d > today ? today : d;
  };
  const capped = (day: Day): Day => (day > today ? today : day);

  const invoices: Invoice[] = [];
  const payments: Payment[] = [];
  invoiceSpecs.forEach(([customerId, monthsAgo, day, items, taxRate, discountRate, paidShare], i) => {
    const issueDate = at(monthsAgo, day);
    const id = `i${i + 1}`;
    const invoice: Invoice = { id, number: `INV-${String(i + 1).padStart(4, "0")}`, customerId, issueDate, dueDate: addDays(issueDate, 14), items, taxRate, discountRate };
    invoices.push(invoice);
    if (paidShare > 0) {
      const total = totals(invoice).total;
      payments.push({
        id: `p${i + 1}`,
        invoiceId: id,
        amount: paidShare === 1 ? total : Math.round((total * paidShare) / 100) * 100,
        date: capped(addDays(issueDate, 4 + (i % 4) * 3)),
        method: PAYMENT_METHODS[i % 4],
      });
    }
  });

  const expenses: Expense[] = [];
  for (let back = 5; back >= 0; back--) {
    monthly.forEach(([category, description, amount, day], j) => {
      const date = dayKey(new Date(now.getFullYear(), now.getMonth() - back, day));
      if (date <= today) expenses.push({ id: `m${back}-${j}`, category, description, amount: scaled(amount), date });
    });
  }
  oneOff.forEach(([back, category, description, amount, day], j) => {
    expenses.push({ id: `o${j}`, category, description, amount: scaled(amount), date: at(back, day) });
  });

  // Newest first, as the lists keep them.
  expenses.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const quotes: Quote[] = [
    { id: "q1", number: "QUO-0001", customerId: "c6", issueDate: at(1, 2), dueDate: addDays(at(1, 2), 30), items: [line("a", "Consulting", 5, 90)], taxRate: 0, discountRate: 0, status: "accepted", invoiceId: "i9" },
    { id: "q2", number: "QUO-0002", customerId: "c1", issueDate: at(0, 6), dueDate: addDays(at(0, 6), 30), items: [line("a", "Loyalty card design", 1, 480), line("b", "Poster set", 3, 140)], taxRate: 18, discountRate: 0, status: "accepted" },
    { id: "q3", number: "QUO-0003", customerId: "c4", issueDate: at(0, 14), dueDate: addDays(at(0, 14), 30), items: [line("a", "Patient newsletter, 6 issues", 6, 190)], taxRate: 18, discountRate: 10, status: "pending" },
    { id: "q4", number: "QUO-0004", customerId: "c2", issueDate: at(1, 25), dueDate: addDays(at(1, 25), 30), items: [line("a", "Promo video", 1, 2200)], taxRate: 18, discountRate: 0, status: "rejected" },
    { id: "q5", number: "QUO-0005", customerId: "c5", issueDate: at(0, 20), dueDate: addDays(at(0, 20), 30), items: [line("a", "Safari guide booklet", 1, 1350), line("b", "Map illustrations", 4, 95)], taxRate: 18, discountRate: 0, status: "pending" },
  ];

  return {
    business: { name: "Your Business Name", email: "", phone: "", address: "" },
    customers,
    invoices,
    quotes,
    expenses,
    payments,
    categories: DEFAULT_CATEGORIES,
    demo: true,
  };
}
