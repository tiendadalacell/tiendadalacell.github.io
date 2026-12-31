// Pedidos DALACELL (Windows): queda junto al reloj y avisa a la hora de cada pedido,
// aunque la ventana esté cerrada. Arranca solo al prender la computadora.
// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
const { app, BrowserWindow, Tray, Menu, Notification, ipcMain, shell, nativeImage, dialog, net } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const compu = require('./compu');

const NOMBRE = 'Pedidos DALACELL';
app.setAppUserModelId('com.dalacell.pedidos');
if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null, tray = null, saliendo = false;
const icono = path.join(__dirname, 'build', 'icon.png');
const archivo = () => path.join(app.getPath('userData'), 'recordatorios.json');
let recs = {};
const timers = {};

function leer() { try { recs = JSON.parse(fs.readFileSync(archivo(), 'utf8')) || {}; } catch (e) { recs = {}; } }
function grabar() { try { fs.writeFileSync(archivo(), JSON.stringify(recs)); } catch (e) { } }

function avisar(id, r) {
  delete recs[id]; grabar();
  try {
    const n = new Notification({ title: r.ti || '⏰ Pedido pendiente', body: r.tx || '', icon: icono, urgency: 'critical' });
    n.on('click', mostrar);
    n.show();
  } catch (e) { }
}

function programar(id) {
  clearTimeout(timers[id]); delete timers[id];
  const r = recs[id]; if (!r) return;
  const falta = r.t - Date.now();
  if (falta <= 0) { avisar(id, r); return; }
  // setTimeout no aguanta más de ~24 días: se revisa de nuevo más tarde.
  timers[id] = setTimeout(() => programar(id), Math.min(falta, 6 * 3600 * 1000));
}

function mostrar() {
  if (!win) { crear(); return; }
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
}

/* 💻 Sin permiso solo se ve el código (compu.js). Los avisos ya programados siguen sonando. */
let conPermiso = false;
const pagina = () => conPermiso ? path.join(__dirname, 'app', 'pedidos.html') : path.join(__dirname, 'espera.html');
function crear(oculto) {
  win = new BrowserWindow({
    width: 1000, height: 820, minWidth: 380, minHeight: 500,
    title: NOMBRE, icon: icono, backgroundColor: '#0b0710', autoHideMenuBar: true, show: !oculto,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.setMenu(null);
  win.loadFile(pagina());
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file:') || (!conPermiso && !/espera\.html$/.test(url))) { e.preventDefault(); if (/^https:\/\//i.test(url)) shell.openExternal(url); }
  });
  win.webContents.session.on('will-download', (e, item) => {
    item.setSavePath(path.join(app.getPath('downloads'), item.getFilename()));
    item.once('done', (ev, estado) => {
      if (estado === 'completed') new Notification({ title: NOMBRE, body: '✅ Copia guardada en Descargas: ' + item.getFilename(), icon: icono }).show();
    });
  });
  // Cerrar la ventana no apaga el programa: sigue junto al reloj para avisar.
  win.on('close', (e) => {
    if (!saliendo) {
      e.preventDefault(); win.hide();
      if (!app._avisoBandeja) {
        app._avisoBandeja = true;
        new Notification({ title: NOMBRE, body: 'Sigo abierto junto al reloj para avisarle de los pedidos.', icon: icono }).show();
      }
    }
  });
  win.on('closed', () => { win = null; });
}

/* ---- Actualización: avisa cuando hay versión nueva y la instala sola ---- */
const INFO = 'https://tiendadalacell.github.io/descargas/escritorio-pedidos.json';
let buscando = false, yaPregunto = 0;
const miVersion = () => Number(String(app.getVersion()).split('.').pop()) || 0;
async function buscarActualizacion(manual) {
  if (buscando) return; buscando = true;
  try {
    const r = await net.fetch(INFO + '?_=' + Date.now(), { cache: 'no-store' });
    const v = await r.json();
    if (!v || !v.v || !v.url || !/^https:\/\/github\.com\/tiendadalacell\//.test(v.url)) throw 0;
    if (v.v <= miVersion()) { if (manual) dialog.showMessageBox({ type: 'info', title: NOMBRE, message: 'Ya tiene la versión más nueva.', buttons: ['Aceptar'] }); return; }
    if (!manual && yaPregunto === v.v) return;
    yaPregunto = v.v;
    const { response } = await dialog.showMessageBox(win && win.isVisible() ? win : null, {
      type: 'info', title: NOMBRE, message: '📲 Hay una versión nueva de ' + NOMBRE,
      detail: 'Toque Actualizar: se baja, se instala y se vuelve a abrir solo. No se pierde ningún pedido.',
      buttons: ['Actualizar', 'Luego'], defaultId: 0, cancelId: 1
    });
    if (response !== 0) return;
    if (tray) tray.setToolTip(NOMBRE + ' · bajando la actualización…');
    const d = await net.fetch(v.url);
    if (!d.ok) throw new Error('descarga');
    const destino = path.join(app.getPath('temp'), 'Pedidos-DALACELL-Instalar-' + v.v + '.exe');
    fs.writeFileSync(destino, Buffer.from(await d.arrayBuffer()));
    spawn(destino, ['/S', '/currentuser', '--force-run'], { detached: true, stdio: 'ignore' }).unref();
    saliendo = true; app.quit();
  } catch (e) {
    if (manual) dialog.showMessageBox({ type: 'warning', title: NOMBRE, message: 'No se pudo buscar la actualización. Revise el internet.', buttons: ['Aceptar'] });
  } finally { buscando = false; if (tray) tray.setToolTip(NOMBRE); }
}

ipcMain.on('recordar', (e, id, cuando, ti, tx) => {
  const t = Number(cuando); if (!id || !(t > 0)) return;
  recs[id] = { t, ti, tx }; grabar(); programar(id);
});
ipcMain.on('cancelar', (e, id) => { clearTimeout(timers[id]); delete timers[id]; delete recs[id]; grabar(); });
ipcMain.on('aviso', (e, t) => { try { new Notification({ title: NOMBRE, body: t, icon: icono }).show(); } catch (x) { } });

app.on('second-instance', mostrar);

app.whenReady().then(() => {
  try { app.setLoginItemSettings({ openAtLogin: true, args: ['--oculto'] }); } catch (e) { }
  leer(); Object.keys(recs).forEach(programar);
  tray = new Tray(nativeImage.createFromPath(icono).resize({ width: 16, height: 16 }));
  tray.setToolTip(NOMBRE);
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Abrir ' + NOMBRE, click: mostrar },
    { label: 'Buscar actualización', click: () => buscarActualizacion(true) },
    { type: 'separator' },
    { label: 'Salir (ya no avisa)', click: () => { saliendo = true; app.quit(); } }
  ]));
  tray.on('click', mostrar);
  crear(process.argv.includes('--oculto'));
  compu.iniciar((ok) => { if (ok === conPermiso) return; conPermiso = ok; if (!win) return;
    if (ok) win.webContents.executeJavaScript('window.listo&&listo()').catch(() => {});
    setTimeout(() => { if (win) win.loadFile(pagina()); }, ok ? 900 : 0); });
  setTimeout(() => buscarActualizacion(false), 8000);
  setInterval(() => buscarActualizacion(false), 3 * 3600 * 1000);
});

app.on('before-quit', () => { saliendo = true; });
app.on('window-all-closed', () => { /* queda en la bandeja */ });
