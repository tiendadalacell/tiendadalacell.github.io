/* DALACELL STORE · Panel → 📲 Apps: quién usa las apps, versiones, errores y cambios sin subir.
   Lee lo que manda apps-monitor.js (tablas apps_uso y apps_errores de Supabase). Solo el dueño lo ve.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  var C = window.SUPA || {}, ADM = String(C.admin || "brianyzaack@gmail.com").toLowerCase();
  var REF = (/https:\/\/([^.]+)\./.exec(C.url || "") || [])[1], SKEY = "sb-" + REF + "-auth-token";
  var caja = document.getElementById("apkBox"); if (!caja) return;
  var TZ = "America/Costa_Rica";
  var APPS = {
    "com.dalacell.tienda":      { n: "DALACELL STORE", i: "📱", d: "App principal (administración)" },
    "com.dalacell.clientes":    { n: "Tienda en línea", i: "🛍️", d: "App de clientes: tienda, registro y Mi cuenta" },
    "com.dalacell.equipo":      { n: "Equipo DALACELL", i: "👥", d: "Colaboradores y mensajeros" },
    "com.dalacell.proveedores": { n: "Proveedores",    i: "🤝", d: "Pedidos a proveedores" },
    "web":                      { n: "App web instalada", i: "🌐", d: "Instalada desde el navegador" }
  };
  function nomApp(a){ var x = APPS[a]; return x ? x.i + " " + x.n : "❓ " + (a || "?"); }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }
  function fecha(t){ if (!t) return ""; return new Date(t).toLocaleString("es-CR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "numeric", minute: "2-digit" }); }
  function hace(t){
    if (!t) return ""; var s = Math.max(0, (Date.now() - new Date(t).getTime()) / 1000);
    if (s < 90) return "hace un momento"; var m = Math.round(s / 60); if (m < 60) return "hace " + m + " min";
    var h = Math.round(m / 60); if (h < 24) return "hace " + h + (h === 1 ? " hora" : " horas");
    var d = Math.round(h / 24); return "hace " + d + (d === 1 ? " día" : " días");
  }
  function diaCR(t){ return new Date(t).toLocaleDateString("en-CA", { timeZone: TZ }); }

  /* Sesión del dueño en la nube (la misma de nube-dueno.js) */
  function ses(){ try { return JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (_) { return null; } }
  async function token(){
    var s = ses(); if (!s || !s.access_token) return null;
    if (String((s.user || {}).email || "").toLowerCase() !== ADM) return null;
    if (s.expires_at && s.expires_at * 1000 < Date.now() + 60000) {
      if (!s.refresh_token) return null;
      try {
        var r = await fetch(C.url + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: s.refresh_token }) });
        if (!r.ok) return null; var n = await r.json(); n.expires_at = n.expires_at || Math.floor(Date.now() / 1000) + (n.expires_in || 3600);
        localStorage.setItem(SKEY, JSON.stringify(n)); s = n;
      } catch (_) { return null; }
    }
    return s.access_token;
  }
  async function api(path, opt){
    var t = await token(); if (!t) { var e0 = new Error("sesion"); e0.sesion = 1; throw e0; }
    opt = opt || {};
    var r = await fetch(C.url + path, Object.assign({}, opt, { cache: "no-store", headers: Object.assign({ apikey: C.key, Authorization: "Bearer " + t, "Content-Type": "application/json" }, opt.headers || {}) }));
    if (!r.ok) { var tx = await r.text(), e = new Error(tx); e.st = r.status; throw e; }
    return r.status === 204 ? null : r.json().catch(function(){ return null; });
  }
  window.DLX_APPS_API = { api: api }; /* lo usa panel-compus.js */
  function jget(u){ return fetch(u + (u.indexOf("?") < 0 ? "?" : "&") + "_=" + Date.now(), { cache: "no-store" }).then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; }); }

  /* ---------- Pantalla ---------- */
  var st = document.createElement("style");
  st.textContent =
    "#apsMon{flex-basis:100%;display:grid;gap:14px;border-top:1px solid var(--l);padding-top:14px}" +
    "#apsMon h3{margin:0;font-size:1.05rem}" +
    "#apsMon .ah{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}" +
    "#apsMon .ab{border:1px solid var(--l);background:var(--s);color:var(--i);border-radius:999px;padding:8px 14px;font:inherit;font-size:.9rem;cursor:pointer;min-height:40px}" +
    "#apsMon .ab.pri{background:var(--a);border-color:var(--a);color:#fff;font-weight:700}" +
    "#apsMon .ab[aria-pressed=true]{background:var(--a);border-color:var(--a);color:#fff}" +
    "#apsMon .ab.del{color:#C2361F}#apsMon .ab[data-armed]{background:#C2361F;color:#fff;border-color:#C2361F}" +
    "#apsMon .ak{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}" +
    "#apsMon .ak div{border:1px solid var(--l);border-radius:14px;padding:10px 12px;background:var(--bg)}" +
    "#apsMon .ak b{display:block;font-size:1.5rem;line-height:1.1}#apsMon .ak small{color:var(--m)}" +
    "#apsMon .ak .mal b{color:#C2361F}#apsMon .ak .ok b{color:#16a34a}" +
    "#apsMon .aa{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}" +
    "#apsMon .aa div{border:1px solid var(--l);border-radius:14px;padding:12px;display:grid;gap:3px}" +
    "#apsMon .aa small{color:var(--m)}#apsMon .chip{display:inline-block;padding:2px 10px;border-radius:999px;font-weight:700;font-size:.8rem;width:max-content}" +
    "#apsMon .verde{background:#16a34a26;color:#15803d}#apsMon .amar{background:#f59e0b2e;color:#a16207}#apsMon .roja{background:#dc262622;color:#b91c1c}#apsMon .gris{background:#64748b22;color:var(--m)}" +
    "#apsMon .af{display:flex;gap:6px;flex-wrap:wrap}" +
    "#apsMon .ad{display:grid;gap:10px}" +
    "#apsMon .dv{border:1px solid var(--l);border-radius:14px;padding:12px;display:grid;gap:6px}" +
    "#apsMon .dv.vivo{border-color:#16a34a;box-shadow:0 0 0 2px #16a34a22}" +
    "#apsMon .dv .t{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}" +
    "#apsMon .dv .t b{font-size:1rem}#apsMon .dv .c{display:flex;gap:6px;flex-wrap:wrap}#apsMon .dv small{color:var(--m)}" +
    "#apsMon .er{border-left:4px solid #dc2626;background:var(--bg);border-radius:10px;padding:8px 12px;display:grid;gap:2px;font-size:.88rem}" +
    "#apsMon .er code{white-space:pre-wrap;word-break:break-word;font-size:.82rem}" +
    "#apsMon .nota2{background:#f59e0b1f;border:1px solid #f59e0b66;border-radius:12px;padding:12px;font-size:.92rem}" +
    "#apsMon .vac{color:var(--m)}#apsMon [hidden]{display:none!important}";
  document.head.appendChild(st);

  var box = document.createElement("div"); box.id = "apsMon";
  box.innerHTML =
    '<div class="ah"><h3>👀 Cómo están funcionando las apps</h3><div class="af"><button type="button" class="ab" id="apsRef">🔄 Actualizar</button></div></div>' +
    '<div id="apsAviso" hidden></div>' +
    '<div id="apsTodo" hidden>' +
      '<div class="ak" id="apsKpi"></div>' +
      '<div><b>Cada app</b><div class="aa" id="apsApps" style="margin-top:8px"></div></div>' +
      '<div><div class="ah"><b>📱 Celulares que la usan</b><div class="af" id="apsFil"></div></div>' +
        '<p class="vac" style="margin:6px 0 10px;font-size:.85rem">🟢 conectado ahora · 🟡 entró hoy · ⚪ antes. Sin internet un celular no puede avisar: cuando vuelve a conectarse, aquí sale cuánto tiempo estuvo sin internet.</p>' +
        '<div class="ad" id="apsDisp"></div></div>' +
      '<div><div class="ah"><b>⚠️ Errores de las apps</b><div class="af"><button type="button" class="ab del" id="apsBorrar">🧹 Borrar errores</button></div></div>' +
        '<div class="ad" id="apsErr" style="margin-top:8px"></div></div>' +
      '<small class="vac">Actualizado a las <span id="apsHora"></span> · Se refresca solo cada minuto mientras esta sección está abierta.</small>' +
    '</div>';
  caja.appendChild(box);
  var $ = function(i){ return document.getElementById(i); };

  var FIL = "todas", D = [], E = [], VC = null, VJ = null, PUB = null;
  function aviso(html){ $("apsAviso").innerHTML = html ? '<div class="nota2">' + html + '</div>' : ""; $("apsAviso").hidden = !html; }

  function estadoDe(d){
    var min = (Date.now() - new Date(d.ultimo).getTime()) / 60000;
    if (min < 10) return { c: "verde", t: "🟢 Conectado ahora", vivo: true };
    if (diaCR(d.ultimo) === diaCR(Date.now())) return { c: "amar", t: "🟡 Entró " + hace(d.ultimo) };
    return { c: "gris", t: "⚪ Última vez " + hace(d.ultimo) };
  }
  function versionDe(d){
    if (d.app === "web") {
      var w = VJ && VJ.paginas && d.pagina ? VJ.paginas[d.pagina] : null;
      if (!w || !d.pv) return { c: "gris", t: "Versión " + (d.pv || "?"), vieja: false };
      return String(w) === String(d.pv) ? { c: "verde", t: "✅ Al día", vieja: false } : { c: "amar", t: "⚠️ Página vieja (" + d.pv + " → " + w + ")", vieja: true };
    }
    if (!d.vc) return { c: "roja", t: "⚠️ APK muy vieja (sin número)", vieja: true };
    if (VC && d.vc < VC) return { c: "amar", t: "⚠️ APK vieja: " + d.vc + " (nueva: " + VC + ")", vieja: true };
    return { c: "verde", t: "✅ Al día (" + d.vc + ")", vieja: false };
  }
  function nombreDe(d){ return d.apodo || d.quien || d.modelo || "Celular sin nombre"; }

  function pintar(){
    var hoy = diaCR(Date.now()), hace30 = Date.now() - 30 * 864e5, hace7 = Date.now() - 7 * 864e5;
    var activos = D.filter(function(d){ return new Date(d.ultimo).getTime() >= hace30; });
    var ahora = D.filter(function(d){ return estadoDe(d).vivo; }).length;
    var deHoy = D.filter(function(d){ return diaCR(d.ultimo) === hoy; }).length;
    var viejas = activos.filter(function(d){ return versionDe(d).vieja; }).length;
    var pend = D.filter(function(d){ return d.pend; }).length;
    var err7 = E.filter(function(e){ return new Date(e.cuando).getTime() >= hace7; }).length;
    $("apsKpi").innerHTML =
      '<div><b>' + activos.length + '</b><small>Celulares (últimos 30 días)</small></div>' +
      '<div class="' + (ahora ? "ok" : "") + '"><b>' + ahora + '</b><small>Conectados ahora</small></div>' +
      '<div><b>' + deHoy + '</b><small>Entraron hoy</small></div>' +
      '<div class="' + (viejas ? "mal" : "") + '"><b>' + viejas + '</b><small>Con versión vieja</small></div>' +
      '<div class="' + (pend ? "mal" : "") + '"><b>' + pend + '</b><small>Con cambios sin subir</small></div>' +
      '<div class="' + (err7 ? "mal" : "") + '"><b>' + err7 + '</b><small>Errores (7 días)</small></div>';

    var orden = ["com.dalacell.tienda", "com.dalacell.clientes", "com.dalacell.equipo", "com.dalacell.proveedores", "web"];
    $("apsApps").innerHTML = orden.map(function(a){
      var x = APPS[a], ds = activos.filter(function(d){ return d.app === a; }), hoyN = ds.filter(function(d){ return diaCR(d.ultimo) === hoy; }).length;
      var est;
      if (a === "com.dalacell.clientes") est = PUB === null ? '<span class="chip gris">Revisando…</span>' : PUB ? '<span class="chip verde">✅ Publicada</span>' : '<span class="chip amar">🛠️ Página en reparación</span>';
      else if (a === "web") est = '<span class="chip verde">✅ Activa</span>';
      else est = '<span class="chip verde">✅ Activa (uso interno)</span>';
      var ver = a === "web" ? "Se actualiza sola" : (VC ? "Última APK: " + VC : "");
      return '<div><b>' + x.i + " " + esc(x.n) + '</b><small>' + esc(x.d) + '</small>' + est +
        '<small>' + ds.length + (ds.length === 1 ? " celular" : " celulares") + " · " + hoyN + " hoy" + (ver ? " · " + ver : "") + '</small></div>';
    }).join("");

    var hay = {}; D.forEach(function(d){ hay[d.app] = 1; });
    var fils = [["todas", "Todas"]].concat(orden.filter(function(a){ return hay[a]; }).map(function(a){ return [a, nomApp(a)]; }));
    if (!hay[FIL]) FIL = "todas";
    $("apsFil").innerHTML = fils.map(function(f){ return '<button type="button" class="ab" data-f="' + f[0] + '" aria-pressed="' + (FIL === f[0]) + '">' + esc(f[1]) + '</button>'; }).join("");

    var lista = D.filter(function(d){ return FIL === "todas" || d.app === FIL; }).sort(function(a, b){ return new Date(b.ultimo) - new Date(a.ultimo); });
    $("apsDisp").innerHTML = lista.length ? lista.map(function(d){
      var e = estadoDe(d), v = versionDe(d), chips = ['<span class="chip ' + e.c + '">' + e.t + '</span>', '<span class="chip ' + v.c + '">' + esc(v.t) + '</span>'];
      if (d.pend) chips.push('<span class="chip roja">⏳ Tiene cambios sin subir</span>');
      if (d.errores) chips.push('<span class="chip roja">⚠️ ' + d.errores + (d.errores === 1 ? " error" : " errores") + '</span>');
      var sr = "";
      if (d.sin_red_desde && d.sin_red_hasta) {
        var mins = Math.round((new Date(d.sin_red_hasta) - new Date(d.sin_red_desde)) / 60000);
        var dur = mins < 60 ? mins + " min" : (Math.round(mins / 6) / 10) + " horas";
        sr = '<small>📴 Última vez sin internet: ' + fecha(d.sin_red_desde) + ' (' + dur + ')</small>';
      }
      var det = [nomApp(d.app), d.modelo ? esc(d.modelo) + (d.android ? " · Android " + esc(d.android) : "") : "", d.pagina ? "Página: " + esc(d.pagina) : ""].filter(Boolean).join(" · ");
      return '<div class="dv' + (e.vivo ? " vivo" : "") + '"><div class="t"><b>' + esc(nombreDe(d)) + '</b><div class="af">' +
        '<button type="button" class="ab" data-ren="' + esc(d.disp) + '">✏️ Nombre</button>' +
        '<button type="button" class="ab del" data-del="' + esc(d.disp) + '">🗑️ Quitar</button></div></div>' +
        (d.apodo && d.quien ? '<small>' + esc(d.quien) + '</small>' : "") +
        '<small>' + det + '</small><div class="c">' + chips.join("") + '</div>' + sr +
        '<small>Primera vez: ' + fecha(d.primero) + ' · Última: ' + fecha(d.ultimo) + '</small></div>';
    }).join("") : '<p class="vac">Todavía ningún celular ha reportado. Apenas alguien abra una app con internet, aparece aquí (las apps ya instaladas también avisan, no hay que reinstalarlas).</p>';

    var porDisp = {}; D.forEach(function(d){ porDisp[d.disp] = d; });
    var errs = E.filter(function(e){ return FIL === "todas" || e.app === FIL; });
    $("apsErr").innerHTML = errs.length ? errs.slice(0, 40).map(function(e){
      var d = porDisp[e.disp];
      return '<div class="er"><b>' + esc(d ? nombreDe(d) : "Celular quitado") + ' · ' + esc(nomApp(e.app)) + (e.vc ? " (APK " + e.vc + ")" : "") + '</b>' +
        '<small>' + fecha(e.cuando) + ' · ' + hace(e.cuando) + (e.pagina ? " · Página: " + esc(e.pagina) : "") + '</small>' +
        '<code>' + esc(e.msg) + '</code>' + (e.donde ? '<small>' + esc(e.donde) + '</small>' : "") + '</div>';
    }).join("") + (errs.length > 40 ? '<p class="vac">…y ' + (errs.length - 40) + ' más.</p>' : "") : '<p class="vac">✅ Sin errores.</p>';
    $("apsBorrar").hidden = !E.length;
    $("apsHora").textContent = new Date().toLocaleTimeString("es-CR", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
  }

  var cargando = false;
  async function cargar(){
    if (cargando) return; cargando = true; $("apsRef").disabled = true;
    try {
      if (!C.url || !C.key) { aviso("☁️ Falta conectar la base de datos (Supabase). Vea <b>🛡️ Seguridad → ☁️ Conectar Supabase</b>."); $("apsTodo").hidden = true; return; }
      var extra = await Promise.all([jget("descargas/versiones.json"), jget("version.json"), jget("apk-clientes.json")]);
      VC = extra[0] && extra[0].vc ? +extra[0].vc : null; VJ = extra[1]; PUB = extra[2] ? extra[2].publicada !== false : null;
      var r = await Promise.all([
        api("/rest/v1/apps_uso?select=*&order=ultimo.desc&limit=1000"),
        api("/rest/v1/apps_errores?select=*&order=cuando.desc&limit=300")
      ]);
      D = (r[0] || []).filter(function(d){ return d.app !== "com.dalacell.windows" && !/^permiso:/.test(d.app); }); /* esos van en Permisos (panel-compus.js) */ E = r[1] || []; aviso(""); $("apsTodo").hidden = false; pintar();
    } catch (e) {
      $("apsTodo").hidden = true;
      if (e.sesion) aviso('🔐 Para ver las apps, entre a la nube con su correo de dueño (<b>' + esc(ADM) + '</b>).<br><button type="button" class="ab pri" id="apsEntrar" style="margin-top:10px">☁️ Entrar a la nube</button>');
      else if (/apps_uso|apps_errores|PGRST205|42P01|does not exist|schema cache/i.test(String(e.message)) || e.st === 404)
        aviso('🧩 Falta activar esto una sola vez en la base de datos:<ol style="margin:8px 0 0 18px;padding:0"><li>Entre a <a href="https://supabase.com/dashboard" target="_blank" rel="noopener"><b>supabase.com</b></a> con <b>' + esc(ADM) + '</b>.</li><li>Abra su proyecto → <b>SQL Editor</b> → <b>New query</b>.</li><li>Pegue todo el archivo <a href="APPS_MONITOR.sql" target="_blank" rel="noopener"><b>APPS_MONITOR.sql</b></a> y toque <b>Run</b>.</li><li>Vuelva aquí y toque <b>🔄 Actualizar</b>.</li></ol><p style="margin:8px 0 0">Desde ese momento, cada celular que abra una app empieza a aparecer aquí.</p>');
      else if (e.st === 401 || e.st === 403) aviso('🔐 La sesión de la nube se venció o no es la del dueño. Entre de nuevo.<br><button type="button" class="ab pri" id="apsEntrar" style="margin-top:10px">☁️ Entrar a la nube</button>');
      else aviso("📴 No se pudo revisar (" + esc(String(e.message || e).slice(0, 120)) + "). Revise el internet y toque 🔄 Actualizar.");
    } finally { cargando = false; $("apsRef").disabled = false; }
  }

  box.addEventListener("click", async function(ev){
    var b = ev.target.closest("button"); if (!b) return;
    if (b.id === "apsRef") return cargar();
    if (b.id === "apsEntrar") { var n = document.getElementById("nubeChip"); if (n) { n.click(); var k = setInterval(function(){ if (ses()) { clearInterval(k); cargar(); } }, 1500); setTimeout(function(){ clearInterval(k); }, 300000); } else alert("Recargue la página y vuelva a intentar."); return; }
    if (b.dataset.f) { FIL = b.dataset.f; pintar(); return; }
    if (b.dataset.ren) {
      var d = D.filter(function(x){ return x.disp === b.dataset.ren; })[0]; if (!d) return;
      var nv = prompt("Nombre para este celular (por ejemplo: Celular de Rosi):", d.apodo || d.quien || "");
      if (nv === null) return; nv = nv.trim().slice(0, 60);
      try { await api("/rest/v1/apps_uso?disp=eq." + encodeURIComponent(d.disp), { method: "PATCH", body: JSON.stringify({ apodo: nv || null }) }); d.apodo = nv || null; pintar(); }
      catch (e) { alert("No se pudo cambiar el nombre. Revise el internet."); }
      return;
    }
    if (b.dataset.del || b.id === "apsBorrar") {
      if (!b.dataset.armed) { b.dataset.armed = "1"; var t0 = b.textContent; b.textContent = "¿Seguro? Toque otra vez"; setTimeout(function(){ if (b.isConnected) { delete b.dataset.armed; b.textContent = t0; } }, 4000); return; }
      try {
        if (b.id === "apsBorrar") { await api("/rest/v1/apps_errores?id=gt.0", { method: "DELETE" }); await api("/rest/v1/apps_uso?errores=gt.0", { method: "PATCH", body: JSON.stringify({ errores: 0 }) }); }
        else { await api("/rest/v1/apps_errores?disp=eq." + encodeURIComponent(b.dataset.del), { method: "DELETE" }); await api("/rest/v1/apps_uso?disp=eq." + encodeURIComponent(b.dataset.del), { method: "DELETE" }); }
        cargar();
      } catch (e) { alert("No se pudo borrar. Revise el internet."); }
    }
  });

  /* Carga al abrir la sección y se refresca cada minuto mientras está abierta */
  var abierto = false;
  function visible(){ return !caja.hidden && caja.offsetParent !== null; }
  setInterval(function(){
    var v = visible();
    if (v && !abierto) { abierto = true; cargar(); }
    else if (!v) abierto = false;
  }, 700);
  setInterval(function(){ if (visible() && !document.hidden) cargar(); }, 60000);
})();
