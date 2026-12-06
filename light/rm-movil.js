// ================================================================
// RM-MOVIL.JS — comportamiento del sistema "premium" de la versión móvil
//   · Marca RM PRO (rmBrand)
//   · Navegación inferior con indicador dorado que se desliza
//   · Avisos animados (rmToast)
//   · Cifras: Inter tabular, columnas de importes a la derecha y
//     contadores animados en indicadores
// No cambia datos, textos ni formatos: solo añade clases/atributos.
// ================================================================
(function () {
    'use strict';

    var REDUCIR = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pagina = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

    // ── Tema: color de la barra del navegador ────────────────────
    function colorDeTema() {
        var dark = document.documentElement.getAttribute('data-theme') === 'dark';
        var m = document.querySelector('meta[name="theme-color"]');
        if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
        m.content = dark ? '#12100D' : '#FFFFFF';
    }

    // ── Marca: insignia RM PRO (devuelve el HTML; tamaño = alto en px) ──
    window.rmBrand = function (size) {
        return '<img src="../assets/insignia.png" alt="RestManager Pro" style="height:' + (size || 40) + 'px;width:auto;display:block">';
    };


    // Brillo periódico de la insignia (igual que la web: cada 12 s, ~2 s). Respeta "reducir movimiento".
    // La insignia de cabeceras que cambian con el tema (.rm-ins-tema) usa la "M" negra en claro y blanca en oscuro;
    // las demás (cabeceras siempre oscuras) usan la "M" blanca.
    (function () {
        var n = 0;
        function oscuro() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
        function sufijo(im) { return (im.classList.contains('rm-ins-tema') && !oscuro()) ? '-claro' : ''; }
        function fija(im) { return '../assets/insignia' + sufijo(im) + '.png'; }
        function anim(im) { return '../assets/insignia-animada' + sufijo(im) + '.webp?r=' + n; }
        function todas() { return document.querySelectorAll('img[src*="assets/insignia"]'); }
        function aplicarTema() { todas().forEach(function (im) { if (im.src.indexOf('animada') < 0) im.src = fija(im); }); }
        new MutationObserver(aplicarTema).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        aplicarTema();
        if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        function brillar() {
            n++;
            var imgs = todas();
            imgs.forEach(function (im) { im.src = anim(im); });
            setTimeout(function () { imgs.forEach(function (im) { im.src = fija(im); }); }, 2200);
        }
        setTimeout(brillar, 1500);
        setInterval(brillar, 12000);
    })();

    // Sustituye el logo antiguo de las pantallas que lo traen como <img>
    function sustituirLogos() {
        document.querySelectorAll('img.home-hero-logo, img.login-logo-img').forEach(function (img) {
            var tam = img.classList.contains('login-logo-img') ? 76 : 46;
            var w = document.createElement('span');
            w.style.cssText = 'display:inline-flex;flex-shrink:0;' + (tam > 60 ? 'margin-bottom:14px' : '');
            w.innerHTML = window.rmBrand(tam);
            img.replaceWith(w);
        });
    }

    // ── Navegación inferior ───────────────────────────────────────
    var NAV = [
        { id: 'inicio',       url: 'principal.html',    txt: 'Inicio',       trazo: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>' },
        { id: 'contabilidad', url: 'contabilidad.html', txt: 'Contab.',      trazo: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><rect x="7" y="10" width="3" height="7" rx="1"/><rect x="13" y="6" width="3" height="11" rx="1"/>' },
        { id: 'tesoreria',    url: 'tesoreria.html',    txt: 'Tesorería',    trazo: '<path d="M3 10h18M5 10V7l7-4 7 4v3M6 10v7M10 10v7M14 10v7M18 10v7M3 21h18"/>' },
        { id: 'almacen',      url: 'almacen.html',      txt: 'Almacén',      trazo: '<path d="M21 8V6a2 2 0 0 0-1.1-1.8l-7-3.5a2 2 0 0 0-1.8 0l-7 3.5A2 2 0 0 0 3 6v12a2 2 0 0 0 1.1 1.8l7 3.5a2 2 0 0 0 1.8 0l7-3.5A2 2 0 0 0 21 18v-2"/><path d="m3.3 5.1 8.7 4.4 8.7-4.4M12 22V9.5"/>' },
        { id: 'nomina',       url: 'nomina.html',       txt: 'Nómina',       trazo: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>' }
    ];
    var MODULOS_LANDING = ['principal.html', 'contabilidad.html', 'tesoreria.html', 'almacen.html', 'nomina.html'];

    function navegacion() {
        if (MODULOS_LANDING.indexOf(pagina) < 0 || document.querySelector('.rm-nav')) return;
        var activo = 0;
        NAV.forEach(function (n, i) { if (n.url === pagina) activo = i; });
        var nav = document.createElement('nav');
        nav.className = 'rm-nav'; nav.setAttribute('aria-label', 'Navegación principal');
        nav.style.setProperty('--rm-nav-i', activo);
        nav.innerHTML = '<span class="rm-nav__ind" aria-hidden="true"></span>' + NAV.map(function (n, i) {
            return '<a class="rm-nav__it' + (i === activo ? ' is-on' : '') + '" href="' + n.url + '" ' + (i === activo ? 'aria-current="page"' : '') + '>' +
                '<svg viewBox="0 0 24 24" aria-hidden="true">' + n.trazo + '</svg><span>' + n.txt + '</span></a>';
        }).join('');
        document.body.appendChild(nav);
        document.body.classList.add('rm-con-nav');
        // El indicador se desliza antes de navegar (sensación de continuidad)
        nav.addEventListener('click', function (e) {
            var a = e.target.closest('.rm-nav__it'); if (!a || a.classList.contains('is-on')) return;
            var i = Array.prototype.indexOf.call(nav.querySelectorAll('.rm-nav__it'), a);
            if (REDUCIR) return;
            e.preventDefault();
            nav.style.setProperty('--rm-nav-i', i);
            nav.querySelectorAll('.rm-nav__it').forEach(function (x, k) { x.classList.toggle('is-on', k === i); });
            setTimeout(function () { location.href = a.getAttribute('href'); }, 230);
        });
    }

    // ── Avisos ────────────────────────────────────────────────────
    window.rmToast = function (titulo, detalle, tipo) {
        var cont = document.querySelector('.rm-toasts');
        if (!cont) { cont = document.createElement('div'); cont.className = 'rm-toasts'; cont.setAttribute('aria-live', 'polite'); document.body.appendChild(cont); }
        var dur = tipo === 'err' ? 6500 : 3800;
        var ico = tipo === 'err' ? '<path d="M12 8v5M12 16.5v.01"/><circle cx="12" cy="12" r="9"/>' : tipo === 'warn' ? '<path d="M12 9v4M12 16.5v.01"/><path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>' : '<path d="m5 12.5 4.5 4.5L19 7.5"/>';
        var t = document.createElement('div');
        t.className = 'rm-toast rm-toast--' + (tipo || 'ok'); t.setAttribute('role', tipo === 'err' ? 'alert' : 'status');
        t.innerHTML = '<span class="rm-toast__ic"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + ico + '</svg></span>' +
            '<div><div class="rm-toast__t"></div>' + (detalle ? '<div class="rm-toast__d"></div>' : '') + '</div><span class="rm-toast__bar" style="animation-duration:' + dur + 'ms"></span>';
        t.querySelector('.rm-toast__t').textContent = titulo || '';
        if (detalle) t.querySelector('.rm-toast__d').textContent = detalle;
        cont.appendChild(t);
        var cerrar = function () { t.classList.add('is-out'); setTimeout(function () { t.remove(); }, 230); };
        t.addEventListener('click', cerrar);
        setTimeout(cerrar, dur);
    };

    // ── Cifras ────────────────────────────────────────────────────
    var RE_PCT = /^[\s+−–-]*\d[\d.,]*\s*%$/;
    var RE_MONEY = /^[\s(−–-]*[$€£]\s*[\d.,\s]+\)?$|^[\s(−–-]*\d{1,3}([.,]\d{3})*[.,]\d{2}\)?\s*[$€£]?$/;
    var RE_DATE = /^\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{1,4}([ T,]+\d{1,2}:\d{2}(:\d{2})?\s*([ap]\.?\s?m\.?)?)?$|^\d{1,2}:\d{2}(:\d{2})?\s*([ap]\.?\s?m\.?)?$/i;
    var RE_NUM = /^[\s+−–-]*\(?\d[\d.,\s]*\)?(\s?[a-zA-Z]{1,4}\.?)?$/;
    var RE_DOC = /^[A-Z]{1,5}[-\s]?\d{3,}[\w-]*$/i;
    var RE_ENC_COD = /c[oó]d|sku|factura|documento|n[úu]mero|n[°º]|^id$|referencia|cheque|tel[eé]fono/i;

    function clasificar(t) {
        t = (t || '').trim();
        if (!t || t.length > 28 || t === '—' || t === '-') return null;
        if (RE_PCT.test(t)) return 'pct';
        if (RE_MONEY.test(t)) return 'money';
        if (RE_DATE.test(t)) return 'date';
        if (/^[\s+−–-]*\(?\d[\d.,]*\)?$/.test(t)) return /^0\d+$/.test(t) || /^\d{5,}$/.test(t) ? 'code' : 'qty';
        if (RE_NUM.test(t)) return 'qty';
        if (RE_DOC.test(t)) return 'doc';
        return null;
    }

    function procesarTabla(tabla) {
        var filas = [];
        for (var b = 0; b < tabla.tBodies.length; b++) for (var r = 0; r < tabla.tBodies[b].rows.length && filas.length < 300; r++) filas.push(tabla.tBodies[b].rows[r]);
        if (!filas.length) return;
        var cab = tabla.tHead && tabla.tHead.rows.length ? tabla.tHead.rows[tabla.tHead.rows.length - 1].cells : [];
        var cols = [];
        filas.forEach(function (f) {
            if (f.cells.length < 2) return;
            for (var c = 0; c < f.cells.length; c++) {
                var td = f.cells[c]; if (td.colSpan > 1 || td.querySelector('table,button,input,select')) continue;
                var tx = td.textContent; var tipo = clasificar(tx);
                if (tipo && (tipo === 'qty' || tipo === 'code') && cab[c] && RE_ENC_COD.test(cab[c].textContent || '')) tipo = /^[\s\d]+$/.test(tx.trim()) ? 'code' : 'doc';
                if (tipo) td.setAttribute('data-n', tipo); else if (td.hasAttribute('data-n')) td.removeAttribute('data-n');
                var i = cols[c] || (cols[c] = { t: 0, n: 0 });
                if (tx.trim() && tx.trim() !== '—' && tx.trim() !== '-') { i.t++; if (tipo === 'money' || tipo === 'qty' || tipo === 'pct') i.n++; }
            }
        });
        // Tablas anchas → tarjetas en el celular (la CSS lo aplica solo ≤ 640px): cada celda lleva su rótulo
        if (cab.length >= 5 && !tabla.classList.contains('no-cards') && !tabla.closest('.no-cards')) {
            tabla.classList.add('rm-cards');
            var rot = []; for (var h = 0; h < cab.length; h++) rot.push((cab[h].textContent || '').replace(/\s+/g, ' ').trim());
            filas.forEach(function (f) {
                var full = f.cells.length === rot.length;
                f.classList.toggle('rm-sep', f.cells.length === 1);
                for (var c = 0; c < f.cells.length; c++) { if (full && rot[c]) f.cells[c].setAttribute('data-label', rot[c]); }
            });
        }
        cols.forEach(function (i, c) {
            var num = !!i && i.t >= 1 && i.n / i.t >= 0.8;
            if (cab[c] && cab.length === filas[0].cells.length) { if (num) cab[c].setAttribute('data-col', 'num'); else cab[c].removeAttribute('data-col'); }
            filas.forEach(function (f) { var td = f.cells[c]; if (!td || f.cells.length !== cols.length) return; if (num && td.hasAttribute('data-n')) td.setAttribute('data-col', 'num'); else td.removeAttribute('data-col'); });
        });
    }

    // Contadores: elementos con data-count o clases de indicador
    var SEL_KPI = '[data-count], .kpi-value, .stat-value, .summary-value, .total-value, .info-value, .rm-kpi';
    function parseCifra(s) {
        var m = (s || '').match(/\d[\d.,]*/); if (!m) return null;
        var tok = m[0].replace(/[.,]+$/, ''), pre = s.slice(0, m.index), suf = s.slice(m.index + tok.length);
        var tp = tok.indexOf('.') >= 0, tc = tok.indexOf(',') >= 0, dec = null;
        if (tp && tc) dec = tok.lastIndexOf('.') > tok.lastIndexOf(',') ? '.' : ',';
        else if (tp || tc) { var sep = tp ? '.' : ','; var pp = tok.split(sep); if (pp.length === 2 && pp[1].length !== 3) dec = sep; }
        var grupo = dec === '.' ? ',' : dec === ',' ? '.' : (tp ? '.' : tc ? ',' : '');
        var parts = dec ? tok.split(dec) : [tok]; var ent = parts[0], frac = parts[1] || '';
        var enteros = grupo ? ent.split(grupo).join('') : ent;
        var neg = /[-−(]/.test(pre);
        var v = parseFloat(enteros + '.' + (frac || 0)) * (neg ? -1 : 1);
        if (!isFinite(v)) return null;
        return { pre: pre, suf: suf, dec: dec, grupo: grupo, agrupa: !!grupo && ent.indexOf(grupo) >= 0, d: frac.length, v: v };
    }
    function fmt(v, p) {
        var abs = Math.abs(v), partes = abs.toFixed(p.d).split('.'), ent = partes[0];
        if (p.agrupa) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, p.grupo);
        var num = partes[1] !== undefined ? ent + (p.dec || '.') + partes[1] : ent;
        return (v < 0 ? '-' : '') + p.pre.replace(/[-−]/, '') + num + p.suf;
    }
    function contar(el) {
        if (REDUCIR || el.__rmFin === el.textContent || el.children.length) return;
        var texto = el.textContent, p = parseCifra(texto); if (!p) return;
        var desde = el.__rmVal != null ? el.__rmVal : 0, dur = 1000, t0 = performance.now();
        if (desde === p.v) { el.__rmFin = texto; el.__rmVal = p.v; return; }
        el.__rmFin = texto; el.classList.remove('rm-changed'); void el.offsetWidth; if (el.__rmVal != null) el.classList.add('rm-changed');
        cancelAnimationFrame(el.__rmRaf);
        (function paso(ahora) {
            var t = Math.min(1, (ahora - t0) / dur), v = desde + (p.v - desde) * (1 - Math.pow(1 - t, 4));
            var txt = t < 1 ? fmt(v, p) : texto; el.__rmFin = txt; el.textContent = txt; el.__rmVal = v;
            if (t < 1) el.__rmRaf = requestAnimationFrame(paso); else { el.__rmFin = texto; el.__rmVal = p.v; }
        })(t0);
    }

    // ── Observador: procesa lo que las páginas pintan después ─────
    var pend = new Set(), prog = false;
    function planificar(n) { pend.add(n); if (prog) return; prog = true; (window.requestIdleCallback || function (f) { setTimeout(f, 60); })(function () { prog = false; var l = Array.from(pend); pend.clear(); l.forEach(procesar); }, { timeout: 250 }); }
    function procesar(n) {
        if (!n.isConnected) return;
        var base = n.nodeType === 1 ? n : n.parentElement; if (!base) return;
        var t = base.closest('table'); if (t) procesarTabla(t);
        if (base.querySelectorAll) { base.querySelectorAll('table').forEach(procesarTabla); base.querySelectorAll(SEL_KPI).forEach(contar); }
        if (base.matches && base.matches(SEL_KPI)) contar(base);
        var k = base.closest && base.closest(SEL_KPI); if (k) contar(k);
    }
    function observar() {
        var ob = new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'childList') { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) planificar(n); }); planificar(m.target); } else planificar(m.target); }); });
        ob.observe(document.body, { childList: true, subtree: true, characterData: true });
        document.querySelectorAll('table').forEach(procesarTabla);
        document.querySelectorAll(SEL_KPI).forEach(contar);
    }

    // ── Arranque ──────────────────────────────────────────────────
    function iniciar() {
        colorDeTema();
        sustituirLogos();
        navegacion();
        observar();
        new MutationObserver(colorDeTema).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
