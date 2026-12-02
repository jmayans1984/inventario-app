/**
 * Tipografía por defecto de ApexCharts (SVG): se fija de forma explícita porque
 * la librería no siempre hereda la fuente del CSS. Cualquier gráfico que defina
 * su propia fontFamily la conserva; las que sigan este valor cambian aquí.
 */
const UI = "'Poppins', 'Segoe UI', sans-serif"
const NUM = "'Inter Variable', 'Inter', 'Segoe UI', sans-serif"

export function configurarGraficos() {
  if (typeof window === 'undefined') return
  const eje = { style: { fontFamily: NUM, fontSize: '10px', fontWeight: 400 } }
  window.Apex = {
    ...(window.Apex || {}),
    chart: { fontFamily: NUM, ...(window.Apex?.chart || {}) },
    xaxis: { labels: eje, title: { style: { fontFamily: NUM, fontSize: '10px', fontWeight: 400 } } },
    yaxis: { labels: eje, title: { style: { fontFamily: NUM, fontSize: '10px', fontWeight: 400 } } },
    legend: { fontFamily: UI, fontSize: '10px', fontWeight: 500 },
    dataLabels: { style: { fontFamily: NUM, fontSize: '11px', fontWeight: 500 } },
    tooltip: { style: { fontFamily: UI, fontSize: '12px' } },
    title: { style: { fontFamily: UI, fontSize: '14px', fontWeight: 600 } },
    subtitle: { style: { fontFamily: UI, fontSize: '11px', fontWeight: 400 } },
  }
}
