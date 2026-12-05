// ================================================================
// ALMACÉN - GESTIÓN DE INVENTARIO
// Registra movimientos: Entradas, Salidas, Bajas, Traslados
// Filtra productos según bodega maestra o punto venta
// ================================================================

const API_BASE = 'https://inventario-app-production-e8c8.up.railway.app/api';

// Auto-init cuando carga la página
window.addEventListener('load', () => {
    if (!localStorage.getItem('empresaActual') || !localStorage.getItem('usuario')) {
        window.location.href = 'index.html';
        return;
    }
    cargarGestionInventario();
});

let productos = [];
let bodegaMaestraCC = null;
let centrosCosto = [];
let cantidades = {};
let busquedaProducto = '';

function getEmpresa() {
    return localStorage.getItem('empresaActual') || (window.sesion && getEmpresa()) || '';
}

const TIPOS_OP = [
    { label: 'ENTRADA DE ALMACÉN',       value: 'ENTRADA' },
    { label: 'SALIDA DE ALMACÉN',        value: 'SALIDA' },
    { label: 'SALIDA POR BAJA',          value: 'BAJA' },
    { label: 'TRASLADO ENTRE ALMACENES', value: 'TRASLADO' },
];

async function cargarGestionInventario() {
    console.log('🔄 Cargando Gestión de Inventario...');

    await Promise.all([
        cargarCentrosCosto(),
        cargarBodegaMaestra(),
    ]);

    renderFormulario();
}

async function cargarCentrosCosto() {
    try {
        const res = await fetch(`${API_BASE}/ccostos?empresa=${getEmpresa()}`);
        const data = await res.json();
        centrosCosto = data.data || [];
        console.log('✓ Centros de costo cargados:', centrosCosto.length);
    } catch (e) {
        console.error('Error cargando CC:', e);
    }
}

async function cargarBodegaMaestra() {
    try {
        const res = await fetch(`${API_BASE}/empresas/bodega-maestra?empresa=${getEmpresa()}`);
        const data = await res.json();
        if (data.success) {
            bodegaMaestraCC = data.data.bodega_maestra;
            console.log('✓ Bodega maestra:', bodegaMaestraCC);
        }
    } catch (e) {
        console.error('Error cargando bodega maestra:', e);
    }
}

async function cargarProductos() {
    const ccSel = document.getElementById('ccOrigen').value;

    if (!ccSel) {
        document.getElementById('gridProductos').innerHTML =
            '<div style="padding:20px;text-align:center;color:var(--text-tertiary)">Selecciona un Centro de Costo</div>';
        return;
    }

    document.getElementById('gridProductos').innerHTML =
        '<div style="padding:20px;text-align:center;color:var(--text-secondary)">⏳ Cargando productos...</div>';

    try {
        const res = await fetch(`${API_BASE}/almacen/productos`, {
            headers: { 'x-empresa': getEmpresa() }
        });
        const data = await res.json();
        let todos = data.data || [];

        // Filtrar según bodega maestra o punto venta
        const esBodegaMaestra = bodegaMaestraCC && (bodegaMaestraCC === ccSel);
        if (esBodegaMaestra) {
            productos = todos.filter(p => p.control === 'SI');
            console.log('📦 Bodega Maestra: filtrando por control=SI', productos.length, 'items');
        } else {
            productos = todos.filter(p => p.visible_operacional === 'SI');
            console.log('🏪 Punto de Venta: filtrando por para_venta=SI', productos.length, 'items');
        }

        cantidades = {};
        busquedaProducto = '';
        if (window.gesReiniciarHistorial) window.gesReiniciarHistorial();
        renderProductos();
    } catch (e) {
        console.error('Error cargando productos:', e);
        document.getElementById('gridProductos').innerHTML =
            '<div style="padding:20px;text-align:center;color:#ef4444">❌ Error cargando productos</div>';
    }
}

function filtrarProductos(valor) {
    busquedaProducto = valor;
    renderProductos();
}

function renderProductos() {
    if (productos.length === 0) {
        document.getElementById('gridProductos').innerHTML =
            '<div style="padding:20px;text-align:center;color:var(--text-tertiary)">No hay productos disponibles</div>';
        return;
    }

    const q = busquedaProducto.trim().toLowerCase();
    const productosFiltrados = q
        ? productos.filter(p => p.nombre.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q))
        : productos;

    if (productosFiltrados.length === 0) {
        document.getElementById('gridProductos').innerHTML =
            '<div style="padding:20px;text-align:center;color:var(--text-tertiary)">Sin resultados para la búsqueda</div>';
        return;
    }

    // Agrupar por grupo de productos
    const grupos = {};
    productosFiltrados.forEach(p => {
        const key = p.grupo || '__sin_grupo__';
        const nombre = p.grupo_nombre || 'Sin Categoría';
        if (!grupos[key]) grupos[key] = { nombre, items: [] };
        grupos[key].items.push(p);
    });

    let html = '<table class="grid-table">';
    html += '<thead><tr><th style="width:70px">CÓDIGO</th><th>NOMBRE</th><th style="width:50px">UND</th><th style="width:80px">CANTIDAD</th></tr></thead><tbody>';

    Object.entries(grupos).forEach(([key, grupo]) => {
        html += `<tr>
            <td colspan="4" class="mf-grupo">
                ${grupo.nombre}
            </td>
        </tr>`;

        grupo.items.forEach(p => {
            const cant = cantidades[p.codigo] || '';
            html += `<tr onfocusin="this.style.background='rgba(245,158,11,.18)'" onfocusout="this.style.background=''">
                <td><span class="mf-cod">${p.codigo}</span></td>
                <td class="mf-nom" style="padding:8px">${p.nombre}</td>
                <td style="text-align:center;font-size:12px;font-weight:600;padding:8px">${p.und}</td>
                <td style="padding:8px">
                    <input type="number"
                        class="cant-input"
                        data-codigo="${p.codigo}"
                        value="${cant}"
                        placeholder="0"
                        step="0.01"
                        min="0"
                        onchange="guardarCantidad(this)"
                        style="width:100%;padding:6px;border:1px solid var(--border);border-radius:6px;font-size:14px">
                </td>
            </tr>`;
        });
    });

    html += '</tbody></table>';
    document.getElementById('gridProductos').innerHTML = html;
    actualizarFooter();
}

function guardarCantidad(el) {
    const codigo = el.dataset.codigo;
    const val = el.value;
    if (val && val !== '0') {
        cantidades[codigo] = parseFloat(val);
    } else {
        delete cantidades[codigo];
    }
    actualizarFooter();
}

function actualizarFooter() {
    const count = Object.keys(cantidades).length;
    const btnGuardar = document.getElementById('btnGuardar');
    btnGuardar.disabled = count === 0;
    document.getElementById('productosConCant').textContent = count;
}

function renderFormulario() {
    const html = `
        <div class="filters-container mf-form">
            <div class="filter-group">
                <label class="filter-label">Fecha *</label>
                <input type="date" id="fecha" class="filter-input"
                    value="${new Date().toISOString().slice(0, 10)}">
            </div>
            <div class="filter-group">
                <label class="filter-label">Tipo de Operación *</label>
                <select id="tipoOp" class="filter-select" onchange="onTipoOpChange()">
                    <option value="">— Selecciona —</option>
                    ${TIPOS_OP.map(t => `<option value="${t.value}">${t.label}</option>`).join('')}
                </select>
            </div>
            <div class="filter-group">
                <label class="filter-label" id="lblCcOrigen">Centro de Costo *</label>
                <select id="ccOrigen" class="filter-select" onchange="cargarProductos(); renderCcDestinoOptions();">
                    <option value="">— Selecciona —</option>
                    ${centrosCosto.map(cc => `<option value="${cc.codigo}">${cc.nombre}</option>`).join('')}
                </select>
            </div>
            <div class="filter-group" id="wrapCcDestino" style="display:none">
                <label class="filter-label">CC Destino *</label>
                <select id="ccDestino" class="filter-select"></select>
            </div>
            <div class="filter-group">
                <label class="filter-label">Observaciones</label>
                <input type="text" id="observaciones" class="filter-input"
                    placeholder="Descripción del movimiento..." maxlength="120">
            </div>
        </div>

        <div class="ge-scan" id="geScan">
            <div class="ge-scan-top">
                <span class="ge-resumen"><span id="geResumen"></span> <span class="ge-modo-txt" id="geModoTxt"></span></span>
                <button type="button" class="mf-btn-am" onclick="gesCerrarEscaneo()">Listo</button>
            </div>
            <div class="ge-cam" id="geCam">
                <video id="geVideo" autoplay muted playsinline></video>
                <div class="ge-reticle"><span></span></div>
                <div class="ge-cam-btns">
                    <button type="button" class="ge-modo" onclick="gesModo()" aria-label="Activar modo descontar">+</button>
                    <button type="button" id="geZoom" onclick="gesCamZoom()" aria-label="Zoom" hidden>1×</button>
                    <button type="button" id="geTorch" onclick="gesCamLinterna()" aria-label="Linterna" hidden><i data-icono="rayo"></i></button>
                    <button type="button" onclick="gesCamApagar()" aria-label="Cerrar cámara"><i data-icono="equis"></i></button>
                </div>
                <div class="ge-cam-msg" id="geCamMsg">Apunta al código de barras</div>
            </div>
            <div class="ge-entrada">
                <input type="text" id="geCodigo" placeholder="Código de barras (lector Bluetooth o escribir)"
                    inputmode="text" autocomplete="off" onkeydown="gesCodigoKey(event)">
                <button type="button" class="mf-btn-am" onclick="gesEnviarCodigo()">Sumar</button>
            </div>
            <div class="ge-ultimo" id="geUltimo">Cada código escaneado suma a la cantidad del producto.</div>
        </div>

        <div class="table-container" style="margin-top:14px">
            <div class="mf-prodbar">
                <span class="mf-prodtit">Productos de Inventario</span>
                <div class="mf-prodtools">
                    <input type="text" id="buscarProducto" placeholder="Buscar producto..."
                        oninput="filtrarProductos(this.value)">
                    <button class="btn btn-secondary mf-btn-am" onclick="limpiarCantidades()">Limpiar</button>
                </div>
            </div>
            <div id="gridProductos" style="overflow-x:auto"></div>
        </div>

        <div class="mf-footer">
            <span class="mf-contados">
                <b id="productosConCant">0</b> producto(s) con cantidad
            </span>
            <button id="btnGuardar" class="btn btn-primary mf-guardar" disabled onclick="guardarMovimiento()">
                Guardar Movimiento
            </button>
        </div>
    `;

    document.getElementById('gestionContent').innerHTML = html;
    if (window.hidratarIconos) try { window.hidratarIconos(document); } catch (e) {}
    actualizarFooter();
    if (window.hidratarIconos) try { window.hidratarIconos(document.getElementById('gestionContent')); } catch (e) {}
    if (window.gesIniciarEscaneo) window.gesIniciarEscaneo();
}

function onTipoOpChange() {
    const tipoOp = document.getElementById('tipoOp').value;
    const wrap = document.getElementById('wrapCcDestino');
    const lblCcOrigen = document.getElementById('lblCcOrigen');
    if (tipoOp === 'TRASLADO') {
        wrap.style.display = '';
        lblCcOrigen.textContent = 'CC Origen *';
        renderCcDestinoOptions();
    } else {
        wrap.style.display = 'none';
        lblCcOrigen.textContent = 'Centro de Costo *';
        document.getElementById('ccDestino').value = '';
    }
}

function renderCcDestinoOptions() {
    const ccDestinoSel = document.getElementById('ccDestino');
    if (!ccDestinoSel) return;
    const ccOrigen = document.getElementById('ccOrigen').value;
    const valorPrevio = ccDestinoSel.value;
    ccDestinoSel.innerHTML = '<option value="">— Selecciona —</option>' +
        centrosCosto.filter(cc => cc.codigo !== ccOrigen)
            .map(cc => `<option value="${cc.codigo}">${cc.nombre}</option>`).join('');
    if (valorPrevio && valorPrevio !== ccOrigen) ccDestinoSel.value = valorPrevio;
}

function limpiarCantidades() {
    cantidades = {};
    document.querySelectorAll('.cant-input').forEach(inp => inp.value = '');
    actualizarFooter();
}

async function guardarMovimiento() {
    const fecha = document.getElementById('fecha').value;
    const tipoOp = document.getElementById('tipoOp').value;
    const ccOrigen = document.getElementById('ccOrigen').value;
    const ccDestino = tipoOp === 'TRASLADO' ? document.getElementById('ccDestino').value : '';
    const observaciones = document.getElementById('observaciones').value;

    if (!fecha || !tipoOp || !ccOrigen) {
        alert('❌ Completa los campos obligatorios');
        return;
    }

    if (tipoOp === 'TRASLADO' && !ccDestino) {
        alert('❌ Selecciona el Centro de Costo Destino');
        return;
    }

    if (Object.keys(cantidades).length === 0) {
        alert('❌ Ingresa cantidades para al menos un producto');
        return;
    }

    const ccOrigenNombre = centrosCosto.find(c => c.codigo === ccOrigen)?.nombre || ccOrigen;
    const ccDestinoNombre = ccDestino ? (centrosCosto.find(c => c.codigo === ccDestino)?.nombre || ccDestino) : null;

    const payload = {
        empresa: localStorage.getItem('empresaActual'),
        fecha,
        tipo: tipoOp,
        ccOrigen: ccOrigen,
        ccOrigenNombre: ccOrigenNombre,
        ccDestino: ccDestino || null,
        ccDestinoNombre: ccDestinoNombre,
        observaciones,
        productos: Object.entries(cantidades).map(([codigo, cantidad]) => ({
            codigo,
            cantidad: parseFloat(cantidad),
        })),
    };

    console.log('📤 Guardando:', payload);

    const overlay = document.getElementById('loadingOverlay');
    overlay.classList.add('active');
    document.querySelector('.popup-state-loading').classList.remove('hide');
    document.querySelector('.popup-state-success').classList.remove('show');

    try {
        const res = await fetch(`${API_BASE}/almacen/gestion-inventario`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (data.success) {
            mostrarExitoPopup();
            document.getElementById('tipoOp').value = '';
            document.getElementById('ccOrigen').value = '';
            document.getElementById('observaciones').value = '';
            onTipoOpChange();
            cantidades = {};
            document.getElementById('gridProductos').innerHTML = '';
            actualizarFooter();
        } else {
            overlay.classList.remove('active');
            alert('❌ ' + (data.error || 'Error guardando'));
        }
    } catch (e) {
        console.error('Error:', e);
        overlay.classList.remove('active');
        alert('❌ Error de conexión');
    }
}

function mostrarExitoPopup() {
    document.querySelector('.popup-state-loading').classList.add('hide');
    document.querySelector('.popup-state-success').classList.add('show');
}

function cerrarPopupExito() {
    document.getElementById('loadingOverlay').classList.remove('active');
    document.querySelector('.popup-state-loading').classList.remove('hide');
    document.querySelector('.popup-state-success').classList.remove('show');
}
