const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const money = (n: number) => usd.format(n);
export const monthKey = (d: string) => d.slice(0, 7);
export const monthLabel = (k: string) =>
  new Date(k + "-15T12:00:00").toLocaleDateString("es-US", { month: "short", year: "2-digit" });
