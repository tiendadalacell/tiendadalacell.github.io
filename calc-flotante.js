// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 🧮 Calculadora de márgenes flotante (Panel, Clientes y Productos): un ícono fijo la abre y la oculta. No tapa ni bloquea la página,
// Dos formas: "Por precio" (precio de contado) y "Por pagos" (monto de cada pago y en cuánto tiempo).
// Se puede mover arrastrando el título y recuerda lo escrito y si estaba abierta. No cambia ningún dato del programa.
(function(){
  if(window.__calcFlota)return;window.__calcFlota=1;
  // Margen promedio por tipo de artículo
  var CAT=[["Tenis y zapatos",45],["Celulares",55],["Audífonos, parlantes y accesorios",66],["Electrodomésticos",53],["Pantallas, compus y tablets",53],["Muebles",50],["Otros",53]],PER={s:["semana","semanas",52/12],q:["quincena","quincenas",2],m:["mes","meses",1]},MIN=35,K="dalacell-calc-panel";
  var $=function(i){return document.getElementById(i)},fmt=function(v){return"₡"+Math.round(v).toLocaleString("es-CR")},num=function(t){return+String(t||"").replace(/\D/g,"")||0};
  var E={};try{E=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(_){}
  function guardar(){try{localStorage.setItem(K,JSON.stringify(E))}catch(_){}}
  var st=document.createElement("style");
  st.textContent="body.locked #mgfB,body.locked #mgfP{display:none!important}"+
    "#mgfB{position:fixed;right:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9988;width:58px;height:58px;border-radius:50%;border:2px solid #c77dff;background:#1c0f30;font-size:26px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0;box-shadow:0 0 18px #a43cff88}"+
    "#mgfB[aria-expanded=true]{background:#7c3aed}"+
    "#mgfP{position:fixed;right:16px;bottom:calc(152px + env(safe-area-inset-bottom,0px));z-index:9989;width:min(330px,calc(100vw - 32px));max-height:calc(100dvh - 170px);overflow:auto;background:linear-gradient(180deg,#1b0f2e,#0d0716);color:#f3e8ff;border:1px solid #7c3aed;border-radius:18px;box-shadow:0 18px 50px #000c;font:400 15px/1.35 Inter,system-ui,sans-serif}"+
    "#mgfP *{box-sizing:border-box}#mgfP .h{display:flex;align-items:center;gap:8px;padding:8px 8px 8px 14px;border-bottom:1px solid #3b2460;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none;position:sticky;top:0;background:#1b0f2e}#mgfP .h b{flex:1;font-size:16px}"+
    "#mgfP .h button,#mgfP .lim{min-height:40px;border:1px solid #6d28d9;border-radius:10px;background:#2a1548;color:#f3e8ff;font:600 14px Inter,system-ui,sans-serif;padding:0 12px;cursor:pointer}"+
    "#mgfP .c{padding:12px 14px 14px;display:grid;gap:10px}#mgfP label{display:grid;gap:4px;font-size:13px;color:#c9b8e0;margin:0;min-width:0;text-transform:none;letter-spacing:0;font-weight:500}#mgfP .d{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}"+
    "#mgfP input,#mgfP select{width:100%;min-height:44px;background:#0b0710;color:#f3e8ff;border:1px solid #3b2460;border-radius:10px;padding:0 10px;font:600 16px Inter,system-ui,sans-serif}"+
    "#mgfP .m2{display:grid;grid-template-columns:1fr 1fr;gap:6px}#mgfP .m2 button{min-height:42px;border:1px solid #3b2460;border-radius:10px;background:#0b0710;color:#c9b8e0;font:600 15px Inter,system-ui,sans-serif;cursor:pointer}#mgfP .m2 button[aria-pressed=true]{background:#7c3aed;border-color:#c77dff;color:#fff}#mgfP [hidden]{display:none!important}"+
    "#mgfP .t3{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.7fr) minmax(0,1fr);gap:8px}#mgfP .t3 select{padding:0 4px 0 8px;font-size:15px}"+
    "#mgfP .o{display:grid;gap:6px}#mgfP .o div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 10px;border:1px solid #3b2460;border-radius:12px;padding:7px 12px}#mgfP .o div.s{border-color:#c77dff;background:#2c1548}#mgfP .o span{font-size:13px;color:#c9b8e0}#mgfP .o b{font-size:19px}#mgfP .o small{display:block;color:#5ee08f;font-weight:600;font-size:13px}"+
    "#mgfP .q{margin:4px 0 0;font-size:13px;color:#c9b8e0}#mgfP .r{margin:0;border-radius:12px;padding:9px 12px;font-size:14px}#mgfP .r.a{background:#3d0f1a;color:#ffb3c0}#mgfP .r.m{background:#3b2f10;color:#ffdc8a}#mgfP .r.b{background:#0f3b25;color:#9af0c0}"+
    "#mgfP[hidden]{display:none!important}#mgfB:focus-visible,#mgfP :focus-visible{outline:3px solid #fde68a;outline-offset:2px}";
  document.head.appendChild(st);
  function calc(){
    var c=num($("mgfC").value),p=num($("mgfV").value),k=CAT[+$("mgfT").value||0],m=k[1],o=$("mgfO"),pg=E.m==="pagos";
    $("mgfM1").setAttribute("aria-pressed",String(!pg));$("mgfM2").setAttribute("aria-pressed",String(pg));$("mgfVl").hidden=pg;$("mgfPg").hidden=$("mgfAl").hidden=!pg;
    if(!c){$("mgfMil").hidden=true;o.innerHTML='<p class="r" style="background:#0b0710;color:#c9b8e0">Escriba el costo y le salen los precios.</p>';return}
    $("mgfMil").hidden=c>=1000;$("mgfMil").textContent="¿Quiso decir "+fmt(c*1000)+"? Toque aquí";
    if(pg){pagos(c,m,o);return}
    o.innerHTML=[["Mínimo",MIN],["Sugerido",m],["Ideal",Math.min(m+10,75)]].map(function(x,i){var v=Math.ceil(c/(1-x[1]/100)/500)*500;
      return'<div class="'+(i===1?"s":"")+'"><span>'+x[0]+" · "+x[1]+"%<small>Gana "+fmt(v-c)+"</small></span><b>"+fmt(v)+"</b></div>"}).join("");
    if(p){var g=p-c,mg=g/p*100,q=document.createElement("p");q.className="r "+(mg<MIN?"a":mg<m?"m":"b");
      q.textContent="Con "+fmt(p)+": "+(g<0?"pierde "+fmt(-g):"gana "+fmt(g)+", margen "+Math.floor(mg)+"%")+(g<0?" 🔴":mg<MIN?" · 🔴 muy bajo":mg<m?" · 🟡 debajo de su promedio":" · 🟢 buen precio");o.appendChild(q)}}
  /* Por pagos: el tiempo se pasa a pagos (mes = 2 quincenas; año = 52 semanas). Total = pago × pagos. Margen = (total − costo) ÷ total */
  function dura(me){me=Math.max(1,Math.ceil(me));var a=Math.floor(me/12),r=me%12;return(a?a+(a===1?" año":" años"):"")+(a&&r?" y ":"")+(r?r+(r===1?" mes":" meses"):"")}
  function pagos(c,m,o){
    var a=num($("mgfA").value),me=num($("mgfN").value)*($("mgfW").value==="a"?12:1),u=PER[$("mgfU").value]||PER.q,n=me?Math.max(1,Math.round(me*u[2])):0,niv=[["Mínimo",MIN],["Sugerido",m],["Ideal",Math.min(m+10,75)]],cu=function(x){return x+" "+(x===1?u[0]:u[1])},h="";
    if(!a&&!n){o.innerHTML='<p class="r" style="background:#0b0710;color:#c9b8e0">Escriba cuánto va a pagar el cliente y en cuánto tiempo.</p>';return}
    if(a&&n){var t=a*n,g=t-c,mg=g/t*100;
      h+='<div class="s"><span>Paga en '+dura(me)+"<small>"+(u===PER.m?"":cu(n)+" de ")+fmt(a)+(u===PER.m?" por mes":"")+"</small></span><b>"+fmt(t)+'</b></div><p class="r '+(mg<MIN?"a":mg<m?"m":"b")+'">'+(g<0?"Pierde <b>"+fmt(-g)+"</b> 🔴":"Gana <b>"+fmt(g)+"</b> · margen <b>"+Math.floor(mg)+"%</b>"+(mg<MIN?" · 🔴 muy bajo":mg<m?" · 🟡 debajo de su promedio":" · 🟢 buen margen"))+"</p>"}
    h+='<p class="q">'+(n?"Cuánto cobrar por "+u[0]+" en "+dura(me)+":":"En cuánto tiempo, pagando "+fmt(a)+" por "+u[0]+":")+"</p>";
    h+=niv.map(function(x){var min=c/(1-x[1]/100),pa=n?Math.ceil(min/n/500)*500:a,ve=n||Math.ceil(min/a);
      return"<div><span>"+x[0]+" · "+x[1]+"%<small>Gana "+fmt(pa*ve-c)+"</small></span><b>"+(n?fmt(pa):cu(ve))+(n||u===PER.m?"":"<small style=\"text-align:right;color:#c9b8e0\">"+(ve/u[2]>=1?(ve/u[2]%1?"casi ":"")+dura(ve/u[2]):"menos de 1 mes")+"</small>")+"</b></div>"}).join("");
    o.innerHTML=h}
  function modo(v){E.m=v;guardar();calc()}
  function leer(){E.a=$("mgfA").value;E.n=$("mgfN").value;E.u=$("mgfU").value;E.w=$("mgfW").value;E.t=+$("mgfT").value||0;E.c=$("mgfC").value;E.v=$("mgfV").value;guardar();calc()}
  function lugar(x,y){var P=$("mgfP"),w=P.offsetWidth,h=P.offsetHeight;x=Math.max(8,Math.min(x,innerWidth-w-8));y=Math.max(8,Math.min(y,innerHeight-Math.min(h,innerHeight-16)-8));P.style.left=x+"px";P.style.top=y+"px";P.style.right=P.style.bottom="auto"}
  function pon(on,foco){E.on=on?1:0;guardar();$("mgfP").hidden=!on;$("mgfB").setAttribute("aria-expanded",String(on));$("mgfB").title=on?"Ocultar calculadora":"Calculadora de márgenes";
    if(foco){if(!on)$("mgfB").focus();else if(matchMedia("(hover:hover)").matches)$("mgfC").focus()}}
  function iniciar(){
    var B=document.createElement("button");B.type="button";B.id="mgfB";B.textContent="🧮";B.setAttribute("aria-label","Calculadora de márgenes");B.setAttribute("aria-controls","mgfP");
    var P=document.createElement("section");P.id="mgfP";P.hidden=true;P.setAttribute("aria-label","Calculadora de márgenes de ganancia");
    P.innerHTML='<div class="h" id="mgfH"><b>🧮 Márgenes</b><button type="button" id="mgfX">Ocultar</button></div><div class="c"><div class="m2" role="group" aria-label="Cómo calcular"><button type="button" id="mgfM1">Por precio</button><button type="button" id="mgfM2">Por pagos</button></div><label>Tipo de artículo<select id="mgfT">'+CAT.map(function(x,i){return'<option value="'+i+'">'+x[0]+" · "+x[1]+"%</option>"}).join("")+
      '</select></label><div class="d"><label>Costo (compra)<input id="mgfC" inputmode="numeric" autocomplete="off" placeholder="15000"></label><label id="mgfAl" hidden>Cuánto va a pagar<input id="mgfA" inputmode="numeric" autocomplete="off" placeholder="5000"></label><label id="mgfVl">Precio que da<input id="mgfV" inputmode="numeric" autocomplete="off" placeholder="Opcional"></label></div><div class="t3" id="mgfPg" hidden><label>Paga cada<select id="mgfU"><option value="s">Semana</option><option value="q">Quincena</option><option value="m">Mes</option></select></label><label>Tiempo<input id="mgfN" inputmode="numeric" autocomplete="off" placeholder="3"></label><label>&nbsp;<select id="mgfW" aria-label="Meses o años"><option value="m">Meses</option><option value="a">Años</option></select></label></div><button type="button" class="lim" id="mgfMil" style="background:#3b2f10;border-color:#ffcf5c;color:#ffdc8a" hidden></button><div class="o" id="mgfO" aria-live="polite"></div><button type="button" class="lim" id="mgfL">Limpiar</button></div>';
    document.body.append(P,B);
    $("mgfT").value=CAT[E.t]?E.t:0;$("mgfC").value=E.c||"";$("mgfV").value=E.v||"";$("mgfA").value=E.a||"";$("mgfN").value=E.n||"";$("mgfU").value=PER[E.u]?E.u:"q";$("mgfW").value=E.w==="a"?"a":"m";calc();
    $("mgfM1").onclick=function(){modo("precio")};$("mgfM2").onclick=function(){modo("pagos")};
    P.addEventListener("input",leer);P.addEventListener("change",leer);
    B.onclick=function(){pon(P.hidden,true)};$("mgfX").onclick=function(){pon(false,true)};
    $("mgfMil").onclick=function(){$("mgfC").value=String(num($("mgfC").value)*1000);leer()};
    $("mgfL").onclick=function(){$("mgfC").value=$("mgfV").value=$("mgfA").value=$("mgfN").value="";leer();$("mgfC").focus()};
    P.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();pon(false,true)}});
    var H=$("mgfH"),d=null;
    H.addEventListener("pointerdown",function(e){if(e.target.closest("button"))return;var r=P.getBoundingClientRect();d=[e.clientX-r.left,e.clientY-r.top];try{H.setPointerCapture(e.pointerId)}catch(_){}});
    H.addEventListener("pointermove",function(e){if(d)lugar(e.clientX-d[0],e.clientY-d[1])});
    ["pointerup","pointercancel"].forEach(function(n){H.addEventListener(n,function(){d=null})});
    addEventListener("resize",function(){if(!P.hidden&&P.style.top)lugar(P.offsetLeft,P.offsetTop)});
    // El botón 🏷️ Calculadora del menú abre esta misma
    var abrir=window.calcPrecioAbrir=function(){pon(true,true);P.style.maxHeight="calc(100dvh - 90px)";lugar((innerWidth-P.offsetWidth)/2,80)}; // en el lugar de la calculadora de antes
    document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href$="#calc"]');if(!a)return;e.preventDefault();e.stopImmediatePropagation();abrir()},true);
    pon(!!E.on)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
})();
