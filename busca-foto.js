/* DALACELL STORE · 📷 Buscar con una foto (para el cliente). El cliente mete la foto o captura, la tienda le dice si la tiene
   y al dueño le llega al Chat de clientes: la foto y si está o no. Aquí NO va nada de proveedores.
   La comparación es huella-foto.js (la misma de "¿Quién lo tiene?"). La foto va pequeña, en pedazos "[[FP:clave:k:n:datos]]",
   porque cada mensaje del chat aguanta 1000 letras; mascota.js y chat-clientes.html la vuelven a armar.
   © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados. */
(function(){
  "use strict";
  var V = "1", IDX = null, $ = function(i){ return document.getElementById(i); };
  var esc = function(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ls = function(k, v){ try { if (v === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, v); } catch (_) {} return ""; };
  var CAM = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l1.6-2.5h6.8L17 8h3a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9.5A1.5 1.5 0 0 1 4 8z"/><circle cx="12" cy="13.2" r="3.6"/></svg>';
  var CSS = ".bfB{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:46px;margin:10px 0 0;border:1px solid #a855f788;border-radius:999px;background:linear-gradient(135deg,#7c3aed,#6d28d9);color:#fff;font:700 15px Inter,system-ui,sans-serif;cursor:pointer}" +
    ".bfI{flex:none;display:grid!important;place-items:center;width:42px!important;height:42px!important;min-width:42px;padding:0!important;margin:0 2px!important;border:0!important;border-radius:50%!important;background:transparent!important;color:#d8b4fe!important;cursor:pointer;box-shadow:none!important}.bfI:hover{color:#fff!important}" +
    "#bfBg{position:fixed;inset:0;z-index:2147482500;display:grid;place-items:center;padding:12px;background:#000c}#bfBg .bm{width:min(480px,100%);max-height:92vh;overflow:auto;background:#140a24;border:1px solid #7c3aed77;border-radius:20px;padding:16px;color:#f3e8ff;font:400 15px/1.45 Inter,system-ui,sans-serif;text-align:left}" +
    "#bfBg h2{flex:1;margin:0;font-size:20px;color:#fff}#bfBg button{font:700 15px Inter,system-ui,sans-serif;cursor:pointer}#bfBg .bx{width:44px;height:44px;border:0;border-radius:12px;background:#ffffff1f;color:#fff}" +
    "#bfBg .bz{display:block;width:100%;margin-top:12px;padding:16px;border:2px dashed #a78bfa88;border-radius:16px;background:#ffffff08;color:#fff;text-align:center}#bfBg .bz img{display:block;max-width:100%;max-height:150px;margin:0 auto 6px;border-radius:12px}#bfBg .bz small{display:block;margin-top:4px;color:#c4b5fd;font-weight:400}" +
    "#bfBg .bs{margin:12px 0 0;font-weight:700}#bfBg .bp{display:flex;gap:12px;align-items:center;width:100%;margin-top:10px;padding:10px;border:1px solid #ffffff1f;border-radius:14px;background:#ffffff0d;color:#fff;text-align:left}#bfBg .bp.si{border-color:#22c55e99;background:#22c55e14}#bfBg .bp img{flex:none;width:84px;height:84px;border-radius:10px;object-fit:cover;background:#fff}#bfBg .bp small{display:block;color:#c4b5fd;font-weight:400}#bfBg .bp em{font-style:normal;color:#d8b4fe}" +
    "#bfBg .bf{display:grid;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid #7c3aed55}#bfBg input{box-sizing:border-box;width:100%;min-height:46px;padding:0 12px;border:1px solid #ffffff33;border-radius:12px;background:#0b0612;color:#fff;font:inherit;font-size:16px}#bfBg .bg{min-height:48px;border:0;border-radius:14px;background:#7c3aed;color:#fff;width:100%}#bfBg .bg.v{background:#16a34a}#bfBg .be{margin:0;color:#fecaca}#bfBg [hidden]{display:none!important}";

  function guion(src, listo){ return listo() ? Promise.resolve() : new Promise(function(ok, no){ var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function(){ no(new Error("internet")); }; document.head.appendChild(s); }); }
  function motor(){ return guion("huella-foto.js?v=" + V, function(){ return window.DLX_QLT; }); }
  function indice(){ return IDX ? Promise.resolve(IDX) : fetch("fotos-huellas.json").then(function(r){ if (!r.ok) throw new Error("internet"); return r.json(); }).then(function(j){ var N = {}, Q = window.DLX_QLT;
    Object.keys(j.f || {}).forEach(function(k){ try { N[k] = Q.deTexto(j.f[k]); } catch (_) {} }); Object.keys(j.a || {}).forEach(function(k){ try { if (N[k]) N[k].alt = j.a[k].map(Q.deTexto); } catch (_) {} }); return IDX = N; }); }
  /* solo lo que el cliente ya ve en la tienda */
  function productos(){ var L = []; (window.CATALOGO || window.CATALOGO_TODO || []).forEach(function(c){ (c.items || []).forEach(function(i){ if (i.img && String(i.n || "").trim()) L.push({ id: i.id, n: i.n, p: +i.p || 0, img: i.img, cat: c.cat }); }); }); return L; }
  function abrirImg(f){ return new Promise(function(ok, no){ var i = new Image(), u = URL.createObjectURL(f); i.onload = function(){ ok(i); }; i.onerror = function(){ no(new Error("foto")); }; i.src = u; }); }
  function lienzo(img, max){ var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); var x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height); return c; }
  /* foto pequeña para el chat: 5 pedazos como mucho */
  function chica(img){ var tope = 5 * 900, lados = [300, 260, 220, 180, 150], cal = [.6, .45, .3];
    for (var i = 0; i < lados.length; i++) for (var j = 0; j < cal.length; j++){ var c = lienzo(img, lados[i]), u = c.toDataURL("image/webp", cal[j]); if (!/^data:image\/webp/.test(u)) u = c.toDataURL("image/jpeg", cal[j]); if (u.length <= tope) return u; } return ""; }
  function comparar(img){ var Q = window.DLX_QLT, P = productos().filter(function(p){ return p.F = IDX[String(p.img).split("?")[0]]; }), c = lienzo(img, 1600), px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, pre = Q.preparar(px, c.width, c.height), H = [Q.huellaDe(pre.rgb, pre.w, pre.h)], R;
    var pasar = function(){ R = []; P.forEach(function(p){ var d = Q.distancia(H, p.F, Q.PARECIDO); (p.F.alt || []).forEach(function(a){ d = Math.min(d, Q.distancia(H, a, Q.PARECIDO)); }); if (d <= Q.PARECIDO) R.push({ p: p, d: d }); }); R.sort(function(a, b){ return a.d - b.d; }); };
    pasar(); if (!(R.length && R[0].d <= 0.07)) { H = Q.huellasConsulta(px, c.width, c.height, pre, H); pasar(); }
    if (!(R.length && R[0].d <= 0.12)) { H = Q.buscarCaptura(pre, P.map(function(p){ return { F: p.F, alt: p.F.alt }; }), H); pasar(); }
    var si = R.length && R[0].d <= Q.EXACTO ? R[0].p : null; return { si: si, par: R.slice(si ? 1 : 0, si ? 3 : 4).map(function(x){ return x.p; }) }; }

  /* cuántas fotos ha mandado en la última hora (para no llenar el chat) */
  function pasadas(suma){ var L = []; try { L = JSON.parse(ls("dlx-foto-env") || "[]"); } catch (_) {} L = L.filter(function(t){ return Date.now() - t < 36e5; }); if (suma) { L.push(Date.now()); ls("dlx-foto-env", JSON.stringify(L)); } return L.length; }
  /* piezas del chat en la última hora, juntas con las de comprobante-cliente.js (el chat aguanta 40) */
  function piezas(n){ var L = []; try { L = JSON.parse(ls("dlx-piezas") || "[]"); } catch (_) {} L = L.filter(function(t){ return Date.now() - t < 36e5; }); if (n) { for (var i = 0; i < n; i++) L.push(Date.now()); ls("dlx-piezas", JSON.stringify(L)); } return L.length; }
  function mandar(r, foto, nombre){
    var key = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4), n = Math.ceil(foto.length / 900), tag = { t: "foto", f: key, fn: n };
    if (r.si) { tag.id = r.si.id; tag.n = r.si.n; }
    var txt = "📷 Busqué con una foto\n" + (r.si ? "✅ Sí está en la tienda: " + r.si.n : r.par.length ? "🤔 No está igual. Parecidos: " + r.par.map(function(p){ return p.n; }).join(", ").slice(0, 300) : "❌ No está en la tienda") + "\n[[DLX:" + JSON.stringify(tag) + "]]";
    return DLX_CHAT.enviar(txt, nombre, true).then(function(){ var i = 0; return (function otro(){ if (i >= n) return; var k = i++; return DLX_CHAT.pedazo("[[FP:" + key + ":" + k + ":" + n + ":" + foto.slice(k * 900, (k + 1) * 900) + "]]").then(otro); })(); }).then(function(){ pasadas(true); piezas(n + 1); });
  }

  function ventana(){
    if (!$("bfCss")) { var st = document.createElement("style"); st.id = "bfCss"; st.textContent = CSS; document.head.appendChild(st); }
    if ($("bfBg")) $("bfBg").remove();
    var bg = document.createElement("div"); bg.id = "bfBg";
    bg.innerHTML = '<div class="bm" role="dialog" aria-modal="true" aria-label="Buscar con una foto"><div style="display:flex;align-items:center;gap:8px"><h2>📷 Buscar con una foto</h2><button type="button" class="bx" id="bfX" aria-label="Cerrar">✕</button></div><button type="button" class="bz" id="bfZ">Toque para poner la foto<small>Puede ser una foto o una captura de pantalla</small></button><input type="file" id="bfF" accept="image/*" hidden><p class="bs" id="bfS" role="status"></p><div id="bfR"></div>' +
      '<form class="bf" id="bfD" hidden novalidate><b>¿A quién le respondemos?</b><input id="bfN" autocomplete="name" placeholder="Su nombre" maxlength="50" aria-label="Su nombre"><input id="bfT" type="tel" inputmode="tel" autocomplete="tel" placeholder="Su WhatsApp, ej. 8888 8888" aria-label="Su WhatsApp"><p class="be" id="bfE" hidden></p><button class="bg">Enviar a la tienda</button></form><button type="button" class="bg v" id="bfC" style="margin-top:12px" hidden>💬 Abrir el chat</button><div id="bfP"></div></div>';
    document.body.appendChild(bg);
    var s = $("bfS"), vez = 0, cerrar = function(){ vez++; bg.remove(); document.removeEventListener("keydown", tecla); }, tecla = function(e){ if (e.key === "Escape") cerrar(); };
    document.addEventListener("keydown", tecla); $("bfX").onclick = cerrar; bg.onclick = function(e){ if (e.target === bg) cerrar(); };
    $("bfZ").onclick = function(){ $("bfF").click(); }; $("bfC").onclick = function(){ cerrar(); DLX_CHAT.abrirTienda(); };
    $("bfF").onchange = function(){ var f = this.files && this.files[0]; this.value = ""; if (f) buscar(f); };
    $("bfZ").focus();
    function buscar(f){ var yo = ++vez, img; $("bfR").innerHTML = $("bfP").innerHTML = ""; $("bfD").hidden = $("bfC").hidden = true; s.textContent = "Buscando en la tienda…";
      abrirImg(f).then(function(i){ img = i; $("bfZ").innerHTML = '<img alt="Su foto" src="' + i.src + '"><small>Toque para cambiar la foto</small>'; return motor(); }).then(indice).then(function(){ return new Promise(function(ok){ setTimeout(ok, 40); }); }).then(function(){ if (yo !== vez) return;
        var r = comparar(img); pintar(r); var foto = chica(img); enviar(r, foto, yo); })
      .catch(function(e){ if (yo === vez) s.textContent = e && e.message === "foto" ? "No se pudo abrir esa foto. Pruebe con otra." : "No se pudo buscar. Revise el internet y pruebe otra vez."; }); }
    function carta(p, si){ return '<button type="button" class="bp' + (si ? " si" : "") + '" data-ver="' + esc(p.id) + '"><img src="' + esc(p.img) + '" alt=""><span><b>' + esc(p.n) + "</b><small>" + esc(p.cat) + "</small><em>" + (p.p ? "₡" + Math.round(p.p).toLocaleString("es-CR") : "Consultar precio") + "</em></span></button>"; }
    function pintar(r){ s.textContent = r.si ? "✅ ¡Lo encontramos!" : r.par.length ? "🤔 No está igual, pero tenemos parecidos" : "No lo vimos en la tienda. Le preguntamos si se lo conseguimos.";
      $("bfR").innerHTML = r.si ? carta(r.si, true) : "";
      $("bfP").innerHTML = (r.par.length ? '<p class="bs">Parecidos</p>' : "") + r.par.map(function(p){ return carta(p); }).join("");
      $("bfR").onclick = $("bfP").onclick = function(e){ var b = e.target.closest("[data-ver]"); if (!b) return; var id = b.dataset.ver; if (window.DLX_VER) { cerrar(); DLX_VER(id); } else location.href = "catalogo.html#ver=" + encodeURIComponent(id); }; }
    function enviar(r, foto, yo){ var base = s.textContent, nom = ls("dlx-chat-nombre"), tel = ls("dlx-tel").replace(/\D/g, "").slice(-8);
      try { var c = JSON.parse(ls("dlx-cliente") || "null"); if (c && c.n) { nom = nom || c.n; tel = tel || String(c.t || "").replace(/\D/g, "").slice(-8); } } catch (_) {}
      var ya = function(){ var ok = document.createElement("p"); ok.className = "bs"; ok.style.color = "#86efac"; ok.textContent = "Ya le llegó a la tienda. " + (r.si ? "Le confirmamos talla y existencia por el chat." : "Le respondemos por el chat."); $("bfR").appendChild(ok); $("bfC").hidden = false; };
      var va = function(){ s.textContent = "Enviando a la tienda…"; return mandar(r, foto, nom).then(function(){ if (yo !== vez) return; s.textContent = base; $("bfD").hidden = true; ya(); }); };
      var mal = function(){ if (yo !== vez) return; s.textContent = base; $("bfD").hidden = false; $("bfE").hidden = false; $("bfE").textContent = "No se pudo enviar. Revise el internet y toque Enviar otra vez."; };
      if (!window.DLX_CHAT || !DLX_CHAT.pedazo) return; if (pasadas() >= 5 || piezas() > 32) { var p = document.createElement("p"); p.className = "bs"; p.textContent = "Ya nos mandó varias fotos. Escríbanos por el chat."; $("bfR").appendChild(p); $("bfC").hidden = false; return; }
      $("bfN").value = nom.replace(/\s*·.*$/, ""); $("bfT").value = tel; $("bfE").hidden = true;
      $("bfD").onsubmit = function(e){ e.preventDefault(); var a = $("bfN").value.trim(), b = $("bfT").value.replace(/\D/g, ""), er = a.length < 2 ? "Escriba su nombre." : b.length < 8 ? "Escriba los 8 números de su WhatsApp." : ""; $("bfE").hidden = !er; $("bfE").textContent = er; if (er) return; nom = a; ls("dlx-chat-nombre", a); ls("dlx-tel", b.slice(-8)); var bt = this.querySelector("button"); bt.disabled = true; va().catch(mal).then(function(){ bt.disabled = false; }); };
      if (nom && tel.length === 8) va().catch(mal); else $("bfD").hidden = false; }
  }
  window.DLX_BUSCA_FOTO = ventana;

  /* 📷 dentro de la barra de arriba y un botón grande en el catálogo y en la página principal */
  function poner(){
    [].forEach.call(document.querySelectorAll("form.dlx-q,form.dx-q"), function(f){ if (f.querySelector(".bfI")) return; var b = document.createElement("button"); b.type = "button"; b.className = "bfI"; b.title = "Buscar con una foto"; b.setAttribute("aria-label", "Buscar con una foto"); b.innerHTML = CAM; b.onclick = function(e){ e.preventDefault(); e.stopPropagation(); ventana(); }; f.insertBefore(b, f.querySelector("button")); });
    var q = $("q"); if (q && q.classList.contains("search") && !$("bfCat")) { var g = document.createElement("button"); g.type = "button"; g.id = "bfCat"; g.className = "bfB"; g.innerHTML = CAM + "Buscar con una foto"; g.onclick = ventana; q.insertAdjacentElement("afterend", g); }
    /* página principal: debajo del menú, antes de la portada */
    var h = document.querySelector(".dx-hero"); if (h && !$("bfIni")) { var w = document.createElement("div"), z = document.createElement("button"); w.className = "dx-w"; z.type = "button"; z.id = "bfIni"; z.className = "bfB"; z.innerHTML = CAM + "Buscar con una foto"; z.onclick = ventana; w.appendChild(z); h.parentNode.insertBefore(w, h); }
    if (!$("bfCss")) { var st = document.createElement("style"); st.id = "bfCss"; st.textContent = CSS; document.head.appendChild(st); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", poner); else poner(); setTimeout(poner, 800); setTimeout(poner, 2500);
})();
