/* © 2026 DALACELL STORE — Mejoras de la administración: buscador general, menú corto, resumen del día, botón «+» y Deshacer al borrar.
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

  /* ---------- Resumen del día ---------- */
  var hoyISO = function(){ var d = new Date(Date.now() - 6 * 36e5); return d.toISOString().slice(0, 10); }; /* hora de Costa Rica */
  function diasDesde(f){ return f ? Math.floor((Date.parse(hoyISO()) - Date.parse(f)) / 864e5) : 0; }
  function resumen(){
    var DB = window.__acDB && window.__acDB(), nav = document.querySelector(".atabs"); if (!DB || !nav) return;
    var box = $("rdBox"); if (!box) { box = document.createElement("div"); box.id = "rdBox"; nav.parentNode.insertBefore(box, nav); }
    var h = hoyISO(), cob = 0, nab = 0, ven = 0, atr = 0, sinp = 0, efe = 0, tra = 0;
    (DB.clientes || []).forEach(function(c){ var s = saldo(c);
      (c.abonos || []).forEach(function(a){ if (a.f === h) { cob += +a.m || 0; nab++; if (/sinpe/i.test(a.fp || "")) sinp += +a.m || 0; else if (/efect/i.test(a.fp || "")) efe += +a.m || 0; else if (/transf/i.test(a.fp || "")) tra += +a.m || 0; } });
      (c.compras || []).forEach(function(x){ if (x.f === h) ven += (+x.c || 1) * (+x.p || 0); });
      if (s > 0) { var u = (c.abonos || []).concat(c.compras || []).map(function(x){ return x.f; }).filter(Boolean).sort().pop(); if (u && diasDesde(u) > 30) atr++; } });
    var P = DB.pedidos || [], pen = P.filter(function(p){ return p.est === "pendiente"; }).length,
        cam = P.filter(function(p){ return p.ment && p.ment.est === "camino"; }).length,
        ent = P.filter(function(p){ return p.ment && p.ment.est === "entregado" && String(p.ment.fe || "").slice(0, 10) === h; }).length;
    var fecha = new Date(h + "T12:00:00").toLocaleDateString("es-CR", { weekday: "long", day: "numeric", month: "long" });
    var pr = null; try { var cb = $("cobros"), cp = $("cPrest"); if (cb && !cb.hidden && cp && !cp.hidden && window.__prHoyDatos) pr = window.__prHoyDatos(); } catch (_) {}
    var kc = pr ? "dlx-rd-cerrado-pr" : "dlx-rd-cerrado2", cerrado = !pr; try { var gv = localStorage.getItem(kc); if (gv === "1") cerrado = true; else if (gv === "0") cerrado = false; } catch (_) {}
    box.className = cerrado ? "min" : "";
    box.innerHTML = '<div class="rdh"><b>📅 ' + (pr ? "Préstamos hoy, " : "Hoy, ") + esc(fecha) + '</b><button type="button" id="rdT">' + (cerrado ? "Ver ▾" : "Ocultar ▴") + "</button></div>" +
      '<div class="rdg">' + (pr ?
      '<a href="#" data-pr="abonar" class="ok"><small>💵 Cobrado hoy</small><b>' + money(pr.cob) + "</b><em>" + pr.nab + " abono" + (pr.nab === 1 ? "" : "s") + (pr.sin || pr.efe || pr.tra ? " · SINPE " + money(pr.sin) + " · Efectivo " + money(pr.efe) + (pr.tra ? " · Transferencia " + money(pr.tra) : "") : "") + "</em></a>" +
      '<a href="#" data-pr="todos"><small>🤝 Prestado hoy</small><b>' + money(pr.pres) + "</b><em>" + pr.nNue + " préstamo" + (pr.nNue === 1 ? "" : "s") + " nuevo" + (pr.nNue === 1 ? "" : "s") + "</em></a>" +
      '<a href="#" data-pr="avisar-hoy"' + (pr.toca ? ' class="hot' + (window.__prAlAb === "hoy" ? " on" : "") + '"' : "") + '><small>⏰ Les toca pagar hoy</small><b>' + pr.toca + "</b><em>" + (pr.toca ? money(pr.tocaM) + (window.__prAlAb === "hoy" ? " · ▴ toque para ocultar" : " · 👆 toque para ver quiénes") : "mañana " + pr.man) + "</em></a>" +
      '<a href="#" data-pr="avisar-ven"' + (pr.atr ? ' class="mal' + (window.__prAlAb === "ven" ? " on" : "") + '"' : "") + '><small>🔴 Préstamos atrasados</small><b>' + pr.atr + "</b><em>" + money(pr.atrM) + (pr.atr ? (window.__prAlAb === "ven" ? " · ▴ toque para ocultar" : " · 👆 toque para ver quiénes") : " vencido") + "</em></a></div>" :
      '<a href="#pagos" class="ok"><small>💵 Cobrado hoy</small><b>' + money(cob) + "</b><em>" + nab + " abono" + (nab === 1 ? "" : "s") + (sinp || efe || tra ? " · SINPE " + money(sinp) + " · Efectivo " + money(efe) + (tra ? " · Transferencia " + money(tra) : "") : "") + "</em></a>" +
      '<a href="#" data-rd="fac"><small>🧾 Vendido hoy</small><b>' + money(ven) + "</b><em>en facturas</em></a>" +
      '<a href="#pedidos"' + (pen ? ' class="hot"' : "") + '><small>🛒 Pedidos pendientes</small><b>' + pen + "</b><em>" + (cam ? "🛵 " + cam + " en camino" : "ninguno en camino") + (ent ? " · ✅ " + ent + " entregado" + (ent === 1 ? "" : "s") + " hoy" : "") + "</em></a>" +
      '<a href="#" data-rd="atr"' + (atr ? ' class="mal"' : "") + '><small>🔴 Cuentas atrasadas</small><b>' + atr + "</b><em>más de 30 días sin abonar</em></a></div>");
    $("rdT").onclick = function(){ var c = !box.classList.contains("min"); box.classList.toggle("min", c); this.textContent = c ? "Ver ▾" : "Ocultar ▴"; try { localStorage.setItem(kc, c ? "1" : "0"); } catch (_) {} };
    box.querySelectorAll("[data-pr]").forEach(function(a){ a.onclick = function(e){ e.preventDefault(); try { window.__prIr(a.dataset.pr); } catch (_) {} }; });
    box.querySelectorAll("[data-rd]").forEach(function(a){ a.onclick = function(e){ e.preventDefault(); irFacturas(a.dataset.rd === "atr" ? "at" : ""); }; });
  }
  function irFacturas(fil){
    try { window.__acH.setCur(null); } catch (_) {}
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    try { window.__acVista(); window.__acH.renderList(); window.__acH.renderEditor(); var l = $("layout"); if (l) l.classList.remove("editing"); } catch (_) {}
    if (fil) setTimeout(function(){ var b = document.querySelector('[data-ff="' + fil + '"]'); if (b && b.getAttribute("aria-pressed") !== "true") b.click(); var t = document.querySelector(".ftbl"); if (t) t.scrollIntoView({ block: "start" }); }, 150);
  }

  /* ---------- Botón "+" ---------- */
  function fab(){
    if ($("fabB")) return;
    var w = document.createElement("div"); w.id = "fabW";
    w.innerHTML = '<div id="fabM" hidden><button type="button" data-f="fac">🧾 <span>Nueva factura</span></button><button type="button" data-f="abo">💵 <span>Registrar abono</span></button>' +
      '<button type="button" data-f="ped">🛒 <span>Registrar pedido</span></button><button type="button" data-f="men">🛵 <span>Entregas de mensajeros</span></button><button type="button" data-f="bus">🔎 <span>Buscar</span></button>' +
      '<button type="button" data-t="mgfB">🧮 <span>Calculadora</span></button><button type="button" data-t="dlxAtras">← <span>Atrás</span></button><button type="button" data-t="nubeChip">☁️ <span>Nube</span></button><button type="button" data-t="driveChip">📁 <span>Copias en Drive</span></button></div>' +
      '<button type="button" id="fabB" aria-label="Agregar">+</button>';
    document.body.appendChild(w);
    var M = $("fabM"), B = $("fabB"), tog = function(v){ M.hidden = !v; B.classList.toggle("on", v); };
    /* Los botones flotantes van dentro del "+" para que no tapen los montos (30/12/2026) */
    var st = document.createElement("style");
    st.textContent = "body:not(.locked):has(#fabB) :is(#mgfB,#dlxAtras,#nubeChip,#driveChip){display:none!important}" +
      "html #fabM{max-height:calc(100dvh - 110px);overflow-y:auto}html #fabM button[hidden]{display:none}" +
      "#fabW.aviso:after{content:'';position:absolute;right:0;bottom:44px;width:14px;height:14px;border-radius:50%;background:#F59E0B;border:2px solid #fff;pointer-events:none}";
    document.head.appendChild(st);
    var pend = function(){ w.classList.toggle("aviso", ["nubeChip","driveChip"].some(function(id){ var i = document.querySelector("#" + id + " i"); return !!i && !/34, 197, 94|22c55e/i.test(i.style.background); })); };
    setInterval(pend, 2000);
    B.onclick = function(){ M.querySelectorAll("[data-t]").forEach(function(x){ x.hidden = !$(x.dataset.t); }); tog(M.hidden); };
    document.addEventListener("click", function(e){ if (!M.hidden && !e.target.closest("#fabW")) tog(false); });
    M.onclick = function(e){ var t = e.target.closest("[data-t]");
      if (t) { e.stopPropagation(); tog(false); var o = $(t.dataset.t); if (o) o.click(); return; }
      var b = e.target.closest("[data-f]"); if (!b) return; tog(false); var k = b.dataset.f;
      if (k === "fac") { irFacturas(""); setTimeout(function(){ var n = $("newC"); if (n) n.click(); }, 200); }
      else if (k === "abo") { abrir(); setTimeout(function(){ var r = $("gbR"); if (r) r.innerHTML = '<p class="vacio">💵 Escriba el nombre o teléfono del cliente para abrir su cuenta y anotar el abono.</p>'; }, 60); }
      else if (k === "ped") { location.hash = "#pedidos"; setTimeout(function(){ var n = $("pdNew"); if (n) n.click(); }, 300); }
      else if (k === "men") { location.hash = "#pedidos"; setTimeout(function(){ var n = $("pdInfB"); if (n) n.click(); }, 300); }
      else if (k === "bus") abrir(); };
  }

  /* ---------- Deshacer al borrar ---------- */
  var snap = null, snapT = 0, vigila = 0;
  function tamano(DB){ var n = 0; (DB.clientes || []).forEach(function(c){ n += 1 + (c.compras || []).length + (c.abonos || []).length; }); n += (DB.pedidos || []).length; ((DB.prest && DB.prest.lista) || []).forEach(function(p){ n += 1 + (p.ab || []).length; }); (DB.gastos || []).forEach(function(){ n++; }); return n; }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("button,a"); if (!b || b.closest("#dlxUndo")) return;
    var t = (b.textContent || "") + " " + (b.title || "") + " " + (b.getAttribute("aria-label") || "") + " " + (b.dataset.a || "") + " " + (b.dataset.coa || "");
    if (!/🗑|borrar|eliminar|quitar/i.test(t)) return;
    var DB = window.__acDB && window.__acDB(); if (!DB) return;
    try { if (!snap || Date.now() - snapT > 4000) { snap = JSON.stringify(DB); snapT = Date.now(); } } catch (_) { return; }
    var antes = tamano(DB), ini = Date.now(); clearInterval(vigila);
    vigila = setInterval(function(){ var D = window.__acDB && window.__acDB(); if (!D) return;
      if (tamano(D) < antes) { clearInterval(vigila); ofrecer(snap); snap = null; }
      else if (Date.now() - ini > 90000) { clearInterval(vigila); snap = null; } }, 700);
  }, true);
  function ofrecer(s){
    var u = $("dlxUndo"); if (u) u.remove(); u = document.createElement("div"); u.id = "dlxUndo";
    u.innerHTML = '<span>🗑 Se borró.</span><button type="button">↩ Deshacer</button><i></i>'; document.body.appendChild(u);
    var fin = setTimeout(function(){ u.remove(); }, 12000);
    u.querySelector("button").onclick = function(){ clearTimeout(fin);
      try { var DB = window.__acDB(), o = JSON.parse(s); Object.keys(DB).forEach(function(k){ delete DB[k]; }); Object.keys(o).forEach(function(k){ DB[k] = o[k]; });
        var H = window.__acH; try { H.setCur(null); } catch (_) {} H.saveDraft(); try { window.__acVista(); H.renderList(); H.renderEditor(); } catch (_) {} try { H.guardarNube(true); } catch (_) {}
        u.innerHTML = "<span>✅ Listo, se recuperó.</span>"; setTimeout(function(){ u.remove(); }, 2500);
      } catch (_) { u.innerHTML = "<span>No se pudo deshacer. Use 🛟 Recuperar en Herramientas.</span>"; setTimeout(function(){ u.remove(); }, 4000); } };
  }
  function iniciar(){ botonBuscar(); menuCorto(); fab();
    var t = setInterval(function(){ if (window.__acDB && window.__acDB()) { clearInterval(t); resumen(); } }, 800);
    setInterval(function(){ if (!document.hidden) resumen(); }, 30000); window.addEventListener("hashchange", function(){ setTimeout(resumen, 100); });
    window.__dlxResumen = function(){ try { resumen(); } catch (_) {} };
    var ob = new MutationObserver(function(){ setTimeout(window.__dlxResumen, 50); });
    var w = setInterval(function(){ var cp = $("cPrest"), cb = $("cobros"); if (cp && cb) { clearInterval(w); ob.observe(cp, { attributes: true, attributeFilter: ["hidden"] }); ob.observe(cb, { attributes: true, attributeFilter: ["hidden"] }); } }, 500); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
