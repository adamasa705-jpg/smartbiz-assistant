// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface DeleteAccountOutput {
  deleted: true | "__unknown__";
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteAccountOutput);
}

export interface DeleteCustomerInput {
  id: string;
}
export interface DeleteCustomerOutput {
  deleted: true | "__unknown__";
}
export function deleteCustomer(input: DeleteCustomerInput): Promise<DeleteCustomerOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteCustomerOutput>(`/api/public/customers/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteCustomerOutput);
}

export interface DeleteExpenseInput {
  id: string;
}
export interface DeleteExpenseOutput {
  deleted: true | "__unknown__";
}
export function deleteExpense(input: DeleteExpenseInput): Promise<DeleteExpenseOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteExpenseOutput>(`/api/public/expenses/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteExpenseOutput);
}

export interface DeleteInvoiceInput {
  id: string;
}
export interface DeleteInvoiceOutput {
  deleted: true | "__unknown__";
}
export function deleteInvoice(input: DeleteInvoiceInput): Promise<DeleteInvoiceOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteInvoiceOutput>(`/api/public/invoices/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteInvoiceOutput);
}

export interface DeletePaymentInput {
  id: string;
}
export interface DeletePaymentOutput {
  deleted: true | "__unknown__";
}
export function deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> {
  const { id, ...rest } = input;
  return api.delete<DeletePaymentOutput>(`/api/public/payments/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeletePaymentOutput);
}

export interface DeleteQuoteInput {
  id: string;
}
export interface DeleteQuoteOutput {
  deleted: true | "__unknown__";
}
export function deleteQuote(input: DeleteQuoteInput): Promise<DeleteQuoteOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteQuoteOutput>(`/api/public/quotes/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteQuoteOutput);
}

export interface GetBusinessDataOutput {
  business: {
    name: string;
    email: string;
    phone: string;
    address: string;
    /**
     * @maxItems 100
     */
    categories: string[];
  } | null;
  customers: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
  }[];
  invoices: {
    id: string;
    number: string;
    customerId: string;
    issueDate: string;
    dueDate: string;
    /**
     * @maxItems 200
     */
    items: {
      id: string;
      description: string;
      quantity: number;
      unitPrice: number;
    }[];
    taxRate: number;
    discountRate: number;
    quoteId: string | null;
  }[];
  quotes: {
    id: string;
    number: string;
    customerId: string;
    issueDate: string;
    dueDate: string;
    /**
     * @maxItems 200
     */
    items: {
      id: string;
      description: string;
      quantity: number;
      unitPrice: number;
    }[];
    taxRate: number;
    discountRate: number;
    status: "pending" | "accepted" | "rejected" | "__unknown__";
    invoiceId: string | null;
  }[];
  expenses: {
    id: string;
    category: string;
    amount: number;
    date: string;
    description: string;
  }[];
  payments: {
    id: string;
    invoiceId: string;
    amount: number;
    date: string;
    method: string;
  }[];
}
export function getBusinessData(): Promise<GetBusinessDataOutput> {
  return api.get<GetBusinessDataOutput>(`/api/public/data`).then((data) => _knownEnums(data, {"props":{"quotes":{"items":{"props":{"status":{"enum":["pending","accepted","rejected"]}}}}}}) as GetBusinessDataOutput);
}

export interface SaveBusinessInput {
  name: string;
  email: string;
  phone: string;
  address: string;
  /**
   * @maxItems 100
   */
  categories: string[];
}
export interface SaveBusinessOutput {
  name: string;
  email: string;
  phone: string;
  address: string;
  /**
   * @maxItems 100
   */
  categories: string[];
}
export function saveBusiness(input: SaveBusinessInput): Promise<SaveBusinessOutput> {
  return api.put<SaveBusinessOutput>(`/api/public/business`, input);
}

export interface SaveCustomerInput {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}
export interface SaveCustomerOutput {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}
export function saveCustomer(input: SaveCustomerInput): Promise<SaveCustomerOutput> {
  return api.put<SaveCustomerOutput>(`/api/public/customers`, input);
}

export interface SaveExpenseInput {
  id: string;
  category: string;
  amount: number;
  date: string;
  description: string;
}
export interface SaveExpenseOutput {
  id: string;
  category: string;
  amount: number;
  date: string;
  description: string;
}
export function saveExpense(input: SaveExpenseInput): Promise<SaveExpenseOutput> {
  return api.put<SaveExpenseOutput>(`/api/public/expenses`, input);
}

export interface SaveInvoiceInput {
  id: string;
  number: string;
  customerId: string;
  issueDate: string;
  dueDate: string;
  /**
   * @maxItems 200
   */
  items: {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
  }[];
  taxRate: number;
  discountRate: number;
  quoteId: string | null;
}
export interface SaveInvoiceOutput {
  id: string;
  number: string;
  customerId: string;
  issueDate: string;
  dueDate: string;
  /**
   * @maxItems 200
   */
  items: {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
  }[];
  taxRate: number;
  discountRate: number;
  quoteId: string | null;
}
export function saveInvoice(input: SaveInvoiceInput): Promise<SaveInvoiceOutput> {
  return api.put<SaveInvoiceOutput>(`/api/public/invoices`, input);
}

export interface SavePaymentInput {
  id: string;
  invoiceId: string;
  amount: number;
  date: string;
  method: string;
}
export interface SavePaymentOutput {
  id: string;
  invoiceId: string;
  amount: number;
  date: string;
  method: string;
}
export function savePayment(input: SavePaymentInput): Promise<SavePaymentOutput> {
  return api.put<SavePaymentOutput>(`/api/public/payments`, input);
}

export interface SaveQuoteInput {
  id: string;
  number: string;
  customerId: string;
  issueDate: string;
  dueDate: string;
  /**
   * @maxItems 200
   */
  items: {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
  }[];
  taxRate: number;
  discountRate: number;
  status: "pending" | "accepted" | "rejected";
  invoiceId: string | null;
}
export interface SaveQuoteOutput {
  id: string;
  number: string;
  customerId: string;
  issueDate: string;
  dueDate: string;
  /**
   * @maxItems 200
   */
  items: {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
  }[];
  taxRate: number;
  discountRate: number;
  status: "pending" | "accepted" | "rejected" | "__unknown__";
  invoiceId: string | null;
}
export function saveQuote(input: SaveQuoteInput): Promise<SaveQuoteOutput> {
  return api.put<SaveQuoteOutput>(`/api/public/quotes`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["pending","accepted","rejected"]}}}) as SaveQuoteOutput);
}
