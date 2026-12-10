// ================================================================
// NÓMINA - HORARIO SEMANAL
// Grid por centro de costo, turnos por empleado/día
// ================================================================

const API_BASE = 'https://inventario-app-production-e8c8.up.railway.app/api';

window.addEventListener('load', () => {
    if (!localStorage.getItem('empresaActual') || !localStorage.getItem('usuario')) {
        window.location.href = 'index.html';
        return;
    }
    cargarSemanas();
});

const DIAS = [
    { label: 'Lun', offset: 0 }, { label: 'Mar', offset: 1 }, { label: 'Mié', offset: 2 },
    { label: 'Jue', offset: 3 }, { label: 'Vie', offset: 4 }, { label: 'Sáb', offset: 5 }, { label: 'Dom', offset: 6 }
];

let semanas = [];
let semanaSelId = '';
let semanaActual = null;
let detalle = [];
let empleadosActivos = [];
let ccostos = [];
let horarioConfigs = [];
let empleadosAgregados = {};   // { [ccostoId]: [emp, ...] }

// Estado del modal de turno
let editEmp = null, editFecha = '', editCcosto = '', turnoEdit = null;
let agregarEmpCcosto = '';

function getEmpresa() {
    return localStorage.getItem('empresaActual') || (window.sesion && window.sesion.empresa) || '';
}

function fmtMoney(v) { return '$' + parseFloat(v ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function fmtHoras(v) { return parseFloat(v ?? 0).toFixed(1); }

function addDays(dateStr, days) {
    if (!dateStr) return null;
    try {
        const dateOnly = String(dateStr).split('T')[0];
        const d = new Date(dateOnly + 'T00:00:00');
        if (isNaN(d.getTime())) return null;
        d.setDate(d.getDate() + days);
        return d.toISOString().split('T')[0];
    } catch { return null; }
}

function fmtFecha(f) {
    if (!f) return '—';
    const s = String(f).split('T')[0]; const [y, m, d] = s.split('-');
    const meses = ['','Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    return `${parseInt(d)} ${meses[parseInt(m)]} ${y}`;
}

function fmtDiaMes(inicio, offset) {
    if (!inicio) return '—';
    try { const f = addDays(inicio, offset); const [, m, d] = f.split('-'); return `${parseInt(d)}/${parseInt(m)}`; }
    catch { return '—'; }
}

function fmtFechaLarga(f) {
    if (!f) return '';
    const dias = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
    const dateOnly = String(f).split('T')[0];
    const d = new Date(dateOnly + 'T00:00:00');
    const [, m, dd] = dateOnly.split('-');
    return `${dias[d.getDay()]} ${parseInt(dd)}/${parseInt(m)}`;
}

function getNombreDisplay(emp) {
    if (emp.tipo_empleado === '1099' && emp.empresa_contratista) {
        return `${emp.apellido}, ${emp.nombre} - ${emp.empresa_contratista}`;
    }
    return `${emp.apellido}, ${emp.nombre}`;
}

// ── Carga ─────────────────────────────────────────────────────────
async function cargarSemanas() {
    const emp = getEmpresa();
    try {
        const [semsR, ccR, hcR, empR] = await Promise.all([
            fetch(`${API_BASE}/nomina/semanas?empresa=${emp}`).then(r => r.json()),
            fetch(`${API_BASE}/ccostos?empresa=${emp}`).then(r => r.json()),
            fetch(`${API_BASE}/nomina/horario-config?empresa=${emp}`).then(r => r.json()),
            fetch(`${API_BASE}/nomina/empleados?empresa=${emp}&estado=ACTIVO`).then(r => r.json()),
        ]);
        semanas          = semsR.data || [];
        ccostos          = ccR.data || [];
        horarioConfigs   = hcR.data || [];
        empleadosActivos = empR.data || [];
    } catch (e) { console.error('Error cargando datos:', e); }

    if (semanas.length && !semanaSelId) {
        semanaSelId = semanas[0].id;
        await cargarDetalle();
    } else {
        renderTodo();
    }
}

async function cargarDetalle() {
    if (!semanaSelId) { semanaActual = null; detalle = []; renderTodo(); return; }
    try {
        const r = await fetch(`${API_BASE}/nomina/semanas/${semanaSelId}/detalle`).then(r => r.json());
        semanaActual = r.semana;
        detalle = r.detalle || [];
    } catch (e) { console.error('Error detalle:', e); }
    renderTodo();
}

function cambiarSemana(id) {
    semanaSelId = id;
    empleadosAgregados = {};
    cargarDetalle();
}

// ── Helpers de turnos ─────────────────────────────────────────────
function empleadosParaCcosto(ccostoId) {
    const conTurnos = new Set(detalle.filter(d => d.ccosto === ccostoId).map(d => d.empleado_id));
    const agregadosIds = new Set((empleadosAgregados[ccostoId] || []).map(e => e.id));
    return empleadosActivos
        .filter(e => e.ccosto === ccostoId || conTurnos.has(e.id) || agregadosIds.has(e.id))
        .sort((a, b) => a.apellido.localeCompare(b.apellido));
}

function getTurnoCcosto(empId, semanaInicio, offset, ccostoId) {
    if (!semanaInicio) return null;
    const fecha = addDays(semanaInicio, offset);
    if (!fecha) return null;
    return detalle.find(d =>
        d.empleado_id === empId &&
        d.fecha?.split('T')[0] === fecha &&
        d.ccosto === ccostoId
    ) || null;
}

function totalHorasCcosto(ccostoId) {
    return detalle
        .filter(d => d.ccosto === ccostoId && !d.es_dia_libre)
        .reduce((s, d) => s + parseFloat(d.real_horas ?? d.prog_horas ?? 0), 0)
        .toFixed(0);
}

// ── Resumen semanal (misma lógica con dedup) ──────────────────────
function resumenEmpleados() {
    const map = {};
    const seen = new Set();
    const deduped = [];
    detalle.filter(d => !d.es_dia_libre).forEach(d => {
        const key = `${d.empleado_id}-${String(d.fecha).split('T')[0]}-${d.ccosto}`;
        if (!seen.has(key)) { seen.add(key); deduped.push(d); }
    });

    deduped.forEach(d => {
        if (!map[d.empleado_id]) {
            const empInfo = empleadosActivos.find(e => e.id === d.empleado_id);
            map[d.empleado_id] = {
                id: d.empleado_id,
                nombre: d.nombre,
                apellido: d.apellido,
                empresa_contratista: d.empresa_contratista,
                tipo_empleado: d.tipo_empleado,
                valor_hora:  parseFloat(empInfo?.valor_hora ?? 0),
                monto_fijo:  parseFloat(empInfo?.monto_fijo_semanal ?? 0),
                es_por_horas: empInfo?.es_por_horas !== false,
                total: 0,
                centros: new Set()
            };
        }
        map[d.empleado_id].total += parseFloat(d.real_horas ?? d.prog_horas ?? 0);
        if (d.ccosto) map[d.empleado_id].centros.add(d.ccosto);
    });

    return Object.values(map).map(e => {
        const regular  = Math.min(e.total, 40);
        const overtime = Math.max(e.total - 40, 0);
        const totalPagar = e.es_por_horas
            ? (regular * e.valor_hora) + (overtime * e.valor_hora * 1.5)
            : e.monto_fijo;
        return { ...e, centros: [...e.centros], regular, overtime, totalPagar };
    }).sort((a, b) => a.apellido.localeCompare(b.apellido));
}

// ── Render ────────────────────────────────────────────────────────
function renderTodo() {
    const esBorrador = semanaActual?.estado === 'BORRADOR';

    let html = `
        <div class="fl-card">
            <div class="fl-sec">Semana</div>
            ${semanaActual ? `<div class="hs-rango">${fmtFecha(semanaActual.semana_inicio)} — ${fmtFecha(semanaActual.semana_fin)}
                <span class="hs-estado hs-${String(semanaActual.estado).toLowerCase()}">${semanaActual.estado}</span></div>` : ''}
            <select class="filter-select" onchange="cambiarSemana(this.value)">
                <option value="">Seleccionar semana</option>
                ${semanas.map(s => `<option value="${s.id}" ${String(s.id) === String(semanaSelId) ? 'selected' : ''}>${fmtFecha(s.semana_inicio)} al ${fmtFecha(s.semana_fin)}</option>`).join('')}
            </select>
            <div class="hs-acc">
                <button class="hs-b" onclick="abrirNuevaSemana()">+ Semana</button>
                ${esBorrador ? `
                    <button class="hs-b" onclick="generarHorario()">Plantilla</button>
                    <button class="hs-b" onclick="copiarSemanaAnterior()">Copiar anterior</button>
                    <button class="hs-b hs-b-pri" onclick="publicar()">Publicar</button>
                ` : ''}
                ${semanaActual ? `
                    <button class="hs-b" onclick="window.location.href='nomina-reporte-horario.html'">Imprimir</button>
                    <button class="hs-b hs-b-del" onclick="borrarSemana()">Borrar</button>
                ` : ''}
            </div>
        </div>`;

    if (!semanaSelId || !semanaActual) {
        html += '<div style="padding:32px;text-align:center;color:var(--text-tertiary)">Selecciona una semana o crea una nueva.</div>';
        document.getElementById('hsContent').innerHTML = html;
        return;
    }

    // Un bloque por CC, una tarjeta por empleado
    ccostos.forEach(cc => {
        const emps = empleadosParaCcosto(cc.codigo);
        html += `
        <div class="hs-cc">
            <div class="hs-cc-cab">
                <span class="fl-sec" style="margin:0">${cc.nombre}</span>
                <span class="hs-cc-res">${emps.length} emp · ${totalHorasCcosto(cc.codigo)}h</span>
            </div>`;

        if (emps.length) {
            emps.forEach(emp => {
                html += `
                <div class="fl-card hs-emp">
                    <div class="hs-emp-cab">
                        <b>${getNombreDisplay(emp)}</b>
                        <span class="hs-tipo ${emp.tipo_empleado === 'W2' ? 'w2' : ''}">${emp.tipo_empleado}</span>
                    </div>`;
                let totalEmp = 0;
                DIAS.forEach(d => {
                    const t = getTurnoCcosto(emp.id, semanaActual.semana_inicio, d.offset, cc.codigo);
                    if (t && !t.es_dia_libre) totalEmp += parseFloat(t.real_horas ?? t.prog_horas ?? 0) || 0;
                    let cell;
                    if (t && !t.es_dia_libre) {
                        cell = `<span class="hs-hora">${(t.real_inicio || t.prog_inicio || '—').slice(0,5)} – ${(t.real_fin || t.prog_fin || '—').slice(0,5)}</span>
                                <b class="hs-hrs ${t.ajustado ? 'k-ambar' : ''}">${fmtHoras(t.real_horas ?? t.prog_horas)}h</b>`;
                    } else if (t && t.es_dia_libre) {
                        cell = `<span class="hs-libre">${t.ausencia_tipo || 'LIBRE'}</span>`;
                    } else {
                        cell = '<span class="hs-mas">+</span>';
                    }
                    html += `<div class="hs-dia" onclick='abrirEditarTurno(${emp.id}, ${d.offset}, "${cc.codigo}")'>
                        <span class="hs-dnom">${d.label} <small>${fmtDiaMes(semanaActual.semana_inicio, d.offset)}</small></span>
                        <span class="hs-dval">${cell}</span>
                    </div>`;
                });
                html += `<div class="hs-total"><span>Total horas</span><b>${fmtHoras(totalEmp)}h</b></div>`;
                html += '</div>';
            });
        } else {
            html += '<div class="rp-vacio">Sin empleados asignados a este centro</div>';
        }

        if (semanaActual.estado !== 'CERRADO') {
            html += `<button class="btn-ligero-no hs-add" onclick="abrirAgregarEmp('${cc.codigo}')">+ Agregar empleado</button>`;
        }
        html += '</div>';
    });

    // Resumen
    const resumen = resumenEmpleados();
    if (resumen.length) {
        const totReg   = resumen.reduce((s, e) => s + e.regular, 0);
        const totOT    = resumen.reduce((s, e) => s + e.overtime, 0);
        const totHrs   = resumen.reduce((s, e) => s + e.total, 0);
        const totPagar = resumen.reduce((s, e) => s + e.totalPagar, 0);

        html += `<div class="fl-card rp-lista"><div class="fl-sec">Resumen semanal · horas por empleado</div>`;
        resumen.forEach(r => {
            html += `
            <div class="rp-item">
                <div class="rp-i1"><b>${r.apellido}, ${r.nombre}</b><em class="k-verde">${fmtMoney(r.totalPagar)}</em></div>
                <div class="rp-i3">
                    <span>Reg. ${r.regular.toFixed(1)}h</span>
                    ${r.overtime > 0 ? `<span style="background:rgba(239,68,68,.12);color:#d23a3a;font-weight:700">OT +${r.overtime.toFixed(1)}h</span>` : ''}
                    <span>Total ${r.total.toFixed(1)}h</span>
                    <span>${r.es_por_horas ? fmtMoney(r.valor_hora) + '/h' : 'Fijo'}</span>
                    ${r.empresa_contratista ? `<span>${r.empresa_contratista}</span>` : ''}
                </div>
            </div>`;
        });
        html += `</div>
        <div class="rp-kpis rp-kpis4">
            <div class="rp-kpi"><span>Regular</span><b>${totReg.toFixed(1)}h</b></div>
            <div class="rp-kpi"><span>OT</span><b class="k-rojo">${totOT.toFixed(1)}h</b></div>
            <div class="rp-kpi"><span>Total</span><b>${totHrs.toFixed(1)}h</b></div>
            <div class="rp-kpi"><span>A pagar</span><b class="k-verde">${fmtMoney(totPagar)}</b></div>
        </div>`;
    }

    document.getElementById('hsContent').innerHTML = html;
}

// ── Semanas ───────────────────────────────────────────────────────
function abrirNuevaSemana() {
    document.getElementById('hsNuevaSemanaInicio').value = '';
    document.getElementById('hsModalNuevaSemana').classList.add('open');
}

async function crearSemana() {
    const inicio = document.getElementById('hsNuevaSemanaInicio').value;
    if (!inicio) return;
    const d = new Date(inicio + 'T00:00:00');
    if (d.getDay() !== 1) { alert('La fecha debe ser un lunes'); return; }
    const fin = addDays(inicio, 6);

    try {
        const r = await fetch(`${API_BASE}/nomina/semanas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ empresa: getEmpresa(), semana_inicio: inicio, semana_fin: fin }),
        }).then(r => r.json());
        document.getElementById('hsModalNuevaSemana').classList.remove('open');
        await cargarSemanasSolo();
        semanaSelId = r.data?.id;
        await cargarDetalle();
    } catch (e) { alert('❌ ' + (e.message || 'Error creando semana')); }
}

async function cargarSemanasSolo() {
    try {
        const r = await fetch(`${API_BASE}/nomina/semanas?empresa=${getEmpresa()}`).then(r => r.json());
        semanas = r.data || [];
    } catch (e) { console.error(e); }
}

async function borrarSemana() {
    if (!semanaSelId || !semanaActual) return;
    const label = `${fmtFecha(semanaActual.semana_inicio)} — ${fmtFecha(semanaActual.semana_fin)}`;
    if (!confirm(`⚠️ ¿Borrar COMPLETAMENTE la semana "${label}"?\n\nEsto eliminará la semana y TODOS sus turnos.\nEsta acción no se puede deshacer.`)) return;
    try {
        await fetch(`${API_BASE}/nomina/semanas/${semanaSelId}`, { method: 'DELETE' });
        semanaSelId = '';
        semanaActual = null;
        detalle = [];
        await cargarSemanasSolo();
        renderTodo();
    } catch (e) { alert('❌ Error al borrar: ' + e.message); }
}

async function copiarSemanaAnterior() {
    if (!semanaSelId) return;
    if (!confirm('¿Copiar el horario completo de la semana anterior?\n\nSolo se copiarán los días que aún no tengan turno asignado.')) return;
    try {
        const r = await fetch(`${API_BASE}/nomina/semanas/${semanaSelId}/copiar-anterior`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ empresa: getEmpresa() }),
        }).then(r => r.json());
        alert(r.message || '✅ Semana copiada correctamente');
        await cargarDetalle();
    } catch (e) { alert('❌ ' + e.message); }
}

async function generarHorario() {
    if (!semanaSelId) return;
    const cfgId = horarioConfigs[0]?.id || null;
    if (!cfgId) { alert('⚠️ No hay plantillas de horario. Crea una primero.'); return; }
    try {
        await fetch(`${API_BASE}/nomina/semanas/${semanaSelId}/generar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ empresa: getEmpresa(), config_id: cfgId }),
        });
        await cargarDetalle();
    } catch (e) { alert('❌ Error: ' + e.message); }
}

async function publicar() {
    if (!semanaSelId) return;
    try {
        await fetch(`${API_BASE}/nomina/semanas/${semanaSelId}/publicar`, { method: 'PUT' });
        await cargarDetalle();
    } catch (e) { alert('❌ Error al publicar: ' + e.message); }
}

// ── Agregar empleado a un centro ──────────────────────────────────
function abrirAgregarEmp(ccostoId) {
    agregarEmpCcosto = ccostoId;
    const ccNombre = ccostos.find(c => c.codigo === ccostoId)?.nombre || ccostoId;
    document.getElementById('hsAgregarTitulo').textContent = `Agregar a ${ccNombre}`;
    document.getElementById('hsBuscarEmp').value = '';
    renderListaEmpAgregar();
    document.getElementById('hsModalAgregarEmp').classList.add('open');
}

function renderListaEmpAgregar() {
    const yaEnGrilla = new Set(empleadosParaCcosto(agregarEmpCcosto).map(e => e.id));
    const q = (document.getElementById('hsBuscarEmp').value || '').toLowerCase();
    const disponibles = empleadosActivos
        .filter(e => !yaEnGrilla.has(e.id))
        .filter(e => !q || `${e.apellido} ${e.nombre}`.toLowerCase().includes(q))
        .sort((a, b) => a.apellido.localeCompare(b.apellido));

    if (disponibles.length === 0) {
        document.getElementById('hsListaEmpAgregar').innerHTML =
            '<div style="text-align:center;padding:20px;color:var(--text-tertiary);font-size:12px">Todos los empleados ya están en este centro</div>';
        return;
    }

    document.getElementById('hsListaEmpAgregar').innerHTML = disponibles.map(e => `
        <div onclick='agregarEmpleadoAVista(${e.id})' style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid var(--border);border-radius:10px;margin-bottom:6px;cursor:pointer">
            <div>
                <div style="font-size:13px;font-weight:600">${e.apellido}, ${e.nombre}</div>
                <div style="font-size:10px;color:var(--text-tertiary)">${e.cargo_nombre || 'Sin cargo'} · ${e.ccosto_nombre || e.ccosto || '—'}</div>
            </div>
            <span style="font-size:9px;font-weight:800;padding:2px 5px;border-radius:3px;background:${e.tipo_empleado === 'W2' ? 'rgba(200,138,0,.15)' : 'rgba(245,158,11,.15)'};color:${e.tipo_empleado === 'W2' ? '#8b5cf6' : '#f59e0b'}">${e.tipo_empleado}</span>
        </div>
    `).join('');
}

function agregarEmpleadoAVista(empId) {
    const emp = empleadosActivos.find(e => e.id === empId);
    if (!emp) return;
    if (!empleadosAgregados[agregarEmpCcosto]) empleadosAgregados[agregarEmpCcosto] = [];
    if (!empleadosAgregados[agregarEmpCcosto].find(e => e.id === emp.id)) {
        empleadosAgregados[agregarEmpCcosto].push(emp);
    }
    document.getElementById('hsModalAgregarEmp').classList.remove('open');
    renderTodo();
}

// ── Editar / crear turno ──────────────────────────────────────────
function abrirEditarTurno(empId, offset, ccostoId) {
    if (semanaActual?.estado === 'CERRADO') return;
    const emp = empleadosActivos.find(e => e.id === empId);
    if (!emp) return;
    const fecha = addDays(semanaActual.semana_inicio, offset);
    if (!fecha) return;

    const diaSemana = offset + 1;
    const t = getTurnoCcosto(empId, semanaActual.semana_inicio, offset, ccostoId);
    const diaConfig = horarioConfigs.length > 0
        ? horarioConfigs[0].dias?.find(d => d.dia_semana === diaSemana)
        : null;

    editEmp = emp;
    editFecha = fecha;
    editCcosto = ccostoId;
    turnoEdit = t ? {
        id:            t.id,
        real_inicio:   t.real_inicio?.slice(0,5) || t.prog_inicio?.slice(0,5) || diaConfig?.hora_inicio || '',
        real_fin:      t.real_fin?.slice(0,5)    || t.prog_fin?.slice(0,5)    || diaConfig?.hora_fin    || '',
        real_horas:    t.real_horas ?? t.prog_horas ?? diaConfig?.horas_default ?? 0,
        ccosto:        t.ccosto || ccostoId,
        es_dia_libre:  t.es_dia_libre || false,
        ausencia_tipo: t.ausencia_tipo || '',
        notas:         t.notas || ''
    } : {
        id:            null,
        semana_id:     semanaActual.id,
        empleado_id:   emp.id,
        fecha,
        real_inicio:   diaConfig?.hora_inicio || '',
        real_fin:      diaConfig?.hora_fin    || '',
        real_horas:    diaConfig?.horas_default || 0,
        ccosto:        ccostoId,
        es_dia_libre:  !diaConfig,
        ausencia_tipo: '',
        notas:         ''
    };

    const ccNombre = ccostos.find(c => c.codigo === ccostoId)?.nombre || ccostoId;
    document.getElementById('hsTurnoTitulo').textContent = `${emp.apellido}, ${emp.nombre}`;
    document.getElementById('hsTurnoSub').textContent = `${fmtFechaLarga(fecha)} · ${ccNombre}`;
    document.getElementById('hsEsLibre').checked = turnoEdit.es_dia_libre;
    document.getElementById('hsInicio').value = turnoEdit.real_inicio;
    document.getElementById('hsFin').value = turnoEdit.real_fin;
    document.getElementById('hsAusenciaTipo').value = turnoEdit.ausencia_tipo;
    document.getElementById('hsNotas').value = turnoEdit.notas;
    document.getElementById('hsBtnEliminar').style.display = turnoEdit.id ? 'block' : 'none';
    toggleLibre();
    mostrarHorasCalc();
    document.getElementById('hsModalTurno').classList.add('open');
}

function toggleLibre() {
    const libre = document.getElementById('hsEsLibre').checked;
    document.getElementById('hsCamposHoras').style.display = libre ? 'none' : 'block';
    document.getElementById('hsCampoAusencia').style.display = libre ? 'block' : 'none';
}

function calcHorasAuto() {
    const ini = document.getElementById('hsInicio').value;
    const fin = document.getElementById('hsFin').value;
    if (!ini || !fin) return;
    const [h1, m1] = ini.split(':').map(Number);
    const [h2, m2] = fin.split(':').map(Number);
    let mins = (h2 * 60 + m2) - (h1 * 60 + m1);
    if (mins <= 0) mins += 24 * 60;
    turnoEdit.real_horas = parseFloat((mins / 60).toFixed(2));
    mostrarHorasCalc();
}

function mostrarHorasCalc() {
    const el = document.getElementById('hsHorasCalc');
    if (turnoEdit && turnoEdit.real_horas > 0) {
        el.textContent = `🕐 ${fmtHoras(turnoEdit.real_horas)} horas calculadas`;
        el.style.display = 'block';
    } else {
        el.style.display = 'none';
    }
}

function cerrarModalTurno() {
    document.getElementById('hsModalTurno').classList.remove('open');
}

function mostrarError(titulo, mensaje) {
    document.getElementById('hsErrorTitulo').textContent = titulo;
    document.getElementById('hsErrorMsg').textContent = mensaje;
    document.getElementById('hsModalError').classList.add('open');
}

async function guardarTurno() {
    if (!turnoEdit) return;
    turnoEdit.es_dia_libre  = document.getElementById('hsEsLibre').checked;
    turnoEdit.real_inicio   = document.getElementById('hsInicio').value;
    turnoEdit.real_fin      = document.getElementById('hsFin').value;
    turnoEdit.ausencia_tipo = document.getElementById('hsAusenciaTipo').value;
    turnoEdit.notas         = document.getElementById('hsNotas').value;

    try {
        if (!turnoEdit.id) {
            const r = await fetch(`${API_BASE}/nomina/semanas/detalle`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    semana_id:     turnoEdit.semana_id,
                    empleado_id:   turnoEdit.empleado_id,
                    fecha:         turnoEdit.fecha,
                    real_inicio:   turnoEdit.real_inicio || null,
                    real_fin:      turnoEdit.real_fin    || null,
                    real_horas:    turnoEdit.real_horas  || 0,
                    ccosto:        turnoEdit.ccosto      || '',
                    es_dia_libre:  turnoEdit.es_dia_libre || false,
                    ausencia_tipo: turnoEdit.ausencia_tipo || '',
                    notas:         turnoEdit.notas || ''
                }),
            });
            if (!r.ok) {
                let errMsg = 'Error al guardar el turno';
                try {
                    const j = await r.json();
                    errMsg = j.error || j.message || errMsg;
                } catch (e) { /* no JSON response */ }
                const ccNombre = ccostos.find(c => c.codigo === turnoEdit.ccosto)?.nombre || turnoEdit.ccosto;
                const msgConCC = errMsg.replace(/centro\s+"[^"]*"/i, `centro "${ccNombre}"`);
                throw new Error(msgConCC);
            }
        } else {
            const r = await fetch(`${API_BASE}/nomina/semanas/detalle/${turnoEdit.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(turnoEdit),
            });
            if (!r.ok) {
                let errMsg = 'Error al actualizar el turno';
                try {
                    const j = await r.json();
                    errMsg = j.error || j.message || errMsg;
                } catch (e) { /* no JSON response */ }
                const ccNombre = ccostos.find(c => c.codigo === turnoEdit.ccosto)?.nombre || turnoEdit.ccosto;
                const msgConCC = errMsg.replace(/centro\s+"[^"]*"/i, `centro "${ccNombre}"`);
                throw new Error(msgConCC);
            }
        }
        cerrarModalTurno();
        await cargarDetalle();
    } catch (e) {
        mostrarError('No se pudo guardar el turno', e.message);
    }
}

async function eliminarTurno() {
    if (!turnoEdit?.id) return;
    if (!confirm(`¿Eliminar turno de ${editEmp?.apellido}, ${editEmp?.nombre}?`)) return;
    try {
        await fetch(`${API_BASE}/nomina/semanas/detalle/${turnoEdit.id}`, { method: 'DELETE' });
        cerrarModalTurno();
        await cargarDetalle();
    } catch (e) { alert('❌ Error: ' + e.message); }
}
