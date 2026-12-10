# Mi Navegador

Navegador propio con **bloqueo de anuncios/rastreadores/spam** y **autorrelleno de formularios**.
No reinventa el motor web: usa el de cada plataforma y añade las funciones encima.

| Plataforma | Motor | Carpeta |
|---|---|---|
| Escritorio (Win/Mac/Linux) | Chromium vía Electron | `desktop/` |
| Android | WebView del sistema | `android/` |

`shared/` contiene lo común: `blocklist.txt` (dominios), `cosmetic.css` (oculta huecos de anuncios) y `autofill.js`.

## Qué hace
- **Anuncios y rastreadores**: cancela peticiones a dominios de la lista (con subdominios) y rutas típicas de anuncios cuando son de terceros.
- **Spam**: sin pop-ups sin gesto del usuario, permisos de notificaciones/ubicación/cámara denegados por defecto, esquemas raros (`intent://`) bloqueados, cookies de terceros desactivadas (Android), cabeceras DNT/GPC.
- **Autorrelleno**: detecta campos por `autocomplete`, tipo, nombre, placeholder y `<label>` (ES/EN); no pisa lo escrito, nunca toca contraseñas; compatible con React/Vue. Perfil cifrado (safeStorage en escritorio, Keystore en Android).
- Pestañas, barra de direcciones/búsqueda (DuckDuckGo), contador de bloqueos.

## Uso
```bash
node scripts/update-lists.js        # opcional: descarga ~87k dominios (StevenBlack hosts)
node scripts/test-blocker.js        # prueba del bloqueador

cd desktop && npm install && npm start      # escritorio

cd android && gradle wrapper && ./gradlew assembleDebug   # APK en app/build/outputs/apk/debug
```
(Android: necesita Android SDK/Studio; el build copia `shared/` a los assets.)

## Estado
- Escritorio: probado de extremo a extremo en Electron (bloqueo, CSS cosmético, autorrelleno).
- Android: código completo pero **sin compilar** en este entorno; abre `android/` en Android Studio.

## Siguientes pasos
Sincronización/gestor de contraseñas, historial y marcadores, modo incógnito, reglas de filtros tipo EasyList (selectores por sitio), lista blanca por sitio, extensión de iOS (WKContentRuleList) si lo necesitas.
