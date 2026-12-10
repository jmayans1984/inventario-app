import type { Account, Transaction } from "./types";

// Datos de prueba deterministas. Se reemplazan por Plaid/Teller en lib/provider.ts.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

export const MOCK_ACCOUNTS: Account[] = [
  { id: "a1", institution: "Chase", name: "Total Checking", type: "checking", mask: "4821", balance: 3240.55, color: "#117aca" },
  { id: "a2", institution: "Bank of America", name: "Advantage Savings", type: "savings", mask: "9912", balance: 12480.0, color: "#e31837" },
  { id: "a3", institution: "Wells Fargo", name: "Everyday Checking", type: "checking", mask: "3307", balance: 1875.2, color: "#d71e28" },
  { id: "a4", institution: "Capital One", name: "Quicksilver", type: "credit", mask: "7745", balance: 642.18, color: "#004977" },
  { id: "a5", institution: "Citi", name: "Double Cash", type: "credit", mask: "1180", balance: 318.9, color: "#056dae" },
  { id: "a6", institution: "Discover", name: "it Cash Back", type: "credit", mask: "6029", balance: 205.4, color: "#f76f20" },
  { id: "a7", institution: "Ally", name: "Online Savings", type: "savings", mask: "2564", balance: 8650.0, color: "#6d2c91" },
];

type Merchant = [name: string, category: string, min: number, max: number, accounts: string[]];
const MERCHANTS: Merchant[] = [
  ["Whole Foods", "Supermercado", 40, 160, ["a4", "a5"]],
  ["Trader Joe's", "Supermercado", 30, 110, ["a1", "a5"]],
  ["Costco", "Supermercado", 90, 260, ["a4"]],
  ["Chipotle", "Restaurantes", 11, 22, ["a6", "a1"]],
  ["Starbucks", "Restaurantes", 5, 12, ["a6"]],
  ["Uber Eats", "Restaurantes", 18, 55, ["a5"]],
  ["Shell", "Transporte", 35, 70, ["a4"]],
  ["Uber", "Transporte", 9, 35, ["a6"]],
  ["Netflix", "Suscripciones", 15.49, 15.49, ["a5"]],
  ["Spotify", "Suscripciones", 11.99, 11.99, ["a6"]],
  ["Amazon", "Compras", 12, 140, ["a4", "a5"]],
  ["Target", "Compras", 20, 120, ["a6", "a4"]],
  ["CVS Pharmacy", "Salud", 8, 60, ["a1"]],
  ["AMC Theatres", "Entretenimiento", 14, 45, ["a6"]],
  ["Delta Air Lines", "Viajes", 180, 420, ["a4"]],
];

const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);
const iso = (d: Date) => d.toISOString().slice(0, 10);

export function mockTransactions(months = 6): Transaction[] {
  const rand = rng(42);
  const out: Transaction[] = [];
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth() - (months - 1), 1);
  let n = 0;
  const push = (accountId: string, date: Date, name: string, amount: number, category: string) => {
    if (date > today) return;
    out.push({ id: `t${++n}`, accountId, date: iso(date), name, amount: Math.round(amount * 100) / 100, category });
  };

  for (let m = 0; m < months; m++) {
    const first = new Date(start.getFullYear(), start.getMonth() + m, 1, 12);
    push("a1", addDays(first, 0), "Payroll ACME Corp", -2850, "Ingresos");
    push("a1", addDays(first, 14), "Payroll ACME Corp", -2850, "Ingresos");
    push("a3", addDays(first, 0), "Rent - Maple Apartments", 1650, "Vivienda");
    push("a3", addDays(first, 8), "Con Edison", 70 + rand() * 40, "Servicios");
    push("a3", addDays(first, 12), "Verizon Wireless", 85, "Servicios");
    push("a3", addDays(first, 15), "Xfinity Internet", 65, "Servicios");
    push("a1", addDays(first, 20), "Transfer to Ally Savings", 400, "Transferencias");
    push("a7", addDays(first, 20), "Transfer from Chase", -400, "Transferencias");
    for (const [name, cat, min, max, accs] of MERCHANTS) {
      const fixed = min === max;
      const times = fixed ? 1 : Math.max(1, Math.round(rand() * (cat === "Restaurantes" || cat === "Supermercado" ? 6 : 2)));
      for (let i = 0; i < times; i++) {
        if (cat === "Viajes" && rand() > 0.3) continue;
        push(accs[Math.floor(rand() * accs.length)], addDays(first, fixed ? 5 : Math.floor(rand() * 28)), name, min + rand() * (max - min), cat);
      }
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}
