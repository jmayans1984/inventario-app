"use client";
import { useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { useData } from "@/lib/store";
import { money } from "@/lib/format";

export default function Movimientos() {
  const { loading, accounts, txs, setCategory } = useData();
  const [q, setQ] = useState("");
  const [acc, setAcc] = useState("");
  const [cat, setCat] = useState("");
  const byId = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);

  const list = useMemo(
    () => txs.filter((t) => (!acc || t.accountId === acc) && (!cat || t.category === cat) && t.name.toLowerCase().includes(q.toLowerCase())),
    [txs, q, acc, cat],
  );
  if (loading) return <p className="muted">Cargando…</p>;

  return (
    <>
      <h1>Movimientos</h1>
      <div className="filters">
        <input placeholder="Buscar comercio…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={acc} onChange={(e) => setAcc(e.target.value)}>
          <option value="">Todas las cuentas</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.institution} ····{a.mask}</option>)}
        </select>
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Todas las categorías</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="card tablewrap">
        <table>
          <thead><tr><th>Fecha</th><th>Comercio</th><th>Cuenta</th><th>Categoría</th><th className="num">Monto</th></tr></thead>
          <tbody>
            {list.slice(0, 300).map((t) => (
              <tr key={t.id}>
                <td>{t.date}</td>
                <td>{t.name}</td>
                <td className="muted">{byId.get(t.accountId)?.institution}</td>
                <td>
                  <select value={t.category} onChange={(e) => setCategory(t, e.target.value, confirm(`¿Aplicar "${e.target.value}" a todos los movimientos de ${t.name}?`))}>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </td>
                <td className={`num ${t.amount < 0 ? "good" : ""}`}>{t.amount < 0 ? "+" : "−"}{money(Math.abs(t.amount))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length > 300 && <p className="muted">Mostrando 300 de {list.length}. Usa los filtros.</p>}
      </div>
    </>
  );
}
