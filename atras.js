// © 2026 Bryan Hernández Chaves · DALACELL — botón "Atrás" en todas las páginas
(function(){if(document.getElementById("dlxAtras"))return;
  var st=document.createElement("style");st.textContent="#dlxAtras{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:9990;display:flex;align-items:center;gap:6px;border:0;border-radius:999px;padding:11px 16px 11px 13px;background:rgba(20,26,36,.88);color:#fff;font:800 15px/1 system-ui,-apple-system,Roboto,sans-serif;box-shadow:0 8px 22px -6px rgba(0,0,0,.45);cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:transform .15s,background .15s}#dlxAtras:hover{background:#0E6BDB;transform:translateX(-2px)}#dlxAtras:active{transform:scale(.94)}#dlxAtras b{font-size:19px;line-height:1}@media print{#dlxAtras{display:none}}";
  document.head.appendChild(st);
  var b=document.createElement("button");b.type="button";b.id="dlxAtras";b.title="Regresar a la página anterior";b.setAttribute("aria-label","Atrás");b.innerHTML="<b>←</b> Atrás";
  b.onclick=function(){var mismo=false;try{mismo=document.referrer&&new URL(document.referrer).origin===location.origin}catch(_){}
    if(mismo&&history.length>1){history.back();setTimeout(function(){if(document.visibilityState==="visible")location.href="app.html"},700)}else location.href=/admin|panel|clientes|entrar|aprobar|permiso/.test(location.pathname)?"panel.html":"app.html"};
  (document.body||document.documentElement).appendChild(b)})();
