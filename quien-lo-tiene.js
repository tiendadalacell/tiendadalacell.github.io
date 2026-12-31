/* DALACELL STORE · 🔎 ¿Quién lo tiene? — Suba la foto que le mandó el cliente y el programa busca en las fotos
   de la tienda cuál producto es y qué proveedor (o proveedores) lo tienen. Solo para el dueño (Pedidos).
   Compara "huellas" de cada foto (forma, detalles y colores). Las huellas de las fotos de la tienda están en
   fotos-huellas.json; las fotos nuevas que todavía no tienen huella se calculan solas en este aparato.
   © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados. */
(function(root){
  "use strict";
  var MAXL = 512;            /* lado máximo con que se trabaja cada foto */
  var EXACTO = 0.17;         /* hasta aquí: es la misma foto (aunque venga recortada o reenviada) */
  var PARECIDO = 0.25;       /* hasta aquí: muy parecida (revisar) */

  /* ---------- Huella de una foto (igual en el programa y al preparar fotos-huellas.json) ---------- */
  function aRGB(px, w, h){ var o = new Float32Array(w * h * 3); for (var i = 0, j = 0; i < w * h; i++, j += 3){ o[j] = px[i * 4]; o[j + 1] = px[i * 4 + 1]; o[j + 2] = px[i * 4 + 2]; } return o; }
  function reducir(src, w, h, ch, W, H){
    var o = new Float32Array(W * H * ch), fx = w / W, fy = h / H;
    for (var y = 0; y < H; y++){
      var y0 = Math.floor(y * fy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * fy)); if (y1 > h) y1 = h;
      for (var x = 0; x < W; x++){
        var x0 = Math.floor(x * fx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * fx)); if (x1 > w) x1 = w;
        var n = (y1 - y0) * (x1 - x0);
        for (var c = 0; c < ch; c++){ var s = 0;
          for (var yy = y0; yy < y1; yy++){ var b = (yy * w) * ch + c; for (var xx = x0; xx < x1; xx++) s += src[b + xx * ch]; }
          o[(y * W + x) * ch + c] = s / n; }
      }
    }
    return o;
  }
  function recorte(rgb, w, h, x, y, cw, chh){ var o = new Float32Array(cw * chh * 3);
    for (var yy = 0; yy < chh; yy++) o.set(rgb.subarray(((y + yy) * w + x) * 3, ((y + yy) * w + x + cw) * 3), yy * cw * 3); return o; }
  function gris(rgb, n){ var g = new Float32Array(n); for (var i = 0; i < n; i++) g[i] = 0.299 * rgb[i * 3] + 0.587 * rgb[i * 3 + 1] + 0.114 * rgb[i * 3 + 2]; return g; }
  function desv(g, w, idx){ var s = 0, s2 = 0, n = idx.length; for (var k = 0; k < n; k++){ var v = g[idx[k]]; s += v; s2 += v * v; } var m = s / n; return Math.sqrt(Math.max(0, s2 / n - m * m)); }
  /* Quita bordes lisos (negros o blancos) de capturas de pantalla */
  function bordes(g, w, h){
    var t = 0, b = h, l = 0, r = w, TOL = 12, k, idx;
    var fila = function(y){ var a = new Array(w); for (k = 0; k < w; k++) a[k] = y * w + k; return a; };
    var col = function(x){ var a = []; for (k = t; k < b; k++) a.push(k * w + x); return a; };
    while (t < b - 10 && desv(g, w, fila(t)) < TOL) t++;
    while (b > t + 10 && desv(g, w, fila(b - 1)) < TOL) b--;
    while (l < r - 10 && desv(g, w, col(l)) < TOL) l++;
    while (r > l + 10 && desv(g, w, col(r - 1)) < TOL) r--;
    return { t: t, b: b, l: l, r: r };
  }
  /* Zona con contenido: quita franjas casi lisas aunque tengan un poco de texto (capturas de chat o estados) */
  function zona(g, w, h){
    var lisa = function(idx){ var v = idx.map(function(k){ return g[k]; }).sort(function(a, b){ return a - b; }), m = v[v.length >> 1], n = 0;
      for (var i = 0; i < v.length; i++) if (Math.abs(v[i] - m) < 18) n++; return n / v.length >= 0.82; };
    var t = 0, b = h, l = 0, r = w, k;
    var fila = function(y){ var a = []; for (k = l; k < r; k += 2) a.push(y * w + k); return a; };
    var col = function(x){ var a = []; for (k = t; k < b; k += 2) a.push(k * w + x); return a; };
    for (var vuelta = 0; vuelta < 2; vuelta++){
      while (t < b - 16 && lisa(fila(t))) t++;
      while (b > t + 16 && lisa(fila(b - 1))) b--;
      while (l < r - 16 && lisa(col(l))) l++;
      while (r > l + 16 && lisa(col(r - 1))) r--;
    }
    return { t: t, b: b, l: l, r: r };
  }
  var COS = (function(){ var c = []; for (var u = 0; u < 8; u++){ c[u] = []; for (var x = 0; x < 32; x++) c[u][x] = Math.cos(Math.PI * (2 * x + 1) * u / 64); } return c; })();
  function pHash(g32){ var d = new Float32Array(64);
    for (var v = 0; v < 8; v++) for (var u = 0; u < 8; u++){ var s = 0;
      for (var y = 0; y < 32; y++){ var cy = COS[v][y], fy = y * 32; for (var x = 0; x < 32; x++) s += g32[fy + x] * COS[u][x] * cy; }
      d[v * 8 + u] = s; }
    var m = Array.prototype.slice.call(d, 1).sort(function(a, b){ return a - b; }), med = (m[31] + m[31]) / 2;
    var bits = new Uint8Array(64); for (var i = 0; i < 64; i++) bits[i] = d[i] > med ? 1 : 0; return bits; }
  function dHash(g98){ var bits = new Uint8Array(64), k = 0; for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) bits[k++] = g98[y * 9 + x + 1] > g98[y * 9 + x] ? 1 : 0; return bits; }
  function miniatura(g16){ var t = new Float32Array(256), m = 0, i; for (i = 0; i < 256; i++) m += g16[i]; m /= 256; var n = 0;
    for (i = 0; i < 256; i++){ t[i] = g16[i] - m; n += t[i] * t[i]; } n = Math.sqrt(n) + 1e-6; for (i = 0; i < 256; i++) t[i] /= n; return t; }
  function colores(rgb48){ var hst = new Float32Array(128), n = 48 * 48;
    for (var i = 0; i < n; i++){ var R = rgb48[i * 3], G = rgb48[i * 3 + 1], B = rgb48[i * 3 + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn, hh = 0;
      if (d > 0){ if (mx === R) hh = 60 * (G - B) / d; else if (mx === G) hh = 120 + 60 * (B - R) / d; else hh = 240 + 60 * (R - G) / d; if (hh < 0) hh += 360; }
      var s = mx > 0 ? d / mx * 255 : 0, hb = Math.min(7, Math.floor(hh / 2 / 22.5)), sb = Math.min(3, Math.floor(s / 64)), vb = Math.min(3, Math.floor(mx / 64));
      hst[hb * 16 + sb * 4 + vb]++; }
    for (var j = 0; j < 128; j++) hst[j] /= n; return hst; }
  function huellaDe(rgb, w, h){
    var g = gris(rgb, w * h), B = bordes(g, w, h), cw = B.r - B.l, chh = B.b - B.t;
    var c = recorte(rgb, w, h, B.l, B.t, cw, chh), gc = gris(c, cw * chh);
    return { p: pHash(reducir(gc, cw, chh, 1, 32, 32)), d: dHash(reducir(gc, cw, chh, 1, 9, 8)), t: miniatura(reducir(gc, cw, chh, 1, 16, 16)), c: colores(reducir(c, cw, chh, 3, 48, 48)) };
  }
  /* De los píxeles (RGBA) de una foto a su huella; se achica primero a 512 px */
  function preparar(px, w, h){ var rgb = aRGB(px, w, h), k = Math.max(w, h) / MAXL;
    if (k > 1){ var W = Math.max(1, Math.round(w / k)), H = Math.max(1, Math.round(h / k)); rgb = reducir(rgb, w, h, 3, W, H); w = W; h = H; }
    return { rgb: rgb, w: w, h: h }; }
  function huellaFoto(px, w, h){ var P = preparar(px, w, h); return huellaDe(P.rgb, P.w, P.h); }
  /* La foto del cliente se prueba entera y con varios recortes (por si viene con marco, hora o texto) */
  function huellasConsulta(px, w, h, P, L){ P = P || preparar(px, w, h); L = L || [huellaDe(P.rgb, P.w, P.h)];
    [0.9, 0.8, 0.7, 0.6].forEach(function(f){ [[0.5, 0.5], [0.45, 0.5], [0.55, 0.5], [0.5, 0.45], [0.5, 0.55]].forEach(function(cc){
      var hh = Math.max(12, Math.floor(P.h * f)), ww = Math.max(12, Math.floor(P.w * f)), y = Math.round(P.h * cc[0] - hh / 2), x = Math.round(P.w * cc[1] - ww / 2);
      y = Math.max(0, Math.min(P.h - hh, y)); x = Math.max(0, Math.min(P.w - ww, x));
      L.push(huellaDe(recorte(P.rgb, P.w, P.h, x, y, ww, hh), ww, hh)); }); });
    /* la foto dentro de una captura de pantalla (chat, estado, galería) */
    var Z = zona(gris(P.rgb, P.w * P.h), P.w, P.h), zw = Z.r - Z.l, zh = Z.b - Z.t;
    if (zw >= 40 && zh >= 40 && zw * zh < P.w * P.h * 0.85){
      var zr = recorte(P.rgb, P.w, P.h, Z.l, Z.t, zw, zh); L.push(huellaDe(zr, zw, zh));
      [0.92, 0.84].forEach(function(f){ var hh = Math.floor(zh * f), ww = Math.floor(zw * f);
        L.push(huellaDe(recorte(zr, zw, zh, Math.floor((zw - ww) / 2), Math.floor((zh - hh) / 2), ww, hh), ww, hh));
        L.push(huellaDe(recorte(zr, zw, zh, 0, 0, zw, hh), zw, hh)); L.push(huellaDe(recorte(zr, zw, zh, 0, zh - hh, zw, hh), zw, hh)); }); }
    /* sin la franja de arriba o de abajo (hora, nombre, texto del chat) */
    [0.92, 0.85, 0.78].forEach(function(f){ var hh = Math.max(12, Math.floor(P.h * f));
      L.push(huellaDe(recorte(P.rgb, P.w, P.h, 0, 0, P.w, hh), P.w, hh)); L.push(huellaDe(recorte(P.rgb, P.w, P.h, 0, P.h - hh, P.w, hh), P.w, hh)); });
    return L; }

  /* 📱 Captura de pantalla (la app, un chat, un estado, Facebook): busca los rectángulos que hay adentro por sus orillas rectas
     y saca la huella de cada uno. La foto puede estar arriba, abajo o en una esquina. */
  function picos(v, n, sep, min){ var L = [], o = []; for (var i = 1; i < v.length - 1; i++) if (v[i] >= min && v[i] >= v[i - 1] && v[i] >= v[i + 1]) L.push(i);
    L.sort(function(a, b){ return v[b] - v[a]; }); for (var k = 0; k < L.length && o.length < n; k++) if (o.every(function(q){ return Math.abs(q - L[k]) > sep; })) o.push(L[k]); return o; }
  function rectangulos(P){
    var w = P.w, h = P.h, r = P.rgb, x, y, k, c, U = 14, V = new Uint8Array(w * h), T = new Int32Array(w * (h + 1)), fil = new Float32Array(h + 1), out = [], vis = {};
    var dif = function(a, b){ var m = 0; for (c = 0; c < 3; c++) m = Math.max(m, Math.abs(r[a * 3 + c] - r[b * 3 + c])); return m > U; };
    for (y = 1; y < h; y++){ var lar = 0, cor = 0, fa = 0; for (x = 0; x < w; x++){ if (dif(y * w + x, (y - 1) * w + x)) { cor++; fa = 0; } else if (++fa > 3) cor = 0; if (cor > lar) lar = cor; } fil[y] = lar / w; }
    for (y = 0; y < h; y++) for (x = 1; x < w; x++) V[y * w + x] = dif(y * w + x, y * w + x - 1) ? 1 : 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) T[(y + 1) * w + x] = T[y * w + x] + V[y * w + x];
    var Y = picos(fil, 16, 2, 0.12).concat([0, h]).sort(function(a, b){ return a - b; });
    for (var i = 0; i < Y.length; i++) for (var j = i + 1; j < Y.length; j++){ var a = Y[i], b = Y[j], hh = b - a; if (hh < 40) continue;
      var co = new Float32Array(w + 1); for (x = 1; x < w; x++) co[x] = (T[b * w + x] - T[a * w + x]) / hh;
      var X = picos(co, 6, 2, 0.35).concat([0, w]).sort(function(p, q){ return p - q; });
      for (var m = 0; m < X.length; m++) for (k = m + 1; k < X.length; k++){ var ww = X[k] - X[m], pr = ww / hh; if (ww < 40 || pr < 0.42 || pr > 2.3 || ww * hh < w * h * 0.05 || ww * hh > w * h * 0.97) continue;
        var id = [X[m] >> 1, a >> 1, ww >> 1, hh >> 1].join(); if (vis[id]) continue; vis[id] = 1;
        out.push({ x: X[m], y: a, w: ww, h: hh, f: (a ? fil[a] : 0.3) + (b < h ? fil[b] : 0.3) + (X[m] ? co[X[m]] : 0.3) + (X[k] < w ? co[X[k]] : 0.3) }); } }
    return out.sort(function(p, q){ return q.f - p.f; }).slice(0, 160);
  }
  function huellasCaptura(P){ return rectangulos(P).map(function(z){ var c = recorte(P.rgb, P.w, P.h, z.x, z.y, z.w, z.h), H = huellaDe(c, z.w, z.h); H.z = z; return H; }); }

  /* ---------- Guardar / leer huellas en texto ---------- */
  function bitsHex(b){ var s = ""; for (var i = 0; i < 64; i += 4) s += (b[i] * 8 + b[i + 1] * 4 + b[i + 2] * 2 + b[i + 3]).toString(16); return s; }
  function hexBits(s){ var b = new Uint8Array(64); for (var i = 0; i < 16; i++){ var v = parseInt(s[i], 16); b[i * 4] = v >> 3 & 1; b[i * 4 + 1] = v >> 2 & 1; b[i * 4 + 2] = v >> 1 & 1; b[i * 4 + 3] = v & 1; } return b; }
  function b64(u8){ if (typeof Buffer !== "undefined") return Buffer.from(u8).toString("base64"); var s = ""; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function deB64(s){ if (typeof Buffer !== "undefined") return new Uint8Array(Buffer.from(s, "base64")); var t = atob(s), u = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; }
  function aTexto(H){ var mt = 0, mc = 0, i; for (i = 0; i < 256; i++) mt = Math.max(mt, Math.abs(H.t[i])); for (i = 0; i < 128; i++) mc = Math.max(mc, H.c[i]);
    var t = new Uint8Array(256), c = new Uint8Array(128);
    for (i = 0; i < 256; i++) t[i] = (Math.round(H.t[i] / (mt || 1) * 127) + 256) & 255;
    for (i = 0; i < 128; i++) c[i] = Math.round(H.c[i] / (mc || 1) * 255);
    return bitsHex(H.p) + "|" + bitsHex(H.d) + "|" + b64(t) + "|" + b64(c); }
  function deTexto(s){ var a = String(s).split("|"), tq = deB64(a[2]), cq = deB64(a[3]), t = new Float32Array(256), c = new Float32Array(128), n = 0, sc = 0, i;
    for (i = 0; i < 256; i++){ t[i] = (tq[i] > 127 ? tq[i] - 256 : tq[i]); n += t[i] * t[i]; } n = Math.sqrt(n) || 1; for (i = 0; i < 256; i++) t[i] /= n;
    for (i = 0; i < 128; i++){ c[i] = cq[i]; sc += c[i]; } sc = sc || 1; for (i = 0; i < 128; i++) c[i] /= sc;
    return { p: hexBits(a[0]), d: hexBits(a[1]), t: t, c: c }; }

  /* ---------- Comparar ---------- */
  function ham(a, b){ var n = 0; for (var i = 0; i < 64; i++) if (a[i] !== b[i]) n++; return n; }
  /* Se queda con el recorte que mejor coincide (forma, detalles y colores juntos) */
  var BITS = (function(){ var t = new Uint8Array(65536); for (var i = 1; i < 65536; i++) t[i] = t[i >> 1] + (i & 1); return t; })();
  function pack(b){ var o = new Uint16Array(4); for (var i = 0; i < 64; i++) if (b[i]) o[i >> 4] |= 1 << (i & 15); return o; }
  function hamR(a, b){ return BITS[a[0] ^ b[0]] + BITS[a[1] ^ b[1]] + BITS[a[2] ^ b[2]] + BITS[a[3] ^ b[3]]; }
  function distancia(Q, F, tope){ var best = 9, lim = tope || 9; if (!F.P) { F.P = pack(F.p); F.D = pack(F.d); }
    for (var k = 0; k < Q.length; k++){ var q = Q[k]; if (!q.P) { q.P = pack(q.p); q.D = pack(q.d); }
      var s = (hamR(q.P, F.P) / 64 * 0.4 + hamR(q.D, F.D) / 64 * 0.3) * 0.8; if (s >= best || s > lim) continue;
      var dot = 0, cd = 0, i, a = q.t, b = F.t; for (i = 0; i < 256; i++) dot += a[i] * b[i]; s += (1 - dot) / 2 * 0.24; if (s >= best || s > lim) continue;
      a = q.c; b = F.c; for (i = 0; i < 128; i++) cd += Math.abs(a[i] - b[i]); s += cd / 2 * 0.2; if (s < best) best = s; }
    return best; }

  /* 📱 Busca la foto dentro de una captura. fotos: [{F, alt}]. A las que casi coinciden les acomoda la orilla del recorte.
     Agrega a Q las huellas que sirven y devuelve Q */
  function buscarCaptura(P, fotos, Q){
    var N = huellasCaptura(P), C = [], LEJOS = 0.33;
    fotos.forEach(function(o){ [o.F].concat(o.alt || []).forEach(function(F){ var d = distancia(N, F, LEJOS); if (d <= LEJOS) C.push({ F: F, d: d }); }); });
    C.sort(function(a, b){ return a.d - b.d; });
    if (C.length && C[0].d > 0.12) C.slice(0, 4).forEach(function(c){
      var z = null; N.some(function(H){ if (distancia([H], c.F) <= c.d + 1e-6) { z = H.z; return true; } }); if (!z) return;
      var L = [z.x, z.y, z.x + z.w, z.y + z.h], best = c.d, mejor = null;
      [8, 4, 2, 1].forEach(function(paso){ for (var k = 0; k < 4; k++) [-paso, paso].forEach(function(m){ var M = L.slice(); M[k] = Math.max(0, Math.min(k % 2 ? P.h : P.w, M[k] + m)); var w = M[2] - M[0], h = M[3] - M[1]; if (w < 36 || h < 36) return;
        var H = huellaDe(recorte(P.rgb, P.w, P.h, M[0], M[1], w, h), w, h), d = distancia([H], c.F); if (d < best - 1e-6) { best = d; L = M; mejor = H; } }); });
      if (mejor) N.push(mejor); });
    return Q.concat(N);
  }

  var QLT = { buscarCaptura: buscarCaptura, preparar: preparar, huellaDe: huellaDe, huellaFoto: huellaFoto, huellasConsulta: huellasConsulta, huellasCaptura: huellasCaptura, rectangulos: rectangulos, aTexto: aTexto, deTexto: deTexto, distancia: distancia, EXACTO: EXACTO, PARECIDO: PARECIDO };
  if (typeof module !== "undefined" && module.exports) { module.exports = QLT; return; }
  root.DLX_QLT = QLT;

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
