// © 2026 Bryan Hernández Chaves · DALACELL STORE — botón "Atrás" en todas las páginas
(function(){if(document.getElementById("dlxAtras"))return;
  var st=document.createElement("style");st.textContent="#dlxAtras{position:fixed;left:14px;width:auto;margin:0;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:9990;display:flex;align-items:center;gap:6px;border:0;border-radius:999px;padding:11px 16px 11px 13px;background:rgba(20,26,36,.88);color:#fff;font:800 15px/1 system-ui,-apple-system,Roboto,sans-serif;box-shadow:0 8px 22px -6px rgba(0,0,0,.45);cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:transform .15s,background .15s}#dlxAtras:hover{background:#7C3AED;transform:translateX(-2px)}#dlxAtras:active{transform:scale(.94)}#dlxAtras b{font-size:19px;line-height:1}@media print{#dlxAtras{display:none}}";
  document.head.appendChild(st);
  var b=document.createElement("button");b.type="button";b.id="dlxAtras";b.title="Regresar a la página anterior";b.setAttribute("aria-label","Atrás");b.innerHTML="<b>←</b> Atrás";
  b.onclick=function(){var mismo=false;try{mismo=document.referrer&&new URL(document.referrer).origin===location.origin}catch(_){}
    if(mismo&&history.length>1){history.back();setTimeout(function(){if(document.visibilityState==="visible")location.href="app.html"},700)}else location.href=/admin|panel|clientes|entrar|aprobar|permiso/.test(location.pathname)?"panel.html":"app.html"};
  var sp=document.createElement("div");sp.style.height="70px";sp.setAttribute("aria-hidden","true");(document.body||document.documentElement).appendChild(sp);(document.body||document.documentElement).appendChild(b)})();
// En la app de escritorio (ventana sin barra de dirección) las páginas propias se abren en la misma ventana, sin ventanas extras
(function(){var app=false;try{if(/[?&]pc=1\b/.test(location.search))sessionStorage.setItem("dalacell-pc","1");
    app=sessionStorage.getItem("dalacell-pc")==="1"||matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: minimal-ui)").matches||(window.locationbar&&window.locationbar.visible===false)||(window.toolbar&&window.toolbar.visible===false);
    if(app)sessionStorage.setItem("dalacell-pc","1")}catch(_){}
  if(!app||window.__dlxUnaVentana)return;window.__dlxUnaVentana=1;
  var mismo=function(h){try{var u=new URL(h,location.href);return u.origin===location.origin?u.href:null}catch(_){return null}};
  document.addEventListener("click",function(e){if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey)return;var a=e.target.closest&&e.target.closest("a[target]");if(!a||!a.href||a.hasAttribute("download"))return;
    var h=mismo(a.href);if(!h)return;e.preventDefault();location.href=h},true);
  var orig=window.open;window.open=function(u){var h=u&&mismo(u);if(h){location.href=h;return window}return orig.apply(window,arguments)}})();
