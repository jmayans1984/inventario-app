// ================================================================
// TESORERÍA - REPORTE MOVIMIENTOS POR CUENTA
// ================================================================

const API_BASE_REPORTE = 'https://inventario-app-production-e8c8.up.railway.app/api';
let movimientosReporteData = [];

function cargarReporteMovimientos() {
    const contentDiv = document.getElementById('reporteMovibanContent');
    
    const hoy = new Date();
    const primerDia = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const ultimoDia = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0);
    
    const fechaInicialStr = hoyLocal(primerDia);
    const fechaFinalStr = hoyLocal(ultimoDia);
    
    contentDiv.innerHTML = `
        <div class="fl-card">
            <div class="fl-sec">Filtros</div>
            <div class="fl-campos">
                <div class="filter-group">
                    <label class="filter-label">Cuenta bancaria</label>
                    <select id="cuentaBancariaReporte" class="filter-select" onchange="generarReporteMovimientos()">
                        <option value="">Cargando...</option>
                    </select>
                </div>
                <div class="fl-2">
                    <div class="filter-group">
                        <label class="filter-label">Fecha inicial</label>
                        <input type="date" id="fechaInicialReporte" class="filter-input" value="${fechaInicialStr}" onchange="generarReporteMovimientos()">
                    </div>
                    <div class="filter-group">
                        <label class="filter-label">Fecha final</label>
                        <input type="date" id="fechaFinalReporte" class="filter-input" value="${fechaFinalStr}" onchange="generarReporteMovimientos()">
                    </div>
                </div>
            </div>
        </div>

        <div id="resumenReporte" style="display: none;"></div>
        <div id="tablaReporte" style="display: none;"></div>
    `;

    cargarCuentasReporte();
}

async function cargarCuentasReporte() {
    try {
        const response = await fetch(`${API_BASE_REPORTE}/cuentas-bancarias?empresa=${sesion.empresa}`);
        const data = await response.json();

        if (data.success) {
            const select = document.getElementById('cuentaBancariaReporte');
            let html = '<option value="">-- Seleccione una cuenta --</option>';
            data.data.forEach(cuenta => {
                html += `<option value="${cuenta.codigo}">${cuenta.nombre_cta}</option>`;
            });
            select.innerHTML = html;
        }
    } catch (error) {
        console.error('Error cargando cuentas:', error);
    }
}

async function generarReporteMovimientos() {
    const cuenta = document.getElementById('cuentaBancariaReporte').value;
    const fechaInicial = document.getElementById('fechaInicialReporte').value;
    const fechaFinal = document.getElementById('fechaFinalReporte').value;

    if (!cuenta || !fechaInicial || !fechaFinal) {
        document.getElementById('resumenReporte').style.display = 'none';
        document.getElementById('tablaReporte').style.display = 'none';
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_REPORTE}/movimientos-bancarios?empresa=${sesion.empresa}&cuenta=${cuenta}&fecha_inicial=${fechaInicial}&fecha_final=${fechaFinal}`
        );
        const data = await response.json();

        if (data.success) {
            movimientosReporteData = data.data;
            renderReporteMovimientos(data.resumen);
        }
    } catch (error) {
        console.error('Error cargando movimientos:', error);
    }
}

function renderReporteMovimientos(resumen) {
    const resumenDiv = document.getElementById('resumenReporte');
    resumenDiv.style.display = 'block';
    resumenDiv.innerHTML = `
        <div class="rp-kpis">
            <div class="rp-kpi"><span>Saldo inicial</span><b class="k-azul">${formatCurrency(resumen.saldo_inicial)}</b></div>
            <div class="rp-kpi"><span>Saldo final</span><b class="k-ambar">${formatCurrency(resumen.saldo_final)}</b></div>
            <div class="rp-kpi"><span>Ingresos</span><b class="k-verde">+${formatCurrency(resumen.total_ingresos)}</b></div>
            <div class="rp-kpi"><span>Egresos</span><b class="k-rojo">-${formatCurrency(resumen.total_egresos)}</b></div>
        </div>
    `;

    const tablaDiv = document.getElementById('tablaReporte');
    tablaDiv.style.display = 'block';

    if (movimientosReporteData.length === 0) {
        tablaDiv.innerHTML = '<div class="rp-vacio">No hay movimientos en el período seleccionado</div>';
        return;
    }

    let html = `<div class="fl-card rp-lista"><div class="fl-sec">Movimientos (${movimientosReporteData.length})</div>`;

    movimientosReporteData.forEach(mov => {
        const fechaParts = mov.fecha.split('T')[0].split('-');
        const fecha = `${fechaParts[2]}/${fechaParts[1]}/${fechaParts[0].substring(2)}`;
        const ingreso = parseFloat(mov.ingreso || 0);
        const egreso = parseFloat(mov.egreso || 0);
        const monto = ingreso > 0
            ? `<em class="k-verde">+${formatCurrency(ingreso)}</em>`
            : `<em class="k-rojo">-${formatCurrency(egreso)}</em>`;

        html += `
            <div class="rp-item">
                <div class="rp-i1"><b>${mov.beneficiario || '-'}</b>${monto}</div>
                <div class="rp-i2">${mov.concepto || '-'}</div>
                <div class="rp-i3"><span>${fecha}</span></div>
            </div>`;
    });

    html += '</div>';
    tablaDiv.innerHTML = html;
}

function formatCurrency(value) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(parseFloat(value || 0));
}
