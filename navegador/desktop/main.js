const { app, BaseWindow, WebContentsView, WebContentsView: V, ipcMain, session, safeStorage, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const { loadDomains, createBlocker } = require('../shared/blocker');

const SHARED = path.join(__dirname, '..', 'shared');
const COSMETIC = fs.readFileSync(path.join(SHARED, 'cosmetic.css'), 'utf8');
const AUTOFILL = fs.readFileSync(path.join(SHARED, 'autofill.js'), 'utf8');
const CHROME_H = 84; // alto de la barra superior (pestanas + URL)
const HOME = 'https://duckduckgo.com';

let win, ui, tabs = [], active = -1, blockedCount = 0;

// ---- Perfil de autorrelleno (cifrado con el almacen seguro del SO cuando existe)
const profilePath = () => path.join(app.getPath('userData'), 'profile.bin');
function loadProfile() {
  try {
    const raw = fs.readFileSync(profilePath());
    return JSON.parse(safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(raw) : raw.toString());
  } catch { return {}; }
}
function saveProfile(p) {
  const s = JSON.stringify(p);
  fs.writeFileSync(profilePath(), safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(s) : s);
}

// ---- Bloqueo de anuncios / rastreadores / spam
function setupBlocking(ses) {
  const blocker = createBlocker(loadDomains(path.join(SHARED, 'blocklist.txt')));
  ses.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (d, cb) => {
    const page = d.webContents ? d.webContents.getURL() : d.referrer;
    if (d.resourceType !== 'mainFrame' && blocker.shouldBlock(d.url, page)) { blockedCount++; pushState(); return cb({ cancel: true }); }
    cb({});
  });
  // Cabeceras de privacidad
  ses.webRequest.onBeforeSendHeaders((d, cb) => { d.requestHeaders['DNT'] = '1'; d.requestHeaders['Sec-GPC'] = '1'; cb({ requestHeaders: d.requestHeaders }); });
  // Sin pop-ups de notificaciones, ubicacion, camara... salvo que se pida explicitamente
  ses.setPermissionRequestHandler((_wc, perm, cb) => cb(['clipboard-sanitized-write', 'fullscreen'].includes(perm)));
}

// ---- Pestanas
function layout() {
  const [w, h] = win.getContentSize();
  ui.setBounds({ x: 0, y: 0, width: w, height: CHROME_H });
  tabs.forEach((t, i) => t.view.setBounds(i === active ? { x: 0, y: CHROME_H, width: w, height: h - CHROME_H } : { x: 0, y: CHROME_H, width: 0, height: 0 }));
}
function pushState() {
  if (!ui || ui.webContents.isDestroyed()) return;
  ui.webContents.send('state', {
    tabs: tabs.map(t => ({ title: t.view.webContents.getTitle() || 'Nueva pestaña', url: t.view.webContents.getURL() })),
    active, blocked: blockedCount,
    canBack: active >= 0 && tabs[active].view.webContents.navigationHistory.canGoBack(),
    canForward: active >= 0 && tabs[active].view.webContents.navigationHistory.canGoForward(),
  });
}
function newTab(url = HOME) {
  const view = new V({ webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
  const wc = view.webContents;
  wc.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) newTab(url); return { action: 'deny' }; }); // los pop-ups abren pestaña, no ventana
  wc.on('dom-ready', () => { wc.insertCSS(COSMETIC).catch(() => {}); wc.executeJavaScript(AUTOFILL).catch(() => {}); });
  ['page-title-updated', 'did-navigate', 'did-navigate-in-page', 'did-start-loading', 'did-stop-loading'].forEach(e => wc.on(e, pushState));
  win.contentView.addChildView(view);
  tabs.push({ view }); active = tabs.length - 1;
  wc.loadURL(url); layout(); pushState();
}
function closeTab(i) {
  const t = tabs[i]; if (!t) return;
  win.contentView.removeChildView(t.view); t.view.webContents.close(); tabs.splice(i, 1);
  if (!tabs.length) return newTab();
  active = Math.min(active, tabs.length - 1); layout(); pushState();
}
function toURL(s) {
  s = s.trim();
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/.test(s)) return 'https://' + s;
  return 'https://duckduckgo.com/?q=' + encodeURIComponent(s);
}

function openProfileEditor() {
  const w = new BrowserWindow({ width: 460, height: 640, parent: win, modal: true, title: 'Mis datos de autorrelleno',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true } });
  w.setMenu(null); w.loadFile(path.join(__dirname, 'ui', 'profile.html'));
}

app.whenReady().then(() => {
  setupBlocking(session.defaultSession);
  win = new BaseWindow({ width: 1200, height: 800, title: 'Mi Navegador' });
  ui = new WebContentsView({ webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true } });
  win.contentView.addChildView(ui);
  ui.webContents.loadFile(path.join(__dirname, 'ui', 'index.html'));
  win.on('resize', layout);
  ui.webContents.once('did-finish-load', () => newTab());

  ipcMain.on('new-tab', () => newTab());
  ipcMain.on('switch-tab', (_e, i) => { active = i; layout(); pushState(); });
  ipcMain.on('close-tab', (_e, i) => closeTab(i));
  ipcMain.on('navigate', (_e, s) => tabs[active] && tabs[active].view.webContents.loadURL(toURL(s)));
  ipcMain.on('back', () => tabs[active]?.view.webContents.navigationHistory.goBack());
  ipcMain.on('forward', () => tabs[active]?.view.webContents.navigationHistory.goForward());
  ipcMain.on('reload', () => tabs[active]?.view.webContents.reload());
  ipcMain.on('edit-profile', openProfileEditor);
  ipcMain.handle('get-profile', () => loadProfile());
  ipcMain.on('save-profile', (_e, p) => saveProfile(p));
  ipcMain.on('autofill', async () => {
    const wc = tabs[active]?.view.webContents; if (!wc) return;
    await wc.executeJavaScript(AUTOFILL);
    await wc.executeJavaScript(`window.__autofill(${JSON.stringify(loadProfile())})`);
  });
});
app.on('window-all-closed', () => app.quit());
