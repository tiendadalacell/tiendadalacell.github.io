/* DALACELL STORE · Aviso de "Página en reparación". © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  var DEF="Estamos haciendo mejoras para atenderle mejor. Le pedimos disculpas por las molestias. Por favor vuelva a intentarlo en un rato. ¡Gracias por su paciencia!";
  function esc(s){return String(s||"").replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  /* Solo en la app de clientes: sale cuando en el Panel se toca "Dejar de publicar". */
  if(!(window.DLX_APPCLI||/com\.dalacell\.clientes/.test(navigator.userAgent)))return;
  function dueno(){try{return !!(localStorage.getItem("dalacell-gh-token")||sessionStorage.getItem("dalacell-admin-abierto"))}catch(_){return false}}
  function mostrar(d){
    if(document.getElementById("dlxRep"))return;
    if(dueno()){
      var b=document.createElement("div");
      b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:10px;z-index:2147483000;padding:8px 14px;border-radius:999px;background:#f59e0b;color:#1c1300;font:800 13px system-ui,sans-serif;box-shadow:0 8px 20px -8px #000a";
      b.textContent="🛠️ App sin publicar · los clientes ven Página en reparación";b.id="dlxRep";document.body.appendChild(b);return}
    var s=document.getElementById("dlxSplash");if(s)s.remove();
    var o=document.createElement("div");o.id="dlxRep";o.setAttribute("role","alertdialog");o.setAttribute("aria-label","Página en reparación");
    o.style.cssText="position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;overflow:auto;background:radial-gradient(70% 55% at 50% 35%,#2a0f4a,#07040d 75%);color:#f3e8ff;font-family:system-ui,sans-serif;text-align:center";
    o.innerHTML='<div style="max-width:380px">'+
      '<img src="icono-v2-192.png" alt="" width="110" height="110" style="border-radius:26px;box-shadow:0 18px 40px -16px #7c3aed;animation:dlxRb 2.4s ease-in-out infinite">'+
      '<h1 style="margin:18px 0 6px;font-size:28px">🛠️ Página en reparación</h1>'+
      '<p style="margin:0 0 6px;font-size:17px;font-weight:700;color:#fde68a">¡Disculpe las molestias!</p>'+
      '<p style="margin:0 0 18px;font-size:15px;line-height:1.5;color:#ddd6fe">'+esc(d.mensaje||DEF)+'</p>'+
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">'+
      '<a data-wa-directo="1" href="https://wa.me/50670477013?text='+encodeURIComponent("Hola DALACELL STORE, vi que la página está en reparación.")+'" target="_blank" rel="noopener" style="min-height:46px;display:inline-flex;align-items:center;padding:0 18px;border-radius:14px;background:#22c55e;color:#04210f;font-weight:800;text-decoration:none">💬 Escríbanos por WhatsApp</a>'+
      '<button type="button" onclick="location.reload()" style="min-height:46px;padding:0 18px;border:1px solid #ffffff55;border-radius:14px;background:transparent;color:#fff;font:800 15px system-ui;cursor:pointer">🔄 Reintentar</button></div>'+
      '<p style="margin-top:22px;font-size:12px;opacity:.6">© DALACELL STORE</p></div>'+
      '<style>@keyframes dlxRb{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-8px) rotate(3deg)}}</style>';
    document.body.appendChild(o);document.documentElement.style.overflow="hidden";
  }
  function revisar(){fetch("apk-clientes.json?_="+Date.now(),{cache:"no-store"}).then(function(r){return r.json()}).then(function(d){
    if(d&&d.publicada===false){if(document.body)mostrar(d);else addEventListener("DOMContentLoaded",function(){mostrar(d)})}
    else{var x=document.getElementById("dlxRep");if(x){x.remove();document.documentElement.style.overflow=""}}}).catch(function(){})}
  revisar();setInterval(revisar,60000);
})();
