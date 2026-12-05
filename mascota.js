// © 2026 Bryan Hernández Chaves · DALACELL. Todos los derechos reservados.
// Mascota DALACELL: saluda, dice si la tienda está abierta, celebra cuando agregan al carrito,
// ayuda cuando una búsqueda no encuentra nada y lleva a WhatsApp.
(function(){
  if (window.__dlxMascota) return; window.__dlxMascota = true;
  try { if (sessionStorage.getItem("dlx-masc-off") === "1") return; } catch (_) {}
  var T = window.TIENDA || {};
  var WA = String(T.whatsapp || "50670477013").replace(/\D/g, "");
  var enCatalogo = !!document.getElementById("openCart");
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
    ".dlxM.chat .ch{display:flex;animation:dlxMc .3s ease}",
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
    ".dlxM .chm .it{display:flex;gap:9px;align-items:center;padding:7px 0;border-bottom:1px solid #ffffff14}",
    ".dlxM .chm .it>img,.dlxM .chm .it>span{flex:none;width:54px;height:54px;border-radius:10px;object-fit:cover;background:#ffffff14;display:grid;place-items:center;font-size:24px}",
    ".dlxM .chm .in{min-width:0;flex:1;display:flex;flex-direction:column;gap:1px}.dlxM .chm .in b{font-size:13px;line-height:1.25}.dlxM .chm .in>span{color:#fdba74;font-weight:800;font-size:13px}",
    ".dlxM .chm .ib{display:flex;gap:5px;flex-wrap:wrap}.dlxM .chm .ib button,.dlxM .chm .ib a,.dlxM .chm .vc{margin-top:4px;min-height:30px;padding:4px 9px;border-radius:8px;border:0;background:#1FAF5A;color:#fff;font:700 12px system-ui;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}",
    ".dlxM .chm .ib .ct,.dlxM .chm .vc{background:#ffffff1f;color:#f3e8ff}.dlxM .chm .vc{margin-top:8px}",
    ".dlxM .chm .es{align-self:flex-start;display:flex;gap:4px;padding:10px 12px;border-radius:14px;background:#ffffff12}.dlxM .chm .es i{width:6px;height:6px;border-radius:50%;background:#c4b5fd;animation:dlxMe 1s infinite}.dlxM .chm .es i:nth-child(2){animation-delay:.15s}.dlxM .chm .es i:nth-child(3){animation-delay:.3s}",
    "@keyframes dlxMe{0%,100%{opacity:.3;transform:none}50%{opacity:1;transform:translateY(-3px)}}",
    ".dlxM .chq{display:flex;gap:6px;overflow-x:auto;padding:0 10px 8px;scrollbar-width:none}.dlxM .chq button{flex:none;min-height:34px;padding:6px 11px;border-radius:999px;border:1px solid #a855f777;background:transparent;color:#e9d5ff;font:600 13px system-ui;cursor:pointer}",
    ".dlxM .chf{display:flex;gap:6px;padding:8px 10px 10px;border-top:1px solid #ffffff14}",
    ".dlxM .chf input{flex:1;min-width:0;min-height:42px;border-radius:12px;border:1px solid #a855f766;background:#ffffff10;color:#fff;padding:8px 11px;font-size:16px;outline:0}",
    ".dlxM .chf input:focus{border-color:#c084fc}",
    ".dlxM .chf button{min-width:46px;min-height:42px;border:0;border-radius:12px;background:linear-gradient(135deg,#7c3aed,#ff5a36);color:#fff;font-size:18px;cursor:pointer}",
    "@media (prefers-reduced-motion:reduce){.dlxM *,.dlxM{animation:none!important;transition:none!important}}"
  ].join("\n");
  document.head.appendChild(css);

  var m = document.createElement("div");
  m.className = "dlxM";
  m.setAttribute("aria-live", "polite");
  m.innerHTML = '<div class="cu" role="button" tabindex="0" aria-label="Mascota de DALACELL: toque para hablar">' +
    '<div class="hb"></div><div class="hc a"></div><div class="hc b"></div>' +
    '<div class="br a"></div><div class="br b"></div><div class="pi a"></div><div class="pi b"></div>' +
    '<div class="cp"><div class="is"></div><div class="ey a"></div><div class="ey b"></div><div class="ck a"></div><div class="ck b"></div><div class="mo"></div><div class="lb">DALACELL</div></div>' +
    '</div><div class="ch" role="dialog" aria-label="Asistente DALACELL"><div class="chh"><span>🤖</span><div>Asistente DALACELL<small>Respondo al instante</small></div><button type="button" class="chx" aria-label="Cerrar chat">✕</button></div><div class="chm"></div><div class="chq"></div><form class="chf" autocomplete="off"><input type="text" placeholder="Busque un producto o categoría…" aria-label="Busque un producto o categoría"><button aria-label="Enviar">➤</button></form></div><div class="gb" role="status"><button type="button" class="x" aria-label="Cerrar">✕</button><div class="tx"></div><div class="ac"></div></div>';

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
  var C = window.CATALOGO_TODO || window.CATALOGO || [];
  var TODOS = [], CATS = []; try { C.forEach(function(c){ var n = 0; (c.items || []).forEach(function(i){ TODOS.push({ id: i.id, n: i.n, d: i.d || "", p: +i.p || 0, img: i.img || "", cat: c.cat }); n++; }); if (n) CATS.push({ n: c.cat, c: n }); }); } catch (_) {}
  var mon = function(v){ return (T.moneda || "₡") + Number(v).toLocaleString("es-CR", { maximumFractionDigits: 0 }); };
  var norm = function(x){ return String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ ]/g, " "); };
  var btnWA = function(t, txt){ return '<a href="' + wa(t) + '" target="_blank" rel="noopener">💬 ' + (txt || "Escribirnos") + "</a>"; };
  var RESP = [
    { k: ["horario","hora","abren","abre","cierran","cierra","abierto","cerrado","atienden"], r: function(){ var e = estado(); return "Atendemos de <b>lunes a sábado, de 8 a. m. a 4 p. m.</b> Los domingos cerramos. " + e.abre; } },
    { k: ["abono","abonos","credito","cuota","cuotas","prima","plazo","financ","fiado","quincena"], r: function(){ return "¡Sí! Tenemos <b>plan de abonos</b>: 1) escoge su producto, 2) da una prima y se lo lleva, 3) paga en abonos cada quincena por SINPE o en efectivo.<br>" + btnWA("Hola DALACELL, quiero comprar en abonos.", "Quiero comprar en abonos"); } },
    { k: ["envio","envios","entrega","entregan","domicilio","express","llevan","mandan","traen"], r: function(){ return "El envío cuesta <b>₡2 500</b> dentro del área metropolitana y es <b>gratis</b> en compras desde <b>" + mon(T.envioGratisDesde || 40000) + "</b>."; } },
    { k: ["pedido","pedir","comprar","compro","ordenar","carrito"], r: function(){ return "Es fácil: entre al catálogo, agregue lo que le guste al carrito y toque <b>Enviar por WhatsApp</b>. Le confirmamos existencia, precio final y hora de entrega." + (enCatalogo ? "" : '<br><a class="ct" href="catalogo.html">🛍️ Ver catálogo</a>'); } },
    { k: ["saldo","debo","deuda","cuenta","factura"], r: function(){ return 'Puede ver su saldo, compras y abonos en <b>Mi cuenta</b>, con su correo o teléfono.<br><a class="ct" href="cuenta.html">👤 Mi cuenta</a>'; } },
    { k: ["pago","pagos","pagar","sinpe","efectivo","tarjeta","transferencia","metodo"], r: function(){ return "Puede pagar por <b>SINPE</b> o en <b>efectivo</b>. Si necesita otra forma de pago, consúltenos.<br>" + btnWA("Hola DALACELL, consulta sobre formas de pago."); } },
    { k: ["ubicacion","donde","direccion","local","ubicados","quedan"], r: function(){ return "Escríbanos por WhatsApp y con gusto le decimos cómo llegar o coordinamos la entrega.<br>" + btnWA("Hola DALACELL, ¿dónde están ubicados?"); } },
    { k: ["garantia","dano","malo","devolucion","cambio","sirve"], r: function(){ return "Cuéntenos qué pasó con su producto y le ayudamos de una vez.<br>" + btnWA("Hola DALACELL, consulta sobre garantía de un producto."); } },
    { k: ["especial","encargo","encargar","conseguir"], r: function(){ return 'Si no lo ve, se lo podemos conseguir. Haga un <b>pedido especial</b> con foto o escríbanos.<br><a class="ct" href="pedido.html">📦 Pedido especial</a>' + btnWA("Hola DALACELL, quiero encargar un producto."); } },
    { k: ["gracias","ok","listo","perfecto","excelente"], r: function(){ baila(1800); return "¡Con mucho gusto! 💜 Aquí estoy si ocupa algo más."; } },
    { k: ["hola","buenas","buenos","saludos","hey","pura vida"], r: function(){ return estado().saludo + " ¿En qué le ayudo? Puede preguntarme por <b>precios, abonos, envíos u horario</b>."; } }
  ];
  var VACIAS = ["tienen","hay","cuanto","cuesta","precio","precios","vale","quiero","busco","venden","los","las","una","uno","unos","para","con","del","que","tiene","algun","alguna"];
  function buscarProd(q){
    var pal = norm(q).split(" ").filter(function(w){ return w.length > 2 && VACIAS.indexOf(w) < 0; });
    if (!pal.length) return [];
    return TODOS.map(function(i){ var n = norm(i.n), t = norm(i.n + " " + i.d + " " + i.cat), sc = 0;
        pal.forEach(function(w){ var w2 = w.length > 4 ? w.slice(0, -1) : w; if (n.indexOf(w2) >= 0) sc += 3; else if (t.indexOf(w2) >= 0) sc += 1; });
        return { i: i, sc: sc + (i.p ? .5 : 0) + (i.img ? .3 : 0) }; })
      .filter(function(x){ return x.sc >= 1; }).sort(function(a, b){ return b.sc - a.sc; }).slice(0, 6).map(function(x){ return x.i; });
  }
  function buscarCat(q){
    var nq = norm(q); return CATS.filter(function(c){ var n = norm(c.n); return nq.indexOf(n) >= 0 || (n.length > 4 && nq.indexOf(n.slice(0, -1)) >= 0); })[0] || null;
  }
  function fila(i){
    var pic = i.img ? '<img src="' + esc(i.img) + '" alt="" loading="lazy">' : "<span>🛍️</span>";
    var bts = enCatalogo
      ? ((i.p && typeof window.change === "function") ? '<button type="button" data-add="' + esc(i.id) + '">➕ Agregar</button>' : "") + '<button type="button" class="ct" data-ver="' + esc(i.id) + '">👁 Ver</button>'
      : '<a class="ct" href="catalogo.html#buscar=' + encodeURIComponent(i.n) + '">👁 Ver</a>';
    if (!i.p) bts += '<a href="' + wa("Hola DALACELL, ¿qué precio tiene " + i.n + "?") + '" target="_blank" rel="noopener">💬 Precio</a>';
    return '<div class="it">' + pic + '<div class="in"><b>' + esc(i.n) + "</b><span>" + (i.p ? mon(i.p) : "Consultar precio") + "</span><div class=\"ib\">" + bts + "</div></div></div>";
  }
  function responder(q){
    var nq = " " + norm(q) + " ";
    var cat = buscarCat(q);
    if (cat) {
      var top = TODOS.filter(function(i){ return i.cat === cat.n; }).sort(function(a, b){ return (b.img ? 1 : 0) - (a.img ? 1 : 0) || (b.p ? 1 : 0) - (a.p ? 1 : 0); }).slice(0, 4);
      return "📂 <b>" + esc(cat.n) + "</b> · " + cat.c + " producto" + (cat.c === 1 ? "" : "s") + top.map(fila).join("") +
        (enCatalogo ? '<button type="button" class="vc" data-cat="' + esc(cat.n) + '">Ver toda la categoría</button>' : '<a class="ct" href="catalogo.html#cat=' + encodeURIComponent(cat.n) + '">Ver toda la categoría</a>');
    }
    var prods = buscarProd(q);
    if (prods.length) return "Esto encontré 👇" + prods.map(fila).join("");
    for (var i = 0; i < RESP.length - 2; i++) if (RESP[i].k.some(function(k){ return nq.indexOf(" " + k) >= 0; })) return RESP[i].r();
    for (var j = RESP.length - 2; j < RESP.length; j++) if (RESP[j].k.some(function(k){ return nq.indexOf(" " + k) >= 0; })) return RESP[j].r();
    if (/precio|cuanto|cuesta|tienen|hay |venden/.test(nq)) return "No lo encontré en el catálogo 😕, pero a lo mejor se lo conseguimos.<br>" + btnWA("Hola DALACELL, ¿tienen " + q + "?", "Preguntar a la tienda");
    return "Esa no me la sé todavía 😅. Le paso su pregunta a la tienda y le responden por WhatsApp.<br>" + btnWA("Hola DALACELL, " + q, "Enviar mi pregunta");
  }
  var chm, chInp, chAbierto = false;
  function burbuja(cls, html){ var d = document.createElement("div"); d.className = cls; if (cls === "yo") d.textContent = html; else d.innerHTML = html; chm.appendChild(d); chm.scrollTop = chm.scrollHeight; return d; }
  function preguntar(q){
    q = String(q || "").trim(); if (!q) return;
    burbuja("yo", q); chInp.value = "";
    var es = burbuja("es", "<i></i><i></i><i></i>");
    m.classList.add("habla");
    setTimeout(function(){ es.remove(); burbuja("bo", responder(q)); setTimeout(function(){ m.classList.remove("habla"); }, 1200); }, 650);
  }
  function abrirChat(){
    calla(); m.classList.add("chat"); chAbierto = true; saluda();
    if (!chm.children.length) {
      var e = estado();
      burbuja("bo", e.saludo + " Soy el asistente de <b>DALACELL</b> 🤖. Pregúnteme por precios, abonos, envíos u horario. " + e.abre);
    }
    setTimeout(function(){ try { chInp.focus({ preventScroll: true }); } catch (_) {} }, 250);
  }
  function cerrarChat(){ m.classList.remove("chat"); chAbierto = false; }
  var CONSEJOS = enCatalogo ? [
    "Toque <b>Agregar</b> en lo que le guste y al final me manda el pedido por WhatsApp. 🛒",
    "Use el buscador de arriba para encontrar algo rápido. 🔎",
    "¿Tiene dudas de un producto? Escríbanos y con gusto le ayudamos. 💬"
  ] : [
    "Vea todo en el <b>catálogo</b> y arme su pedido. 🛍️",
    "Pregunte por <b>crédito con abonos</b>. 💜",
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
  function iniciar(){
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
    });
    m.querySelector(".chq").onclick = function(e){ var b = e.target.closest("button"); if (b) preguntar(b.textContent.replace(/^\S+\s/, "")); };
    m.querySelector(".chf").onsubmit = function(e){ e.preventDefault(); preguntar(chInp.value); };
    m.querySelector(".chx").onclick = function(e){ e.stopPropagation(); cerrarChat(); };
    function tocar(){ if (chAbierto) { cerrarChat(); return; } baila(1200); abrirChat(); }
    cuerpo.onclick = tocar;
    cuerpo.onkeydown = function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tocar(); } };
    ac.addEventListener("click", function(e){
      if (e.target.closest("[data-ch]")) { abrirChat(); return; }
      if (e.target.closest("[data-oc]")) { calla(); m.classList.remove("ver"); try { sessionStorage.setItem("dlx-masc-off", "1"); } catch (_) {} setTimeout(function(){ m.remove(); }, 700); }
    });
    setTimeout(function(){
      m.classList.add("ver");
      setTimeout(function(){
        var e = estado(); saluda();
        var txt = e.saludo + " Soy el asistente de <b>DALACELL</b>. " + e.abre;
        var boton = '<button type="button" class="wa" data-ch>🤖 Pregúnteme</button><a class="no" href="' + wa(e.abierto ? "Hola DALACELL, quiero hacer una consulta." : "Hola DALACELL, les dejo mi consulta para cuando abran.") + '" target="_blank" rel="noopener">💬 ' + (e.abierto ? "WhatsApp" : "Dejar mensaje") + "</a><button type=\"button\" class=\"no\" data-oc>Ocultar</button>";
        dice(txt, boton, 9000);
      }, 700);
    }, document.getElementById("dlxSplash") ? 3600 : 800);

    if (enCatalogo) {
      // Celebra cuando agregan algo al carrito
      var cnt = document.getElementById("count"), antes = +(cnt && cnt.textContent) || 0;
      if (cnt) new MutationObserver(function(){
        var n = +cnt.textContent || 0;
        if (n > antes) { baila(2200); dice(["¡Buena elección! 😍", "¡Eso está buenísimo! 🔥", "¡Excelente! 🙌"][n % 3] + " Ya lleva <b>" + n + "</b> en el carrito.", "", 4000); }
        antes = n;
      }).observe(cnt, { childList: true, characterData: true, subtree: true });
      // Ayuda cuando la búsqueda no encuentra nada
      var q = document.getElementById("q"), list = document.getElementById("list"), tBus = 0;
      if (q && list) q.addEventListener("input", function(){
        clearTimeout(tBus);
        tBus = setTimeout(function(){
          var v = q.value.trim(); if (v.length < 3) return;
          var hay = list.querySelector("[id^='c-'],article,.card,li");
          if (!hay) dice("No encontré <b>“" + esc(v) + "”</b> 😕 ¿Le preguntamos a la tienda si lo tiene?", '<a class="wa" href="' + wa("Hola DALACELL, ¿tienen " + v + "?") + '" target="_blank" rel="noopener">💬 Preguntar</a>', 9000);
        }, 900);
      });
      // Agradece cuando manda el pedido
      var envio = document.getElementById("wa");
      if (envio) envio.addEventListener("click", function(){ baila(3000); dice("¡Gracias por su pedido! 🎉 Ya se lo respondemos por WhatsApp.", "", 6000); });
    }
    // De vez en cuando saluda
    setInterval(function(){ if (!document.hidden && !m.classList.contains("dice") && !chAbierto && m.isConnected) saluda(); }, 25000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
