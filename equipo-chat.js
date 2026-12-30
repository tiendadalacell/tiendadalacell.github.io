/* DALACELL STORE · 👥 Chats del equipo (mensajeros y colaboradores) dentro del Chat de clientes.
   Usa las llaves que deja el Administrador en este aparato. © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  var GH = "https://api.github.com/repos/tiendadalacell/tiendadalacell.github.io/contents/colab/";
  var $ = function(i){ return document.getElementById(i); };
  var esc = function(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
  var ls = function(k){ try { return localStorage.getItem(k) || ""; } catch (_) { return ""; } };
  var u8 = function(s){ return Uint8Array.from(atob(s), function(c){ return c.charCodeAt(0); }); };
  var b64 = function(u){ var s = ""; for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  function llaves(){ var l = []; try { l = JSON.parse(sessionStorage.getItem("dalacell-chat-convs") || ls("dalacell-chat-convs") || "[]") || []; } catch (_) {} return l; }
  function equipo(){ var m = {}; try { (JSON.parse(ls("dalacell-equipo-n") || "[]") || []).forEach(function(x){ m[x.id] = x; }); } catch (_) {} return m; }
  function key(k){ return crypto.subtle.importKey("raw", u8(k), "AES-GCM", false, ["encrypt", "decrypt"]); }
  async function dec(k, s){ var x = String(s).split("."); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u8(x[0]) }, await key(k), u8(x[1])))); }
  async function enc(k, o){ var iv = crypto.getRandomValues(new Uint8Array(12)); var ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, await key(k), new TextEncoder().encode(JSON.stringify(o)))); return b64(iv) + "." + b64(ct); }
  var H = function(){ return { Authorization: "Bearer " + EQN.mia(), "X-GitHub-Api-Version": "2022-11-28" }; };
  async function leer(c){
    var r = null; try { r = await EQN.f(GH + "chat-" + c.id + ".json?ref=main&_=" + Date.now(), { headers: Object.assign(H(), { Accept: "application/vnd.github.raw" }), cache: "no-store" }); } catch (_) {}
    if (!r || !r.ok) { r = await fetch("colab/chat-" + c.id + ".json?_=" + Date.now(), { cache: "no-store" }); if (!r.ok) return { msgs: [] }; }
    var d = await dec(c.k, JSON.parse(await r.text()).d); d.msgs = d.msgs || []; return d;
  }
  async function escribir(c, txt){
    for (var i = 0; i < 3; i++) {
      var inf = await EQN.f(GH + "chat-" + c.id + ".json?ref=main&_=" + Date.now(), { headers: Object.assign(H(), { Accept: "application/vnd.github.object" }), cache: "no-store" });
      if (!inf.ok) throw new Error("No se pudo leer el chat (" + inf.status + "). Abra el Administrador y conecte 💾 Guardar.");
      var o = await inf.json(), txtD = new TextDecoder().decode(u8(String(o.content || "").replace(/\s/g, ""))), d = await dec(c.k, JSON.parse(txtD).d);
      d.msgs = d.msgs || []; d.msgs.push({ de: "admin", n: "DALACELL STORE", t: txt, f: new Date().toISOString() });
      var body = { message: "Mensaje de DALACELL STORE", content: b64(new TextEncoder().encode(JSON.stringify({ v: 1, d: await enc(c.k, d) }))), branch: "main", sha: o.sha };
      var w = await EQN.f(GH + "chat-" + c.id + ".json", { method: "PUT", headers: Object.assign(H(), { "Content-Type": "application/json", Accept: "application/vnd.github+json" }), body: JSON.stringify(body) });
      if (w.ok) return d; if (w.status !== 409 && w.status !== 422) throw new Error("No se pudo enviar (" + w.status + ").");
    }
    throw new Error("Alguien escribió al mismo tiempo. Intente otra vez.");
  }
  var DATA = {}, abierto = null, listo = false, nuevo = false;
  function nombre(c){ var E = equipo(), m = c.m || [], ns = m.map(function(id){ return (E[id] || {}).n; }).filter(Boolean);
    return (m.length === 1 ? (E[m[0]] && E[m[0]].men ? "🛵 " : "👥 ") : "👥 ") + (ns.length ? ns.join(" y ") : c.n); }
  var visto = function(id){ return ls("dalacell-chv-" + id); };
  var nl = function(c){ var d = DATA[c.id]; return d ? d.msgs.filter(function(m){ return m.de !== "admin" && m.f > visto(c.id); }).length : 0; };
  async function cargar(){ var L = llaves(); for (var i = 0; i < L.length; i++) { try { DATA[L[i].id] = await leer(L[i]); } catch (_) {} } listo = true; marcar(); if (!$("eqP").hidden) pintar(); }
  function marcar(){ var n = llaves().reduce(function(a, c){ return a + nl(c); }, 0), b = $("eqBd"); if (b) { b.hidden = !n; b.textContent = n; } }
  function pintar(){
    var P = $("eqB"), L = llaves();
    if (!L.length || !EQN.mia()) { P.innerHTML = '<p style="padding:16px;line-height:1.5">Para ver aquí los chats de Johan, Rosi, Steven y los demás, abra el <a href="admin-clientes.html#chats" style="color:#c4b5fd;font-weight:800">Administrador</a> una vez en este aparato (con su clave). Después vuelva aquí.</p>'; return; }
    if (abierto) { var c = L.filter(function(x){ return x.id === abierto; })[0]; if (c) { try { localStorage.setItem("dalacell-chv-" + c.id, new Date().toISOString()); } catch (_) {}
      var E = equipo(), d = DATA[c.id] || { msgs: [] };
      P.innerHTML = '<div style="display:flex;gap:8px;align-items:center;padding:10px;border-bottom:1px solid #ffffff22"><button type="button" class="btn" data-eq="volver">←</button><b style="flex:1">' + esc(nombre(c)) + '</b>' + (LL() ? DLX_LLAM.botones(c.id, c.m) : "") + '</div>' +
        '<div id="eqMs" style="flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px">' + ((LL() ? DLX_LLAM.mezclar(c.id, d.msgs) : d.msgs).length ? (LL() ? DLX_LLAM.mezclar(c.id, d.msgs) : d.msgs).map(function(m){ if (m.ll) return DLX_LLAM.fila(c.id, m); var yo = m.de === "admin"; return '<div style="max-width:80%;align-self:' + (yo ? "flex-end" : "flex-start") + ';background:' + (yo ? "#7c3aed" : "#ffffff14") + ';color:#fff;padding:8px 12px;border-radius:14px;white-space:pre-wrap"><small style="display:block;opacity:.75">' + esc(yo ? "Usted" : (m.n || (E[m.de] || {}).n || "")) + " · " + esc(new Date(m.f).toLocaleString("es-CR", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })) + "</small>" + (m.ped && window.CHP ? CHP.tarjeta(m) : esc(m.t)) + "</div>"; }).join("") : '<p style="opacity:.7;text-align:center">Chat en blanco.</p>') + "</div>" +
        '<form id="eqF" style="display:flex;gap:8px;padding:10px;border-top:1px solid #ffffff22"><input placeholder="Escriba su mensaje…" autocomplete="off" style="flex:1;min-height:44px;border-radius:12px;border:1px solid #ffffff33;background:#ffffff0d;color:#fff;padding:0 12px"><button class="btn" style="background:#7c3aed;color:#fff">Enviar</button></form>';
      var ms = $("eqMs"); ms.scrollTop = ms.scrollHeight; marcar(); setTimeout(function(){ var i = P.querySelector("input"); if (i) i.focus(); }, 50); return; } abierto = null; }
    /* Solo salen los que ya tienen mensajes o llamadas; con ➕ Nuevo se ven los demás para escribirles o llamarlos */
    var hay = function(c){ var ms = (DATA[c.id] || {}).msgs || []; return ms.length || (LL() && DLX_LLAM.mezclar(c.id, ms).length); }, faltan = L.filter(function(c){ return !hay(c); }).length;
    L = L.filter(function(c){ return nuevo ? !hay(c) : hay(c); });
    var cab = '<div style="display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid #ffffff22">' + (nuevo ? '<button type="button" class="btn" data-eq="lista">←</button><b style="flex:1">¿A quién le quiere escribir o llamar?</b>' : '<span style="flex:1;opacity:.8">' + (L.length ? "Conversaciones" : listo ? "Todavía no hay conversaciones." : "Cargando conversaciones…") + "</span>" + (faltan && listo ? '<button type="button" class="btn" data-eq="nuevo" style="background:#7c3aed;color:#fff">➕ Nuevo</button>' : "")) + "</div>";
    P.innerHTML = (LL() ? DLX_LLAM.ajustes() : "") + cab + L.slice().sort(function(a, b){ var ua = ((DATA[a.id] || {}).msgs || []).slice(-1)[0], ub = ((DATA[b.id] || {}).msgs || []).slice(-1)[0]; return String(ub ? ub.f : "").localeCompare(String(ua ? ua.f : "")); }).map(function(c){
      var u = ((DATA[c.id] || {}).msgs || []).slice(-1)[0], n = nl(c);
      return '<button type="button" data-eqo="' + esc(c.id) + '" style="display:block;width:100%;text-align:left;padding:12px 14px;border:0;border-bottom:1px solid #ffffff14;background:transparent;color:#fff;cursor:pointer"><b>' + esc(nombre(c)) + (n ? ' <span style="background:#ef4444;border-radius:999px;padding:0 7px;font-size:.8rem">' + n + "</span>" : "") + '</b><small style="display:block;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + (u ? esc((u.de === "admin" ? "Usted: " : (u.n || "") + ": ") + u.t) : "Chat en blanco") + "</small></button>"; }).join("");
  }
  /* 📞 Llamadas (llamadas.js): solo con la llave del dueño en este aparato */
  function LL(){ if (!window.DLX_LLAM || window.MODO_SUB) return false; var k = EQN.mia(); if (!EQN.es(k)) return false; var E = equipo(), n = {}; Object.keys(E).forEach(function(i){ n[i] = E[i].n; }); return DLX_LLAM.iniciar(k, n); }
  function iniciar(){
    if (LL()) DLX_LLAM.cambia(function(id){ if (!$("eqP").hidden && (!id || abierto === id)) { var i = $("eqF") && $("eqF").querySelector("input"), t = i ? i.value : ""; pintar(); i = $("eqF") && $("eqF").querySelector("input"); if (i) i.value = t; } });
    var top = document.querySelector(".top"); if (!top || $("eqBtn")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.id = "eqBtn"; b.innerHTML = '👥 Equipo <b id="eqBd" hidden style="background:#ef4444;color:#fff;border-radius:999px;padding:0 7px;margin-left:4px"></b>';
    var ref = document.getElementById("bArch"); top.insertBefore(b, ref || null);
    var p = document.createElement("div"); p.id = "eqP"; p.hidden = true;
    p.style.cssText = "position:fixed;inset:0;z-index:9000;background:#0009;display:grid;place-items:center;padding:12px";
    p.innerHTML = '<div style="width:min(560px,100%);height:min(720px,94vh);background:#140b26;color:#fff;border:1px solid #7c3aed;border-radius:18px;display:flex;flex-direction:column;overflow:hidden"><div style="display:flex;align-items:center;gap:8px;padding:12px 14px;background:linear-gradient(135deg,#7c3aed,#4c1d95)"><b style="flex:1;font-size:1.1rem">👥 Chats del equipo</b><button type="button" class="btn" id="eqX">✕</button></div><div id="eqB" style="flex:1;display:flex;flex-direction:column;overflow:auto"></div></div>';
    var st = document.createElement("style"); st.textContent = "#eqP[hidden]{display:none!important}"; document.head.appendChild(st);
    document.body.appendChild(p);
    b.onclick = function(){ p.hidden = false; abierto = null; nuevo = false; pintar(); cargar(); };
    $("eqX").onclick = function(){ p.hidden = true; };
    p.addEventListener("click", function(e){ if (e.target === p) { p.hidden = true; return; } var o = e.target.closest("[data-eqo]"); if (o) { abierto = o.dataset.eqo; nuevo = false; pintar(); return; } if (e.target.closest('[data-eq="nuevo"]')) { nuevo = true; pintar(); return; } if (e.target.closest('[data-eq="lista"]')) { nuevo = false; pintar(); return; } var vp = e.target.closest("[data-cpver]"); if (vp) { var pm = ((DATA[abierto] || {}).msgs || []).filter(function(x){ return x.ped && x.f === vp.dataset.cpver; })[0]; if (pm) CHP.ver(pm); return; } if (e.target.closest('[data-eq="volver"]')) { abierto = null; pintar(); } });
    p.addEventListener("submit", async function(e){ if (e.target.id !== "eqF") return; e.preventDefault(); var i = e.target.querySelector("input"), t = i.value.trim(); if (!t) return;
      var c = llaves().filter(function(x){ return x.id === abierto; })[0]; if (!c) return; var bt = e.target.querySelector("button"); bt.disabled = true; bt.textContent = "…";
      try { DATA[c.id] = await escribir(c, t); i.value = ""; pintar(); } catch (err) { alert(err.message || "No se pudo enviar"); bt.disabled = false; bt.textContent = "Enviar"; } });
    cargar(); setInterval(function(){ if (!document.hidden) cargar(); }, 20000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
