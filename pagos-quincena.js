// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 💳 Pagos por quincena: clientes que deben y no tienen cuota puesta, lo que pagó cada uno en las últimas quincenas, y poner la cuota ahí mismo.
// Cuándo paga: c.cuo.dia y c.cuo.dia2 (día del mes; en Semanal, 0=domingo). "Una fecha exacta" es la promesa de siempre: c.prom={f,m,n,h}.
// La cuota es la misma de la ficha: c.cuo={m,per}. Si es por mes o por semana, se respeta ese periodo. Solo la ve el dueño.
(function(){
if(window.PAGOS_QUINCENA)return;
var H=function(){return window.__acH||{}},D=function(){return window.__acDB()},$=function(i){return document.getElementById(i)};
var es=function(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";"})},din=function(n){return H().money(n)};
var nor=function(t){return String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()};
var tot=function(c){var t=0,p=0;(c.compras||[]).forEach(function(x){t+=(+x.c||1)*(+x.p||0)});(c.abonos||[]).forEach(function(x){p+=+x.m||0});return{t:t,p:p,s:t-p}};
var MES=["ene","feb","mar","abr","may","jun","jul","ago","set","oct","nov","dic"];
var corto=function(k){return(k.slice(8)==="01"?"1.ª ":"2.ª ")+MES[+k.slice(5,7)-1]};
var ok=function(c){return c.cuo&&+c.cuo.m>0},PER={Quincenal:"quincena",Mensual:"mes",Semanal:"semana"},per=function(c){return(c.cuo&&PER[c.cuo.per])?c.cuo.per:"Quincenal"},qq=function(c){return ok(c)&&per(c)==="Quincenal"};
var fec=function(f){return f.split("-").reverse().join("/")};
function por(c){var m={},sf=0;(c.abonos||[]).forEach(function(a){var f=String(a.f||"").slice(0,10);if(!/^2\d{3}-\d\d-\d\d$/.test(f)){sf+=+a.m||0;return}var k=H().cuoDe(f,"Quincenal")[0];(m[k]=m[k]||{m:0,a:[]}).m+=+a.m||0;m[k].a.push({f:f,m:+a.m||0})});return{q:m,sf:sf}}
function ult(n){var L=[],f=H().today();for(var i=0;i<n;i++){var r=H().cuoDe(f,"Quincenal");L.push(r[0]);var d=new Date(+r[0].slice(0,4),+r[0].slice(5,7)-1,+r[0].slice(8)-1);f=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}return L}
function suele(c){var q=por(c).q,v=Object.keys(q).map(function(k){return q[k].m}).sort(function(a,b){return a-b});return v.length?v[Math.floor((v.length-1)/2)]:0}
var SEM=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"],eW={},eA={},eB={};
var dF=function(f){return new Date(+f.slice(0,4),+f.slice(5,7)-1,+f.slice(8,10))},iso=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")},mas=function(f,n){var d=dF(f);d.setDate(d.getDate()+n);return iso(d)},fl=function(f){return+f.slice(8)+" "+MES[+f.slice(5,7)-1]+" "+f.slice(0,4)};
/* promesa sin cumplir: cualquier abono después la da por cumplida (igual que promDe) */
var prom=function(c){var p=c.prom;return p&&p.f&&(c.abonos||[]).length<=(+p.n||0)?p:null},arr=function(c){return ok(c)||!!prom(c)};
var modo=function(c){return eW[c.id]||(ok(c)?per(c):prom(c)?"Fecha":"Quincenal")};
/* días de pago alrededor de hoy */
function dias(c){var h=H().today(),y=+h.slice(0,4),m=+h.slice(5,7)-1,L=[],p=per(c);if(p==="Semanal"){var d=dF(h);d.setDate(d.getDate()-14+((c.cuo.dia-d.getDay()+7)%7));for(var i=0;i<6;i++)L.push(iso(new Date(d.getFullYear(),d.getMonth(),d.getDate()+7*i)));return L}
 for(var k=-2;k<4;k++){var u=new Date(y,m+k+1,0).getDate();[c.cuo.dia].concat(p==="Quincenal"&&c.cuo.dia2?[c.cuo.dia2]:[]).forEach(function(x){L.push(iso(new Date(y,m+k,Math.min(x,u))))})}return L.sort()}
/* próximo pago o el atrasado. Lo pagado desde media cuota antes de cada fecha cuenta para esa fecha; lo que falte de la anterior se cubre primero */
function prox(c){var pr=prom(c);if(pr)return{f:pr.f,p:1};if(!ok(c)||c.cuo.dia==null)return null;var h=H().today(),L=dias(c),i=0;while(i+1<L.length&&L[i+1]<=h)i++;
 var a=per(c)==="Mensual"?15:per(c)==="Semanal"?3:7,A=mas(L[i],-a),N=mas(L[i+1],-a),p1=0,p2=0;(c.abonos||[]).forEach(function(x){var f=String(x.f||"").slice(0,10);if(!/^2\d{3}-\d\d-\d\d$/.test(f)||f>h)return;if(f>=N)p2+=+x.m||0;else if(f>=A)p1+=+x.m||0});
 var q=+c.cuo.m,ini=(c.compras||[]).map(function(x){return String(x.f||"").slice(0,10)}).filter(function(f){return/^2\d{3}-/.test(f)}).sort()[0],falta=ini&&ini>=L[i]?0:Math.max(0,Math.min(q,tot(c).s+p1+p2)-p1);
 if(p2<falta)return{f:L[i],m:falta-p2};return{f:p2-falta>=q?L[i+2]:L[i+1]}}
function linea(c){var p=prox(c),h=H().today();if(!p)return"";return p.f<h?'<em class="fa">'+(p.p?"Quedó mal: prometió el ":"Atrasado: tocaba el ")+fl(p.f)+(p.m&&p.m<c.cuo.m?" · faltan "+din(p.m):"")+"</em>":p.f===h?'<em class="hoy">'+(p.p?"Prometió pagar hoy":"Le toca pagar hoy")+"</em>":'<em class="si">'+(p.p?"Prometió pagar el ":"Próximo pago: ")+fl(p.f)+"</em>"}
function cuando(c){var e=modo(c),i=es(c.id),o=ok(c)&&per(c)===e?c.cuo:{},nue=!ok(c)||per(c)!==e,v=function(E,g,x){return E[c.id]!=null?E[c.id]:g!=null?g:nue?x:""},n=function(k,t,x){return'<input class="dia" type="number" inputmode="numeric" min="1" max="31" data-'+k+'="'+i+'" value="'+es(x)+'" aria-label="'+t+'">'};
 return'<div class="pqw"><select data-w="'+i+'" aria-label="Cuándo paga">'+[["Quincenal","Por quincena"],["Mensual","Por mes"],["Semanal","Por semana"],["Fecha","Una fecha exacta"]].map(function(x){return'<option value="'+x[0]+'"'+(x[0]===e?" selected":"")+">"+x[1]+"</option>"}).join("")+"</select>"+
 (e==="Mensual"?"<span>el día</span>"+n("a","Día del mes",v(eA,o.dia,"")):e==="Quincenal"?"<span>los días</span>"+n("a","Primer día",v(eA,o.dia,15))+"<span>y</span>"+n("b","Segundo día",v(eB,o.dia2,30)):e==="Semanal"?(function(z){return'<select data-a="'+i+'" aria-label="Día de la semana"><option value="">¿Qué día?</option>'+[1,2,3,4,5,6,0].map(function(k){return'<option value="'+k+'"'+(z!==""&&+z===k?" selected":"")+">"+SEM[k]+"</option>"}).join("")+"</select>"})(v(eA,o.dia,"")):'<input type="date" min="'+H().today()+'" data-a="'+i+'" aria-label="Fecha" value="'+es(eA[c.id]!=null?eA[c.id]:prom(c)?prom(c).f:"")+'">')+"</div>"}
var css="#pqM .pqw{grid-column:1/-1;display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:.92rem}#pqM .pqw select,#pqM .pqw input{width:auto;min-width:0;min-height:42px;border:1px solid var(--line);border-radius:10px;padding:0 6px;background:var(--surface,#fff);color:var(--ink);font-size:.95rem;box-sizing:border-box}#pqM .pqw .dia{width:44px;text-align:center;padding:0;-moz-appearance:textfield}#pqM .pqw .dia::-webkit-inner-spin-button{display:none}.pqc em{grid-column:1/-1;font-style:normal;font-weight:700;font-size:.88rem}.pqc em.si{color:var(--ok)}.pqc em.fa{color:var(--sale)}.pqc em.hoy{color:var(--warn)}.toast{z-index:99500!important}#pqM{position:fixed;inset:0;z-index:99000;background:rgba(10,8,20,.66);display:grid;place-items:center;padding:12px}#pqC{background:var(--surface,#fff);color:var(--ink);border-radius:20px;width:min(1120px,100%);height:min(94vh,900px);display:flex;flex-direction:column;overflow:hidden}#pqC header{background:linear-gradient(120deg,#3b0f86,#7C3AED);color:#fff;padding:13px 18px;display:flex;align-items:center;gap:10px}#pqC header h2{margin:0;flex:1;color:#fff;font:800 1.2rem var(--display)}#pqC header .btn{background:#fff;color:#5b21b6}"+
"#pqB{flex:1;overflow:auto;padding:14px 16px}#pqM small{color:var(--muted);display:block}.pqt{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.pqt button{min-height:46px;border:1px solid var(--line);border-radius:12px;background:none;color:var(--ink);padding:0 16px;font:600 1rem inherit;cursor:pointer}.pqt button.on{background:#6D28D9;border-color:#6D28D9;color:#fff}.pqt input{flex:1;min-width:180px;min-height:46px;border:1px solid var(--line);border-radius:12px;padding:0 12px;font-size:1rem;background:none;color:var(--ink)}"+
".pqr{display:grid;grid-template-columns:minmax(0,1.5fr) repeat(4,minmax(0,.72fr)) minmax(310px,2.4fr);gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:11px 4px}.pqr.h{font-weight:700;font-size:.86rem;color:var(--muted);padding:6px 4px}.pqr .q{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}.pqr .q.no{color:var(--muted);font-weight:400}.pqr .q i{display:none;font-style:normal}.pqn{background:none;border:0;color:var(--ink);text-align:left;font-family:inherit;font-weight:700;font-size:1rem;padding:0;cursor:pointer;overflow-wrap:anywhere}.pqn u{display:block;color:#6D28D9;font-weight:600;font-size:.85rem}.pqc{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px}.pqc input{min-width:0;min-height:44px;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:0 10px;font-size:1rem;background:none;color:var(--ink)}.pqc small{grid-column:1/-1}.pqc small button{border:0;background:none;color:#6D28D9;text-decoration:underline;font:inherit;padding:0;cursor:pointer}"+
".pqd{border:1px solid var(--line);border-radius:14px;margin-bottom:9px;padding:11px 14px}.pqd>div{display:flex;gap:10px;justify-content:space-between;font-weight:700}.pqd p{margin:5px 0 0;display:flex;justify-content:space-between;color:var(--muted)}.pqd .si{color:var(--ok)}.pqd .fa{color:var(--sale)}"+
"@media(max-width:700px){#pqM .pqw{gap:4px;font-size:.86rem}#pqM .pqw select[data-w]{width:138px;font-size:.88rem}#pqM .pqw .dia{width:38px}.pqr.h{display:none}.pqr{grid-template-columns:1fr 1fr 1fr 1fr;border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px}.pqr>:first-child,.pqc{grid-column:1/-1}.pqr .q{text-align:left;font-size:.92rem}.pqr .q i{display:block;color:var(--muted);font-size:.78rem;font-weight:400}.pqt button{flex:1;padding:0 8px}.pqt input{flex:1 0 100%}}";
var tab="sin",q="",ver=null,esc={},ocup=false;/* esc = montos escritos sin guardar */
function base(){return(D().clientes||[]).filter(function(c){return!c.nocob&&tot(c).s>0})}
function lista(){ver=null;var B=base(),S=B.filter(function(c){return!arr(c)}).length;
 $("pqT").textContent="💳 Pagos por quincena";$("pqV").hidden=true;
 var L=B.filter(function(c){return(tab==="sin"?!arr(c):tab==="con"?arr(c):true)&&(!q||nor(c.n+" "+(c.nc||"")).indexOf(nor(q))>=0)}).sort(function(a,b){return tot(b).s-tot(a).s}),U=ult(4);
 $("pqB").innerHTML='<div class="pqt">'+[["sin","Sin cuota ("+S+")"],["con","Con cuota ("+(B.length-S)+")"],["all","Todos ("+B.length+")"]].map(function(t){return'<button data-t="'+t[0]+'" class="'+(tab===t[0]?"on":"")+'">'+t[1]+"</button>"}).join("")+'<input id="pqQ" type="search" placeholder="Buscar cliente" aria-label="Buscar cliente" value="'+es(q)+'"></div>'+
 '<div class="pqr h"><span>Cliente</span>'+U.map(function(k){return'<span style="text-align:right">'+corto(k)+"</span>"}).join("")+"<span>Cuánto paga</span></div>"+
 (L.map(function(c){var p=por(c),s=suele(c);return'<div class="pqr"><button class="pqn" data-v="'+es(c.id)+'">'+es(c.n)+"<small>Debe "+din(tot(c).s)+"</small><u>Ver sus pagos</u></button>"+U.map(function(k){var o=p.q[k];return'<span class="q'+(o?"":" no")+'"><i>'+corto(k)+"</i>"+(o?din(o.m):"—")+"</span>"}).join("")+
 '<div class="pqc"><input type="number" inputmode="numeric" data-i="'+es(c.id)+'" value="'+es(esc[c.id]!=null?esc[c.id]:modo(c)==="Fecha"?(prom(c)&&prom(c).m||""):ok(c)?c.cuo.m:"")+'" placeholder="Monto" aria-label="Cuota de '+es(c.n)+'"><button class="btn ok" data-g="'+es(c.id)+'">Guardar</button>'+cuando(c)+linea(c)+"<small>"+(ok(c)?(function(n){return"Por "+PER[per(c)]+" · le "+(n===1?"falta 1 pago":"faltan "+n+" pagos")})(Math.ceil(tot(c).s/c.cuo.m)):s?"Suele pagar "+din(s)+' · <button data-u="'+es(c.id)+'" data-m="'+s+'">Usar</button>':p.sf?"Tiene "+din(p.sf)+" en abonos sin fecha":"Nunca ha abonado")+"</small></div></div>"}).join("")||'<p class="muted">No hay clientes en esta lista.</p>');
 $("pqQ").oninput=function(){var v=this.value;clearTimeout(lista.t);lista.t=setTimeout(function(){if(ver||!$("pqQ"))return;q=v;lista();var x=$("pqQ");x.focus();x.setSelectionRange(v.length,v.length)},250)};document.querySelectorAll("#pqB [data-i]").forEach(function(x){x.oninput=function(){esc[x.dataset.i]=x.value}});[["a",eA],["b",eB]].forEach(function(k){document.querySelectorAll("#pqB [data-"+k[0]+"]").forEach(function(x){x.oninput=x.onchange=function(){k[1][x.dataset[k[0]]]=x.value}})});document.querySelectorAll("#pqB [data-w]").forEach(function(x){x.onchange=function(){var i=x.dataset.w,B=$("pqB"),y=B.scrollTop;eW[i]=x.value;delete eA[i];delete eB[i];lista();B.scrollTop=y}})}
function det(c){ver=c;$("pqT").textContent=c.n;$("pqV").hidden=false;var p=por(c),t=tot(c),K=Object.keys(p.q),ini=K.sort()[0],U=ini?ult(24).filter(function(k){return k>=ini}):[];
 $("pqB").innerHTML='<p style="margin:0 0 12px;font-size:1.05rem">Compró <b>'+din(t.t)+"</b> · Ha pagado <b>"+din(t.p)+"</b> · Debe <b>"+din(t.s)+"</b>"+(ok(c)?" · Paga <b>"+din(c.cuo.m)+"</b> por "+PER[per(c)]:"")+"</p>"+
 U.map(function(k,i){var o=p.q[k],m=o?o.m:0,e=qq(c)?(m>=c.cuo.m?'<span class="si">Completo</span>':i?'<span class="fa">Faltó '+din(c.cuo.m-m)+"</span>":"Falta "+din(c.cuo.m-m)):"";return'<div class="pqd"><div><span style="flex:1">'+corto(k)+" "+k.slice(0,4)+"</span>"+(e||"")+'<span style="min-width:90px;text-align:right">'+din(m)+"</span></div>"+(o?o.a.map(function(a){return"<p><span>"+fec(a.f)+"</span><span>"+din(a.m)+"</span></p>"}).join(""):"")+"</div>"}).join("")+(p.sf?'<div class="pqd"><div><span>Abonos sin fecha</span><span>'+din(p.sf)+"</span></div></div>":"")}
function cerrar(){var m=$("pqM");if(m&&!ocup)m.remove()}
async function guardar(id){var c=D().clientes.find(function(x){return x.id===id});if(!c)return;var T=function(t){H().toast(t)},g=function(k){var x=document.querySelector("#pqB [data-"+k+'="'+id+'"]');return x?String(x.value).trim():""};
 var p=modo(c),v=Math.round(+g("i")||0),a=g("a"),b=g("b"),cuo=c.cuo,pr=c.prom;
 if(v<0)return T("El monto no puede ser negativo");
 if(p==="Fecha"){if(!a)return T("Escoja la fecha en que va a pagar");if(a<H().today())return T("Esa fecha ya pasó");pr={f:a,h:H().today(),n:(c.abonos||[]).length};if(v)pr.m=v}
 else{if(!v&&!ok(c))return T("Escriba el monto primero");
  if(!v)cuo=null;else{cuo={m:v,per:p};
   if(p==="Semanal"){if(a!=="")cuo.dia=+a}
   else{var mal=function(x){return x!==""&&!(+x>=1&&+x<=31&&+x===Math.round(+x))};if(mal(a)||mal(b))return T("El día va de 1 a 31");
    if(p==="Mensual"){if(a!=="")cuo.dia=+a}
    else if(a!==""||b!==""){if(a===""||b==="")return T("Ponga los dos días de pago");var x=Math.min(+a,+b),y=Math.max(+a,+b);if(x>15||y<16)return T("Un día debe ser del 1 al 15 y el otro del 16 al 31");cuo.dia=x;cuo.dia2=y}}}
  if(!ok(c)&&prom(c))pr=""}
 ocup=true;if(cuo)c.cuo=cuo;else delete c.cuo;if(pr!==c.prom)c.prom=pr;var J=function(k){return JSON.stringify([k&&k.cuo||null,k&&k.prom||""])},q2=J(c);
 try{await H().saveDraft()}catch(_){}
 ocup=false;if(J(D().clientes.find(function(x){return x.id===id}))===q2){/* si canceló la clave, saveDraft devuelve la base como estaba */
  delete esc[id];delete eW[id];delete eA[id];delete eB[id];T(p==="Fecha"?"✅ Queda de pagar el "+fl(a):v?"✅ Cuota guardada":"Cuota quitada")}
 try{H().renderList();H().renderEditor()}catch(_){}
 var B=$("pqB");if(B&&!ver){var y0=B.scrollTop;lista();B.scrollTop=y0}}
function abrir(){cerrar();tab="sin";q="";esc={};eW={};eA={};eB={};
 if(!$("pqCss")){var s=document.createElement("style");s.id="pqCss";s.textContent=css;document.head.appendChild(s)}
 var m=document.createElement("div");m.id="pqM";m.innerHTML='<div id="pqC" role="dialog" aria-modal="true" aria-labelledby="pqT"><header><button type="button" class="btn small" id="pqV" hidden>← Volver</button><h2 id="pqT"></h2><button type="button" class="btn small" id="pqX">Cerrar</button></header><div id="pqB"></div></div>';document.body.appendChild(m);
 m.onclick=function(e){if(ocup)return;if(e.target===m)return cerrar();var b=e.target.closest("button");if(!b)return;var x=b.dataset;
  if(b.id==="pqX")cerrar();else if(b.id==="pqV")lista();else if(x.t){tab=x.t;lista()}
  else if(x.v){var c=D().clientes.find(function(k){return k.id===x.v});if(c){det(c);$("pqB").scrollTop=0}}
  else if(x.u){esc[x.u]=x.m;m.querySelector('[data-i="'+x.u+'"]').value=x.m}else if(x.g)guardar(x.g)};
 lista()}
addEventListener("keydown",function(e){if(e.key==="Escape")cerrar()});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-pq]");if(b){e.preventDefault();abrir()}});
window.PAGOS_QUINCENA={abrir:abrir};
})();
