/* DALACELL STORE · Tarjeta "Descargue la app" con enlace directo, para clientes que no pueden instalarla.
   No sale dentro de la app ni en iPhone, ni si la app está sin publicar. © 2026 Bryan Hernández Chaves. */
(function(){
  var ua = navigator.userAgent;
  if (window.DLX_APPCLI || /DalacellApp/.test(ua) || /iPhone|iPad|iPod/i.test(ua)) return;
  function poner(){
    var ancla = document.getElementById("dlxAppDl"); if (!ancla || ancla.dataset.ok) return; ancla.dataset.ok = "1";
    ancla.innerHTML =
      '<div style="max-width:560px;margin:18px auto;padding:16px;border-radius:18px;background:linear-gradient(135deg,#2a1150,#1a0b2e);border:1px solid #7c3aed66;color:#f3e8ff;font-family:system-ui,sans-serif;text-align:center">' +
      '<img src="icono-v2-192.png" alt="" width="64" height="64" style="border-radius:16px">' +
      '<div style="font-weight:800;font-size:18px;margin:8px 0 2px">📲 App DALACELL STORE para Android</div>' +
      '<div style="font-size:14px;color:#c4b5fd;margin-bottom:12px">Tienda, pedidos y su cuenta en el celular</div>' +
      '<a href="descargar.html" style="display:block;min-height:48px;line-height:48px;border-radius:14px;background:linear-gradient(135deg,#7c3aed,#ff5a36);color:#fff;font-weight:800;text-decoration:none">Descargar la app</a>' +
      '<div style="margin-top:12px;font-size:14px">¿No se le instala? <a href="descargar.html" style="color:#fde68a;font-weight:700">Vea los pasos</a> o use la ' +
      '<a href="descargas/DALACELL-Clientes.apk" download="DALACELL-Tienda.apk" style="color:#fde68a;font-weight:700">descarga directa</a>.</div></div>';
  }
  fetch("apk-clientes.json?_=" + Date.now(), { cache: "no-store" }).then(function(r){ return r.json(); }).then(function(d){
    if (!d || d.publicada === false) return;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", poner); else poner();
  }).catch(function(){});
})();
