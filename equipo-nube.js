/* DALACELL STORE · Datos del equipo en Supabase con permiso por persona (ver EQUIPO.sql).
   Hace de puente: con una llave "eq1.<quién>.<secreto>" los archivos colab/… se leen y guardan en Supabase; con cualquier otra, en GitHub como siempre.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
window.EQN = (function(){
  var vis = {};
  function sup(){ return window.SUPA && SUPA.url ? SUPA : { url: "https://kerqjontlqwzfjljfenv.supabase.co", key: "sb_publishable_MeFKcXxdnC792YfsMZgDjA_HxLoD7NS" }; }
  async function hex(t){ var h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))); return Array.from(h, function(b){ return b.toString(16).padStart(2, "0"); }).join(""); }
  function es(t){ return /^eq1\./.test(t || ""); }
  function par(t){ var x = t.split("."); return { q: x[1], s: x[2] }; }
  // El secreto de cada persona sale de su llave personal: nadie tiene que cambiar de clave
  async function llave(id, k){ return "eq1." + id + "." + await hex("dalacell-equipo:" + k); }
  async function rpc(fn, p){
    var S = sup(), r = await fetch(S.url + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: S.key, Authorization: "Bearer " + S.key, "Content-Type": "application/json" }, body: JSON.stringify({ p: p }), cache: "no-store" });
    if (!r.ok) { var e = new Error("supabase " + r.status); e.st = r.status === 404 ? 404 : 503; e.txt = r.status === 404 ? "Falta pegar el código en Supabase." : "Supabase no respondió (" + r.status + "). Intente otra vez."; throw e; }
    return r.json();
  }
  async function leer(t, i){
    var c = vis[t + i], r = await rpc("equipo_leer", Object.assign(par(t), { i: i, v: c ? c.v : null }));
    if (r.no) return { st: 401 }; if (r.nada) return { st: 404 };
    if (r.d === undefined && c) return { st: 200, v: c.v, d: c.d };
    vis[t + i] = { v: r.v, d: r.d }; return { st: 200, v: r.v, d: r.d };
  }
  async function guardar(t, i, d, v){
    var r = await rpc("equipo_guardar", Object.assign(par(t), { i: i, d: d, v: v || null }));
    if (r.v) { vis[t + i] = { v: r.v, d: d }; return { st: 200, v: r.v }; }
    delete vis[t + i]; return { st: r.otro ? 409 : r.no ? 401 : r.grande ? 413 : 507 };
  }
  var b64 = function(s){ var u = new TextEncoder().encode(s), o = ""; for (var i = 0; i < u.length; i += 0x8000) o += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(o); };
  // Igual que fetch, para las direcciones colab/… de GitHub
  async function f(url, o){
    o = o || {}; var h = o.headers || {}, t = String(h.Authorization || "").replace(/^Bearer /, "");
    if (!es(t)) return fetch(url, o);
    var m = /\/contents\/colab\/([^?]+)/.exec(url); if (!m) return new Response("", { status: 403 });
    var i = decodeURIComponent(m[1]), r, J = function(x, st){ return new Response(typeof x === "string" ? x : JSON.stringify(x), { status: st }); };
    if (o.method === "PUT") { var b = JSON.parse(o.body), u = Uint8Array.from(atob(b.content), function(c){ return c.charCodeAt(0); });
      r = await guardar(t, i, new TextDecoder().decode(u), b.sha); return J(r.st === 200 ? { content: { sha: String(r.v) } } : {}, r.st); }
    r = await leer(t, i); if (r.st !== 200) return J({}, r.st);
    return /object/.test(h.Accept || "") ? J({ sha: String(r.v), content: b64(r.d) }, 200) : J(r.d, 200);
  }
  // La llave que usa el dueño en este aparato para los datos del equipo
  function mia(){ try { return localStorage.getItem("dalacell-eq-dueno") || localStorage.getItem("dalacell-gh-token") || ""; } catch (_) { return ""; } }
  return { f: f, es: es, hex: hex, llave: llave, rpc: rpc, leer: leer, guardar: guardar, mia: mia };
})();
