/* DALACELL STORE · Códigos de producto neutros (no dicen de qué proveedor es cada producto). © 2026 DALACELL STORE.
   Cambia los códigos viejos por uno nuevo, siempre el mismo para cada producto. Los demás códigos no se tocan. */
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
  /* Cambia los códigos dentro de un catálogo [{cat, items:[{id…}]}]; dice cuántos cambió */
  function nidCat(C){ var n = 0; (C || []).forEach(function(c){ (c && c.items || []).forEach(function(i){ if (i && VIEJO.test(i.id)) { i.id = nid(i.id); n++; } }); }); return n; }
  /* Objeto con códigos como llaves (ej. proveedor de cada producto, carrito): agrega el código nuevo, deja el viejo */
  function nidLlaves(o){ var n = 0; if (!o || typeof o !== "object") return 0;
    Object.keys(o).forEach(function(k){ if (VIEJO.test(k)) { var k2 = nid(k); if (!(k2 in o)) { o[k2] = o[k]; n++; } } }); return n; }
  var API = { nid: nid, nidCat: nidCat, nidLlaves: nidLlaves, viejo: function(id){ return VIEJO.test(String(id || "")); } };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; return; }
  root.DLX_NID = API;
  /* Carrito del cliente: pasa los códigos viejos a los nuevos (una sola vez) */
  try { var ls = root.localStorage, c = JSON.parse(ls.getItem("dalacell-cart") || "{}") || {}, cam = false;
    Object.keys(c).forEach(function(k){ if (VIEJO.test(k)) { var k2 = nid(k); c[k2] = (+c[k2] || 0) + (+c[k] || 0); delete c[k]; cam = true; } });
    if (cam) ls.setItem("dalacell-cart", JSON.stringify(c)); } catch (_) {}
})(typeof window !== "undefined" ? window : this);
