"use client";
import { useMemo, useState } from "react";
import { CATEGORIES, CATEGORY_COLORS, NON_SPENDING } from "@/lib/categories";
import { money, monthLabel } from "@/lib/format";
import { months, spendByCategory } from "@/lib/stats";
import { useData } from "@/lib/store";

export default function Presupuestos() {
  const { loading, txs, budgets, setBudget } = useData();
  const list = useMemo(() => months(txs), [txs]);
  const [sel, setSel] = useState("");
  const month = sel || list[0];
  const spent = useMemo(() => (month ? spendByCategory(txs, month) : new Map<string, number>()), [txs, month]);
  if (loading) return <p className="muted">Cargando…</p>;

  const cats = CATEGORIES.filter((c) => !NON_SPENDING.has(c));
  const totalBudget = Object.values(budgets).reduce((s, v) => s + v, 0);
  const totalSpent = cats.filter((c) => budgets[c]).reduce((s, c) => s + (spent.get(c) ?? 0), 0);

  return (
    <>
      <div className="row"><h1>Presupuestos</h1>
        <select value={month} onChange={(e) => setSel(e.target.value)}>
          {list.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
        </select>
      </div>
      <div className="card kpi" style={{ marginBottom: 16 }}>
        <div className="label">Presupuestado vs gastado</div>
        <div className="value">{money(totalSpent)} <span className="muted" style={{ fontSize: 16 }}>de {money(totalBudget)}</span></div>
      </div>
      <div className="grid g2">
        {cats.map((c) => {
          const s = spent.get(c) ?? 0;
          const b = budgets[c] ?? 0;
          const pct = b ? Math.min(100, (s / b) * 100) : 0;
          const cls = !b ? "" : s > b ? "over" : s > b * 0.8 ? "warn" : "";
          return (
            <div key={c} className="card">
              <div className="row">
                <strong><span className="chip" style={{ background: CATEGORY_COLORS[c] }} />{c}</strong>
                <label className="muted">Límite $ <input type="number" min={0} style={{ width: 90 }} value={b || ""} placeholder="—"
                  onChange={(e) => setBudget(c, Number(e.target.value))} /></label>
              </div>
              <div className={`bar ${cls}`} style={{ margin: "10px 0 6px" }}><i style={{ width: `${pct}%` }} /></div>
              <div className="row muted">
                <span>{money(s)} gastado</span>
                {b ? <span className={s > b ? "bad" : ""}>{s > b ? `Excedido por ${money(s - b)}` : `Quedan ${money(b - s)}`}</span> : <span>Sin presupuesto</span>}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
