/* © 2026 DALACELL STORE — Mejoras de la administración: buscador general y menú corto en el celular.
   Solo lee los datos para buscar; no guarda ni cambia nada. */
(function(){
  if (window.__dlxAdmM) return; window.__dlxAdmM = 1;
  var $ = function(id){ return document.getElementById(id); };
  var esc = function(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
  var norm = function(s){ return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
  var money = function(n){ try { return window.__acH.money(n); } catch (_) { return "₡" + Math.round(n || 0).toLocaleString("es-CR"); } };
  var tel = function(t){ var d = String(t || "").replace(/\D/g, "").slice(-8); return d.length === 8 ? d.slice(0,4) + "-" + d.slice(4) : ""; };
  function saldo(c){ var t = 0, p = 0; (c.compras || []).forEach(function(x){ t += (+x.c || 1) * (+x.p || 0); }); (c.abonos || []).forEach(function(x){ p += +x.m || 0; }); return t - p; }

  /* ---------- Menú corto: 5 secciones + "Más" ---------- */
  var PRINC = /^(Facturación|Cobros|Pedidos|Clientes|Panel)$/;
  function menuCorto(){
    var nav = document.querySelector(".atabs"); if (!nav || nav.dataset.corto) return; nav.dataset.corto = 1;
    var arma = function(){
      [].forEach.call(nav.querySelectorAll("a"), function(a){ var t = (a.querySelector(".tl") || a).textContent.trim();
        a.classList.toggle("ext", !PRINC.test(t) && a.getAttribute("aria-current") !== "page"); });
      var b = nav.querySelector(".masbtn");
      if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "masbtn"; b.innerHTML = "<i>⋯</i><span>Más</span>";
        b.onclick = function(){ nav.classList.toggle("abierto"); b.querySelector("span").textContent = nav.classList.contains("abierto") ? "Menos" : "Más"; }; }
      nav.appendChild(b); nav.classList.add("corto");
    };
    arma(); new MutationObserver(function(m){ if (m.some(function(x){ return x.type === "attributes"; })) arma(); }).observe(nav, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    setTimeout(arma, 1500); /* el "Chat equipo" se agrega después */
  }

  /* ---------- Buscador general ---------- */
  function abrirCliente(c){
    try { cerrar(); window.__acH.setCur(c); if (location.hash) history.replaceState(null, "", location.pathname + location.search); window.__acVista();
      window.__acH.renderList(); window.__acH.renderEditor(); var l = $("layout"); if (l) l.classList.add("editing"); window.scrollTo(0, 0); } catch (_) {}
  }
  function abrirPedido(p){
    cerrar(); location.hash = "#pedidos";
    setTimeout(function(){ var q = $("pdQ"); if (q) { q.value = p.num || p.n || ""; q.dispatchEvent(new Event("input", { bubbles: true })); q.scrollIntoView({ block: "center" }); } }, 250);
  }
  function buscar(q){
    var DB = window.__acDB && window.__acDB(), R = $("gbR"); if (!R) return;
    if (!DB) { R.innerHTML = '<p class="vacio">Abriendo los datos… intente en un momento.</p>'; return; }
    var w = norm(q).trim(); if (w.length < 2) { R.innerHTML = '<p class="vacio">Escriba un nombre, teléfono, código o número de pedido.</p>'; return; }
    var pals = w.split(/\s+/), ok = function(t){ t = norm(t); return pals.every(function(x){ return t.indexOf(x) >= 0; }); };
    var cl = (DB.clientes || []).filter(function(c){ return ok([c.n, c.nc, c.tel, c.code, c.ref].join(" ")); }).slice(0, 25);
    var pd = (DB.pedidos || []).filter(function(p){ return ok([p.num, p.n, p.tel, p.d, p.nE ? "entrega " + p.nE : ""].join(" ")); }).slice(0, 15);
    var h = "";
    if (cl.length) h += "<h6>👤 Clientes (" + cl.length + ")</h6>" + cl.map(function(c, i){ var s = saldo(c);
      return '<button type="button" data-c="' + i + '"><i>👤</i><span><b>' + esc(c.n || "Sin nombre") + '</b><small>' + esc([c.nc && c.nc !== c.n ? c.nc : "", tel(c.tel), c.code].filter(Boolean).join(" · ")) + '</small></span><em style="color:' + (s > 0 ? "#B45309" : "#16A34A") + '">' + (s > 0 ? money(s) : "Al día") + "</em></button>"; }).join("");
    if (pd.length) h += "<h6>🛒 Pedidos (" + pd.length + ")</h6>" + pd.map(function(p, i){ var e = p.ment && p.ment.est === "entregado" ? "✅ Entregado" : p.est === "pendiente" ? "🕓 Pendiente" : p.est === "completado" ? "✔️ Completado" : esc(p.est || "");
      return '<button type="button" data-p="' + i + '"><i>🛒</i><span><b>' + esc(p.num || "") + " · " + esc(p.n || "") + '</b><small>' + e + " · " + esc(String(p.d || "").split("\n")[0].slice(0, 60)) + '</small></span><em>' + (p.monto ? money(p.monto) : "") + "</em></button>"; }).join("");
    h += '<h6>💵 Préstamos</h6><button type="button" data-pr="1"><i>🔒</i><span><b>Buscar en Préstamos</b><small>Le pide su clave, como siempre</small></span></button>';
    if (!cl.length && !pd.length) h = '<p class="vacio">No encontré clientes ni pedidos con «' + esc(q) + '».</p>' + h;
    R.innerHTML = h;
    R.onclick = function(e){ var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.c) abrirCliente(cl[+b.dataset.c]); else if (b.dataset.p) abrirPedido(pd[+b.dataset.p]); else if (b.dataset.pr) { cerrar(); location.hash = "#prestamos"; } };
  }
  function cerrar(){ var g = $("gbBg"); if (g) g.remove(); }
  function abrir(){
    cerrar(); var g = document.createElement("div"); g.id = "gbBg";
    g.innerHTML = '<div id="gbBox" role="dialog" aria-label="Buscar en todo"><header><span>🔎</span><input id="gbQ" type="search" placeholder="Nombre, teléfono, código o N° de pedido" autocomplete="off"><button type="button" id="gbX">Cerrar</button></header><div id="gbR"></div></div>';
    document.body.appendChild(g); g.onclick = function(e){ if (e.target === g) cerrar(); }; $("gbX").onclick = cerrar;
    var t; $("gbQ").oninput = function(){ clearTimeout(t); var v = this.value; t = setTimeout(function(){ buscar(v); }, 120); };
    buscar(""); setTimeout(function(){ $("gbQ").focus(); }, 30);
  }
  function botonBuscar(){
    var nav = document.querySelector(".atabs"); if (!nav || $("gbBtn")) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "gbBtn"; b.innerHTML = "🔎 <span>Buscar cliente, teléfono o pedido…</span><b>TODO</b>";
    b.onclick = abrir; nav.parentNode.insertBefore(b, nav);
  }
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") cerrar(); if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); abrir(); } });
  function iniciar(){ botonBuscar(); menuCorto(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
