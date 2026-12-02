// Cobros y Clientes (copia): permite instalar la app.
// Siempre trae la versión más nueva de cada página desde internet (no usa copias guardadas),
// así todos los celulares con la app reciben los cambios apenas se suben a GitHub.
const VERSION="copia-2026-12-02";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET")return;
  const u=new URL(r.url);
  const propio=u.origin===self.location.origin;
  const pagina=r.mode==="navigate";
  const datos=propio&&/\.(js|json|webmanifest)$/.test(u.pathname)&&!u.pathname.endsWith("/sw.js");
  if(!pagina&&!datos)return;
  e.respondWith(fetch(r.url,{cache:"no-store",credentials:"same-origin",redirect:"follow"}).catch(()=>pagina?new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;background:#FF7A4F;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:20px"><div><div style="font-size:3rem">📶</div><h2>No hay internet</h2><p>Conéctese y vuelva a abrir la app.</p><button onclick="location.reload()" style="margin-top:10px;border:0;border-radius:12px;padding:12px 18px;font:700 1rem system-ui;background:#fff;color:#FF5A5F">Intentar otra vez</button></div>',
    {headers:{"Content-Type":"text/html; charset=utf-8"}}):Response.error()));
});
