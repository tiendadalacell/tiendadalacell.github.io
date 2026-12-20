/* DALACELL STORE · Regreso a los códigos de producto de siempre. © 2026 DALACELL STORE.
   El 19/12/2026 se probaron códigos nuevos "pmx…" y se volvió a los de antes. Si algún aparato quedó con
   códigos de la prueba (productos sin publicar, carrito, portada), aquí se pasan otra vez a los de siempre. */
(function(root){
  "use strict";
  var VIEJO = /^p(jv|ab|dr|ic|jl|wm|jy|jz|in)/;
  function h53(s, seed){ var h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (var i = 0; i < s.length; i++){ var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)); }
  function nid(id){ id = String(id == null ? "" : id); if (!VIEJO.test(id)) return id;
    var a = h53("dlx|" + id, 7).toString(36), b = h53("dlx|" + id, 13).toString(36);
    return "pmx" + (a + b).replace(/[^a-z0-9]/g, "").slice(0, 12).padEnd(12, "0"); }
  var MAPA = null;
  function mapa(){ if (MAPA) return MAPA; MAPA = {};
    [root.CATALOGO_TODO, root.CATALOGO, root.BORRADOR && root.BORRADOR.C].forEach(function(C){ (C || []).forEach(function(c){ (c && c.items || []).forEach(function(i){
      if (i && VIEJO.test(i.id)) MAPA[nid(i.id)] = i.id; }); }); });
    return MAPA; }
  function id(x){ var m = mapa(); return m[x] || x; }
  function cat(C){ var m = mapa(), n = 0; (C || []).forEach(function(c){ (c && c.items || []).forEach(function(i){ if (i && m[i.id]) { i.id = m[i.id]; n++; } }); }); return n; }
  function llaves(o){ var m = mapa(), n = 0; if (!o || typeof o !== "object") return 0;
    Object.keys(o).forEach(function(k){ if (m[k]) { var v = m[k]; o[v] = (+o[v] || 0) + (+o[k] || 0); delete o[k]; n++; } }); return n; }
  root.DLX_VOLVER = { id: id, cat: cat, llaves: llaves };
})(typeof window !== "undefined" ? window : this);
