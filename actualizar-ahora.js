/* DALACELL STORE · Botón "☁️ Actualizar ahora" en la Administración (igual al de Pedidos).
   Sube lo que falta y trae lo guardado desde otros aparatos. No borra nada.
   Cada página puede poner window.__actAhora=async()=>"ok"|"recarga"|"texto del problema".
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  if(window.SUB||document.getElementById("actAhora"))return;
  var P=/([^\/]+)\.html/.exec(location.pathname),pag=P?P[1]:"";
  var css=document.createElement("style");css.textContent=
  "html #actAhora{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:8px 16px;border-radius:12px;border:1px solid rgba(168,85,247,.55);background:#140a24;color:#d8b4fe;font:700 .92rem Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}"+
  "html #actAhora:hover{background:#22123c;color:#fff}html #actAhora:focus-visible{outline:3px solid #c084fc;outline-offset:2px}html #actAhora[disabled]{cursor:progress;opacity:1}"+
  "html #actAhora[data-e=ok]{color:#86efac;border-color:rgba(34,197,94,.5)}html #actAhora[data-e=mal]{color:#fcd34d;border-color:rgba(245,158,11,.6)}"+
  "#actAhora .g{width:15px;height:15px;border:3px solid #6d28d9;border-top-color:#e9d5ff;border-radius:50%;animation:aag .8s linear infinite}@keyframes aag{to{transform:rotate(360deg)}}";
  document.head.appendChild(css);
  var b=document.createElement("button");b.type="button";b.id="actAhora";b.setAttribute("aria-live","polite");
  function pon(e,h){b.dataset.e=e;b.innerHTML=h}
  function normal(){b.disabled=false;b.title="Sube sus cambios y trae lo nuevo de los otros aparatos";pon("","☁️ Actualizar ahora")}
  function hora(){return new Date().toLocaleTimeString("es-CR",{timeZone:"America/Costa_Rica",hour:"numeric",minute:"2-digit"})}
  function mal(t){b.disabled=false;b.title=t;pon("mal","⚠️ "+t);setTimeout(normal,7000)}
  function listo(){b.disabled=false;pon("ok","✅ Actualizado · "+hora());setTimeout(normal,6000)}
  var K="dlx-act-ahora";
  b.onclick=async function(){
    if(navigator.onLine===false){mal("Sin internet: se sube al volver");return}
    b.disabled=true;pon("",'<span class="g"></span>Actualizando…');
    try{
      var N=window.NUBE_DUENO;
      if(N){try{sessionStorage.removeItem("dalacell-nube-recarga");sessionStorage.setItem(K,"1")}catch(_){}
        await N.sync(false);var s=N.estado();
        if(s.falta){try{sessionStorage.removeItem(K)}catch(_){}normal();N.entrar();return}
        if(s.malo||/⚠️/.test(s.estado)){try{sessionStorage.removeItem(K)}catch(_){}mal("No se pudo conectar a la nube");return}}
      var r=window.__actAhora?await window.__actAhora():"ok";
      if(r==="recarga"){try{sessionStorage.setItem(K,"1")}catch(_){}location.reload();return}
      try{sessionStorage.removeItem(K)}catch(_){}
      if(r&&r!=="ok")mal(r);else listo();
    }catch(e){try{sessionStorage.removeItem(K)}catch(_){}mal(e&&e.txt||"No se pudo actualizar. Revise el internet")}};
  normal();
  /* Dónde va: arriba, en la franja morada, primero que los demás botones */
  var h=document.querySelector("header .hact")||document.querySelector(".hact"),r=document.getElementById("resB");
  if(pag==="panel"&&r)r.parentNode.insertBefore(b,r);else if(h)h.insertBefore(b,h.firstChild);else return;
  try{if(sessionStorage.getItem(K)){sessionStorage.removeItem(K);listo()}}catch(_){}
})();
