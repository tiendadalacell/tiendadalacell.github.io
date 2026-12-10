/* DALACELL STORE · 📱 Reporte de las apps para el Panel (Apps).
   Solo corre dentro de las apps instaladas (APK o app web instalada). Cada 5 minutos manda:
   qué app es, versión, página, modelo del celular, quién la usa, si hay cambios sin subir y cuándo estuvo sin internet.
   También manda los errores que salgan. Solo el dueño lo ve en Panel → 📲 Apps.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  if (window.__dlxMon) return; window.__dlxMon = 1;
  var ua = navigator.userAgent, m = ua.match(/DalacellApp\/\d+ \(([\w.]+)\)(?: DlxVer\/(\d+))?/), app, vc = null;
  if (m) { app = m[1]; vc = m[2] ? +m[2] : null; }
  else {
    var sa = false; try { sa = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (_) {}
    if (!sa) return;
    app = "web";
  }
  var LS = { g: function(k){ try { return localStorage.getItem(k); } catch (_) { return null; } },
             s: function(k, v){ try { localStorage.setItem(k, v); } catch (_) {} },
             d: function(k){ try { localStorage.removeItem(k); } catch (_) {} } };
  var PV = window.__PV || {}, PAG = PV.P || (location.pathname.split("/").pop() || "index.html");

  function idDisp(){
    var d = LS.g("dalacell-dispositivo");
    if (!d || d.length < 12) {
      var a = new Uint8Array(12); crypto.getRandomValues(a);
      d = "d" + Array.prototype.map.call(a, function(b){ return ("0" + b.toString(16)).slice(-2); }).join("");
      LS.s("dalacell-dispositivo", d);
    }
    return d;
  }
  var DISP = idDisp();

  function modelo(){
    var x = ua.match(/Android [\d.]+; ([^;)]+?)(?: Build\/[^;)]*)?[;)]/);
    if (x && x[1] && !/^(K|wv)$/.test(x[1].trim())) return x[1].trim();
    if (/iPhone/.test(ua)) return "iPhone"; if (/iPad/.test(ua)) return "iPad";
    if (/Windows/.test(ua)) return "Computadora Windows"; if (/Mac OS X/.test(ua)) return "Mac";
    return null;
  }
  function android(){ var x = ua.match(/Android ([\d.]+)/); return x ? x[1] : null; }
  function jp(k, ses){ try { return JSON.parse((ses ? sessionStorage.getItem(k) : null) || LS.g(k) || "null"); } catch (_) { return null; } }
  function quien(){
    try {
      if (LS.g("dalacell-gh-token") || sessionStorage.getItem("dalacell-admin-abierto")) return "Dueño";
      var c = jp("dalacell-colab-sesion", true); if (c && c.n) return "Colaborador: " + c.n;
      var s = jp("dalacell-sub", true) || jp("dalacell-sub-rec"); if (s && s.u) return "Subadministrador: " + s.u;
      var r = jp("dalacell-mi-registro"); if (r && (r.nombre || r.n)) return "Cliente: " + (r.nombre || r.n);
    } catch (_) {}
    return null;
  }
  /* Cambios sin subir: solo cuenta si llevan más de 2 minutos sin guardarse (el guardado automático tarda unos segundos) */
  var sucioDesde = 0;
  function sucio(){ try { if (typeof dirty !== "undefined" && dirty) return true; } catch (_) {} return !!window.DLX_PEND; }
  setInterval(function(){ if (sucio()) { if (!sucioDesde) sucioDesde = Date.now(); } else sucioDesde = 0; }, 15000);
  function pendiente(){ return !!sucioDesde && sucio() && Date.now() - sucioDesde > 120000; }

  function supa(){ return window.SUPA && window.SUPA.url && window.SUPA.key ? window.SUPA : null; }
  function conSupa(fn){
    if (supa()) return fn();
    if (!document.getElementById("dlxMonCfg")) {
      var s = document.createElement("script"); s.id = "dlxMonCfg"; s.src = "supabase-config.js?v=" + Date.now();
      s.onload = function(){ if (supa()) fn(); }; (document.head || document.documentElement).appendChild(s);
    } else setTimeout(function(){ if (supa()) fn(); }, 1500);
  }
  function rpc(fn, body){
    var S = supa(); if (!S) return Promise.reject(new Error("sin base"));
    return fetch(S.url + "/rest/v1/rpc/" + fn, { method: "POST", keepalive: true,
      headers: { "apikey": S.key, "Content-Type": "application/json" }, body: JSON.stringify({ p: body }) })
      .then(function(r){ if (!r.ok) throw new Error("rpc " + r.status); });
  }

  /* Sin internet: anota desde cuándo y hasta cuándo, y lo manda cuando vuelve */
  function offline(){ if (!LS.g("dalacell-mon-srd")) LS.s("dalacell-mon-srd", new Date().toISOString()); LS.d("dalacell-mon-srh"); }
  function online(){ if (LS.g("dalacell-mon-srd") && !LS.g("dalacell-mon-srh")) LS.s("dalacell-mon-srh", new Date().toISOString()); latido(); setTimeout(enviarErrores, 1500); }
  addEventListener("offline", offline); addEventListener("online", online);
  if (navigator.onLine === false) offline();

  var ultimo = 0;
  function latido(){
    if (navigator.onLine === false) return;
    var ahora = Date.now(); if (ahora - ultimo < 20000) return; ultimo = ahora;
    conSupa(function(){
      var srd = LS.g("dalacell-mon-srd"), srh = LS.g("dalacell-mon-srh");
      rpc("app_latido", { disp: DISP, app: app, vc: vc, pagina: PAG, pv: PV.V || null, quien: quien(), modelo: modelo(),
        android: android(), pend: pendiente(), srd: srh ? srd : null, srh: srh || null })
        .then(function(){ if (srh) { LS.d("dalacell-mon-srd"); LS.d("dalacell-mon-srh"); } })
        .catch(function(){});
    });
  }

  /* Errores: se guardan aquí y se mandan cuando hay internet */
  var COLA = "dalacell-mon-err", vistos = {};
  function anotar(msg, donde){
    msg = String(msg || "").slice(0, 400); if (!msg || /^Script error\.?$/i.test(msg) || /ResizeObserver loop/i.test(msg)) return;
    var k = msg + "|" + (donde || ""); if (vistos[k]) return; vistos[k] = 1;
    var q = []; try { q = JSON.parse(LS.g(COLA) || "[]") || []; } catch (_) {}
    if (q.length >= 20) return;
    q.push({ msg: msg, donde: String(donde || "").slice(0, 200), pagina: PAG, t: new Date().toISOString() }); LS.s(COLA, JSON.stringify(q));
    setTimeout(enviarErrores, 800);
  }
  var enviando = false;
  function enviarErrores(){
    if (enviando || navigator.onLine === false) return;
    var q = []; try { q = JSON.parse(LS.g(COLA) || "[]") || []; } catch (_) {}
    if (!q.length) return; enviando = true;
    conSupa(function(){
      var e = q[0];
      rpc("app_error", { disp: DISP, app: app, vc: vc, pagina: e.pagina, msg: e.msg, donde: (e.donde ? e.donde + " · " : "") + e.t })
        .then(function(){ var r = []; try { r = JSON.parse(LS.g(COLA) || "[]") || []; } catch (_) {} r.shift(); LS.s(COLA, JSON.stringify(r)); enviando = false; if (r.length) setTimeout(enviarErrores, 500); })
        .catch(function(){ enviando = false; });
    });
    setTimeout(function(){ enviando = false; }, 15000);
  }
  addEventListener("error", function(e){
    if (!e || !(e instanceof ErrorEvent) || !e.message) return;
    var f = String(e.filename || "").split("/").pop().split("?")[0];
    anotar(e.message, f ? f + ":" + (e.lineno || 0) : "");
  }, true);
  addEventListener("unhandledrejection", function(e){
    var r = e && e.reason; var msg = r && (r.message || r) || "Error sin detalle";
    if (/Failed to fetch|NetworkError|Load failed|network/i.test(String(msg)) && navigator.onLine === false) return;
    anotar("Promesa: " + msg, "");
  });
  (window.__dlxErrPre || []).forEach(function(x){ anotar(x[0], x[1]); });
  window.DLX_ERROR = anotar; /* otras partes del programa pueden avisar un error: DLX_ERROR("No se pudo guardar", "donde") */

  function inicio(){ latido(); enviarErrores(); }
  if (document.readyState === "complete") setTimeout(inicio, 1500); else addEventListener("load", function(){ setTimeout(inicio, 1500); });
  setInterval(function(){ if (!document.hidden) latido(); }, 5 * 60000);
  document.addEventListener("visibilitychange", function(){ if (!document.hidden) latido(); });
  addEventListener("pagehide", function(){ ultimo = 0; latido(); });
})();
