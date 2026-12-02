// DALACELL Tienda: permite instalar la app. No guarda copias viejas: siempre trae lo último de internet.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  if(e.request.mode!=="navigate")return;
  e.respondWith(fetch(e.request).catch(()=>new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;background:#0E6BDB;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:20px"><div><div style="font-size:3rem">📶</div><h2>No hay internet</h2><p>Conéctese y vuelva a abrir DALACELL Tienda.</p></div>',
    {headers:{"Content-Type":"text/html; charset=utf-8"}})));
});
