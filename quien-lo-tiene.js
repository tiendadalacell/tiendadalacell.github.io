/* DALACELL STORE · 🔎 ¿Quién lo tiene? — Suba la foto que le mandó el cliente y el programa busca en las fotos
   de la tienda cuál producto es y qué proveedor (o proveedores) lo tienen. Solo para el dueño (Pedidos).
   Compara "huellas" de cada foto (forma, detalles y colores). Las huellas de las fotos de la tienda están en
   fotos-huellas.json; las fotos nuevas que todavía no tienen huella se calculan solas en este aparato.
   © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados. */
(function(root){
  "use strict";
  /* El comparador está en huella-foto.js (se carga antes) */
  if (typeof module !== "undefined" && module.exports) { module.exports = require("./huella-foto.js"); return; }
  var QLT = root.DLX_QLT, preparar = QLT.preparar, huellaDe = QLT.huellaDe, huellaFoto = QLT.huellaFoto, huellasConsulta = QLT.huellasConsulta, buscarCaptura = QLT.buscarCaptura, aTexto = QLT.aTexto, deTexto = QLT.deTexto, distancia = QLT.distancia, EXACTO = QLT.EXACTO, PARECIDO = QLT.PARECIDO;

  /* =================== Ventana "¿Quién lo tiene?" (solo en el programa) =================== */
  var esc = function(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var IDX = null, EXTRA = null, EXP = {}, LOTES = null;
  function pixeles(img, maxLado){ var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.max(w, h) / (maxLado || 1600);
    if (k > 1){ w = Math.round(w / k); h = Math.round(h / k); }
    var cv = document.createElement("canvas"); cv.width = w; cv.height = h; var x = cv.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h); return { px: x.getImageData(0, 0, w, h).data, w: w, h: h }; }
  function cargarImg(src){ return new Promise(function(ok, no){ var i = new Image(); i.onload = function(){ ok(i); }; i.onerror = function(){ no(new Error("foto")); }; i.src = src; }); }
  /* Productos: lo más nuevo de la tienda (se pide fresco, no la copia guardada) + lo que ya cargó la página + el borrador */
  var FRESCO = null, CAJA = "dalacell-quien-v1";
  function deCaja(f){ return !root.caches ? Promise.resolve(null) : caches.open(CAJA).then(function(c){ return c.match(f); }).then(function(r){ return r ? r.text() : null; }).catch(function(){ return null; }); }
  function deRed(f){ return fetch(f + "?fresco=" + Date.now(), { cache: "no-store" }).then(function(r){ if (!r.ok) throw 0; return r.text(); })
    .then(function(t){ if (root.caches) caches.open(CAJA).then(function(c){ return c.put(f, new Response(t)); }).catch(function(){}); return t; }); }
  /* copia guardada; si no hay, internet */
  function texto(f){ return deCaja(f).then(function(t){ return t || deRed(f).catch(function(){ return ""; }); }); }
  function ponerFresco(t){ if (!t) return; var W = {}; new Function("window", t)(W); FRESCO = W.CATALOGO_TODO || W.CATALOGO || FRESCO; }
  function ponerIndice(t){ if (!t) return; var j = JSON.parse(t), f = j.f || {}, al = j.a || {}, N = {}; Object.keys(f).forEach(function(k){ try { N[k] = IDX && IDX[k] && IDX[k].s === f[k] ? IDX[k] : deTexto(f[k]); N[k].s = f[k]; } catch (_) {} });
    /* otras fotos del mismo producto (las mandó otro proveedor o venían repetidas): también lo encuentran */
    Object.keys(al).forEach(function(k){ try { if (N[k]) N[k].alt = al[k].map(deTexto); } catch (_) {} }); IDX = N; }
  function ponerLotes(t){ if (!t) return; var d = JSON.parse(t); LOTES = (d.lotes || []).concat(d.tambien || []); }
  var PF = null, PI = null, PL = null;
  function traerFresco(){ if (FRESCO) return Promise.resolve(); return PF || (PF = texto("tienda-productos.js").then(ponerFresco).catch(function(){}).then(function(){ PF = null; })); }
  function productos(){ var L = [], vis = {};
    [FRESCO, root.CATALOGO_TODO || root.CATALOGO, root.BORRADOR && root.BORRADOR.C].forEach(function(C){ (C || []).forEach(function(c){ (c.items || []).forEach(function(i){
      if (i.img && String(i.n || "").trim() && !vis[i.id]) { vis[i.id] = 1; L.push({ id: i.id, n: i.n, cat: c.cat, img: i.img, p: +i.p || 0, d: i.d || "" }); } }); }); });
    return L; }
  function llave(p){ return /^data:/.test(p.img) ? "id:" + p.id : String(p.img).split("?")[0]; }
  function leerExtra(){ if (EXTRA) return EXTRA; try { EXTRA = JSON.parse(localStorage.getItem("dalacell-huellas-extra") || "{}") || {}; } catch (_) { EXTRA = {}; } return EXTRA; }
  function guardarExtra(){ try { localStorage.setItem("dalacell-huellas-extra", JSON.stringify(EXTRA || {})); } catch (_) {} }
  function cargarIndice(){ if (IDX) return Promise.resolve(IDX); return PI || (PI = texto("fotos-huellas.json").then(ponerIndice).catch(function(){}).then(function(){ PI = null; IDX = IDX || {}; return IDX; })); }
  function cargarLotes(){ if (LOTES) return Promise.resolve(LOTES); return PL || (PL = texto("lotes-fotos.json").then(ponerLotes).catch(function(){}).then(function(){ PL = null; LOTES = LOTES || []; return LOTES; })); }
  /* 👥 Misma teni con otra foto (otro proveedor): grupos de productos iguales, revisados a ojo. Sin nombres de proveedor. */
  var IGU = null, PG = null;
  function ponerIguales(t){ if (!t) return; var d = JSON.parse(t), M = {}; (d.g || []).forEach(function(g){ g.forEach(function(id){ M[id] = g; }); }); IGU = M; }
  function cargarIguales(){ if (IGU) return Promise.resolve(IGU); return PG || (PG = texto("tenis-iguales.json").then(ponerIguales).catch(function(){}).then(function(){ PG = null; return IGU || {}; })); }
  /* Otros proveedores que tienen la misma, del más barato al más caro. Solo con los precios privados del dueño. */
  function otrosDe(p, pv, porHuella){ var X = root.DLX_PRECIO, g = (IGU || {})[p.id], L = []; if (!X || !g) return L; var ya = pv.map(function(n){ return String(n).toUpperCase(); }), P = {}; productos().forEach(function(q){ P[q.id] = q; });
    g.forEach(function(id){ var q = P[id]; if (id === p.id || !q) return; proveedoresDe(id, porHuella || {}).forEach(function(n, k){ if (ya.indexOf(String(n).toUpperCase()) >= 0) return; var r = X.lleva(n) ? X.de(id, q.cat, k, n) : null; L.push({ q: q, v: n, l: r ? r.l : "", c: r && r.p || 0 }); }); });
    return L.sort(function(a, b){ return (a.c || 1e9) - (b.c || 1e9); }); }
  function sha(t){ return crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)).then(function(b){ return Array.prototype.map.call(new Uint8Array(b), function(x){ return x.toString(16).padStart(2, "0"); }).join(""); }); }
  function listaPVs(){ var H = root.__acH || {}; try { return H.fPVs ? H.fPVs() : []; } catch (_) { return []; } }
  /* Proveedores de un producto: primero lo que usted ligó (privado); si no, el lote de fotos en que vino */
  function proveedoresDe(id, porHuella){ var D = root.__acDB ? root.__acDB() : null, m = (D && D.prodProv) || {};
    if (!D) { try { m = JSON.parse(localStorage.getItem("dalacell-prodprov") || "{}") || {}; } catch (_) { m = {}; } }
    var r = m[id] || {}, L = [r.pv, r.pv2].filter(Boolean);
    if (!L.length) (LOTES || []).forEach(function(l){ if (l.h && (l.ids || []).indexOf(id) >= 0 && porHuella[l.h]) L.push(porHuella[l.h]); });
    var vis = {}; return L.filter(function(n){ var k = String(n).toUpperCase(); if (vis[k]) return false; vis[k] = 1; return true; }); }
  /* Fotos de la tienda que todavía no tienen huella: se calculan aquí una vez y quedan guardadas */
  function completar(P, aviso){ var E = leerExtra(), falta = P.filter(function(p){ var k = llave(p); return !IDX[k] && !E[k]; }), hechas = 0;
    if (!falta.length) return Promise.resolve();
    var una = function(i){ if (i >= falta.length) { guardarExtra(); return Promise.resolve(); }
      aviso("Preparando fotos nuevas de la tienda… " + (i + 1) + " de " + falta.length);
      return cargarImg(falta[i].img).then(function(im){ var q = pixeles(im, 1600); E[llave(falta[i])] = aTexto(huellaFoto(q.px, q.w, q.h)); hechas++; if (hechas % 20 === 0) guardarExtra(); })
        .catch(function(){}).then(function(){ return una(i + 1); }); };
    return una(0); }

  var CSS = "#qltBg{position:fixed;inset:0;z-index:85;display:grid;place-items:center;padding:12px;background:#000b}" +
    "#qltBg .m{width:min(620px,100%);max-height:94vh;overflow:auto;background:#140a24;border:1px solid #7c3aed77;border-radius:20px;padding:16px;color:#f3e8ff;font-family:system-ui,sans-serif}" +
    "#qltBg h2{margin:0;font-size:20px;flex:1}#qltBg .x{min-height:40px;border:0;border-radius:10px;background:#ffffff1f;color:#fff;padding:0 14px;cursor:pointer;font-size:16px}" +
    "#qltBg .zona{margin-top:12px;border:2px dashed #a78bfa88;border-radius:16px;padding:18px;text-align:center;cursor:pointer;background:#ffffff08}#qltBg .zona.enc{border-color:#22c55e;background:#22c55e14}" +
    "#qltBg .zona img{max-width:100%;max-height:220px;border-radius:12px;display:block;margin:0 auto 8px}#qltBg .zona b{font-size:16px}" +
    "#qltBg label{display:flex;gap:8px;align-items:center;margin-top:12px;font-weight:700;font-size:14px}#qltBg input[type=text]{flex:1;min-height:44px;border-radius:12px;border:1px solid #ffffff33;background:#0b0612;color:#fff;padding:0 12px;font:inherit}" +
    "#qltBg .ms{min-height:20px;margin:10px 0 0;font-weight:700;color:#c4b5fd}#qltBg .res{display:grid;gap:10px;margin-top:10px}" +
    "#qltBg .it{display:flex;gap:12px;padding:10px;border-radius:14px;background:#ffffff0d;border:1px solid #ffffff1a}#qltBg .it.ex{border-color:#22c55e88;background:#22c55e12}" +
    "#qltBg .it img{width:96px;height:96px;border-radius:12px;object-fit:cover;background:#fff;flex:none;cursor:zoom-in}" +
    "#qltBg .otr{margin-top:12px;border-top:1px solid #7c3aed;padding-top:10px}#qltBg .otr>b{display:block;margin-bottom:8px}#qltBg .otr small{display:block;color:#d8ccf3;font-size:12.5px}#qltBg .fo{display:grid;grid-template-columns:64px minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:8px;border-radius:12px;background:#ffffff0d;border:1px solid #ffffff22;margin-bottom:8px}#qltBg .fo.ba{background:#14532d66;border-color:#22c55e}#qltBg .fo img{width:64px;height:64px}#qltBg .pz b{font-size:20px;white-space:nowrap}#qltBg .ba .pz small{color:#86efac;font-weight:700}#qltBg .fo button{border:0;border-radius:10px;background:#16a34a;color:#fff;font-weight:700;min-height:42px;padding:0 12px;cursor:pointer}@media(max-width:640px){#qltBg .otr{margin-left:-108px}#qltBg .fo{grid-template-columns:64px minmax(0,1fr) auto}#qltBg .fo button{grid-column:1/-1}}" +
    "#qltZoom{position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;background:#000e;cursor:zoom-out}#qltZoom img{max-width:100%;max-height:80vh;border-radius:14px;background:#fff;object-fit:contain}#qltZoom b{color:#fff;font:700 1.1rem system-ui;text-align:center}#qltZoom small{color:#c4b5fd}#qltBg .it .tx{flex:1;min-width:0}" +
    "#qltBg .tag{display:inline-block;font-size:12px;font-weight:800;padding:3px 8px;border-radius:99px;margin-bottom:4px}#qltBg .tag.ok{background:#16a34a}#qltBg .tag.pa{background:#b45309}" +
    "#qltBg .pv{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px}#qltBg .pv b{font-size:15px}#qltBg .pv button{min-height:40px;border:0;border-radius:11px;background:#16a34a;color:#fff;font:800 14px system-ui;padding:0 12px;cursor:pointer}" +
    "#qltBg .no{padding:14px;border-radius:14px;background:#7f1d1d33;border:1px solid #f8717166;color:#fecaca}";

  function abrir(){
    if (!document.getElementById("qltCss")) { var st = document.createElement("style"); st.id = "qltCss"; st.textContent = CSS; document.head.appendChild(st); }
    var viejo = document.getElementById("qltBg"); if (viejo) viejo.remove();
    var bg = document.createElement("div"); bg.id = "qltBg";
    bg.innerHTML = '<div class="m" role="dialog" aria-modal="true" aria-label="¿Quién lo tiene?"><div style="display:flex;align-items:center;gap:8px"><h2>🔎 ¿Quién lo tiene?</h2><button type="button" class="x" id="qltX">✕</button></div>' +
      '<p style="margin:6px 0 0;color:#c4b5fd;font-size:14px">Suba la foto que le mandó el cliente y le digo qué proveedor la tiene. Solo usted ve esto.</p>' +
      '<div class="zona" id="qltZ" tabindex="0"><div id="qltV"><b>📷 Toque para escoger la foto</b><br><small style="color:#a78bfa">También puede pegarla (Ctrl + V) o arrastrarla aquí</small></div></div>' +
      '<input type="file" id="qltF" accept="image/*" hidden>' +
      '<label>Talla o detalle <input type="text" id="qltT" placeholder="Ej.: 39, color negro (opcional)" autocomplete="off"></label>' +
      '<p class="ms" id="qltM"></p><div class="res" id="qltR"></div></div>';
    document.body.appendChild(bg);
    var $ = function(i){ return document.getElementById(i); }, ultimo = [], buscadas = 0;
    var cerrar = function(){ bg.remove(); document.removeEventListener("paste", pegar); };
    $("qltX").onclick = cerrar; bg.onclick = function(e){ if (e.target === bg) cerrar(); };
    $("qltZ").onclick = function(){ $("qltF").click(); };
    $("qltZ").onkeydown = function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("qltF").click(); } };
    $("qltF").onchange = function(){ var f = this.files && this.files[0]; if (f) buscar(f); this.value = ""; };
    var pegar = function(e){ var it = (e.clipboardData && e.clipboardData.items) || []; for (var i = 0; i < it.length; i++) if (/^image\//.test(it[i].type)) { e.preventDefault(); buscar(it[i].getAsFile()); return; } };
    document.addEventListener("paste", pegar);
    $("qltZ").ondragover = function(e){ e.preventDefault(); }; $("qltZ").ondrop = function(e){ e.preventDefault(); var f = e.dataTransfer.files && e.dataTransfer.files[0]; if (f && /^image\//.test(f.type)) buscar(f); };
    $("qltT").oninput = function(){ if (ultimo.length) pintar(ultimo); };
    var msg = function(t){ $("qltM").textContent = t; };

    function buscar(archivo, otra){
      var url = URL.createObjectURL(archivo); $("qltZ").classList.remove("enc");
      $("qltV").innerHTML = '<img src="' + url + '" alt="Foto del cliente"><small style="color:#a78bfa">Toque para cambiar la foto</small>'; $("qltR").innerHTML = ""; msg("Buscando…");
      var P = [];
      Promise.all([cargarIndice(), cargarLotes(), cargarImg(url), FRESCO ? null : traerFresco(), root.DLX_PRECIO ? root.DLX_PRECIO.listo() : null, cargarIguales()]).then(function(r){
        var img = r[2]; P = productos();
        if (!P.length) throw new Error("todavía no cargan los productos de la tienda, espere unos segundos");
        return completar(P, msg).then(function(){
          var porHuella = {}; return Promise.all(listaPVs().map(function(p){ return sha(String(p.n).toUpperCase()).then(function(h){ porHuella[h] = p.n; }); })).then(function(){
            msg("Comparando con " + P.length + " fotos de la tienda…");
            return new Promise(function(ok){ setTimeout(function(){
              var q = pixeles(img, 1600), E = leerExtra(), pre = preparar(q.px, q.w, q.h), Q = [huellaDe(pre.rgb, pre.w, pre.h)], R = [];
              var pasar = function(){ R = []; P.forEach(function(p){ var k = llave(p), F = IDX[k] || (E[k] ? (EXP[k] || (EXP[k] = deTexto(E[k]))) : null); if (!F) return;
                var d = distancia(Q, F, PARECIDO); (F.alt || []).forEach(function(a){ d = Math.min(d, distancia(Q, a, PARECIDO)); }); if (d <= PARECIDO) R.push({ p: p, d: d }); });
                R.sort(function(a, b){ return a.d - b.d; }); };
              pasar(); /* la foto entera casi siempre alcanza; si no es clarísima, se prueban los recortes */
              if (!(R.length && R[0].d <= 0.07)) { Q = huellasConsulta(q.px, q.w, q.h, pre, Q); pasar(); }
              /* todavía nada claro: puede ser una captura de pantalla con la foto en cualquier parte */
              if (!(R.length && R[0].d <= 0.12)) { Q = buscarCaptura(pre, P.map(function(p){ var k = llave(p), F = IDX[k] || EXP[k]; return F ? { F: F, alt: F.alt } : null; }).filter(Boolean), Q); pasar(); }
              /* solo la que mejor coincide es "Es este"; las de fondo parecido quedan como "Parecido" (pueden tener otro precio) */
              R.forEach(function(x){ x.pv = proveedoresDe(x.p.id, porHuella); x.ex = x.d <= EXACTO && x.d <= R[0].d + 0.03; x.ot = x.ex ? otrosDe(x.p, x.pv, porHuella) : []; });
              buscadas = P.length; ok(R.slice(0, 6)); }, 30); });
          });
        });
      }).then(function(R){ ultimo = R; pintar(R); URL.revokeObjectURL(url);
          if (!R.length && !otra) { msg("Revisando lo último de internet…"); precargar().then(function(){ if (document.body.contains(bg) && !ultimo.length) buscar(archivo, true); }); } })
        .catch(function(e){ msg("No se pudo leer esa foto (" + (e && e.message || e) + "). Pruebe con otra."); });
    }

    var din = function(n){ return "₡" + Math.round(n).toLocaleString("en-US").replace(/,/g, "."); };
    function otros(x, i, talla){ if (!x.ot || !x.ot.length) return ""; var X = root.DLX_PRECIO, C = x.pv.map(function(n, k){ var r = X.lleva(n) ? X.de(x.p.id, x.p.cat, k, n) : null; return r && r.p || 0; }).filter(Boolean), yo = C.length ? Math.min.apply(null, C) : 0;
      return '<div class="otr"><b>👥 También la tienen</b>' + x.ot.map(function(o, k){ var a = yo && o.c ? yo - o.c : 0;
        return '<div class="fo' + (k === 0 && a > 0 ? " ba" : "") + '"><img src="' + esc(o.q.img) + '" alt="' + esc(o.q.n) + '" loading="lazy" data-z="' + i + "|" + k + '"><span><b>' + esc(o.v) + "</b><small>" + (o.l ? "Letra " + esc(o.l) + " · " : "") + esc(o.q.d && !/en la foto/i.test(o.q.d) ? o.q.d.replace(/\.$/, "") : "tallas en la foto") + "</small><small>" + esc(o.q.n) + '</small></span><span class="pz"><b>' + (o.c ? din(o.c) : "Sin precio") + "</b>" + (yo && o.c ? "<small>" + (a > 0 ? din(a) + " más barato" : a < 0 ? din(-a) + " más caro" : "Mismo precio") + "</small>" : "") + '</span><button type="button" data-i="' + i + '" data-o="' + k + '" data-pv="' + esc(o.v) + '">📲 Pedir' + (talla ? " (" + esc(talla) + ")" : "") + "</button></div>"; }).join("") + "<small>Mismo modelo y color, con otra foto. Confirme talla y detalles antes de pedir.</small></div>"; }
    function pintar(R){
      if (!R.length) { $("qltZ").classList.remove("enc"); msg("");
        $("qltR").innerHTML = '<div class="no"><b>No encontré esa foto en su tienda</b> (busqué en ' + buscadas.toLocaleString("es-CR") + ' fotos).<br>Puede ser un producto que no ha subido, o una foto distinta del mismo producto (otra toma, otro ángulo). Si es una captura de pantalla, recórtela dejando solo la foto del producto y súbala otra vez.</div>'; return; }
      var ex = R[0].d <= EXACTO, todos = {}; R.forEach(function(x){ (ex ? x.ex : true) && x.pv.forEach(function(n){ todos[n] = 1; }); });
      var nPv = Object.keys(todos);
      $("qltZ").classList.toggle("enc", ex);
      msg(ex ? (nPv.length > 1 ? "✅ Encontrado. Lo tienen " + nPv.length + " proveedores: " + nPv.join(" y ") + "." : nPv.length ? "✅ Encontrado. Lo tiene " + nPv[0] + "." : "✅ Encontrado, pero ese producto no tiene proveedor ligado.")
        : "No encontré exactamente la misma foto. Estos se parecen; revise si es alguno:");
      var talla = $("qltT").value.trim(), pvs = listaPVs();
      $("qltR").innerHTML = R.map(function(x, i){
        return '<div class="it' + (x.ex ? " ex" : "") + '"><img src="' + esc(x.p.img) + '" alt="" loading="lazy"><div class="tx">' +
          '<span class="tag ' + (x.ex ? "ok\">✅ Es este" : "pa\">🤔 Parecido") + '</span><br><b>' + esc(x.p.n) + '</b><br><small style="color:#a78bfa">' + esc(x.p.cat) + "</small>" + (root.DLX_PRECIO ? root.DLX_PRECIO.html(x.p.id, x.p.cat, x.pv) : "") + (root.DLX_PSUG ? root.DLX_PSUG.linea(x.p.id) : "") +
          (x.pv.length ? x.pv.map(function(n){ var p = pvs.find(function(z){ return String(z.n).toUpperCase() === String(n).toUpperCase(); }) || { n: n };
              return '<div class="pv"><b>🤝 ' + esc(n) + '</b><small style="color:#c4b5fd">' + esc(p.tel || p.web || "") + '</small><button type="button" data-i="' + i + '" data-pv="' + esc(n) + '">📲 Pedir' + (talla ? " (" + esc(talla) + ")" : "") + "</button></div>"; }).join("")
            : '<div class="pv"><small style="color:#fde68a">⚠️ Sin proveedor ligado. Lígüelo en Productos → Proveedor de cada producto.</small></div>') + otros(x, i, talla) +
          "</div></div>"; }).join("");
      $("qltR").querySelectorAll(".it > img").forEach(function(im, i){ im.title = "Toque para verla grande"; im.onclick = function(){ grande(R[i]); }; });
      $("qltR").querySelectorAll("[data-z]").forEach(function(im){ im.title = "Toque para verla grande"; im.onclick = function(){ var z = im.dataset.z.split("|"); grande({ p: R[+z[0]].ot[+z[1]].q }); }; });
      function grande(x){
        var z = document.getElementById("qltZoom"); if (z) z.remove(); z = document.createElement("div"); z.id = "qltZoom";
        z.innerHTML = '<img src="' + esc(x.p.img) + '" alt="' + esc(x.p.n) + '"><b>' + esc(x.p.n) + '</b><small>Toque en cualquier parte para cerrar</small>';
        z.onclick = function(){ z.remove(); }; document.body.appendChild(z); }
      $("qltR").querySelectorAll("[data-pv]").forEach(function(b){ b.onclick = function(){
        var x = R[+b.dataset.i], n = b.dataset.pv; if (b.dataset.o) x = { p: x.ot[+b.dataset.o].q }; var p = pvs.find(function(z){ return String(z.n).toUpperCase() === String(n).toUpperCase(); }) || {};
        var t = $("qltT").value.trim(), texto = "Hola, ¿tiene este producto disponible?" + (t ? "\nTalla / detalle: " + t : "") + "\n" + x.p.n;
        if (!p.tel && !p.web) { alert("Ese proveedor no tiene número ni página guardados."); return; }
        if (root.DLX_PROV_WA) root.DLX_PROV_WA({ tel: p.tel, web: p.web, img: /^data:/.test(x.p.img) ? "" : x.p.img, texto: texto });
        else window.open("https://wa.me/506" + String(p.tel || "").replace(/\D/g, "").slice(-8) + "?text=" + encodeURIComponent(texto), "_blank", "noopener"); }; });
    }
  }
  root.DLX_QUIEN_LO_TIENE = abrir; QLT.productos = productos; QLT.cargar = function(){ return Promise.all([traerFresco(), cargarLotes()]); }; QLT.proveedoresDe = function(id){ return proveedoresDe(id, {}); };
  /* Sin tener que abrirlo: con internet, cada 30 min (y al abrir el programa) baja solo lo más nuevo
     (productos, huellas de las fotos y proveedores) y queda guardado para usarlo sin internet */
  function precargar(){ var L = Promise.all([traerFresco(), cargarIndice(), cargarLotes()]); if (typeof navigator !== "undefined" && navigator.onLine === false) return L;
    return L.then(function(){ return Promise.all([deRed("tienda-productos.js").then(ponerFresco), deRed("fotos-huellas.json").then(ponerIndice), deRed("lotes-fotos.json").then(ponerLotes), deRed("tenis-iguales.json").then(ponerIguales)]); }).catch(function(){}); }
  setTimeout(precargar, 3000); setInterval(precargar, 30 * 60000);
  try { root.addEventListener("online", function(){ setTimeout(precargar, 5000); }); } catch (_) {}
})(typeof window !== "undefined" ? window : this);
