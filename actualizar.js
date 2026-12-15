/* DALACELL STORE · Aviso "Hay actualizaciones" con botón Aceptar.
   Cada página pone antes window.__PV={P:"pagina.html",V:"numero"}.
   Si version.json trae otro número para esa página (o cambia "v"), sale el aviso; nada se recarga solo.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  var PV=window.__PV||{},P=PV.P||"",V=String(PV.V||""),V0=null,abierto=false,K="dlx-act-luego";
  function luegoHasta(){try{return +sessionStorage.getItem(K)||0}catch(_){return 0}}
  function ver(){return fetch("version.json?_="+Date.now(),{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
  function nueva(j){var w=j.paginas&&P?j.paginas[P]:null;if(w&&String(w)!==V)return String(w);if(V0===null){V0=j.v||"";return null}if(j.v&&j.v!==V0)return String(w||j.v);return null}
  /* Recarga de verdad: si la dirección queda igual (por ejemplo con #Tenis) se usa reload, y si en 4 s no recargó, se fuerza. */
  function ir(w){try{sessionStorage.setItem("dlx-act-int",String(w||""))}catch(_){}
    var u=new URL(location.href);u.searchParams.set("v",w||Date.now().toString(36));var nu=u.pathname+u.search+u.hash;
    setTimeout(function(){location.reload()},4000);
    if(nu===location.pathname+location.search+location.hash)location.reload();else location.replace(nu)}
  function mostrar(w,notas){if(abierto||document.getElementById("dlxAct"))return;abierto=true;
    var d=document.createElement("div");d.id="dlxAct";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-labelledby","dlxActT");
    d.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(11,7,16,.55);display:flex;align-items:center;justify-content:center;padding:16px;font:500 15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif";
    d.innerHTML='<div style="background:#fff;color:#1f1630;border-radius:22px;padding:24px 22px;width:min(420px,100%);box-shadow:0 30px 80px rgba(0,0,0,.5);text-align:center">'+
      '<div style="width:64px;height:64px;margin:0 auto 10px;border-radius:18px;background:linear-gradient(135deg,#7c3aed,#a855f7);display:grid;place-items:center;font-size:32px">🔄</div>'+
      '<b id="dlxActT" style="display:block;font:800 1.3rem system-ui">Hay actualizaciones</b>'+
      '<p id="dlxActN" style="margin:8px 0 0;color:#5b4b76"></p>'+
      '<p style="margin:8px 0 0;color:#6b5b86;font-size:.88rem">Sus datos no se pierden. Toque <b>Aceptar</b> para ver lo nuevo.</p>'+
      '<div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap"><button type="button" id="dlxActL" style="flex:1;min-height:50px;border-radius:14px;border:1px solid #e4dcf3;background:#f5f1fb;color:#3b2a57;font:700 1rem system-ui;cursor:pointer">Después</button>'+
      '<button type="button" id="dlxActA" style="flex:2;min-height:50px;border-radius:14px;border:0;background:#16a34a;color:#fff;font:800 1.05rem system-ui;cursor:pointer">✅ Aceptar</button></div></div>';
    var ADM=/^(admin-clientes|admin|panel|subadmin|equipo|factura|colaborador|aprobar|chat-clientes)\.html$/.test(P);d.querySelector("#dlxActN").textContent=ADM?(notas||"Hay una versión nueva del programa."):"Hay una versión nueva de la tienda.";
    document.body.appendChild(d);
    d.querySelector("#dlxActA").onclick=function(){this.disabled=true;this.textContent="Actualizando…";ir(w)};
    d.querySelector("#dlxActL").onclick=function(){try{sessionStorage.setItem(K,String(Date.now()+20*60000))}catch(_){}d.remove();abierto=false};
    setTimeout(function(){try{d.querySelector("#dlxActA").focus()}catch(_){}},50)}
  /* Si ya se actualizó a ese número y la página sigue igual, no se vuelve a preguntar en esta visita (así no se queda pegado). */
  function yaIntento(w){try{return sessionStorage.getItem("dlx-act-int")===String(w)}catch(_){return false}}
  function revisar(){if(Date.now()<luegoHasta())return;ver().then(function(j){if(!j)return;var w=nueva(j);if(w&&!yaIntento(w))mostrar(w,j.notas)})}
  function listo(fn){if(document.body)fn();else document.addEventListener("DOMContentLoaded",fn)}
  listo(function(){revisar();setInterval(function(){if(!document.hidden)revisar()},120000)});
  document.addEventListener("visibilitychange",function(){if(!document.hidden)revisar()});
  addEventListener("online",revisar);
  /* 📱 En las apps instaladas: reporte para Panel → Apps (apps-monitor.js) */
  try{var sa=/DalacellApp\//.test(navigator.userAgent);try{sa=sa||matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}catch(_){}
    if(sa&&!window.__dlxErrPre){var q=window.__dlxErrPre=[];addEventListener("error",function(e){if(!window.__dlxMon&&e instanceof ErrorEvent&&e.message&&q.length<10)q.push([e.message,String(e.filename||"").split("/").pop().split("?")[0]+":"+(e.lineno||0)])},true)}
    if(sa&&!document.getElementById("dlxMonJs")){var s=document.createElement("script");s.id="dlxMonJs";s.src="apps-monitor.js?v=1";s.defer=true;(document.head||document.documentElement).appendChild(s)}}catch(_){}
})();
