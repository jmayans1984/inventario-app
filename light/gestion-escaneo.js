// ================================================================
// Gestión de Inventario · escaneo con la cámara del celular
//  - Cámara continua (BarcodeDetector nativo, ZXing de respaldo), lector
//    Bluetooth o código escrito a mano. Cada lectura suma a la cantidad del
//    producto (× factor de la caja) en el movimiento que se está armando.
//  - Reutiliza los códigos de barras ya registrados en Despachos
//    (/almacen/barcodes-all y /almacen/barcode-lookup).
//  - Código desconocido: se asocia a un producto de la lista y queda guardado.
// Depende de almacen-gestion.js (productos, cantidades, actualizarFooter, API_BASE).
// ================================================================
(function () {
    'use strict';
    const LS = 'gesCamara';
    const FORMATOS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'itf', 'codabar'];
    const INACTIVO_MS = 30000;   // sin leer nada en 30 s: se cierra la cámara
    const AUSENTE_MS = 250, REPETIR_MS = 1100, ESPERA_ENTRE = 450;

    const C = { stream: null, activa: false, detector: null, reader: null, timer: null, ultimo: '', ultimoT: 0, lectura: 0,
        linterna: false, msgT: null, iniciando: false, reanudar: false, zoom: 0, zoomCaps: null, audio: null };
    let cache = {};              // barcode -> { codigo, nombre, factor }
    let precargado = false, precargando = null;
    let historial = [];          // [{codigo, n}] para deshacer
    let pendiente = null;        // barcode sin asociar
    let procesando = false;
    let ultimoCodigo = null;     // último producto escaneado (para Reiniciar)
    let restar = false;          // modo descontar

    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const tactil = () => ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
        const guarda = (v) => { try { localStorage.setItem(LS, v ? '1' : '0'); } catch (e) {} };
    const empresa = () => localStorage.getItem('empresaActual') || '';
    const hojaAbierta = () => { const h = $('geSheet'); return !!(h && h.classList.contains('open')); };
    const listo = () => Array.isArray(window.productos || productos) && (window.productos || productos).length > 0;

    // ── Mensajes ─────────────────────────────────────────────
    function aviso(txt, tipo) {
        const el = $('geUltimo'); if (!el) return;
        el.className = 'ge-ultimo ' + (tipo || '');
        el.innerHTML = txt;
    }
    function camMsg(txt, ok, ms) {
        const m = $('geCamMsg'), cam = $('geCam'); if (!m || !cam) return;
        m.textContent = txt; cam.classList.toggle('ok', !!ok);
        clearTimeout(C.msgT);
        C.msgT = setTimeout(() => { m.textContent = 'Apunta al código de barras'; cam.classList.remove('ok'); }, ms || 1300);
    }

    // ── Sonido robusto ──────────────────────────────────────────────
    // Un <audio> con un pitido WAV incrustado es mucho más fiable en el celular que WebAudio, que el
    // navegador suspende al apagar/encender la cámara. Se "desbloquea" con cualquier toque del usuario y
    // WebAudio queda solo de respaldo si el <audio> falla.
    const SND = { els: {}, ctx: null, desbloqueado: false };
    function wavBeep(freq, seg) {
        const sr = 22050, n = Math.floor(sr * seg), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
        const w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
        w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
        v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
        w(36, 'data'); v.setUint32(40, n * 2, true);
        for (let i = 0; i < n; i++) {
            const env = Math.min(1, i / 120, (n - i) / 400);
            v.setInt16(44 + i * 2, Math.sin(2 * Math.PI * freq * i / sr) * 0.55 * env * 32767, true);
        }
        let bin = ''; const u = new Uint8Array(buf);
        for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
        return 'data:audio/wav;base64,' + btoa(bin);
    }
    function elSonido(clave, freq, seg) {
        if (!SND.els[clave]) { const a = new Audio(wavBeep(freq, seg)); a.preload = 'auto'; SND.els[clave] = a; }
        return SND.els[clave];
    }
    // El "desbloqueo" (reproducir en mudo y pausar) solo se hace UNA vez. Antes se repetía con cada toque
    // y su pausa asíncrona cortaba el pitido real que justo acababa de empezar (el primero "se perdía").
    function desbloquearAudio() {
        try {
            if (!SND.desbloqueado) {
                [['ok', 1250, 0.10], ['mal', 420, 0.25]].forEach(([c, f, s]) => {
                    const a = elSonido(c, f, s); if (a._real) return;
                    a.muted = true;
                    const p = a.play();
                    const fin = () => { if (!a._real) { a.pause(); a.currentTime = 0; a.muted = false; } SND.desbloqueado = true; };
                    if (p && p.then) p.then(fin).catch(() => { if (!a._real) a.muted = false; }); else fin();
                });
            }
        } catch (e) {}
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) { if (!SND.ctx || SND.ctx.state === 'closed') SND.ctx = new AC(); if (SND.ctx.state !== 'running') SND.ctx.resume(); }
        } catch (e) {}
    }
    // Destello de borde en toda la pantalla: verde = lectura correcta, rojo = error/aviso (mismo momento que el pitido)
    function destello(grave) {
        try {
            if (!document.getElementById('rmFlashEstilo')) {
                const st = document.createElement('style'); st.id = 'rmFlashEstilo';
                st.textContent = '@keyframes rmFlash{0%{opacity:0}18%{opacity:1}100%{opacity:0}}' +
                    '#rmFlash{position:fixed;inset:0;z-index:2147483000;pointer-events:none;opacity:0;border-radius:0}' +
                    '#rmFlash.ok{box-shadow:inset 0 0 0 7px #22C55E,inset 0 0 70px 12px rgba(34,197,94,.55)}' +
                    '#rmFlash.mal{box-shadow:inset 0 0 0 7px #EF4444,inset 0 0 70px 12px rgba(239,68,68,.5)}' +
                    '#rmFlash.go{animation:rmFlash .45s ease-out}';
                document.head.appendChild(st);
            }
            let f = document.getElementById('rmFlash');
            if (!f) { f = document.createElement('div'); f.id = 'rmFlash'; document.body.appendChild(f); }
            f.className = grave ? 'mal' : 'ok'; void f.offsetWidth; f.className += ' go';
        } catch (e) {}
    }
    function sonar(grave) {
        destello(grave);
        const clave = grave ? 'mal' : 'ok';
        try {
            const a = elSonido(clave, grave ? 420 : 1250, grave ? 0.25 : 0.10);
            a._real = true; a.onended = () => { a._real = false; };
            a.muted = false; a.volume = 1; a.currentTime = 0;
            const p = a.play();
            if (p && p.catch) p.catch(() => { a._real = false; respaldoWebAudio(grave); });
        } catch (e) { respaldoWebAudio(grave); }
    }
    function respaldoWebAudio(grave) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
            if (!SND.ctx || SND.ctx.state === 'closed') SND.ctx = new AC();
            if (SND.ctx.state !== 'running') SND.ctx.resume();
            const o = SND.ctx.createOscillator(), g = SND.ctx.createGain();
            o.type = 'sine'; o.frequency.value = grave ? 420 : 1250; g.gain.value = 0.15;
            o.connect(g); g.connect(SND.ctx.destination); o.start(); o.stop(SND.ctx.currentTime + (grave ? 0.25 : 0.09));
        } catch (e) {}
    }
    // Cualquier toque en la página mantiene el audio desbloqueado
    ['pointerdown', 'touchend', 'click'].forEach((ev) => document.addEventListener(ev, desbloquearAudio, { passive: true }));
    function prepararAudio() { desbloquearAudio(); }
    function armarInactividad() {
        clearTimeout(C.idle);
        if (!C.activa) return;
        C.idle = setTimeout(() => {
            if (!C.activa) return;
            if (hojaAbierta()) { armarInactividad(); return; }
            window.gesCerrarEscaneo();
            alert('Cámara cerrada por inactividad (30 s). Toca el icono de cámara para seguir escaneando.');
        }, INACTIVO_MS);
    }
    function pitido(grave) { sonar(!!grave); }
    function vibra(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

    // ── Códigos de barras registrados ────────────────────────
    function precargar() {
        if (precargado) return Promise.resolve();
        if (precargando) return precargando;
        precargando = (async () => {
            try {
                const res = await fetch(`${API_BASE}/almacen/barcodes-all?empresa=${encodeURIComponent(empresa())}`);
                const data = await res.json();
                (data.data || []).forEach((b) => {
                    cache[String(b.barcode).trim()] = { codigo: String(b.producto_codigo), nombre: b.nombre, factor: parseFloat(b.factor) || 1 };
                });
                precargado = true;
            } catch (e) { console.error('[GES] precarga de códigos', e); }
            precargando = null;
        })();
        return precargando;
    }

    function productoPorCodigo(cod) {
        const lista = window.productos || productos || [];
        return lista.find((p) => String(p.codigo) === String(cod)) || null;
    }

    async function resolver(barcode) {
        // 1) código de barras registrado (cache), 2) código interno de la lista, 3) consulta al servidor
        if (cache[barcode]) return { ...cache[barcode] };
        const interno = productoPorCodigo(barcode);
        if (interno) return { codigo: String(interno.codigo), nombre: interno.nombre, factor: 1 };
        try {
            const res = await fetch(`${API_BASE}/almacen/barcode-lookup?barcode=${encodeURIComponent(barcode)}&empresa=${encodeURIComponent(empresa())}`);
            const data = await res.json();
            if (data.found && data.data) {
                const r = { codigo: String(data.data.producto_codigo), nombre: data.data.nombre, factor: parseFloat(data.data.factor) || 1 };
                cache[barcode] = r; return r;
            }
        } catch (e) { console.error('[GES] lookup', e); }
        return null;
    }

    // ── Sumar al movimiento ──────────────────────────────────
    function sumar(codigo, n) {
        const nuevo = Math.max(0, Math.round(((cantidades[codigo] || 0) + n) * 1000) / 1000);
        if (nuevo > 0) cantidades[codigo] = nuevo; else delete cantidades[codigo];
        const inp = document.querySelector(`.cant-input[data-codigo="${(window.CSS && CSS.escape) ? CSS.escape(codigo) : codigo}"]`);
        if (inp) {
            inp.value = nuevo > 0 ? nuevo : '';
            const tr = inp.closest('tr');
            if (tr) { tr.classList.remove('ge-flash'); void tr.offsetWidth; tr.classList.add('ge-flash'); }
        }
        actualizarFooter();
        return nuevo;
    }

    async function leer(texto, origen) {
        const barcode = String(texto || '').trim();
        if (!barcode || procesando) return;
        if (!listo()) {
            aviso('Primero elige el <b>tipo de operación</b> y el <b>centro de costo</b>: ahí se cargan los productos.', 'warn');
            pitido(true); return;
        }
        procesando = true;
        try {
            if (!precargado) await precargar();
            const r = await resolver(barcode);
            if (!r) { pitido(true); vibra([60, 40, 60]); abrirAsociador(barcode); return; }
            const prod = productoPorCodigo(r.codigo);
            if (!prod) {
                pitido(true); vibra([60, 40, 60]);
                aviso(`<b>${esc(r.nombre || barcode)}</b> no está habilitado en este centro de costo.`, 'warn');
                camMsg('No está en este centro de costo', false, 1800);
                return;
            }
            const f = r.factor || 1;
            const actual = cantidades[r.codigo] || 0;
            if (restar && actual <= 0) {
                pitido(true); vibra([60, 40, 60]);
                aviso(`<b>${esc(prod.nombre)}</b> no tiene cantidad para descontar.`, 'warn');
                camMsg('Sin cantidad para descontar', false, 1500);
                return;
            }
            const n = restar ? -Math.min(f, actual) : f;
            const total = sumar(r.codigo, n);
            historial.push({ codigo: r.codigo, n });
            ultimoCodigo = r.codigo;
            if (historial.length > 60) historial.shift();
            pitido(); vibra(restar ? [40, 30, 40] : 45);
            aviso(`<b>${esc(prod.nombre)}</b><span class="ge-mas ${restar ? 'neg' : ''}">${n > 0 ? '+' : '−'}${Math.abs(n)}</span><span class="ge-tot">= ${total} ${esc(prod.und || '')}</span>
                <span class="ge-btns"><button type="button" class="ge-undo" onclick="gesDeshacer()">Deshacer</button><button type="button" class="ge-undo ge-reset" onclick="gesReiniciar()">Reiniciar</button></span>`, 'ok');
            camMsg(`${n > 0 ? '+' : '−'}${Math.abs(n)} · ${prod.nombre}`, true);
        } finally { procesando = false; }
    }

    // Vuelve a dibujar la grilla con las cantidades reales y marca la fila
    function refrescarGrilla(codigo) {
        if (typeof renderProductos === 'function') renderProductos();
        const inp = document.querySelector(`.cant-input[data-codigo="${(window.CSS && CSS.escape) ? CSS.escape(codigo) : codigo}"]`);
        const tr = inp && inp.closest('tr'); if (tr) tr.classList.add('ge-flash');
    }
    window.gesDeshacer = function () {
        const u = historial.pop(); if (!u) { aviso('No hay nada que deshacer.', ''); return; }
        sumar(u.codigo, -u.n);
        refrescarGrilla(u.codigo);
        ultimoCodigo = u.codigo;
        const p = productoPorCodigo(u.codigo);
        aviso(`Se deshizo ${u.n > 0 ? '+' : '−'}${Math.abs(u.n)} de <b>${esc(p ? p.nombre : u.codigo)}</b>`, '');
    };

    window.gesReiniciar = function () {
        if (!ultimoCodigo) { aviso('Todavía no has escaneado ningún producto.', ''); return; }
        const cod = ultimoCodigo, p = productoPorCodigo(cod);
        delete cantidades[cod];
        historial = historial.filter((h) => h.codigo !== cod);
        actualizarFooter();
        refrescarGrilla(cod);
        aviso(`<b>${esc(p ? p.nombre : cod)}</b> reiniciado a <b>0</b>`, '');
        pitido(true); vibra(40);
    };

    // ── Campo de código (lector Bluetooth / manual) ──────────
    window.gesEnviarCodigo = function () {
        const i = $('geCodigo'); if (!i) return;
        const v = i.value.trim(); i.value = '';
        if (v) leer(v, 'manual');
    };
    window.gesCodigoKey = function (e) { if (e.key === 'Enter') { e.preventDefault(); window.gesEnviarCodigo(); } };

    // ── Código desconocido: asociar a un producto ────────────
    function abrirAsociador(barcode) {
        pendiente = barcode;
        let h = $('geSheet');
        if (!h) {
            h = document.createElement('div'); h.id = 'geSheet'; h.className = 'ge-sheet';
            h.addEventListener('click', (e) => { if (e.target === h) cerrarAsociador(); });
            document.body.appendChild(h);
        }
        h.innerHTML = `<div class="ge-hoja">
            <div class="ge-hoja-t">Código nuevo <span class="ge-hoja-cod">${esc(barcode)}</span></div>
            <div class="ge-hoja-s">Elige a qué producto pertenece para recordarlo.</div>
            <input type="text" id="geBuscaProd" class="ge-busca" placeholder="Buscar producto..." oninput="gesFiltrarAsoc(this.value)" autocomplete="off">
            <div class="ge-lista" id="geListaAsoc"></div>
            <button type="button" class="ge-cancelar" onclick="gesCerrarAsoc()">Cancelar</button>
        </div>`;
        h.classList.add('open');
        gesFiltrarAsoc('');
    }
    function cerrarAsociador() { const h = $('geSheet'); if (h) h.classList.remove('open'); pendiente = null; }
    window.gesCerrarAsoc = cerrarAsociador;

    window.gesFiltrarAsoc = function (q) {
        const lista = $('geListaAsoc'); if (!lista) return;
        q = String(q || '').trim().toLowerCase();
        const items = (window.productos || productos || []).filter((p) => !q || p.nombre.toLowerCase().includes(q) || String(p.codigo).toLowerCase().includes(q)).slice(0, 60);
        lista.innerHTML = items.length
            ? items.map((p) => `<button type="button" class="ge-item" data-c="${esc(p.codigo)}"><span class="ge-item-cod">${esc(p.codigo)}</span><span class="ge-item-nom">${esc(p.nombre)}</span></button>`).join('')
            : '<div class="ge-vacio">Sin resultados</div>';
        lista.querySelectorAll('.ge-item').forEach((b) => b.addEventListener('click', () => elegirFactor(b.dataset.c)));
    };

    function elegirFactor(codigo) {
        const p = productoPorCodigo(codigo); if (!p) return;
        const h = $('geSheet'); if (!h) return;
        h.innerHTML = `<div class="ge-hoja">
            <div class="ge-hoja-t">¿Cuántas unidades trae este código?</div>
            <div class="ge-hoja-s"><b>${esc(p.nombre)}</b><br>Código <span class="ge-hoja-cod">${esc(pendiente)}</span></div>
            <div class="ge-factores">
                ${[1, 6, 12, 24, 48, 120].map((f) => `<button type="button" class="ge-fac" data-f="${f}">× ${f}</button>`).join('')}
            </div>
            <div class="ge-otro"><input type="number" id="geFacOtro" inputmode="numeric" min="1" step="1" placeholder="Otro número"><button type="button" class="ge-ok" id="geFacOk">Usar</button></div>
            <button type="button" class="ge-cancelar" onclick="gesCerrarAsoc()">Cancelar</button>
        </div>`;
        h.querySelectorAll('.ge-fac').forEach((b) => b.addEventListener('click', () => asociar(codigo, parseInt(b.dataset.f, 10))));
        $('geFacOk').addEventListener('click', () => { const v = parseInt($('geFacOtro').value, 10); if (v > 0) asociar(codigo, v); });
    }

    async function asociar(codigo, factor) {
        const barcode = pendiente; if (!barcode) return;
        cerrarAsociador();
        try {
            // 409 = ya existía ese código: no es un error grave
            await fetch(`${API_BASE}/almacen/productos/${encodeURIComponent(codigo)}/barcodes`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ empresa: empresa(), barcode, es_principal: false, factor })
            });
        } catch (e) { console.error('[GES] asociar', e); }
        const p = productoPorCodigo(codigo);
        cache[barcode] = { codigo: String(codigo), nombre: p ? p.nombre : codigo, factor };
        C.ultimo = ''; C.lectura = 0;
        leer(barcode, 'asociado');
    }

    // ── Cámara ───────────────────────────────────────────────
    function alLeer(texto) {
        const ahora = Date.now(), cod = String(texto || '').trim();
        if (!cod || !C.activa || hojaAbierta() || procesando) return;
        if (ahora - C.lectura < ESPERA_ENTRE) return;
        if (cod === C.ultimo && ahora - C.ultimoT < AUSENTE_MS && ahora - C.lectura < REPETIR_MS) { C.ultimoT = ahora; return; }
        C.ultimo = cod; C.ultimoT = ahora; C.lectura = ahora;
        armarInactividad();
        leer(cod, 'camara');
    }

    async function iniciar() {
        if (C.activa || C.iniciando) return;
        prepararAudio();
        const cam = $('geCam'); if (!cam) return;
        if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { aviso('Este navegador no permite usar la cámara (necesita HTTPS).', 'warn'); return; }
        C.iniciando = true;
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
            C.stream = stream; C.activa = true;
            const v = $('geVideo'); v.srcObject = stream; await v.play().catch(() => {});
            cam.classList.add('on');
            try {
                const tr = stream.getVideoTracks()[0], caps = tr.getCapabilities ? tr.getCapabilities() : {};
                if (caps.focusMode && caps.focusMode.includes('continuous')) await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] });
                const t = $('geTorch'); if (t) t.hidden = !caps.torch;
                C.zoomCaps = caps.zoom || null;
                const zb = $('geZoom'); if (zb) zb.hidden = !C.zoomCaps;
                if (C.zoomCaps) { let z = 1; try { z = parseFloat(localStorage.getItem('despZoom')) || 1.5; } catch (e) {} await ponerZoom(z); }
            } catch (e) {}
            await arrancarLector(v);
            guarda(true);
            armarInactividad();
            precargar();
        } catch (e) {
            detener(false);
            aviso(e && e.name === 'NotAllowedError' ? 'Permiso de cámara denegado: actívalo en la configuración del navegador.' : 'No se pudo abrir la cámara (en el celular requiere conexión segura HTTPS).', 'warn');
        } finally { C.iniciando = false; }
    }

    async function arrancarLector(video) {
        if ('BarcodeDetector' in window) {
            try {
                const sop = await BarcodeDetector.getSupportedFormats();
                const fmt = FORMATOS.filter((f) => sop.includes(f));
                if (fmt.length) {
                    C.detector = new BarcodeDetector({ formats: fmt });
                    const ciclo = async () => {
                        if (!C.activa || !C.detector) return;
                        try {
                            if (video.readyState >= 2 && !document.hidden && !hojaAbierta()) {
                                const r = await C.detector.detect(video);
                                if (r && r.length) alLeer(r[0].rawValue);
                            }
                        } catch (e) {}
                        C.timer = setTimeout(ciclo, 80);
                    };
                    ciclo(); return;
                }
            } catch (e) { C.detector = null; }
        }
        if (window.ZXing) {
            const hints = new Map();
            hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.EAN_13, ZXing.BarcodeFormat.EAN_8, ZXing.BarcodeFormat.UPC_A, ZXing.BarcodeFormat.UPC_E, ZXing.BarcodeFormat.CODE_128, ZXing.BarcodeFormat.CODE_39, ZXing.BarcodeFormat.ITF]);
            hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
            const lector = new ZXing.MultiFormatReader(); lector.setHints(hints);
            const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
            C.reader = lector;
            const ciclo = () => {
                if (!C.activa || C.reader !== lector) return;
                try {
                    if (video.readyState >= 2 && video.videoWidth && !document.hidden && !hojaAbierta()) {
                        const k = Math.min(1, 1280 / video.videoWidth);
                        cv.width = Math.round(video.videoWidth * k); cv.height = Math.round(video.videoHeight * k);
                        cx.drawImage(video, 0, 0, cv.width, cv.height);
                        const bmp = new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(cv)));
                        try { alLeer(lector.decodeWithState(bmp).getText()); } catch (e) { /* sin código en este fotograma */ }
                    }
                } catch (e) {}
                C.timer = setTimeout(ciclo, 130);
            };
            ciclo(); return;
        }
        aviso('No se cargó el lector de códigos de barras.', 'warn');
    }

    function detener(recordar) {
        C.activa = false;
        clearTimeout(C.idle);
        clearTimeout(C.timer); C.timer = null; C.detector = null; C.reader = null;
        if (C.stream) { C.stream.getTracks().forEach((t) => t.stop()); C.stream = null; }
        const v = $('geVideo'); if (v) v.srcObject = null;
        const cam = $('geCam'); if (cam) cam.classList.remove('on', 'ok');
        const t = $('geTorch'); if (t) { t.hidden = true; t.classList.remove('on'); }
        const zb = $('geZoom'); if (zb) zb.hidden = true;
        C.linterna = false; C.ultimo = ''; C.zoom = 0; C.zoomCaps = null;
        if (recordar) guarda(false);
    }

    async function ponerZoom(z) {
        const tr = C.stream && C.stream.getVideoTracks()[0], cz = C.zoomCaps; if (!tr || !cz) return;
        z = Math.max(cz.min || 1, Math.min(cz.max || 1, z));
        try { await tr.applyConstraints({ advanced: [{ zoom: z }] }); } catch (e) { return; }
        C.zoom = z; try { localStorage.setItem('despZoom', String(z)); } catch (e) {}
        const zb = $('geZoom'); if (zb) zb.textContent = (Math.round(z * 10) / 10) + '×';
    }
    function etiquetaCC(cod) { const o = document.querySelector(`#ccOrigen option[value="${cod}"]`); return o ? o.textContent : cod; }
    window.gesAbrirEscaneo = function () {
        prepararAudio();
        const tipo = $('tipoOp') && $('tipoOp').value, cc = $('ccOrigen') && $('ccOrigen').value;
        if (!tipo || !cc || !listo()) { alert('Primero elige el tipo de operación y el centro de costo.'); return; }
        if (tipo === 'TRASLADO' && !($('ccDestino') && $('ccDestino').value)) { alert('Elige también el CC destino del traslado.'); return; }
        const t = $('tipoOp').selectedOptions[0].textContent.trim();
        const r = $('geResumen'); if (r) r.textContent = t + ' · ' + etiquetaCC(cc);
        document.body.classList.add('ge-escaneando');
        window.scrollTo(0, 0);
        aviso('Cada código escaneado suma a la cantidad del producto.', '');
        iniciar();
    };
    function pintarModo() {
        document.body.classList.toggle('ge-restando', restar);
        document.querySelectorAll('.ge-modo').forEach((b) => { b.textContent = restar ? '−' : '+'; b.classList.toggle('on', restar); b.setAttribute('aria-label', restar ? 'Modo descontar activo' : 'Activar modo descontar'); });
        camMsg(restar ? 'MODO DESCONTAR: cada código resta' : 'Modo sumar', !restar, 1800);
        const r = $('geModoTxt'); if (r) r.textContent = restar ? 'DESCONTANDO' : '';
    }
    window.gesModo = function () { restar = !restar; pitido(restar); vibra(restar ? [40, 30, 40] : 30); pintarModo(); };
    window.gesCerrarEscaneo = function () { detener(false); restar = false; pintarModo(); document.body.classList.remove('ge-escaneando'); };
    window.gesCamApagar = () => window.gesCerrarEscaneo();
    window.gesCamZoom = () => { const z = C.zoom || 1, max = (C.zoomCaps && C.zoomCaps.max) || 1; ponerZoom(z < 1.9 ? 2 : z < 2.9 ? Math.min(3, max) : 1); };
    window.gesCamLinterna = async () => {
        try {
            const tr = C.stream && C.stream.getVideoTracks()[0]; if (!tr) return;
            C.linterna = !C.linterna; await tr.applyConstraints({ advanced: [{ torch: C.linterna }] });
            const t = $('geTorch'); if (t) t.classList.toggle('on', C.linterna);
        } catch (e) { C.linterna = false; }
    };

    // Lo llama almacen-gestion.js al dibujar el formulario
    window.gesIniciarEscaneo = function () {
        historial = [];
        precargar();
    };

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) { if (C.activa) { detener(false); C.reanudar = true; } }
        else if (C.reanudar && document.body.classList.contains('ge-escaneando')) { C.reanudar = false; iniciar(); }
    });
    window.addEventListener('pagehide', () => detener(false));
    // Al cambiar de centro de costo la lista de productos cambia: el historial de "deshacer" ya no aplica
    window.gesReiniciarHistorial = () => { historial = []; };
})();
