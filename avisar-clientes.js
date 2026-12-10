/* DALACELL STORE · 📣 Avisar a los clientes (Administrador → Facturación → 📣 Avisar clientes).
   Tres formas: 1) aviso que sale en la tienda, 2) mensaje por el Chat de la tienda a todos los que han escrito,
   3) WhatsApp uno por uno con el mensaje listo (usted toca enviar en cada uno). Solo el dueño.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  var g = function(i){ return document.getElementById(i); };
  var esc = function(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ls = function(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } };
  var TIENDA = "https://tiendadalacell.github.io/catalogo.html";
  var BASE = "🆕 ¡Hola! En DALACELL STORE subimos productos nuevos: belleza, juguetes, ropa, hogar, muebles, relojes y más.\nVéalos aquí: " + TIENDA + "\nCualquier consulta, con gusto le ayudamos por este medio. 💜";
  function texto(){ return ls("dalacell-aviso-texto") || BASE; }
  function tel8(t){ var d = String(t || "").replace(/\D/g, ""); return d.length >= 8 ? d.slice(-8) : ""; }
  function huella(t){ var h = 0; t = String(t); for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return String(h >>> 0); }
  function enviados(){ try { return JSON.parse(ls("dalacell-aviso-wa-" + huella(texto())) || "{}") || {}; } catch (_) { return {}; } }
  function marcar(t){ var e = enviados(); e[t] = Date.now(); ls("dalacell-aviso-wa-" + huella(texto()), JSON.stringify(e)); }
  function clientes(){
    var D = null; try { D = window.__acDB && __acDB(); } catch (_) {}
    var L = (D && D.clientes) || [], vistos = {}, R = [];
    L.forEach(function(c){ var t = tel8(c.tel); if (!t || vistos[t]) return; vistos[t] = 1; R.push({ n: String(c.n || "Cliente").trim(), t: t }); });
    return R.sort(function(a, b){ return a.n.localeCompare(b.n, "es"); });
  }
  var CSS = "#avBg{position:fixed;inset:0;background:#0009;z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:16px}" +
    "#avBg .m{background:var(--card,#fff);color:var(--ink,#111);border-radius:18px;max-width:760px;width:100%;padding:18px;display:grid;gap:14px;box-shadow:0 20px 60px #0006}" +
    "#avBg h2{margin:0;font-size:1.25rem}#avBg h3{margin:0;font-size:1.05rem}#avBg textarea{width:100%;min-height:120px;font:inherit;padding:10px;border-radius:12px;border:1px solid #ccc;box-sizing:border-box}" +
    "#avBg .bx{border:1px solid #7c3aed44;background:#7c3aed0d;border-radius:14px;padding:12px;display:grid;gap:8px}" +
    "#avBg .fl{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#avBg .mut{color:#6b7280;font-size:.9rem;margin:0}" +
    "#avBg .ls{max-height:360px;overflow:auto;display:grid;gap:6px}#avBg .ci{display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:10px;background:#00000008}" +
    "#avBg .ci b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#avBg .ci.ok{opacity:.55}#avBg .wa{background:#16a34a;color:#fff;border:0;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer;min-height:40px}";
  window.__avHoja = function(){
    if (!g("avCss")) { var s = document.createElement("style"); s.id = "avCss"; s.textContent = CSS; document.head.appendChild(s); }
    var bg = g("avBg"); if (!bg) { bg = document.createElement("div"); bg.id = "avBg"; bg.onclick = function(e){ if (e.target === bg) bg.remove(); }; document.body.appendChild(bg); }
    var C = clientes(), E = enviados(), hechos = C.filter(function(c){ return E[c.t]; }).length;
    bg.innerHTML = '<div class="m" role="dialog" aria-modal="true"><div class="fl"><h2 style="flex:1">📣 Avisar a los clientes</h2><button type="button" class="btn ghost" id="avX">✕</button></div>' +
      '<label><b>Mensaje</b><textarea id="avT" maxlength="900">' + esc(texto()) + '</textarea></label>' +
      '<div class="bx"><h3>🏪 1. Aviso en la tienda</h3><p class="mut">Sale abajo en la página de la tienda y del catálogo a cada persona que entre, hasta que lo cierre.</p>' +
        '<div class="fl"><button type="button" class="btn main" id="avOn">✅ Poner el aviso en la tienda</button><button type="button" class="btn ghost" id="avOff">Quitar el aviso</button><span class="mut" id="avEst"></span></div></div>' +
      '<div class="bx"><h3>💬 2. Chat de la tienda</h3><p class="mut">Le manda el mensaje a cada cliente que tiene conversación en el Chat de clientes.</p>' +
        '<div class="fl"><a class="btn main" id="avChat" href="chat-clientes.html#aviso">💬 Abrir el chat y mandar a todos</a></div></div>' +
      '<div class="bx"><h3>📲 3. WhatsApp uno por uno</h3><p class="mut">' + C.length + ' clientes con teléfono · <b id="avCnt">' + hechos + '</b> ya enviados. Toque 📲 en cada uno: se abre WhatsApp con el mensaje y usted toca enviar.</p>' +
        '<div class="fl"><button type="button" class="wa" id="avSig">📲 Siguiente sin enviar</button><input type="search" id="avQ" placeholder="🔎 Buscar cliente" style="flex:1;min-width:160px"></div>' +
        '<div class="ls" id="avL"></div></div></div>';
    function lista(){
      var q = (g("avQ").value || "").toLowerCase(), E = enviados();
      g("avL").innerHTML = C.filter(function(c){ return !q || c.n.toLowerCase().indexOf(q) >= 0 || c.t.indexOf(q) >= 0; }).map(function(c){
        return '<div class="ci' + (E[c.t] ? " ok" : "") + '"><b>' + esc(c.n) + '</b><small class="mut">' + c.t.slice(0, 4) + "-" + c.t.slice(4) + '</small>' + (E[c.t] ? "✅" : "") + '<button type="button" class="wa" data-avt="' + c.t + '">📲</button></div>';
      }).join("") || '<p class="mut">No hay clientes con teléfono.</p>';
      g("avCnt").textContent = C.filter(function(c){ return E[c.t]; }).length;
    }
    function mandar(t){ var m = g("avT").value.trim(); if (!m) { alert("Escriba el mensaje."); return; } ls("dalacell-aviso-texto", m);
      window.open("https://wa.me/506" + t + "?text=" + encodeURIComponent(m), "_blank"); marcar(t); lista(); }
    g("avX").onclick = function(){ bg.remove(); };
    g("avT").onchange = function(){ ls("dalacell-aviso-texto", g("avT").value.trim()); lista(); };
    g("avQ").oninput = lista;
    g("avL").onclick = function(e){ var b = e.target.closest("[data-avt]"); if (b) mandar(b.dataset.avt); };
    g("avSig").onclick = function(){ var E = enviados(), c = C.find(function(x){ return !E[x.t]; }); if (!c) { alert("✅ Ya se le envió a todos."); return; } mandar(c.t); };
    g("avChat").onclick = function(){ ls("dalacell-aviso-texto", g("avT").value.trim()); };
    function poner(on){
      if (!(window.GHPUB && GHPUB.tok())) { try { GHPUB.config(); } catch (_) {} return; }
      var m = g("avT").value.trim(); if (on && !m) { alert("Escriba el mensaje."); return; } ls("dalacell-aviso-texto", m);
      var a = { on: !!on, id: Date.now(), titulo: "🆕 ¡Productos nuevos!", t: m.split("\n")[0].replace(/\s*Véalos aquí:\s*\S+/i, "").replace(/^🆕\s*/, "").trim(), desde: new Date().toISOString() };
      g("avEst").textContent = "Guardando…";
      GHPUB.put("aviso-tienda.json", JSON.stringify(a, null, 1), on ? "Aviso en la tienda: productos nuevos" : "Se quitó el aviso de la tienda")
        .then(function(){ g("avEst").textContent = on ? "✅ Listo: en 1 o 2 minutos sale en la tienda." : "✅ Aviso quitado."; })
        .catch(function(e){ g("avEst").textContent = (e && e.txt) || "No se pudo guardar. Revise el internet."; });
    }
    g("avOn").onclick = function(){ poner(true); }; g("avOff").onclick = function(){ poner(false); };
    fetch("aviso-tienda.json?_=" + Date.now(), { cache: "no-store" }).then(function(r){ return r.ok ? r.json() : null; }).then(function(a){ g("avEst").textContent = a && a.on ? "🟢 El aviso está puesto." : "⚪ Sin aviso en la tienda."; }).catch(function(){});
    lista(); bg.hidden = false;
  };
})();
