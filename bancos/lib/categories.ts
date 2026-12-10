export const CATEGORIES = [
  "Vivienda", "Supermercado", "Restaurantes", "Transporte", "Servicios",
  "Suscripciones", "Salud", "Compras", "Entretenimiento", "Viajes",
  "Ingresos", "Transferencias", "Otros",
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  Vivienda: "#6366f1", Supermercado: "#22c55e", Restaurantes: "#f97316",
  Transporte: "#0ea5e9", Servicios: "#eab308", Suscripciones: "#a855f7",
  Salud: "#ef4444", Compras: "#ec4899", Entretenimiento: "#14b8a6",
  Viajes: "#8b5cf6", Ingresos: "#16a34a", Transferencias: "#64748b", Otros: "#94a3b8",
};

/** Categorías que no cuentan como gasto en presupuestos y gráficos. */
export const NON_SPENDING = new Set(["Ingresos", "Transferencias"]);
