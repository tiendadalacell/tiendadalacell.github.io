// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// Programa de Windows: abre el mismo sistema en línea (tiendadalacell.github.io) solo en las computadoras que el dueño autorizó (permiso.js).
// La sesión queda en la carpeta de siempre (%APPDATA%\DALACELL STORE), así que instalarlo encima del viejo no la borra.
const { app, BrowserWindow, shell, Menu, session, dialog, ipcMain, net, safeStorage } = require('electron');
const { execFile, spawn } = require('child_process');
const path = require('path'), fs = require('fs'), os = require('os'), crypto = require('crypto');
const P = require('./permiso'), Q = require('./qr');

const NOMBRE = 'DALACELL STORE', SITIO = 'https://tiendadalacell.github.io/', INICIO = SITIO + 'app.html', WA = '50670477013', CORREO = 'brianyzaack@gmail.com';
const REPO = 'https://api.github.com/repos/tiendadalacell/tiendadalacell.github.io/contents/descargas/compus.json?ref=main';
const NUBE = { url: 'https://kerqjontlqwzfjljfenv.supabase.co', key: 'sb_publishable_MeFKcXxdnC792YfsMZgDjA_HxLoD7NS' };
app.setAppUserModelId('com.dalacell.store');
/* El instalador lo llama sin ventana, con --salida=carpeta: --estado (¿ya tiene permiso? deja codigo.txt y qr.bmp; salida 0 = sí), --vigilar (espera el permiso y deja ok.txt) y --pedir (abre WhatsApp) */
const ORDEN = process.argv.find((x) => x === '--estado' || x === '--vigilar' || x === '--pedir');
const unico = !!ORDEN || app.requestSingleInstanceLock(); if (!unico) app.quit();

const enDatos = (f) => path.join(app.getPath('userData'), f);
const leerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(enDatos(f), 'utf8')); } catch { return d; } };
const propio = (u) => { try { return new URL(u).origin === new URL(SITIO).origin; } catch { return false; } };
const afuera = (u) => { if (/^(https?|mailto|tel|whatsapp):/i.test(u)) shell.openExternal(u); };
let win = null, COD = '', est = { ok: false, motivo: '' }, dudas = 0, abierto = false, ultLat = 0;

/* ---- quién es esta computadora ---- */
function semilla() {
  return new Promise((si) => execFile('reg', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid', '/reg:64'], { windowsHide: true, timeout: 8000 }, (e, o) => {
    const m = /MachineGuid\s+REG_SZ\s+(\S+)/i.exec(o || ''); if (m) return si(m[1]);
    let g = leerJ('compu.json', {}).g; if (!g) { g = crypto.randomUUID(); try { fs.writeFileSync(enDatos('compu.json'), JSON.stringify({ g })); } catch { } } si(g);
  }));
}
function permisoGuardado() { try { const b = fs.readFileSync(enDatos('permiso.dat')); return JSON.parse(safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(b) : ''); } catch { return null; } }
function guardarPermiso(p) { try { if (!p) fs.rmSync(enDatos('permiso.dat'), { force: true }); else if (safeStorage.isEncryptionAvailable()) fs.writeFileSync(enDatos('permiso.dat'), safeStorage.encryptString(JSON.stringify(p))); } catch { } }
async function pedir(u, h) { const r = await net.fetch(u, { cache: 'no-store', headers: h || {}, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('http ' + r.status); return r.json(); }
async function leerLista() {
  try { return { lista: (await pedir(REPO, { Accept: 'application/vnd.github.raw+json' })).c, viva: true }; } catch { }
  return { lista: (await pedir(SITIO + 'descargas/compus.json?_=' + Date.now())).c, viva: false };
}
let enCurso = null;
function revisar() { return enCurso || (enCurso = revisar0().finally(() => { enCurso = null; })); }
async function revisar0() {
  const r = await P.revisar({ cod: COD, leer: leerLista, guardado: permisoGuardado(), ahora: Date.now(), dudas });
  dudas = r.duda ? dudas + 1 : 0; if ('guardar' in r) guardarPermiso(r.guardar);
  est = { ok: r.ok, motivo: r.motivo }; latido();
  if (!win || win.isDestroyed()) return datos();
  if (r.ok && !abierto) { abierto = true; win.webContents.executeJavaScript('window.listo&&listo()').catch(() => { }); setTimeout(() => { if (abierto && win && !win.isDestroyed()) win.loadURL(INICIO); }, 900); }
  else if (!r.ok && abierto) { abierto = false; BrowserWindow.getAllWindows().forEach((w) => { if (w !== win) w.destroy(); }); win.loadFile('espera.html'); }
  return datos();
}
const datos = () => ({ ...est, cod: COD, nombre: os.hostname() });
/* Le avisa al dueño (Panel → Computadoras) que esta compu existe y si tiene permiso */
function latido() {
  if (process.env.GITHUB_ACTIONS && !global.DLX_PRUEBA) return; /* las pruebas no le salen al dueño */
  if (Date.now() - ultLat < 60000) return; ultLat = Date.now();
  return net.fetch(NUBE.url + '/rest/v1/rpc/app_latido', { method: 'POST', headers: { apikey: NUBE.key, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(12000),
    body: JSON.stringify({ p: { disp: 'compu-' + COD.replace(/-/g, ''), app: 'com.dalacell.windows', vc: miVersion() || null, pagina: est.ok ? 'con permiso' : 'esperando permiso', modelo: (os.hostname() + ' · ' + os.version()).slice(0, 60) } }) }).catch(() => { });
}

/* ---- ventana ---- */
function crear() {
  const e = leerJ('ventana.json', { width: 1280, height: 820, max: true });
  win = new BrowserWindow({ x: e.x, y: e.y, width: e.width || 1280, height: e.height || 820, minWidth: 360, minHeight: 500, title: NOMBRE, icon: path.join(__dirname, 'icono.png'), backgroundColor: '#0d0b14', autoHideMenuBar: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true } });
  win.setMenuBarVisibility(false); if (e.max !== false) win.maximize();
  win.once('ready-to-show', () => win && win.show());
  win.on('close', () => { try { fs.writeFileSync(enDatos('ventana.json'), JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })); } catch { } });
  win.on('closed', () => { win = null; app.quit(); });
  win.webContents.on('did-fail-load', (_e, c, _d, u, principal) => { if (principal && c !== -3 && abierto && propio(u)) { abierto = false; est = { ok: false, motivo: 'sin-internet' }; win.loadFile('espera.html'); setTimeout(revisar, 10000); } });
  /* con permiso guardado abre de una vez, sin pantalla de espera; la lista se revisa por detrás */
  const g = permisoGuardado(), d = g && g.h === P.huella(COD) ? Date.now() - g.t : -864e5;
  if (d > -864e5 && d < P.DIAS * 864e5) { abierto = true; est = { ok: true, motivo: 'permiso' }; win.loadURL(INICIO); } else win.loadFile('espera.html');
}
app.on('web-contents-created', (_e, wc) => {
  const local = () => wc.getURL().startsWith('file:');
  wc.on('will-navigate', (ev, u) => {
    if (propio(u) && (abierto || !local())) return;
    ev.preventDefault(); if (local()) return; afuera(u);
    const w = BrowserWindow.fromWebContents(wc); if (w && w !== win) setImmediate(() => { if (!w.isDestroyed()) w.destroy(); }); /* ventana que solo era para abrir WhatsApp */
  });
  wc.setWindowOpenHandler(({ url }) => {
    if (url === '' || url === 'about:blank' || url.startsWith('blob:' + SITIO.slice(0, -1)) || propio(url) || /^https:\/\/accounts\.google\.com\//.test(url))
      return { action: 'allow', overrideBrowserWindowOptions: { width: 1000, height: 780, title: NOMBRE, icon: path.join(__dirname, 'icono.png'), autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } } };
    afuera(url); return { action: 'deny' };
  });
  wc.on('context-menu', (_ev, p) => {
    const m = []; (p.dictionarySuggestions || []).slice(0, 4).forEach((s) => m.push({ label: s, click: () => wc.replaceMisspelling(s) })); if (m.length) m.push({ type: 'separator' });
    if (p.isEditable) m.push({ label: 'Cortar', role: 'cut' }); if (p.isEditable || p.selectionText) m.push({ label: 'Copiar', role: 'copy' }); if (p.isEditable) m.push({ label: 'Pegar', role: 'paste' }); m.push({ label: 'Seleccionar todo', role: 'selectAll' });
    Menu.buildFromTemplate(m).popup();
  });
});

ipcMain.handle('compu:datos', async () => { if (!est.motivo) await revisar(); return datos(); });
ipcMain.handle('compu:revisar', revisar);
ipcMain.handle('compu:qr', () => Q.camino(enlace()));
/* el enlace solo abre el Panel con el código puesto: el permiso lo da el dueño adentro */
const enlace = () => SITIO + 'panel.html?compu=' + COD + '&n=' + encodeURIComponent(os.hostname().slice(0, 24));
const pedido = () => 'Hola, pido permiso para usar DALACELL STORE en esta computadora.\nCódigo: ' + COD + '\nComputadora: ' + os.hostname() + '\n\nPara autorizarla, toque aquí:\n' + enlace();
ipcMain.handle('compu:avisar', () => afuera('https://wa.me/' + WA + '?text=' + encodeURIComponent(pedido())));
ipcMain.handle('compu:correo', () => afuera('https://mail.google.com/mail/?view=cm&fs=1&to=' + CORREO + '&su=' + encodeURIComponent('DALACELL STORE · Permiso para la computadora ' + os.hostname()) + '&body=' + encodeURIComponent(pedido())));
ipcMain.handle('dalacell:version', () => app.getVersion());
/* prompt(): ventanita propia; la página espera la respuesta igual que en el navegador */
let preg = null;
ipcMain.on('dalacell:prompt', (e, t, d) => {
  if (preg || !propio(e.senderFrame ? e.senderFrame.url : '')) { e.returnValue = null; return; }
  const w = new BrowserWindow({ parent: BrowserWindow.fromWebContents(e.sender) || win, modal: true, width: 460, height: 230, useContentSize: true, resizable: false, minimizable: false, title: NOMBRE, icon: path.join(__dirname, 'icono.png'), autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true } });
  preg = { t: t.slice(0, 600), d, v: null, w }; w.setMenuBarVisibility(false); w.loadFile('pregunta.html');
  w.on('closed', () => { const v = preg ? preg.v : null; preg = null; e.returnValue = v; });
});
ipcMain.handle('pregunta:datos', () => (preg ? { t: preg.t, d: preg.d } : { t: '', d: '' }));
ipcMain.on('pregunta:fin', (e, v) => { if (preg && e.sender === preg.w.webContents) { preg.v = v == null ? null : String(v); preg.w.close(); } });

/* ---- Actualización: avisa y se instala encima; la sesión y el permiso quedan ---- */
const miVersion = () => Number(app.getVersion().split('.').pop()) || 0;
let yaP = 0;
async function actualizar() {
  try {
    const v = await pedir(SITIO + 'descargas/escritorio.json?_=' + Date.now());
    if (!v || !(v.v > miVersion()) || yaP === v.v || !/^https:\/\/github\.com\/tiendadalacell\//.test(v.url) || !/^[0-9a-f]{64}$/.test(v.sha256)) return; yaP = v.v;
    const { response } = await dialog.showMessageBox(win, { type: 'info', title: NOMBRE, message: 'Hay una versión nueva del programa', detail: 'Toque Actualizar: se baja, se instala y se vuelve a abrir solo. No se pierde nada. Antes, guarde lo que esté haciendo.', buttons: ['Actualizar', 'Luego'], defaultId: 0, cancelId: 1 });
    if (response) return;
    const r = await net.fetch(v.url); if (!r.ok) throw new Error('descarga'); const b = Buffer.from(await r.arrayBuffer());
    if (crypto.createHash('sha256').update(b).digest('hex') !== v.sha256) throw new Error('archivo distinto');
    const f = path.join(app.getPath('temp'), 'DALACELL-STORE-Instalar-' + v.v + '.exe'); fs.writeFileSync(f, b);
    spawn(f, ['/S', '/currentuser', '--force-run'], { detached: true, stdio: 'ignore' }).unref(); app.quit();
  } catch { yaP = 0; }
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } });
if (ORDEN) app.whenReady().then(async () => {
  let n = 5; const s = process.argv.find((x) => x.startsWith('--salida=')), dir = s ? s.slice(9) : '', pon = (f, b) => { if (dir) try { fs.writeFileSync(path.join(dir, f), b); } catch { } };
  const dorm = (t) => new Promise((si) => setTimeout(si, t)); if (ORDEN !== '--vigilar') setTimeout(() => app.exit(5), 45000);
  try {
    COD = P.codigo(await semilla());
    if (ORDEN === '--pedir') { await Promise.all([latido(), shell.openExternal('https://wa.me/' + WA + '?text=' + encodeURIComponent(pedido()))]); n = 0; }
    else if (ORDEN === '--estado') { pon('codigo.txt', COD); pon('qr.bmp', Q.bmp(enlace(), 4)); n = (await revisar()).ok ? 0 : 3; await dorm(700); }
    else for (let i = 0; i < 900 && dir && fs.existsSync(dir); i++) { /* hasta 30 minutos, o hasta que se cierre el instalador */
      if ((i < 90 ? i % 3 : i % 36) === 0 && (await revisar()).ok) { pon('ok.txt', '1'); n = 0; break; } await dorm(2000);
    }
  } catch { }
  app.exit(n);
});
else if (unico) app.whenReady().then(async () => {
  const s = session.defaultSession, OK = ['notifications', 'media', 'geolocation', 'clipboard-read', 'clipboard-sanitized-write', 'fileSystem', 'fullscreen', 'pointerLock'];
  s.setPermissionRequestHandler((wc, p, ok, i) => ok(propio((i && i.requestingUrl) || wc.getURL()) && OK.includes(p)));
  s.setPermissionCheckHandler((_w, p, o) => propio(o || '') && OK.includes(p));
  s.setSpellCheckerLanguages(['es']);
  s.on('will-download', (_e, it) => it.setSaveDialogOptions({ title: 'Guardar archivo de DALACELL STORE', defaultPath: path.join(app.getPath('downloads'), it.getFilename()) }));
  const v = (f) => () => { const w = BrowserWindow.getFocusedWindow(); if (w) f(w); };
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'Programa', submenu: [
    { label: 'Recargar', accelerator: 'F5', click: v((w) => w.reload()) }, { label: 'Pantalla completa', accelerator: 'F11', click: v((w) => w.setFullScreen(!w.isFullScreen())) }, { label: 'Imprimir', accelerator: 'Ctrl+P', click: v((w) => w.webContents.print()) },
    { label: 'Atrás', accelerator: 'Alt+Left', click: v((w) => w.webContents.navigationHistory.goBack()) }, { role: 'zoomIn', accelerator: 'Ctrl+=' }, { role: 'zoomOut' }, { role: 'resetZoom' }] }, { role: 'editMenu' }]));
  COD = P.codigo(await semilla()); crear(); revisar();
  /* esperando: cada 6 s los primeros 3 minutos y después cada 72 s (GitHub deja 60 consultas por hora); abierta: cada 10 minutos */
  let n = 0, esp = 0; setInterval(() => { n++; esp = abierto ? 0 : esp + 1; if (abierto ? n % 100 === 0 : esp <= 30 || esp % 12 === 0) revisar(); }, 6000);
  setTimeout(actualizar, 15000); setInterval(actualizar, 3 * 3600 * 1000);
});
app.on('window-all-closed', () => app.quit());
