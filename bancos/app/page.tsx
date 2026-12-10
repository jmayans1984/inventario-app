"use client";
import { useMemo } from "react";
import { CategoryPie, IncomeExpenseBars } from "@/components/Charts";
import { useData } from "@/lib/store";
import { money, monthLabel } from "@/lib/format";
import { monthlyFlow, months, spendByCategory } from "@/lib/stats";

export default function Resumen() {
  const { loading, accounts, txs } = useData();
  const cur = useMemo(() => months(txs)[0], [txs]);
  const flow = useMemo(() => monthlyFlow(txs).map((f) => ({ ...f, month: monthLabel(f.key) })), [txs]);
  const pie = useMemo(
    () => cur ? [...spendByCategory(txs, cur)].map(([name, value]) => ({ name, value: Math.round(value) })).sort((a, b) => b.value - a.value) : [],
    [txs, cur],
  );
  if (loading) return <p className="muted">Cargando…</p>;

  const cash = accounts.filter((a) => a.type !== "credit").reduce((s, a) => s + a.balance, 0);
  const debt = accounts.filter((a) => a.type === "credit").reduce((s, a) => s + a.balance, 0);
  const spent = pie.reduce((s, p) => s + p.value, 0);
  const last = flow[flow.length - 1];

  return (
    <>
      <h1>Resumen</h1>
      <div className="grid g3" style={{ marginBottom: 16 }}>
        <div className="card kpi"><div className="label">Patrimonio neto</div><div className="value">{money(cash - debt)}</div></div>
        <div className="card kpi"><div className="label">Efectivo y ahorros</div><div className="value good">{money(cash)}</div></div>
        <div className="card kpi"><div className="label">Deuda en tarjetas</div><div className="value bad">{money(debt)}</div></div>
        <div className="card kpi"><div className="label">Gastado en {cur && monthLabel(cur)}</div><div className="value">{money(spent)}</div>
          {last && <div className="muted">Ingresos: {money(last.Ingresos)}</div>}</div>
      </div>

      <div className="grid g2" style={{ marginBottom: 16 }}>
        <div className="card"><h2>Gasto por categoría ({cur && monthLabel(cur)})</h2><CategoryPie data={pie} /></div>
        <div className="card"><h2>Ingresos vs gastos</h2><IncomeExpenseBars data={flow} /></div>
      </div>

      <h2>Cuentas ({accounts.length} entidades)</h2>
      <div className="grid g3">
        {accounts.map((a) => (
          <div key={a.id} className="card acct" style={{ ["--c" as string]: a.color }}>
            <div className="inst">{a.institution}</div>
            <div className="sub">{a.name} ····{a.mask}</div>
            <div className={`value ${a.type === "credit" ? "bad" : ""}`} style={{ fontSize: 20, fontWeight: 700, marginTop: 6 }}>
              {a.type === "credit" ? "−" : ""}{money(a.balance)}
            </div>
            <div className="sub">{a.type === "credit" ? "Tarjeta de crédito" : a.type === "savings" ? "Ahorros" : "Cuenta corriente"}</div>
          </div>
        ))}
      </div>
    </>
  );
}
