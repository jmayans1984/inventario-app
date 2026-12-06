// ================================================================
// HEADER.JS - Bottom nav + auth check
// ================================================================

(function () {
    'use strict';

    const PAGE_MAP = {
        'principal.html':                   { title: 'Inicio',               back: null,                     module: null,          nav: 'inicio' },
        'contabilidad.html':                { title: 'Contabilidad',         back: 'principal.html',         module: 'contabilidad', nav: null },
        'tesoreria.html':                   { title: 'Tesorería',            back: 'principal.html',         module: 'tesoreria',    nav: null },
        'almacen.html':                     { title: 'Almacén',              back: 'principal.html',         module: 'almacen',      nav: null },
        'nomina.html':                      { title: 'Nómina',               back: 'principal.html',         module: 'nomina',       nav: null },
        'inventario.html':                  { title: 'Inventario',           back: 'principal.html',         module: 'inventario',   nav: null },
        'inventario-stock.html':            { title: 'Stock por Centro',     back: 'inventario.html',        module: 'inventario',   nav: null },
        'facturacion.html':                 { title: 'Facturación',          back: 'principal.html',         module: 'facturacion',  nav: null },
        'contabilidad-gastos.html':         { title: 'Gestión de Gastos',   back: 'contabilidad.html',      module: 'contabilidad', nav: null },
        'contabilidad-reportes.html':       { title: 'Reportes Contables',  back: 'contabilidad.html',      module: 'contabilidad', nav: null },
        'tesoreria-movimientos.html':       { title: 'Movimientos',          back: 'tesoreria.html',         module: 'tesoreria',    nav: null },
        'tesoreria-facturas-compra.html':   { title: 'Facturas de Compra',  back: 'tesoreria.html',         module: 'tesoreria',    nav: null },
        'tesoreria-reporte.html':           { title: 'Reporte Tesorería',   back: 'tesoreria.html',         module: 'tesoreria',    nav: null },
        'almacen-gestion.html':             { title: 'Gestión Inventario',  back: 'almacen.html',           module: 'almacen',      nav: null },
        'almacen-kardex.html':              { title: 'Kardex por Período',  back: 'almacen.html',           module: 'almacen',      nav: null },
        'almacen-consumos.html':            { title: 'Consumos Productos',  back: 'almacen.html',           module: 'almacen',      nav: null },
        'almacen-consumo-insumos.html':     { title: 'Consumo Insumos',     back: 'almacen.html',           module: 'almacen',      nav: null },
        'almacen-movimiento-producto.html': { title: 'Movimiento Producto', back: 'almacen.html',           module: 'almacen',      nav: null },
        'almacen-ordenes-compra.html':      { title: 'Órdenes de Compra',  back: 'almacen.html',           module: 'almacen',      nav: null },
        'almacen-reporte-ordenes.html':     { title: 'Reporte Órdenes',    back: 'almacen.html',           module: 'almacen',      nav: null },
        'almacen-toma-fisica.html':         { title: 'Toma Física',         back: 'almacen.html',           module: 'almacen',      nav: null },
        'almacen-despachos.html':           { title: 'Despachos de Bodega', back: 'almacen.html',           module: 'almacen',      nav: null },
        'almacen-config-barcodes.html':     { title: 'Códigos de Barras',  back: 'almacen.html',           module: 'almacen',      nav: null },
        'almacen-alertas-stock.html':       { title: 'Alertas de Stock',   back: 'almacen.html',           module: 'almacen',      nav: null },
        'almacen-reporte-toma-fisica.html': { title: 'Faltantes/Sobrantes', back: 'almacen.html',          module: 'almacen',      nav: null },
        'nomina-horario-semanal.html':      { title: 'Horario Semanal',     back: 'nomina.html',            module: 'nomina',       nav: null },
        'nomina-liquidacion.html':          { title: 'Liquidación',          back: 'nomina.html',            module: 'nomina',       nav: null },
        'nomina-reporte-horario.html':      { title: 'Horario Publicar',    back: 'nomina.html',            module: 'nomina',       nav: null },
        'nomina-recibos.html':              { title: 'Recibos de Pago',     back: 'nomina.html',            module: 'nomina',       nav: null },
        'ordenes-recepcion.html':           { title: 'Recepción OC',        back: 'almacen.html',           module: 'almacen',      nav: null },
        'entrega-ordenes.html':             { title: 'Entregas',             back: 'principal.html',         module: null,           nav: null },
        'plantillas.html':                  { title: 'Plantillas',           back: 'principal.html',         module: null,           nav: null },
    };

    function getCurrentPage() {
        return location.pathname.split('/').pop() || 'principal.html';
    }

    // Etiqueta del módulo en la barra superior (texto legible, sin colores propios)
    const MODULE_LABEL = {
        almacen: 'Almacén', tesoreria: 'Tesorería', contabilidad: 'Contabilidad',
        nomina: 'Nómina', inventario: 'Inventario', facturacion: 'Facturación',
    };

    const SVG_SOL  = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    const SVG_LUNA = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

    // ── Barra superior (volver + logo 3D + título) para pantallas internas ──
    function renderTopBar() {
        const page = getCurrentPage();
        const info = PAGE_MAP[page] || { title: 'Menú', back: 'principal.html' };

        if (!info.back) return; // principal.html no lleva barra superior

        // Recientes: la pantalla de inicio muestra las últimas 4 que visitó el usuario
        try {
            if (/\.html$/.test(page) && !/^(principal|index|entrega-ordenes)/.test(page) && !/^(almacen|contabilidad|tesoreria|nomina|facturacion|inventario)\.html$/.test(page)) {
                let r = JSON.parse(localStorage.getItem('rm_recientes') || '[]').filter(x => x.url !== page);
                r.unshift({ url: page, title: info.title, module: info.module || '' });
                localStorage.setItem('rm_recientes', JSON.stringify(r.slice(0, 6)));
            }
        } catch (e) {}

        const legacyHeader = document.querySelector('header.header');
        if (legacyHeader) legacyHeader.style.display = 'none';

        const marca = '<img class="rm-ins-tema" src="../assets/insignia-claro.png" alt="RestManager Pro" style="height:38px;width:auto;display:block;filter:drop-shadow(0 3px 6px rgba(0,0,0,.25))">';
        const topBar = document.createElement('header');
        topBar.className = 'rm-top';
        topBar.innerHTML = `
            <div class="rm-top__in">
                ${page === 'entrega-ordenes.html'
                  ? `<button class="rm-top__back" type="button" onclick="cerrarSesion()" aria-label="Salir" id="rmAtras" style="color:var(--danger)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg></button>`
                  : `<a class="rm-top__back" href="${info.back}" aria-label="Volver" id="rmAtras">
                    <svg width="9" height="15" viewBox="0 0 9 15" fill="none" aria-hidden="true"><path d="M7.5 1L1.5 7.5L7.5 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </a>`}
                <a class="rm-top__logo" href="principal.html" aria-label="Ir al inicio">${marca}</a>
                <div class="rm-top__ttl">
                    <div class="rm-top__name">${info.title}</div>
                    ${(info.module && info.title !== (MODULE_LABEL[info.module] || info.module)) ? (info.back === info.module + '.html'
                        ? `<a class="rm-top__chip" href="${info.module}.html" aria-label="Ir a ${MODULE_LABEL[info.module] || info.module}">${MODULE_LABEL[info.module] || info.module} ›</a>`
                        : `<span class="rm-top__chip">${MODULE_LABEL[info.module] || info.module}</span>`) : ''}
                </div>
                <button class="rm-top__btn" onclick="cambiarTema()" aria-label="Cambiar tema">
                    <span class="theme-icon-light">${SVG_SOL}</span>
                    <span class="theme-icon-dark">${SVG_LUNA}</span>
                </button>
            </div>
        `;

        document.body.insertBefore(topBar, document.body.firstChild);

        // La flecha de la barra superior retrocede UN paso: si la página tiene pantallas
        // internas (lista → detalle → escaneo) registra window.rmAtras y vuelve a la anterior;
        // si no, sube al menú del módulo.
        topBar.querySelector('#rmAtras').addEventListener('click', function (e) {
            try { if (typeof window.rmAtras === 'function' && window.rmAtras() === true) e.preventDefault(); } catch (err) {}
        });
    }

    // ── Búsqueda global ───────────────────────────────────────────
    function abrirBusqueda() {
        const modal = document.getElementById('searchModal') || crearModalBusqueda();
        const input = modal.querySelector('#searchInput');
        modal.style.display = 'flex';
        input.focus();
    }

    function crearModalBusqueda() {
        const modal = document.createElement('div');
        modal.id = 'searchModal';
        modal.style.cssText = `
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.5);
            z-index: 1000;
            flex-direction: column;
            align-items: flex-start;
            justify-content: flex-start;
            padding-top: 10px;
        `;

        modal.innerHTML = `
            <div style="width: 100%; max-width: 100%; background: var(--bg-primary); border-radius: 0 0 16px 16px; padding: 16px; margin-bottom: 0;">
                <div style="display: flex; gap: 8px; margin-bottom: 12px;">
                    <input type="text" id="searchInput" placeholder="Busca módulos, reportes..." style="flex: 1; padding: 10px 12px; border: 1px solid var(--border-color); border-radius: 8px; font-size: 14px; background: var(--bg-card);" />
                    <button onclick="cerrarBusqueda()" style="width: 36px; height: 36px; border: none; background: var(--bg-card); border-radius: 8px; cursor: pointer; font-size: 18px;">✕</button>
                </div>
                <div id="searchResults" style="max-height: 60vh; overflow-y: auto;"></div>
            </div>
        `;

        document.body.appendChild(modal);

        // Event listeners
        const input = modal.querySelector('#searchInput');
        input.addEventListener('input', (e) => buscarModulos(e.target.value));
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') cerrarBusqueda();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) cerrarBusqueda();
        });

        return modal;
    }

    function buscarModulos(query) {
        const resultados = document.getElementById('searchResults');

        if (!query.trim()) {
            resultados.innerHTML = '<p style="color: var(--text-secondary); padding: 16px; font-size: 14px;">Escribe para buscar módulos y reportes</p>';
            return;
        }

        const modulos = [
            // ALMACÉN
            { nombre: 'Almacén', icon: '📦', url: 'almacen.html', desc: 'Gestión de inventario' },
            { nombre: 'Despachos de Bodega', icon: '🚚', url: 'almacen-despachos.html', desc: 'Órdenes de despacho' },
            { nombre: 'Kardex por Período', icon: '📈', url: 'almacen-kardex.html', desc: 'Historial de movimientos' },
            { nombre: 'Consumos de Productos', icon: '📉', url: 'almacen-consumos.html', desc: 'Salidas por venta' },
            { nombre: 'Consumo de Insumos', icon: '📦', url: 'almacen-consumo-insumos.html', desc: 'Traslados desde bodega' },
            { nombre: 'Movimiento por Producto', icon: '🔄', url: 'almacen-movimiento-producto.html', desc: 'Detalle diario' },
            { nombre: 'Órdenes de Compra', icon: '🛒', url: 'almacen-ordenes-compra.html', desc: 'Gestión de compras' },
            { nombre: 'Imprimir Despachos', icon: '🖨️', url: 'almacen-informes-despachos.html', desc: 'Reportes de despachos' },
            { nombre: 'Alertas de Stock', icon: '⚠️', url: 'almacen-alertas-stock.html', desc: 'Productos bajo stock mínimo' },
            { nombre: 'Faltantes y Sobrantes', icon: '📋', url: 'almacen-reporte-toma-fisica.html', desc: 'Diferencias de Toma Física' },
            // CONTABILIDAD
            { nombre: 'Contabilidad', icon: '📊', url: 'contabilidad.html', desc: 'Gestión contable' },
            { nombre: 'Gestión de Gastos', icon: '💳', url: 'contabilidad-gastos.html', desc: 'Control de gastos' },
            { nombre: 'Reportes Contables', icon: '📋', url: 'contabilidad-reportes.html', desc: 'Informes contables' },
            // TESORERÍA
            { nombre: 'Tesorería', icon: '💰', url: 'tesoreria.html', desc: 'Gestión de tesorería' },
            { nombre: 'Movimientos', icon: '💸', url: 'tesoreria-movimientos.html', desc: 'Registro de movimientos' },
            { nombre: 'Facturas de Compra', icon: '📄', url: 'tesoreria-facturas-compra.html', desc: 'Control de compras' },
            { nombre: 'Reporte Tesorería', icon: '📊', url: 'tesoreria-reporte.html', desc: 'Informe financiero' },
            // NÓMINA
            { nombre: 'Nómina', icon: '👥', url: 'nomina.html', desc: 'Gestión de personal' },
            { nombre: 'Horario Semanal', icon: '🕐', url: 'nomina-horario-semanal.html', desc: 'Turnos y horarios' },
            { nombre: 'Liquidación de Nómina', icon: '💼', url: 'nomina-liquidacion.html', desc: 'Cálculo de salarios' },
            { nombre: 'Horario para Publicar', icon: '📅', url: 'nomina-reporte-horario.html', desc: 'Publicación de horarios' },
            { nombre: 'Recibos de Pago', icon: '🧾', url: 'nomina-recibos.html', desc: 'Comprobantes de pago' },
            // FACTURACIÓN
            { nombre: 'Facturación', icon: '🧾', url: 'facturacion.html', desc: 'Gestión de facturas' }
        ];

        const filtered = modulos.filter(m =>
            m.nombre.toLowerCase().includes(query.toLowerCase()) ||
            m.desc.toLowerCase().includes(query.toLowerCase())
        );

        if (filtered.length === 0) {
            resultados.innerHTML = '<p style="color: var(--text-secondary); padding: 16px; font-size: 14px;">No encontramos módulos con ese nombre</p>';
            return;
        }

        resultados.innerHTML = filtered.map(m => `
            <a href="${m.url}" style="display: flex; align-items: center; gap: 12px; padding: 12px 12px; border-bottom: 1px solid var(--border-color); text-decoration: none; color: inherit; transition: background 0.15s;" onclick="cerrarBusqueda()">
                <span style="font-size: 24px;">${m.icon}</span>
                <div style="flex: 1;">
                    <p style="font-size: 14px; font-weight: 500; color: var(--text-primary); margin: 0;">${m.nombre}</p>
                    <p style="font-size: 12px; color: var(--text-secondary); margin: 2px 0 0;">${m.desc}</p>
                </div>
            </a>
        `).join('');
    }

    function cerrarBusqueda() {
        const modal = document.getElementById('searchModal');
        if (modal) modal.style.display = 'none';
    }

    // ── Initialize session ─────────────────────────────────────────
    async function inicializarSesion() {
        const usuario    = JSON.parse(localStorage.getItem('usuario') || 'null');
        const empresaCod = localStorage.getItem('empresaActual');

        if (!usuario || !empresaCod) {
            window.location.href = 'index.html';
            return null;
        }

        const empresaData   = usuario.empresas?.find(e => String(e.empresa) === String(empresaCod));
        const empresaNombre = empresaData ? empresaData.empresa_nombre : empresaCod;

        window.sesion = {
            usuario:      usuario.usuario,
            nombre:       usuario.nombre,
            nivel:        usuario.nivel,
            empresa:      empresaCod,
            empresaNombre,
        };
        window.modoApp = localStorage.getItem('modoApp') || 'light';

        return window.sesion;
    }

    // ── Boot ───────────────────────────────────────────────────────
    document.addEventListener('DOMContentLoaded', async () => {
        renderTopBar();
        await inicializarSesion();
    });

    // ── Global helpers ─────────────────────────────────────────────
    window.cerrarSesion = function () {
        if (confirm('¿Estás seguro de cerrar sesión?')) {
            localStorage.removeItem('usuario');
            localStorage.removeItem('empresaActual');
            // index.html se auto-loguea sola si encuentra "_rm_creds" (usuario
            // y clave guardados del login "recordarme"). Sin esta línea, Salir
            // borraba la sesión pero dejaba esas credenciales puestas: al
            // llegar a index.html se auto-logueaba de nuevo con el mismo
            // usuario, como si "Salir" no hubiera hecho nada.
            localStorage.removeItem('_rm_creds');
            window.location.href = 'index.html';
        }
    };

    window.cambiarTema = function () {
        const html    = document.documentElement;
        const current = html.getAttribute('data-theme') || localStorage.getItem('theme') || 'light';
        const next    = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
    };

})();
