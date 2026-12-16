/* © 2026 DALACELL STORE — Barra de abajo tipo app (solo celular). No toca datos: solo usa los botones que ya existen
   (Atrás y Chat con la tienda) y enlaces a Inicio, Catálogo, Carrito y Mi cuenta. */
(function(){
  if (window.__dlxNav) return; window.__dlxNav = 1;
  if (document.documentElement.classList.contains("m2-off")) return;
  var css = "#dlxNav{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:9995;display:none;grid-template-columns:repeat(5,1fr);"+
    "background:rgba(14,8,32,.82);-webkit-backdrop-filter:blur(16px) saturate(1.3);backdrop-filter:blur(16px) saturate(1.3);border:1px solid rgba(192,132,252,.3);border-radius:22px;"+
    "box-shadow:0 14px 34px -12px rgba(0,0,0,.8),0 0 0 1px rgba(168,85,247,.08) inset;padding:6px}"+
    "#dlxNav a,#dlxNav button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0;border-radius:16px;color:#BFB2E6;font:600 10.5px/1.1 Poppins,Inter,system-ui,sans-serif;position:relative;-webkit-tap-highlight-color:transparent}"+
    "#dlxNav svg{width:23px;height:23px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}"+
    "#dlxNav .on{color:#fff;background:linear-gradient(135deg,rgba(168,85,247,.35),rgba(109,40,217,.35))}"+
    "#dlxNav .chat{color:#fff}#dlxNav .chat span.ic{background:linear-gradient(135deg,#22C55E,#15803D);border-radius:50%;width:34px;height:34px;display:grid;place-items:center;margin-top:-2px;box-shadow:0 6px 14px -6px rgba(34,197,94,.9)}"+
    "#dlxNav .chat svg{width:19px;height:19px}"+
    "#dlxNav em{position:absolute;top:1px;left:calc(50% + 6px);min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:#EC4899;color:#fff;font:700 10px/17px Poppins,system-ui;font-style:normal;text-align:center;box-sizing:border-box}"+
    "@media(max-width:760px){#dlxNav{display:grid}html body{padding-bottom:96px!important}"+
    "#dlxAtras,.wa-float,html .wa-float{display:none!important}.bar{bottom:calc(76px + env(safe-area-inset-bottom,0px))!important;background:none!important}}";
  var I = {
    back:'<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
    home:'<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>',
    cat:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
    cart:'<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>',
    chat:'<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z"/></svg>'
  };
  function arma(){
    if (document.getElementById("dlxNav")) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var p = location.pathname.split("/").pop() || "index.html", n = document.createElement("nav");
    n.id = "dlxNav"; n.setAttribute("aria-label", "Menú de la tienda");
    n.innerHTML =
      '<button type="button" data-k="back">'+I.back+'Atrás</button>'+
      '<a href="index.html" class="'+(p==="index.html"?"on":"")+'">'+I.home+'Inicio</a>'+
      '<a href="catalogo.html" class="'+(p==="catalogo.html"&&location.hash!=="#carrito"?"on":"")+'">'+I.cat+'Catálogo</a>'+
      '<a href="catalogo.html#carrito" data-k="cart">'+I.cart+'Carrito<em hidden>0</em></a>'+
      '<button type="button" class="chat" data-k="chat"><span class="ic">'+I.chat+'</span>Chat</button>';
    document.body.appendChild(n);
    n.querySelector('[data-k="back"]').onclick = function(){ var b = document.getElementById("dlxAtras"); if (b) b.click(); else history.back(); };
    n.querySelector('[data-k="chat"]').onclick = function(){ var w = document.querySelector(".wa-float"); if (w) w.click(); else location.href = "https://wa.me/50670477013"; };
    var em = n.querySelector("em");
    setInterval(function(){ var c = document.querySelector("#dxCart,.dlx-cart em,.bar .badge"), v = c ? (parseInt(c.textContent, 10) || 0) : 0; em.hidden = !v; em.textContent = v; }, 1000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arma); else arma();
})();
