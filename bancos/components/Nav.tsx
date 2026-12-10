"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Resumen" },
  { href: "/movimientos", label: "Movimientos" },
  { href: "/presupuestos", label: "Presupuestos" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <header className="nav">
      <strong className="brand">🏦 Bancos</strong>
      <nav>
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={path === l.href ? "active" : ""}>{l.label}</Link>
        ))}
      </nav>
    </header>
  );
}
