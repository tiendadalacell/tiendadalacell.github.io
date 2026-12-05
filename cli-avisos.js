/* DALACELL · Aviso de mensajes nuevos de CLIENTES en las páginas del dueño.
   Usa la sesión de "Chat de clientes" de este aparato (solo el dueño la tiene). Toque el aviso para ir al chat.
   © 2026 DALACELL. Todos los derechos reservados. */
(function(){
  if (/chat-clientes\.html/.test(location.pathname) || window.__dlxCliAv) return; window.__dlxCliAv = 1;
  var URL0 = "https://kerqjontlqwzfjljfenv.supabase.co", KEY = "sb_publishable_MeFKcXxdnC792YfsMZgDjA_HxLoD7NS";
  var SK = "sb-kerqjontlqwzfjljfenv-auth-token", antes = -1, timer = 0;
  function S(){ return window.SUPA && SUPA.url ? SUPA : { url: URL0, key: KEY }; }
  function ses(){ try { return JSON.parse(localStorage.getItem(SK) || "null"); } catch (_) { return null; } }
  function token(){
    var s = ses(); if (!s || !s.access_token) return Promise.resolve("");
    if (s.expires_at && s.expires_at * 1000 > Date.now() + 60000) return Promise.resolve(s.access_token);
    if (!s.refresh_token) return Promise.resolve("");
    return fetch(S().url + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: S().key, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: s.refresh_token }) })
      .then(function(r){ return r.ok ? r.json() : null; }).then(function(n){
        if (!n || !n.access_token) return "";
        if (!n.expires_at && n.expires_in) n.expires_at = Math.floor(Date.now() / 1000) + n.expires_in;
        try { localStorage.setItem(SK, JSON.stringify(n)); } catch (_) {}
        return n.access_token;
      }).catch(function(){ return ""; });
  }
  var st = document.createElement("style");
  st.textContent = "#dlxCliAv{position:fixed;right:16px;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:9992;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 32px);padding:10px 14px;border:0;border-radius:999px;background:linear-gradient(135deg,#16a34a,#22c55e);color:#fff;font:800 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 28px -8px #16a34acc;animation:dlxCa 1.6s infinite}#dlxCliAv[hidden]{display:none}#dlxCliAv small{display:block;font-weight:600;font-size:12px;opacity:.9;max-width:220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@keyframes dlxCa{0%{box-shadow:0 0 0 0 #22c55e99}70%{box-shadow:0 0 0 14px #22c55e00}100%{box-shadow:0 0 0 0 #22c55e00}}";
  document.head.appendChild(st);
  var b = document.createElement("button"); b.type = "button"; b.id = "dlxCliAv"; b.hidden = true; b.setAttribute("aria-live", "polite");
  b.onclick = function(){ location.href = "chat-clientes.html"; };
  function pon(){ if (!document.getElementById("dlxCliAv")) document.body.appendChild(b); }
  if (document.body) pon(); else document.addEventListener("DOMContentLoaded", pon);
  function sonar(){ try { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; var c = new A(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.setValueAtTime(.15, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .35); o.start(); o.stop(c.currentTime + .36); } catch (_) {} }
  function revisar(){
    return token().then(function(t){
      if (!t) return;
      return fetch(S().url + "/rest/v1/chat_tienda?select=id,nombre,texto&de=eq.cliente&visto=eq.false&order=id.desc&limit=50", { headers: { apikey: S().key, Authorization: "Bearer " + t } })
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
            try { if (window.Notification && Notification.permission === "granted") { var no = new Notification("💬 " + q + " · DALACELL", { body: tx.slice(0, 120), icon: "icono-v2-192.png", tag: "dlx-cli" }); no.onclick = function(){ window.focus(); location.href = "chat-clientes.html"; }; } } catch (_) {}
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
