/* DALACELL STORE · 📞 Llamadas del equipo: conexión con la nube (ver LLAMADAS.sql).
   Los avisos en vivo solo dicen "revise"; los datos siempre se piden con la llave de cada persona.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
window.LLRED = (function(){
  function sup(){ return window.SUPA && SUPA.url ? SUPA : { url: "", key: "" }; }
  async function rpc(ses, fn, x, o){
    var S = sup(), c = new AbortController(), t = setTimeout(function(){ c.abort(); }, 15000);
    try {
      var r = await fetch(S.url + "/rest/v1/rpc/" + fn, Object.assign({ method: "POST", cache: "no-store", signal: c.signal,
        headers: { apikey: S.key, Authorization: "Bearer " + S.key, "Content-Type": "application/json" },
        body: JSON.stringify({ p: Object.assign({ q: ses.q, s: ses.s }, x || {}) }) }, o || {}));
      if (!r.ok) { var e = new Error("nube " + r.status); e.st = r.status; throw e; }
      return await r.json();
    } finally { clearTimeout(t); }
  }
  /* Canal de avisos en vivo. Se reconecta solo. */
  function canal(nombre, alToque){
    var ws = null, ref = 0, lat = 0, re = 0, esp = 1000, fin = false, ok = false;
    function env(topic, event, payload){ try { ws.send(JSON.stringify({ topic: topic, event: event, payload: payload || {}, ref: String(++ref), join_ref: "1" })); } catch (_) {} }
    function abrir(){
      if (fin) return; var S = sup();
      try { ws = new WebSocket(S.url.replace(/^http/, "ws") + "/realtime/v1/websocket?apikey=" + encodeURIComponent(S.key) + "&vsn=1.0.0"); } catch (_) { return otra(); }
      var yo = ws;
      ws.onopen = function(){ esp = 1000; env("realtime:" + nombre, "phx_join", { config: { broadcast: { ack: false, self: false }, presence: { key: "" }, postgres_changes: [], private: false } });
        clearInterval(lat); lat = setInterval(function(){ env("phoenix", "heartbeat"); }, 25000); };
      ws.onmessage = function(e){ var m; try { m = JSON.parse(e.data); } catch (_) { return; }
        if (m.event === "phx_reply" && m.topic === "realtime:" + nombre && m.payload && m.payload.status === "ok" && !ok) { ok = true; alToque("listo"); }
        if (m.event === "broadcast" && m.payload && m.payload.event === "toque") alToque("toque");
        if (m.event === "phx_error" || m.event === "phx_close") { try { yo.close(); } catch (_) {} } };
      ws.onclose = ws.onerror = function(){ if (yo === ws) { ws = null; otra(); } };
    }
    function otra(){ ok = false; clearInterval(lat); clearTimeout(re); if (fin) return; re = setTimeout(abrir, esp); esp = Math.min(esp * 2, 30000); }
    abrir();
    return { cerrar: function(){ fin = true; clearInterval(lat); clearTimeout(re); try { ws && ws.close(); } catch (_) {} }, ok: function(){ return ok; } };
  }
  /* Tono: "sale" (lo oye quien llama) o "entra" (timbre en la compu) */
  function tono(tipo){
    var ac, t; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return function(){}; }
    function pi(f, d, r, v){ var o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + d; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .03); g.gain.setValueAtTime(v, n + r - .05); g.gain.linearRampToValueAtTime(0, n + r); o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + r); }
    function una(){ if (tipo === "sale") { pi(425, 0, 1, .07); } else { [0, .22, .44, .9, 1.12, 1.34].forEach(function(d, i){ pi(i % 3 === 2 ? 988 : 784, d, .2, .22); }); } }
    try { ac.resume(); } catch (_) {} una(); t = setInterval(una, tipo === "sale" ? 4000 : 2800);
    return function(){ clearInterval(t); try { ac.close(); } catch (_) {} };
  }
  return { rpc: rpc, canal: canal, tono: tono };
})();
