// Prueba en Windows (no va dentro del programa): simula la lista de permisos y recorre todo el camino.
const e = require('electron'), fs = require('fs'), path = require('path'), P = require('./permiso');
const { app, net, shell, BrowserWindow } = e; global.DLX_PRUEBA = 1; let lista = [], red = true, lat = [], fuera = [];
app.setPath('userData', path.join(require('os').tmpdir(), 'dalacell-prueba')); fs.rmSync(app.getPath('userData'), { recursive: true, force: true }); fs.mkdirSync(app.getPath('userData'), { recursive: true });
const real = net.fetch.bind(net);
net.fetch = async (u, o) => { if (/compus\.json/.test(u)) { if (!red) throw new Error('red'); return new Response(JSON.stringify({ c: lista })); } if (/app_latido/.test(u)) { lat.push(JSON.parse(o.body).p); return new Response('null'); } if (/escritorio\.json/.test(u)) return new Response('{"v":0}'); return real(u, o); };
shell.openExternal = async (u) => { fuera.push(u); };
const dorm = (t) => new Promise((s) => setTimeout(s, t)), R = {}; let mal = 0;
const ok = (n, v) => { console.log((v ? 'BIEN ' : 'MAL  ') + n); if (!v) mal++; };
const foto = async (n, w) => { fs.mkdirSync('fotos-prueba', { recursive: true }); fs.writeFileSync('fotos-prueba/' + n + '.png', (await w.webContents.capturePage()).toPNG()); };
app.whenReady().then(async () => {
  try {
    await dorm(6000); const w = BrowserWindow.getAllWindows()[0], js = (t) => w.webContents.executeJavaScript(t, true); let fue = false; w.webContents.on('did-start-navigation', (x) => { if (/^https/.test(x.url)) fue = true; }); const abre = () => fue;
    const d = await js('COMPU.datos()'); console.log(d.cod, d.nombre, d.motivo);
    ok('compu nueva espera permiso', !d.ok && d.motivo === 'pendiente' && w.webContents.getURL().startsWith('file:')); await foto('1-espera', w);
    ok('avisa al dueño', lat[0] && lat[0].disp === 'compu-' + d.cod.replace(/-/g, '') && lat[0].disp.length >= 12); console.log(JSON.stringify(lat[0]));
    await js('$("w").click()'); await dorm(500); ok('WhatsApp con el código', (fuera[0] || '').startsWith('https://wa.me/50670477013?') && fuera[0].includes(encodeURIComponent('panel.html?compu=' + d.cod))); await js('$("m").click()'); await dorm(500); ok('correo con el enlace', (fuera[1] || '').startsWith('https://mail.google.com/') && fuera[1].includes(encodeURIComponent('panel.html?compu=' + d.cod))); fuera = [];
    const px = await js('$("q").getBoundingClientRect().width'), nm = await js('$("q").viewBox.baseVal.width'); ok('sale el QR', px > 200 && nm >= 37 && !(await js('$("x").hidden')));
    lista = [{ h: P.huella(d.cod) }]; await dorm(6500); ok('al autorizar, abre sola en segundos', abre()); await dorm(6000); ok('abre el sistema', w.webContents.getURL().startsWith('https://tiendadalacell.github.io/')); await foto('2-abierto', w);
    const datos0 = await js('localStorage.setItem("prueba-x","1");localStorage.getItem("prueba-x")'); ok('guarda datos en la compu', datos0 === '1');
    const p = js('prompt("Nombre del proveedor nuevo:","ANA")'); await dorm(2500); const q = BrowserWindow.getAllWindows().find((x) => x !== w && x.webContents.getURL().includes('pregunta.html'));
    ok('ventanita de pregunta', !!q); if (q) { await foto('3-pregunta', q); q.webContents.executeJavaScript('$("v").value="JULY";$("f").requestSubmit()').catch(() => { }); } ok('la pregunta contesta', await p === 'JULY');
    await js('var z=window.open("about:blank","_blank");setTimeout(function(){z.location.href="https://wa.me/50670477013?text=hola"},600);0'); await dorm(3000);
    ok('WhatsApp sale al navegador y no queda ventana', fuera.some((u) => u.startsWith('https://wa.me/')) && BrowserWindow.getAllWindows().length === 1); console.log(fuera.length, BrowserWindow.getAllWindows().length);
    await js('var y=window.open("","_blank");y.document.write("<h1>Factura</h1>");0'); await dorm(1500); const f = BrowserWindow.getAllWindows().find((x) => x !== w); ok('la factura para imprimir abre', f && (await f.webContents.executeJavaScript('document.body.innerText')) === 'Factura'); if (f) f.destroy();
    await w.loadURL('https://tiendadalacell.github.io/admin-clientes.html').catch(() => { }); await dorm(6000); await foto('4-clientes', w); ok('abre Clientes y saldos', /DALACELL/.test(await js('document.title+document.body.innerText'))); console.log('url', w.webContents.getURL());
    const rev = async () => { const x = new BrowserWindow({ show: false, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true } }); await x.loadFile('espera.html'); const r = await Promise.race([x.webContents.executeJavaScript('COMPU.revisar()').catch(() => null), dorm(5000)]); if (!x.isDestroyed()) x.destroy(); return r; };
    red = false; let r = await rev(); ok('sin internet sigue abierto', r && r.ok && r.motivo === 'sin-internet'); red = true;
    lista = []; await rev(); await dorm(1500); ok('al quitar el permiso se cierra', w.webContents.getURL().startsWith('file:')); await foto('5-quitado', w);
    lista = [{ h: P.huella(d.cod) }]; js('COMPU.revisar()').catch(() => { }); await dorm(6000); ok('al devolverlo, los datos siguen', await js('localStorage.getItem("prueba-x")') === '1');
  } catch (x) { console.log('MAL error', x); mal++; }
  console.log(mal ? 'FALLARON ' + mal : 'TODO BIEN'); app.exit(mal ? 1 : 0);
});
require('./main.js');
