// ================================================================
// ALMACÉN - REPORTE FALTANTES Y SOBRANTES (TOMA FÍSICA)
// Suma por producto las diferencias registradas en tomas físicas
// dentro de un rango de fechas y Centros de Costo
// ================================================================

const API_BASE = 'https://inventario-app-production-e8c8.up.railway.app/api';

window.addEventListener('load', () => {
    if (!localStorage.getItem('empresaActual') || !localStorage.getItem('usuario')) {
        window.location.href = 'index.html';
        return;
    }
    initTomaFisica();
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
async function initTomaFisica() {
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

    document.getElementById('tfContent').innerHTML = `
        <div class="fl-card">
            <div class="fl-sec">Período</div>
            <div class="fl-2">
                <div class="filter-group">
                    <label class="filter-label">Fecha desde *</label>
                    <input type="date" id="tfFechaIni" class="filter-input" value="${primerDiaMes}">
                </div>
                <div class="filter-group">
                    <label class="filter-label">Fecha hasta *</label>
                    <input type="date" id="tfFechaFin" class="filter-input" value="${hoy}">
                </div>
            </div>
        </div>
        <div class="fl-card">
            <div class="fl-sec">Centros de costo *</div>
            <div class="rc-lista">
                <label class="rc-op rc-op-todos">
                    <input type="checkbox" id="tfTodos" onchange="toggleTodosCC(this.checked)">
                    <span>Seleccionar todos</span>
                </label>
                ${centrosCosto.map(cc => `
                    <label class="rc-op">
                        <input type="checkbox" class="tf-cc-check" value="${cc.codigo}" onchange="actualizarSeleccionCC()">
                        <span>${cc.nombre}</span>
                    </label>
                `).join('')}
            </div>
        </div>
        <div class="fl-acciones">
            <button class="btn-ligero-am" onclick="generarTomaFisica()">Generar</button>
            <button class="btn-ligero-no" id="tfBtnPdf" style="display:none" onclick="exportarPDF()">Exportar PDF</button>
        </div>
        <div id="tfError" class="rc-error" style="display:none"></div>
        <div id="tfReporte"></div>
    `;
}

function toggleTodosCC(checked) {
    document.querySelectorAll('.tf-cc-check').forEach(c => c.checked = checked);
    actualizarSeleccionCC();
}

function actualizarSeleccionCC() {
    ccostosSeleccionados = [...document.querySelectorAll('.tf-cc-check:checked')].map(c => c.value);
    const todos = document.getElementById('tfTodos');
    if (todos) todos.checked = ccostosSeleccionados.length === centrosCosto.length;
}

// ── Generar ───────────────────────────────────────────────────────
async function generarTomaFisica() {
    const fechaIni = document.getElementById('tfFechaIni').value;
    const fechaFin = document.getElementById('tfFechaFin').value;
    const errEl    = document.getElementById('tfError');
    errEl.style.display = 'none';

    if (!fechaIni || !fechaFin || !ccostosSeleccionados.length) {
        errEl.textContent = 'Fechas y al menos un Centro de Costo son requeridos';
        errEl.style.display = 'block';
        return;
    }

    document.getElementById('tfReporte').innerHTML =
        '<div class="rp-vacio">Generando reporte...</div>';
    filas = [];

    try {
        const params = new URLSearchParams({
            empresa:   getEmpresa(),
            ccostos:   ccostosSeleccionados.join(','),
            fecha_ini: fechaIni,
            fecha_fin: fechaFin,
        });
        const res  = await fetch(`${API_BASE}/almacen/reporte-toma-fisica?${params}`);
        const data = await res.json();
        if (!data.success && data.error) throw new Error(data.error);
        filas = data.data || [];
        renderReporte(fechaIni, fechaFin);
    } catch (e) {
        console.error('Error toma física:', e);
        errEl.textContent = (e.message || 'Error al generar el reporte');
        errEl.style.display = 'block';
        document.getElementById('tfReporte').innerHTML = '';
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

function totalVariacion() { return filas.reduce((s, p) => s + (parseFloat(p.total_sobrante) - parseFloat(p.total_faltante)), 0); }

// ── Render ────────────────────────────────────────────────────────
function renderReporte(fechaIni, fechaFin) {
    document.getElementById('tfBtnPdf').style.display = filas.length ? 'flex' : 'none';

    if (filas.length === 0) {
        document.getElementById('tfReporte').innerHTML =
            '<div class="rp-vacio">No hay tomas físicas con diferencias para este período y Centro de Costo</div>';
        return;
    }

    const varTotal = totalVariacion();
    const clsVar = v => v < 0 ? 'k-ambar' : (v > 0 ? 'k-verde' : '');
    let html = `
        <div class="rp-kpis">
            <div class="rp-kpi"><span>Productos</span><b>${filas.length}</b></div>
            <div class="rp-kpi"><span>Variación</span><b class="${clsVar(varTotal)}">${formatNum(varTotal)}</b></div>
        </div>
        <div class="rp-info" style="text-align:center;margin-bottom:12px">
            ${fmtFecha(fechaIni)} → ${fmtFecha(fechaFin)} · ${nombresCcostos()}
        </div>`;

    productosAgrupados().forEach(grupo => {
        html += `<div class="fl-card rp-lista"><div class="fl-sec">${grupo.nombre}</div>`;
        grupo.items.forEach(p => {
            const variacion = parseFloat(p.total_sobrante) - parseFloat(p.total_faltante);
            html += `
                <div class="rp-item">
                    <div class="rp-i1"><b>${p.nombre}</b><em class="${clsVar(variacion)}">${formatNum(variacion)}</em></div>
                    ${p.descripcion ? `<div class="rp-i2">${p.descripcion}</div>` : ''}
                    <div class="rp-i3"><span>${p.codigo}</span><span>${p.und}</span></div>
                </div>`;
        });
        html += '</div>';
    });

    html += `<div class="fl-total"><span>Variación total</span><b class="${clsVar(varTotal)}" style="font-size:20px;font-weight:800">${formatNum(varTotal)}</b></div>`;
    document.getElementById('tfReporte').innerHTML = html;
}

// ── Exportar PDF (misma lógica que versión web) ───────────────────
function exportarPDF() {
    const { jsPDF } = window.jspdf;
    const fechaIni = document.getElementById('tfFechaIni').value;
    const fechaFin = document.getElementById('tfFechaFin').value;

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
        doc.setDrawColor(8, 145, 178);
        doc.setLineWidth(0.5);
        doc.line(0, HEADER_H, PW, HEADER_H);

        doc.setTextColor(148, 163, 184);
        doc.setFontSize(6);
        doc.setFont('helvetica', 'normal');
        doc.text('REPORTE', ML, 8);
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('FALTANTES Y SOBRANTES', ML, 15);
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(103, 232, 249);
        doc.text('TOMA FÍSICA', ML, 21);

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
        doc.text('VARIACIÓN:', 59, 21);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(26, 26, 46);
        doc.text(formatNum(totalVariacion()), 59 + doc.getTextWidth('VARIACIÓN:') + 2, 21);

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
                fontStyle: 'bold', fontSize: 7, textColor: [8, 100, 140],
                fillColor: [240, 249, 255], halign: 'left',
                cellPadding: { top: 1.2, bottom: 1.2, left: 4, right: 4 }
            }
        }]);
        for (const p of grupo.items) {
            const variacion = parseFloat(p.total_sobrante) - parseFloat(p.total_faltante);
            body.push([
                p.codigo,
                p.nombre,
                p.descripcion || '',
                p.und,
                { content: formatNum(variacion), styles: { textColor: variacion < 0 ? [217,119,6] : (variacion > 0 ? [5,150,105] : [0,0,0]) } },
            ]);
        }
    }

    body.push([
        { content: 'TOTALES', colSpan: 4, styles: { fontStyle: 'bold', fillColor: [26,26,46], textColor: [255,255,255], halign: 'left', cellPadding: CP } },
        { content: formatNum(totalVariacion()), styles: { fontStyle: 'bold', fillColor: [26,26,46], textColor: [255,255,255], halign: 'right', cellPadding: CP } },
    ]);

    doc.autoTable({
        startY: HEADER_H + 3,
        showHead: 'everyPage',
        head: [[
            { content: 'CÓD',          styles: { halign: 'center' } },
            { content: 'PRODUCTO' },
            { content: 'DESCRIPCIÓN' },
            { content: 'UNIDAD',       styles: { halign: 'center' } },
            { content: 'VARIACIÓN',   styles: { halign: 'right' } },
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
            2: { cellWidth: 'auto', textColor: [80, 80, 80] },
            3: { cellWidth: 16,   halign: 'center' },
            4: { cellWidth: 24,   halign: 'right' },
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
