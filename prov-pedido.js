/* DALACELL STORE · Pedir un producto al proveedor desde el Chat de clientes o la página de Proveedores:
   por WhatsApp con la foto y/o a la app del proveedor. Solo para el dueño (usa su sesión).
   © 2026 DALACELL STORE. Todos los derechos reservados. */
(function(){
  var esc = function(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function prods(){ var L = []; (window.CATALOGO_TODO || window.CATALOGO || []).forEach(function(c){ (c.items || []).forEach(function(i){ if (String(i.n || "").trim()) L.push({ id: i.id, n: i.n, img: i.img || "", cat: c.cat, d: i.d || "" }); }); }); return L; }
  function mapa(){ try { return JSON.parse(localStorage.getItem("dalacell-prodprov") || "{}") || {}; } catch (_) { return {}; } }
  /* Si a este aparato le falta el dato: 1) lo trae de la nube privada del dueño; 2) si el producto no está ligado,
     usa el proveedor de las demás fotos de su mismo grupo (cada grupo de fotos es de un solo proveedor). */
  function traerNube(sb){ if (!sb) return Promise.resolve(false);
    return Promise.resolve(sb.from("nube_dueno").select("clave,valor").in("clave", ["dalacell-prodprov", "dalacell-proveedores"])).then(function(r){ var hubo = false;
      ((r && r.data) || []).forEach(function(x){ try { var v = JSON.parse(x.valor || "null"); if (!v) return;
        if (x.clave === "dalacell-prodprov") { var a = mapa(), j = Object.assign({}, v, a); if (Object.keys(j).length > Object.keys(a).length) { localStorage.setItem("dalacell-prodprov", JSON.stringify(j)); hubo = true; } }
        else if (Array.isArray(v) && v.length) { var l = JSON.parse(localStorage.getItem("dalacell-proveedores") || "[]") || []; if (!l.length) { localStorage.setItem("dalacell-proveedores", JSON.stringify(v)); hubo = true; } } } catch (_) {} });
      return hubo; }).catch(function(){ return false; }); }
  var LOTES = null;
  function lotes(){ return LOTES || (LOTES = fetch("lotes-fotos.json").then(function(r){ return r.ok ? r.json() : {}; }).then(function(d){ return (d && d.lotes) || []; }).catch(function(){ LOTES = null; return []; })); }
  function delGrupo(L, M, id){ for (var i = 0; i < L.length; i++) { if ((L[i].ids || []).indexOf(id) < 0) continue; var c = {}, t = 0, mejor = "";
      L[i].ids.forEach(function(x){ var p = M[x] && M[x].pv; if (!p) return; t++; c[p] = (c[p] || 0) + 1; if (!mejor || c[p] > c[mejor]) mejor = p; });
      if (mejor && c[mejor] / t >= 0.9) return mejor; } return ""; }
  function pv(n){ return (window.DLX_PVS ? DLX_PVS() : []).find(function(p){ return p.n.toUpperCase() === String(n || "").toUpperCase(); }) || null; }
  /* Búsqueda sin tildes, por palabras, en nombre, categoría y descripción */
  function nrm(t){ return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\[\[dlx:[\s\S]*?\]\]/g, " ").replace(/[^a-z0-9ñ]+/g, " ").trim(); }
  var VACIAS = " hola buenas buenos dias tardes noches que precio tiene tienen cuanto cuesta vale valen el la los las un una unos unas de del y o en por para me le lo quiero quisiera ocurre interesa info informacion consulta consultar sobre este esta ese esa ustedes usted tienes hay disponible disponibles gracias favor pf porfa si no con mi su al es son talla tallas numero color colores size medida ";
  function palabras(t, crudo){ var r = nrm(t).split(" ").filter(function(w){ return w.length > 1 && !/^\d+$/.test(w) && VACIAS.indexOf(" " + w + " ") < 0; }); return crudo ? r : r.map(raiz); }
  function raiz(w){ return w.length > 4 && /es$/.test(w) && !/[aeiou]es$/.test(w) ? w.slice(0, -2) : (w.length > 3 && /s$/.test(w) ? w.slice(0, -1) : w); }
  function buscar(P, t){ var W = palabras(t); if (!W.length) return P.slice(0, 30);
    var R = P.map(function(x){ var h = " " + nrm(x.n + " " + x.cat + " " + x.d) + " ", hn = " " + nrm(x.n) + " ", sc = 0, todas = true;
      W.forEach(function(w){ if (hn.indexOf(" " + w) >= 0) sc += 3; else if (h.indexOf(w) >= 0) sc += 1; else todas = false; }); return { x: x, sc: sc + (todas ? 100 : 0) }; })
      .filter(function(r){ return r.sc > 0; }).sort(function(a, b){ return b.sc - a.sc || a.x.n.length - b.x.n.length; });
    return R.slice(0, 40).map(function(r){ return r.x; }); }
  /* Adivina el producto por lo que escribió el cliente (el más reciente primero) */
  function adivinar(P, textos){ for (var k = 0; k < textos.length; k++){ var t = " " + nrm(textos[k]) + " "; if (t.length < 4) continue;
      var Wt = palabras(textos[k]).join(" "); var exacto = P.filter(function(x){ var n = nrm(x.n), pw = palabras(x.n); return n.length > 3 && t.indexOf(" " + n + " ") >= 0 && (pw.length >= 2 || pw.join(" ") === Wt); }).sort(function(a, b){ return b.n.length - a.n.length; })[0];
      if (exacto) return { sel: exacto, q: "" };
      var W = palabras(textos[k], true); if (W.length) return { sel: null, q: W.join(" ") }; }
    return { sel: null, q: "" }; }
  var CSS = "#ppBg{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:14px;background:#000a}#ppBg .m{width:min(520px,100%);max-height:92vh;overflow:auto;background:#140a24;border:1px solid #7c3aed77;border-radius:20px;padding:16px;color:#f3e8ff;font-family:system-ui,sans-serif}" +
    "#ppBg h2{margin:0 0 8px;font-size:19px}#ppBg label{display:grid;gap:4px;margin:10px 0;font-weight:700;font-size:13px}#ppBg input,#ppBg select,#ppBg textarea{min-height:44px;border-radius:12px;border:1px solid #ffffff33;background:#0b0612;color:#fff;padding:8px 12px;font:inherit;color-scheme:dark}" +
    "#ppBg .pr{display:flex;gap:10px;align-items:center;padding:8px;border-radius:12px;background:#ffffff0d;cursor:pointer;margin:4px 0}#ppBg .pr img,#ppBg .pr i{width:46px;height:46px;border-radius:10px;object-fit:cover;background:#fff;flex:none;display:grid;place-items:center;font-style:normal}" +
    "#ppBg .sel{display:flex;gap:12px;align-items:center;padding:10px;border-radius:14px;background:#7c3aed22;border:1px solid #7c3aed66}#ppBg .sel img{width:90px;height:90px;border-radius:12px;object-fit:cover;background:#fff}" +
    "#ppBg .bb{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}#ppBg .bb button{flex:1;min-width:150px;min-height:48px;border:0;border-radius:13px;font:800 15px system-ui;cursor:pointer;color:#fff;background:#ffffff1f}#ppBg .bb .wa{background:#16a34a}#ppBg .bb .ap{background:linear-gradient(135deg,#7c3aed,#ff5a36)}#ppBg .bb button:disabled{opacity:.45}" +
    "#ppBg .ms{min-height:20px;font-weight:700;color:#86efac;margin:8px 0 0}#ppBg .lst{max-height:220px;overflow:auto}";
  window.DLX_PEDIR_PROV = function(sb, ini){
    ini = ini || {}; if (!document.getElementById("ppCss")) { var st = document.createElement("style"); st.id = "ppCss"; st.textContent = CSS; document.head.appendChild(st); }
    var P = prods(), M = mapa(), sel = ini.id ? P.find(function(x){ return x.id === ini.id; }) : null, apps = [];
    if (!sel && ini.n) sel = P.find(function(x){ return x.n.toLowerCase() === String(ini.n).toLowerCase(); }) || null;
    var qIni = ""; if (!sel && ini.textos && ini.textos.length) { var g = adivinar(P, ini.textos); sel = g.sel; qIni = g.q;  if (!ini.nota) { var tl = /talla\s*:?\s*(\d{1,2}(?:[.,]5)?)/i.exec(ini.textos.join(" ")); if (tl) ini.nota = "Talla " + tl[1]; } }
    var bg = document.createElement("div"); bg.id = "ppBg"; bg.onclick = function(e){ if (e.target === bg) bg.remove(); }; document.body.appendChild(bg);
    /* Si el producto está ligado a un proveedor que falta en la lista, igual se muestra (antes salía vacío) */
    function opts(v){ var LP = window.DLX_PVS ? DLX_PVS() : []; if (v && !LP.some(function(p){ return p.n.toUpperCase() === String(v).toUpperCase(); })) LP = [{ n: String(v).toUpperCase() }].concat(LP);
      return '<option value="">— Escoja el proveedor —</option>' + LP.map(function(p){ return '<option value="' + esc(p.n) + '"' + (String(v || "").toUpperCase() === p.n.toUpperCase() ? " selected" : "") + ">" + esc(p.n) + (p.tel ? " · " + esc(p.tel) : "") + (apps.some(function(a){ return a.nombre.toUpperCase() === p.n.toUpperCase() && a.activo; }) ? " · 📲 app" : "") + "</option>"; }).join(""); }
    function pintar(){
      var pvSel = sel && M[sel.id] && M[sel.id].pv ? M[sel.id].pv : (ini.pv || "");
      bg.innerHTML = '<div class="m" role="dialog" aria-modal="true"><div style="display:flex;align-items:center;gap:8px"><h2 style="flex:1">📲 Pedirle al proveedor</h2><button type="button" id="ppX" style="min-height:40px;border:0;border-radius:10px;background:#ffffff1f;color:#fff;padding:0 12px;cursor:pointer">✕</button></div>' +
        (ini.cli ? '<p style="margin:0;color:#c4b5fd;font-size:13px">Pedido de: <b>' + esc(ini.cli) + "</b> (el proveedor no ve los datos del cliente)</p>" : "") +
        (sel ? '<div class="sel" style="margin-top:10px">' + (sel.img ? '<img src="' + esc(sel.img) + '" alt="">' : "") + '<div style="flex:1"><b>' + esc(sel.n) + '</b><br><small style="color:#a78bfa">' + esc(sel.cat) + '</small><br><a href="#" id="ppCam" style="color:#fde68a;font-size:13px">Cambiar producto</a></div></div>' :
          '<label>Producto<input id="ppQ" placeholder="Busque el producto…" autocomplete="off" value="' + esc(qIni) + '"></label><div class="lst" id="ppL"></div>') +
        '<label>Proveedor<select id="ppP">' + opts(pvSel) + '</select></label><button type="button" id="ppNum" hidden style="margin-top:6px;min-height:36px;border:1px solid #fde68a88;border-radius:10px;background:none;color:#fde68a;padding:4px 12px;font:700 13px system-ui;cursor:pointer">➕ Poner el número de este proveedor</button><div id="ppNumF" hidden style="display:flex;gap:8px;margin-top:8px"><input id="ppNumI" inputmode="tel" placeholder="WhatsApp o página web" style="flex:1;min-width:0"><button type="button" id="ppNumG" style="min-height:44px;border:0;border-radius:12px;background:#7c3aed;color:#fff;font:800 14px system-ui;padding:0 16px;cursor:pointer">Guardar</button></div>' + (sel && M[sel.id] && M[sel.id].pv2 ? '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px"><small style="color:#c4b5fd">Lo venden:</small>' + [M[sel.id].pv, M[sel.id].pv2].filter(Boolean).map(function(n){ return '<button type="button" data-pp2="' + esc(n) + '" style="min-height:34px;border:1px solid #ffffff40;border-radius:999px;background:#ffffff14;color:#fff;padding:4px 12px;cursor:pointer">' + esc(n) + "</button>"; }).join("") + "</div>" : "") + '<div style="display:grid;grid-template-columns:110px 1fr;gap:8px"><label>Cantidad<input id="ppC" type="number" min="1" value="' + (ini.c || 1) + '"></label><label>Talla / color / nota<input id="ppN" maxlength="300" placeholder="Ej.: talla 38, color celeste" value="' + esc(ini.nota || "") + '"></label></div>' +
        '<div class="bb"><button type="button" class="wa" id="ppW">📲 WhatsApp con foto</button><button type="button" class="ap" id="ppA">📦 A su app de proveedor</button></div><p class="ms" id="ppM"></p></div>';
      document.getElementById("ppX").onclick = function(){ bg.remove(); };
      var q = document.getElementById("ppQ");
      if (q) { var lista = function(){ var R = buscar(P, q.value);
          document.getElementById("ppL").innerHTML = (R.length ? "" : '<p style="color:#fca5a5;margin:6px 0">No aparece. Escriba otra palabra (ej.: tenis, gorra, audífonos).</p>') + R.map(function(x){ return '<div class="pr" data-id="' + esc(x.id) + '">' + (x.img ? '<img src="' + esc(x.img) + '" alt="">' : "<i>📦</i>") + "<div><b>" + esc(x.n) + '</b><br><small style="color:#a78bfa">' + esc(x.cat) + "</small></div></div>"; }).join("");
          document.querySelectorAll("#ppL .pr").forEach(function(d){ d.onclick = function(){ sel = P.find(function(x){ return x.id === d.dataset.id; }); pintar(); }; }); };
        q.oninput = function(){ qIni = q.value; lista(); }; lista(); setTimeout(function(){ q.focus(); try { q.setSelectionRange(q.value.length, q.value.length); } catch (_) {} }, 50); }
      var cam = document.getElementById("ppCam"); if (cam) cam.onclick = function(e){ e.preventDefault(); if (sel) qIni = qIni || sel.n; sel = null; pintar(); };
      var s = document.getElementById("ppP"), A = document.getElementById("ppA");
      var app = function(){ return apps.find(function(a){ return a.activo && a.nombre.toUpperCase() === String(s.value).toUpperCase(); }); };
      var nb = document.getElementById("ppNum");
      var nf = document.getElementById("ppNumF"), ni = document.getElementById("ppNumI"); nf.style.display = "none";
      nb.onclick = function(){ nb.hidden = true; nf.hidden = false; nf.style.display = "flex"; ni.focus(); };
      ni.onkeydown = function(e){ if (e.key === "Enter") document.getElementById("ppNumG").click(); };
      document.getElementById("ppNumG").onclick = function(){ var n = String(s.value || "").toUpperCase(), t = ni.value.trim(); if (!n || !t) { ni.focus(); return; }
        var web = /www\.|https?:/i.test(t); if (!web && t.replace(/\D/g, "").length < 8) { alert("Ese número no está completo."); return; }
        var l = []; try { l = JSON.parse(localStorage.getItem("dalacell-proveedores") || "[]") || []; } catch (_) {}
        var x = l.find(function(p){ return String(p.n).toUpperCase() === n; }); if (!x) { x = { n: n, tel: "", web: "" }; l.push(x); } if (web) x.web = t; else x.tel = t;
        try { localStorage.setItem("dalacell-proveedores", JSON.stringify(l)); } catch (_) {} s.innerHTML = opts(n); s.onchange(); document.getElementById("ppM").textContent = "✅ Guardado: " + n; };
      var revisa = function(){ var pp = pv(s.value); nb.hidden = !s.value || !!(pp && (pp.tel || pp.web)); nf.style.display = "none"; ni.value = ""; A.disabled = !app(); A.title = app() ? "" : "Ese proveedor todavía no tiene la app (dele acceso en Proveedores)"; }; s.onchange = revisa; revisa();
      bg.querySelectorAll("[data-pp2]").forEach(function(b){ b.onclick = function(){ s.value = b.dataset.pp2; revisa(); }; });
      var datos = function(){ if (!sel) { alert("Escoja el producto."); return null; } if (!s.value) { alert("Escoja el proveedor."); return null; }
        var c = Math.max(1, Math.round(+document.getElementById("ppC").value || 1)), n = document.getElementById("ppN").value.trim();
        var t0 = M[sel.id] || {}; if (!(t0.pv2 && String(t0.pv2).toUpperCase() === String(s.value).toUpperCase())) M[sel.id] = Object.assign({}, t0, { pv: s.value }); try { localStorage.setItem("dalacell-prodprov", JSON.stringify(M)); } catch (_) {}
        return { c: c, n: n, p: pv(s.value), cod: (M[sel.id] && M[sel.id].cod) || "" }; };
      document.getElementById("ppW").onclick = function(){ var d = datos(); if (!d) return; if (!d.p || !(d.p.tel || d.p.web)) { alert("A ese proveedor le falta el número. Toque ➕ Poner el número de este proveedor."); return; }
        var t = String(d.p.tel || "").replace(/\D/g, "").slice(-8);
        var txt = "Hola " + d.p.n.split(" ")[0] + ", le escribe DALACELL STORE (7047-7013). Necesito:\n• " + sel.n + (d.cod ? " (código " + d.cod + ")" : "") + "\n• Cantidad: " + d.c + (d.n ? "\n• " + (/^talla/i.test(d.n) ? d.n : "Nota: " + d.n) : "") + (sel.img ? "\n📷 Foto: " + new URL(sel.img, location.href).href : "") + "\n¿Lo tiene disponible y qué día y hora está listo?";
        DLX_PROV_WA({ tel: t, web: d.p.web, texto: txt, img: sel.img, conLink: true }); document.getElementById("ppM").textContent = "✅ Abriendo WhatsApp del proveedor…"; };
      A.onclick = function(){ var d = datos(); if (!d) return; var a = app(); if (!a) return; A.disabled = true; A.textContent = "Enviando…";
        sb.from("pedidos_prov").insert({ prov: a.codigo, producto: sel.n, cantidad: d.c, nota: d.n || null, img: sel.img ? new URL(sel.img, location.href).href : null }).then(function(r){
          if (r.error) { A.disabled = false; A.textContent = "📦 A su app de proveedor"; alert("No se pudo enviar: " + (/relation|does not exist/i.test(r.error.message) ? "falta correr el código de proveedores en Supabase." : r.error.message)); return; }
          A.textContent = "✅ Enviado a su app"; document.getElementById("ppM").textContent = "✅ " + a.nombre + " ya lo ve en su app. Le avisamos cuando responda."; }); };
    }
    var poner = function(){ var e = document.getElementById("ppP"); if (!e || !sel || e.value || (M[sel.id] && M[sel.id].pv)) return;
      lotes().then(function(L){ var e2 = document.getElementById("ppP"); if (!e2 || !sel || e2.value) return; var p = delGrupo(L, M, sel.id); if (p) { e2.innerHTML = opts(p); e2.onchange(); } }); };
    var pintar0 = pintar; pintar = function(){ pintar0(); poner(); };
    pintar();
    traerNube(sb).then(function(hubo){ if (!hubo || !document.body.contains(bg)) return; M = mapa(); var e = document.getElementById("ppP"); if (!e || e.value) return;
      e.innerHTML = opts(sel && M[sel.id] ? M[sel.id].pv : (ini.pv || "")); e.onchange(); poner(); });
    if (sb) sb.from("proveedores_app").select("codigo,nombre,activo").then(function(r){ apps = (r && r.data) || []; if (document.getElementById("ppP")) { var v = document.getElementById("ppP").value; document.getElementById("ppP").innerHTML = opts(v); document.getElementById("ppP").onchange(); } });
  };
})();
