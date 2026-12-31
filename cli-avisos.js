/* DALACELL STORE · Aviso de mensajes nuevos de CLIENTES en las páginas del dueño.
   Usa la sesión de "Chat de clientes" de este aparato (solo el dueño la tiene). Toque el aviso para ir al chat.
   © 2026 DALACELL STORE. Todos los derechos reservados. */
(function(){
  if (window.__dlxCliAv) return; var enChat = /chat-clientes\.html/.test(location.pathname), enProv = /proveedores-app\.html/.test(location.pathname); window.__dlxCliAv = 1;
  var URL0 = "https://kerqjontlqwzfjljfenv.supabase.co", KEY = "sb_publishable_MeFKcXxdnC792YfsMZgDjA_HxLoD7NS";
  var SK = "sb-kerqjontlqwzfjljfenv-auth-token", antes = -1, timer = 0;
  function S(){ return window.SUPA && SUPA.url ? SUPA : { url: URL0, key: KEY }; }
  function ses(){ try { return JSON.parse(localStorage.getItem(SK) || "null"); } catch (_) { return null; } }
  /* La sesión la maneja SIEMPRE la librería oficial (así no se gastan dos veces la misma llave de renovación
     y no se cierra la sesión del dueño en las otras páginas). */
  var cli = null, cargando = null;
  function lib(){ if (window.supabase && supabase.createClient) return Promise.resolve(true); if (cargando) return cargando;
    cargando = new Promise(function(ok){ var sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js"; sc.onload = function(){ ok(true); }; sc.onerror = function(){ cargando = null; ok(false); }; document.head.appendChild(sc); });
    return cargando; }
  function token(){
    var s = ses(); if (!s || !s.access_token) return Promise.resolve("");
    if (s.expires_at && s.expires_at * 1000 > Date.now() + 60000) return Promise.resolve(s.access_token);
    return lib().then(function(ok){ if (!ok) return "";
      if (!cli) cli = supabase.createClient(S().url, S().key);
      return cli.auth.getSession().then(function(r){ var x = r && r.data && r.data.session; return x ? x.access_token : ""; });
    }).catch(function(){ return ""; });
  }
  window.DLX_SB_TOKEN = token;
  var st = document.createElement("style");
  st.textContent = "#dlxCliAv{position:fixed;right:16px;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:9992;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 32px);padding:10px 14px;border:0;border-radius:999px;background:linear-gradient(135deg,#16a34a,#22c55e);color:#fff;font:800 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 28px -8px #16a34acc;animation:dlxCa 1.6s infinite}#dlxCliAv[hidden],#dlxPrAv[hidden]{display:none}#dlxPrAv{position:fixed;right:16px;bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:9992;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 32px);padding:10px 14px;border:0;border-radius:999px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;font:800 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 28px -8px #2563ebcc}#dlxPrAv small{display:block;font-weight:600;font-size:12px;opacity:.9;max-width:220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#dlxCliAv small{display:block;font-weight:600;font-size:12px;opacity:.9;max-width:220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@keyframes dlxCa{0%{box-shadow:0 0 0 0 #22c55e99}70%{box-shadow:0 0 0 14px #22c55e00}100%{box-shadow:0 0 0 0 #22c55e00}}";
  document.head.appendChild(st);
  var b = document.createElement("button"); b.type = "button"; b.id = "dlxCliAv"; b.hidden = true; b.setAttribute("aria-live", "polite");
  b.onclick = function(){ location.href = "chat-clientes.html"; };
  var bp = document.createElement("button"); bp.type = "button"; bp.id = "dlxPrAv"; bp.hidden = true; bp.onclick = function(){ location.href = "proveedores-app.html"; };
  var antesP = -1, EST = { lo_tengo: "✅ lo tiene", no_tengo: "❌ no lo tiene", listo: "📦 ya está listo" };
  function pon(){ if (!enChat && !document.getElementById("dlxCliAv")) document.body.appendChild(b); if (!enProv && !document.getElementById("dlxPrAv")) document.body.appendChild(bp); }
  if (document.body) pon(); else document.addEventListener("DOMContentLoaded", pon);
  function sonar(){ try { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; var c = new A(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.setValueAtTime(.15, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .35); o.start(); o.stop(c.currentTime + .36); } catch (_) {} }
  function revisar(){
    return token().then(function(t){
      if (!t) return;
      if (!enProv) fetch(S().url + "/rest/v1/pedidos_prov?select=id,producto,estado,listo_para,prov&visto_dueno=eq.false&order=actualizado.desc&limit=30", { headers: { apikey: S().key, Authorization: "Bearer " + t } })
        .then(function(r){ return r.ok ? r.json() : null; }).then(function(l){ if (!l) return; var n = l.length; if (!n) { bp.hidden = true; antesP = 0; return; }
          var u = l[0], w = ""; try { w = u.listo_para ? " · " + new Date(u.listo_para).toLocaleString("es-CR", { weekday: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : ""; } catch (_) {}
          bp.innerHTML = "📦 <span>" + n + " respuesta" + (n === 1 ? "" : "s") + " de proveedores<small></small></span>"; bp.querySelector("small").textContent = u.producto + ": " + (EST[u.estado] || u.estado) + w; bp.hidden = false;
          if (antesP >= 0 && n > antesP) { try { navigator.vibrate && navigator.vibrate([100, 60, 100]); } catch (_) {} sonar(); try { if (window.Notification && Notification.permission === "granted") { var no = new Notification("📦 Respuesta de proveedor · DALACELL STORE", { body: u.producto + ": " + (EST[u.estado] || u.estado) + w, icon: "icono-v2-192.png", tag: "dlx-prov" }); no.onclick = function(){ window.focus(); location.href = "proveedores-app.html"; }; } } catch (_) {} }
          antesP = n; }).catch(function(){});
      if (enChat) return;
      return fetch(S().url + "/rest/v1/chat_tienda?select=id,nombre,texto&de=eq.cliente&visto=eq.false&texto=not.like.%5B%5BFP%3A*&order=id.desc&limit=50", { headers: { apikey: S().key, Authorization: "Bearer " + t } })
        .then(function(r){ return r.ok ? r.json() : null; }).then(function(l){
          if (!l) return; var n = l.length;
          if (!n) { b.hidden = true; antes = 0; return; }
          var u = l[0], q = (u.nombre || "Cliente").replace(/^🧪\s*/, "🧪 "), tx = String(u.texto || "").replace(/\s*\[\[DLX:[\s\S]*?\]\]\s*/g, " ").trim();
          b.innerHTML = "💬 <span>" + n + " mensaje" + (n === 1 ? "" : "s") + " de clientes<small></small></span>";
          b.querySelector("small").textContent = q + ": " + tx;
          b.hidden = false;
          if (antes >= 0 && n > antes) {
            try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch (_) {}
            sonar();
            try { if (window.Notification && Notification.permission === "granted") { var no = new Notification("💬 " + q + " · DALACELL STORE", { body: tx.slice(0, 120), icon: "icono-v2-192.png", tag: "dlx-cli" }); no.onclick = function(){ window.focus(); location.href = "chat-clientes.html"; }; } } catch (_) {}
          }
          antes = n;
        });
    }).catch(function(){});
  }
  function ciclo(){ clearTimeout(timer); timer = setTimeout(function(){ revisar().then(ciclo, ciclo); }, document.hidden ? 90000 : 25000); }
  document.addEventListener("visibilitychange", function(){ if (!document.hidden) revisar(); });
  if (window.Notification && Notification.permission === "default") document.addEventListener("click", function p(){ document.removeEventListener("click", p, true); try { Notification.requestPermission(); } catch (_) {} }, true);
  revisar().then(ciclo, ciclo);
})();
