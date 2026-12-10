// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 📋 Artículos y ventas: diseño moderno + 🧮 Calculadora (precio, margen, plazos de 1 a 5 años y si el cliente tiene cuenta).
// No guarda ni cambia ningún dato: solo lee las cuentas para mostrar si el cliente tiene cuenta.
(function(){
  if(window.__artCalc)return;window.__artCalc=1;
  var $=function(id){return document.getElementById(id)};
  var fmt=function(v){return"₡"+Math.round(Number(v)||0).toLocaleString("en-US")};
  var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
  var UP=function(s){return String(s||"").toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/\s+/g," ").trim()};

  /* ---------- 🎨 Diseño moderno (solo apariencia) ---------- */
  var css=`
#art .ctop{background:linear-gradient(135deg,#2e1065,#6d28d9 60%,#7c3aed);color:#fff;border-radius:20px;padding:16px 18px;margin-bottom:14px;box-shadow:0 14px 34px -18px rgba(76,29,149,.8);align-items:center}
#art .ctop .itit{color:#fff}#art .ctop .itit small{color:#ddd6fe!important}
#art .ctop .btn{border-radius:12px}#art .ctop .btn.main{background:#fff;color:#5b21b6;box-shadow:none}
#art .ctop .acalc{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.35)}#art .ctop .acalc:hover{background:rgba(255,255,255,.26)}
#art .anota{border-radius:14px;background:#F5F3FF;border-color:#DDD6FE;color:#3b0764}
#art .ak{gap:12px;margin-bottom:14px}
#art .ak>div{position:relative;overflow:hidden;border-radius:18px;padding:14px 16px 14px 16px;border:1px solid #ECE8F7;box-shadow:0 6px 18px -12px rgba(46,16,101,.35);transition:transform .15s,box-shadow .15s}
#art .ak>div:hover{transform:translateY(-2px);box-shadow:0 12px 24px -14px rgba(46,16,101,.45)}
#art .ak>div::before{position:absolute;right:12px;top:10px;font-size:1.5rem;opacity:.9}
#art .ak>div:nth-child(1)::before{content:"🧾"}#art .ak>div:nth-child(2)::before{content:"📦"}#art .ak>div:nth-child(3)::before{content:"🏷️"}#art .ak>div:nth-child(4)::before{content:"💰"}#art .ak>div:nth-child(5)::before{content:"🛍️"}
#art .ak>div::after{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:#a78bfa}
#art .ak>div.hi::after{display:none}
#art .ak span{text-transform:uppercase;letter-spacing:.05em;font-size:.7rem;font-weight:800}
#art .ak b{font-size:1.45rem;margin:4px 0 2px;font-variant-numeric:tabular-nums}
#art .ak .hi{background:linear-gradient(135deg,#16a34a,#15803d);box-shadow:0 12px 26px -14px rgba(22,163,74,.8)}
#art .aseg{background:#EDE9FE;border-radius:16px;padding:5px;gap:4px}
#art .aseg button{border-radius:12px;padding:10px 16px;color:#5b21b6;transition:background .15s,color .15s}
#art .aseg button:hover{background:rgba(255,255,255,.6)}
#art .aseg button[aria-pressed="true"]{background:linear-gradient(135deg,#7c3aed,#6d28d9);color:#fff;box-shadow:0 6px 14px -8px rgba(109,40,217,.9)}
#art .afil{border-radius:18px;padding:14px 16px;border-color:#ECE8F7;box-shadow:0 6px 18px -14px rgba(46,16,101,.35);gap:12px}
#art .afil input,#art .afil select{border-radius:12px!important;transition:border-color .15s,box-shadow .15s}
#art .afil input:focus,#art .afil select:focus{outline:0;border-color:#7c3aed!important;box-shadow:0 0 0 3px rgba(124,58,237,.15)}
#art .afil .btn{border-radius:12px}
#art .aform{border-radius:18px;border-color:#ECE8F7;box-shadow:0 6px 18px -14px rgba(46,16,101,.35);padding:14px 16px}
#art .aform summary{color:#6d28d9}
#art .aform input,#art .aform select{border-radius:10px}
#art .aform .calc output{font-weight:800}
#art .panel{border-radius:18px;border-color:#ECE8F7;box-shadow:0 8px 22px -16px rgba(46,16,101,.4);overflow:hidden}
#art .atbl thead th{position:sticky;top:0;z-index:4;background:#F5F3FF!important;color:#5b21b6;font-size:.72rem;letter-spacing:.05em;border-bottom:2px solid #DDD6FE}
#art .atbl tbody tr:nth-child(even):not(.nueva):not(.web):not(.marc) td{background:#FBFAFF}
#art .atbl.xgrid tbody tr:nth-child(even):not(.nueva):not(.web):not(.marc) .fx1,#art .atbl.xgrid tbody tr:nth-child(even):not(.nueva):not(.web):not(.marc) .fx2{background:#FBFAFF}
#art .atbl tbody tr:hover td{background:#F3EEFF!important}
#art .atbl td{border-bottom:1px solid #F1EEF8}
#art .abulk{border-radius:14px}
.ctag{display:inline-flex;align-items:center;gap:6px;margin-top:4px;padding:3px 9px;border-radius:999px;font:700 .76rem Inter,system-ui,sans-serif}
.ctag.si{background:#DCFCE7;color:#166534}.ctag.de{background:#FEF3C7;color:#92400E}.ctag.no{background:#F1F5F9;color:#475569}
#acBg{position:fixed;inset:0;background:rgba(17,8,38,.62);backdrop-filter:blur(3px);z-index:9995;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:18px}
#acBg[hidden]{display:none}
.acw{background:#fff;color:#141A24;width:min(820px,100%);border-radius:22px;margin-top:30px;box-shadow:0 30px 80px rgba(0,0,0,.4);overflow:hidden;font:400 14px/1.45 Inter,system-ui,sans-serif}
.ach{background:linear-gradient(135deg,#2e1065,#7c3aed);color:#fff;padding:16px 20px;display:flex;align-items:center;gap:10px}
.ach b{flex:1;font:800 1.15rem var(--display,system-ui)}.ach button{border:0;background:rgba(255,255,255,.18);color:#fff;width:36px;height:36px;border-radius:12px;font-size:1rem;cursor:pointer}
.acb{padding:16px 20px 20px;display:flex;flex-direction:column;gap:14px}
.acg{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
.acg label{display:flex;flex-direction:column;gap:4px;font-size:.72rem;font-weight:800;color:#5B6576;text-transform:uppercase;letter-spacing:.04em}
.acg input,.acg select{font:500 .95rem Inter,system-ui;padding:10px 12px;border:1px solid #DCD6EC;border-radius:12px;background:#FBFAFF;color:#141A24;text-transform:none;letter-spacing:0}
.acg input:focus,.acg select:focus{outline:0;border-color:#7c3aed;box-shadow:0 0 0 3px rgba(124,58,237,.15)}
.acs{font:800 .95rem var(--display,system-ui);color:#4c1d95;margin:2px 0 -4px}
.acops{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
.acops>button{text-align:left;border:1px solid #E4DEF3;border-radius:16px;padding:12px 14px;background:#fff;cursor:pointer;display:flex;flex-direction:column;gap:2px;font:inherit;color:inherit}
.acops>button.on{border:2px solid #7c3aed;background:#F5F3FF}
.acops span{font-size:.78rem;color:#5B6576;font-weight:700}.acops b{font:800 1.3rem var(--display,system-ui)}.acops small{color:#5B6576}
.acres{border-radius:14px;padding:10px 14px;font-weight:600}.acres.g{background:#DCFCE7;color:#14532D}.acres.y{background:#FEF3C7;color:#78350F}.acres.r{background:#FEE2E2;color:#7F1D1D}
.acw table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.acw th{text-align:left;font-size:.7rem;letter-spacing:.05em;text-transform:uppercase;color:#5b21b6;background:#F5F3FF;padding:8px 10px}
.acw td{padding:9px 10px;border-bottom:1px solid #F1EEF8}.acw td.n,.acw th.n{text-align:right}
.acw tr.sel td{background:#F5F3FF;font-weight:700}
.acnote{font-size:.82rem;color:#5B6576;margin:0}
.accli{border:1px solid #E4DEF3;border-radius:16px;padding:12px 14px;background:#FBFAFF}
.accli .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.accli .row>div{background:#fff;border:1px solid #ECE8F7;border-radius:12px;padding:8px 12px;min-width:140px}
.accli .row span{display:block;font-size:.7rem;color:#5B6576;font-weight:800;text-transform:uppercase}.accli .row b{font-size:1.05rem}
.acw .btnl{display:inline-block;margin-top:8px;color:#6d28d9;font-weight:700;text-decoration:none}
`;
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

  /* ---------- 👤 ¿Tiene cuenta? (solo lectura) ---------- */
  var DBc=null,cargando=null;
  function abrirCuentas(){if(DBc)return Promise.resolve(DBc);if(cargando)return cargando;
    cargando=(typeof gAbrirClientes==="function"?gAbrirClientes():Promise.resolve(null)).then(function(db){DBc=db;cargando=null;return db}).catch(function(){cargando=null;return null});return cargando}
  var base=function(n){return UP(String(n||"").split("/")[0])};
  function infoCliente(nom){var db=DBc;if(!db||!nom)return null;var q=UP(nom);if(!q)return null;
    var cs=(db.clientes||[]).filter(function(c){return UP(c.n)===q||UP(c.nc)===q});
    if(!cs.length)cs=(db.clientes||[]).filter(function(c){return q.length>=4&&(UP(c.n).indexOf(q)===0)});
    var t=0,p=0,ua="";cs.forEach(function(c){(c.compras||[]).forEach(function(x){t+=(+x.c||1)*(+x.p||0)});(c.abonos||[]).forEach(function(a){p+=+a.m||0;if(a.f&&a.f>ua)ua=String(a.f).slice(0,10)})});
    var ps=((db.prest&&db.prest.lista)||[]).filter(function(x){return base(x.n)===base(q)}),pd=0,pn=0;
    ps.forEach(function(x){if(x.canc)return;var tot=(+x.pr||0)+(+x.in||0)+(x.ints||[]).reduce(function(s,a){return s+(+a.m||0)},0),ab=(x.ab||[]).reduce(function(s,a){return s+(+a.m||0)},0);if(tot-ab>0){pd+=tot-ab;pn++}});
    return{cuentas:cs,nombre:cs[0]?cs[0].n:nom,saldo:t-p,comprado:t,abonado:p,ua:ua,prest:pn,prestSaldo:pd}}
  function nombresClientes(){var db=DBc;if(!db)return[];var s={};(db.clientes||[]).forEach(function(c){if(c.n)s[c.n]=1});return Object.keys(s).sort()}
  function etiqueta(i,nom){if(!nom)return"";if(!DBc)return'<span class="ctag no">🔒 Entre a Clientes para ver si tiene cuenta</span>';
    if(!i||!i.cuentas.length)return'<span class="ctag no">➖ No tiene cuenta todavía</span>'+(i&&i.prest?' <span class="ctag de">💵 '+i.prest+' préstamo'+(i.prest===1?"":"s")+' · debe '+fmt(i.prestSaldo)+'</span>':"");
    return(i.saldo>0?'<span class="ctag de">📒 Tiene cuenta · debe '+fmt(i.saldo)+'</span>':'<span class="ctag si">✅ Tiene cuenta · al día</span>')+(i.prest?' <span class="ctag de">💵 '+i.prest+' préstamo'+(i.prest===1?"":"s")+' · '+fmt(i.prestSaldo)+'</span>':"")}

  // En "Agregar una venta": debajo del cliente dice si tiene cuenta
  function enFormulario(){var inp=$("vCl");if(!inp||inp.dataset.ctag)return;inp.dataset.ctag=1;
    var d=document.createElement("div");d.id="vClTag";inp.insertAdjacentElement("afterend",d);
    var pintar=function(){var v=inp.value.trim();if(!v){d.innerHTML="";return}abrirCuentas().then(function(){d.innerHTML=etiqueta(infoCliente(v),v)})};
    inp.addEventListener("input",pintar);inp.addEventListener("change",pintar)}

  /* ---------- 🧮 Calculadora ---------- */
  var CAT=[["Tenis y zapatos",45],["Celulares",55],["Audífonos, parlantes y accesorios",66],["Electrodomésticos",53],["Pantallas, compus y tablets",53],["Muebles",50],["Otros",53]],MIN=35;
  // Tope de interés de la Ley de Usura (BCCR, 2.º semestre 2026). Cambia cada enero y julio.
  var TOPE={credito:36.48,micro:51.51,microHasta:693300,rige:"jul–dic 2026"};
  var red=function(v){return Math.ceil(v/500)*500};
  var elegido=1;
  function cuota(P,rm,n){return rm>0?P*rm/(1-Math.pow(1+rm,-n)):P/n}
  function calcular(){var o=$("acOut");if(!o)return;var c=+$("acC").value||0,ci=+$("acCat").value||0,cat=CAT[ci],pd=+$("acP").value||0;
    if(!c&&!pd){o.innerHTML='<p class="acnote">Escriba el costo del artículo para ver los precios.</p>';$("acPl").innerHTML="";return}
    var ops=[["Mínimo",MIN,"no baje de aquí"],["Sugerido",cat[1],"su promedio en "+cat[0].toLowerCase()],["Ideal",Math.min(cat[1]+10,75),"más margen"]];
    var h="";if(c){h+='<div class="acops">'+ops.map(function(x,i){var pv=red(c/(1-x[1]/100));return'<button type="button" data-op="'+i+'" data-pv="'+pv+'" class="'+(i===elegido&&!pd?"on":"")+'"><span>'+x[0]+' · '+x[1]+'%</span><b>'+fmt(pv)+'</b><small>Gana '+fmt(pv-c)+' · '+x[2]+'</small></button>'}).join("")+'</div>'}
    var precio=pd||(c?red(c/(1-ops[elegido][1]/100)):0);
    if(pd&&c){var g=pd-c,mg=g/pd*100,cl=mg<MIN?"r":mg<cat[1]?"y":"g",tx=g<0?"🔴 Pierde plata con ese precio":mg<MIN?"🔴 Margen muy bajo":mg<cat[1]?"🟡 Por debajo de su promedio":"🟢 Buen precio";
      h+='<div class="acres '+cl+'">Con '+fmt(pd)+': gana <b>'+fmt(g)+'</b> · margen <b>'+Math.round(mg)+'%</b> · '+tx+'</div>'}
    o.innerHTML=h;plazos(precio,c)}
  function plazos(precio,c){var box=$("acPl");if(!precio){box.innerHTML="";return}
    var prima=Math.min(+$("acPr").value||0,precio),P=precio-prima,rm=(+$("acT").value||0)/100,anual=rm*12*100;
    var tope=P<TOPE.microHasta?TOPE.micro:TOPE.credito,pasa=anual>tope+1e-9;
    var filas="";for(var a=1;a<=5;a++){var n=a*12,cu=P>0?Math.ceil(cuota(P,rm,n)/100)*100:0,tot=cu*n+prima,int=tot-precio;
      filas+='<tr><td><b>'+a+' año'+(a===1?"":"s")+'</b> <small style="color:#5B6576">('+n+' cuotas)</small></td><td class="n"><b>'+fmt(cu)+'</b></td><td class="n">'+fmt(int)+'</td><td class="n"><b>'+fmt(tot)+'</b></td>'+(c?'<td class="n" style="color:#15803d"><b>'+fmt(tot-c)+'</b></td>':"")+'</tr>'}
    box.innerHTML='<table><thead><tr><th>Plazo</th><th class="n">Cuota al mes</th><th class="n">Interés</th><th class="n">Total que paga</th>'+(c?'<th class="n">Usted gana</th>':"")+'</tr></thead><tbody>'+filas+'</tbody></table>'+
      '<p class="acnote">Precio de contado '+fmt(precio)+(prima?' · prima '+fmt(prima)+' · financia '+fmt(P):"")+' · interés '+(rm*100).toFixed(2).replace(/\.?0+$/,"")+'% al mes ('+anual.toFixed(1).replace(/\.0$/,"")+'% al año), cuota fija.</p>'+
      (pasa?'<div class="acres r">⚠️ Ese interés ('+anual.toFixed(1)+'% al año) pasa el tope legal de '+tope+'% al año para '+(P<TOPE.microHasta?"microcréditos (menos de "+fmt(TOPE.microHasta)+")":"créditos en colones")+' ('+TOPE.rige+'). Bájelo a '+(tope/12).toFixed(2)+'% al mes o menos.</div>':'<div class="acres g">✅ Dentro del tope legal: '+tope+'% al año para '+(P<TOPE.microHasta?"microcréditos":"créditos en colones")+' ('+TOPE.rige+').</div>')+
      '<p class="acnote">Esta calculadora no guarda nada ni suma intereses a ninguna cuenta. Solo le muestra los números.</p>'}
  function pintarCli(){var v=$("acCl").value.trim(),b=$("acCliR");if(!v){b.innerHTML="";return}
    abrirCuentas().then(function(){var i=infoCliente(v);
      if(!DBc){b.innerHTML='<div class="accli">🔒 Para ver si tiene cuenta, entre una vez a <a class="btnl" href="admin-clientes.html">👥 Clientes</a> con su clave y vuelva aquí.</div>';return}
      if(!i||!i.cuentas.length){b.innerHTML='<div class="accli"><b>➖ '+esc(v)+' no tiene cuenta todavía.</b>'+(i&&i.prest?'<div class="row"><div><span>Préstamos activos</span><b>'+i.prest+'</b></div><div><span>Debe en préstamos</span><b>'+fmt(i.prestSaldo)+'</b></div></div>':"")+'<br><a class="btnl" href="admin-clientes.html" target="_blank" rel="noopener">➕ Abrir Facturación para crearle cuenta</a></div>';return}
      b.innerHTML='<div class="accli"><b>✅ '+esc(i.nombre)+' tiene cuenta'+(i.cuentas.length>1?" ("+i.cuentas.length+" cuentas)":"")+'</b><div class="row"><div><span>Debe</span><b style="color:'+(i.saldo>0?"#b45309":"#15803d")+'">'+(i.saldo>0?fmt(i.saldo):"Al día")+'</b></div><div><span>Ha comprado</span><b>'+fmt(i.comprado)+'</b></div><div><span>Ha abonado</span><b>'+fmt(i.abonado)+'</b></div><div><span>Último abono</span><b>'+(i.ua?i.ua.split("-").reverse().join("/"):"—")+'</b></div>'+(i.prest?'<div><span>Préstamos activos</span><b>'+i.prest+' · '+fmt(i.prestSaldo)+'</b></div>':"")+'</div></div>'})}
  function abrir(){var d=$("acBg");if(!d){d=document.createElement("div");d.id="acBg";document.body.appendChild(d);d.addEventListener("click",function(e){if(e.target===d)d.hidden=true});
      d.innerHTML='<div class="acw" role="dialog" aria-modal="true" aria-label="Calculadora"><div class="ach"><b>🧮 Calculadora de precio y plazos</b><button type="button" id="acX" aria-label="Cerrar">✕</button></div><div class="acb">'+
        '<div class="acs">1 · Precio de contado</div><div class="acg"><label>Tipo de artículo<select id="acCat">'+CAT.map(function(x,i){return'<option value="'+i+'">'+x[0]+' · gana '+x[1]+'%</option>'}).join("")+'</select></label><label>Costo (compra) ₡<input id="acC" type="number" min="0" inputmode="numeric" placeholder="Ej. 18900"></label><label>Precio que piensa dar ₡ <small style="text-transform:none;font-weight:500">(opcional)</small><input id="acP" type="number" min="0" inputmode="numeric" placeholder="—"></label></div><div id="acOut"></div>'+
        '<div class="acs">2 · A plazo (1 a 5 años)</div><div class="acg"><label>Interés al mes %<input id="acT" type="number" min="0" step="0.25" inputmode="decimal" value="3"></label><label>Prima ₡ <small style="text-transform:none;font-weight:500">(opcional)</small><input id="acPr" type="number" min="0" inputmode="numeric" placeholder="0"></label></div><div id="acPl"></div>'+
        '<div class="acs">3 · ¿El cliente tiene cuenta?</div><div class="acg"><label>Cliente<input id="acCl" list="acDl" placeholder="Escriba el nombre" autocomplete="off"><datalist id="acDl"></datalist></label></div><div id="acCliR"></div>'+
        '</div></div>';
      $("acX").onclick=function(){d.hidden=true};
      d.addEventListener("input",function(e){if(e.target.id==="acCl")pintarCli();else{if(e.target.id==="acP"&&!e.target.value)elegido=elegido;calcular()}});
      d.addEventListener("change",function(e){if(e.target.id==="acCat"){calcular()}if(e.target.id==="acCl")pintarCli()});
      d.addEventListener("click",function(e){var b=e.target.closest("[data-op]");if(!b)return;elegido=+b.dataset.op;$("acP").value="";calcular()});
      document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!d.hidden)d.hidden=true})}
    d.hidden=false;calcular();
    abrirCuentas().then(function(){$("acDl").innerHTML=nombresClientes().map(function(n){return'<option value="'+esc(n)+'">'}).join("")});
    var vc=$("vCl");if(vc&&vc.value&&!$("acCl").value){$("acCl").value=vc.value;pintarCli()}
    setTimeout(function(){try{$("acC").focus()}catch(_){}},60)}
  window.artCalcAbrir=abrir;

  function poner(){var cb=$("aCargar");if(cb&&!$("aCalc")){var b=document.createElement("button");b.type="button";b.id="aCalc";b.className="btn acalc";b.textContent="🧮 Calculadora";b.onclick=abrir;cb.insertAdjacentElement("beforebegin",b)}
    enFormulario()}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",poner);else poner();
})();
