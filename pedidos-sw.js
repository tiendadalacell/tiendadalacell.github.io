// Pedidos DALACELL: la app abre aunque no haya internet (guarda solo la pantalla de Pedidos, no toda la tienda).
// Con internet trae siempre la versión más nueva; si está muy lento, a los 4 s abre la guardada.
// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
const CACHE="dlx-pedidos-v1";
const PROPIOS=["pedidos.html","apk-actualizar.js","permiso-web.js"];
const LETRAS=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const llave=p=>new Request(new URL(p,self.location).href);
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(PROPIOS.map(async p=>{const r=await fetch(llave(p),{cache:"no-cache"});if(!r.ok)throw new Error(p);await c.put(llave(p),r);}))));});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(LETRAS.test(r.url)){
    e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(r);if(hit)return hit;
      const x=await fetch(r);if(x.ok||x.type==="opaque")e.waitUntil(c.put(r,x.clone()));return x;})());return;}
  const p=u.origin===self.location.origin&&PROPIOS.find(q=>u.pathname==="/"+q);
  if(!p)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),hit=await c.match(llave(p));
    const red=fetch(llave(p),{cache:"no-cache"}).then(async x=>{if(x.ok)await c.put(llave(p),x.clone());return x;});
    e.waitUntil(red.catch(()=>{}));
    if(!hit)return red;
    try{const x=await Promise.race([red,new Promise((_,no)=>setTimeout(()=>no(0),4000))]);return x.ok?x:hit;}catch(_){return hit;}
  })());
});
