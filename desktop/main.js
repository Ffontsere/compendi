// Compendi d'Enginyeria Tèrmica: embolcall d'escriptori de la PWA (Electron).
// L'app es serveix des de fitxers locals però amb l'origen https://ffontsere.github.io/compendi/,
// així el CSP, el service worker, localStorage i l'origen que accepta lkn-proxy funcionen igual que a la web.
const { app, BrowserWindow, protocol, net, shell, Menu, session } = require('electron');
const fs = require('fs'), path = require('path');
const updater = require('./updater');

const HOST = 'ffontsere.github.io', BASE = '/compendi/';
const BUNDLED = path.join(__dirname, 'web');   // còpia inclosa a l'instal·lador
let WEB = BUNDLED;                              // carpeta que es serveix (es tria en arrencar)
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json'
};

if (!app.requestSingleInstanceLock()) app.quit();

// Peticions a altres hosts (lkn-proxy a workers.dev): net.fetch no hi posa l'Origin del renderer
// i el worker respon 403 «Origin not allowed». Hi fixem l'origen de la web publicada.
function forward(req) {
  const u = new URL(req.url);
  const h = new Headers(req.headers);
  if (u.hostname.endsWith('.workers.dev')) h.set('Origin', 'https://' + HOST);
  const init = { method: req.method, headers: h, redirect: req.redirect, signal: req.signal, bypassCustomProtocolHandlers: true };
  if (req.body && req.method !== 'GET' && req.method !== 'HEAD') { init.body = req.body; init.duplex = 'half'; }
  return net.fetch(req.url, init);
}

function serve(req) {
  const u = new URL(req.url);
  if (u.hostname !== HOST) return forward(req);
  if (!u.pathname.startsWith(BASE)) return new Response('No trobat', { status: 404 });
  const rel = decodeURIComponent(u.pathname.slice(BASE.length)) || 'index.html';
  const file = path.normalize(path.join(WEB, rel));
  if (file !== WEB && !file.startsWith(WEB + path.sep)) return new Response('Prohibit', { status: 403 });
  try {
    const body = fs.readFileSync(file);
    return new Response(body, { headers: { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' } });
  } catch (e) {
    return new Response('No trobat', { status: 404 });
  }
}

function isApp(url) {
  try { const u = new URL(url); return u.hostname === HOST && u.pathname.startsWith(BASE); } catch (e) { return false; }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 860, minWidth: 420, minHeight: 600,
    backgroundColor: '#f2f3f1', title: "Compendi d'Enginyeria Tèrmica",
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!isApp(url)) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); }
  });
  win.loadURL('https://' + HOST + BASE + '#avui');
  return win;
}

app.whenReady().then(() => {
  // Contingut: la còpia baixada de la web publicada si és igual o més nova que la de l'instal·lador.
  const live = path.join(app.getPath('userData'), 'web-live'), next = path.join(app.getPath('userData'), 'web-next');
  WEB = updater.adopt(BUNDLED, live, next);
  protocol.handle('https', serve);
  // YouTube no mostra el vídeo incrustat si no sap quin lloc l'incrusta (error 153, reproductor negre).
  // Les peticions reenviades amb net.fetch perden el Referer, així que el posem a la càrrega de l'iframe (/embed/).
  session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://*.youtube-nocookie.com/embed/*', 'https://*.youtube.com/embed/*'] }, (d, cb) => {
    const h = d.requestHeaders;
    if (!Object.keys(h).some(k => k.toLowerCase() === 'referer')) h['Referer'] = 'https://' + HOST + BASE;
    cb({ requestHeaders: h });
  });
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(perm === 'clipboard-sanitized-write' || perm === 'fullscreen'));
  Menu.setApplicationMenu(null);
  let win = createWindow();
  // Amb connexió, baixa en segon pla la web publicada; s'estrena a la propera obertura. Sense connexió no passa res.
  win.webContents.once('did-finish-load', () => setTimeout(() => {
    updater.check('https://' + HOST + BASE, updater.versionOf(WEB), next,
      (u) => net.fetch(u, { bypassCustomProtocolHandlers: true, cache: 'no-store', signal: AbortSignal.timeout(20000) }))
      .then(r => console.log('actualització:', r), e => console.log('actualització: error', e.message));
  }, 5000));
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) win = createWindow(); });
});
app.on('window-all-closed', () => app.quit());
