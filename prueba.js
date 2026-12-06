/* DALACELL STORE · Modo prueba como cliente: separa la conversación y la cuenta de prueba de las de verdad en este aparato.
   Se activa desde prueba-cliente.html. © 2026 DALACELL STORE. Todos los derechos reservados. */
(function(){
  var on = false, app = false;
  try { on = sessionStorage.getItem("dlx-prueba") === "1"; app = sessionStorage.getItem("dlx-prueba-app") === "1"; } catch (_) {}
  if (!on) return;
  window.DLX_PRUEBA = true; if (app) window.DLX_APPCLI = true;
  var K = { "dlx-chat-conv": 1, "dlx-chat-nombre": 1, "dlx-cliente": 1 };
  var P = Storage.prototype, g = P.getItem, s = P.setItem, r = P.removeItem;
  function k(x){ return (this === window.localStorage && K[x]) ? x + "-prueba" : x; }
  P.getItem = function(x){ return g.call(this, k.call(this, x)); };
  P.setItem = function(x, v){ if (this === window.localStorage && x === "dlx-chat-nombre" && v && String(v).indexOf("🧪") !== 0) v = "🧪 " + v; return s.call(this, k.call(this, x), v); };
  P.removeItem = function(x){ return r.call(this, k.call(this, x)); };
  function barra(){
    if (document.getElementById("dlxPrueba")) return;
    var b = document.createElement("div"); b.id = "dlxPrueba";
    b.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:2147483600;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;padding:6px 10px;background:#f59e0b;color:#1c1300;font:800 13px system-ui,sans-serif;box-shadow:0 4px 14px -6px #000a";
    b.innerHTML = "🧪 MODO PRUEBA COMO CLIENTE" + (app ? " · 📲 App" : " · 🌐 Página") + ' <a href="prueba-cliente.html" style="color:#1c1300;background:#ffffff88;padding:3px 10px;border-radius:8px;text-decoration:none">⚙️ Cambiar</a> <a href="prueba-cliente.html#salir" style="color:#fff;background:#1c1300;padding:3px 10px;border-radius:8px;text-decoration:none">✕ Salir</a>';
    document.body.appendChild(b); document.documentElement.style.scrollPaddingTop = "40px"; document.body.style.paddingTop = "34px";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", barra); else barra();
})();
