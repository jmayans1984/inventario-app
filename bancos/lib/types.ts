export type Account = {
  id: string;
  institution: string;
  name: string;
  type: "checking" | "savings" | "credit";
  mask: string;
  /** Saldo actual. En tarjetas de crédito es lo que debes (positivo). */
  balance: number;
  color: string;
};

/** Convención Plaid: amount > 0 = dinero que sale, amount < 0 = dinero que entra. */
export type Transaction = {
  id: string;
  accountId: string;
  date: string; // YYYY-MM-DD
  name: string;
  amount: number;
  category: string;
};

export type Budgets = Record<string, number>;
export type Rules = Record<string, string>; // comercio (minúsculas) -> categoría
