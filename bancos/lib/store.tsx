"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Account, Budgets, Rules, Transaction } from "./types";

type Ctx = {
  loading: boolean;
  accounts: Account[];
  txs: Transaction[]; // con categoría efectiva (reglas + cambios manuales)
  budgets: Budgets;
  rules: Rules;
  setCategory: (t: Transaction, category: string, applyToMerchant: boolean) => void;
  setBudget: (category: string, amount: number) => void;
};

const C = createContext<Ctx>(null as unknown as Ctx);
export const useData = () => useContext(C);

function load<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "") as T;
  } catch {
    return fallback;
  }
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [raw, setRaw] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [budgets, setBudgets] = useState<Budgets>({});
  const [rules, setRules] = useState<Rules>({});
  const [overrides, setOverrides] = useState<Record<string, string>>({});

  useEffect(() => {
    setBudgets(load("bancos.budgets", { Supermercado: 500, Restaurantes: 250, Transporte: 150, Suscripciones: 40, Compras: 200 }));
    setRules(load("bancos.rules", {}));
    setOverrides(load("bancos.overrides", {}));
    Promise.all([fetch("/api/accounts").then((r) => r.json()), fetch("/api/transactions").then((r) => r.json())]).then(
      ([a, t]) => { setAccounts(a); setRaw(t); setLoading(false); },
    );
  }, []);

  const save = (k: string, v: unknown) => localStorage.setItem(k, JSON.stringify(v));

  const txs = useMemo(
    () => raw.map((t) => ({ ...t, category: overrides[t.id] ?? rules[t.name.toLowerCase()] ?? t.category })),
    [raw, rules, overrides],
  );

  const setCategory = useCallback((t: Transaction, category: string, applyToMerchant: boolean) => {
    if (applyToMerchant) {
      setRules((r) => { const n = { ...r, [t.name.toLowerCase()]: category }; save("bancos.rules", n); return n; });
      setOverrides((o) => { const n = { ...o }; delete n[t.id]; save("bancos.overrides", n); return n; });
    } else {
      setOverrides((o) => { const n = { ...o, [t.id]: category }; save("bancos.overrides", n); return n; });
    }
  }, []);

  const setBudget = useCallback((category: string, amount: number) => {
    setBudgets((b) => {
      const n = { ...b };
      if (amount > 0) n[category] = amount; else delete n[category];
      save("bancos.budgets", n);
      return n;
    });
  }, []);

  return <C.Provider value={{ loading, accounts, txs, budgets, rules, setCategory, setBudget }}>{children}</C.Provider>;
}
