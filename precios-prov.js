/* DALACELL STORE · 💲 Lo que cobra el proveedor. PRIVADO: solo en el programa del dueño.
   La letra que trae cada foto (D, F, G…) se cambia por el precio de la lista del proveedor.
   Los precios se guardan cifrados con sus cuentas (DB.listaPrecios). NUNCA se escriben en este archivo ni en la tienda.
   © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados. */
(function(){
  "use strict";
  if (window.SUB) return; /* los subadministradores no ven precios de proveedores */
  var LET = {}, LET2 = {}, P = null, NOM = { n: "Lista normal", x: "Lista exclusiva" };
  var esc = function(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var col = function(n){ return "₡" + Math.round(n).toLocaleString("es-CR").replace(/\u00a0|\s|,/g, "."); };
  function DBx(){ try { return window.__acDB && window.__acDB(); } catch (_) { return null; } }
  function LP(){ var D = DBx(); return (D && D.listaPrecios) || { prov: [], n: {}, x: {} }; }
  /* Lista propia de un proveedor (sus letras valen distinto que en las otras) */
  function propia(n){ var p = LP().propias || {}; return p[String(n || "").toUpperCase()] || null; }
  function listo(){ return P || (P = fetch("letras-fotos.json", { cache: "no-cache" }).then(function(r){ return r.ok ? r.json() : {}; }).then(function(d){ LET = d.l || {}; LET2 = d.l2 || {}; }).catch(function(){ P = null; })); }
  /* 🍒 = exclusiva. 🎅 en ropa, bolsos y accesorios = exclusiva. Lo demás = normal. El dueño lo puede cambiar por producto */
  var CALZADO = /tenis|tacos|sandalia|crocs|zapat|calzado/i;
  function leer(txt){ var o = {}; String(txt || "").split(/\n+/).forEach(function(f){ var m = /^\s*([A-Za-zÑñ])\s*[-–:= ]?\s*(\d{1,3})[.,\s]?(\d{3})\s*x?\s*$/.exec(f); if (m) o[m[1].toUpperCase()] = +(m[2] + m[3]); }); return o; }
  /* Lista propia tal como viene en WhatsApp: "A:1mil", "B:1500", "C:1,500", "D: 2 mil", y también "30oz / Valor ₡1,000" o "Medias ₡1,000" */
  function leerPropia(txt){ var o = {}, esp = [];
    var num = function(a, mil){ var n = +String(a).replace(/[.,\s]/g, ""); if (mil && n < 1000) n *= 1000; return n >= 500 && n < 10000000 ? n : 0; };
    var nom = function(t){ return String(t).replace(/valor/i, "").replace(/[^0-9A-Za-zÁÉÍÓÚáéíóúÑñ ]+/g, " ").replace(/^\s*A\s*(?=\d)/i, "").replace(/(\d+)\s*oz/i, "$1 OZ").replace(/\s+/g, " ").trim().toUpperCase(); };
    String(txt || "").split(/\n+/).forEach(function(f){ var m = /^\s*([A-Za-zÑñ])\s*[-–:=]?\s*(\d{1,3}(?:[.,\s]?\d{3})?)\s*(mil)?\s*x?\s*$/i.exec(f), n;
      if (m) { n = num(m[2], m[3]); if (n) o[m[1].toUpperCase()] = n; esp = []; return; }
      m = /^(.*?)[₡¢]\s*(\d{1,3}(?:[.,\s]?\d{3})?)\s*(mil)?/i.exec(f);
      if (m) { n = num(m[2], m[3]); var t = nom(m[1]); if (n) (t ? [t] : esp).forEach(function(k){ o[k] = n; }); esp = []; return; }
      n = nom(f); if (n && n.length <= 14) esp.push(n); });
    return o; }
  /* k2 = 1: letra que le pone el 2.º proveedor, si es distinta */
  function de(id, cat, k2, prov){ var D = DBx(), m = (D && D.letraProd && D.letraProd[id]) || {}, a = String(k2 === 1 && LET2[id] || LET[id] || "").split("|"), l = m.l || a[0]; if (!l) return null;
    var e = a[1], t = m.t || (e === "c" || (e === "s" && !CALZADO.test(cat || "")) ? "x" : "n"), mm = /^(\d)x(.)$/i.exec(l), q = mm ? +mm[1] : 1, k = (mm ? mm[2] : l).toUpperCase(), L = LP(), pr = propia(prov);
    if (pr) { if (pr[String(l).toUpperCase()] || !mm) { k = String(l).toUpperCase(); q = 1; } return { l: l, k: k, q: q, t: "p", nom: "Lista de " + String(prov).toUpperCase(), p: pr[k] || 0, otra: 0 }; }
    return { l: l, k: k, q: q, t: t, p: L[t][k] || 0, otra: L[t === "x" ? "n" : "x"][k] || 0 }; }
  function lleva(n){ return !!propia(n) || LP().prov.some(function(x){ return x.toUpperCase() === String(n).toUpperCase(); }); }
  function linea(r){ return !r ? "No pude leer la letra de esta foto" : !r.p ? "Letra <b>" + esc(r.l) + "</b>: no está en la lista del proveedor" : (r.q > 1 ? r.q + " unidades por ese precio · " : "") + nomLetra(r) + " · " + esc(r.nom || NOM[r.t]); }
  function nomLetra(r){ return (/^[A-ZÑ]+$/.test(r.k) && (r.k.length === 1 || r.k === "XXX") ? "Letra " : "") + esc(r.k); }
  function html(id, cat, pvs){ if (!DBx()) return ""; css();
    var L = (pvs || []).map(function(n, k){ return { n: n, r: de(id, cat, k, n) }; }).filter(function(x){ return lleva(x.n); }); if (!L.length) return "";
    if ((pvs || []).length === L.length && L.every(function(x){ return JSON.stringify(x.r) === JSON.stringify(L[0].r); })) L = [{ n: "", r: L[0].r }];
    return L.map(function(x){ var r = x.r;
      return r && r.p ? '<div class="ppr"><small>🔒 A usted le cuesta' + (x.n ? " con " + esc(x.n) : "") + "</small><b>" + col(r.p) + "</b><span>" + linea(r) + "</span></div>" : '<div class="ppr sin">🔒 ' + (x.n ? esc(x.n) + ": " : "") + linea(r) + "</div>"; }).join(""); }
  function css(){ if (document.getElementById("pprCss")) return; var s = document.createElement("style"); s.id = "pprCss";
    s.textContent = ".ppr{margin-top:8px;padding:8px 12px;border-radius:12px;background:#facc1518;border:1px solid #facc1577;color:#fef9c3}.ppr small{display:block;font-size:12px;color:#fde68a}.ppr>b{display:block;font-size:26px;line-height:1.15;color:#fff}.ppr>span{font-size:12.5px;color:#fde68a}.ppr.sin>b{display:inline;font-size:15px}.ppr.sin{color:#fecaca;background:#7f1d1d33;border-color:#f8717166;font-size:13.5px}" +
      "#lprBg{position:fixed;inset:0;z-index:86;display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;place-items:center;padding:12px;background:#000b}#lprBg .m{width:min(1080px,100%);height:94vh;box-sizing:border-box;min-width:0;display:flex;flex-direction:column;background:#140a24;border:1px solid #7c3aed77;border-radius:20px;padding:16px;color:#f3e8ff;font-family:system-ui,sans-serif}" +
      "#lprBg h2{margin:0;font-size:21px;flex:1}#lprBg .f{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}#lprBg button{min-height:42px;border:1px solid #7c3aed;border-radius:12px;background:#2a1748;color:#f3e8ff;font:700 14px system-ui;padding:0 14px;cursor:pointer}#lprBg button.on{background:#7c3aed;color:#fff}" +
      "#lprBg input{flex:1;min-width:170px;min-height:42px;border-radius:12px;border:1px solid #ffffff33;background:#0b0612;color:#fff;padding:0 12px;font:16px system-ui}#lprBg .c{flex:1;overflow:auto;margin-top:12px}" +
      "#lprBg .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}#lprBg .k{background:#ffffff0d;border:1px solid #ffffff1a;border-radius:14px;overflow:hidden}#lprBg .k img{display:block;width:100%;height:190px;object-fit:contain;background:#fff}#lprBg .k div{padding:8px 10px 10px}#lprBg .k b{display:block;font-size:21px;color:#fff}#lprBg .k small{display:block;color:#c4b5fd;font-size:12.5px}#lprBg .k .no{font-size:14px;color:#fecaca}" +
      "#lprBg .ls{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}#lprBg .ls section{background:#ffffff0a;border:1px solid #ffffff1a;border-radius:16px;padding:12px}#lprBg h3{margin:0 0 8px;font-size:16px}#lprBg .pr{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}#lprBg .pr span{display:flex;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:10px;background:#ffffff0f;font-size:14px}#lprBg .pr b{color:#facc15}" +
      "#lprBg .chips{display:flex;gap:6px;overflow:auto;padding:2px 0;margin-top:10px;flex:none}#lprBg .chips button{min-width:42px;padding:0 10px;flex:none}@media(max-width:600px){#lprBg .g{grid-template-columns:1fr 1fr}#lprBg .m{padding:12px}}";
    document.head.appendChild(s); }
  function conPrecio(){ var L = LP(); return L.prov.concat(Object.keys(L.propias || {}).filter(function(n){ return !L.prov.some(function(x){ return x.toUpperCase() === n; }); })); }
  /* si el proveedor no está en su lista de proveedores, se agrega con su WhatsApp */
  function agregarProv(n, tel){ var l = []; try { l = JSON.parse(localStorage.getItem("dalacell-proveedores") || "[]") || []; } catch (_) {} var x = l.find(function(p){ return String(p.n).toUpperCase() === n; }); if (x) { if (tel) x.tel = tel; } else l.push({ n: n, tel: tel || "", web: "" }); try { localStorage.setItem("dalacell-proveedores", JSON.stringify(l)); } catch (_) {} }
  function provs(){ try { return window.__acH.fPVs().map(function(p){ return p.n; }); } catch (_) { return []; } }
  async function guardar(f){ var D = DBx(); D.listaPrecios = Object.assign({ prov: [], n: {}, x: {} }, D.listaPrecios); f(D.listaPrecios); try { await window.__acH.saveDraft(); await window.__acH.guardarNube(true); } catch (_) {} }
  function hoja(){ if (!DBx()) return; css(); var L = LP(), CP = conPrecio(), v = CP.length ? "fotos" : "lista", pv = CP[0] || "", q = "", le = "", max = 60;
    var bg = document.createElement("div"); bg.id = "lprBg"; bg.innerHTML = '<div class="m"></div>'; document.body.appendChild(bg); var M = bg.firstChild;
    function pinta(){ var Q = window.DLX_QLT, T = Q.productos().filter(function(x){ return Q.proveedoresDe(x.id).some(function(n){ return n.toUpperCase() === pv.toUpperCase(); }); }).map(function(x){ var ix = Q.proveedoresDe(x.id).map(function(n){ return n.toUpperCase(); }).indexOf(pv.toUpperCase()); return { x: x, r: de(x.id, x.cat, ix, pv) }; }), ls = {};
      T.forEach(function(t){ if (t.r) ls[t.r.k] = (ls[t.r.k] || 0) + 1; });
      var V = T.filter(function(t){ return (!le || t.r && t.r.k === le) && (!q || (t.x.n + " " + t.x.cat).toLowerCase().indexOf(q.toLowerCase()) >= 0); });
      M.innerHTML = '<div style="display:flex;align-items:center;gap:8px"><h2>💲 Lista de precios de proveedores</h2><button type="button" data-x>✕</button></div><small style="color:#c4b5fd;margin-top:4px">🔒 Solo usted ve estos precios. No salen en la tienda ni en la app de clientes.</small>' +
        '<div class="f">' + conPrecio().map(function(n){ return '<button type="button" data-pv="' + esc(n) + '" class="' + (v === "fotos" && n === pv ? "on" : "") + '">🤝 ' + esc(n) + "</button>"; }).join("") + '<button type="button" data-lista class="' + (v === "lista" ? "on" : "") + '">📋 Las listas</button></div>' +
        (v === "lista" ? '<div class="c"><div class="ls">' + ["n", "x"].map(function(t){ return "<section><h3>" + (t === "n" ? "🔥 " : "🥳 ") + NOM[t] + '</h3><div class="pr">' + Object.keys(L[t]).map(function(k){ return "<span><b>" + k + "</b>" + col(L[t][k]) + "</span>"; }).join("") + '</div><button type="button" style="margin-top:10px" data-pegar="' + t + '">📋 Pegar lista nueva de WhatsApp</button></section>'; }).join("") + '</div><section style="margin-top:14px"><h3>🤝 ¿Qué proveedores usan estas listas?</h3><div class="f">' + provs().filter(function(n){ return !propia(n); }).map(function(n){ var si = lleva(n); return '<button type="button" data-usa="' + esc(n) + '" class="' + (si ? "on" : "") + '">' + (si ? "✅ " : "") + esc(n) + "</button>"; }).join("") + '</div></section><div class="ls" style="margin-top:14px">' + Object.keys(L.propias || {}).map(function(n){ var p = L.propias[n]; return '<section><h3>⭐ Lista de ' + esc(n) + '</h3><div class="pr">' + Object.keys(p).map(function(k){ return "<span" + (k.length > 1 ? ' style="grid-column:span 2"' : "") + "><b>" + esc(k) + "</b>" + col(p[k]) + "</span>"; }).join("") + '</div><button type="button" style="margin-top:10px" data-propia="' + esc(n) + '">📋 Pegar lista nueva de WhatsApp</button></section>'; }).join("") + '<section><h3>➕ Otro proveedor con su propia lista</h3><p style="margin:0;color:#c4b5fd;font-size:13.5px">Para el que cobra otros precios con las mismas letras.</p><button type="button" style="margin-top:10px" data-propia="">➕ Agregar</button></section></div></div>'
          : '<div class="f"><input type="search" placeholder="Buscar en ' + esc(pv) + '" value="' + esc(q) + '"></div><div class="chips"><button type="button" data-l="" class="' + (le ? "" : "on") + '">Todas</button>' + Object.keys(ls).sort(function(a, b){ return a.localeCompare(b, "es"); }).map(function(k){ return '<button type="button" data-l="' + k + '" class="' + (k === le ? "on" : "") + '">' + k + "</button>"; }).join("") + "</div>" +
            '<div class="c">' + (T.length ? '<small style="color:#c4b5fd;display:block;margin-bottom:8px">' + V.length.toLocaleString("es-CR") + " fotos</small>" : '<p>Todavía no hay fotos de ' + esc(pv) + ". Cuando las suba, aquí salen con su precio.</p>") + '<div class="g">' + V.slice(0, max).map(function(t){ var r = t.r;
              return '<div class="k"><img loading="lazy" src="' + esc(t.x.img) + '" alt=""><div>' + (r && r.p ? "<b>" + col(r.p) + "</b>" : '<b class="no">' + (r ? "Letra " + esc(r.l) + " sin precio" : "Sin letra") + "</b>") + "<small>" + (r && r.p ? (r.q > 1 ? r.q + " unidades · " : "") + nomLetra(r) + (r.nom ? "" : " · " + (r.t === "x" ? "Exclusiva" : "Normal")) : "") + "</small><small>" + esc(t.x.n) + "</small></div></div>"; }).join("") + "</div>" + (V.length > max ? '<div class="f"><button type="button" data-mas>Ver más</button></div>' : "") + "</div>"); }
    bg.onclick = function(e){ if (e.target === bg) return bg.remove(); var b = e.target.closest("button"); if (!b) return; var d = b.dataset;
      if ("x" in d) return bg.remove(); if (d.pv) { pv = d.pv; v = "fotos"; q = ""; le = ""; max = 60; } else if ("lista" in d) v = "lista"; else if ("l" in d) { le = d.l; max = 60; } else if ("mas" in d) max += 60;
      else if (d.pegar) return pegar(d.pegar);
      else if ("propia" in d) return pegarPropia(d.propia, b.parentNode);
      else if (d.usa) { b.disabled = true; b.textContent = "Guardando…"; guardar(function(l){ l.prov = lleva(d.usa) ? l.prov.filter(function(n){ return n.toUpperCase() !== d.usa.toUpperCase(); }) : l.prov.concat([d.usa]); }).then(function(){ L = LP(); if (!lleva(pv)) pv = conPrecio()[0] || ""; pinta(); }); return; }
      pinta(); };
    bg.oninput = function(e){ if (e.target.type !== "search") return; q = e.target.value; max = 60; pinta(); var i = bg.querySelector("input"); i.focus(); i.setSelectionRange(q.length, q.length); };
    function pegar(t){ var s = bg.querySelector('[data-pegar="' + t + '"]').parentNode; s.innerHTML = "<h3>" + NOM[t] + '</h3><textarea rows="12" style="width:100%;box-sizing:border-box;border-radius:12px;background:#0b0612;color:#fff;border:1px solid #ffffff33;padding:10px;font:15px system-ui" placeholder="A-1.000&#10;B-2.000…"></textarea><p></p><button type="button" class="on">💾 Guardar lista</button>';
      s.querySelector("button").onclick = async function(e){ e.stopPropagation(); var o = leer(s.querySelector("textarea").value), n = Object.keys(o).length; if (n < 3) { s.querySelector("p").textContent = "No encontré los precios. Pegue la lista tal como viene en WhatsApp."; return; }
        e.target.disabled = true; e.target.textContent = "Guardando…"; await guardar(function(l){ l[t] = o; }); L = LP(); pinta(); }; }
    function pegarPropia(n, s){ var ES = "width:100%;box-sizing:border-box;margin-bottom:8px";
      s.innerHTML = "<h3>⭐ " + (n ? "Lista de " + esc(n) : "Proveedor con su propia lista") + "</h3>" + (n ? "" : '<input type="text" data-n placeholder="Nombre del proveedor" style="' + ES + '"><input type="tel" data-t placeholder="WhatsApp (8 números)" style="' + ES + '">') +
        '<textarea rows="12" style="width:100%;box-sizing:border-box;border-radius:12px;background:#0b0612;color:#fff;border:1px solid #ffffff33;padding:10px;font:15px system-ui" placeholder="A:1mil&#10;B:2mil&#10;C:1500…"></textarea><p></p><button type="button" class="on">💾 Guardar lista</button>';
      s.querySelector("button").onclick = async function(e){ e.stopPropagation(); var no = function(t){ s.querySelector("p").textContent = t; }, N = n || s.querySelector("[data-n]").value.trim().toUpperCase(), te = n ? "" : s.querySelector("[data-t]").value.replace(/\D/g, "").slice(-8), o = leerPropia(s.querySelector("textarea").value);
        if (!N) return no("Escriba el nombre del proveedor."); if (Object.keys(o).length < 3) return no("No encontré los precios. Pegue la lista tal como viene en WhatsApp.");
        e.target.disabled = true; e.target.textContent = "Guardando…"; if (!n) agregarProv(N, te ? te.slice(0, 4) + "-" + te.slice(4) : "");
        await guardar(function(l){ l.propias = Object.assign({}, l.propias); var ant = l.propias[N] || {}, z = {}; Object.keys(ant).forEach(function(k){ if (k.length > 1) z[k] = ant[k]; }); l.propias[N] = Object.assign({}, o, Object.assign(z, o)); l.prov = l.prov.filter(function(x){ return x.toUpperCase() !== N; }); });
        L = LP(); pinta(); }; }
    M.innerHTML = "<p>Cargando…</p>"; Promise.all([listo(), window.DLX_QLT.cargar()]).then(pinta); }
  window.DLX_PRECIO = { de: de, html: html, lleva: lleva, listo: listo, leer: leer, leerPropia: leerPropia, hoja: hoja };
})();
