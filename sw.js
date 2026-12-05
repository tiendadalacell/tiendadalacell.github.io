// DALACELL: permite instalar la app y usarla sin internet.
// Con internet siempre trae la versión más nueva y guarda una copia.
// Sin internet abre la última copia guardada, para seguir trabajando.
const VERSION = "2026-12-04-offline-1";
const CACHE = "dalacell-offline-v1";
const AFUERA = /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
const SIN_RED='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;background:#0E6BDB;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:20px"><div><div style="font-size:3rem">📶</div><h2>No hay internet</h2><p>Esta página todavía no se había abierto en este aparato.<br>Conéctese una vez y después funcionará sin internet.</p><button onclick="location.reload()" style="margin-top:10px;border:0;border-radius:12px;padding:12px 18px;font:700 1rem system-ui;background:#fff;color:#0E6BDB">Intentar otra vez</button></div>';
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
      if(pagina)return new Response(SIN_RED,{headers:{"Content-Type":"text/html; charset=utf-8"}});
      return Response.error();
    }
  })());
});
