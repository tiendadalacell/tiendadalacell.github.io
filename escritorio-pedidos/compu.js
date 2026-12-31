// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 💻 Permiso por computadora para Pedidos DALACELL. Usa las mismas reglas de escritorio/permiso.js y la misma pantalla con QR (el workflow las copia aquí).
const { app, net, ipcMain, shell, safeStorage } = require('electron');
const { execFile } = require('child_process');
const path = require('path'), fs = require('fs'), os = require('os'), crypto = require('crypto');
const P = require('./permiso'), Q = require('./qr');
const SITIO = 'https://tiendadalacell.github.io/', APP = 'com.dalacell.pedidos.win', NOMBRE = 'Pedidos DALACELL';
const REPO = 'https://api.github.com/repos/tiendadalacell/tiendadalacell.github.io/contents/descargas/compus.json?ref=main';
const NUBE = { url: 'https://kerqjontlqwzfjljfenv.supabase.co', key: 'sb_publishable_MeFKcXxdnC792YfsMZgDjA_HxLoD7NS' };
const enDatos = (f) => path.join(app.getPath('userData'), f);
let cod = '', est = { ok: false, motivo: '' }, dudas = 0, ultLat = 0, enCurso = null, alCambiar = () => { };
const semilla = () => new Promise((si) => execFile('reg', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid', '/reg:64'], { windowsHide: true, timeout: 8000 }, (e, o) => {
  const m = /MachineGuid\s+REG_SZ\s+(\S+)/i.exec(o || ''); if (m) return si(m[1]);
  let g; try { g = fs.readFileSync(enDatos('compu.txt'), 'utf8'); } catch { g = crypto.randomUUID(); try { fs.writeFileSync(enDatos('compu.txt'), g); } catch { } } si(g);
}));
function guardado() { try { return safeStorage.isEncryptionAvailable() ? JSON.parse(safeStorage.decryptString(fs.readFileSync(enDatos('permiso.dat')))) : null; } catch { return null; } }
function guardar(p) { try { if (!p) fs.rmSync(enDatos('permiso.dat'), { force: true }); else if (safeStorage.isEncryptionAvailable()) fs.writeFileSync(enDatos('permiso.dat'), safeStorage.encryptString(JSON.stringify(p))); } catch { } }
async function pedir(u, h) { const r = await net.fetch(u, { cache: 'no-store', headers: h || {}, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('http ' + r.status); return r.json(); }
async function leer() {
  try { return { lista: (await pedir(REPO, { Accept: 'application/vnd.github.raw+json' })).c, viva: true }; } catch { }
  return { lista: (await pedir(SITIO + 'descargas/compus.json?_=' + Date.now())).c, viva: false };
}
const datos = () => ({ ...est, cod, nombre: os.hostname() });
const revisar = () => enCurso || (enCurso = (async () => {
  const r = await P.revisar({ cod, leer, guardado: guardado(), ahora: Date.now(), dudas });
  dudas = r.duda ? dudas + 1 : 0; if ('guardar' in r) guardar(r.guardar);
  est = { ok: r.ok, motivo: r.motivo }; latido(); alCambiar(r.ok); return datos();
})().finally(() => { enCurso = null; }));
function latido() {
  if (process.env.GITHUB_ACTIONS && !global.DLX_PRUEBA) return; /* las pruebas no le salen al dueño */
  if (Date.now() - ultLat < 60000) return; ultLat = Date.now();
  net.fetch(NUBE.url + '/rest/v1/rpc/app_latido', { method: 'POST', headers: { apikey: NUBE.key, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(12000),
    body: JSON.stringify({ p: { disp: 'compu-' + cod.replace(/-/g, ''), app: 'permiso:' + APP, pagina: est.ok ? 'con permiso' : 'esperando permiso', modelo: (os.hostname() + ' · ' + os.version()).slice(0, 60) } }) }).catch(() => { });
}
/* el enlace solo abre el Panel con el código puesto: el permiso lo da el dueño adentro */
const enlace = () => SITIO + 'panel.html?compu=' + cod + '&n=' + encodeURIComponent(os.hostname().slice(0, 24)) + '&a=' + APP;
const pedido = () => 'Hola, pido permiso para usar ' + NOMBRE + ' en esta computadora.\nCódigo: ' + cod + '\nComputadora: ' + os.hostname() + '\n\nPara autorizarla, toque aquí:\n' + enlace();
ipcMain.handle('compu:datos', async () => { if (!est.motivo) await revisar(); return datos(); });
ipcMain.handle('compu:revisar', revisar);
ipcMain.handle('compu:qr', () => Q.camino(enlace()));
ipcMain.handle('compu:avisar', () => { shell.openExternal('https://wa.me/50670477013?text=' + encodeURIComponent(pedido())); });
ipcMain.handle('compu:correo', () => { shell.openExternal('https://mail.google.com/mail/?view=cm&fs=1&to=brianyzaack@gmail.com&su=' + encodeURIComponent('DALACELL STORE · Permiso para ' + NOMBRE) + '&body=' + encodeURIComponent(pedido())); });
module.exports = {
  revisar,
  /* cambia(ok): se llama después de cada revisión */
  async iniciar(cambia) {
    alCambiar = cambia; cod = P.codigo((await semilla()).trim() + '|pedidos'); await revisar();
    /* esperando: cada 6 s los primeros 3 minutos, después cada 72 s; con permiso, cada 10 minutos */
    let n = 0; setInterval(() => { n++; if (est.ok ? n % 100 === 0 : n < 30 || n % 12 === 0) revisar(); }, 6000);
  }
};
