// ================================================================
// ALMACÉN - REPORTE CONSUMOS DE PRODUCTOS
// Salidas por venta en un período por Centro de Costo
// ================================================================

const API_BASE = 'https://inventario-app-production-e8c8.up.railway.app/api';

window.addEventListener('load', () => {
    if (!localStorage.getItem('empresaActual') || !localStorage.getItem('usuario')) {
        window.location.href = 'index.html';
        return;
    }
    initConsumos();
});

let centrosCosto = [];
let filas = [];
let ccostosSeleccionados = [];

function getEmpresa() {
    return localStorage.getItem('empresaActual') || (window.sesion && window.sesion.empresa) || '';
}

function formatNum(n) {
    const num = parseFloat(n);
    if (isNaN(num)) return '0.00';
    return num.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtFecha(str) {
    if (!str) return '';
    const [y, m, d] = str.split('-');
    return `${m}/${d}/${y}`;
}

function nombresCcostos() {
    if (!ccostosSeleccionados.length) return '';
    if (ccostosSeleccionados.length === centrosCosto.length) return 'Todos los centros';
    return ccostosSeleccionados
        .map(cod => centrosCosto.find(c => c.codigo === cod)?.nombre || cod)
        .join(', ');
}

// ── Init ──────────────────────────────────────────────────────────
async function initConsumos() {
    try {
        const res  = await fetch(`${API_BASE}/ccostos?empresa=${getEmpresa()}`);
        const data = await res.json();
        centrosCosto = data.data || [];
    } catch (e) { console.error('Error cargando CC:', e); }
    renderFormulario();
}

function renderFormulario() {
    const hoy = hoyLocal();
    const primerDiaMes = hoyLocal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

    document.getElementById('consumosContent').innerHTML = `
        <div class="fl-card">
            <div class="fl-sec">Período</div>
            <div class="fl-2">
                <div class="filter-group">
                    <label class="filter-label">Fecha desde *</label>
                    <input type="date" id="rcFechaIni" class="filter-input" value="${primerDiaMes}">
                </div>
                <div class="filter-group">
                    <label class="filter-label">Fecha hasta *</label>
                    <input type="date" id="rcFechaFin" class="filter-input" value="${hoy}">
                </div>
            </div>
        </div>
        <div class="fl-card">
            <div class="fl-sec">Centros de costo *</div>
            <div class="rc-lista">
                <label class="rc-op rc-op-todos">
                    <input type="checkbox" id="rcTodos" onchange="toggleTodosCC(this.checked)">
                    <span>Seleccionar todos</span>
                </label>
                ${centrosCosto.map(cc => `
                    <label class="rc-op">
                        <input type="checkbox" class="rc-cc-check" value="${cc.codigo}" onchange="actualizarSeleccionCC()">
                        <span>${cc.nombre}</span>
                    </label>
                `).join('')}
            </div>
        </div>
        <div class="fl-acciones">
            <button class="btn-ligero-am" onclick="generarConsumos()">Generar</button>
            <button class="btn-ligero-no" id="rcBtnPdf" style="display:none" onclick="exportarPDF()">Exportar PDF</button>
        </div>
        <div id="rcError" class="rc-error" style="display:none"></div>
        <div id="rcReporte"></div>
    `;
}

function toggleTodosCC(checked) {
    document.querySelectorAll('.rc-cc-check').forEach(c => c.checked = checked);
    actualizarSeleccionCC();
}

function actualizarSeleccionCC() {
    ccostosSeleccionados = [...document.querySelectorAll('.rc-cc-check:checked')].map(c => c.value);
    const todos = document.getElementById('rcTodos');
    if (todos) todos.checked = ccostosSeleccionados.length === centrosCosto.length;
}

// ── Generar ───────────────────────────────────────────────────────
async function generarConsumos() {
    const fechaIni = document.getElementById('rcFechaIni').value;
    const fechaFin = document.getElementById('rcFechaFin').value;
    const errEl    = document.getElementById('rcError');
    errEl.style.display = 'none';

    if (!fechaIni || !fechaFin || !ccostosSeleccionados.length) {
        errEl.textContent = 'Fechas y al menos un Centro de Costo son requeridos';
        errEl.style.display = 'block';
        return;
    }

    document.getElementById('rcReporte').innerHTML =
        '<div class="rp-vacio">Generando reporte...</div>';
    filas = [];

    try {
        const params = new URLSearchParams({
            empresa:   getEmpresa(),
            ccostos:   ccostosSeleccionados.join(','),
            fecha_ini: fechaIni,
            fecha_fin: fechaFin,
        });
        const res  = await fetch(`${API_BASE}/almacen/reporte-consumos?${params}`);
        const data = await res.json();
        if (!data.success && data.error) throw new Error(data.error);
        filas = data.data || [];
        renderReporte(fechaIni, fechaFin);
    } catch (e) {
        console.error('Error consumos:', e);
        errEl.textContent = (e.message || 'Error al generar el reporte');
        errEl.style.display = 'block';
        document.getElementById('rcReporte').innerHTML = '';
    }
}

function productosAgrupados() {
    const mapa = new Map();
    for (const p of filas) {
        const key    = p.grupo_codigo || '__sin__';
        const nombre = p.grupo_nombre || 'Sin Grupo';
        if (!mapa.has(key)) mapa.set(key, { key, nombre, items: [] });
        mapa.get(key).items.push(p);
    }
    return Array.from(mapa.values());
}

function totalConsumido()   { return filas.reduce((s, p) => s + parseFloat(p.total_consumido), 0); }
function totalMovimientos() { return filas.reduce((s, p) => s + parseInt(p.num_movimientos), 0); }

// ── Render ────────────────────────────────────────────────────────
function renderReporte(fechaIni, fechaFin) {
    document.getElementById('rcBtnPdf').style.display = filas.length ? 'flex' : 'none';

    if (filas.length === 0) {
        document.getElementById('rcReporte').innerHTML =
            '<div class="rp-vacio">No hay consumos para este período y Centro de Costo</div>';
        return;
    }

    let html = `
        <div class="rp-kpis rp-kpis3">
            <div class="rp-kpi"><span>Productos</span><b>${filas.length}</b></div>
            <div class="rp-kpi"><span>Movim.</span><b class="k-ambar">${totalMovimientos()}</b></div>
            <div class="rp-kpi"><span>Consumido</span><b class="k-rojo">${formatNum(totalConsumido())}</b></div>
        </div>
        <div class="rp-info" style="text-align:center;margin-bottom:12px">
            ${fmtFecha(fechaIni)} → ${fmtFecha(fechaFin)} · ${nombresCcostos()}
        </div>`;

    productosAgrupados().forEach(grupo => {
        html += `<div class="fl-card rp-lista"><div class="fl-sec">${grupo.nombre}</div>`;
        grupo.items.forEach(p => {
            html += `
                <div class="rp-item">
                    <div class="rp-i1"><b>${p.nombre}</b><em class="k-rojo">${formatNum(p.total_consumido)}</em></div>
                    <div class="rp-i3"><span>${p.codigo}</span><span>${p.und}</span><span>${p.num_movimientos} mov.</span></div>
                </div>`;
        });
        html += '</div>';
    });

    html += `<div class="fl-total"><span>Total consumido</span><b class="k-rojo" style="font-size:20px;font-weight:800">${formatNum(totalConsumido())}</b></div>`;
    document.getElementById('rcReporte').innerHTML = html;
}

// ── Exportar PDF (misma lógica que versión web) ───────────────────
function exportarPDF() {
    const { jsPDF } = window.jspdf;
    const fechaIni = document.getElementById('rcFechaIni').value;
    const fechaFin = document.getElementById('rcFechaFin').value;

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
    const PW = doc.internal.pageSize.getWidth();
    const PH = doc.internal.pageSize.getHeight();
    const ML = 8, MR = 8;
    const HEADER_H = 30;

    const hoyDate = new Date();
    const hoyStr = `${String(hoyDate.getMonth()+1).padStart(2,'0')}/${String(hoyDate.getDate()).padStart(2,'0')}/${hoyDate.getFullYear()}`;
    const ccNombres = nombresCcostos();

    function drawHeader() {
        doc.setFillColor(26, 26, 46);
        doc.rect(0, 0, 55, HEADER_H, 'F');
        doc.setFillColor(248, 250, 252);
        doc.rect(55, 0, PW - 55, HEADER_H, 'F');
        doc.setDrawColor(239, 68, 68);
        doc.setLineWidth(0.5);
        doc.line(0, HEADER_H, PW, HEADER_H);

        doc.setTextColor(148, 163, 184);
        doc.setFontSize(6);
        doc.setFont('helvetica', 'normal');
        doc.text('REPORTE', ML, 8);
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('CONSUMOS', ML, 15);
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(252, 165, 165);
        doc.text('SALIDAS POR VENTA', ML, 21);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text('CENTRO DE COSTO:', 59, 8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(26, 26, 46);
        doc.setFontSize(7.5);
        doc.text(ccNombres.slice(0, 70), 59, 14);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text('PERÍODO:', 130, 8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(26, 26, 46);
        doc.setFontSize(7.5);
        doc.text(`${fmtFecha(fechaIni)}  →  ${fmtFecha(fechaFin)}`, 130, 14);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text('PRODUCTOS:', 59, 21);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(26, 26, 46);
        doc.text(String(filas.length), 59 + doc.getTextWidth('PRODUCTOS:') + 2, 21);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text('CONSUMIDO:', 130, 21);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(26, 26, 46);
        doc.text(formatNum(totalConsumido()), 130 + doc.getTextWidth('CONSUMIDO:') + 2, 21);

        doc.setTextColor(0, 0, 0);
    }

    drawHeader();

    const CP = { top: 1.2, bottom: 1.2, left: 3, right: 3 };
    const body = [];
    for (const grupo of productosAgrupados()) {
        body.push([{
            content: grupo.nombre.toUpperCase(),
            colSpan: 5,
            styles: {
                fontStyle: 'bold', fontSize: 7, textColor: [185, 28, 28],
                fillColor: [254, 242, 242], halign: 'left',
                cellPadding: { top: 1.2, bottom: 1.2, left: 4, right: 4 }
            }
        }]);
        for (const p of grupo.items) {
            body.push([p.codigo, p.nombre, p.und, formatNum(p.total_consumido), String(p.num_movimientos)]);
        }
    }

    body.push([
        { content: 'TOTALES', colSpan: 3, styles: { fontStyle: 'bold', fillColor: [26,26,46], textColor: [255,255,255], halign: 'left', cellPadding: CP } },
        { content: formatNum(totalConsumido()), styles: { fontStyle: 'bold', fillColor: [26,26,46], textColor: [252,165,165], halign: 'right', cellPadding: CP } },
        { content: String(totalMovimientos()),  styles: { fontStyle: 'bold', fillColor: [26,26,46], textColor: [255,255,255], halign: 'center', cellPadding: CP } },
    ]);

    doc.autoTable({
        startY: HEADER_H + 3,
        showHead: 'everyPage',
        head: [[
            { content: 'CÓD',        styles: { halign: 'center' } },
            { content: 'PRODUCTO' },
            { content: 'UNIDAD',     styles: { halign: 'center' } },
            { content: 'CONSUMIDO',  styles: { halign: 'right' } },
            { content: 'MOVIM.',     styles: { halign: 'center' } },
        ]],
        body,
        theme: 'plain',
        headStyles: {
            fillColor: [26, 26, 46],
            textColor: [203, 213, 225],
            fontSize: 7, fontStyle: 'bold',
            cellPadding: { top: 1.5, bottom: 1.5, left: 3, right: 3 },
        },
        bodyStyles: { fontSize: 7, cellPadding: CP },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: {
            0: { cellWidth: 14,   halign: 'center' },
            1: { cellWidth: 'auto' },
            2: { cellWidth: 18,   halign: 'center' },
            3: { cellWidth: 28,   halign: 'right',  textColor: [185, 28, 28] },
            4: { cellWidth: 20,   halign: 'center' },
        },
        margin: { left: ML, right: MR, bottom: 16, top: HEADER_H + 2 },
        didDrawPage: () => { drawHeader(); },
    });

    const totalPgs = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPgs; i++) {
        doc.setPage(i);
        doc.setFontSize(6.5);
        doc.setTextColor(150);
        doc.text(`Impreso: ${hoyStr}`, ML, PH - 4);
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text(`Pág. ${i} / ${totalPgs}`, PW - MR - 18, 14);
        doc.setTextColor(0, 0, 0);
    }

    window.open(URL.createObjectURL(doc.output('blob')), '_blank');
}
