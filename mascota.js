// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// Mascota DALACELL STORE: saluda, dice si la tienda está abierta, celebra cuando agregan al carrito,
// ayuda cuando una búsqueda no encuentra nada y lleva a WhatsApp.
(function(){
  if (window.__dlxMascota) return; window.__dlxMascota = true;
  var OFF = false; try { sessionStorage.removeItem("dlx-masc-off"); } catch (_) {} /* al cerrar, vuelve al recargar o entrar otra vez */
  var T = window.TIENDA || {};
  var WA = String(T.whatsapp || "50670477013").replace(/\D/g, "");
  var enCatalogo = !!document.getElementById("openCart");
  /* El muñeco solo se ve en la tienda (inicio). En las demás páginas queda solo el chat, que se abre cuando lo llaman */
  var SOLO_CHAT = !/(^|\/)(index\.html)?$/.test(location.pathname);
  var APP_CLI = !!window.DLX_APPCLI || /com\.dalacell\.clientes/.test(navigator.userAgent);
  var limpiaTag = function(t){ return String(t || "").replace(/\s*\[\[DLX:[\s\S]*?\]\]\s*/g, "").trim(); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = document.createElement("style");
  css.textContent = [
    ".dlxM{position:fixed;left:max(14px,env(safe-area-inset-left,0px));bottom:calc(" + (enCatalogo ? "96px" : "18px") + " + env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:flex-end;gap:8px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;pointer-events:none;transform:translateY(160%);transition:transform .7s cubic-bezier(.2,1.3,.4,1)}",
    ".dlxM.ver{transform:none}",
    ".dlxM .cu{position:relative;width:64px;height:118px;pointer-events:auto;cursor:pointer;animation:dlxMf 3.4s ease-in-out infinite;-webkit-tap-highlight-color:transparent}",
    "@keyframes dlxMf{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}",
    ".dlxM .cp{position:absolute;left:6px;top:14px;width:52px;height:88px;border-radius:14px;background:#000;box-shadow:0 0 0 1.5px #d9d9e3,0 0 0 3px #6b6b7c,0 10px 22px -8px #7c3aedcc;overflow:hidden}",
    ".dlxM .cp::before{content:'';position:absolute;inset:2px;border-radius:12px;background:radial-gradient(110% 70% at 20% 0%,#c084fc,transparent 55%),radial-gradient(90% 60% at 100% 100%,#ff5a36,transparent 60%),linear-gradient(170deg,#5b21b6,#1e0b3a)}",
    ".dlxM .is{position:absolute;top:4px;left:50%;width:16px;height:5px;margin-left:-8px;border-radius:4px;background:#000;z-index:2}",
    ".dlxM .ey{position:absolute;top:28px;width:13px;height:15px;border-radius:50%;background:#fff;z-index:2;animation:dlxMb 4.5s infinite}",
    ".dlxM .ey.a{left:10px}.dlxM .ey.b{right:10px}",
    ".dlxM .ey::before{content:'';position:absolute;left:2px;top:4px;width:9px;height:10px;border-radius:50%;background:radial-gradient(circle at 50% 60%,#5b2bb0,#1b0b33 70%)}",
    ".dlxM .ey::after{content:'';position:absolute;right:3px;top:4px;width:3px;height:3px;border-radius:50%;background:#fff}",
    "@keyframes dlxMb{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.1)}}",
    ".dlxM .ck{position:absolute;top:44px;width:9px;height:5px;border-radius:50%;background:#ff8fb1;filter:blur(1.5px);z-index:2}.dlxM .ck.a{left:6px}.dlxM .ck.b{right:6px}",
    ".dlxM .mo{position:absolute;left:50%;top:48px;width:10px;height:7px;margin-left:-5px;border-radius:2px 2px 7px 7px;background:#3a0a24;border:1.5px solid #fff;z-index:2;transform-origin:50% 0;transform:scaleY(.4)}",
    ".dlxM.habla .mo{animation:dlxMh .9s ease-in-out infinite}",
    "@keyframes dlxMh{0%,100%{transform:scaleY(.4)}25%{transform:scaleY(1)}50%{transform:scaleY(.5)}75%{transform:scaleY(.9)}}",
    ".dlxM .lb{position:absolute;bottom:6px;left:0;right:0;text-align:center;font:900 6px system-ui;letter-spacing:.15em;color:#fff;z-index:2}",
    ".dlxM .hb{position:absolute;left:-1px;right:-1px;top:2px;height:52px;border:5px solid #ff6a3d;border-bottom:0;border-radius:40px 40px 0 0;filter:drop-shadow(0 2px 3px #0006)}",
    ".dlxM .hc{position:absolute;top:36px;width:12px;height:22px;border-radius:7px;background:linear-gradient(160deg,#ff8a5c,#e2532a 60%,#9e3417);box-shadow:inset 0 1px 0 #ffffff66}.dlxM .hc.a{left:-4px}.dlxM .hc.b{right:-4px}",
    ".dlxM .br{position:absolute;top:62px;width:5px;height:24px;border-radius:3px;background:linear-gradient(90deg,#8a8a9e,#eeeef6,#8a8a9e);transform-origin:50% 2px}",
    ".dlxM .br::after{content:'';position:absolute;left:-3.5px;bottom:-7px;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#e6e0f5 70%);box-shadow:0 2px 3px #0005}",
    ".dlxM .br.a{left:2px;transform:rotate(30deg)}.dlxM .br.b{right:2px;transform:rotate(-30deg)}",
    ".dlxM.saluda .br.b{animation:dlxMs 1.6s ease-in-out}",
    "@keyframes dlxMs{0%,100%{transform:rotate(-30deg)}20%{transform:rotate(-150deg)}35%{transform:rotate(-120deg)}50%{transform:rotate(-155deg)}65%{transform:rotate(-120deg)}80%{transform:rotate(-150deg)}}",
    ".dlxM .pi{position:absolute;top:100px;width:5px;height:14px;border-radius:3px;background:linear-gradient(90deg,#8a8a9e,#eeeef6,#8a8a9e);transform-origin:50% 0}.dlxM .pi.a{left:20px}.dlxM .pi.b{right:20px}",
    ".dlxM .pi::after{content:'';position:absolute;bottom:-4px;width:14px;height:7px;border-radius:7px 7px 3px 3px;background:linear-gradient(#ff8a5c,#e2532a);box-shadow:inset 0 -2px 0 #fff}.dlxM .pi.a::after{left:-9px}.dlxM .pi.b::after{left:0}",
    ".dlxM.baila .cu{animation:dlxMd .8s ease-in-out infinite}",
    "@keyframes dlxMd{0%,100%{transform:translateX(0) rotate(0)}25%{transform:translateX(-6px) rotate(-9deg)}75%{transform:translateX(6px) rotate(9deg)}}",
    ".dlxM.baila .br.a{animation:dlxMaa .8s ease-in-out infinite}.dlxM.baila .br.b{animation:dlxMab .8s ease-in-out infinite}",
    "@keyframes dlxMaa{0%,100%{transform:rotate(150deg)}50%{transform:rotate(130deg)}}@keyframes dlxMab{0%,100%{transform:rotate(-130deg)}50%{transform:rotate(-150deg)}}",
    ".dlxM.baila .pi.a{animation:dlxMp .4s ease-in-out infinite}.dlxM.baila .pi.b{animation:dlxMp .4s .2s ease-in-out infinite}",
    "@keyframes dlxMp{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}}",
    ".dlxM .gb{position:relative;max-width:min(250px,calc(100vw - 110px));margin-bottom:58px;padding:11px 13px 12px;border-radius:16px 16px 16px 4px;background:#160a28;color:#f3e8ff;border:1px solid #a855f7aa;box-shadow:0 14px 30px -10px #000c,0 0 18px -6px #a855f7;font-size:14px;line-height:1.35;pointer-events:auto;opacity:0;transform:translateY(8px) scale(.95);transform-origin:0 100%;transition:opacity .3s,transform .3s}",
    ".dlxM.dice .gb{opacity:1;transform:none}",
    ".dlxM .gb b{color:#fff}",
    ".dlxM .gb .ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}",
    ".dlxM .gb a,.dlxM .gb button{display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:7px 11px;border-radius:10px;border:0;font:700 13px system-ui;text-decoration:none;cursor:pointer}",
    ".dlxM .gb .wa{background:#1FAF5A;color:#fff}.dlxM .gb .no{background:#ffffff1a;color:#e9d5ff}",
    ".dlxM .gb .x{position:absolute;top:2px;right:4px;min-height:0;width:26px;height:26px;padding:0;justify-content:center;background:none;color:#c4b5fd;font-size:16px}",
    ".dlxM .ch{position:fixed;left:max(10px,env(safe-area-inset-left,0px));bottom:calc(" + (enCatalogo ? "220px" : "142px") + " + env(safe-area-inset-bottom,0px));width:min(340px,calc(100vw - 20px));max-height:min(460px,calc(100vh - 260px));display:none;flex-direction:column;border-radius:18px;background:#120822;border:1px solid #a855f7aa;box-shadow:0 20px 50px -12px #000e,0 0 24px -8px #a855f7;pointer-events:auto;overflow:hidden;color:#f3e8ff}",
    ".dlxM.chat .ch{display:flex;animation:dlxMc .3s ease}.dlxM.chat .gb{display:none!important}.dlxM.chat{transform:none!important;animation:none!important;left:max(14px,env(safe-area-inset-left,0px))!important}.dlxM.chat>:not(.ch),.dlxM.chat>:not(.ch) *{animation-play-state:paused!important}",
    "@keyframes dlxMc{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}",
    ".dlxM .chh{display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(135deg,#7c3aed,#ff5a36);color:#fff;font:800 14px system-ui}",
    ".dlxM .chh small{display:block;font-weight:500;font-size:11px;opacity:.9}",
    ".dlxM .chh button{margin-left:auto;width:34px;height:34px;border:0;border-radius:10px;background:#ffffff26;color:#fff;font-size:16px;cursor:pointer}",
    ".dlxM .chm{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.4}",
    ".dlxM .chm .bo,.dlxM .chm .yo{max-width:86%;padding:8px 11px;border-radius:14px}",
    ".dlxM .chm .bo{align-self:flex-start;background:#ffffff12;border-radius:14px 14px 14px 4px}",
    ".dlxM .chm .yo{align-self:flex-end;background:#7c3aed;color:#fff;border-radius:14px 14px 4px 14px}",
    ".dlxM .chm .bo a{display:inline-flex;margin-top:6px;margin-right:6px;padding:6px 10px;border-radius:9px;background:#1FAF5A;color:#fff;font-weight:700;text-decoration:none}",
    ".dlxM .chm .bo a.ct{background:#ffffff1f;color:#f3e8ff}",
    ".dlxM .chm .bo .dlxHablar{display:inline-flex;margin-top:8px;padding:8px 12px;border:0;border-radius:10px;background:#16a34a;color:#fff;font:800 13px system-ui;cursor:pointer}",
    ".dlxM .chm .it{display:flex;gap:9px;align-items:center;padding:7px 0;border-bottom:1px solid #ffffff14}",
    ".dlxM .chm .it>img,.dlxM .chm .it>span{flex:none;width:54px;height:54px;border-radius:10px;object-fit:cover;background:#ffffff14;display:grid;place-items:center;font-size:24px}",
    ".dlxM .chm .in{min-width:0;flex:1;display:flex;flex-direction:column;gap:1px}.dlxM .chm .in b{font-size:13px;line-height:1.25}.dlxM .chm .in>span{color:#fdba74;font-weight:800;font-size:13px}",
    ".dlxM .chm .ib{display:flex;gap:5px;flex-wrap:wrap}.dlxM .chm .ib button,.dlxM .chm .ib a,.dlxM .chm .vc{margin-top:4px;min-height:30px;padding:4px 9px;border-radius:8px;border:0;background:#1FAF5A;color:#fff;font:700 12px system-ui;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}",
    ".dlxM .chm .ib .ct,.dlxM .chm .vc{background:#ffffff1f;color:#f3e8ff}.dlxM .chm .vc{margin-top:8px}",
    ".dlxM .chm .es{align-self:flex-start;display:flex;gap:4px;padding:10px 12px;border-radius:14px;background:#ffffff12}.dlxM .chm .es i{width:6px;height:6px;border-radius:50%;background:#c4b5fd;animation:dlxMe 1s infinite}.dlxM .chm .es i:nth-child(2){animation-delay:.15s}.dlxM .chm .es i:nth-child(3){animation-delay:.3s}",
    "@keyframes dlxMe{0%,100%{opacity:.3;transform:none}50%{opacity:1;transform:translateY(-3px)}}",
    ".dlxM.hov:not(.chat) .cu,.dlxM .cu:hover{filter:drop-shadow(0 0 14px #a855f7) brightness(1.08)}",
    ".dlxM .mx{position:absolute;left:46px;top:-10px;z-index:3;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:#1b0b33;color:#fff;font:800 13px/1 system-ui;display:flex;align-items:center;justify-content:center;cursor:pointer;pointer-events:auto;box-shadow:0 2px 8px #0008;opacity:.9}.dlxM .mx:hover{background:#dc2626;opacity:1}.dlxM.chat .mx{display:none}",
    ".dlxM .gb .x{display:none!important}",
    ".dlxM.solo .cu,.dlxM.solo .gb,.dlxM.solo .mx{display:none!important}",
    ".dlxM .chv .pend{opacity:.75}",
    ".dlxM .chq{display:flex;gap:6px;overflow-x:auto;padding:0 10px 8px;scrollbar-width:none}.dlxM .chq button{flex:none;min-height:34px;padding:6px 11px;border-radius:999px;border:1px solid #a855f777;background:transparent;color:#e9d5ff;font:600 13px system-ui;cursor:pointer}",
    ".dlxM .chf{display:flex;gap:6px;padding:8px 10px 10px;border-top:1px solid #ffffff14}",
    ".dlxM .chf input{flex:1;min-width:0;min-height:42px;border-radius:12px;border:1px solid #a855f766;background:#ffffff10;color:#fff;padding:8px 11px;font-size:16px;outline:0}",
    ".dlxM .chf input:focus{border-color:#c084fc}",
    ".dlxM .chf button{min-width:46px;min-height:42px;border:0;border-radius:12px;background:linear-gradient(135deg,#7c3aed,#ff5a36);color:#fff;font-size:18px;cursor:pointer}",
    ".dlxM .chv{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.4}.dlxM .chv[hidden],.dlxM .chm[hidden],.dlxM .chq[hidden]{display:none}",
    ".dlxM .chv .bo,.dlxM .chv .yo{max-width:86%;padding:8px 11px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}.dlxM .chv .bo{align-self:flex-start;background:#ffffff12;border-radius:14px 14px 14px 4px}.dlxM .chv .yo{align-self:flex-end;background:#7c3aed;color:#fff;border-radius:14px 14px 4px 14px}",
    ".dlxM .chv .bo a{display:inline-flex;margin-top:6px;padding:6px 10px;border-radius:9px;background:#1FAF5A;color:#fff;font-weight:700;text-decoration:none}",
    ".dlxM .hr{display:block;margin-top:3px;font-size:10px;opacity:.7}",
    ".dlxM .chvb{margin-left:auto!important;width:auto!important;padding:0 10px;font:700 12px system-ui!important}.dlxM .chh .chx{margin-left:6px}",
    ".dlxM .bdg{position:absolute;top:-2px;right:-6px;z-index:5;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#E5321C;color:#fff;font:800 12px/22px system-ui;text-align:center;border:2px solid #fff}.dlxM .bdg[hidden]{display:none}",
    ".dlxM .chm .bo .vv{margin-top:6px;min-height:30px;padding:5px 10px;border-radius:9px;border:0;background:#7c3aed;color:#fff;font:700 12px system-ui;cursor:pointer}",
    ".dlxR{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(" + (enCatalogo ? "96px" : "18px") + " + env(safe-area-inset-bottom,0px));z-index:60;min-height:44px;padding:8px 14px;border:0;border-radius:999px;background:linear-gradient(135deg,#7c3aed,#ff5a36);color:#fff;font:800 14px system-ui;box-shadow:0 10px 24px -8px #000a;cursor:pointer}.dlxR[hidden]{display:none}",
    "@media (prefers-reduced-motion:reduce){.dlxM *,.dlxM{animation:none!important;transition:none!important}}"
  ].join("\n");
  document.head.appendChild(css);

  var m = document.createElement("div");
  m.className = "dlxM";
  m.setAttribute("aria-live", "polite");
  m.innerHTML = '<div class="cu" role="button" tabindex="0" aria-label="Mascota de DALACELL STORE: toque para hablar"><button type="button" class="mx" aria-label="Cerrar el asistente" title="Cerrar">✕</button><b class="bdg" hidden></b>' +
    '<div class="hb"></div><div class="hc a"></div><div class="hc b"></div>' +
    '<div class="br a"></div><div class="br b"></div><div class="pi a"></div><div class="pi b"></div>' +
    '<div class="cp"><div class="is"></div><div class="ey a"></div><div class="ey b"></div><div class="ck a"></div><div class="ck b"></div><div class="mo"></div><div class="lb">DALACELL STORE</div></div>' +
    '</div><div class="ch" role="dialog" aria-label="Asistente DALACELL STORE"><div class="chh"><span>🤖</span><div><span class="tt">Guía de ayuda</span><small class="su">Respondo al instante</small></div><button type="button" class="chvb">💬 Chat tienda</button><button type="button" class="chx" aria-label="Cerrar chat">✕</button></div><div class="chm"></div><div class="chv" hidden></div><div class="chq"></div><form class="chf" autocomplete="off"><input type="text" placeholder="¿En qué le ayudo? Escríbalo aquí…" aria-label="Busque un producto o categoría"><button aria-label="Enviar">➤</button></form></div><div class="gb" role="status"><button type="button" class="x" aria-label="Cerrar">✕</button><div class="tx"></div><div class="ac"></div></div>';

  var gb, tx, ac, cuerpo, tDice = 0, tBaila = 0;
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function wa(texto){ return "https://wa.me/" + WA + "?text=" + encodeURIComponent(texto); }
  function dice(html, acciones, ms){
    tx.innerHTML = html; ac.innerHTML = acciones || "";
    m.classList.add("dice", "habla");
    clearTimeout(tDice);
    setTimeout(function(){ m.classList.remove("habla"); }, 1800);
    if (ms) tDice = setTimeout(calla, ms);
  }
  function calla(){ m.classList.remove("dice", "habla"); }
  function saluda(){ if (reduce) return; m.classList.remove("saluda"); void m.offsetWidth; m.classList.add("saluda"); setTimeout(function(){ m.classList.remove("saluda"); }, 1700); }
  function baila(ms){ if (reduce) return; m.classList.add("baila"); clearTimeout(tBaila); tBaila = setTimeout(function(){ m.classList.remove("baila"); }, ms || 2400); }

  // Hora de Costa Rica y horario de la tienda (lunes a sábado, 8 a. m. a 4 p. m.)
  function horaCR(){
    var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Costa_Rica", hour: "numeric", minute: "numeric", weekday: "short", hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function(x){ o[x.type] = x.value; });
    var dias = { Sun:0, Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6 };
    return { d: dias[o.weekday], h: (+o.hour % 24) + (+o.minute) / 60 };
  }
  function estado(){
    var c = horaCR(), abierto = c.d >= 1 && c.d <= 6 && c.h >= 8 && c.h < 16;
    var saludo = c.h < 12 ? "¡Buenos días!" : c.h < 19 ? "¡Buenas tardes!" : "¡Buenas noches!";
    var abre;
    if (abierto) abre = "Estamos <b>abiertos</b> hasta las 4 p. m.";
    else if (c.d >= 1 && c.d <= 6 && c.h < 8) abre = "Abrimos <b>hoy a las 8 a. m.</b>";
    else if (c.d === 6 || c.d === 0) abre = "Ahora estamos cerrados. Abrimos el <b>lunes a las 8 a. m.</b>";
    else abre = "Ahora estamos cerrados. Abrimos <b>mañana a las 8 a. m.</b>";
    return { abierto: abierto, saludo: saludo, abre: abre };
  }


  // ---- Contestador automático ----
  var C = window.CATALOGO || window.CATALOGO_TODO || []; /* solo lo que ve el cliente: con nombre y foto */
  var TODOS = [], CATS = []; try { C.forEach(function(c){ var n = 0; (c.items || []).forEach(function(i){ TODOS.push({ id: i.id, n: i.n, d: i.d || "", p: +i.p || 0, img: i.img || "", cat: c.cat }); n++; }); if (n) CATS.push({ n: c.cat, c: n }); }); } catch (_) {}
  var mon = function(v){ return (T.moneda || "₡") + Number(v).toLocaleString("es-CR", { maximumFractionDigits: 0 }); };
  var norm = function(x){ return String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ ]/g, " "); };
  var btnWA = function(t, txt){ return '<a href="' + wa(t) + '" target="_blank" rel="noopener">💬 ' + (txt || "Escribirnos") + "</a>"; };
  var RESP = [
    { k: ["horario","hora","abren","abre","cierran","cierra","abierto","cerrado","atienden"], r: function(){ var e = estado(); return "Atendemos de <b>lunes a sábado, de 8 a. m. a 4 p. m.</b> Los domingos cerramos. " + e.abre; } },
    { k: ["abono","abonos","credito","cuota","cuotas","prima","plazo","financ","fiado","quincena"], r: function(){ return APP_CLI ? "¡Sí! Tenemos <b>plan de abonos</b>: 1) escoge su producto, 2) da una prima y se lo lleva, 3) paga en abonos cada quincena por SINPE o en efectivo.<br>En el catálogo toque <b>🛒 Lo quiero a mi cuenta</b> y le confirmamos por aquí." : "Para opciones de pago escríbanos y con gusto le ayudamos.<br>" + btnWA("Hola DALACELL STORE, quiero consultar opciones de pago.", "Consultar por WhatsApp"); } },
    { k: ["envio","envios","entrega","entregan","domicilio","express","llevan","mandan","traen"], r: function(){ return "El envío cuesta <b>₡2 500</b> dentro del área metropolitana y es <b>gratis</b> en compras desde <b>" + mon(T.envioGratisDesde || 40000) + "</b>."; } },
    { k: ["pedido","pedir","comprar","compro","ordenar","carrito"], r: function(){ return "Es fácil: entre al catálogo, agregue lo que le guste al carrito y toque <b>Enviar por WhatsApp</b>. Le confirmamos existencia, precio final y hora de entrega." + (enCatalogo ? "" : '<br><a class="ct" href="catalogo.html">🛍️ Ver catálogo</a>'); } },
    { k: ["saldo","debo","deuda","cuenta","factura"], r: function(){ return 'Puede ver su saldo, compras y abonos en <b>Mi cuenta</b>, con su correo o teléfono.<br><a class="ct" href="cuenta.html">👤 Mi cuenta</a>'; } },
    { k: ["pago","pagos","pagar","sinpe","efectivo","tarjeta","transferencia","metodo"], r: function(){ return "Puede pagar por <b>SINPE</b> o en <b>efectivo</b>. Si necesita otra forma de pago, consúltenos.<br>" + btnWA("Hola DALACELL STORE, consulta sobre formas de pago."); } },
    { k: ["ubicacion","donde","direccion","local","ubicados","quedan"], r: function(){ return "Escríbanos por WhatsApp y con gusto le decimos cómo llegar o coordinamos la entrega.<br>" + btnWA("Hola DALACELL STORE, ¿dónde están ubicados?"); } },
    { k: ["garantia","dano","malo","devolucion","cambio","sirve"], r: function(){ return "Cuéntenos qué pasó con su producto y le ayudamos de una vez.<br>" + btnWA("Hola DALACELL STORE, consulta sobre garantía de un producto."); } },
    { k: ["especial","encargo","encargar","conseguir"], r: function(){ return 'Si no lo ve, se lo podemos conseguir. Haga un <b>pedido especial</b> con foto o escríbanos.<br><a class="ct" href="pedido.html">📦 Pedido especial</a>' + btnWA("Hola DALACELL STORE, quiero encargar un producto."); } },
    { k: ["gracias","ok","listo","perfecto","excelente"], r: function(){ baila(1800); return "¡Con mucho gusto! 💜 Aquí estoy si ocupa algo más."; } },
    { k: ["hola","buenas","buenos","saludos","hey","pura vida"], r: function(){ return estado().saludo + " ¿En qué le ayudo? Puede preguntarme por <b>precios, " + (APP_CLI ? "abonos, " : "") + "envíos u horario</b>."; } }
  ];
  var VACIAS = ["tienen","hay","cuanto","cuesta","precio","precios","vale","quiero","busco","venden","los","las","una","uno","unos","para","con","del","que","tiene","algun","alguna"];
  /* Palabras que la gente usa para lo mismo */
  var SIN = { cel:"celular", celu:"celular", telefono:"celular", movil:"celular", iphone:"celular", samsung:"celular",
    audifono:"audifonos", auriculares:"audifonos", auricular:"audifonos", earbuds:"audifonos", airpods:"audifonos", cascos:"audifonos", inpods:"audifonos",
    bocina:"parlante", bocinas:"parlante", parlantes:"parlante", speaker:"parlante", altavoz:"parlante", radio:"radio",
    smartwatch:"reloj inteligente", relojes:"reloj", reloj:"reloj",
    zapatos:"tenis", zapatillas:"tenis", tennis:"tenis", tenis:"tenis", calzado:"tenis", sneakers:"tenis",
    perfume:"colonia", perfumes:"colonia", fragancia:"colonia", loción:"colonia", locion:"colonia",
    camisa:"camiseta", camisas:"camiseta", camisetas:"camiseta", suéter:"camiseta", playera:"camiseta", polo:"polo",
    short:"pantaloneta", shorts:"pantaloneta", bermuda:"pantaloneta", jeans:"pantaloneta",
    cinturon:"faja", cinturones:"faja", correa:"faja", fajas:"faja",
    calzoncillo:"boxer", calzoncillos:"boxer", boxers:"boxer", interior:"boxer",
    gorro:"gorra", gorros:"gorra", gorras:"gorra", cachucha:"gorra",
    cargador:"cargador", carga:"cargador", powerbank:"power bank", bateria:"power bank",
    tele:"tv", televisor:"tv", television:"tv", monitor:"monitor", pantalla:"pantalla",
    juego:"consola", videojuego:"consola", juegos:"consola", play:"consola", control:"control",
    camara:"camara", vigilancia:"camara", gopro:"camara",
    secadora:"plancha", plancha:"plancha", cabello:"cabello", pelo:"cabello", barberia:"cortapelo", maquina:"cortapelo",
    taladro:"taladro", herramienta:"taladro", herramientas:"taladro",
    carro:"carro", auto:"carro", carros:"carro", moto:"moto",
    niño:"juguete", niños:"juguete", nino:"juguete", ninos:"juguete", juguetes:"juguete", bebe:"bebe",
    abanico:"abanico", ventilador:"abanico", humidificador:"humidificador", lampara:"lampara", luz:"lampara" };
  var VOCAB = {}; TODOS.forEach(function(i){ norm(i.n + " " + i.cat).split(" ").forEach(function(w){ if (w.length > 3) VOCAB[w] = 1; }); });
  VOCAB = Object.keys(VOCAB);
  function lev1(a, b){ if (Math.abs(a.length - b.length) > 1) return false; var i = 0, j = 0, e = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return e + (a.length - i) + (b.length - j) <= 1; }
  var NOFUZ = ["domingo","domingos","sabado","sabados","lunes","martes","miercoles","jueves","viernes","manana","tarde","noche","abren","cierran","horario","entregan","envian","pagar","precio","precios","cuanto","cuesta","tienen","quiero","busco","necesito","gracias","buenas","buenos"];
  function expandir(q){
    var out = [];
    norm(q).split(" ").forEach(function(w){ if (!w) return; out.push(w);
      if (SIN[w]) out = out.concat(norm(SIN[w]).split(" "));
      else if (w.length > 4 && VOCAB.indexOf(w) < 0 && NOFUZ.indexOf(w) < 0) { var f = VOCAB.filter(function(v){ return lev1(w, v); })[0]; if (f) out.push(f); } });
    return out.join(" ");
  }
  function buscarProd(q){
    q = expandir(q);
    var pal = norm(q).split(" ").filter(function(w){ return w.length > 2 && VACIAS.indexOf(w) < 0; });
    if (!pal.length) return [];
    return TODOS.map(function(i){ var n = norm(i.n), t = norm(i.n + " " + i.d + " " + i.cat), sc = 0;
        pal.forEach(function(w){ var w2 = w.length > 4 ? w.slice(0, -1) : w; if (n.indexOf(w2) >= 0) sc += 3; else if (t.indexOf(w2) >= 0) sc += 1; });
        return { i: i, sc: sc + (i.p ? .5 : 0) + (i.img ? .3 : 0) }; })
      .filter(function(x){ return x.sc >= 1; }).sort(function(a, b){ return b.sc - a.sc; }).slice(0, 6).map(function(x){ return x.i; });
  }
  function buscarCat(q){
    var nq = expandir(q); return CATS.filter(function(c){ var n = norm(c.n); return nq.indexOf(n) >= 0 || (n.length > 4 && nq.indexOf(n.slice(0, -1)) >= 0); })[0] || null;
  }
  function fila(i){
    var pic = i.img ? '<img src="' + esc(i.img) + '" alt="" loading="lazy">' : "<span>🛍️</span>";
    var bts = enCatalogo
      ? ((i.p && typeof window.change === "function") ? '<button type="button" data-add="' + esc(i.id) + '">➕ Agregar</button>' : "") + '<button type="button" class="ct" data-ver="' + esc(i.id) + '">👁 Ver</button>'
      : '<a class="ct" href="catalogo.html#buscar=' + encodeURIComponent(i.n) + '">👁 Ver</a>';
    if (!i.p) bts += '<a href="' + wa("Hola DALACELL STORE, ¿qué precio tiene " + i.n + "?") + '" target="_blank" rel="noopener">💬 Precio</a>';
    return '<div class="it">' + pic + '<div class="in"><b>' + esc(i.n) + "</b><span>" + (i.p ? mon(i.p) : "Consultar precio") + "</span><div class=\"ib\">" + bts + "</div></div></div>";
  }
  function responder(q){
    var nq = " " + norm(q) + " ";
    /* Reparaciones y servicios: eso lo contesta una persona de la tienda */
    if (/ (repar|arregl|servicio tec|tecnico|desbloque|liberar|formatear|flashe|cambio de pantalla|cambiar la pantalla|cambiar pantalla)/.test(nq)) return null;
    var cat = buscarCat(q);
    if (cat) { /* si además pide algo específico (marca, modelo, color), se muestran esos productos */
      var resto = expandir(q).split(" ").filter(function(w){ return w.length > 2 && VACIAS.indexOf(w) < 0 && NOFUZ.indexOf(w) < 0 && norm(cat.n).indexOf(w.length > 4 ? w.slice(0, -1) : w) < 0 && !SIN[w]; });
      var esp = resto.length ? buscarProd(q).filter(function(i){ return resto.some(function(w){ return norm(i.n).indexOf(w.length > 4 ? w.slice(0, -1) : w) >= 0; }); }) : [];
      if (esp.length) cat = null; }
    if (cat) {
      var top = TODOS.filter(function(i){ return i.cat === cat.n; }).sort(function(a, b){ return (b.img ? 1 : 0) - (a.img ? 1 : 0) || (b.p ? 1 : 0) - (a.p ? 1 : 0); }).slice(0, 4);
      return "📂 <b>" + esc(cat.n) + "</b> · " + cat.c + " producto" + (cat.c === 1 ? "" : "s") + top.map(fila).join("") +
        (enCatalogo ? '<button type="button" class="vc" data-cat="' + esc(cat.n) + '">Ver toda la categoría</button>' : '<a class="ct" href="catalogo.html#cat=' + encodeURIComponent(cat.n) + '">Ver toda la categoría</a>');
    }
    var prods = buscarProd(q), temas = [];
    for (var i = 0; i < RESP.length - 2; i++) if (RESP[i].k.some(function(k){ return nq.indexOf(" " + k) >= 0; })) temas.push(RESP[i].r());
    if (prods.length) return temas.join("<br><br>") + (temas.length ? "<br><br>" : "") + "Esto encontré 👇" + prods.map(fila).join("");
    if (temas.length) return temas.join("<br><br>");
    for (var j = RESP.length - 2; j < RESP.length; j++) if (RESP[j].k.some(function(k){ return nq.indexOf(" " + k) >= 0; })) return RESP[j].r();
    return null; /* no entendió: se pasa a la tienda */
  }
  var chm, chInp, chAbierto = false;
  function burbuja(cls, html){ var d = document.createElement("div"); d.className = cls; if (cls === "yo") d.textContent = html; else d.innerHTML = html; chm.appendChild(d); chm.scrollTop = chm.scrollHeight; return d; }
  /* Copia a la tienda de lo que el cliente le pregunta a la Guía (para que usted lo vea y pueda contestar) */
  var gUlt = "";
  function guiaRegistro(q, rsp){
    try { if (norm(q) === gUlt || q.length < 2) return; gUlt = norm(q);
      if (!vConv) { vConv = nuevoConv(); try { localStorage.setItem("dlx-chat-conv", vConv); } catch (_) {} }
      var d = document.createElement("div"); d.innerHTML = String(rsp || ""); var pr = [].map.call(d.querySelectorAll(".it b"), function(x){ return x.textContent; });
      [].forEach.call(d.querySelectorAll(".it,button,a"), function(x){ x.remove(); });
      var resp = ((d.innerHTML || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim() + (pr.length ? " Le mostró: " + pr.slice(0, 6).join(", ") : "")).slice(0, 300);
      var nom = vNombre || cliCuenta() || "Cliente (sin nombre)";
      cargarSupa().then(function(){ return rpc("chat_enviar", { p_conv: vConv, p_nombre: nom, p_texto: "🤖 Le preguntó a la Guía: " + q.slice(0, 400) + "\n↳ La Guía contestó: " + resp + "\n[[DLX:" + JSON.stringify({ t: "guia" }) + "]]" }); }).catch(function(){});
    } catch (_) {}
  }
  function preguntar(q){
    q = String(q || "").trim(); if (!q) return;
    burbuja("yo", q); chInp.value = "";
    var es = burbuja("es", "<i></i><i></i><i></i>");
    m.classList.add("habla");
    setTimeout(function(){ es.remove(); var rsp = responder(q);
      if (rsp) { burbuja("bo", rsp); guiaRegistro(q, rsp); }
      else { burbuja("bo", "Mmm, no estoy seguro de eso 🤔. <b>Le paso su pregunta a la tienda</b> para que una persona le responda."); setTimeout(function(){ if (window.DLX_CHAT) window.DLX_CHAT.preguntar(q, true); }, 1300); }
      setTimeout(function(){ m.classList.remove("habla"); }, 1200); }, 650);
  }
  function abrirChat(){
    if (SOLO_CHAT) { m.style.display = ""; m.classList.add("ver"); }
    calla(); m.classList.add("chat"); chAbierto = true; saluda();
    /* Al abrir, la notificación se quita; si había respuesta de la tienda, se muestra ese chat */
    if (vNuevos && !VIVO) { vNuevos = 0; vMarcarVisto(); marcarBadge(); setTimeout(function(){ modoVivo(true); }, 0); } else { vNuevos = 0; vMarcarVisto(); marcarBadge(); }
    /* Sin saludo automático: el chat abre limpio y el asistente solo habla cuando el cliente escribe */
    setTimeout(function(){ try { chInp.focus({ preventScroll: true }); } catch (_) {} }, 250);
  }
  function cerrarChat(){ m.classList.remove("chat"); chAbierto = false; if (SOLO_CHAT) m.style.display = "none"; }

  // ---- Chat en vivo con la tienda (Supabase) ----
  var VIVO = false, vConv = "", vNombre = "", vUlt = 0, vTimer = 0, vNuevos = 0, vCont, vVisto = 0;
  try { vVisto = +localStorage.getItem("dlx-chat-visto") || 0; } catch (_) {}
  function vMarcarVisto(){ if (vUlt > vVisto) { vVisto = vUlt; try { localStorage.setItem("dlx-chat-visto", String(vVisto)); } catch (_) {} } }
  try { vConv = localStorage.getItem("dlx-chat-conv") || ""; vNombre = localStorage.getItem("dlx-chat-nombre") || ""; if (/^(hola|holi|buenas?|buenos|hey|hi|ok)\b/i.test(vNombre)) { vNombre = ""; localStorage.removeItem("dlx-chat-nombre"); } } catch (_) {}
  function supa(){ return window.SUPA && SUPA.url && SUPA.key ? SUPA : null; }
  function cargarSupa(){ return new Promise(function(ok){ if (supa()) return ok(); var s = document.createElement("script"); s.src = "supabase-config.js"; s.onload = function(){ ok(); }; s.onerror = function(){ ok(); }; document.head.appendChild(s); }); }
  function rpc(fn, body){
    var S = supa(); if (!S) return Promise.reject(new Error("sin base"));
    return fetch(S.url + "/rest/v1/rpc/" + fn, { method: "POST", headers: { "apikey": S.key, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function(r){ if (!r.ok) throw new Error("rpc " + r.status); return r.status === 204 ? null : r.json(); });
  }
  function nuevoConv(){ var a = new Uint8Array(18); crypto.getRandomValues(a); return Array.prototype.map.call(a, function(b){ return ("0" + b.toString(16)).slice(-2); }).join(""); }
  /* 📷 Foto que mandó el cliente: viene en pedazos (busca-foto.js) y aquí se arma */
  var FPS = {};
  function vPedazo(x){ var o = FPS[x[1]] = FPS[x[1]] || { n: +x[3], p: [] }; o.p[+x[2]] = x[4]; vFoto(x[1]); }
  function vFoto(k){ var o = FPS[k], el = vCont.querySelector('[data-foto="' + k + '"]'); if (!o || !el || el.querySelector("img")) return; for (var i = 0; i < o.n; i++) if (!o.p[i]) return;
    var u = o.p.join(""); if (!/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(u)) return; var im = document.createElement("img"); im.src = u; im.alt = "Su foto"; im.style.cssText = "display:block;max-width:100%;max-height:180px;border-radius:10px;margin-bottom:6px"; el.insertBefore(im, el.firstChild); }
  function vBurbuja(d){
    if (/\[\[DLX:\{"t":"guia"/.test(String(d.texto || ""))) return; /* la copia de la Guía es solo para la tienda */
    var fp = /^\[\[FP:(\w+):(\d+):(\d+):([\s\S]*)\]\]$/.exec(String(d.texto || "")); if (fp) { vPedazo(fp); return; }
    var el = document.createElement("div"); el.className = d.de === "tienda" ? "bo" : "yo";
    el.textContent = limpiaTag(d.texto);
    var fk = /\[\[DLX:\{"t":"(?:foto|comp)","f":"(\w+)"/.exec(String(d.texto || "")); if (fk) { el.dataset.foto = fk[1]; setTimeout(function(){ vFoto(fk[1]); }, 0); }
    /* producto que manda la tienda: con su foto, y al tocarla se abre */
    var pk = d.de === "tienda" && /\[\[DLX:\{"t":"prod","id":"([^"]+)"/.exec(String(d.texto || "")), pi = pk && TODOS.filter(function(x){ return String(x.id) === pk[1]; })[0];
    if (pi && pi.img) { var pa = document.createElement("a"), pm = document.createElement("img"); pa.style.cssText = "display:block;padding:0;margin:0 0 6px;background:none;border:0;border-radius:10px"; pa.href = "catalogo.html#ver=" + encodeURIComponent(pi.id); pm.src = pi.img; pm.alt = pi.n; pm.style.cssText = "display:block;width:100%;max-height:190px;object-fit:contain;background:#fff;border-radius:10px;margin-bottom:6px"; pa.appendChild(pm); el.insertBefore(pa, el.firstChild); }
    var h = document.createElement("small"); h.className = "hr";
    try { h.textContent = (d.de === "tienda" ? "DALACELL STORE · " : "") + new Date(d.creado).toLocaleTimeString("es-CR", { hour: "numeric", minute: "2-digit" }); } catch (_) {}
    el.appendChild(h); vCont.appendChild(el); vCont.scrollTop = vCont.scrollHeight;
  }
  var vEnCurso = null, vVacio = 0;
  function vLeer(){
    if (!vConv) return Promise.resolve();
    if (vEnCurso) return vEnCurso;
    vEnCurso = rpc("chat_leer", { p_conv: vConv, p_desde: vUlt }).then(function(l){ vVacio = (l && l.length) ? 0 : Math.min(vVacio + 1, 6);
      /* ¿La tienda borró o archivó esta conversación? Se revisa si el último mensaje todavía existe */
      if ((!l || !l.length) && vUlt > 0 && vVacio % 2 === 1) return rpc("chat_leer", { p_conv: vConv, p_desde: vUlt - 1 }).then(function(u){ if (!u || !u.length) vCerrada(); return []; });
      return l; });
    vEnCurso.then(function(){ vEnCurso = null; }, function(){ vEnCurso = null; vVacio = Math.min(vVacio + 1, 6); });
    return vEnCurso.then(function(l){
      (l || []).forEach(function(d){ vUlt = Math.max(vUlt, +d.id); vBurbuja(d); if (d.de === "tienda" && !chAbierto && +d.id > vVisto) vNuevos++; });
      if (chAbierto) vMarcarVisto();
      if ((l || []).some(function(d){ return d.de === "tienda"; })) { m.classList.add("habla"); setTimeout(function(){ m.classList.remove("habla"); }, 1500); if (vNuevos && !chAbierto) { saluda(); dice("💬 <b>La tienda le respondió.</b> Tóqueme para verlo.", '<button type="button" class="wa" data-vivo>Ver respuesta</button>', 12000); } }
      marcarBadge();
    }).catch(function(){});
  }
  function marcarBadge(){ var b = m.querySelector(".bdg"); if (b) { b.hidden = !vNuevos; b.textContent = vNuevos; } }
  function vCerrada(){
    try { localStorage.removeItem("dlx-chat-conv"); } catch (_) {}
    vConv = ""; vUlt = 0; vNuevos = 0; vVisto = 0; try { localStorage.removeItem("dlx-chat-visto"); } catch (_) {} marcarBadge(); if (!vCont) return;
    vCont.innerHTML = ""; var d = document.createElement("div"); d.className = "bo cerrada";
    d.innerHTML = "✅ La tienda cerró esta conversación.<br>Si necesita algo más, escríbanos aquí y empezamos una nueva. 😊"; vCont.appendChild(d);
  }
  function vPoll(){ clearTimeout(vTimer); var base = (VIVO && chAbierto) ? 4000 : 25000; vTimer = setTimeout(function(){ if (!document.hidden && vConv) vLeer(); vPoll(); }, base + vVacio * ((VIVO && chAbierto) ? 2000 : 10000)); }
  document.addEventListener("visibilitychange", function(){ if (!document.hidden && vConv) { vVacio = 0; vLeer(); } });
  function modoVivo(on){
    VIVO = on; m.classList.toggle("vivo", on);
    m.querySelector(".chh .su").textContent = on ? "Le responde una persona de la tienda" : "Respondo al instante";
    m.querySelector(".chh .tt").textContent = on ? "💬 Chat con la tienda" : "Guía de ayuda";
    m.querySelector(".chv").hidden = !on; chm.hidden = on; m.querySelector(".chq").hidden = on;
    m.querySelector(".chvb").textContent = on ? "🤖 Guía" : "💬 Chat tienda";
    chInp.placeholder = on ? (vNombre ? "Escriba su mensaje a la tienda…" : "Primero, ¿cuál es su nombre?") : "¿En qué le ayudo? Escríbalo aquí…";
    if (on) {
      vNuevos = 0; vMarcarVisto(); marcarBadge();
      cargarSupa().then(function(){
        if (!supa()) { vCont.innerHTML = '<div class="bo">Ahora mismo no puedo conectar con la tienda. Escríbanos por WhatsApp.<br>' + btnWA("Hola DALACELL STORE, tengo una consulta.").replace("<a ", "<a data-wa-directo=\"1\" ") + "</div>"; return; }
        if (!vCont.children.length) { var d = document.createElement("div"); d.className = "bo"; d.innerHTML = "👋 Aquí habla directo con <b>DALACELL STORE</b>. " + (estado().abierto ? "Le respondemos en unos minutos." : "Ahora estamos cerrados; le respondemos apenas abramos.") + (vNombre ? "<br><small>¿No es " + vNombre.replace(/^🧪\s*/, "").split(" ")[0] + "? <a href=\"#\" class=\"ct dlxNueva\">Empezar otra conversación</a></small>" : "<br>¿Cuál es su nombre?"); vCont.appendChild(d); var nv = d.querySelector(".dlxNueva"); if (nv) nv.onclick = function(e){ e.preventDefault(); try { localStorage.removeItem("dlx-chat-conv"); localStorage.removeItem("dlx-chat-nombre"); } catch (_) {} vConv = ""; vNombre = ""; vUlt = 0; vCont.innerHTML = ""; modoVivo(true); }; vUlt = 0; vLeer(); }
      });
      vPoll();
    }
  }
  /* Teléfono del cliente: se pide antes de pasar un pedido o consulta a la tienda, para poder contactarlo */
  var vTel = "", vEsperaTel = false, vPendTel = "";
  try { vTel = (localStorage.getItem("dlx-tel") || "").replace(/\D/g, "").slice(-8); if (!vTel) { var cc = JSON.parse(localStorage.getItem("dlx-cliente") || "null"); if (cc && cc.t) vTel = String(cc.t).replace(/\D/g, "").slice(-8); } if (vTel.length < 8) vTel = ""; } catch (_) {}
  function telFmt(t){ return t ? t.slice(0, 4) + "-" + t.slice(4) : ""; }
  function nomEnvio(){ var n = vNombre || "Cliente"; return vTel && n.indexOf(telFmt(vTel)) < 0 && !/\d{4}-?\d{4}/.test(n) ? n + " · " + telFmt(vTel) : n; }
  function pedirTel(){ vEsperaTel = true; chInp.placeholder = "Su número de WhatsApp, ej. 8888 8888"; try { chInp.setAttribute("inputmode", "tel"); } catch (_) {}
    var q = document.createElement("div"); q.className = "bo"; q.innerHTML = "📱 ¿Me da su número de <b>WhatsApp</b>? Así la tienda sabe quién es y lo puede contactar."; vCont.appendChild(q); vCont.scrollTop = vCont.scrollHeight; }
  function cliCuenta(){ try { var c = JSON.parse(localStorage.getItem("dlx-cliente") || "null"); if (c && c.n) return c.n + (c.t ? " · " + String(c.t).replace(/\D/g, "").slice(-8).replace(/^(\d{4})/, "$1-") : ""); } catch (_) {} return ""; }
  if (!vNombre && cliCuenta()) vNombre = cliCuenta();
  function vEnviar(txt){
    txt = String(txt || "").trim(); if (!txt) return;
    if (!vNombre && cliCuenta()) vNombre = cliCuenta();
    if (!vNombre && (/^(hola|holi|buenas?|buenos|buen d[ií]a|hey|hi|ok|okey|s[ií]|no|gracias|pura vida|saludos)[\s!.,¡¿?]*$/i.test(txt) || txt.length < 2 || /\d{5,}/.test(txt))) { chInp.value = ""; var q = document.createElement("div"); q.className = "bo"; q.textContent = "¡Hola! 😊 Antes de pasarle con la tienda, ¿me dice su nombre?"; vCont.appendChild(q); vCont.scrollTop = vCont.scrollHeight; return; }
    if (!vNombre && vPend) { vNombre = txt.slice(0, 60); try { localStorage.setItem("dlx-chat-nombre", vNombre); } catch (_) {} vNombre = (function(){ try { return localStorage.getItem("dlx-chat-nombre") || vNombre; } catch (_) { return vNombre; } })(); chInp.value = ""; chInp.placeholder = "Escriba su mensaje a la tienda…"; var p = vPend; vPend = ""; cargarSupa().then(function(){ vEnviar(p); }); return; }
    if (!vNombre && SALUDO.test(String(txt).trim().split(/\s+/)[0])) { chInp.value = ""; var q2 = document.createElement("div"); q2.className = "bo"; q2.textContent = "😊 ¿Me dice su nombre, por favor? (solo el nombre)"; vCont.appendChild(q2); vCont.scrollTop = vCont.scrollHeight; return; }
    if (!vNombre) { vNombre = txt.slice(0, 60); try { localStorage.setItem("dlx-chat-nombre", vNombre); } catch (_) {} chInp.value = ""; chInp.placeholder = "Escriba su mensaje a la tienda…"; var d = document.createElement("div"); d.className = "bo"; d.textContent = "¡Mucho gusto, " + vNombre + "! " + (vTel ? "Escriba su consulta y se la paso a la tienda." : ""); vCont.appendChild(d); if (!vTel) pedirTel(); return; }
    if (!vTel) {
      var dig = txt.replace(/\D/g, "");
      if (vEsperaTel && dig.length >= 8 && dig.length <= 11 && txt.replace(/[\d\s\-+().]/g, "").length < 4) {
        vTel = dig.slice(-8); vEsperaTel = false; try { localStorage.setItem("dlx-tel", vTel); chInp.removeAttribute("inputmode"); } catch (_) {}
        chInp.value = ""; chInp.placeholder = "Escriba su mensaje a la tienda…";
        var dk = document.createElement("div"); dk.className = "bo"; dk.textContent = "¡Gracias! 👍 " + (vPendTel ? "Ya le paso su mensaje a la tienda." : "Ahora escriba su consulta o pedido y se lo paso a la tienda."); vCont.appendChild(dk);
        if (vPendTel) { var pt = vPendTel; vPendTel = ""; vEnviar(pt); } return;
      }
      if (vEsperaTel && dig.length >= 1 && txt.replace(/[\d\s\-+().]/g, "").length < 4) { chInp.value = ""; var qe = document.createElement("div"); qe.className = "bo"; qe.textContent = "Ese número no parece completo 🤔. Escríbalo con sus 8 números, ej. 8888 8888."; vCont.appendChild(qe); vCont.scrollTop = vCont.scrollHeight; return; }
      if (!vPendTel) vPendTel = txt; else if (txt !== vPendTel) vPendTel += "\n" + txt;
      chInp.value = ""; pedirTel(); return;
    }
    if (!vConv) { vConv = nuevoConv(); try { localStorage.setItem("dlx-chat-conv", vConv); } catch (_) {} }
    if (yaEnviado(txt)) { chInp.value = ""; avisoYa(txt); return; }
    chInp.value = ""; var b = chInp.nextElementSibling; b.disabled = true;
    [].forEach.call(vCont.querySelectorAll(".cerrada"), function(x){ x.remove(); });
    var pend = document.createElement("div"); pend.className = "yo pend"; pend.textContent = limpiaTag(txt); var hp = document.createElement("small"); hp.className = "hr"; hp.textContent = "Enviando…"; pend.appendChild(hp); vCont.appendChild(pend); vCont.scrollTop = vCont.scrollHeight;
    rpc("chat_enviar", { p_conv: vConv, p_nombre: nomEnvio(), p_texto: txt.slice(0, 1000) })
      .then(function(){ marcarEnviado(txt);
        vVacio = 0; vPoll(); return vLeer().then(function(){ if (pend.isConnected) pend.remove(); var ok = vCont.querySelector(".enviado"); if (ok) ok.remove();
          var d = document.createElement("div"); d.className = "bo enviado"; d.innerHTML = "✅ <b>Enviado.</b> Ya le llegó a la tienda" + (primerNombre() ? ", " + esc(primerNombre()) : "") + ". Le respondemos aquí mismo."; vCont.appendChild(d); vCont.scrollTop = vCont.scrollHeight; }); })
      .catch(function(){ if (pend.isConnected) pend.remove(); var d = document.createElement("div"); d.className = "bo"; d.innerHTML = "No se pudo enviar 😕. Pruebe otra vez o escríbanos por WhatsApp.<br>" + btnWA("Hola DALACELL STORE, " + txt).replace("<a ", "<a data-wa-directo=\"1\" "); vCont.appendChild(d); })
      .then(function(){ b.disabled = false; });
  }
  var vPend = "";
  /* Lo que el cliente ya consultó (para no mandarlo dos veces) */
  function claveDe(txt){ var m = /\[\[DLX:(\{.*?\})\]\]/.exec(String(txt || "")); if (m) { try { var o = JSON.parse(m[1]); if (o.t === "foto") return "foto:" + o.f; if (o.id) return (o.t || "x") + ":" + o.id; } catch (_) {} } return "txt:" + norm(limpiaTag(txt)).replace(/\s+/g, " ").trim().slice(0, 120); }
  function yaLista(){ try { return JSON.parse(localStorage.getItem("dlx-consultado") || "{}") || {}; } catch (_) { return {}; } }
  function yaEnviado(txt){ var k = claveDe(txt), t = yaLista()[k]; if (!t) return false; var dias = k.indexOf("txt:") === 0 ? 1 / 144 : 3; return Date.now() - t < dias * 864e5; }
  function marcarEnviado(txt){ var l = yaLista(), k = claveDe(txt); l[k] = Date.now(); var ks = Object.keys(l); if (ks.length > 200) ks.sort(function(a, b){ return l[a] - l[b]; }).slice(0, ks.length - 200).forEach(function(x){ delete l[x]; }); try { localStorage.setItem("dlx-consultado", JSON.stringify(l)); } catch (_) {} }
  var SALUDO = /^(hola|holi|buenas?|buenos|buen|hey|hi|ok|okey|si|sí|no|gracias|saludos|pura)$/i;
  function primerNombre(){ var n = String(vNombre || "").replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ]+/, "").split(/[\s·]+/)[0]; return SALUDO.test(n) ? "" : n; }
  function avisoYa(txt){ var n = primerNombre(), pr = /\[\[DLX:/.test(txt);
    var d = document.createElement("div"); d.className = "bo";
    d.innerHTML = "✅ " + (n ? "<b>" + esc(n) + "</b>, " : "") + (pr ? "ese producto <b>ya lo consultó</b>." : "ese mensaje <b>ya se envió</b>.") + " Ya le llegó a la tienda; cuando le respondan le sale aquí. 😊";
    vCont.appendChild(d); vCont.scrollTop = vCont.scrollHeight; }
  function confirmarConsulta(txt){
    setTimeout(function(){
      [].forEach.call(vCont.querySelectorAll(".confi"), function(x){ x.remove(); });
      var d = document.createElement("div"); d.className = "bo confi";
      var o = null; try { o = JSON.parse((/\[\[DLX:(\{.*?\})\]\]/.exec(txt) || [])[1]); } catch (_) {}
      var it = o && TODOS.filter(function(x){ return String(x.id) === String(o.id); })[0];
      d.innerHTML = (it && it.img ? '<img src="' + esc(it.img) + '" alt="" style="display:block;width:100%;max-height:130px;object-fit:contain;border-radius:10px;margin-bottom:8px">' : "") +
        "¿Le consulto a la tienda?<br><b>" + esc(limpiaTag(txt)) + "</b>" +
        '<button type="button" data-si style="display:block;width:100%;margin-top:10px;padding:11px;border:0;border-radius:10px;background:#7c3aed;color:#fff;font:inherit;font-weight:700;cursor:pointer">✅ Sí, enviar consulta</button>' +
        '<button type="button" data-no style="display:block;width:100%;margin-top:6px;padding:10px;border:1px solid #7c3aed;border-radius:10px;background:transparent;color:inherit;font:inherit;cursor:pointer">👀 No, solo estoy viendo</button>';
      d.querySelector("[data-si]").onclick = function(e){ e.stopPropagation(); d.remove(); window.DLX_CHAT.preguntar(txt, true); };
      d.querySelector("[data-no]").onclick = function(e){ e.stopPropagation(); d.remove(); cerrarChat(); };
      vCont.appendChild(d); vCont.scrollTop = vCont.scrollHeight;
    }, 350);
  }
  window.DLX_CHAT = {
    preguntar: function(txt, directo){
      try { vConv = vConv || localStorage.getItem("dlx-chat-conv") || ""; vNombre = vNombre || localStorage.getItem("dlx-chat-nombre") || ""; } catch (_) {}
      if (!vNombre && cliCuenta()) vNombre = cliCuenta();
      abrirChat(); if (!VIVO) modoVivo(true);
      if (yaEnviado(txt)) { setTimeout(function(){ avisoYa(txt); }, 350); return; }
      /* "Consultar precio": no se manda nada hasta que el cliente lo confirme (si solo está viendo, a la tienda no le llega) */
      if (!directo && /precio tiene/i.test(txt)) { confirmarConsulta(txt); return; }
      if (vNombre) { cargarSupa().then(function(){ vEnviar(txt); }); return; }
      /* Primero los datos del cliente (nombre y WhatsApp); después se manda a la tienda */
      vPend = txt; setTimeout(function(){ var q = document.createElement("div"); q.className = "bo"; q.innerHTML = "Le paso su consulta a la tienda: <b>" + limpiaTag(txt).replace(/[<>&]/g, "") + "</b><br>Antes, ¿me dice su <b>nombre</b>?"; vCont.appendChild(q); vCont.scrollTop = vCont.scrollHeight; chInp.placeholder = "Su nombre"; try { chInp.focus(); } catch (_) {} }, 300);
    },
    enviar: function(txt, nombre){
      if (!vNombre && nombre) { vNombre = String(nombre).slice(0, 60); try { localStorage.setItem("dlx-chat-nombre", vNombre); } catch (_) {} }
      if (!vConv) { vConv = nuevoConv(); try { localStorage.setItem("dlx-chat-conv", vConv); } catch (_) {} }
      if (yaEnviado(txt)) { abrirChat(); if (!VIVO) modoVivo(true); setTimeout(function(){ avisoYa(txt); }, 350); return Promise.resolve(); }
      try { var tq = (localStorage.getItem("dlx-tel") || "").replace(/\D/g, "").slice(-8); if (!vTel && tq.length === 8) vTel = tq; } catch (_) {}
      return cargarSupa().then(function(){ return rpc("chat_enviar", { p_conv: vConv, p_nombre: nomEnvio(), p_texto: String(txt).slice(0, 1000) }); })
        .then(function(r){ marcarEnviado(txt); return r; });
    },
    /* un pedazo de foto: va a la misma conversación, sin salir en el chat */
    pedazo: function(txt){ return rpc("chat_enviar", { p_conv: vConv, p_nombre: nomEnvio(), p_texto: txt }); },
    /* Chat con la tienda (botón verde): aunque hayan cerrado el muñeco, se vuelve a mostrar con el chat abierto */
    abrirTienda: function(){
      try { vConv = vConv || localStorage.getItem("dlx-chat-conv") || ""; vNombre = vNombre || localStorage.getItem("dlx-chat-nombre") || ""; } catch (_) {}
      if (!vNombre && cliCuenta()) vNombre = cliCuenta();
      if (OFF || m.style.display === "none") { OFF = false; m.style.display = ""; m.classList.add("ver"); }
      abrirChat(); if (!VIVO) modoVivo(true); else vLeer();
    },
    abrir: function(){ try { vConv = vConv || localStorage.getItem("dlx-chat-conv") || ""; vNombre = vNombre || localStorage.getItem("dlx-chat-nombre") || ""; } catch (_) {} abrirChat(); if (!VIVO) modoVivo(true); else { vLeer(); } }
  };
  var CONSEJOS = enCatalogo ? [
    "Toque <b>Agregar</b> en lo que le guste y al final me manda el pedido por WhatsApp. 🛒",
    "Use el buscador de arriba para encontrar algo rápido. 🔎",
    "¿Tiene dudas de un producto? Escríbanos y con gusto le ayudamos. 💬"
  ] : [
    "Vea todo en el <b>catálogo</b> y arme su pedido. 🛍️",
    APP_CLI ? "Pregunte por <b>crédito con abonos</b>. 💜" : "Le llevamos su pedido a la casa. 🛵",
    "¿Busca algo que no ve? Escríbanos, a lo mejor se lo conseguimos. 📦"
  ];
  var nc = 0;

  function irCat(n){
    var todos = [].slice.call(document.querySelectorAll("#chips [data-c], #cside [data-c], #chips button, #cside button"));
    var b = todos.filter(function(x){ return x.dataset && x.dataset.c === n; })[0] || todos.filter(function(x){ return norm(x.textContent).trim() === norm(n).trim(); })[0];
    if (b) { b.click(); var l = document.getElementById("list"); if (l) l.scrollIntoView({ behavior: "smooth" }); }
  }
  function hashCatalogo(){
    if (!enCatalogo) return; var h = decodeURIComponent(location.hash || "");
    if (h.indexOf("#buscar=") === 0) { var q = document.getElementById("q"); if (q) { q.value = h.slice(8); q.dispatchEvent(new Event("input", { bubbles: true })); } }
    else if (h.indexOf("#cat=") === 0) irCat(h.slice(5));
  }
  var pill;
  function ocultar(){ OFF = true; calla(); cerrarChat(); m.classList.remove("ver"); setTimeout(function(){ m.style.display = "none"; pill.hidden = true; }, 600); }
  function volver(){ try { sessionStorage.removeItem("dlx-masc-off"); } catch (_) {} pill.hidden = true; m.style.display = ""; requestAnimationFrame(function(){ m.classList.add("ver"); setTimeout(function(){ saluda(); abrirChat(); }, 600); }); }
  function iniciar(){
    pill = document.createElement("button"); pill.type = "button"; pill.className = "dlxR"; pill.hidden = true; pill.textContent = "🤖 Asistente"; pill.setAttribute("aria-label", "Mostrar el asistente de DALACELL STORE"); pill.onclick = volver; document.body.appendChild(pill);
    setTimeout(hashCatalogo, 400);
    document.body.appendChild(m);
    gb = m.querySelector(".gb"); tx = m.querySelector(".tx"); ac = m.querySelector(".ac"); cuerpo = m.querySelector(".cu");
    m.querySelector(".x").onclick = function(e){ e.stopPropagation(); calla(); };
    chm = m.querySelector(".chm"); chInp = m.querySelector(".chf input");
    m.querySelector(".chq").innerHTML = CATS.slice(0, 8).map(function(c){ return '<button type="button">🏷️ ' + esc(c.n) + "</button>"; }).join("") + ["💳 Abonos","🚚 Envío","🕗 Horario"].map(function(t){ return '<button type="button">' + t + "</button>"; }).join("");
    chm.addEventListener("click", function(e){
      var a = e.target.closest("[data-add]"), v = e.target.closest("[data-ver]"), c = e.target.closest("[data-cat]");
      if (a && typeof window.change === "function") { window.change(a.dataset.add, 1); a.textContent = "✓ Agregado"; a.disabled = true; return; }
      if (v) { var el = document.getElementById("c-" + v.dataset.ver); var art = el ? el.closest("article") : null;
        if (!art) { var q2 = document.getElementById("q"); var it = TODOS.filter(function(x){ return x.id === v.dataset.ver; })[0]; if (q2 && it) { q2.value = it.n; q2.dispatchEvent(new Event("input", { bubbles: true })); } setTimeout(function(){ var e2 = document.getElementById("c-" + v.dataset.ver); var a2 = e2 && e2.closest("article"); if (a2) { cerrarChat(); a2.scrollIntoView({ behavior: "smooth", block: "center" }); a2.animate([{ boxShadow: "0 0 0 4px #a855f7" }, { boxShadow: "0 0 0 0 transparent" }], { duration: 1600 }); } }, 300); return; }
        cerrarChat(); art.scrollIntoView({ behavior: "smooth", block: "center" }); art.animate([{ boxShadow: "0 0 0 4px #a855f7" }, { boxShadow: "0 0 0 0 transparent" }], { duration: 1600 }); return; }
      if (c) { irCat(c.dataset.cat); cerrarChat(); }
      if (e.target.closest("[data-vivo]")) modoVivo(true);
    });
    m.querySelector(".chq").onclick = function(e){ var b = e.target.closest("button"); if (b) preguntar(b.textContent.replace(/^\S+\s/, "")); };
    vCont = m.querySelector(".chv");
    m.querySelector(".chf").onsubmit = function(e){ e.preventDefault(); if (VIVO) vEnviar(chInp.value); else preguntar(chInp.value); };
    m.querySelector(".chvb").onclick = function(e){ e.stopPropagation(); modoVivo(!VIVO); };
    if (vConv) { cargarSupa().then(function(){ vLeer(); vPoll(); }); }
    m.querySelector(".chx").onclick = function(e){ e.stopPropagation(); cerrarChat(); };
    function tocar(){ if (chAbierto) { cerrarChat(); return; } baila(1200); abrirChat(); }
    cuerpo.onclick = tocar;
    m.querySelector(".mx").onclick = function(e){ e.stopPropagation(); ocultar(); };
    /* Con el mouse encima: saluda y ofrece ayuda */
    var tHover = 0;
    cuerpo.addEventListener("mouseenter", function(){ if (chAbierto) return; clearTimeout(tHover); saluda(); baila(900); m.classList.add("hov");
    });
    cuerpo.addEventListener("mouseleave", function(){ m.classList.remove("hov"); });
    cuerpo.onkeydown = function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tocar(); } };
    ac.addEventListener("click", function(e){
      if (e.target.closest("[data-ch]")) { abrirChat(); return; }
      if (e.target.closest("[data-vivo]")) { abrirChat(); modoVivo(true); return; }
      if (e.target.closest("[data-oc]")) ocultar();
    });
    if (SOLO_CHAT) { m.classList.add("solo"); m.style.display = "none"; }
    else if (OFF) { m.style.display = "none"; pill.hidden = false; }
    else setTimeout(function(){
      m.classList.add("ver");
      setTimeout(saluda, 700); /* aparece sin mandar mensaje: habla solo si el cliente lo toca */
    }, document.getElementById("dlxSplash") ? 3600 : 800);

    if (enCatalogo) {
      // Celebra cuando agregan algo al carrito
      var cnt = document.getElementById("count"), antes = +(cnt && cnt.textContent) || 0;
      if (cnt) new MutationObserver(function(){
        var n = +cnt.textContent || 0;
        if (n > antes) baila(2200);
        antes = n;
      }).observe(cnt, { childList: true, characterData: true, subtree: true });
      // Ayuda cuando la búsqueda no encuentra nada
      var q = document.getElementById("q"), list = document.getElementById("list"), tBus = 0;
      if (q && list) q.addEventListener("input", function(){
        clearTimeout(tBus);
        tBus = setTimeout(function(){
          var v = q.value.trim(); if (v.length < 3) return;
          var hay = list.querySelector("[id^='c-'],article,.card,li");
          if (!hay) dice("No encontré <b>“" + esc(v) + "”</b> 😕 ¿Le preguntamos a la tienda si lo tiene?", '<a class="wa" href="' + wa("Hola DALACELL STORE, ¿tienen " + v + "?") + '" target="_blank" rel="noopener">💬 Preguntar</a>', 9000);
        }, 900);
      });
      // Agradece cuando manda el pedido
      var envio = document.getElementById("wa");
      if (envio) envio.addEventListener("click", function(){ baila(3000); dice("¡Gracias por su pedido! 🎉 Ya se lo respondemos por WhatsApp.", "", 6000); });
    }
    // Ya no sale solo cada rato: solo habla si el cliente lo toca
    var NOVE = TODOS.filter(function(i){ return i.img; });
    function mensajeSolo(){
      if (OFF || document.hidden || chAbierto || m.classList.contains("dice") || !m.isConnected) return;
      var k = nc++ % (CONSEJOS.length + 1), html;
      if (k === CONSEJOS.length && NOVE.length) { var i = NOVE[Math.floor(Math.random() * NOVE.length)];
        html = "👀 ¿Ya vio esto? <b>" + esc(i.n) + "</b>" + (i.p ? " a <b>" + mon(i.p) + "</b>" : "") + ".";
      } else html = CONSEJOS[k % CONSEJOS.length];
      saluda(); dice(html, '<button type="button" class="wa" data-ch>💬 Escribirme</button>', 9000);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
