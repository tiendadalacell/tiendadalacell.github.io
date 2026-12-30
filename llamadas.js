/* DALACELL STORE · 📞 Llamadas del equipo dentro del Chat: botones, historial y timbre.
   Lo usan chat-clientes.html (dueño, por equipo-chat.js) y colaborador.html. La llamada se ve en llamada.html.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
window.DLX_LLAM = (function(){
  var ses = null, canal = null, tm = 0, marco = null, vistas = {}, H = {}, alCambiar = null, ultPerd = "", pide = 0, act = false;
  var APP = /DalacellApp\//.test(navigator.userAgent), N = window.DalacellApp;
  var nat = function(){ return !!(N && N.llamRegistrar); };
  var esc = function(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
  var P = { tel: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>', cam: '<rect x="2" y="6" width="13" height="12" rx="2"/><path d="m15 11 7-4v10l-7-4"/>' };
  var svg = function(k, c){ return '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="' + c + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">' + P[k] + "</svg>"; };
  function nombre(id){ return id === "dueno" ? "DALACELL STORE" : ses && ses.nombres[id] || "Equipo DALACELL"; }

  /* Quién es en este aparato. llave = "eq1.<quién>.<secreto>" */
  function iniciar(llave, nombres){
    var x = String(llave || "").split("."); if (x[0] !== "eq1" || !x[2]) return false;
    var igual = ses && ses.q === x[1] && ses.s === x[2] && JSON.stringify(ses.nombres) === JSON.stringify(nombres || {});
    if (igual) return true; var otro = !ses || ses.q !== x[1] || ses.s !== x[2];
    ses = { q: x[1], s: x[2], nombres: nombres || {} };
    if (otro) { act = false; if (canal) canal.cerrar(); canal = null; activar(); } else if (act) registrar();
    return true;
  }
  function registrar(){ if (nat()) try { N.llamRegistrar(JSON.stringify({ q: ses.q, s: ses.s, nombres: ses.nombres, url: SUPA.url, key: SUPA.key })); } catch (_) {} }
  /* 📝 Machote: mientras el dueño no pegue LLAMADAS.sql, nadie ve botones, no se piden permisos y la APK no queda pendiente (no gasta batería). */
  async function activar(){
    var yo = ses, r; try { r = await LLRED.rpc(ses, "llam_yo"); } catch (e) { if (yo !== ses) return; if (e.st === 404) { if (nat()) try { N.llamSalir(ses.q); } catch (_) {} } else setTimeout(function(){ if (yo === ses && !act) activar(); }, 20000); return; }
    if (yo !== ses || act || r.no) return; act = true;
    if (nat()) registrar(); else if (!APP) escuchar(); /* APK vieja: no puede usar el micrófono */
    if (alCambiar) alCambiar("");
  }
  async function escuchar(){
    var yo = ses; try { var r = await LLRED.rpc(ses, "llam_yo"); if (yo !== ses) return; if (r.no) return; canal = LLRED.canal(r.canal, revisar); }
    catch (e) { setTimeout(function(){ if (yo === ses && !canal) escuchar(); }, e.st === 404 ? 90000 : 15000); return; }
    revisar();
  }
  async function revisar(){
    clearTimeout(tm); if (!ses) return;
    try { var r = await LLRED.rpc(ses, "llam_timbre");
      if (r.suena && !marco && !vistas[r.suena.id]) { vistas[r.suena.id] = 1; abrir({ m: "entra", id: r.suena.id, n: nombre(r.suena.de), video: r.suena.video }); }
      if (r.perd && r.perd.id !== ultPerd) { ultPerd = r.perd.id; if (H[r.perd.conv]) hist(r.perd.conv, true); }
    } catch (_) {}
    clearTimeout(tm); tm = setTimeout(revisar, canal && canal.ok() ? 20000 : 6000);
  }
  function abrir(d){
    if (nat()) { try { N.llamAbrir(JSON.stringify(d)); } catch (_) {} return; }
    if (marco) return;
    marco = document.createElement("iframe"); marco.allow = "camera; microphone; autoplay"; marco.title = "Llamada";
    marco.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483600;background:#0b0614";
    marco.src = "llamada.html#" + encodeURIComponent(JSON.stringify(d)); document.body.appendChild(marco);
    try { if (d.m === "entra" && document.hidden && window.Notification && Notification.permission === "granted") { var n = new Notification("📞 " + d.n, { body: d.video ? "Videollamada entrante" : "Llamada entrante", icon: "icono-v2-192.png", tag: "dlx-llam", requireInteraction: true }); n.onclick = function(){ window.focus(); n.close(); }; setTimeout(function(){ n.close(); }, 45000); } } catch (_) {}
  }
  function cerro(){ if (marco) { marco.remove(); marco = null; } Object.keys(H).forEach(function(c){ hist(c, true); }); revisar(); }
  function caja(html){
    var d = document.createElement("div"); d.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:#000b;display:grid;place-items:center;padding:16px;font:500 16px/1.45 system-ui,sans-serif";
    d.innerHTML = '<div role="dialog" aria-modal="true" style="width:min(430px,100%);max-height:90vh;overflow:auto;background:#160a28;color:#f3e8ff;border:1px solid #7c3aed;border-radius:18px;padding:18px;display:grid;gap:10px">' + html + '<button type="button" data-x style="min-height:46px;border-radius:12px;border:1px solid #ffffff33;background:transparent;color:#e9d5ff;font:700 15px system-ui;cursor:pointer">Cerrar</button></div>';
    d.addEventListener("click", function(e){ if (e.target === d || e.target.closest("[data-x]")) d.remove(); }); document.body.appendChild(d); return d;
  }
  var BT = "min-height:48px;border:0;border-radius:12px;background:#7c3aed;color:#fff;font:700 16px system-ui;cursor:pointer;padding:8px 14px";
  function llamar(conv, gente, video){
    if (APP && !nat()) { caja("<b>📲 Falta actualizar la app</b><span>Para llamar, instale la versión nueva. Cierre y abra la app, y toque <b>Actualizar</b> cuando salga el aviso.</span>"); return; }
    var ir = function(id){ abrir({ m: "sale", conv: conv, para: id, n: nombre(id), video: !!video }); };
    if (gente.length === 1) return ir(gente[0]);
    var d = caja("<b>¿A quién quiere " + (video ? "hacerle videollamada" : "llamar") + "?</b>" + gente.map(function(id){ return '<button type="button" data-q="' + esc(id) + '" style="' + BT + '">' + esc(nombre(id)) + "</button>"; }).join(""));
    d.addEventListener("click", function(e){ var b = e.target.closest("[data-q]"); if (b) { d.remove(); ir(b.dataset.q); } });
  }
  /* A quién puede llamar en un chat: el dueño a cualquiera; los demás al dueño, o al otro si el chat es de dos. */
  function gente(m){ if (!ses) return []; m = (m || []).filter(function(x){ return x && x !== ses.q && x !== "dueno"; });
    if (ses.q === "dueno") return m; return m.length === 1 ? [m[0], "dueno"] : ["dueno"]; }
  function botones(conv, m){ if (!act) return ""; var g = gente(m); if (!g.length) return "";
    return [["tel", "Llamar", 0], ["cam", "Videollamada", 1]].map(function(x){ return '<button type="button" data-llam="' + esc(conv) + '" data-v="' + x[2] + '" data-g="' + esc(g.join(",")) + '" title="' + x[1] + '" aria-label="' + x[1] + '" style="flex:none;display:inline-grid;place-items:center;width:46px;height:42px;padding:0;border:0;border-radius:12px;background:#16a34a;cursor:pointer">' + svg(x[0], "#fff") + "</button>"; }).join(""); }
  /* Historial: se mezcla por hora con los mensajes del mismo chat */
  function hist(conv, ya){
    var h = H[conv] = H[conv] || { l: [], t: 0 }; if (!ses || !act || (!ya && Date.now() - h.t < 25000)) return h.l; h.t = Date.now();
    LLRED.rpc(ses, "llam_hist", { conv: conv }).then(function(r){ var l = r.l || []; if (JSON.stringify(l) !== JSON.stringify(h.l)) { h.l = l; if (alCambiar) alCambiar(conv); } }, function(){}); return h.l;
  }
  function mezclar(conv, msgs){ var l = hist(conv).map(function(x){ return { ll: x, f: new Date(x.f).toISOString() }; }); return l.length ? msgs.concat(l).sort(function(a, b){ return a.f < b.f ? -1 : a.f > b.f ? 1 : 0; }) : msgs; }
  function fila(conv, m, claro){
    var x = m.ll, yo = x.de === ses.q, otro = yo ? x.para : x.de, ok = x.est === "fin", k = x.video ? "cam" : "tel", s = x.seg || 0;
    var t = ok ? (x.video ? "Videollamada" : "Llamada") + (yo ? " a " : " de ") + nombre(otro) : yo ? (x.est === "ocup" ? "Ocupado: " : x.est === "rech" ? "No pudo contestar: " : "No contestó: ") + nombre(otro) : (x.est === "rech" ? "Llamada rechazada de " : "Llamada perdida de ") + nombre(otro);
    var c = ok ? (claro ? "#15803d" : "#86efac") : yo ? (claro ? "#6b5b86" : "#c4b5fd") : (claro ? "#c81e1e" : "#fca5a5");
    var h = new Date(x.f).toLocaleString("es-CR", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    return '<button type="button" data-llam="' + esc(conv) + '" data-v="' + (x.video ? 1 : 0) + '" data-g="' + esc(otro) + '" title="Tocar para llamar" style="align-self:center;margin:2px auto;display:flex;gap:11px;align-items:center;text-align:left;width:min(88%,380px);padding:10px 14px;border-radius:14px;border:1px solid ' + (claro ? "#d9cfee" : "#ffffff2b") + ";background:" + (claro ? "#faf7ff" : "#ffffff0d") + ";color:" + (claro ? "#1f1630" : "#fff") + ';font:500 15px/1.35 system-ui;cursor:pointer">' + svg(k, c) + '<span style="min-width:0"><b style="display:block;overflow-wrap:anywhere">' + esc(t) + '</b><small style="opacity:.8">' + (ok ? (s >= 60 ? Math.floor(s / 60) + " min " : "") + s % 60 + " s · " : "") + esc(h) + (ok ? "" : " · Toque para llamar") + "</small></span></button>";
  }
  /* Aviso para dejar el timbre bien puesto en la APK, y servidor de apoyo (solo el dueño) */
  function estado(){ try { return nat() ? JSON.parse(N.llamEstado()) : null; } catch (_) { return null; } }
  function ajustes(){ if (!ses) return ""; var e = estado(), mal = act && e && !(e.avisos && e.mic && e.bateria && e.pantalla);
    return (mal ? '<button type="button" data-llper style="display:block;width:calc(100% - 20px);margin:10px;min-height:48px;text-align:left;border:0;border-radius:12px;padding:10px 14px;background:#b45309;color:#fff;font:700 15px system-ui;cursor:pointer">🔔 Toque aquí para que las llamadas timbren con la app cerrada</button>' : "") +
      (ses.q === "dueno" ? '<button type="button" data-llapo style="margin:10px;border:0;background:none;color:#c4b5fd;text-decoration:underline;font:600 14px system-ui;cursor:pointer;min-height:40px">⚙️ Ajustes de llamadas</button>' : ""); }
  async function apoyo(){
    var d = caja("<b>⚙️ Ajustes de llamadas</b><div data-est role='status' style='display:grid;gap:8px'>Revisando…</div><b style='margin-top:8px'>Servidor de apoyo (opcional)</b><span style='font-size:14px;color:#d6c6f3'>Solo hace falta si con datos móviles no conectan. Se copia del servicio que contrate.</span><label>Direcciones (una por línea)<textarea data-u rows='3' placeholder='turn:…'></textarea></label><label>Usuario<input data-n autocomplete='off'></label><label>Contraseña del servidor<input data-c type='password' autocomplete='new-password'></label><button type='button' data-ok style='" + BT + "'>Guardar</button><span data-m role='status' style='font-size:14px'></span>");
    d.querySelectorAll("label").forEach(function(l){ l.style.cssText = "display:grid;gap:4px;font-size:14px;font-weight:700"; l.lastElementChild.style.cssText = "width:100%;min-height:44px;border-radius:10px;border:1px solid #a855f766;background:#ffffff10;color:#fff;padding:8px 10px;font:16px system-ui"; });
    var q = function(s){ return d.querySelector(s); }; revisa();
    async function revisa(){ var E = q("[data-est]"); try { await LLRED.rpc(ses, "llam_yo"); E.textContent = "✅ Las llamadas están activadas."; if (!act) activar(); }
      catch (e) { if (e.st !== 404) { E.textContent = "No se pudo revisar. Vea el internet."; return; }
        E.innerHTML = "<span>📝 En machote: su equipo todavía no ve las llamadas. Para activarlas:</span><button type='button' data-cop style='" + BT + "'>1. Copiar el código</button><a href='https://supabase.com/dashboard/project/kerqjontlqwzfjljfenv/sql/new' target='_blank' rel='noopener' style='color:#c4b5fd;font-weight:700;min-height:40px;display:flex;align-items:center'>2. Abrir Supabase, pegar y tocar Run ↗</a><button type='button' data-rev style='" + BT + ";background:#15803d'>3. Ya lo hice, revisar</button>";
        E.querySelector("[data-rev]").onclick = revisa;
        E.querySelector("[data-cop]").onclick = async function(){ var b = this; try { var t = await (await fetch("LLAMADAS.sql?_=" + Date.now(), { cache: "no-store" })).text(); if (t.indexOf("llam_iniciar") < 0) throw 0;
          try { await navigator.clipboard.writeText(t); } catch (_) { var x = document.createElement("textarea"); x.value = t; d.appendChild(x); x.select(); var si = document.execCommand("copy"); x.remove(); if (!si) throw 0; } b.textContent = "✅ Copiado"; } catch (_) { b.textContent = "No se pudo copiar. Intente otra vez."; } }; } }
    try { var r = await LLRED.rpc(ses, "llam_yo"), a = r.apoyo || {}; q("[data-u]").value = (a.urls || []).join("\n"); q("[data-n]").value = a.username || ""; q("[data-c]").value = a.credential || ""; } catch (_) {}
    q("[data-ok]").onclick = async function(){ var u = q("[data-u]").value.split(/[\s,]+/).filter(Boolean), m = q("[data-m]");
      if (u.some(function(x){ return !/^turns?:/.test(x); })) { m.textContent = "Cada dirección debe empezar con turn: o turns:"; return; }
      try { var r = await LLRED.rpc(ses, "llam_apoyo", { d: u.length ? { urls: u, username: q("[data-n]").value.trim(), credential: q("[data-c]").value.trim() } : null }); m.textContent = r.ok ? "✅ Guardado" : "No se pudo guardar"; } catch (_) { m.textContent = "No se pudo guardar. Revise el internet."; } };
  }
  document.addEventListener("click", function(e){ var b = e.target.closest && e.target.closest("[data-llam]");
    if (b) { e.preventDefault(); if (Date.now() - pide < 800) return; pide = Date.now(); llamar(b.dataset.llam, b.dataset.g.split(","), b.dataset.v === "1"); return; }
    if (e.target.closest && e.target.closest("[data-llper]")) { try { N.llamPermisos(); } catch (_) {} return; }
    if (e.target.closest && e.target.closest("[data-llapo]")) apoyo(); });
  document.addEventListener("visibilitychange", function(){ if (document.hidden || !ses) return; if (nat() || APP) Object.keys(H).forEach(function(c){ hist(c, true); }); else revisar(); });
  function salir(){ if (canal) canal.cerrar(); canal = null; clearTimeout(tm); var q = ses && ses.q; ses = null; H = {}; if (nat()) try { N.llamSalir(q || ""); } catch (_) {} }
  return { iniciar: iniciar, ses: function(){ return ses && { q: ses.q, s: ses.s }; }, cerro: cerro, botones: botones, mezclar: mezclar, fila: fila, ajustes: ajustes, salir: salir, cambia: function(f){ alCambiar = f; } };
})();
