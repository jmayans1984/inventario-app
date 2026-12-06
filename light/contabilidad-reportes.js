// ================================================================
// CONTABILIDAD - REPORTE DE GASTOS
// ================================================================

const API_BASE = 'https://inventario-app-production-e8c8.up.railway.app/api';

// Esperar a que header.js inicialice la sesión
window.addEventListener('load', () => {
    if (!window.sesion) {
        window.location.href = 'index.html';
        return;
    }
    
    // Continuar con la inicialización
    inicializarReporte();
});

// ================================================================
// INICIALIZACIÓN
// ================================================================

async function inicializarReporte() {
    // Establecer fechas del mes actual
    const hoy = new Date();
    const primerDia = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const ultimoDia = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0);
    
    document.getElementById('fechaInicial').value = primerDia.toISOString().split('T')[0];
    document.getElementById('fechaFinal').value = ultimoDia.toISOString().split('T')[0];
    
    // Cargar filtros
    await cargarCentrosCosto();
    await cargarCuentasContables();
}

// ================================================================
// CARGAR CENTROS DE COSTO
// ================================================================

async function cargarCentrosCosto() {
    try {
        const response = await fetch(`${API_BASE}/gastos/ccostos?empresa=${window.sesion.empresa}`);
        const data = await response.json();
        
        if (data.success) {
            const select = document.getElementById('centroCosto');
            select.innerHTML = '<option value="">Todos</option>';
            
            data.ccostos.forEach(cc => {
                const option = document.createElement('option');
                option.value = cc.codigo;
                option.textContent = `${cc.codigo} - ${cc.nombre}`;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error cargando centros de costo:', error);
    }
}

// ================================================================
// CARGAR CUENTAS CONTABLES
// ================================================================

async function cargarCuentasContables() {
    try {
        const response = await fetch(`${API_BASE}/gastos/cuentas-contables?empresa=${window.sesion.empresa}`);
        const data = await response.json();
        
        if (data.success) {
            const select = document.getElementById('cuentaContable');
            select.innerHTML = '<option value="">Todas</option>';
            
            data.cuentas.forEach(cuenta => {
                const option = document.createElement('option');
                option.value = cuenta.codigo;
                option.textContent = `${cuenta.codigo} - ${cuenta.cuenta}`;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error cargando cuentas:', error);
    }
}

// ================================================================
// CARGAR REPORTE
// ================================================================

async function cargarReporte() {
    const fechaInicial = document.getElementById('fechaInicial').value;
    const fechaFinal = document.getElementById('fechaFinal').value;
    const centroCosto = document.getElementById('centroCosto').value;
    const cuentaContable = document.getElementById('cuentaContable').value;
    
    if (!fechaInicial || !fechaFinal) {
        alert('❌ Debes seleccionar las fechas');
        return;
    }
    
    const gridBody = document.getElementById('gridBody');
    gridBody.innerHTML = '<div class="rp-vacio">Cargando...</div>';
    
    try {
        let url = `${API_BASE}/gastos/reporte?empresa=${window.sesion.empresa}&fechaInicial=${fechaInicial}&fechaFinal=${fechaFinal}`;
        
        if (centroCosto) url += `&ccosto=${encodeURIComponent(centroCosto)}`;
        if (cuentaContable) url += `&cuentaContable=${cuentaContable}`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        gastosCargados = (data.success && data.gastos) ? data.gastos : [];
        document.getElementById('buscadorBox').style.display = gastosCargados.length ? 'block' : 'none';
        pintarGastos(true);
    } catch (error) {
        console.error('Error cargando reporte:', error);
        gridBody.innerHTML = '<div class="rp-vacio" style="color:var(--danger)">Error al cargar el reporte</div>';
        alert('❌ Error al cargar el reporte');
    }
}

// ================================================================
// PINTAR (con búsqueda por campo)
// ================================================================

let gastosCargados = [];

const CAMPOS_BUSQUEDA = {
    todos: g => [g.codigo, g.factura, g.proveedor_nombre, g.proveedor, g.concepto, g.cuenta_nombre, g.ccosto_nombre,
                 g.forma_pago_nombre, formatearFecha(g.fecha), g.total, formatearNumero(g.total)],
    codigo: g => [g.codigo],
    factura: g => [g.factura],
    proveedor: g => [g.proveedor_nombre, g.proveedor],
    concepto: g => [g.concepto],
    cuenta: g => [g.cuenta_nombre, g.cuenta],
    ccosto: g => [g.ccosto_nombre, g.ccosto],
    forma_pago: g => [g.forma_pago_nombre],
    fecha: g => [formatearFecha(g.fecha), g.fecha],
    total: g => [g.total, formatearNumero(g.total)]
};

function normalizar(t) {
    return String(t == null ? '' : t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function pintarGastos(sinBusqueda) {
    const gridBody = document.getElementById('gridBody');
    const campo = document.getElementById('campoBusqueda').value;
    const q = sinBusqueda === true ? '' : normalizar(document.getElementById('textoBusqueda').value);
    const extraer = CAMPOS_BUSQUEDA[campo] || CAMPOS_BUSQUEDA.todos;
    const lista = q ? gastosCargados.filter(g => extraer(g).some(v => normalizar(v).includes(q))) : gastosCargados;
    const info = document.getElementById('busquedaInfo');
    info.textContent = q ? `${lista.length} de ${gastosCargados.length} gastos` : '';

    {
        const data = { gastos: lista };
        if (data.gastos.length > 0) {
            // Agrupar por cuenta contable
            const gastosPorCuenta = agruparPorCuenta(data.gastos);
            
            // Ordenar alfabéticamente por nombre de cuenta
            const cuentasOrdenadas = Object.entries(gastosPorCuenta).sort((a, b) => {
                return a[1].nombre.localeCompare(b[1].nombre);
            });
            
            let html = '';
            let totalGeneral = 0;
            let cantidadTotal = 0;
            
            // Recorrer cada cuenta
            cuentasOrdenadas.forEach(([codigoCuenta, datosGrupo], index) => {
                const nombreCuenta = datosGrupo.nombre;
                const gastosGrupo = datosGrupo.gastos;
                const totalCuenta = datosGrupo.total;
                const cantidadCuenta = gastosGrupo.length;
                
                totalGeneral += totalCuenta;
                cantidadTotal += cantidadCuenta;
                
                const grupoId = `grupo-${index}`;
                
                html += `
                    <div class="rp-grupo">
                    <button type="button" class="rp-gcab" onclick="toggleGrupo('${grupoId}')">
                        <span class="rp-flecha" id="icono-${grupoId}">${q ? '▼' : '▶'}</span>
                        <span class="rp-gnom">${nombreCuenta}</span>
                        <span class="rp-gtot">$${formatearNumero(totalCuenta)}<small>${cantidadCuenta} registro${cantidadCuenta !== 1 ? 's' : ''}</small></span>
                    </button>
                    <div class="rp-gcuerpo" id="${grupoId}" style="display: ${q ? 'block' : 'none'};">`;

                gastosGrupo.forEach(gasto => {
                    html += `
                        <div class="rp-item">
                            <div class="rp-i1"><b>${gasto.proveedor_nombre || gasto.proveedor || '-'}</b><em>$${formatearNumero(gasto.total)}</em></div>
                            <div class="rp-i2">${gasto.concepto || '-'}</div>
                            <div class="rp-i3"><span>${gasto.codigo}</span><span>${formatearFecha(gasto.fecha)}</span><span>${gasto.ccosto_nombre || gasto.ccosto || ''}</span>${gasto.factura ? `<span>Fact. ${gasto.factura}</span>` : ''}</div>
                        </div>`;
                });

                html += `</div></div>`;
            });

            gridBody.innerHTML = html;
            
            // Mostrar totales
            document.getElementById('totales').style.display = 'grid';
            document.getElementById('totalGastos').textContent = `$${formatearNumero(totalGeneral)}`;
            document.getElementById('cantidadGastos').textContent = cantidadTotal;
            
        } else {
            gridBody.innerHTML = `<div class="rp-vacio">${q ? 'Ningún gasto coincide con la búsqueda' : 'No se encontraron gastos en el período seleccionado'}</div>`;
            document.getElementById('totales').style.display = 'none';
        }
    }
}

// ================================================================
// AGRUPAR GASTOS POR CUENTA CONTABLE
// ================================================================

function agruparPorCuenta(gastos) {
    const grupos = {};
    
    gastos.forEach(gasto => {
        const codigoCuenta = gasto.cuenta;
        const nombreCuenta = gasto.cuenta_nombre || gasto.cuenta;
        
        if (!grupos[codigoCuenta]) {
            grupos[codigoCuenta] = {
                nombre: nombreCuenta,
                gastos: [],
                total: 0
            };
        }
        
        grupos[codigoCuenta].gastos.push(gasto);
        grupos[codigoCuenta].total += parseFloat(gasto.total || 0);
    });
    
    return grupos;
}

// ================================================================
// TOGGLE GRUPO (EXPANDIR/COLAPSAR) - FUNCIÓN GLOBAL
// ================================================================

function toggleGrupo(grupoId) {
    console.log('Toggle grupo:', grupoId);
    
    const grupo = document.getElementById(grupoId);
    const icono = document.getElementById(`icono-${grupoId}`);
    
    console.log('Grupo encontrado:', grupo);
    console.log('Icono encontrado:', icono);
    
    if (grupo && icono) {
        const estaOculto = grupo.style.display === 'none' || grupo.style.display === '';
        console.log('Está oculto:', estaOculto);
        
        if (estaOculto) {
            grupo.style.display = 'block';
            icono.textContent = '▼';
        } else {
            grupo.style.display = 'none';
            icono.textContent = '▶';
        }
    } else {
        console.error('No se encontró el grupo o icono');
    }
}

// Hacer la función global
window.toggleGrupo = toggleGrupo;

// ================================================================
// UTILIDADES
// ================================================================

function formatearFecha(fecha) {
    if (!fecha) return '-';
    
    try {
        // Extraer solo la parte YYYY-MM-DD del string (ignorar la hora)
        let fechaLimpia = fecha;
        
        // Si tiene formato ISO (con T y Z), extraer solo la fecha
        if (fecha.includes('T')) {
            fechaLimpia = fecha.split('T')[0];
        }
        
        // Separar por guiones: YYYY-MM-DD
        const partes = fechaLimpia.split('-');
        
        if (partes.length === 3) {
            const año = partes[0];
            const mes = partes[1];
            const dia = partes[2];
            
            // Retornar en formato MM/DD/YYYY
            return `${mes}/${dia}/${año}`;
        }
        
        return fecha; // Si no se pudo parsear, devolver original
        
    } catch (e) {
        console.error('Error formateando fecha:', fecha, e);
        return fecha;
    }
}

function formatearNumero(numero) {
    const num = parseFloat(numero);
    
    // Formato: 1.000,05 (punto para miles, coma para decimales)
    return num.toLocaleString('es-ES', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
    });
}
