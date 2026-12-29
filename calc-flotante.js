// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 🧮 Calculadora de márgenes flotante (Panel, Clientes y Productos): un ícono fijo la abre y la oculta. No tapa ni bloquea la página,
// Tres formas: "Por precio" (precio de contado), "Por pagos" (monto de cada pago y en cuánto tiempo) y "Con prima" (cuánto pedir de entrada).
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
    "#mgfP .m2{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}#mgfP .m2 button{padding:0 4px}body:has(#aboM:not([hidden])) #mgfB{display:none}#mgfP .o .q b{font-size:inherit;color:#f3e8ff}#mgfP.w{width:min(560px,calc(100vw - 24px))}#mgfP .rs{display:grid;grid-template-columns:1fr 1fr 1fr;margin:0;border:1px solid #3b2460;border-radius:8px}#mgfP .o .rs div{display:block;border:0;border-left:1px solid #3b2460;border-radius:0;padding:9px 12px}#mgfP .rs div:first-child{border-left:0}#mgfP .rs dt{font-size:12.5px;color:#c9b8e0}#mgfP .rs dd{margin:0;font-weight:700;font-size:17px}#mgfP .tp{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}#mgfP .tp caption{text-align:left;font-size:13px;color:#c9b8e0;padding:6px 0}#mgfP .tp th,#mgfP .tp td{padding:9px 6px;text-align:right;border-bottom:1px solid #3b2460;color:#f3e8ff}#mgfP .tp thead th{font-size:12px;font-weight:600;color:#c9b8e0;vertical-align:bottom}#mgfP .tp th:first-child{text-align:left}#mgfP .tp .s>*{background:#2c1548;font-weight:700}#mgfP .tp .s th{box-shadow:inset 3px 0 #a855f7}#mgfP .tp .ti td{text-align:left;font-size:12px;color:#c9b8e0;padding-bottom:3px;border-bottom:0}@media(max-width:480px){#mgfP .tp{font-size:12.5px}#mgfP .tp th,#mgfP .tp td{padding:8px 3px}#mgfP .tp thead th{font-size:11px}#mgfP .rs dd{font-size:15px}}#mgfP .m2 button{min-height:42px;border:1px solid #3b2460;border-radius:10px;background:#0b0710;color:#c9b8e0;font:600 15px Inter,system-ui,sans-serif;cursor:pointer}#mgfP .m2 button[aria-pressed=true]{background:#7c3aed;border-color:#c77dff;color:#fff}#mgfP [hidden]{display:none!important}"+
    "#mgfP .t3{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.7fr) minmax(0,1fr);gap:8px}#mgfP .t3 select{padding:0 4px 0 8px;font-size:15px}"+
    "#mgfP .o{display:grid;gap:6px}#mgfP .o div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 10px;border:1px solid #3b2460;border-radius:12px;padding:7px 12px}#mgfP .o div.s{border-color:#c77dff;background:#2c1548}#mgfP .o span{font-size:13px;color:#c9b8e0}#mgfP .o b{font-size:19px}#mgfP .o small{display:block;color:#5ee08f;font-weight:600;font-size:13px}"+
    "#mgfP .q{margin:4px 0 0;font-size:13px;color:#c9b8e0}#mgfP .r{margin:0;border-radius:12px;padding:9px 12px;font-size:14px}#mgfP .r.a{background:#3d0f1a;color:#ffb3c0}#mgfP .r.m{background:#3b2f10;color:#ffdc8a}#mgfP .r.b{background:#0f3b25;color:#9af0c0}"+
    "#mgfP[hidden]{display:none!important}#mgfB:focus-visible,#mgfP :focus-visible{outline:3px solid #fde68a;outline-offset:2px}";
  document.head.appendChild(st);
  function calc(){
    var c=num($("mgfC").value),p=num($("mgfV").value),k=CAT[+$("mgfT").value||0],m=k[1],o=$("mgfO"),pg=E.m==="pagos",pm=E.m==="prima";
    $("mgfM1").setAttribute("aria-pressed",String(!pg&&!pm));$("mgfM2").setAttribute("aria-pressed",String(pg));$("mgfM3").setAttribute("aria-pressed",String(pm));$("mgfVl").hidden=pg;$("mgfAl").hidden=!pg;$("mgfPg").hidden=!pg&&!pm;$("mgfFo").hidden=!pg;var tot=E.f!=="c",uu=(PER[$("mgfU").value]||PER.q)[0];$("mgfF1").setAttribute("aria-pressed",String(tot));$("mgfF2").setAttribute("aria-pressed",String(!tot));$("mgfF2").textContent="Por "+uu;$("mgfAt").textContent=tot?"Total que va a pagar":"Paga por "+uu;$("mgfFx").hidden=true;$("mgfRl").hidden=!pm;$("mgfP").classList.toggle("w",pm);$("mgfVt").textContent=pm?"Precio total":"Precio que da";
    if(!c){$("mgfMil").hidden=true;o.innerHTML='<p class="r" style="background:#0b0710;color:#c9b8e0">Escriba el costo y le salen los precios.</p>';return}
    $("mgfMil").hidden=c>=1000;$("mgfMil").textContent="¿Quiso decir "+fmt(c*1000)+"? Toque aquí";
    if(pg){pagos(c,m,o);return}
    if(pm){prima(c,m,p,o);return}
    o.innerHTML=[["Mínimo",MIN],["Sugerido",m],["Ideal",Math.min(m+10,75)]].map(function(x,i){var v=Math.ceil(c/(1-x[1]/100)/500)*500;
      return'<div class="'+(i===1?"s":"")+'"><span>'+x[0]+" · "+x[1]+"%<small>Gana "+fmt(v-c)+"</small></span><b>"+fmt(v)+"</b></div>"}).join("");
    if(p){var g=p-c,mg=g/p*100,q=document.createElement("p");q.className="r "+(mg<MIN?"a":mg<m?"m":"b");
      q.textContent="Con "+fmt(p)+": "+(g<0?"pierde "+fmt(-g):"gana "+fmt(g)+", margen "+Math.floor(mg)+"%")+(g<0?" 🔴":mg<MIN?" · 🔴 muy bajo":mg<m?" · 🟡 debajo de su promedio":" · 🟢 buen precio");o.appendChild(q)}}
  /* Por pagos: el tiempo se pasa a pagos (mes = 2 quincenas; año = 52 semanas). Total = pago × pagos. Margen = (total − costo) ÷ total */
  function dura(me){me=Math.max(1,Math.ceil(me));var a=Math.floor(me/12),r=me%12;return(a?a+(a===1?" año":" años"):"")+(a&&r?" y ":"")+(r?r+(r===1?" mes":" meses"):"")}
  function pagos(c,m,o){
    var a=num($("mgfA").value),me=num($("mgfN").value)*($("mgfW").value==="a"?12:1),u=PER[$("mgfU").value]||PER.q,n=me?Math.max(1,Math.round(me*u[2])):0,niv=[["Mínimo",MIN],["Sugerido",m],["Ideal",Math.min(m+10,75)]],cu=function(x){return x+" "+(x===1?u[0]:u[1])},h="",tot=E.f!=="c",fx=$("mgfFx");
    if(!a&&!n||tot&&!n){o.innerHTML='<p class="r" style="background:#0b0710;color:#c9b8e0">Escriba cuánto va a pagar el cliente y en cuánto tiempo.</p>';return}
    if(a&&n){var t=tot?a:a*n,ct=tot?a/n:a,g=t-c,mg=g/t*100;
      // Aviso si el monto parece estar en la otra forma (total ↔ cuota)
      if(n>1&&(tot?a<c&&a*n>c:a>=c)){fx.hidden=false;fx.textContent=tot?"¿Son "+fmt(a)+" por "+u[0]+"? Toque aquí":"¿Son "+fmt(a)+" en total? Toque aquí"}
      h+='<div class="s"><span>Paga en '+dura(me)+"<small>"+(cu(n)+" de ")+fmt(ct)+"</small></span><b>"+fmt(t)+'</b></div><p class="r '+(mg<MIN?"a":mg<m?"m":"b")+'">'+(g<0?"Pierde <b>"+fmt(-g)+"</b> 🔴":"Gana <b>"+fmt(g)+"</b> · margen <b>"+Math.floor(mg)+"%</b>"+(mg<MIN?" · 🔴 muy bajo":mg<m?" · 🟡 debajo de su promedio":" · 🟢 buen margen"))+"</p>"}
    h+='<p class="q">'+(n?"Cuánto cobrar por "+u[0]+" en "+dura(me)+":":"En cuánto tiempo, pagando "+fmt(a)+" por "+u[0]+":")+"</p>";
    h+=niv.map(function(x){var min=c/(1-x[1]/100),pa=n?Math.ceil(min/n/500)*500:a,ve=n||Math.ceil(min/a);
      return"<div><span>"+x[0]+" · "+x[1]+"%<small>Gana "+fmt(pa*ve-c)+"</small></span><b>"+(n?fmt(pa):cu(ve))+(n||u===PER.m?"":"<small style=\"text-align:right;color:#c9b8e0\">"+(ve/u[2]>=1?(ve/u[2]%1?"casi ":"")+dura(ve/u[2]):"menos de 1 mes")+"</small>")+"</b></div>"}).join("");
    o.innerHTML=h}
  /* Con prima: prima = % del precio; el resto se reparte en pagos. Lo que arriesga = costo − prima, y se cuenta en cuántos pagos lo recupera */
  function prima(c,m,p,o){
    var pr=p||Math.ceil(c/(1-m/100)/500)*500,g=pr-c,u=PER[$("mgfU").value]||PER.q,me=num($("mgfN").value)*($("mgfW").value==="a"?12:1),su=!me,k0=CAT[+$("mgfT").value||0][0];if(su)me=3;
    var n=Math.max(1,Math.round(me*u[2])),mia=num($("mgfR").value),cu=function(x){return x+" "+(x===1?u[0]:u[1])};
    if(mia>=pr){o.innerHTML='<p class="r b">Esa prima ya cubre el precio: es venta de contado.</p>';return}
    var dat=function(q){var resta=pr-q,k=Math.ceil(resta/n/500)*500,rg=Math.max(0,c-q);return{q:q,k:k,rg:rg,nr:rg?Math.ceil(rg/k):0,np:Math.ceil(resta/k)}};
    var h='<dl class="rs"><div><dt>'+(p?"Precio":"Precio sugerido")+"</dt><dd>"+fmt(pr)+"</dd></div><div><dt>Ganancia</dt><dd>"+fmt(g)+"</dd></div><div><dt>Margen</dt><dd>"+Math.floor(g/pr*100)+"%</dd></div></dl>";
    if(g<=0){o.innerHTML='<p class="r a">El precio no cubre el costo ('+fmt(c)+"). Precio sugerido para "+k0.toLowerCase()+": <b>"+fmt(Math.ceil(c/(1-m/100)/500)*500)+"</b></p>";return}
    var F=[20,30,40,50].map(function(x){var d=dat(Math.ceil(pr*x/100/500)*500);d.t=x+"%";return d}),lim=function(x){return F.findIndex(function(f){return f.nr/u[2]<=x+.01})},b=lim(1);if(b<0)b=lim(2);if(b<0)b=3;
    var fila=function(d,cl){return'<tr class="'+cl+'"><th scope="row">'+d.t+"</th><td>"+fmt(d.q)+"</td><td>"+fmt(d.k)+"</td><td>"+fmt(d.rg)+"</td><td>"+(d.nr?cu(d.nr):"Inmediata")+"</td></tr>"};
    h+='<table class="tp"><caption>Plazo: '+dura(me)+", "+cu(n)+(su?" (plazo de ejemplo)":"")+'</caption><thead><tr><th>Prima</th><th>Entrada</th><th>Cuota</th><th>En riesgo</th><th>Recupera costo</th></tr></thead><tbody>'+F.map(function(d,i){return fila(d,i===b?"s":"")}).join("");
    if(mia){var d=dat(mia);d.t=Math.round(mia/pr*100)+"%";h+='<tr class="ti"><td colspan="5">Oferta del cliente</td></tr>'+fila(d,"")}
    h+='</tbody></table><p class="q"><b>Prima recomendada: '+F[b].t+" ("+fmt(F[b].q)+").</b> "+(F[b].nr/u[2]<=1.01?"Es la más baja que recupera el costo en un mes o menos.":F[b].nr/u[2]<=2.01?"Es la más baja que recupera el costo en dos meses o menos.":"Con este plazo tarda más de dos meses en recuperar el costo: conviene acortarlo.")+(mia?" La oferta de "+fmt(mia)+(mia>=F[b].q?" la cumple.":" queda "+fmt(F[b].q-mia)+" por debajo."):"")+'</p><p class="q">En riesgo es el costo menos la entrada.</p>';
    o.innerHTML=h}
  function modo(v){E.m=v;guardar();calc();var P=$("mgfP");if(P.style.top)lugar(P.offsetLeft,P.offsetTop)}
  function leer(){E.a=$("mgfA").value;E.n=$("mgfN").value;E.u=$("mgfU").value;E.w=$("mgfW").value;E.t=+$("mgfT").value||0;E.c=$("mgfC").value;E.v=$("mgfV").value;E.r=$("mgfR").value;guardar();calc()}
  function lugar(x,y){var P=$("mgfP"),w=P.offsetWidth,h=P.offsetHeight;x=Math.max(8,Math.min(x,innerWidth-w-8));y=Math.max(8,Math.min(y,innerHeight-Math.min(h,innerHeight-16)-8));P.style.left=x+"px";P.style.top=y+"px";P.style.right=P.style.bottom="auto"}
  function pon(on,foco){E.on=on?1:0;guardar();$("mgfP").hidden=!on;$("mgfB").setAttribute("aria-expanded",String(on));$("mgfB").title=on?"Ocultar calculadora":"Calculadora de márgenes";
    if(foco){if(!on)$("mgfB").focus();else if(matchMedia("(hover:hover)").matches)$("mgfC").focus()}}
  function iniciar(){
    var B=document.createElement("button");B.type="button";B.id="mgfB";B.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e9d5ff" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 7h7M8.8 11.5h.01M12 11.5h.01M15.2 11.5h.01M8.8 14.8h.01M12 14.8h.01M15.2 14.8h.01M8.8 18h.01M12 18h3.2"/></svg>';B.setAttribute("aria-label","Calculadora de márgenes");B.setAttribute("aria-controls","mgfP");
    var P=document.createElement("section");P.id="mgfP";P.hidden=true;P.setAttribute("aria-label","Calculadora de márgenes de ganancia");
    P.innerHTML='<div class="h" id="mgfH"><b>Calculadora de márgenes</b><button type="button" id="mgfX">Ocultar</button></div><div class="c"><div class="m2" role="group" aria-label="Cómo calcular"><button type="button" id="mgfM1">Por precio</button><button type="button" id="mgfM2">Por pagos</button><button type="button" id="mgfM3">Con prima</button></div><label>Tipo de artículo<select id="mgfT">'+CAT.map(function(x,i){return'<option value="'+i+'">'+x[0]+" · "+x[1]+"%</option>"}).join("")+
      '</select></label><div class="m2" id="mgfFo" role="group" aria-label="El monto es" style="grid-template-columns:1fr 1fr" hidden><button type="button" id="mgfF1">Total</button><button type="button" id="mgfF2">Por quincena</button></div><div class="d"><label>Costo (compra)<input id="mgfC" inputmode="numeric" autocomplete="off" placeholder="15000"></label><label id="mgfAl" hidden><span id="mgfAt">Total que va a pagar</span><input id="mgfA" inputmode="numeric" autocomplete="off" placeholder="5000"></label><label id="mgfVl"><span id="mgfVt">Precio que da</span><input id="mgfV" inputmode="numeric" autocomplete="off" placeholder="Opcional"></label></div><div class="t3" id="mgfPg" hidden><label>Paga cada<select id="mgfU"><option value="s">Semana</option><option value="q">Quincena</option><option value="m">Mes</option></select></label><label>Tiempo<input id="mgfN" inputmode="numeric" autocomplete="off" placeholder="3"></label><label>&nbsp;<select id="mgfW" aria-label="Meses o años"><option value="m">Meses</option><option value="a">Años</option></select></label></div><label id="mgfRl" hidden>Prima que ofrece el cliente<input id="mgfR" inputmode="numeric" autocomplete="off" placeholder="Opcional"></label><button type="button" class="lim" id="mgfMil" style="background:#3b2f10;border-color:#ffcf5c;color:#ffdc8a" hidden></button><button type="button" class="lim" id="mgfFx" style="background:#3b2f10;border-color:#ffcf5c;color:#ffdc8a" hidden></button><div class="o" id="mgfO" aria-live="polite"></div><button type="button" class="lim" id="mgfL">Limpiar</button></div>';
    document.body.append(P,B);
    $("mgfT").value=CAT[E.t]?E.t:0;$("mgfC").value=E.c||"";$("mgfV").value=E.v||"";$("mgfA").value=E.a||"";$("mgfN").value=E.n||"";$("mgfR").value=E.r||"";$("mgfU").value=PER[E.u]?E.u:"q";$("mgfW").value=E.w==="a"?"a":"m";calc();
    $("mgfM1").onclick=function(){modo("precio")};$("mgfM2").onclick=function(){modo("pagos")};$("mgfM3").onclick=function(){modo("prima")};
    var forma=function(v){E.f=v;guardar();calc()};$("mgfF1").onclick=function(){forma("t")};$("mgfF2").onclick=function(){forma("c")};$("mgfFx").onclick=function(){forma(E.f==="c"?"t":"c")};
    P.addEventListener("input",leer);P.addEventListener("change",leer);
    B.onclick=function(){pon(P.hidden,true)};$("mgfX").onclick=function(){pon(false,true)};
    $("mgfMil").onclick=function(){$("mgfC").value=String(num($("mgfC").value)*1000);leer()};
    $("mgfL").onclick=function(){$("mgfC").value=$("mgfV").value=$("mgfA").value=$("mgfN").value=$("mgfR").value="";leer();$("mgfC").focus()};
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
