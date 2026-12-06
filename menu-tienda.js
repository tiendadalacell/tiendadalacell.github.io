// Encabezado de la tienda con menú de categorías (lo usan index.html y catalogo.html)
(function(){
  var T=window.TIENDA||{},C=window.CATALOGO||[],TODO=window.CATALOGO_TODO||C;
  var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
  var money=function(v){return(T.moneda||"₡")+Math.round(+v||0).toLocaleString("es-CR")};
  var wa=String(T.whatsapp||"50670477013").replace(/\D/g,""),tel=T.telefono||"+506 7047 7013";
  var waTxt=wa.slice(-8).replace(/(\d{4})(\d{4})/,"$1-$2");
  var CLI_N="";try{var _c=JSON.parse(localStorage.getItem("dlx-cliente")||"null");if(_c&&_c.n)CLI_N=String(_c.n).replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ]+/,"").split(/\s+/)[0].slice(0,18)}catch(_){}
  var ICO=[[/zapater/i,"🗄️"],[/teni|zapat|calzad/i,"👟"],[/escritor|mueble|silla|mesa/i,"🪑"],[/zapater/i,"🗄️"],[/maquill|belleza|cosm/i,"💄"],[/electr|audio|aud[ií]f|c[aá]mara/i,"🎧"],[/lavador|l[ií]nea blanca|hogar/i,"🧺"],[/ropa|camis|conjunt|pantalonet|polo|b[oó]xer/i,"👕"],[/faja|cintur/i,"🪢"],[/celular|tel[eé]f/i,"📱"],[/pantall|tv|tele/i,"📺"],[/reloj/i,"⌚"],[/gorra/i,"🧢"],[/media|calcet/i,"🧦"],[/sandal/i,"🩴"],[/taco/i,"⚽"],[/colonia|perfum/i,"🧴"],[/computad|laptop/i,"💻"],[/juguet|niñ/i,"🧸"],[/accesor/i,"🔌"]];
  var ICOF=[[/zapater/i,"cat-zapateras"],[/teni|calzad|sandal|taco/i,"cat-tenis"],[/escritor|mueble/i,"cat-escritorios"],[/electr|audio|aud[ií]f|c[aá]mara/i,"cat-electronica"],[/lavador/i,"cat-lavadoras"],[/maquill|belleza/i,"cat-maquillaje"],[/ropa|conjunt|camis|pantalonet|polo|b[oó]xer/i,"cat-ropa"],[/faja|cintur/i,"cat-fajas"],[/reloj/i,"cat-relojes"],[/colonia|perfum|fragan/i,"cat-colonias"]];
  var ico=function(n){for(var i=0;i<ICOF.length;i++)if(ICOF[i][0].test(n))return'<img class="dlx-ic" src="'+ICOF[i][1]+'.svg" alt="">';for(i=0;i<ICO.length;i++)if(ICO[i][0].test(n))return ICO[i][1];return"🛍️"};window.DLX_ICO=ico;
  var cats=C.filter(function(c){return(c.items||[]).length});
  var css='\
@media (min-width:721px){.dlx{position:sticky;top:0}}\
.dlx{position:relative;z-index:60;font-family:Inter,system-ui,-apple-system,sans-serif}\
.dlx a{text-decoration:none}\
.dlx-w{max-width:1240px;margin:0 auto;padding:0 max(14px,env(safe-area-inset-left,0px));display:flex;align-items:center;gap:14px}\
.dlx-top{background:#08285A;color:#DDE8FF;font-size:.82rem}.dlx-top .dlx-w{min-height:34px;justify-content:space-between;flex-wrap:wrap}\
.dlx-top b{color:#fff}.dlx-top .r{display:flex;gap:16px;align-items:center}.dlx-top .r a{color:#DDE8FF}.dlx-top .r a:hover{color:#fff}\
.dlx-top .r a.tel{background:#fff;color:#0B3E86;border-radius:999px;padding:3px 12px;font-weight:700}\
.dlx-main{background:linear-gradient(120deg,#0B3E86,#0E6BDB 60%,#1F86F0);border-bottom:3px solid #FF5A36;box-shadow:0 8px 22px -12px rgba(0,0,0,.45)}\
.dlx-main .dlx-w{min-height:74px}\
.dlx-logo{display:flex;align-items:center;gap:10px;color:#fff;flex:none}\
.dlx-logo b{width:44px;height:44px;border-radius:13px;background:#fff;color:#0E6BDB;display:grid;place-items:center;font:800 1.45rem Sora,system-ui;box-shadow:0 4px 12px rgba(0,0,0,.2)}\
.dlx-logo span{font:800 1.25rem Sora,system-ui;letter-spacing:.04em;line-height:1}.dlx-logo small{display:block;font:700 .62rem Inter,system-ui;letter-spacing:.32em;color:#FFD34D;margin-top:3px}\
.dlx-catbtn{display:flex;align-items:center;gap:9px;border:0;border-radius:12px;background:#FF5A36;color:#fff;font:800 .98rem Inter,system-ui;padding:12px 16px;cursor:pointer;box-shadow:0 6px 16px -6px rgba(255,90,54,.8);flex:none}\
.dlx-catbtn i{font-style:normal;font-size:1.2rem;line-height:1}\
.dlx-q{flex:1;display:flex;align-items:center;background:#fff;border-radius:999px;padding:5px 5px 5px 18px;min-width:0;box-shadow:0 6px 18px -8px rgba(0,0,0,.35)}\
.dlx-q input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:500 1rem Inter,system-ui;color:#141A24;padding:9px 0}\
.dlx-q button{width:42px;height:42px;border:0;border-radius:50%;background:#FF5A36;color:#fff;font-size:1.05rem;cursor:pointer;flex:none}\
.dlx-wa{display:flex;align-items:center;gap:10px;color:#fff;flex:none}\
.dlx-wa i{width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);display:grid;place-items:center;font-style:normal}\
.dlx-wa i svg{width:22px;height:22px;fill:#25D366}\
.dlx-wa small,.dlx-cart small{display:block;font-size:.72rem;opacity:.85}.dlx-wa b,.dlx-cart b{font-size:1.02rem}\
.dlx-cart{display:flex;align-items:center;gap:10px;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:5px 16px 5px 5px;flex:none;position:relative}\
.dlx-cart>i{width:38px;height:38px;border-radius:50%;background:#FF5A36;display:grid;place-items:center;font-style:normal;font-size:1.1rem}\
.dlx-cart em{position:absolute;left:28px;top:-4px;min-width:20px;height:20px;border-radius:10px;background:#fff;color:#FF5A36;font:800 .72rem Inter;display:grid;place-items:center;font-style:normal;border:2px solid #FF5A36}\
.dlx-mega{position:absolute;left:0;right:0;top:100%;background:#0F1626;color:#E8EEF8;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);max-height:calc(100vh - 110px);overflow:auto}\
.dlx-mega[hidden]{display:none}\
.dlx-mega .dlx-w{align-items:stretch;gap:0;padding-block:0}\
.dlx-side{width:300px;flex:none;border-right:1px solid #222C40;padding:14px 10px 20px}\
.dlx-side input{width:100%;box-sizing:border-box;background:#152038;border:1px solid #2A3A5C;border-radius:12px;color:#fff;padding:11px 14px;font:500 .95rem Inter;outline:0;margin-bottom:10px}\
.dlx-side button{display:flex;width:100%;align-items:center;gap:12px;border:0;background:transparent;color:#DDE5F2;font:500 1.02rem Inter;padding:10px 12px;border-radius:10px;cursor:pointer;text-align:left}\
.dlx-side button span{flex:1}.dlx-side button small{color:#7F8CA6}\
.dlx-side button:hover,.dlx-side button.on{background:#1B2A4A;color:#fff}.dlx-side button.on{box-shadow:inset 3px 0 0 #FF5A36;color:#FF8A6B}\
.dlx-pane{flex:1;padding:22px 30px;min-width:0}\
.dlx-pane h3{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:0 0 14px;padding-bottom:12px;border-bottom:1px solid #222C40;font:800 1.6rem Sora,system-ui;color:#fff}\
.dlx-pane h3 a{font:700 .95rem Inter;color:#FF7A59}\
.dlx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px 22px}\
.dlx-grid a{text-decoration:none;display:flex;align-items:center;gap:12px;padding:7px 6px;border-radius:10px;color:#DDE5F2}\
.dlx-grid a:hover{background:#18233B;color:#fff}\
.dlx-grid img,.dlx-grid i{width:46px;height:46px;border-radius:9px;object-fit:cover;flex:none;background:#1B2A4A;display:grid;place-items:center;font-style:normal}\
.dlx-grid span{flex:1;min-width:0;font-size:.95rem;line-height:1.25}.dlx-grid small{display:block;color:#FF8A6B;font-weight:700;margin-top:2px}\
.dlx-dest{width:270px;flex:none;padding:22px 22px 22px 0}\
.dlx-dest a{display:block;background:#152038;border:1px solid #2A3A5C;border-radius:16px;padding:14px;color:#fff}\
.dlx-dest p{margin:0 0 10px;color:#FF7A59;font:800 .74rem Inter;letter-spacing:.14em}\
.dlx-dest img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;background:#fff}\
.dlx-dest b{display:block;margin-top:10px;font-size:.95rem;line-height:1.3}.dlx-dest strong{display:block;color:#FF7A59;font:800 1.3rem Sora,system-ui;margin-top:6px}\
.dlx-back{display:none}.dlx a.dlx-user{flex:none;display:flex;align-items:center;gap:9px;color:#fff}.dlx-user small{display:block;font-size:.72rem;opacity:.85}.dlx-user b{font-size:1rem}.dlx-user i{width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);display:grid;place-items:center;font-style:normal;font-size:1.15rem}.dlx-ic{width:26px;height:26px;border-radius:7px;vertical-align:middle;display:inline-block}.dlx-pane h3 .dlx-ic{width:34px;height:34px;border-radius:9px}.dlx-grid i .dlx-ic{width:46px;height:46px;border-radius:9px}\
@media (max-width:1000px){.dlx a.dlx-user.log span{display:block!important;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dlx a.dlx-user.log b{font-size:.9rem}.dlx-user span,.dlx-wa span,.dlx-cart span,.dlx-dest{display:none}.dlx-cart{padding:5px}}\
@media (max-width:720px){.dlx-top .izq{display:none}.dlx-top .dlx-w{justify-content:center}.dlx-main .dlx-w{flex-wrap:wrap;gap:10px;padding-block:10px}.dlx-logo span{font-size:1.1rem}.dlx-catbtn span{display:none}.dlx-catbtn{padding:11px 13px}.dlx-q{order:9;flex-basis:100%}.dlx-wa{margin-left:auto}\
@media (max-width:720px){.dlx-top .dlx-w{min-height:32px;flex-wrap:nowrap;justify-content:space-between}.dlx-top .r{display:flex;gap:14px;align-items:center;white-space:nowrap;width:100%;justify-content:space-between}.dlx-top .r a[href="pedido.html"]{display:none}.dlx-top .r .tel{padding:4px 10px!important;font-size:.8rem}.dlx-main .dlx-w{flex-wrap:wrap;gap:8px;padding-block:8px;min-height:0}.dlx-logo{gap:8px}.dlx-logo span{font-size:1rem!important}.dlx-catbtn{padding:9px 11px;margin-left:auto}.dlx-wa,.dlx-user{margin-left:0!important}.dlx-wa i,.dlx-user i{width:40px;height:40px}.dlx-cart{padding:3px!important}.dlx-q{order:9;flex-basis:100%}}\
.dlx-mega{position:fixed;top:0;bottom:0;max-height:none}.dlx-side{width:100%;border:0}.dlx-mega.ver .dlx-side{display:none}.dlx-mega:not(.ver) .dlx-pane{display:none}.dlx-pane{padding:16px}.dlx-back{display:inline-block;border:0;background:#1B2A4A;color:#fff;border-radius:10px;padding:8px 12px;font:700 .9rem Inter;margin-bottom:10px}.dlx-side .dlx-cerrar{display:block!important}}\
.dlx-side .dlx-cerrar{display:none;border:0;background:#FF5A36;color:#fff;border-radius:10px;padding:10px 14px;font:800 .95rem Inter;margin-bottom:10px;width:100%}\
';
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);if(!document.getElementById("temaMorado")){var tm=document.createElement("link");tm.id="temaMorado";tm.rel="stylesheet";tm.href="tema-morado.css?v=5";document.head.appendChild(tm)}
  var waSvg='<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.2-1.6-1.2-3s.7-2.2 1-2.5c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.4.1.1.1.6-.1 1.2z"/></svg>';
  var h=document.createElement("div");h.className="dlx";h.innerHTML='\
<div class="dlx-top"><div class="dlx-w"><span class="izq">🚚 Envío gratis desde <b>'+money(T.envioGratisDesde||40000)+'</b> · Pagá en <b>abonos</b> · SINPE, efectivo o tarjeta</span></div></div>\
<div class="dlx-main"><div class="dlx-w">\
<a class="dlx-logo" href="index.html" aria-label="Inicio"><b>D</b><svg class="dlx-mk" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="dlxo" x1="0" x2="1"><stop offset="0" stop-color="#7C1DF0"/><stop offset="1" stop-color="#C084FC"/></linearGradient></defs><path d="M6 40C2 33 18 22 38 16" fill="none" stroke="url(#dlxo)" stroke-width="4" stroke-linecap="round"/><rect x="20" y="5" width="24" height="52" rx="5" fill="none" stroke="#fff" stroke-width="3.6"/><rect x="28" y="9" width="8" height="2.5" rx="1.2" fill="#fff"/><circle cx="32" cy="51" r="1.8" fill="#fff"/><path d="M38 16c14-4 24-2 22 4-2 7-21 17-44 22" fill="none" stroke="url(#dlxo)" stroke-width="4" stroke-linecap="round"/></svg><span>Dala<i>cell</i></span></a>\
<button type="button" class="dlx-catbtn" aria-expanded="false"><i>☰</i><span>Categorías</span></button>\
<form class="dlx-q" action="catalogo.html" role="search"><input name="q" type="search" placeholder="Buscá: «tenis», «escritorio», «maquillaje»" aria-label="Buscar productos" autocomplete="off"><button aria-label="Buscar">🔍</button></form>\
<a class="dlx-wa" href="https://wa.me/'+wa+'" target="_blank" rel="noopener"><i>'+waSvg+'</i><span><small>Pedidos por WhatsApp</small><b>'+waTxt+'</b></span></a>\
<a class="dlx-user'+(CLI_N?' log':'')+'" href="acceder.html" aria-label="'+(CLI_N?'Mi cuenta de '+esc(CLI_N):'Ingresar o registrarse')+'" title="Mi cuenta"><i>👤</i><span><small>'+(CLI_N?'Hola,':'Hola, ingresá')+'</small><b>'+(CLI_N?esc(CLI_N):'Mi cuenta')+'</b></span></a><a class="dlx-cart" href="catalogo.html"><i>🛒</i><em>0</em><span><small>Mi carrito</small><b>'+money(0)+'</b></span></a>\
</div></div>\
<div class="dlx-mega" hidden><div class="dlx-w"><div class="dlx-side"><button type="button" class="dlx-cerrar">✕ Cerrar</button><input type="search" placeholder="Buscar categoría…" aria-label="Buscar categoría"><div class="dlx-list"></div></div><div class="dlx-pane"></div><div class="dlx-dest"></div></div></div>';
  document.body.insertBefore(h,document.body.firstChild);
  (function(){var y0=scrollY||0,R=document.documentElement;function alto(){R.style.setProperty("--dlxh",h.offsetHeight+"px")}alto();addEventListener("resize",alto);setTimeout(alto,800);
    addEventListener("scroll",function(){var y=scrollY||0,d=y-y0;if(Math.abs(d)<6)return;if(y>h.offsetHeight+60&&d>0&&(!mega||mega.hidden))document.body.classList.add("dlx-oc");else if(d<0||y<=h.offsetHeight)document.body.classList.remove("dlx-oc");y0=y},{passive:true})})();
  var $=function(s){return h.querySelector(s)};
  var mega=$(".dlx-mega"),btn=$(".dlx-catbtn"),sel=0;
  function lista(){var q=$(".dlx-side input").value.trim().toLowerCase();
    $(".dlx-list").innerHTML=cats.map(function(c,i){return(!q||c.cat.toLowerCase().indexOf(q)>=0)?'<button type="button" data-i="'+i+'" class="'+(i===sel?"on":"")+'"><b>'+ico(c.cat)+'</b><span>'+esc(c.cat)+'</span><small>'+c.items.length+'</small></button>':""}).join("")||'<p style="padding:10px;color:#7F8CA6">No hay esa categoría.</p>'}
  function verUrl(i){return"catalogo.html"+(window.DLX_VISTA_BORRADOR?"?borrador=1":"")+"#ver="+encodeURIComponent(i.id)}
  function panel(){var c=cats[sel];if(!c){$(".dlx-pane").innerHTML='<p>Pronto habrá productos.</p>';$(".dlx-dest").innerHTML="";return}
    var url="catalogo.html#"+encodeURIComponent(c.cat);
    $(".dlx-pane").innerHTML='<button type="button" class="dlx-back">← Categorías</button><h3>'+ico(c.cat)+' '+esc(c.cat)+'<a href="'+url+'">Ver todo ('+c.items.length+') →</a></h3><div class="dlx-grid">'+c.items.slice(0,18).map(function(i){return'<a href="'+verUrl(i)+'" data-ver="'+esc(i.id)+'">'+(i.img?'<img src="'+i.img+'" alt="" loading="lazy">':'<i>'+ico(c.cat)+'</i>')+'<span>'+esc(i.n)+'<small>'+(i.p?money(i.p):'Consultar precio')+'</small></span></a>'}).join("")+'</div>';
    var d=c.items.filter(function(i){return i.img}).sort(function(a,b){return(+b.p||0)-(+a.p||0)})[0];
    $(".dlx-dest").innerHTML=d?'<a href="'+verUrl(d)+'" data-ver="'+esc(d.id)+'"><p>DESTACADO</p><img src="'+d.img+'" alt=""><b>'+esc(d.n)+'</b><strong>'+(d.p?money(d.p):'Consultar precio')+'</strong></a>':""}
  function abrir(v){mega.hidden=!v;btn.setAttribute("aria-expanded",v);if(v){lista();panel()}document.documentElement.style.overflow=v&&innerWidth<=720?"hidden":""}
  btn.onclick=function(e){e.stopPropagation();abrir(mega.hidden)};
  $(".dlx-cerrar").onclick=function(){abrir(false)};
  $(".dlx-side input").oninput=lista;
  h.addEventListener("click",function(e){var v=e.target.closest("a[data-ver]");if(v&&typeof window.DLX_VER==="function"){e.preventDefault();abrir(false);window.DLX_VER(v.getAttribute("data-ver"));return}
    if(e.target.closest(".dlx-pane h3 a")){abrir(false);return}var b=e.target.closest(".dlx-list button");if(b){sel=+b.dataset.i;lista();panel();mega.classList.add("ver");return}if(e.target.closest(".dlx-back"))mega.classList.remove("ver")});
  h.addEventListener("mouseover",function(e){if(innerWidth<=720)return;var b=e.target.closest(".dlx-list button");if(b&&+b.dataset.i!==sel){sel=+b.dataset.i;lista();panel()}});
  document.addEventListener("click",function(e){if(!mega.hidden&&e.target.isConnected&&!h.contains(e.target))abrir(false)});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")abrir(false)});
  // carrito
  function carrito(){var cart={};try{cart=JSON.parse(localStorage.getItem("dalacell-cart")||"{}")||{}}catch(_){}
    var n=0,t=0,todos={};C.forEach(function(c){(c.items||[]).forEach(function(i){if(+i.p>0)todos[i.id]=i})});
    Object.keys(cart).forEach(function(k){var q=+cart[k]||0;if(q>0&&todos[k]){n+=q;t+=q*(+todos[k].p||0)}});
    $(".dlx-cart em").textContent=n;$(".dlx-cart b").textContent=money(t)}
  carrito();addEventListener("storage",carrito);addEventListener("carrito",carrito);setInterval(carrito,2000);
  $(".dlx-cart").addEventListener("click",function(e){if(/catalogo\.html/.test(location.pathname)){e.preventDefault();dispatchEvent(new Event("abrir-carrito"))}});
  $(".dlx-cart").href="catalogo.html#carrito";
  // si la página tiene su propio menú arriba, se esconde
  var vieja=document.querySelector(".hero nav");if(vieja)vieja.style.display="none";
})();
