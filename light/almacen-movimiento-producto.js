// ================================================================
// ALMACÉN - REPORTE MOVIMIENTO POR PRODUCTO
// Detalle día a día de entradas, salidas y ventas por rango
// ================================================================

const API_BASE = 'https://inventario-app-production-e8c8.up.railway.app/api';

window.addEventListener('load', () => {
    if (!localStorage.getItem('empresaActual') || !localStorage.getItem('usuario')) {
        window.location.href = 'index.html';
        return;
    }
    initMovProducto();
});

let centrosCosto = [];
let rawRows = [];
let stockInicialMap = {};
let filtroProducto = '';

function getEmpresa() {
    return localStorage.getItem('empresaActual') || (window.sesion && window.sesion.empresa) || '';
}

function fmtNum(v) {
    const n = parseFloat(v) || 0;
    return n.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function fmtFecha(f) {
    if (!f) return '';
    const s = String(f).split('T')[0];
    const [y, m, d] = s.split('-');
    return `${m}/${d}/${y}`;
}

// ── Init ──────────────────────────────────────────────────────────
async function initMovProducto() {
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

    document.getElementById('movProductoContent').innerHTML = `
        <div class="fl-card">
            <div class="fl-sec">Filtros</div>
            <div class="fl-campos">
                <div class="fl-2">
                    <div class="filter-group">
                        <label class="filter-label">Fecha inicio *</label>
                        <input type="date" id="mpFechaIni" class="filter-input" value="${primerDiaMes}">
                    </div>
                    <div class="filter-group">
                        <label class="filter-label">Fecha fin *</label>
                        <input type="date" id="mpFechaFin" class="filter-input" value="${hoy}">
                    </div>
                </div>
                <div class="filter-group">
                    <label class="filter-label">Centro de costo *</label>
                    <select id="mpCcosto" class="filter-select">
                        <option value="">Selecciona</option>
                        ${centrosCosto.map(cc => `<option value="${cc.codigo}">${cc.nombre}</option>`).join('')}
                    </select>
                </div>
                <div class="filter-group" id="mpFiltroProdWrap" style="display:none">
                    <label class="filter-label">Producto (opcional)</label>
                    <select id="mpFiltroProd" class="filter-select" onchange="filtroProducto=this.value;renderReporte()">
                        <option value="">Todos los productos</option>
                    </select>
                </div>
                <button class="btn-ligero-am" onclick="generarMovProducto()">Generar</button>
            </div>
        </div>
        <div id="mpError" class="rc-error" style="display:none"></div>
        <div id="mpReporte"></div>
    `;
}

// ── Generar ───────────────────────────────────────────────────────
async function generarMovProducto() {
    const fechaIni = document.getElementById('mpFechaIni').value;
    const fechaFin = document.getElementById('mpFechaFin').value;
    const ccosto   = document.getElementById('mpCcosto').value;
    const errEl    = document.getElementById('mpError');
    errEl.style.display = 'none';

    if (!fechaIni || !fechaFin || !ccosto) {
        errEl.textContent = 'Fechas y Centro de Costo son requeridos';
        errEl.style.display = 'block';
        return;
    }

    document.getElementById('mpReporte').innerHTML =
        '<div class="rp-vacio">Generando reporte...</div>';
    rawRows = [];
    stockInicialMap = {};
    filtroProducto = '';

    try {
        const params = new URLSearchParams({
            empresa:      getEmpresa(),
            ccosto:       ccosto,
            fecha_inicio: fechaIni,
            fecha_fin:    fechaFin,
        });
        const res  = await fetch(`${API_BASE}/almacen/reporte-movimiento-producto?${params}`);
        const data = await res.json();
        if (!data.success && data.error) throw new Error(data.error);
        rawRows = data.data || [];
        stockInicialMap = data.stock_inicial_map || {};

        // Poblar filtro de productos
        const seen = new Map();
        rawRows.forEach(r => { if (!seen.has(r.codigo)) seen.set(r.codigo, r.nombre); });
        const opts = [...seen.entries()].sort((a, b) => a[1].localeCompare(b[1]));
        const sel = document.getElementById('mpFiltroProd');
        sel.innerHTML = '<option value="">Todos los productos</option>' +
            opts.map(([cod, nom]) => `<option value="${cod}">${nom}</option>`).join('');
        document.getElementById('mpFiltroProdWrap').style.display = rawRows.length ? 'flex' : 'none';

        renderReporte();
    } catch (e) {
        console.error('Error mov producto:', e);
        errEl.textContent = (e.message || 'Error al generar el reporte');
        errEl.style.display = 'block';
        document.getElementById('mpReporte').innerHTML = '';
    }
}

// ── Agrupar grupo → producto → días + saldos acumulados ──────────
function productosAgrupados() {
    if (!rawRows.length) return [];

    const rows = filtroProducto
        ? rawRows.filter(r => r.codigo === filtroProducto)
        : rawRows;

    const grupoMap = new Map();
    for (const row of rows) {
        const gKey = row.grupo_codigo || '999';
        const gNom = row.grupo_nombre || 'Sin Grupo';
        if (!grupoMap.has(gKey)) grupoMap.set(gKey, { key: gKey, nombre: gNom, productos: new Map() });

        const grupo = grupoMap.get(gKey);
        if (!grupo.productos.has(row.codigo)) {
            grupo.productos.set(row.codigo, {
                codigo: row.codigo,
                nombre: row.nombre,
                und: row.und,
                stockInicial: parseFloat(stockInicialMap[row.codigo] ?? 0),
                dias: [],
            });
        }
        grupo.productos.get(row.codigo).dias.push({
            fecha:    row.fecha,
            tipo:     row.tipo || '',
            entradas: parseFloat(row.entradas) || 0,
            salidas:  parseFloat(row.salidas)  || 0,
            ventas:   parseFloat(row.ventas)   || 0,
        });
    }

    const result = [];
    for (const [, grupo] of grupoMap) {
        const productos = [];
        for (const [, prod] of grupo.productos) {
            let saldo = prod.stockInicial;
            for (const dia of prod.dias) {
                dia.saldoAnterior = saldo;
                saldo = saldo + dia.entradas - dia.salidas - dia.ventas;
                dia.saldoFinal = saldo;
            }
            prod.stockFinal    = saldo;
            prod.totalEntradas = prod.dias.reduce((s, d) => s + d.entradas, 0);
            prod.totalSalidas  = prod.dias.reduce((s, d) => s + d.salidas,  0);
            prod.totalVentas   = prod.dias.reduce((s, d) => s + d.ventas,   0);
            productos.push(prod);
        }
        result.push({ key: grupo.key, nombre: grupo.nombre, productos });
    }
    return result;
}

function tipoBadgeColor(tipo) {
    const t = (tipo || '').toUpperCase();
    if (t.includes('COMPRA') || t.includes('ENTRADA')) return '#10b981';
    if (t.includes('VENTA'))    return '#ef4444';
    if (t.includes('SALIDA'))   return '#f59e0b';
    if (t.includes('AJUSTE'))   return '#C88A00';
    if (t.includes('DEVOL'))    return '#52525B';
    if (t.includes('TRASLADO')) return '#52525B';
    return '#6C6C70';
}

// ── Render (móvil: card por producto con sus días) ───────────────
function renderReporte() {
    const grupos = productosAgrupados();

    if (grupos.length === 0) {
        document.getElementById('mpReporte').innerHTML =
            '<div class="rp-vacio">No hay movimientos para el período y Centro de Costo seleccionados</div>';
        return;
    }

    // KPIs
    const totalProductos = grupos.reduce((s, g) => s + g.productos.length, 0);
    const totalEntradas  = grupos.reduce((s, g) => s + g.productos.reduce((ss, p) => ss + p.totalEntradas, 0), 0);
    const totalSalidas   = grupos.reduce((s, g) => s + g.productos.reduce((ss, p) => ss + p.totalSalidas, 0), 0);
    const totalVentas    = grupos.reduce((s, g) => s + g.productos.reduce((ss, p) => ss + p.totalVentas, 0), 0);

    let html = `
        <div class="rp-kpis rp-kpis4">
            <div class="rp-kpi"><span>Prods.</span><b>${totalProductos}</b></div>
            <div class="rp-kpi"><span>Entradas</span><b class="k-verde">${fmtNum(totalEntradas)}</b></div>
            <div class="rp-kpi"><span>Salidas</span><b class="k-ambar">${fmtNum(totalSalidas)}</b></div>
            <div class="rp-kpi"><span>Ventas</span><b class="k-rojo">${fmtNum(totalVentas)}</b></div>
        </div>`;

    grupos.forEach(grupo => {
        html += `<div class="fl-sec mp-grupo">${grupo.nombre}</div>`;

        grupo.productos.forEach(prod => {
            html += `
            <div class="fl-card mp-prod">
                <div class="mp-cab">
                    <div style="min-width:0">
                        <div class="mp-nom">${prod.nombre}</div>
                        <div class="mp-sub">${prod.codigo} · ${prod.und} · ${prod.dias.length} movimiento(s)</div>
                    </div>
                    <div class="mp-ini"><span>Inicial</span><b>${fmtNum(prod.stockInicial)}</b></div>
                </div>`;

            prod.dias.forEach(dia => {
                const col = tipoBadgeColor(dia.tipo);
                let mov = '';
                if (dia.entradas > 0) mov += `<em class="k-verde">+${fmtNum(dia.entradas)}</em>`;
                if (dia.salidas > 0)  mov += `<em class="k-ambar">-${fmtNum(dia.salidas)}</em>`;
                if (dia.ventas > 0)   mov += `<em class="k-rojo">-${fmtNum(dia.ventas)}</em>`;
                if (!mov) mov = '<em>—</em>';
                html += `
                <div class="mp-dia">
                    <div class="mp-d1">
                        <span class="mp-fecha">${fmtFecha(dia.fecha)}</span>
                        <span class="mp-tipo" style="background:${col}1a;color:${col}">${dia.tipo}</span>
                    </div>
                    <div class="mp-d2">
                        <span class="mp-ant">${fmtNum(dia.saldoAnterior)} →</span>
                        <span class="mp-mov">${mov}</span>
                        <b class="mp-saldo ${dia.saldoFinal < 0 ? 'k-rojo' : ''}">${fmtNum(dia.saldoFinal)}</b>
                    </div>
                </div>`;
            });

            html += `
                <div class="mp-tot">
                    <span>Entradas <b class="k-verde">${fmtNum(prod.totalEntradas)}</b></span>
                    <span>Salidas <b class="k-ambar">${fmtNum(prod.totalSalidas)}</b></span>
                    <span>Ventas <b class="k-rojo">${fmtNum(prod.totalVentas)}</b></span>
                    <span>Final <b class="${prod.stockFinal < 0 ? 'k-rojo' : 'k-azul'}">${fmtNum(prod.stockFinal)}</b></span>
                </div>
            </div>`;
        });
    });

    document.getElementById('mpReporte').innerHTML = html;
}
