/* DALACELL · A dónde llegan los pedidos (chat de la tienda o WhatsApp) y número de WhatsApp.
   Se cambia en el Panel → "📨 Pedidos". © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  var C = window.DLX_CANAL = { destino: "chat", whatsapp: "", listo: null };
  function aplicarNumero(n){
    n = String(n || "").replace(/\D/g, ""); if (n.length < 8) return; if (n.length === 8) n = "506" + n;
    C.whatsapp = n; if (window.TIENDA) { TIENDA.whatsapp = n; TIENDA.telefonoVisible = "+506 " + n.slice(-8, -4) + "-" + n.slice(-4); }
    var cambiar = function(){ [].forEach.call(document.querySelectorAll('a[href*="wa.me/"]'), function(a){ a.href = a.href.replace(/wa\.me\/\d+/, "wa.me/" + n); }); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", cambiar); else cambiar();
  }
  C.listo = fetch("canal.json?_=" + Date.now(), { cache: "no-store" }).then(function(r){ return r.json(); })
    .then(function(d){ if (d) { C.destino = d.destino === "whatsapp" ? "whatsapp" : "chat"; aplicarNumero(d.whatsapp); } return C; })
    .catch(function(){ return C; });
  /* Envía un texto al chat de la tienda (la misma conversación del asistente) */
  C.enviarChat = function(texto, nombre){
    function supa(){ return window.SUPA && SUPA.url && SUPA.key ? SUPA : null; }
    var cargar = supa() ? Promise.resolve() : new Promise(function(ok){ var s = document.createElement("script"); s.src = "supabase-config.js"; s.onload = s.onerror = function(){ ok(); }; document.head.appendChild(s); });
    return cargar.then(function(){
      var S = supa(); if (!S) throw new Error("sin base");
      var conv = "", nom = "";
      try { conv = localStorage.getItem("dlx-chat-conv") || ""; nom = localStorage.getItem("dlx-chat-nombre") || ""; } catch (_) {}
      if (!conv) { var a = new Uint8Array(18); crypto.getRandomValues(a); conv = Array.prototype.map.call(a, function(b){ return ("0" + b.toString(16)).slice(-2); }).join(""); try { localStorage.setItem("dlx-chat-conv", conv); } catch (_) {} }
      if (!nom && nombre) { nom = String(nombre).slice(0, 60); try { localStorage.setItem("dlx-chat-nombre", nom); } catch (_) {} }
      return fetch(S.url + "/rest/v1/rpc/chat_enviar", { method: "POST", headers: { "apikey": S.key, "Content-Type": "application/json" },
        body: JSON.stringify({ p_conv: conv, p_nombre: nom || "Cliente", p_texto: String(texto).slice(0, 1000) }) })
        .then(function(r){ if (!r.ok) throw new Error("chat " + r.status); });
    });
  };
})();
