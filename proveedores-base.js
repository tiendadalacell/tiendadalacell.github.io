/* DALACELL STORE · Lista de proveedores (la misma de Facturación) + los que usted agregó en este aparato. © 2026 DALACELL STORE. */
/* La lista de proveedores ya no va en la página pública: sale de su nube privada (se baja al entrar con su clave). */
window.PV_BASE = [];
window.DLX_PVS = function(){
  var l = []; try { l = JSON.parse(localStorage.getItem("dalacell-proveedores") || "[]") || []; } catch (_) {}
  var m = {}; l.forEach(function(p){ if (p && p.n) m[String(p.n).toUpperCase()] = p; });
  window.PV_BASE.forEach(function(x){ var n = x[0], t = String(x[1] || ""); if (!m[n]) m[n] = { n: n, tel: /^\d/.test(t.replace(/^PAGINA\s*/i, "")) ? t : "", web: /www\./i.test(t) ? t.replace(/^PAGINA\s*/i, "") : "" }; });
  var R = Object.keys(m).map(function(k){ return m[k]; }).sort(function(a, b){ return a.n.localeCompare(b.n, "es"); });
  /* privado: la lista completa queda guardada en este aparato y en su nube */
  if (R.length > l.length) { try { localStorage.setItem("dalacell-proveedores", JSON.stringify(R)); } catch (_) {} }
  return R;
};
