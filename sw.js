// DALACELL STORE: permite instalar la app y usarla sin internet.
// Con internet siempre trae la versión más nueva y guarda una copia.
// Sin internet abre la última copia guardada, para seguir trabajando.
const VERSION = "2026-12-31-tienda-136";
const CACHE = "dalacell-offline-v1";
const AFUERA = /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const BASE=["clave-segura.js", "abonos-extra.js", "chat-extra.js", "comprobante-cliente.js",  "huella-foto.js", "busca-foto.js",  "panel-compus.js", "permiso-web.js", "permiso-nav.html", "qr-mit.js", "qr-tienda.svg", "acceder.html", "admin-clientes.html", "admin.html", "app.html", "aprobar.html", "atras.js", "fac-lock.js", "calc-flotante.js", "art-calc.js", "actualizar.js", "actualizar-ahora.js", "precios-grupo.js", "estadisticas.js", "planilla.js", "apps-monitor.js", "aviso-tienda.js", "avisar-clientes.js", "panel-apps.js", "guardado-claro.js", "nube-dueno.js", "subadmin.html", "aviso-legal.html", "catalogo.html","chat-clientes.html", "chat-flotante.js", "equipo-nube.js", "equipo-chat.js", "chat-pedidos.js", "llam-red.js", "llamadas.js", "llamada.html", "clientes.js", "colaborador.html", "cuenta.html", "cuentas-juntas.js", "pagos-quincena.js", "entrar.html", "equipo.html", "factura.html", "iconos.js", "index.html", "menu-tienda.js","mascota.js","reparacion.js","canal.js","prueba.js","prov-wa.js","cli-avisos.js","proveedores-base.js","id-volver.js","prov-pedido.js","proveedor.html","proveedores-app.html","prueba-cliente.html","icono-vivo.js", "panel.html", "pedido.html", "permiso.html", "seg-comun.js", "seguridad.js", "supabase-config.js", "tema-interno.css", "tema-morado.css", "tienda-borrador.js", "tienda-productos.js", "tallas.js", "manifest.webmanifest", "manifest-equipo.webmanifest", "version.json", "icono-v2-192.png", "icono-v2-512.png", "favicon-v2-48.png", "apple-touch-icon-v2.png", "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js","a-factura.js","admin-mejoras.js","apk-actualizar.js","app-descarga.js","aviso-tienda.json","banner-abonos.svg","banner-envio.svg","banner-tenis.svg","bitacora.js","canal.json","cat-tenis.svg","comprobantes.js","drive-config.js","drive-respaldo.js","facturas.js","imei.js","img/app-orb.jpg","img/dx-hero.jpg","no-cobrables.js","pedidos.html","precios-prov.js","precio-sugerido.js","quien-lo-tiene.js","respaldo-drive.html","tema-admin.css","tema-moderno.css","tienda-config.js","tienda-nav.js","trabajo-enlace.js"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(BASE.map(async p=>{const u=new URL(p,self.location).href;const k=u.startsWith(self.location.origin)?new Request(u.split("?")[0]):new Request(u);try{if(await c.match(k))return;const r=await fetch(u,{cache:"no-store"});if(r.ok)await c.put(k,r)}catch(_){}}))))});
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE&&k!=="dalacell-quien-v1")await caches.delete(k);await self.clients.claim()})()));
const SIN_RED='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;background:#0b0710;color:#f3e8ff;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:20px"><div><h2 style="color:#c084fc">DALACELL STORE</h2><p>Abra el programa una vez con internet y después funcionará sin internet.</p><button onclick="location.reload()" style="margin-top:10px;border:0;border-radius:12px;padding:12px 18px;font:700 1rem system-ui;background:#7c3aed;color:#fff">Intentar otra vez</button></div>';
// Fotos, íconos y letras: salen al instante de lo guardado y se actualizan por detrás.
const FIJO=/\.(png|jpe?g|webp|gif|svg|ico|woff2?|ttf|mp4)$/i;
// Si el internet está lento, a los 3 s se abre lo guardado y lo nuevo queda listo para la próxima vez.
const ESPERA=3000;
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET")return;
  const u=new URL(r.url);
  const propio=u.origin===self.location.origin;
  if(!propio&&!AFUERA.test(r.url))return;
  if(propio&&u.pathname.endsWith("/sw.js"))return;
  const pagina=r.mode==="navigate";
  const key=propio?new Request(u.origin+u.pathname):r;
  /* Rápido: pregunta al servidor si el archivo cambió (sin bajarlo entero si no cambió) */
  const red=()=>(propio?fetch(u.origin+u.pathname,{cache:"no-cache",credentials:"same-origin",redirect:"follow"}):fetch(r)).then(res=>{
    if(res&&(res.ok||res.type==="opaque")){const cl=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,cl)).catch(()=>{}))}
    return res});
  const nueva0=()=>red();
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(key);
    const fijo=!propio||FIJO.test(u.pathname);
    /* ?fresco=…: se espera lo nuevo del internet (sin el límite de 3 s); si no hay internet, lo guardado */
    if(propio&&u.searchParams.has("fresco")){try{return await nueva0()}catch(_){if(hit)return hit;return Response.error()}}
    /* Las fotos de productos (fotos/xxxx.jpg) nunca cambian: salen de lo guardado sin volver a bajarlas */
    if(hit&&propio&&/\/fotos\//.test(u.pathname))return hit;
    if(hit&&fijo){e.waitUntil(red().catch(()=>{}));return hit}
    const nueva=red();
    try{
      if(!hit)return await nueva;
      return await Promise.race([nueva,new Promise((_,no)=>setTimeout(()=>no(0),ESPERA))]);
    }catch(_){
      if(hit){e.waitUntil(nueva.catch(()=>{}));return hit}
      if(pagina){for(const p of ["app.html","admin-clientes.html","panel.html","index.html"]){const h=await c.match(new Request(new URL(p,self.location).href));if(h)return h}
        return new Response(SIN_RED,{headers:{"Content-Type":"text/html; charset=utf-8"}})}
      return Response.error();
    }
  })());
});
