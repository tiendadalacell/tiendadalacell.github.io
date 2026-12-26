// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 📒 Pasar ventas de "Artículos y ventas" (admin.html) a la cuenta de un cliente en Facturación (admin-clientes.html).
// admin.html deja lo pendiente en localStorage "dalacell-a-factura"; admin-clientes.html lo muestra, el dueño confirma
// y se agrega con saveDraft (pide su clave). Cada compra lleva vta = id de la venta: así no se agrega dos veces.
(function(){
  if(window.A_FACTURA)return;
  /* ⚠️ Aviso antes de fiar: revisa todas las cuentas de la persona (mismo código o mismo teléfono). null = sin problema */
  window.FIAR_RIESGO=function(db,c){if(!db||!c)return null;var tl=function(t){return(String(t||"").match(/\d[\d\s-]{6,}\d/g)||[]).map(function(x){return x.replace(/\D/g,"").slice(-8)}).filter(function(x){return x.length===8&&!/^(\d)\1{7}$/.test(x)})},T=tl(c.tel),k=String(c.code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
    var hoy=new Date();hoy.setHours(0,0,0,0);var o={debe:0,dias:0,nc:0,nunca:0,mal:"",n:0},ultA="",ultC="";
    (db.clientes||[]).forEach(function(x){var mia=x.id===c.id||(k&&String(x.code||"").toUpperCase().replace(/[^A-Z0-9]/g,"")===k)||(T.length&&tl(x.tel).some(function(t){return T.indexOf(t)>=0}));if(!mia)return;
      var t=(x.compras||[]).reduce(function(a,y){return a+(+y.c||1)*(+y.p||0)},0)-(x.abonos||[]).reduce(function(a,y){return a+(+y.m||0)},0);if(t<=0)return;if(x.nocob){o.nc+=t;return}
      var ul=function(L){return(L||[]).map(function(y){return y.f}).filter(function(f){return f&&f>"2010"}).sort().pop()||""},ua=ul(x.abonos),uc=ul(x.compras);if(ua>ultA)ultA=ua;if(uc&&(!ultC||uc<ultC))ultC=uc;o.debe+=t;o.n++;
      if(x.prom&&x.prom.f&&(x.abonos||[]).length<=(+x.prom.n||0)&&(!o.mal||x.prom.f<o.mal))o.mal=x.prom.f});
    // cuenta el último abono a cualquiera de sus cuentas
    var hs=hoy.getFullYear()+"-"+String(hoy.getMonth()+1).padStart(2,"0")+"-"+String(hoy.getDate()).padStart(2,"0"),f=ultA||ultC;if(f){var p=f.split("-");o.dias=Math.round((hoy-new Date(+p[0],p[1]-1,+p[2]))/864e5);o.nunca=ultA?0:1}
    if(o.mal>=hs)o.mal="";if(o.dias<=30&&!o.mal)o.debe=0;
    if(!o.debe&&!o.nc)return null;var m=Math.floor(o.dias/30.4),tm=o.dias<60?o.dias+" días":m<12?m+" meses":Math.floor(m/12)+(m<24?" año":" años")+(m%12?" y "+m%12+(m%12===1?" mes":" meses"):"");var L=[];
    if(o.debe)L.push("Debe <b>₡"+Math.round(o.debe).toLocaleString("en-US").replace(/,/g," ")+"</b>"+(o.n>1?" en "+o.n+" cuentas":"")+(o.dias>30?(o.nunca?" y <b>nunca ha abonado</b> (compró hace "+tm+")":" y lleva <b>"+tm+" sin abonar</b>"):""));
    if(o.mal)L.push("Quedó mal: prometió pagar el "+o.mal.split("-").reverse().join("/"));if(o.nc)L.push("🚫 Ya tiene <b>₡"+Math.round(o.nc).toLocaleString("en-US").replace(/,/g," ")+"</b> en No cobrables");return{o:o,L:L}};
  var KQ="dalacell-a-factura",$=function(i){return document.getElementById(i)},esCli=/admin-clientes/.test((window.__PV||{}).P||location.pathname);
  var e2=function(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
  var N=function(t){return String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim()};
  var din=function(n){return"₡"+Math.round(+n||0).toLocaleString("en-US")};
  var cola=function(){try{return JSON.parse(localStorage.getItem(KQ)||"[]")||[]}catch(_){return[]}},guarda=function(L){try{localStorage.setItem(KQ,JSON.stringify(L));return true}catch(_){return false}};
  var tot=function(c){var t=(c.compras||[]).reduce(function(a,x){return a+(+x.c||1)*(+x.p||0)},0),p=(c.abonos||[]).reduce(function(a,x){return a+(+x.m||0)},0);return t-p};
  var fec=function(f){return/^\d{4}-\d\d-\d\d$/.test(f||"")?f.split("-").reverse().join("/"):""};
  // las cuentas que se parecen al nombre van primero
  function opciones(db,nom,sel){var q=N(nom).split(" ").filter(function(w){return w.length>2}),I=db.clientes.map(function(c,i){var t=N(c.n+" "+(c.nc||""));var P=" "+t+" ";return{c:c,i:i,k:q.length&&q.every(function(w){return P.indexOf(" "+w)>=0})}});
    var op=function(x){var s=tot(x.c);return'<option value="'+e2(x.c.id)+'"'+(x.c.id===sel?" selected":"")+">"+e2(x.c.n||x.c.nc||"Sin nombre")+" · F-"+String(x.i+1).padStart(4,"0")+(s>0?" · debe "+din(s):" · sin saldo")+"</option>"};
    var ord=function(a,b){return String(a.c.n).localeCompare(String(b.c.n),"es")},S=I.filter(function(x){return x.k}).sort(ord),R=I.filter(function(x){return!x.k}).sort(ord);
    return(S.length?'<optgroup label="Se parecen a '+e2(nom)+'">'+S.map(op).join("")+"</optgroup>":"")+'<optgroup label="'+(S.length?"Otras cuentas":"Todas las cuentas")+'">'+R.map(op).join("")+"</optgroup>"}
  function yaEsta(db,vid){return db.clientes.find(function(c){return(c.compras||[]).some(function(x){return[].concat(x.vta||[]).indexOf(vid)>=0})})}
  // artículos iguales (misma fecha, nombre, precio y proveedor) van en una sola línea con su cantidad
  function juntar(L){var m={},R=[];L.forEach(function(i){var k=JSON.stringify([i.f,i.d,i.p,i.co,i.pv,i.nf]);if(m[k]){m[k].c+=i.c;m[k].vta.push(i.vta);if(i.ni)m[k].ni=(m[k].ni?m[k].ni+"; ":"IMEI ")+i.ni.replace(/^IMEI /,"");m[k].ct=m[k].ct||i.ct}else R.push(m[k]=Object.assign({},i,{vta:[i.vta]}))});return R}

  var st=document.createElement("style");st.textContent="#afM{position:fixed;inset:0;z-index:9500;background:rgba(10,8,20,.62);display:grid;place-items:center;padding:14px}#afM[hidden]{display:none}#afC{background:var(--surface,#fff);color:var(--ink,#141A24);border-radius:18px;width:min(620px,100%);max-height:90vh;overflow:auto;padding:18px;box-sizing:border-box}#afC h3{margin:0 0 6px;font-family:var(--display)}#afC select{width:100%;padding:11px;border:1px solid var(--line,#DDE3EA);border-radius:10px;font-size:1rem;margin-top:4px;background:var(--bg,#fff);color:inherit}#afC table{width:100%;border-collapse:collapse;margin:12px 0}#afC td,#afC th{padding:7px 6px;border-bottom:1px solid var(--line,#DDE3EA);text-align:left;font-size:.92rem}#afC .n{text-align:right;white-space:nowrap}.afA{background:#FEF3C7;color:#78350F;border-radius:12px;padding:9px 12px;margin:8px 0;font-size:.9rem}.afS{background:#F5F0FF;border-radius:12px;padding:10px 12px;color:#3b1d78;font-weight:700}.afB{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}#afC p{margin:6px 0}";document.head.appendChild(st);
  var M=document.createElement("div");M.id="afM";M.hidden=true;M.innerHTML='<div id="afC" role="dialog" aria-modal="true"></div>';document.body.appendChild(M);
  var cerrar=function(){M.hidden=true};addEventListener("keydown",function(e){if(e.key==="Escape"&&!M.hidden)cerrar()});
  function abre(h){$("afC").innerHTML=h;M.hidden=false}

  if(!esCli){ // ===== Artículos y ventas =====
    var DBc=null,ped=null;async function db(){if(DBc)return DBc;try{DBc=await gAbrirClientes()}catch(_){}return DBc}
    function item(v){var q=+v.q||1,p=+v.p||0,c=+v.c||0,ex=p%q===0&&c%q===0;return{vta:v.id,f:v.f||"",d:v.a+(ex||q===1?"":" ×"+q),c:ex?q:1,p:ex?p/q:p,co:ex?c/q:c,pv:v.pv||"",nf:v.fac||"",ni:(function(t){return t?"IMEI "+t:""})((v.imei||[]).map(function(p){return p.filter(Boolean).join(" / ")}).filter(Boolean).join("; ")),ct:v.lim?0:1}}
    function encolar(cid,cn,V){var ids={};V.forEach(function(v){ids[v.id]=1});var Q=cola().map(function(x){x.items=x.items.filter(function(i){return!ids[i.vta]});return x}).filter(function(x){return x.items.length});
      Q.push({id:"q"+Date.now().toString(36),cid:cid,n:cn,items:V.map(item)});return guarda(Q)}
    var ir=function(){location.href="admin-clientes.html#clientes"};
    // solo se ofrece ir cuando la venta quedó guardada (si canceló la clave, no se pasa nada)
    function guardada(ids){try{var L=JSON.parse(localStorage.getItem(AK)||"null").L;return ids.every(function(i){return L.some(function(v){return v.id===i})})}catch(_){return false}}
    async function pasar(V,cid){var D=await db(),c=D&&D.clientes.find(function(x){return x.id===cid});if(!c)return;var ids=V.map(function(v){return v.id});
      for(var k=0;k<1200&&!$("ckM").hidden;k++)await new Promise(function(r){setTimeout(r,250)});await new Promise(function(r){setTimeout(r,150)});
      if(!guardada(ids))return;if(!encolar(cid,c.n,V)){toast("⚠️ No se pudo preparar: la memoria está llena");return}
      abre('<h3>✅ Venta guardada</h3><p>Falta un paso para que quede en la cuenta de <b>'+e2(c.n)+'</b>: confirmarlo en Facturación.</p><div class="afB"><button type="button" class="btn main" id="afIr">📒 Ir a confirmarlo</button><button type="button" class="btn act" id="afNo">Después</button></div><p style="color:var(--muted);font-size:.88rem">Si toca Después, le sale solo cuando entre a Facturación.</p>');
      $("afIr").onclick=ir;$("afNo").onclick=cerrar}
    // casilla en "Agregar una venta"
    async function casilla(){var s=$("vCta");if(!s)return;var D=await db(),v=s.value;if(!D||!D.clientes){s.innerHTML='<option value="">No agregar a ninguna cuenta</option>';s.disabled=true;s.title="Entre una vez a Facturación para ver las cuentas";return}
      s.disabled=false;s.innerHTML='<option value="">No agregar a ninguna cuenta</option>'+opciones(D,$("vCl").value,v);if($("vRz")&&!s.value)$("vRz").hidden=true}
    var av=document.createElement("div");av.id="vRz";av.style.cssText="margin-top:6px;background:#FDE7E4;color:#A3261A;border-radius:10px;padding:8px 11px;font-size:.9rem";av.hidden=true;$("vCta").insertAdjacentElement("afterend",av);
    $("vCta").addEventListener("change",async function(){var D=await db(),c=D&&D.clientes.find(function(x){return x.id===$("vCta").value}),z=c&&FIAR_RIESGO(D,c);av.hidden=!z;av.innerHTML=z?"✋ <b>Ojo antes de fiarle:</b><br>"+z.L.join("<br>"):""});
    $("vCl").addEventListener("change",casilla);$("vCta").addEventListener("focus",casilla);
    // ventas marcadas en la lista
    $("aBCta").onclick=async function(){var V=AV.L.filter(function(v){return vSel.has(v.id)});if(!V.length)return;var D=await db();if(!D||!D.clientes){toast("Entre una vez a Facturación y vuelva a intentarlo");return}
      var ya=V.filter(function(v){return yaEsta(D,v.id)}),L=V.filter(function(v){return ya.indexOf(v)<0});
      if(!L.length){toast("✅ Esas ventas ya están en la cuenta de "+yaEsta(D,ya[0].id).n);return}
      var noms={};L.forEach(function(v){noms[N(v.cl)]=1});var nom=L[0].cl;
      abre('<h3>📒 Pasar a la cuenta de un cliente</h3>'+(Object.keys(noms).length>1?'<div class="afA">⚠️ Marcó ventas de clientes distintos. Todas irían a la misma cuenta.</div>':"")+(ya.length?'<div class="afA">'+ya.length+" ya estaba"+(ya.length>1?"n":"")+" en una cuenta y no se repite"+(ya.length>1?"n":"")+".</div>":"")+
        '<table>'+L.map(function(v){return"<tr><td>"+e2(v.cl)+"</td><td>"+e2(v.a)+'</td><td class="n">'+(+v.q||1)+'</td><td class="n"><b>'+din(v.p)+"</b></td></tr>"}).join("")+'</table><label>¿A cuál cuenta?<select id="afS"><option value="">— Escoja la cuenta —</option>'+opciones(D,nom)+'</select></label><div class="afB"><button type="button" class="btn main" id="afOk">📒 Seguir</button><button type="button" class="btn act" id="afNo">Cancelar</button></div>');
      $("afNo").onclick=cerrar;$("afOk").onclick=function(){var id=$("afS").value;if(!id){toast("Escoja la cuenta");$("afS").focus();return}var c=D.clientes.find(function(x){return x.id===id});if(encolar(id,c.n,L))ir();else toast("⚠️ No se pudo preparar: la memoria está llena")}};
    casilla();window.A_FACTURA={pasar:pasar,casilla:casilla};return}

  // ===== Facturación =====
  var H=function(){return window.__acH||{}},D=function(){try{return window.__acDB&&__acDB()}catch(_){return null}},abierta=false;
  function mostrar(){var Q=cola(),d=D();if(!Q.length||!d||!d.clientes||abierta)return;var x=Q[0],nuevos=juntar(x.items.filter(function(i){return!yaEsta(d,i.vta)}));
    if(!nuevos.length){guarda(cola().filter(function(y){return y.id!==x.id}));return mostrar()}
    abierta=true;var hay=d.clientes.some(function(c){return c.id===x.cid}),t=nuevos.reduce(function(a,i){return a+i.c*i.p},0);
    abre('<h3>📒 Agregar ventas a la cuenta</h3><label>Cuenta<select id="afS">'+(hay?"":'<option value="">— Escoja la cuenta —</option>')+opciones(d,x.n,x.cid)+'</select></label><table><tr><th>Fecha</th><th>Artículo</th><th class="n">Cant.</th><th class="n">Precio</th><th class="n">Total</th></tr>'+nuevos.map(function(i){return"<tr><td>"+fec(i.f)+"</td><td>"+e2(i.d)+'</td><td class="n">'+i.c+'</td><td class="n">'+din(i.p)+'</td><td class="n"><b>'+din(i.c*i.p)+"</b></td></tr>"}).join("")+'</table><div id="afI"></div>'+
      '<div class="afB"><button type="button" class="btn main" id="afOk">✅ Agregar a la cuenta</button><button type="button" class="btn ghost" id="afNo">Después</button><button type="button" class="btn ghost" id="afQ">No agregarlas</button></div>');
    function info(){var c=D().clientes.find(function(z){return z.id===$("afS").value});$("afOk").disabled=!c;if(!c){$("afI").innerHTML="";return}var s=tot(c),h="",ig=nuevos.filter(function(i){return(c.compras||[]).some(function(z){return z.f===i.f&&(+z.c||1)*(+z.p||0)===i.c*i.p})});
      var rz=FIAR_RIESGO(D(),c);if(rz)h+='<div class="afA" style="background:#FDE7E4;color:#A3261A">✋ <b>Ojo antes de fiarle:</b><br>'+rz.L.join("<br>")+"</div>";$("afOk").textContent=rz?"Fiarle de todos modos":"✅ Agregar a la cuenta";
      if(ig.length)h+='<div class="afA">⚠️ Revise: esta cuenta ya tiene '+ig.map(function(i){return"una compra del "+fec(i.f)+" por "+din(i.c*i.p)}).join(" y ")+". Si es la misma, toque <b>No agregarlas</b>.</div>";
      if(nuevos.some(function(i){return i.ct}))h+='<div class="afA">Alguna de estas ventas es de <b>contado</b>. Si la agrega, le queda debiendo hasta que anote el pago.</div>';
      $("afI").innerHTML=h+'<div class="afS">Saldo ahora: '+din(s)+" → quedaría en "+din(s+t)+"</div>"}
    $("afS").onchange=info;info();var fin=function(){abierta=false;cerrar()};$("afNo").onclick=fin;
    $("afQ").onclick=function(){guarda(cola().filter(function(y){return y.id!==x.id}));fin();H().toast("No se agregaron. Las ventas siguen en Artículos y ventas");setTimeout(mostrar,400)};
    $("afOk").onclick=async function(){var b=$("afOk"),cid=$("afS").value,c=D().clientes.find(function(z){return z.id===cid});if(!c)return;b.disabled=true;b.textContent="Guardando…";M.hidden=true;
      c.compras=c.compras||[];nuevos.forEach(function(i){var o={f:i.f||H().today(),d:i.d,c:i.c,p:i.p,vta:i.vta};if(i.co)o.co=i.co;if(i.pv)o.pv=i.pv;if(i.nf)o.nf=i.nf;if(i.ni)o.ni=i.ni;c.compras.push(o)});
      try{await H().saveDraft()}catch(_){}
      var c2=D().clientes.find(function(z){return z.id===cid}),ok=c2&&nuevos.every(function(i){return i.vta.every(function(w){return(c2.compras||[]).some(function(z){return[].concat(z.vta||[]).indexOf(w)>=0})})});
      if(!ok){M.hidden=false;b.disabled=false;b.textContent="✅ Agregar a la cuenta";return}
      guarda(cola().filter(function(y){return y.id!==x.id}));fin();try{H().setCur(c2);H().renderList();H().renderEditor();$("layout").classList.add("editing")}catch(_){}
      H().toast("✅ Agregado a la cuenta de "+c2.n);try{H().guardarNube(true)}catch(_){}setTimeout(mostrar,900)}}
  (function espera(n){var d=D();if(d&&d.clientes&&!document.body.classList.contains("locked"))return setTimeout(mostrar,600);if(n<1200)setTimeout(function(){espera(n+1)},500)})(0);
  addEventListener("storage",function(e){if(e.key===KQ)mostrar()});window.A_FACTURA={mostrar:mostrar};
})();
