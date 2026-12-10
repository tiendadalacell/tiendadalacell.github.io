// DALACELL STORE: permite instalar la app y usarla sin internet.
// Con internet siempre trae la versión más nueva y guarda una copia.
// Sin internet abre la última copia guardada, para seguir trabajando.
const VERSION = "2026-12-10-todo-73";
const CACHE = "dalacell-offline-v1";
const AFUERA = /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const BASE=["acceder.html", "admin-clientes.html", "admin.html", "app.html", "aprobar.html", "atras.js", "fac-lock.js", "calc-precio.js", "art-calc.js", "actualizar.js", "apps-monitor.js", "aviso-tienda.js", "avisar-clientes.js", "panel-apps.js", "guardado-claro.js", "nube-dueno.js", "subadmin.html", "aviso-legal.html", "catalogo.html","chat-clientes.html", "chat-flotante.js", "clientes.js", "colaborador.html", "cuenta.html", "entrar.html", "equipo.html", "factura.html", "iconos.js", "index.html", "menu-tienda.js","mascota.js","reparacion.js","canal.js","prueba.js","prov-wa.js","cli-avisos.js","proveedores-base.js","prov-pedido.js","proveedor.html","proveedores-app.html","prueba-cliente.html","icono-vivo.js", "panel.html", "pedido.html", "permiso.html", "seg-comun.js", "seguridad.js", "supabase-config.js", "tema-interno.css", "tema-morado.css", "tienda-borrador.js", "tienda-productos.js", "manifest.webmanifest", "manifest-equipo.webmanifest", "version.json", "icono-v2-192.png", "icono-v2-512.png", "favicon-v2-48.png", "apple-touch-icon-v2.png", "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(BASE.map(p=>{const u=new URL(p,self.location).href;return fetch(u,{cache:"no-store"}).then(r=>{if(r.ok){const k=u.startsWith(self.location.origin)?new Request(u.split("?")[0]):new Request(u);return c.put(k,r)}}).catch(()=>{})}))))});
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
const SIN_RED='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;background:#0b0710;color:#f3e8ff;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:20px"><div><h2 style="color:#c084fc">DALACELL STORE</h2><p>Abra el programa una vez con internet y después funcionará sin internet.</p><button onclick="location.reload()" style="margin-top:10px;border:0;border-radius:12px;padding:12px 18px;font:700 1rem system-ui;background:#7c3aed;color:#fff">Intentar otra vez</button></div>';
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET")return;
  const u=new URL(r.url);
  const propio=u.origin===self.location.origin;
  if(!propio&&!AFUERA.test(r.url))return;
  if(propio&&u.pathname.endsWith("/sw.js"))return;
  const pagina=r.mode==="navigate";
  e.respondWith((async()=>{
    try{
      const res=propio?await fetch(r.url,{cache:"no-store",credentials:"same-origin",redirect:"follow"}):await fetch(r);
      if(res&&(res.ok||res.type==="opaque")){const c=await caches.open(CACHE);const key=propio?new Request(u.origin+u.pathname):r;c.put(key,res.clone()).catch(()=>{})}
      return res;
    }catch(_){
      const c=await caches.open(CACHE);
      const hit=propio?await c.match(new Request(u.origin+u.pathname)):await c.match(r);
      if(hit)return hit;
      if(pagina){for(const p of ["app.html","admin-clientes.html","panel.html","index.html"]){const h=await c.match(new Request(new URL(p,self.location).href));if(h)return h}
        return new Response(SIN_RED,{headers:{"Content-Type":"text/html; charset=utf-8"}})}
      return Response.error();
    }
  })());
});
