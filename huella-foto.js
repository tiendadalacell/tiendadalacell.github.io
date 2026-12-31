/* DALACELL STORE · Comparador de fotos: "huella" de cada foto (forma, detalles y colores) y búsqueda dentro de capturas de pantalla.
   Lo usan "¿Quién lo tiene?" (quien-lo-tiene.js, solo el dueño) y "Buscar con una foto" (busca-foto.js, la tienda). Sin datos de nadie.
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
})(typeof window !== "undefined" ? window : this);
