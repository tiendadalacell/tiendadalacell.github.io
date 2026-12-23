// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 🧮 Calculadora de márgenes flotante del Panel: un ícono fijo la abre y la oculta. No tapa ni bloquea la página,
// se puede mover arrastrando el título y recuerda lo escrito y si estaba abierta. No cambia ningún dato del programa.
(function(){
  if(window.__calcFlota)return;window.__calcFlota=1;
  // Los mismos márgenes de calc-precio.js y admin-clientes.html (MG_CAT)
  var CAT=[["Tenis y zapatos",45],["Celulares",55],["Audífonos, parlantes y accesorios",66],["Electrodomésticos",53],["Pantallas, compus y tablets",53],["Muebles",50],["Otros",53]],MIN=35,K="dalacell-calc-panel";
  var $=function(i){return document.getElementById(i)},fmt=function(v){return"₡"+Math.round(v).toLocaleString("es-CR")},num=function(t){return+String(t||"").replace(/\D/g,"")||0};
  var E={};try{E=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(_){}
  function guardar(){try{localStorage.setItem(K,JSON.stringify(E))}catch(_){}}
  var st=document.createElement("style");
  st.textContent="body.locked #cfB,body.locked #cfP{display:none!important}"+
    "#cfB{position:fixed;right:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9988;width:58px;height:58px;border-radius:50%;border:2px solid #c77dff;background:#1c0f30;font-size:26px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0;box-shadow:0 0 18px #a43cff88}"+
    "#cfB[aria-expanded=true]{background:#7c3aed}"+
    "#cfP{position:fixed;right:16px;bottom:calc(152px + env(safe-area-inset-bottom,0px));z-index:9989;width:min(330px,calc(100vw - 32px));max-height:calc(100dvh - 170px);overflow:auto;background:linear-gradient(180deg,#1b0f2e,#0d0716);color:#f3e8ff;border:1px solid #7c3aed;border-radius:18px;box-shadow:0 18px 50px #000c;font:400 15px/1.35 Inter,system-ui,sans-serif}"+
    "#cfP *{box-sizing:border-box}#cfP .h{display:flex;align-items:center;gap:8px;padding:8px 8px 8px 14px;border-bottom:1px solid #3b2460;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none;position:sticky;top:0;background:#1b0f2e}#cfP .h b{flex:1;font-size:16px}"+
    "#cfP .h button,#cfP .lim{min-height:40px;border:1px solid #6d28d9;border-radius:10px;background:#2a1548;color:#f3e8ff;font:600 14px Inter,system-ui,sans-serif;padding:0 12px;cursor:pointer}"+
    "#cfP .c{padding:12px 14px 14px;display:grid;gap:10px}#cfP label{display:grid;gap:4px;font-size:13px;color:#c9b8e0;margin:0;min-width:0}#cfP .d{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}"+
    "#cfP input,#cfP select{width:100%;min-height:44px;background:#0b0710;color:#f3e8ff;border:1px solid #3b2460;border-radius:10px;padding:0 10px;font:600 16px Inter,system-ui,sans-serif}"+
    "#cfP .o{display:grid;gap:6px}#cfP .o div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 10px;border:1px solid #3b2460;border-radius:12px;padding:7px 12px}#cfP .o div.s{border-color:#c77dff;background:#2c1548}#cfP .o span{font-size:13px;color:#c9b8e0}#cfP .o b{font-size:19px}#cfP .o small{display:block;color:#5ee08f;font-weight:600;font-size:13px}"+
    "#cfP .r{margin:0;border-radius:12px;padding:9px 12px;font-size:14px}#cfP .r.a{background:#3d0f1a;color:#ffb3c0}#cfP .r.m{background:#3b2f10;color:#ffdc8a}#cfP .r.b{background:#0f3b25;color:#9af0c0}"+
    "#cfP[hidden]{display:none!important}#cfB:focus-visible,#cfP :focus-visible{outline:3px solid #fde68a;outline-offset:2px}";
  document.head.appendChild(st);
  function calc(){
    var c=num($("cfC").value),p=num($("cfV").value),k=CAT[+$("cfT").value||0],m=k[1],o=$("cfO");
    if(!c){o.innerHTML='<p class="r" style="background:#0b0710;color:#c9b8e0">Escriba el costo y le salen los precios.</p>';return}
    o.innerHTML=[["Mínimo",MIN],["Sugerido",m],["Ideal",Math.min(m+10,75)]].map(function(x,i){var v=Math.ceil(c/(1-x[1]/100)/500)*500;
      return'<div class="'+(i===1?"s":"")+'"><span>'+x[0]+" · "+x[1]+"%<small>Gana "+fmt(v-c)+"</small></span><b>"+fmt(v)+"</b></div>"}).join("");
    if(p){var g=p-c,mg=g/p*100,q=document.createElement("p");q.className="r "+(mg<MIN?"a":mg<m?"m":"b");
      q.textContent="Con "+fmt(p)+": "+(g<0?"pierde "+fmt(-g):"gana "+fmt(g)+", margen "+Math.floor(mg)+"%")+(g<0?" 🔴":mg<MIN?" · 🔴 muy bajo":mg<m?" · 🟡 debajo de su promedio":" · 🟢 buen precio");o.appendChild(q)}}
  function leer(){E.t=+$("cfT").value||0;E.c=$("cfC").value;E.v=$("cfV").value;guardar();calc()}
  function lugar(x,y){var P=$("cfP"),w=P.offsetWidth,h=P.offsetHeight;x=Math.max(8,Math.min(x,innerWidth-w-8));y=Math.max(8,Math.min(y,innerHeight-Math.min(h,innerHeight-16)-8));P.style.left=x+"px";P.style.top=y+"px";P.style.right=P.style.bottom="auto"}
  function pon(on,foco){E.on=on?1:0;guardar();$("cfP").hidden=!on;$("cfB").setAttribute("aria-expanded",String(on));$("cfB").title=on?"Ocultar calculadora":"Calculadora de márgenes";
    if(foco){if(!on)$("cfB").focus();else if(matchMedia("(hover:hover)").matches)$("cfC").focus()}}
  function iniciar(){
    var B=document.createElement("button");B.type="button";B.id="cfB";B.textContent="🧮";B.setAttribute("aria-label","Calculadora de márgenes");B.setAttribute("aria-controls","cfP");
    var P=document.createElement("section");P.id="cfP";P.hidden=true;P.setAttribute("aria-label","Calculadora de márgenes de ganancia");
    P.innerHTML='<div class="h" id="cfH"><b>🧮 Márgenes</b><button type="button" id="cfX">Ocultar</button></div><div class="c"><label>Tipo de artículo<select id="cfT">'+CAT.map(function(x,i){return'<option value="'+i+'">'+x[0]+" · "+x[1]+"%</option>"}).join("")+
      '</select></label><div class="d"><label>Costo (compra)<input id="cfC" inputmode="numeric" autocomplete="off" placeholder="15000"></label><label>Precio que da<input id="cfV" inputmode="numeric" autocomplete="off" placeholder="Opcional"></label></div><div class="o" id="cfO" aria-live="polite"></div><button type="button" class="lim" id="cfL">Limpiar</button></div>';
    document.body.append(P,B);
    $("cfT").value=CAT[E.t]?E.t:0;$("cfC").value=E.c||"";$("cfV").value=E.v||"";calc();
    P.addEventListener("input",leer);P.addEventListener("change",leer);
    B.onclick=function(){pon(P.hidden,true)};$("cfX").onclick=function(){pon(false,true)};
    $("cfL").onclick=function(){$("cfC").value=$("cfV").value="";leer();$("cfC").focus()};
    P.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();pon(false,true)}});
    var H=$("cfH"),d=null;
    H.addEventListener("pointerdown",function(e){if(e.target.closest("button"))return;var r=P.getBoundingClientRect();d=[e.clientX-r.left,e.clientY-r.top];try{H.setPointerCapture(e.pointerId)}catch(_){}});
    H.addEventListener("pointermove",function(e){if(d)lugar(e.clientX-d[0],e.clientY-d[1])});
    ["pointerup","pointercancel"].forEach(function(n){H.addEventListener(n,function(){d=null})});
    addEventListener("resize",function(){if(!P.hidden&&P.style.top)lugar(P.offsetLeft,P.offsetTop)});
    pon(!!E.on)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
})();
