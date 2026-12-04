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
    const ESPERA_MISMO = 600;                      // ms sin ver el código para poder contarlo otra vez (aparta la caja y acerca la siguiente)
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

    function pitido() {
        try {
            const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
            C.audio = C.audio || new AC();
            const o = C.audio.createOscillator(), g = C.audio.createGain();
            o.type = 'sine'; o.frequency.value = 1250; g.gain.value = 0.12;
            o.connect(g); g.connect(C.audio.destination); o.start(); o.stop(C.audio.currentTime + 0.09);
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
        if (cod === C.ultimo && ahora - C.ultimoT < ESPERA_MISMO) { C.ultimoT = ahora; return; }   // sigue apuntando al mismo
        C.ultimo = cod; C.ultimoT = ahora; C.lectura = ahora;
        pitido(); try { navigator.vibrate && navigator.vibrate(45); } catch (e) {}
        mensaje(cod, true);
        if (typeof registrarScanLocal === 'function') registrarScanLocal(cod);
    }

    async function iniciar() {
        if (C.activa || C.iniciando) return;
        const cam = $('scCam'); if (!cam) return;
        if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) {
            aviso('Este navegador no permite usar la cámara'); return;
        }
        C.iniciando = true;
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
            if (!enEscaneo()) { stream.getTracks().forEach((t) => t.stop()); return; }      // salió mientras pedía permiso
            C.stream = stream; C.activa = true;
            const v = $('scVideo'); v.srcObject = stream; await v.play().catch(() => {});
            cam.classList.add('on');
            try { // enfoque continuo si el celular lo permite
                const tr = stream.getVideoTracks()[0], caps = tr.getCapabilities ? tr.getCapabilities() : {};
                if (caps.focusMode && caps.focusMode.includes('continuous')) await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] });
                const t = $('scTorch'); if (t) t.hidden = !caps.torch;
            } catch (e) {}
            await arrancarLector(stream, v);
            guarda(true); aplicarAltura(); setTimeout(aplicarAltura, 200);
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
                        C.timer = setTimeout(ciclo, 110);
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
                        const k = Math.min(1, 960 / video.videoWidth);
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
        clearTimeout(C.timer); C.timer = null; C.detector = null;
        C.reader = null;
        if (C.stream) { C.stream.getTracks().forEach((t) => t.stop()); C.stream = null; }
        const v = $('scVideo'); if (v) v.srcObject = null;
        const cam = $('scCam'); if (cam) cam.classList.remove('on', 'ok');
        const t = $('scTorch'); if (t) { t.hidden = true; t.classList.remove('on'); }
        C.linterna = false; C.ultimo = '';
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

    window.camaraEncender = () => { guarda(true); iniciar(); };
    window.camaraApagar = () => { detener(true); };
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
