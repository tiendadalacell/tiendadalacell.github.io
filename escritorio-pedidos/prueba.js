// Prueba en Windows (no va dentro del programa)
global.DLX_PRUEBA = 1;
const { app, net, shell, BrowserWindow } = require('electron'), fs = require('fs'), path = require('path'), P = require('./permiso');
let lista = [], lat = [], fuera = [], mal = 0; const ok = (n, v) => { console.log((v ? 'BIEN ' : 'MAL  ') + n); if (!v) mal++; }, dorm = (t) => new Promise((s) => setTimeout(s, t));
app.setPath('userData', path.join(require('os').tmpdir(), 'pedidos-prueba')); fs.rmSync(app.getPath('userData'), { recursive: true, force: true }); fs.mkdirSync(app.getPath('userData'), { recursive: true });
const real = net.fetch.bind(net); net.fetch = async (u, o) => /compus\.json/.test(u) ? new Response(JSON.stringify({ c: lista })) : /app_latido/.test(u) ? (lat.push(JSON.parse(o.body).p), new Response('null')) : /escritorio-pedidos\.json/.test(u) ? new Response('{"v":0}') : real(u, o);
shell.openExternal = async (u) => { fuera.push(u); };
const foto = async (n, w) => { fs.mkdirSync('fotos-prueba', { recursive: true }); fs.writeFileSync('fotos-prueba/' + n + '.png', (await w.webContents.capturePage()).toPNG()); };
app.whenReady().then(async () => {
  try {
    await dorm(6000); const w = BrowserWindow.getAllWindows()[0], js = (t) => Promise.race([w.webContents.executeJavaScript(t, true).catch(() => null), dorm(5000)]), url = () => w.webContents.getURL();
    const d = await js('COMPU.datos()'); console.log(JSON.stringify(d), JSON.stringify(lat[0]));
    ok('espera permiso', url().endsWith('espera.html') && !d.ok && d.motivo === 'pendiente'); await foto('1', w);
    ok('avisa al dueño', lat[0] && lat[0].app === 'permiso:com.dalacell.pedidos.win');
    await js('$("w").click();$("m").click()'); await dorm(500); ok('WhatsApp y correo con enlace', fuera.length === 2 && fuera.every((u) => u.includes(encodeURIComponent('panel.html?compu=' + d.cod))));
    ok('sale el QR', await js('$("q").getBoundingClientRect().width') > 200);
    lista = [{ h: P.huella(d.cod) }]; await dorm(9000); ok('al autorizar abre sola', url().endsWith('pedidos.html')); await foto('2', w);
    ok('puente de avisos', await js('typeof DalacellApp.recordar') === 'function'); await js('localStorage.setItem("x","1")');
    lista = []; await require('./compu').revisar(); await dorm(2500); ok('al quitarlo se cierra', url().endsWith('espera.html'));
    lista = [{ h: P.huella(d.cod) }]; js('COMPU.revisar()'); await dorm(4000); ok('al devolverlo, los pedidos siguen', await js('localStorage.getItem("x")') === '1');
  } catch (e) { console.log('MAL', e); mal++; }
  console.log(mal ? 'FALLARON ' + mal : 'TODO BIEN'); app.exit(mal ? 1 : 0);
});
require('./main.js');
