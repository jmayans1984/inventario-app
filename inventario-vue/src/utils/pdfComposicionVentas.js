// Informe gerencial en PDF del módulo Gerencia > Composición de Ventas.
// Recibe la respuesta de /api/gerencia/composicion-ventas ya filtrada por el rango
// de fechas de la pantalla, y la base de porcentajes y la métrica de evolución que
// el usuario tiene elegidas, para que el PDF diga lo mismo que está viendo.
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  C, M, FOOTER_H, num, fmt, headerPrincipal, headerContinuacion, pies,
  tituloSeccion, kpiCards, resumenEjecutivo, barrasHorizontales,
} from './pdfAnalisisVentas'

// Misma paleta por sede que la pantalla: un color = siempre la misma sede
const PALETA_SEDES = [[79, 70, 229], [8, 145, 178], [184, 114, 11], [21, 128, 61], [220, 38, 38],
                      [124, 58, 237], [219, 39, 119], [2, 132, 199], [101, 163, 13], [234, 88, 12]]
const MEDIOS = [
  { key: 'tarjetas', label: 'Tarjetas',     color: [79, 70, 229] },
  { key: 'efectivo', label: 'Efectivo',     color: [21, 128, 61] },
  { key: 'otros',    label: 'Otros medios', color: [184, 114, 11] },
]
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

const pct = v => num(v).toFixed(1) + '%'
const fechaTxt = iso => (iso ? iso.split('-').reverse().join('/') : '')
const labelMes = k => { const [y, m] = k.split('-'); return `${MESES[parseInt(m, 10) - 1]} ${y}` }

// Barras 100% apiladas: reparto del recaudo entre medios de pago por sede
function barrasMix(doc, y, filas) {
  const W = doc.internal.pageSize.getWidth()
  const xB = M + 52
  const xE = W - M
  const alto = 7
  doc.setFontSize(7)
  let lx = xB
  MEDIOS.forEach(m => {
    doc.setFillColor(...m.color)
    doc.rect(lx, y - 2.3, 3, 3, 'F')
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...C.muted)
    doc.text(m.label, lx + 4, y)
    lx += doc.getTextWidth(m.label) + 10
  })
  y += 3
  filas.forEach((f, i) => {
    const yy = y + i * alto
    if (i % 2 === 0) {
      doc.setFillColor(...C.zebra)
      doc.rect(M, yy, W - 2 * M, alto, 'F')
    }
    const cy = yy + alto / 2
    doc.setFont('helvetica', f.consolidado ? 'bold' : 'normal')
    doc.setFontSize(7.6)
    doc.setTextColor(...C.text)
    doc.text(doc.splitTextToSize(f.nombre, 49)[0], M + 2, cy + 1.2)
    const tot = MEDIOS.reduce((s, m) => s + num(f[m.key]), 0)
    if (!tot) return
    let x = xB
    MEDIOS.forEach(m => {
      const w = (num(f[m.key]) / tot) * (xE - xB)
      if (w <= 0) return
      doc.setFillColor(...m.color)
      doc.rect(x, cy - 2.2, w, 4.4, 'F')
      if (w >= 9) {
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(6.6)
        doc.setTextColor(...C.white)
        doc.text(pct(num(f[m.key]) / tot * 100), x + w / 2, cy + 1, { align: 'center' })
      }
      x += w
    })
  })
  return y + filas.length * alto
}

// ── Generador ───────────────────────────────────────────────────────────────
export function generarPdfComposicionVentas(data, {
  empresaNombre = '', usuario = '', base = 'ventas_netas', metrica = 'descuentos',
} = {}) {
  const sedes = data.sedes || []
  const tot = data.totales || {}
  const conceptos = data.conceptos || []
  const serie = data.serie || []
  const baseLabel = base === 'ventas_brutas' ? 'Ventas brutas' : 'Ventas netas'

  // Con muchas sedes la tabla comparativa no cabe en vertical
  const doc = new jsPDF({ orientation: sedes.length >= 4 ? 'landscape' : 'portrait', unit: 'mm', format: 'letter' })
  const H = doc.internal.pageSize.getHeight()
  const W = doc.internal.pageSize.getWidth()
  const limite = H - FOOTER_H - 4

  const pctDe = (fila, key) => {
    const b = num(fila?.[base])
    return b > 0 ? num(fila?.[key]) / b * 100 : 0
  }
  const participacion = s => (num(tot.ventas_netas) > 0 ? num(s.ventas_netas) / num(tot.ventas_netas) * 100 : 0)
  const ventaDia = f => (num(f.dias_operados) > 0 ? num(f.ventas_netas) / num(f.dias_operados) : 0)
  const colorSede = i => PALETA_SEDES[i % PALETA_SEDES.length]

  const periodo = `${fechaTxt(data.periodo?.desde)} – ${fechaTxt(data.periodo?.hasta)}`
  const o = {
    titulo: 'Composición de Ventas',
    pie: 'Composición de ventas por sede',
    empresaNombre,
    periodo,
    meta: [
      ['Periodo', periodo],
      ['Base %', baseLabel],
      ['Sedes', String(sedes.length)],
      ['Generado', new Date().toLocaleString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })],
      ['Usuario', usuario || '—'],
    ],
  }

  let y = headerPrincipal(doc, o)
  const nueva = () => { doc.addPage(); return headerContinuacion(doc, o) }
  const asegurar = (alto) => { if (y + alto > limite) y = nueva() }

  // KPIs consolidados (mismos de la pantalla)
  y = kpiCards(doc, y, [
    { label: 'Ventas netas', value: fmt(tot.ventas_netas), sub: `${sedes.length} sede(s) · ${fmt(ventaDia(tot))} / día`, color: C.accent },
    { label: 'Descuentos', value: pct(pctDe(tot, 'descuentos')), sub: fmt(tot.descuentos), color: C.amber },
    { label: 'Comisiones', value: pct(pctDe(tot, 'comisiones')), sub: fmt(tot.comisiones), color: C.red },
  ]) + 4
  y = kpiCards(doc, y, [
    { label: 'Propinas', value: pct(pctDe(tot, 'propinas')), sub: fmt(tot.propinas), color: C.green },
    { label: 'Tarjetas', value: pct(pctDe(tot, 'tarjetas')), sub: fmt(tot.tarjetas), color: C.violet },
    { label: 'Efectivo', value: pct(pctDe(tot, 'efectivo')), sub: fmt(tot.efectivo), color: C.amber },
  ]) + 9

  // Brechas entre sedes (con una sola no hay nada que comparar)
  const brechas = sedes.length < 2 ? [] : conceptos.map(c => {
    const vals = sedes.map(s => ({ v: pctDe(s, c.key), nombre: s.nombre }))
    const min = vals.reduce((a, b) => (b.v < a.v ? b : a))
    const max = vals.reduce((a, b) => (b.v > a.v ? b : a))
    return { label: c.label, min: min.v, max: max.v, sedeMin: min.nombre, sedeMax: max.nombre, spread: max.v - min.v }
  }).filter(b => b.spread > 0.05).sort((a, b) => b.spread - a.spread).slice(0, 4)

  // Resumen ejecutivo
  const puntos = [
    `Entre el ${fechaTxt(data.periodo?.desde)} y el ${fechaTxt(data.periodo?.hasta)} se vendieron ${fmt(tot.ventas_netas)} netos en ${sedes.length} sede(s), con ${tot.dias_operados || 0} días operados y un promedio de ${fmt(ventaDia(tot))} por día.`,
  ]
  if (sedes.length > 1) {
    const lider = sedes[0]
    const mejorDia = sedes.reduce((a, b) => (ventaDia(b) > ventaDia(a) ? b : a))
    puntos.push(`${lider.nombre} aporta el ${pct(participacion(lider))} de las ventas netas` +
      (mejorDia !== lider ? `; la sede con mejor venta por día es ${mejorDia.nombre} (${fmt(ventaDia(mejorDia))}).` : ` y además es la de mejor venta por día (${fmt(ventaDia(lider))}).`))
  }
  brechas.slice(0, 2).forEach(b => {
    puntos.push(`${b.label}: ${b.sedeMax} llega a ${pct(b.max)} sobre ${baseLabel.toLowerCase()} y ${b.sedeMin} a ${pct(b.min)}, una brecha de ${b.spread.toFixed(1)} puntos.`)
  })
  const recaudo = MEDIOS.reduce((s, m) => s + num(tot[m.key]), 0)
  if (recaudo) {
    puntos.push(`Del dinero recaudado, ${pct(num(tot.tarjetas) / recaudo * 100)} entró por tarjetas, ${pct(num(tot.efectivo) / recaudo * 100)} en efectivo y ${pct(num(tot.otros) / recaudo * 100)} por otros medios.`)
  }
  y = tituloSeccion(doc, y, 'Resumen ejecutivo')
  y = resumenEjecutivo(doc, y + 1, puntos) + 9

  // Participación por sede
  if (sedes.length > 1) {
    asegurar(14 + sedes.length * 6.4)
    y = tituloSeccion(doc, y, 'Participación en la venta neta', 'Ventas netas del período')
    y = barrasHorizontales(doc, y + 3, sedes.map((s, i) => ({
      etiqueta: s.nombre, valor: num(s.ventas_netas), texto: `${fmt(s.ventas_netas)}  (${pct(participacion(s))})`, idx: i,
    })), { anchoEtiqueta: 52, anchoTexto: 44, colorDe: f => colorSede(f.idx) }) + 9
  }

  // Brechas
  if (brechas.length) {
    asegurar(16 + brechas.length * 7)
    y = tituloSeccion(doc, y, 'Dónde más se separan las sedes', 'Puntos porcentuales entre la sede más alta y la más baja')
    autoTable(doc, {
      startY: y + 1,
      margin: { left: M, right: M, top: 22, bottom: FOOTER_H + 4 },
      head: [['Concepto', 'Sede más baja', '%', 'Sede más alta', '%', 'Brecha']],
      body: brechas.map(b => [b.label, b.sedeMin, pct(b.min), b.sedeMax, pct(b.max), b.spread.toFixed(1) + ' pp']),
      theme: 'plain',
      styles: { font: 'helvetica', fontSize: 7.8, textColor: C.text, cellPadding: { top: 1.9, bottom: 1.9, left: 2, right: 2 } },
      headStyles: { fillColor: C.navy, textColor: C.white, fontStyle: 'bold', fontSize: 7 },
      alternateRowStyles: { fillColor: C.zebra },
      columnStyles: { 0: { fontStyle: 'bold' }, 2: { halign: 'right', textColor: C.greenDk }, 4: { halign: 'right', textColor: C.red }, 5: { halign: 'right', fontStyle: 'bold', textColor: C.amber } },
      didParseCell: (d) => { if (d.section === 'head' && [2, 4, 5].includes(d.column.index)) d.cell.styles.halign = 'right' },
      willDrawPage: (d) => { if (d.pageNumber > 1) headerContinuacion(doc, o) },
    })
    y = doc.lastAutoTable.finalY + 9
  }

  // Mix de medios de pago
  if (recaudo) {
    const filas = [...sedes, ...(sedes.length > 1 ? [{ ...tot, nombre: 'Consolidado', consolidado: true }] : [])]
    asegurar(18 + filas.length * 7)
    y = tituloSeccion(doc, y, 'Con qué le pagan a cada sede', '% del total recaudado')
    y = barrasMix(doc, y + 4, filas) + 9
  }

  // Detalle comparativo
  const tono = (c, s) => {
    const ref = pctDe(tot, c.key)
    if (!ref) return null
    const dif = pctDe(s, c.key) - ref
    if (Math.abs(dif) < ref * 0.15) return null
    if (c.sentido === 'neutro') return 'dif'
    return (c.sentido === 'menos_mejor' ? dif > 0 : dif < 0) ? 'peor' : 'mejor'
  }
  const nCol = sedes.length + 2
  const celda = (fila, c, extra = {}) => ({ content: `${pct(pctDe(fila, c.key))}\n${fmt(fila[c.key])}`, ...extra })
  const body = [[baseLabel, ...sedes.map(s => fmt(s[base])), fmt(tot[base])].map(t => ({ content: t, _fila: 'base' }))]
  const grupos = []
  conceptos.forEach(c => {
    let g = grupos.find(x => x.nombre === c.grupo)
    if (!g) grupos.push(g = { nombre: c.grupo, items: [] })
    g.items.push(c)
  })
  grupos.forEach(g => {
    body.push([{ content: g.nombre.toUpperCase(), colSpan: nCol, _fila: 'grupo' }])
    g.items.forEach(c => body.push([c.label, ...sedes.map(s => celda(s, c, { _tono: tono(c, s) })), celda(tot, c, { _total: true })]))
  })
  body.push([{ content: 'OPERACIÓN', colSpan: nCol, _fila: 'grupo' }])
  body.push(['Días operados', ...sedes.map(s => String(s.dias_operados)), { content: String(tot.dias_operados || 0), _total: true }])
  body.push(['Venta neta / día', ...sedes.map(s => fmt(ventaDia(s))), { content: fmt(ventaDia(tot)), _total: true }])
  body.push(['Participación', ...sedes.map(s => pct(participacion(s))), { content: '100.0%', _total: true }])

  const TONOS = { peor: [[254, 226, 226], C.red], mejor: [[220, 252, 231], C.greenDk], dif: [[224, 242, 254], [2, 132, 199]] }
  asegurar(40)
  y = tituloSeccion(doc, y, 'Detalle comparativo', `% sobre ${baseLabel.toLowerCase()} · resaltado lo que se aparta más de 15% del consolidado`)
  autoTable(doc, {
    startY: y + 1,
    margin: { left: M, right: M, top: 22, bottom: FOOTER_H + 4 },
    head: [['Concepto', ...sedes.map(s => s.nombre), 'Consolidado']],
    body,
    theme: 'plain',
    styles: { font: 'helvetica', fontSize: sedes.length > 7 ? 6.4 : 7.4, textColor: C.text, cellPadding: { top: 1.6, bottom: 1.6, left: 2, right: 2 }, halign: 'right', valign: 'middle' },
    headStyles: { fillColor: C.navy, textColor: C.white, fontStyle: 'bold', fontSize: 6.8 },
    columnStyles: { 0: { halign: 'left', cellWidth: 34 } },
    didParseCell: (d) => {
      if (d.section === 'head' && d.column.index === 0) d.cell.styles.halign = 'left'
      if (d.section !== 'body') return
      const raw = d.cell.raw || {}
      const fila = (d.row.raw[0] || {})._fila
      if (fila === 'grupo') {
        Object.assign(d.cell.styles, { halign: 'left', fontStyle: 'bold', fontSize: 6.6, fillColor: [241, 245, 249], textColor: C.navy2 })
        return
      }
      if (fila === 'base') Object.assign(d.cell.styles, { fontStyle: 'bold', fillColor: C.zebra, textColor: C.navy })
      if (d.column.index === 0 && fila !== 'base') d.cell.styles.cellPadding = { top: 1.6, bottom: 1.6, left: 5, right: 2 }
      if (raw._total || d.column.index === nCol - 1) Object.assign(d.cell.styles, { fillColor: [236, 254, 255], fontStyle: 'bold', textColor: C.navy })
      if (raw._tono) {
        const [bg, fg] = TONOS[raw._tono]
        Object.assign(d.cell.styles, { fillColor: bg, textColor: fg, fontStyle: 'bold' })
      }
    },
    willDrawPage: (d) => { if (d.pageNumber > 1) headerContinuacion(doc, o) },
  })
  y = doc.lastAutoTable.finalY + 4
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(6.8)
  doc.setTextColor(...C.muted)
  const nota = doc.splitTextToSize('Rojo = peor que el consolidado, verde = mejor, azul = distinto (medios de pago e impuestos). Los medios de pago suman el dinero recaudado, que incluye impuestos y propinas: contra la venta neta pueden pasar del 100%.', W - 2 * M)
  doc.text(nota, M, y)
  y += nota.length * 3.2 + 8

  // Evolución mensual de la métrica elegida en pantalla
  const meses = [...new Set(serie.map(r => r.periodo))].sort()
  const conc = conceptos.find(c => c.key === metrica)
  if (meses.length > 1 && conc) {
    const mapa = new Map(serie.map(r => [`${r.ccosto}|${r.periodo}`, r]))
    const filasMes = meses.map(m => {
      const delMes = serie.filter(r => r.periodo === m)
      const consol = { [base]: delMes.reduce((s, r) => s + num(r[base]), 0), [metrica]: delMes.reduce((s, r) => s + num(r[metrica]), 0) }
      return [labelMes(m), ...sedes.map(s => { const r = mapa.get(`${s.ccosto}|${m}`); return r ? pct(pctDe(r, metrica)) : '—' }), { content: pct(pctDe(consol, metrica)), _total: true }]
    })
    asegurar(30 + meses.length * 6)
    y = tituloSeccion(doc, y, `Evolución mes a mes: ${conc.label}`, `% sobre ${baseLabel.toLowerCase()} · "—" = sin ventas ese mes`)
    autoTable(doc, {
      startY: y + 1,
      margin: { left: M, right: M, top: 22, bottom: FOOTER_H + 4 },
      head: [['Mes', ...sedes.map(s => s.nombre), 'Consolidado']],
      body: filasMes,
      theme: 'plain',
      styles: { font: 'helvetica', fontSize: sedes.length > 7 ? 6.4 : 7.4, textColor: C.text, cellPadding: { top: 1.7, bottom: 1.7, left: 2, right: 2 }, halign: 'right' },
      headStyles: { fillColor: C.navy, textColor: C.white, fontStyle: 'bold', fontSize: 6.8 },
      alternateRowStyles: { fillColor: C.zebra },
      columnStyles: { 0: { halign: 'left', fontStyle: 'bold', cellWidth: 34 } },
      didParseCell: (d) => {
        if (d.section === 'head' && d.column.index === 0) d.cell.styles.halign = 'left'
        if (d.section === 'body' && d.column.index === nCol - 1) Object.assign(d.cell.styles, { fillColor: [236, 254, 255], fontStyle: 'bold', textColor: C.navy })
      },
      willDrawPage: (d) => { if (d.pageNumber > 1) headerContinuacion(doc, o) },
    })
  }

  pies(doc, o)
  return doc
}
