/* DALACELL STORE · Aviso para los clientes en la tienda (ej. "🆕 Subimos productos nuevos").
   Lo prende, apaga y escribe el dueño en Administrador → Facturación → 📣 Avisar clientes (archivo aviso-tienda.json).
   Cada visitante lo ve una vez por aviso; lo puede cerrar con ✕.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  if (window.__dlxAvisoT) return; window.__dlxAvisoT = 1;
  function esc(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } }
  fetch("aviso-tienda.json?_=" + Date.now(), { cache: "no-store" }).then(function(r){ return r.ok ? r.json() : null; }).then(function(a){
    if (!a || !a.on || !String(a.t || "").trim()) return;
    if (a.hasta && Date.parse(a.hasta) < Date.now()) return;
    if (ls("dalacell-aviso-visto") === String(a.id)) return;
    var en = /catalogo\.html/.test(location.pathname);
    var st = document.createElement("style");
    st.textContent = "#dlxAvT{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:9998;width:min(560px,calc(100% - 24px));" +
      "background:linear-gradient(135deg,#2e1065,#6d28d9);color:#fff;border:1px solid #a78bfa;border-radius:18px;box-shadow:0 12px 40px #7c3aed66;" +
      "padding:14px 46px 14px 16px;font:500 15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;animation:dlxAvIn .35s ease-out}" +
      "#dlxAvT b{display:block;font-size:16px;margin-bottom:2px}#dlxAvT a.v{display:inline-block;margin-top:10px;background:#fff;color:#5b21b6;font-weight:800;" +
      "border-radius:999px;padding:9px 16px;text-decoration:none;min-height:40px;box-sizing:border-box}" +
      "#dlxAvT button{position:absolute;top:8px;right:8px;width:36px;height:36px;border:0;border-radius:50%;background:#ffffff26;color:#fff;font-size:17px;cursor:pointer}" +
      "@keyframes dlxAvIn{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}";
    document.head.appendChild(st);
    var d = document.createElement("div"); d.id = "dlxAvT"; d.setAttribute("role", "status");
    d.innerHTML = "<b>" + esc(a.titulo || "🆕 ¡Productos nuevos!") + "</b>" + esc(a.t).replace(/\n/g, "<br>") +
      (en ? "" : '<br><a class="v" href="catalogo.html">Ver productos</a>') + '<button type="button" aria-label="Cerrar aviso">✕</button>';
    d.querySelector("button").onclick = function(){ ls("dalacell-aviso-visto", String(a.id)); d.remove(); };
    var l = d.querySelector("a.v"); if (l) l.onclick = function(){ ls("dalacell-aviso-visto", String(a.id)); };
    setTimeout(function(){ document.body.appendChild(d); }, en ? 1200 : 2500);
  }).catch(function(){});
})();
