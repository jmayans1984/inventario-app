// ================================================================
// TESORERÍA - MOVIMIENTOS BANCARIOS (GESTIÓN - CREAR)
// ================================================================

const API_BASE = 'https://inventario-app-production-e8c8.up.railway.app/api';

function cargarFormMovimientos() {
    const contentDiv = document.getElementById('movimientosContent');
    
    const hoy = hoyLocal();
    
    contentDiv.innerHTML = `
        <div class="fl-card">
            <div class="fl-sec">Movimiento</div>
            <div class="fl-campos">
                <div class="fl-2">
                    <div class="filter-group">
                        <label class="filter-label">Fecha</label>
                        <input type="date" id="fechaMovimiento" value="${hoy}" class="filter-input">
                    </div>
                    <div class="filter-group">
                        <label class="filter-label">Tipo</label>
                        <select id="tipoMovimiento" onchange="cambiarTipo()" class="filter-select">
                            <option value="">Seleccione</option>
                            <option value="ING">Ingreso</option>
                            <option value="EGR">Egreso</option>
                            <option value="TRA">Transferencia</option>
                        </select>
                    </div>
                </div>
                <div class="filter-group">
                    <label class="filter-label">Cuenta origen</label>
                    <select id="cuentaOrigen" class="filter-select"><option value="">Cargando...</option></select>
                </div>
                <div class="filter-group" id="divCuentaDestino" style="display: none;">
                    <label class="filter-label">Cuenta destino</label>
                    <select id="cuentaDestino" class="filter-select"><option value="">Seleccione</option></select>
                </div>
                <div class="filter-group">
                    <label class="filter-label">Concepto</label>
                    <input type="text" id="conceptoMovimiento" placeholder="Descripción del movimiento" class="filter-input" onchange="this.value = this.value.toUpperCase()">
                </div>
                <div class="fl-total">
                    <span>Valor</span>
                    <input type="number" id="valorMovimiento" step="0.01" min="0" value="0.00">
                </div>
            </div>
        </div>

        <div class="fl-acciones">
            <button class="btn-ligero-am" onclick="guardarMovimiento()">Guardar movimiento</button>
        </div>
    `;

    cargarCuentasBancarias();
}

async function cargarCuentasBancarias() {
    try {
        const response = await fetch(`${API_BASE}/cuentas-bancarias?empresa=${sesion.empresa}`);
        const data = await response.json();

        if (data.success) {
            const selectOrigen = document.getElementById('cuentaOrigen');
            const selectDestino = document.getElementById('cuentaDestino');
            
            let html = '<option value="">-- Seleccione una cuenta --</option>';
            data.data.forEach(cuenta => {
                html += `<option value="${cuenta.codigo}">${cuenta.nombre_cta}</option>`;
            });
            
            selectOrigen.innerHTML = html;
            selectDestino.innerHTML = html;
        }
    } catch (error) {
        console.error('Error cargando cuentas:', error);
    }
}

function cambiarTipo() {
    const tipo = document.getElementById('tipoMovimiento').value;
    const divDestino = document.getElementById('divCuentaDestino');
    
    if (tipo === 'TRA') {
        divDestino.style.display = 'flex';
    } else {
        divDestino.style.display = 'none';
    }
}

async function guardarMovimiento() {
    const fecha = document.getElementById('fechaMovimiento').value;
    const tipo = document.getElementById('tipoMovimiento').value;
    const cuentaOrigen = document.getElementById('cuentaOrigen').value;
    const cuentaDestino = document.getElementById('cuentaDestino').value;
    const valor = parseFloat(document.getElementById('valorMovimiento').value);
    const concepto = document.getElementById('conceptoMovimiento').value.trim();

    // VALIDACIONES
    if (!tipo) {
        alert('❌ Debe seleccionar un tipo de movimiento');
        return;
    }

    if (!cuentaOrigen) {
        alert('❌ Debe seleccionar una cuenta origen');
        return;
    }

    if (tipo === 'TRA' && !cuentaDestino) {
        alert('❌ Debe seleccionar una cuenta destino para transferencias');
        return;
    }

    if (valor <= 0) {
        alert('❌ El valor debe ser mayor a cero');
        return;
    }

    if (!concepto) {
        alert('❌ Debe ingresar un concepto');
        return;
    }

    if (tipo === 'TRA' && cuentaOrigen === cuentaDestino) {
        alert('❌ La cuenta origen y destino no pueden ser la misma');
        return;
    }

    if (!confirm(`¿Confirmar ${tipo === 'ING' ? 'INGRESO' : tipo === 'EGR' ? 'EGRESO' : 'TRANSFERENCIA'} por $${valor.toLocaleString('es-CO')}?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/movimientos-bancarios/crear`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fecha,
                tipo,
                cuenta_origen: cuentaOrigen,
                cuenta_destino: cuentaDestino || null,
                valor,
                concepto,
                empresa: sesion.empresa
            })
        });

        const data = await response.json();

        if (data.success) {
            alert(`✅ ${data.message}`);
            limpiarFormMovimientos();
        } else {
            alert(`❌ Error: ${data.error}`);
        }
    } catch (error) {
        console.error('Error guardando movimiento:', error);
        alert('❌ Error al guardar el movimiento');
    }
}

function limpiarFormMovimientos() {
    document.getElementById('fechaMovimiento').value = hoyLocal();
    document.getElementById('tipoMovimiento').value = '';
    document.getElementById('cuentaOrigen').value = '';
    document.getElementById('cuentaDestino').value = '';
    document.getElementById('valorMovimiento').value = '0.00';
    document.getElementById('conceptoMovimiento').value = '';
    document.getElementById('divCuentaDestino').style.display = 'none';
}
