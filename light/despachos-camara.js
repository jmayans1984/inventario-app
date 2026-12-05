// ================================================================
// Despachos · cámara CONTINUA del celular
//  - Se queda abierta en una franja arriba: apuntas, vibra/suena y suma 1.
//  - Usa BarcodeDetector (Chrome/Android) y ZXing como respaldo (iPhone/Safari).
//  - Se detiene sola al salir del escaneo, al ocultar la pestaña y mientras
//    hay un popup abierto (código no reconocido, cantidad manual, catálogo).
// ================================================================
(function () {
    'use strict';
    const LS = 'despCamara';                       // '1' = encendida · '0' = apagada
    const FORMATOS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'itf', 'codabar'];
    const AUSENTE_MS = 250;                        // ms sin ver el código y ya cuenta de nuevo (aparta la caja y acerca la siguiente)
    const REPETIR_MS = 1100;                       // ms con el MISMO código quieto a la vista y cuenta otro (varias unidades iguales)
    const INACTIVO_MS = 30000;                     // sin leer nada en 30 s: se apaga la cámara
    const ESPERA_ENTRE = 450;                      // ms mínimos entre dos lecturas cualesquiera

    const C = { stream: null, activa: false, detector: null, reader: null, timer: null, ultimo: '', ultimoT: 0, lectura: 0, linterna: false, msgT: null, iniciando: false, reanudar: false };

    const $ = (id) => document.getElementById(id);
    const tactil = () => ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
    const quiere = () => { try { const v = localStorage.getItem(LS); return v === null ? tactil() : v === '1'; } catch (e) { return tactil(); } };
    const guarda = (v) => { try { localStorage.setItem(LS, v ? '1' : '0'); } catch (e) {} };
    const enEscaneo = () => { const s = $('screen-escaneo'); return !!(s && s.classList.contains('active')); };

    window.camaraActiva = () => C.activa;

    function mensaje(txt, ok, ms) {
        const m = $('scCamMsg'), cam = $('scCam'); if (!m || !cam) return;
        m.textContent = txt; cam.classList.toggle('ok', !!ok);
        clearTimeout(C.msgT);
        C.msgT = setTimeout(() => { m.textContent = 'Apunta al código de barras'; cam.classList.remove('ok'); }, ms || 1300);
    }

    function armarInactividad() {
        clearTimeout(C.idle);
        if (!C.activa) return;
        C.idle = setTimeout(() => {
            if (!C.activa) return;
            if (bloqueada()) { armarInactividad(); return; }     // hay un popup abierto: espera
            detener(false);
            if (typeof showFeedback === 'function') showFeedback('warn', 'Cámara apagada por inactividad (30 s). Toca "Usar la cámara" para seguir.');
        }, INACTIVO_MS);
    }

    // El navegador deja el audio mudo si no se activa desde un toque del usuario (y a veces lo suspende
    // al apagar/encender la cámara): se prepara en cada encendido y se reanuda antes de cada pitido.
    function audioListo() {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
        if (!C.audio || C.audio.state === 'closed') C.audio = new AC();
        if (C.audio.state !== 'running') { try { C.audio.resume(); } catch (e) {} }
        return C.audio;
    }
    function prepararAudio() {
        try {
            const a = audioListo(); if (!a) return;
            const o = a.createOscillator(), g = a.createGain(); g.gain.value = 0.0001;   // sonido casi mudo que "desbloquea" el audio
            o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.02);
        } catch (e) {}
    }

    function pitido() {
        try {
            const a = audioListo(); if (!a) return;
            const o = a.createOscillator(), g = a.createGain();
            o.type = 'sine'; o.frequency.value = 1250; g.gain.value = 0.12;
            o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.09);
        } catch (e) {}
    }

    // Hay algo abierto encima: no se lee para no contar por accidente
    function bloqueada() {
        const bs = $('bsOverlay'), pm = $('popupEntradaManual'), lo = $('loadingOverlay'), cm = $('catalogoManualOverlay');
        if (bs && bs.classList.contains('open')) return true;
        if (pm && pm.style.display === 'flex') return true;
        if (lo && (lo.classList.contains('active') || lo.classList.contains('show'))) return true;
        if (cm && cm.style.display && cm.style.display !== 'none') return true;
        return false;
    }

    function alLeer(texto) {
        const ahora = Date.now(), cod = String(texto || '').trim();
        if (!cod || !C.activa || !enEscaneo() || bloqueada()) return;
        if (ahora - C.lectura < ESPERA_ENTRE) return;
        if (cod === C.ultimo && ahora - C.ultimoT < AUSENTE_MS && ahora - C.lectura < REPETIR_MS) { C.ultimoT = ahora; return; }   // sigue apuntando al mismo
        C.ultimo = cod; C.ultimoT = ahora; C.lectura = ahora;
        armarInactividad();
        pitido(); try { navigator.vibrate && navigator.vibrate(45); } catch (e) {}
        mensaje(cod, true);
        if (typeof registrarScanLocal === 'function') registrarScanLocal(cod);
    }

    async function iniciar() {
        if (C.activa || C.iniciando) return;
        prepararAudio();
        const cam = $('scCam'); if (!cam) return;
        if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) {
            aviso('Este navegador no permite usar la cámara'); return;
        }
        C.iniciando = true;
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
            if (!enEscaneo()) { stream.getTracks().forEach((t) => t.stop()); return; }      // salió mientras pedía permiso
            C.stream = stream; C.activa = true;
            const v = $('scVideo'); v.srcObject = stream; await v.play().catch(() => {});
            cam.classList.add('on');
            try { // enfoque continuo si el celular lo permite
                const tr = stream.getVideoTracks()[0], caps = tr.getCapabilities ? tr.getCapabilities() : {};
                if (caps.focusMode && caps.focusMode.includes('continuous')) await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] });
                const t = $('scTorch'); if (t) t.hidden = !caps.torch;
                C.zoomCaps = caps.zoom || null;
                const zb = $('scZoom'); if (zb) zb.hidden = !C.zoomCaps;
                if (C.zoomCaps) { let z = 1; try { z = parseFloat(localStorage.getItem('despZoom')) || 1.5; } catch (e) {} await ponerZoom(z); }
            } catch (e) {}
            await arrancarLector(stream, v);
            guarda(true); aplicarAltura(); setTimeout(aplicarAltura, 200);
            armarInactividad();
        } catch (e) {
            detener(false);
            aviso(e && e.name === 'NotAllowedError' ? 'Permiso de cámara denegado: actívalo en la configuración del navegador' : 'No se pudo abrir la cámara');
        } finally { C.iniciando = false; }
    }

    function aviso(t) { if (typeof showFeedback === 'function') showFeedback('warn', t); }

    async function arrancarLector(stream, video) {
        // 1) Nativo (rápido, Chrome Android)
        if ('BarcodeDetector' in window) {
            try {
                const sop = await BarcodeDetector.getSupportedFormats();
                const fmt = FORMATOS.filter((f) => sop.includes(f));
                if (fmt.length) {
                    C.detector = new BarcodeDetector({ formats: fmt });
                    const ciclo = async () => {
                        if (!C.activa || !C.detector) return;
                        try {
                            if (video.readyState >= 2 && !document.hidden && !bloqueada()) {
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
        // 2) ZXing (todos los navegadores): se leen fotogramas propios (el bucle de video de ZXing falla si el video aún no tiene tamaño)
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
                    if (video.readyState >= 2 && video.videoWidth && !document.hidden && !bloqueada()) {
                        const k = Math.min(1, 1280 / video.videoWidth);
                        cv.width = Math.round(video.videoWidth * k); cv.height = Math.round(video.videoHeight * k);
                        cx.drawImage(video, 0, 0, cv.width, cv.height);
                        const bmp = new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(cv)));
                        try { alLeer(lector.decodeWithState(bmp).getText()); } catch (e) { /* no hay código en este fotograma */ }
                    }
                } catch (e) {}
                C.timer = setTimeout(ciclo, 130);
            };
            ciclo(); return;
        }
        aviso('No se cargó el lector de códigos de barras');
    }

    function detener(recordar) {
        C.activa = false;
        clearTimeout(C.idle);
        clearTimeout(C.timer); C.timer = null; C.detector = null;
        C.reader = null;
        if (C.stream) { C.stream.getTracks().forEach((t) => t.stop()); C.stream = null; }
        const v = $('scVideo'); if (v) v.srcObject = null;
        const cam = $('scCam'); if (cam) cam.classList.remove('on', 'ok');
        const t = $('scTorch'); if (t) { t.hidden = true; t.classList.remove('on'); }
        C.linterna = false; C.ultimo = ''; C.zoom = 0; C.zoomCaps = null;
        const zb = $('scZoom'); if (zb) zb.hidden = true;
        if (recordar) guarda(false);
        aplicarAltura();
    }

    // La barra fija mide distinto con/sin cámara: la lista se desplaza según esa altura
    function aplicarAltura() {
        const top = document.querySelector('.sc-top'), s = $('screen-escaneo');
        const tb = document.querySelector('.top-bar');
        if (s) s.style.setProperty('--tb-h', (tb ? Math.ceil(tb.getBoundingClientRect().height) : 56) + 'px');
        if (top && s) s.style.setProperty('--sc-top-h', Math.ceil(top.getBoundingClientRect().height) + 'px');
    }

    window.camaraEncender = () => { prepararAudio(); guarda(true); iniciar(); };
    window.camaraApagar = () => { detener(true); };
    // Zoom óptico/digital del celular: ayuda con códigos pequeños (1× → 2× → 3×)
    async function ponerZoom(z) {
        const tr = C.stream && C.stream.getVideoTracks()[0], cz = C.zoomCaps; if (!tr || !cz) return;
        z = Math.max(cz.min || 1, Math.min(cz.max || 1, z));
        try { await tr.applyConstraints({ advanced: [{ zoom: z }] }); } catch (e) { return; }
        C.zoom = z; try { localStorage.setItem('despZoom', String(z)); } catch (e) {}
        const zb = $('scZoom'); if (zb) zb.textContent = (Math.round(z * 10) / 10) + '×';
    }
    window.camaraZoom = () => {
        const z = C.zoom || 1, max = (C.zoomCaps && C.zoomCaps.max) || 1;
        ponerZoom(z < 1.9 ? 2 : z < 2.9 ? Math.min(3, max) : 1);
    };
    window.camaraLinterna = async () => {
        try {
            const tr = C.stream && C.stream.getVideoTracks()[0]; if (!tr) return;
            C.linterna = !C.linterna; await tr.applyConstraints({ advanced: [{ torch: C.linterna }] });
            const t = $('scTorch'); if (t) t.classList.toggle('on', C.linterna);
        } catch (e) { C.linterna = false; }
    };

    // ── Engancha la navegación: enciende al entrar al escaneo y apaga al salir ──
    const _mostrar = window.mostrarScreen;
    window.mostrarScreen = function (id) {
        _mostrar.apply(this, arguments);
        document.body.classList.toggle('en-escaneo', id === 'escaneo');
        if (id === 'escaneo') { if (quiere()) iniciar(); setTimeout(aplicarAltura, 200); }
        else if (C.activa) detener(false);
    };
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) { if (C.activa) { detener(false); C.reanudar = true; } }
        else if (C.reanudar && enEscaneo()) { C.reanudar = false; iniciar(); }
    });
    window.addEventListener('resize', aplicarAltura);
    window.addEventListener('pagehide', () => detener(false));
    window.addEventListener('load', () => { const t = document.querySelector('.sc-top'); if (t && window.ResizeObserver) new ResizeObserver(aplicarAltura).observe(t); });
})();
