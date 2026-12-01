import type { LineItem, WorkOrder } from "./types";

// A work order with only a quoted price is treated as a single invoice line until items are added.
export const itemsOf = (wo: WorkOrder): LineItem[] =>
  wo.items ?? (wo.price ? [{ id: "quote", description: wo.title, qty: 1, unitPrice: wo.price }] : []);
export const totalOf = (wo: WorkOrder) => itemsOf(wo).reduce((s, i) => s + i.qty * i.unitPrice, 0);
/**
 * The office's quoted price compared with the charge lines. Only when there is a quote AND real lines (without lines the quote
 * is itself the invoice, so there is nothing to compare). diff > 0 means the lines come to MORE than the quote.
 */
export function quoteVariance(wo: WorkOrder): { quote: number; actual: number; diff: number; pct: number } | null {
  if (typeof wo.price !== "number" || wo.price <= 0 || !wo.items || !wo.items.length) return null;
  const actual = wo.items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
  return { quote: wo.price, actual, diff: actual - wo.price, pct: Math.round(((actual - wo.price) / wo.price) * 100) };
}
export const paidOf = (wo: WorkOrder) => (wo.payments ?? []).reduce((s, p) => s + p.amount, 0);
export const balanceOf = (wo: WorkOrder) => totalOf(wo) - paidOf(wo);
export const payStatus = (wo: WorkOrder): "none" | "unpaid" | "part" | "paid" => {
  const t = totalOf(wo), p = paidOf(wo);
  return t === 0 ? "none" : p >= t ? "paid" : p > 0 ? "part" : "unpaid";
};
export const invoiceNo = (wo: WorkOrder) => wo.no.replace("WO", "INV");
