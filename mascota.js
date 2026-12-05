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
    '</div><div class="gb" role="status"><button type="button" class="x" aria-label="Cerrar">✕</button><div class="tx"></div><div class="ac"></div></div>';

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

  function iniciar(){
    document.body.appendChild(m);
    gb = m.querySelector(".gb"); tx = m.querySelector(".tx"); ac = m.querySelector(".ac"); cuerpo = m.querySelector(".cu");
    m.querySelector(".x").onclick = function(e){ e.stopPropagation(); calla(); };
    function tocar(){ baila(2000); dice(CONSEJOS[nc++ % CONSEJOS.length], '<a class="wa" href="' + wa("Hola DALACELL, tengo una consulta.") + '" target="_blank" rel="noopener">💬 WhatsApp</a><button type="button" class="no" data-oc>Ocultar</button>', 9000); }
    cuerpo.onclick = tocar;
    cuerpo.onkeydown = function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tocar(); } };
    ac.addEventListener("click", function(e){
      if (e.target.closest("[data-oc]")) { calla(); m.classList.remove("ver"); try { sessionStorage.setItem("dlx-masc-off", "1"); } catch (_) {} setTimeout(function(){ m.remove(); }, 700); }
    });
    setTimeout(function(){
      m.classList.add("ver");
      setTimeout(function(){
        var e = estado(); saluda();
        var txt = e.saludo + " Soy el asistente de <b>DALACELL</b>. " + e.abre;
        var boton = '<a class="wa" href="' + wa(e.abierto ? "Hola DALACELL, quiero hacer una consulta." : "Hola DALACELL, les dejo mi consulta para cuando abran.") + '" target="_blank" rel="noopener">💬 ' + (e.abierto ? "Escribirnos" : "Dejar mensaje") + "</a>";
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
    setInterval(function(){ if (!document.hidden && !m.classList.contains("dice") && m.isConnected) saluda(); }, 25000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
