// ================================================================
// ALMACÉN — INFORMES — IMPRESIÓN DE DESPACHOS DE BODEGA
// ================================================================

const API_BASE = 'https://inventario-app-production-e8c8.up.railway.app/api';

function getEmpresa() {
    const sesion = JSON.parse(localStorage.getItem('usuario') || '{}');
    return localStorage.getItem('empresaActual') || sesion.empresa;
}

function fmtFecha(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    const ano = d.getFullYear();
    return `${mes}/${dia}/${ano}`;
}

async function buscarDespachos() {
    const empresa = getEmpresa();

    const el = document.getElementById('listaDespachos');
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">⏳</div><p>Cargando despachos...</p></div>';

    try {
        const url = `${API_BASE}/almacen/despachos?empresa=${empresa}`;
        const res = await fetch(url, { timeout: 15000 });
        const data = await res.json();
        renderDespachos(data.data || []);
    } catch (e) {
        el.innerHTML = '<div class="empty-state"><div class="empty-icon">❌</div><p>Error cargando despachos</p></div>';
    }
}

function renderDespachos(despachos) {
    const el = document.getElementById('listaDespachos');

    if (!despachos.length) {
        el.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><p>No hay despachos</p></div>';
        return;
    }

    el.innerHTML = despachos.map(d => `
        <div class="inf-item">
            <div class="inf-item-info">
                <div class="inf-item-id">#${d.id} · ${fmtFecha(d.fecha)}</div>
                <div class="inf-item-dest">${d.tipo === 'VENTA' ? '🛒' : '🏪'} ${d.destino_nombre || d.cc_destino_nombre || d.cc_destino || d.orden_compra || '—'}</div>
                <div class="inf-item-meta">${d.total_items} productos · ${parseFloat(d.total_unidades || 0).toFixed(0)} unidades · <span style="color:var(--text-tertiary)">${estadoLabel(d.estado)}</span></div>
            </div>
            <button class="inf-item-btn" onclick="imprimirDespacho(${d.id})">
                🖨️ Imprimir
            </button>
        </div>
    `).join('');
}

function estadoLabel(estado) {
    const map = {
        'PENDIENTE': 'Pendiente',
        'EN_PICKING': 'En Picking',
        'EN_PACKING': 'En Packing',
        'COMPLETADO': 'Completado',
        'CANCELADO': 'Cancelado'
    };
    return map[estado] || estado;
}

async function imprimirDespacho(id) {
    try {
        const res = await fetch(`${API_BASE}/almacen/despachos/${id}?empresa=${getEmpresa()}`);
        const data = await res.json();
        const o = data.data;

        // Generar reporte
        const color = '#047857';
        const filas = o.detalle.map(i => {
            const e = parseFloat(i.cant_packing) > 0 ? parseFloat(i.cant_packing)
                    : parseFloat(i.cant_picking) > 0 ? parseFloat(i.cant_picking)
                    : parseFloat(i.cant_requerida);
            return `<tr>
                <td style="padding:3px 5px;border-bottom:1px solid #e5e7eb;font-size:9px">${i.producto_codigo}</td>
                <td style="padding:3px 5px;border-bottom:1px solid #e5e7eb;font-size:9px">${i.producto_nombre}</td>
                <td style="padding:3px 5px;border-bottom:1px solid #e5e7eb;font-size:9px">${i.descripcion || '—'}</td>
                <td style="padding:3px 5px;border-bottom:1px solid #e5e7eb;text-align:center;font-size:9px">${i.und}</td>
                <td style="padding:3px 5px;border-bottom:1px solid #e5e7eb;text-align:center;font-weight:700;font-size:9px">${e}</td>
            </tr>`;
        }).join('');

        const html = `
            <button class="btn btn-secondary no-print" onclick="volverDelReporteInformes()" style="margin-bottom:14px">
                ← Volver
            </button>
            <button class="btn btn-secondary no-print" onclick="abrirImpresionInformes(${id})" style="margin-bottom:14px;margin-left:8px">
                🖨️ Imprimir
            </button>

            <div style="border-left: 5px solid ${color}; padding: 0 0 0 14px; margin-bottom: 24px">
                <h2 style="font-size:20px;font-weight:800;margin:0 0 6px">REPORTE DE DESPACHO</h2>
                <p style="font-size:12px;color:#555;margin:0">Orden #${o.id} &nbsp;·&nbsp; ${fmtFecha(o.fecha)}</p>
            </div>

            <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:12px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:14px;margin-bottom:20px">
                <div><label style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;color:#6b7280;display:block">CC Origen</label><span style="font-size:13px;font-weight:600;margin-top:2px;display:block">${o.cc_origen_nombre}</span></div>
                <div><label style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;color:#6b7280;display:block">${o.tipo === 'VENTA' ? 'Destino (Venta)' : 'CC Destino'}</label><span style="font-size:13px;font-weight:600;margin-top:2px;display:block">${o.tipo === 'VENTA' ? (o.destino_nombre || o.orden_compra) : o.cc_destino_nombre}</span></div>
                <div><label style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;color:#6b7280;display:block">Fecha</label><span style="font-size:13px;font-weight:600;margin-top:2px;display:block">${fmtFecha(o.fecha)}</span></div>
            </div>

            <div style="overflow-x:auto">
                <table style="width:100%;border-collapse:collapse">
                    <thead><tr style="background:#f3f4f6">
                        <th style="padding:5px 8px;background:#f3f4f6;font-size:8px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;text-align:left;border-bottom:2px solid #d1d5db;width:90px">CÓDIGO</th>
                        <th style="padding:5px 8px;background:#f3f4f6;font-size:8px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;text-align:left;border-bottom:2px solid #d1d5db">PRODUCTO</th>
                        <th style="padding:5px 8px;background:#f3f4f6;font-size:8px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;text-align:left;border-bottom:2px solid #d1d5db">DESCRIPCIÓN</th>
                        <th style="padding:5px 8px;background:#f3f4f6;font-size:8px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;text-align:center;border-bottom:2px solid #d1d5db;width:55px">UND</th>
                        <th style="padding:5px 8px;background:#f3f4f6;font-size:8px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;text-align:center;border-bottom:2px solid #d1d5db;width:80px">REQUERIDO</th>
                    </tr></thead>
                    <tbody>${filas}</tbody>
                </table>
            </div>

            <div style="margin-top:20px;padding:10px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:6px">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;color:#6b7280;margin-bottom:6px">Otros</div>
                <div style="font-size:9px;color:#333">${o.observaciones || '—'}</div>
            </div>
        `;

        document.getElementById('reporteContenido').innerHTML = html;
        document.querySelector('header').style.display = 'none';
        mostrarScreen('reporte');
    } catch (e) {
        alert('Error cargando despacho: ' + e.message);
    }
}

function volverDelReporteInformes() {
    document.getElementById('reporteContenido').innerHTML = '';
    document.querySelector('header').style.display = 'block';
    mostrarScreen('lista');
}

function abrirImpresionInformes(id) {
    window.print();
}

function mostrarScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('screen-' + screenId).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        buscarDespachos();
    }, 300);
});

// Flecha de la barra superior: del reporte vuelve a la lista
window.rmAtras = function () {
    const a = document.querySelector('.screen.active');
    if (a && a.id === 'screen-reporte') { volverDelReporteInformes(); return true; }
    return false;
};
