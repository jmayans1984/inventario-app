// Informe gerencial en PDF genérico para los módulos de Gerencia.
// Cada pantalla arma una lista de secciones con los datos que ya tiene cargados
// (con sus filtros aplicados) y este módulo las dibuja con el mismo estilo que
// el informe de Análisis de Ventas: encabezado, KPIs, resumen, barras y tablas.
//
// Secciones soportadas:
//   { tipo: 'kpis',    items: [{ label, value, sub, color? }] }         filas de hasta 4 tarjetas
//   { tipo: 'resumen', titulo?, puntos: ['...'] }
//   { tipo: 'barras',  titulo, nota?, filas: [{ etiqueta, valor, texto, color? }], anchoEtiqueta?, anchoTexto? }
//   { tipo: 'tabla',   titulo, nota?, head: [...], body: [[...]], foot?, alinear?: ['l','r','c',...],
//                      anchos?: { col: mm }, colorear?: (fila, col, valor) => [r,g,b] | null, pie? }
//   { tipo: 'nota',    texto }
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  C, PALETTE, M, FOOTER_H, num, fmt, headerPrincipal, headerContinuacion, pies,
  tituloSeccion, kpiCards, resumenEjecutivo, barrasHorizontales,
} from './pdfAnalisisVentas'
import { useAuthStore } from '../stores/auth'

export { C, num, fmt }
export const pct = (v, dec = 1) => (v === null || v === undefined || isNaN(v) ? '—' : num(v).toFixed(dec) + '%')
export const fechaTxt = iso => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '')
export const fmtNum = (v, dec = 0) => new Intl.NumberFormat('es-CO', { maximumFractionDigits: dec }).format(num(v))

const COLORES_KPI = [C.accent, C.green, C.amber, C.violet, C.red]
const ALIGN = { l: 'left', r: 'right', c: 'center' }

export function generarPdfGerencia({ titulo, pie, empresaNombre = '', usuario = '', meta = [], secciones = [], horizontal = false }) {
  const doc = new jsPDF({ orientation: horizontal ? 'landscape' : 'portrait', unit: 'mm', format: 'letter' })
  const H = doc.internal.pageSize.getHeight()
  const W = doc.internal.pageSize.getWidth()
  const limite = H - FOOTER_H - 4
  const generado = new Date().toLocaleString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  const periodo = (meta.find(([k]) => k === 'Periodo') || [])[1] || generado.slice(0, 10)
  const o = {
    titulo, pie: pie || `Informe gerencial · ${titulo}`, empresaNombre, periodo,
    // El encabezado tiene sitio para 5 líneas: hasta 3 filtros + generado + usuario
    meta: [...meta.slice(0, 3), ['Generado', generado], ['Usuario', usuario || '—']],
  }

  let y = headerPrincipal(doc, o)
  const nueva = () => { doc.addPage(); return headerContinuacion(doc, o) }
  const asegurar = (alto) => { if (y + alto > limite) y = nueva() }

  for (const s of secciones) {
    if (!s) continue
    if (s.tipo === 'kpis' && s.items?.length) {
      for (let i = 0; i < s.items.length; i += 4) {
        const fila = s.items.slice(i, i + 4).map((k, j) => ({ ...k, value: String(k.value ?? '—'), color: k.color || COLORES_KPI[(i + j) % COLORES_KPI.length] }))
        asegurar(28)
        y = kpiCards(doc, y, fila) + 4
      }
      y += 5
    } else if (s.tipo === 'resumen' && s.puntos?.length) {
      asegurar(30)
      y = tituloSeccion(doc, y, s.titulo || 'Resumen ejecutivo')
      y = resumenEjecutivo(doc, y + 1, s.puntos) + 9
    } else if (s.tipo === 'barras' && s.filas?.length) {
      const maxV = Math.max(...s.filas.map(f => num(f.valor)), 1)
      asegurar(14 + Math.min(s.filas.length, 4) * 6.4)
      y = tituloSeccion(doc, y, s.titulo, s.nota)
      y += 3
      s.filas.forEach((f, i) => {
        if (y + 6.4 > limite) y = nueva()
        barrasHorizontales(doc, y, [{ ...f, valor: Math.max(num(f.valor), 0) }], {
          anchoEtiqueta: s.anchoEtiqueta || 62, anchoTexto: s.anchoTexto || 34, max: maxV,
          colorDe: () => f.color || s.color || PALETTE[i % PALETTE.length],
        })
        y += 6.4
      })
      y += 9
    } else if (s.tipo === 'tabla' && s.body?.length) {
      asegurar(30)
      y = tituloSeccion(doc, y, s.titulo, s.nota)
      const alinear = s.alinear || []
      const columnStyles = {}
      alinear.forEach((a, i) => { columnStyles[i] = { halign: ALIGN[a] || 'left' } })
      Object.entries(s.anchos || {}).forEach(([i, w]) => { columnStyles[i] = { ...(columnStyles[i] || {}), cellWidth: w } })
      autoTable(doc, {
        startY: y + 1,
        margin: { left: M, right: M, top: 22, bottom: FOOTER_H + 4 },
        head: [s.head],
        body: s.body,
        foot: s.foot ? [s.foot] : undefined,
        showFoot: 'lastPage',
        theme: 'plain',
        styles: { font: 'helvetica', fontSize: s.fontSize || (s.head.length > 8 ? 6.6 : 7.5), textColor: C.text, cellPadding: { top: 1.7, bottom: 1.7, left: 1.8, right: 1.8 }, valign: 'middle' },
        headStyles: { fillColor: C.navy, textColor: C.white, fontStyle: 'bold', fontSize: s.head.length > 8 ? 6.2 : 6.9 },
        footStyles: { fillColor: [241, 245, 249], textColor: C.navy, fontStyle: 'bold', lineWidth: { top: 0.4 }, lineColor: C.navy },
        alternateRowStyles: { fillColor: C.zebra },
        columnStyles,
        didParseCell: (d) => {
          const a = ALIGN[alinear[d.column.index]]
          if (a && d.section !== 'body') d.cell.styles.halign = a
          if (d.section === 'body' && s.colorear) {
            const c = s.colorear(d.row.index, d.column.index, d.cell.raw)
            if (c) { d.cell.styles.textColor = c; d.cell.styles.fontStyle = 'bold' }
          }
        },
        willDrawPage: (d) => { if (d.pageNumber > 1) headerContinuacion(doc, o) },
      })
      y = doc.lastAutoTable.finalY + 4
      if (s.pie) y = notaAlPie(doc, y, s.pie)
      y += 5
    } else if (s.tipo === 'nota' && s.texto) {
      asegurar(12)
      y = notaAlPie(doc, y, s.texto) + 5
    }
  }

  pies(doc, o)
  return doc
}

function notaAlPie(doc, y, texto) {
  const W = doc.internal.pageSize.getWidth()
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(6.8)
  doc.setTextColor(...C.muted)
  const l = doc.splitTextToSize(texto, W - 2 * M)
  doc.text(l, M, y)
  return y + l.length * 3.2
}

// Genera el informe con la empresa y el usuario de la sesión y lo abre en una
// pestaña nueva, desde donde se imprime o se descarga
export function abrirPdfGerencia(opciones) {
  const auth = useAuthStore()
  try {
    const doc = generarPdfGerencia({
      empresaNombre: auth.empresaNombre || auth.empresa || '',
      usuario: auth.userName || auth.userNombre,
      ...opciones,
    })
    window.open(URL.createObjectURL(doc.output('blob')), '_blank')
  } catch (e) {
    console.error(`pdf ${opciones.titulo}:`, e)
  }
}
