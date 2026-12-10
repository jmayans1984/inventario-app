import { NON_SPENDING } from "./categories";
import { monthKey } from "./format";
import type { Transaction } from "./types";

export const isSpending = (t: Transaction) => t.amount > 0 && !NON_SPENDING.has(t.category);

export function spendByCategory(txs: Transaction[], month: string) {
  const m = new Map<string, number>();
  for (const t of txs) if (monthKey(t.date) === month && isSpending(t)) m.set(t.category, (m.get(t.category) ?? 0) + t.amount);
  return m;
}

export function monthlyFlow(txs: Transaction[]) {
  const m = new Map<string, { Ingresos: number; Gastos: number }>();
  for (const t of txs) {
    const k = monthKey(t.date);
    const e = m.get(k) ?? { Ingresos: 0, Gastos: 0 };
    if (t.category === "Ingresos") e.Ingresos += -t.amount;
    else if (isSpending(t)) e.Gastos += t.amount;
    m.set(k, e);
  }
  return [...m.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => ({ key: k, ...v }));
}

export const months = (txs: Transaction[]) => [...new Set(txs.map((t) => monthKey(t.date)))].sort().reverse();
