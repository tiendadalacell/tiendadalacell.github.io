/* DALACELL STORE · ✨ Precio sugerido. PRIVADO: solo en el programa del dueño.
   Costo del proveedor (precios-prov.js) + la ganancia que él escoge = precio de venta que él aprueba.
   Se guarda cifrado con sus cuentas: DB.pvta {id: precio} y DB.pcos {id: costo escrito a mano}. 0 = quitado.
   NUNCA se escribe en tienda-productos.js: en la tienda sigue saliendo "Consultar precio".
   © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados. */
(function(){
  "use strict";
  if (window.SUB) return;
  var esc = function(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var mil = function(v){ return Math.round(v).toLocaleString("en-US"); }, col = function(v){ return (v < 0 ? "−" : "") + "₡" + mil(Math.abs(v)); };
  var num = function(t){ return +String(t).replace(/\D/g, "").slice(0, 9) || 0; };
  var nrm = function(t){ return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
  function D(){ try { return window.__acDB && window.__acDB(); } catch (_) { return null; } }
  function precio(id){ var d = D(); return +((d && d.pvta) || {})[id] || 0; }
  function sug(c, g){ return c > 0 ? Math.ceil(c / (1 - g / 100) / 500) * 500 : 0; }
  /* Si lo tienen dos proveedores con distinto precio, se usa el más alto para no perder ganancia */
  function costo(x){ var P = window.DLX_PRECIO, m = null; window.DLX_QLT.proveedoresDe(x.id).forEach(function(n, k){ if (!P.lleva(n)) return; var r = P.de(x.id, x.cat, k, n); if (r && r.p && (!m || r.p > m.c)) m = { c: r.p, t: n + " · " + (r.k.length === 1 ? "letra " : "") + r.k + (r.q > 1 ? " · " + r.q + " unidades por ese costo" : "") }; });
    if (m) return m; var d = D(), c = +((d && d.pcos) || {})[x.id] || 0; return { c: c, t: c ? "Costo escrito por usted" : "Sin costo: escríbalo usted", mano: 1 }; }
  /* Para ¿Quién lo tiene? */
  function linea(id){ var p = precio(id); return p ? '<div style="margin-top:8px;padding:8px 12px;border-radius:12px;background:#22c55e1f;border:1px solid #22c55e88;color:#bbf7d0"><small style="display:block;font-size:12px">🏷️ Su precio de venta (solo usted lo ve)</small><b style="font-size:26px;line-height:1.15;color:#fff">' + col(p) + "</b></div>" : ""; }
  var CSS = "body.psOn .toast{z-index:99997!important}#psBg{position:fixed;inset:0;z-index:99990;background:#0b0710;color:#f3e8ff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif}#psBg *{box-sizing:border-box}#psBg button,#psBg input,#psBg select{font:600 16px Inter,system-ui,sans-serif}#psBg :focus-visible{outline:3px solid #fde68a;outline-offset:2px}" +
    "#psBg .ph{display:flex;align-items:center;gap:12px;padding:calc(12px + env(safe-area-inset-top,0px)) 20px 12px;background:linear-gradient(90deg,#4c1d95,#7c3aed)}#psBg h2{flex:1;margin:0;font-size:1.25rem;color:#fff}" +
    "#psBg .b{min-height:44px;border:1px solid #6d28d9;background:#1b1030;color:#e9d5ff;border-radius:12px;padding:8px 16px;cursor:pointer}#psBg .b.m,#psBg .b[aria-pressed=true]{background:#7c3aed;border-color:#a855f7;color:#fff}#psBg .b:disabled{opacity:.45;cursor:default}#psBg [hidden]{display:none!important}" +
    "#psBg .fi{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:14px;padding:14px 20px 10px;align-items:end}#psBg .c{display:flex;flex-direction:column;gap:5px;font-size:14px;color:#c4b5fd;font-weight:600;text-transform:none;letter-spacing:0;margin:0;min-width:0}#psBg .fi select,#psBg .fi input{width:100%;min-height:46px;border-radius:12px;border:1px solid #4c2d7d;background:#150b24;color:#fff;padding:8px 12px;margin:0}#psBg .gs{display:flex;gap:6px}#psBg .gs .b{padding:8px 13px}" +
    "#psBg .n{padding:4px 20px 10px;color:#c4b5fd;font-size:15px}#psL{flex:1;min-height:0;overflow:auto;padding:0 20px 16px}" +
    "#psL .r{display:grid;grid-template-columns:34px 84px minmax(0,1fr) 150px 170px 130px;gap:16px;align-items:center;background:#150b24;border:2px solid #2e1a4d;border-radius:14px;padding:10px 14px;margin-bottom:10px}#psL .r.on{border-color:#a855f7;background:#24113f}#psL img{width:84px;height:84px;object-fit:contain;background:#fff;border-radius:10px;display:block}#psL .r>input{width:26px;height:26px;margin:0;accent-color:#a855f7}" +
    "#psL .t b{display:block;font-size:16px;line-height:1.3}#psL .t small{color:#c4b5fd;font-size:13.5px}#psL .q small{display:block;color:#c4b5fd;font-size:13px;margin-bottom:4px}#psL .q b{font-size:18px}#psL .q input{width:100%;min-height:46px;border-radius:12px;border:1px solid #7c3aed;background:#0b0710;color:#fff;padding:6px 12px;font-size:19px;margin:0}#psL .q.f input{border-color:#facc15}#psL .g b{color:#86efac}#psL .g b.no{color:#c4b5fd}#psL .g b.mal{color:#fca5a5}#psL .va{text-align:center;color:#c4b5fd;padding:40px 10px}" +
    "#psBg .pf{display:flex;align-items:center;gap:12px;padding:12px 20px calc(12px + env(safe-area-inset-bottom,0px));background:#150b24;border-top:1px solid #4c2d7d}#psBg .pf span{flex:1;font-size:16px}" +
    "#psC{position:absolute;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;padding:16px}#psC .d{background:#1b1030;border:1px solid #7c3aed;border-radius:18px;padding:22px;max-width:460px;width:100%}#psC h3{margin:0 0 12px;font-size:1.25rem;color:#fff}#psC p{margin:0 0 10px;line-height:1.5}#psC .w{color:#fcd34d}#psC .z{display:flex;gap:10px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap}" +
    "@media(max-width:900px){#psBg .fi{grid-template-columns:1fr 1fr;padding:10px 12px 6px;gap:10px}#psBg .fi .w{grid-column:1/-1}#psBg .gs .b{flex:1;padding:8px 4px}#psBg .n{padding:4px 12px 8px}#psL{padding:0 12px 12px}#psL .r{grid-template-columns:28px 72px 1fr 1fr;gap:8px 10px;padding:10px}#psL img{width:72px;height:72px}#psL .t{grid-column:3/-1}#psL .q.k{grid-column:1/3}#psL .q.g{grid-column:4}#psL .q input{padding:6px 8px;font-size:17px}#psBg .pf{padding-left:12px;padding-right:12px}#psBg .ph{padding-left:12px;padding-right:12px}#psBg h2{font-size:1.1rem}}";
  var abierto = null, und = null;
  function abrir(){
    var H = window.__acH, T = [], L = [], E = {}, g = 35, max = 40; if (!D() || abierto) return;
    try { g = +localStorage.getItem("dalacell-ps-gan") || 35; } catch (_) {}
    if (!document.getElementById("psCss")) { var s = document.createElement("style"); s.id = "psCss"; s.textContent = CSS; document.head.appendChild(s); }
    var d = document.createElement("div"); d.id = "psBg"; d.tabIndex = -1; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Precio sugerido");
    d.innerHTML = '<div class="ph"><h2>✨ Precio sugerido</h2><button type="button" class="b" id="psU" hidden>↩️ Deshacer</button><button type="button" class="b" id="psX">✕ Cerrar</button></div>' +
      '<div class="fi"><label class="c">Categoría<select id="psK"></select></label><label class="c">Mostrar<select id="psM"><option value="c">Sin precio, con costo</option><option value="s">Sin precio ni costo</option><option value="p">Ya con precio</option></select></label><label class="c w">Buscar<input id="psQ" type="search" placeholder="Ej.: nike, puma, bulto"></label><div class="c w">Ganancia que quiere sacarle<div class="gs">' + [30, 35, 40, 50].map(function(v){ return '<button type="button" class="b" data-g="' + v + '">' + v + "%</button>"; }).join("") + "</div></div></div>" +
      '<div class="n" id="psN" aria-live="polite">Cargando…</div><div id="psL"></div><div class="pf"><span id="psF" aria-live="polite"></span><button type="button" class="b" id="psT">Marcar los que se ven</button><button type="button" class="b m" id="psA" disabled>Aprobar</button></div><div id="psC" hidden><div class="d" id="psD"></div></div>';
    document.body.appendChild(d); document.body.classList.add("psOn"); abierto = d; var ov = document.body.style.overflow; document.body.style.overflow = "hidden"; d.focus();
    var $ = function(i){ return d.querySelector("#" + i); };
    var de = function(x){ return E[x.id] || (E[x.id] = { on: false, p: null, c: null }); };
    var cos = function(x){ var o = de(x); return o.c != null && x.k.mano ? o.c : x.k.c; };
    /* lo que escribió él; si no, el que ya tenía; si no, el sugerido */
    var pre = function(x){ var o = de(x); return o.p != null ? o.p : $("psM").value === "p" ? precio(x.id) : sug(cos(x), g); };
    function gana(x){ var p = pre(x), c = cos(x); return p && c ? '<b class="' + (p < c ? "mal" : "") + '">' + col(p - c) + "</b>" : '<b class="no">—</b>'; }
    function fila(x){ var o = de(x), p = pre(x), c = cos(x); return '<div class="r' + (o.on ? " on" : "") + '" data-id="' + esc(x.id) + '"><input type="checkbox" aria-label="Aprobar ' + esc(x.n) + '"' + (o.on ? " checked" : "") + '><img src="' + esc(x.img) + '" alt="" loading="lazy"><div class="t"><b>' + esc(x.n) + "</b><small>" + esc(x.k.t) + '</small></div><div class="q k' + (x.k.mano ? " f" : "") + '"><small>🔒 Le cuesta</small>' + (x.k.mano ? '<input data-c inputmode="numeric" aria-label="Costo" placeholder="₡ Costo" value="' + (c ? mil(c) : "") + '">' : "<b>" + col(c) + "</b>") + '</div><div class="q"><small>Precio de venta</small><input data-p inputmode="numeric" aria-label="Precio de venta" placeholder="₡ Precio" value="' + (p ? mil(p) : "") + '"></div><div class="q g"><small>Usted gana</small>' + gana(x) + "</div></div>"; }
    function filtra(){ var k = $("psK").value, m = $("psM").value, W = nrm($("psQ").value).split(/\s+/).filter(Boolean);
      L = T.filter(function(x){ var ya = precio(x.id) > 0; if (k && x.cat !== k || (m === "p") !== ya) return false; if (!ya && x.p > 0) return false; if (m === "c" && !x.k.c || m === "s" && x.k.c) return false; var t = nrm(x.n + " " + x.k.t); return W.every(function(w){ return t.indexOf(w) >= 0; }); }); }
    function pinta(){ $("psL").innerHTML = L.length ? L.slice(0, max).map(fila).join("") + (L.length > max ? '<button type="button" class="b" id="psMas" style="width:100%">Ver 40 más (quedan ' + mil(L.length - max) + ")</button>" : "") : '<p class="va">No hay productos con ese filtro.</p>'; cuenta(); }
    function marc(){ return T.filter(function(x){ return E[x.id] && E[x.id].on; }); }
    function cuenta(){ var n = marc().length; d.querySelectorAll("[data-g]").forEach(function(b){ b.setAttribute("aria-pressed", +b.dataset.g === g); });
      $("psN").innerHTML = "<b>" + mil(L.length) + "</b> producto" + (L.length === 1 ? "" : "s") + ". Corrija el que quiera y marque los que aprueba. 🔒 Estos precios no salen en la tienda.";
      $("psF").innerHTML = n ? "<b>" + mil(n) + "</b> marcado" + (n > 1 ? "s" : "") : ""; $("psA").disabled = !n; $("psA").textContent = n ? "Aprobar " + mil(n) + (n > 1 ? " precios" : " precio") : "Aprobar"; $("psU").hidden = !und; }
    function cambia(){ E = {}; max = 40; filtra(); $("psL").scrollTop = 0; pinta(); }
    function calc(){ T.forEach(function(x){ x.k = costo(x); }); }
    function cats(){ var v = $("psK").value, c = {}; T.forEach(function(x){ c[x.cat] = 1; }); $("psK").innerHTML = '<option value="">Todas</option>' + Object.keys(c).map(function(n){ return "<option>" + esc(n) + "</option>"; }).join(""); $("psK").value = v; }
    function cierra(){ if (marc().length && !confirm("Tiene productos marcados sin aprobar. ¿Cerrar sin guardarlos?")) return; d.remove(); document.body.classList.remove("psOn"); abierto = null; document.body.style.overflow = ov; }
    var x4 = function(id){ return T.find(function(x){ return x.id === id; }); };
    $("psK").onchange = $("psM").onchange = cambia; var qt; $("psQ").oninput = function(){ clearTimeout(qt); qt = setTimeout(cambia, 250); };
    $("psX").onclick = cierra; d.addEventListener("keydown", function(e){ if (e.key === "Escape") { e.stopPropagation(); if ($("psC").hidden) cierra(); else $("psC").hidden = true; } });
    d.addEventListener("click", function(e){ var b = e.target.closest("[data-g]"); if (b) { g = +b.dataset.g; try { localStorage.setItem("dalacell-ps-gan", g); } catch (_) {} if ($("psM").value === "p") return cuenta(); var y = $("psL").scrollTop; pinta(); $("psL").scrollTop = y; }
      if (e.target.id === "psMas") { max += 40; var z = $("psL").scrollTop; pinta(); $("psL").scrollTop = z; } });
    $("psL").addEventListener("change", function(e){ if (e.target.type !== "checkbox") return; var r = e.target.closest(".r"); de(x4(r.dataset.id)).on = e.target.checked; r.classList.toggle("on", e.target.checked); cuenta(); });
    $("psL").addEventListener("input", function(e){ var i = e.target; if (i.type === "checkbox") return; var r = i.closest(".r"), x = x4(r.dataset.id), o = de(x), v = num(i.value); i.value = v ? mil(v) : "";
      if ("c" in i.dataset) { o.c = v; if (o.p == null && $("psM").value !== "p") { var p = sug(v, g); r.querySelector("[data-p]").value = p ? mil(p) : ""; } } else o.p = v;
      o.on = $("psM").value === "p" || pre(x) > 0; r.querySelector("[type=checkbox]").checked = o.on; r.classList.toggle("on", o.on); r.querySelector(".g").innerHTML = "<small>Usted gana</small>" + gana(x); cuenta(); });
    $("psT").onclick = function(){ var V = L.slice(0, max).filter(function(x){ return pre(x) > 0; }), td = V.length && V.every(function(x){ return de(x).on; }); V.forEach(function(x){ de(x).on = !td; }); var y = $("psL").scrollTop; pinta(); $("psL").scrollTop = y; };
    async function guarda(P, C){ /* {id: valor}: guarda y dice si quedó (saveDraft devuelve todo atrás si se cancela la clave) */
      var B = D(); B.pvta = Object.assign({}, B.pvta, P); B.pcos = Object.assign({}, B.pcos, C); await H.saveDraft();
      var N = D(); return Object.keys(P).every(function(i){ return +(N.pvta || {})[i] === +P[i]; }); }
    $("psA").onclick = function(){ var S = marc(), n = S.length, quita = S.filter(function(x){ return !pre(x); }).length, mal = S.filter(function(x){ return pre(x) && cos(x) && pre(x) < cos(x); }).length;
      $("psD").innerHTML = "<h3>¿Guardar " + mil(n) + (n > 1 ? " precios?" : " precio?") + "</h3>" + (mal ? '<p class="w">⚠️ ' + mal + (mal > 1 ? " quedan" : " queda") + " por debajo de lo que le cuesta.</p>" : "") + (quita ? "<p>A " + quita + " se le quita el precio.</p>" : "") + "<p>🔒 Solo usted los ve. En la tienda sigue saliendo “Consultar precio”.</p><div class=z><button type=button class=b id=psNo>Cancelar</button><button type=button class='b m' id=psSi>Sí, guardar</button></div>";
      $("psC").hidden = false; $("psSi").focus(); $("psNo").onclick = function(){ $("psC").hidden = true; };
      $("psSi").onclick = async function(){ $("psC").hidden = true; var P = {}, C = {}, ap = {}, ac = {}, B = D(); S.forEach(function(x){ P[x.id] = pre(x); ap[x.id] = precio(x.id); if (x.k.mano && de(x).c != null) { C[x.id] = de(x).c; ac[x.id] = +((B.pcos || {})[x.id]) || 0; } });
        $("psA").disabled = true; if (!(await guarda(P, C))) { H.toast("✋ Cancelado: no se guardó ningún precio"); return cuenta(); }
        und = { P: ap, C: ac }; E = {}; calc(); filtra(); pinta(); H.toast("✅ " + mil(n) + (n > 1 ? " precios guardados" : " precio guardado") + ". No salen en la tienda."); }; };
    $("psU").onclick = async function(){ if (!und) return; var u = und, n = Object.keys(u.P).length; if (!(await guarda(u.P, u.C))) return H.toast("✋ Cancelado: no se cambió nada"); und = null; E = {}; calc(); filtra(); pinta(); H.toast("↩️ " + mil(n) + (n > 1 ? " precios volvieron" : " precio volvió") + " a como estaba" + (n > 1 ? "n" : "")); };
    Promise.all([window.DLX_PRECIO.listo(), window.DLX_QLT.cargar()]).then(function(){ T = window.DLX_QLT.productos(); calc(); cats(); filtra(); pinta(); }).catch(function(){ $("psN").textContent = "No se pudieron cargar los productos. Cierre y vuelva a intentar."; });
  }
  window.DLX_PSUG = { abrir: abrir, precio: precio, linea: linea };
  /* Desde Productos: admin-clientes.html#precio-sugerido abre esta pantalla cuando ya entró */
  if (location.hash === "#precio-sugerido") { history.replaceState(null, "", location.pathname + location.search); (function esp(n){ if (D() && !document.body.classList.contains("locked") && window.DLX_QLT && window.DLX_PRECIO) abrir(); else if (n) setTimeout(function(){ esp(n - 1); }, 400); })(300); }
})();
