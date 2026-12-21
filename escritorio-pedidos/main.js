// Pedidos DALACELL (Windows): queda junto al reloj y avisa a la hora de cada pedido,
// aunque la ventana esté cerrada. Arranca solo al prender la computadora.
// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
const { app, BrowserWindow, Tray, Menu, Notification, ipcMain, shell, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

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

function crear(oculto) {
  win = new BrowserWindow({
    width: 1000, height: 820, minWidth: 380, minHeight: 500,
    title: NOMBRE, icon: icono, backgroundColor: '#0b0710', autoHideMenuBar: true, show: !oculto,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.setMenu(null);
  win.loadFile(path.join(__dirname, 'app', 'pedidos.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file:')) { e.preventDefault(); if (/^https:\/\//i.test(url)) shell.openExternal(url); }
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
    { type: 'separator' },
    { label: 'Salir (ya no avisa)', click: () => { saliendo = true; app.quit(); } }
  ]));
  tray.on('click', mostrar);
  crear(process.argv.includes('--oculto'));
});

app.on('before-quit', () => { saliendo = true; });
app.on('window-all-closed', () => { /* queda en la bandeja */ });
