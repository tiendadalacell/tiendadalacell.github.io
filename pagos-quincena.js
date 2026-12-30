// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 💳 Pagos por quincena: clientes que deben y no tienen cuota puesta, lo que pagó cada uno en las últimas quincenas, y poner la cuota ahí mismo.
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
var css=".toast{z-index:99500!important}#pqM{position:fixed;inset:0;z-index:99000;background:rgba(10,8,20,.66);display:grid;place-items:center;padding:12px}#pqC{background:var(--surface,#fff);color:var(--ink);border-radius:20px;width:min(1120px,100%);height:min(94vh,900px);display:flex;flex-direction:column;overflow:hidden}#pqC header{background:linear-gradient(120deg,#3b0f86,#7C3AED);color:#fff;padding:13px 18px;display:flex;align-items:center;gap:10px}#pqC header h2{margin:0;flex:1;color:#fff;font:800 1.2rem var(--display)}#pqC header .btn{background:#fff;color:#5b21b6}"+
"#pqB{flex:1;overflow:auto;padding:14px 16px}#pqM small{color:var(--muted);display:block}.pqt{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.pqt button{min-height:46px;border:1px solid var(--line);border-radius:12px;background:none;color:var(--ink);padding:0 16px;font:600 1rem inherit;cursor:pointer}.pqt button.on{background:#6D28D9;border-color:#6D28D9;color:#fff}.pqt input{flex:1;min-width:180px;min-height:46px;border:1px solid var(--line);border-radius:12px;padding:0 12px;font-size:1rem;background:none;color:var(--ink)}"+
".pqr{display:grid;grid-template-columns:minmax(0,1.5fr) repeat(4,minmax(0,.72fr)) minmax(230px,1.7fr);gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:11px 4px}.pqr.h{font-weight:700;font-size:.86rem;color:var(--muted);padding:6px 4px}.pqr .q{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}.pqr .q.no{color:var(--muted);font-weight:400}.pqr .q i{display:none;font-style:normal}.pqn{background:none;border:0;color:var(--ink);text-align:left;font-family:inherit;font-weight:700;font-size:1rem;padding:0;cursor:pointer;overflow-wrap:anywhere}.pqn u{display:block;color:#6D28D9;font-weight:600;font-size:.85rem}.pqc{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px}.pqc input{min-width:0;min-height:44px;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:0 10px;font-size:1rem;background:none;color:var(--ink)}.pqc small{grid-column:1/-1}.pqc small button{border:0;background:none;color:#6D28D9;text-decoration:underline;font:inherit;padding:0;cursor:pointer}"+
".pqd{border:1px solid var(--line);border-radius:14px;margin-bottom:9px;padding:11px 14px}.pqd>div{display:flex;gap:10px;justify-content:space-between;font-weight:700}.pqd p{margin:5px 0 0;display:flex;justify-content:space-between;color:var(--muted)}.pqd .si{color:var(--ok)}.pqd .fa{color:var(--sale)}"+
"@media(max-width:700px){.pqr.h{display:none}.pqr{grid-template-columns:1fr 1fr 1fr 1fr;border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px}.pqr>:first-child,.pqc{grid-column:1/-1}.pqr .q{text-align:left;font-size:.92rem}.pqr .q i{display:block;color:var(--muted);font-size:.78rem;font-weight:400}.pqt button{flex:1;padding:0 8px}.pqt input{flex:1 0 100%}}";
var tab="sin",q="",ver=null,esc={},ocup=false;/* esc = montos escritos sin guardar */
function base(){return(D().clientes||[]).filter(function(c){return!c.nocob&&tot(c).s>0})}
function lista(){ver=null;var B=base(),S=B.filter(function(c){return!ok(c)}).length;
 $("pqT").textContent="💳 Pagos por quincena";$("pqV").hidden=true;
 var L=B.filter(function(c){return(tab==="sin"?!ok(c):tab==="con"?ok(c):true)&&(!q||nor(c.n+" "+(c.nc||"")).indexOf(nor(q))>=0)}).sort(function(a,b){return tot(b).s-tot(a).s}),U=ult(4);
 $("pqB").innerHTML='<div class="pqt">'+[["sin","Sin cuota ("+S+")"],["con","Con cuota ("+(B.length-S)+")"],["all","Todos ("+B.length+")"]].map(function(t){return'<button data-t="'+t[0]+'" class="'+(tab===t[0]?"on":"")+'">'+t[1]+"</button>"}).join("")+'<input id="pqQ" type="search" placeholder="Buscar cliente" aria-label="Buscar cliente" value="'+es(q)+'"></div>'+
 '<div class="pqr h"><span>Cliente</span>'+U.map(function(k){return'<span style="text-align:right">'+corto(k)+"</span>"}).join("")+"<span>Cuánto paga</span></div>"+
 (L.map(function(c){var p=por(c),s=suele(c);return'<div class="pqr"><button class="pqn" data-v="'+es(c.id)+'">'+es(c.n)+"<small>Debe "+din(tot(c).s)+"</small><u>Ver sus pagos</u></button>"+U.map(function(k){var o=p.q[k];return'<span class="q'+(o?"":" no")+'"><i>'+corto(k)+"</i>"+(o?din(o.m):"—")+"</span>"}).join("")+
 '<div class="pqc"><input type="number" inputmode="numeric" data-i="'+es(c.id)+'" value="'+es(esc[c.id]!=null?esc[c.id]:ok(c)?c.cuo.m:"")+'" placeholder="Monto" aria-label="Cuota de '+es(c.n)+'"><button class="btn ok" data-g="'+es(c.id)+'">Guardar</button><small>'+(ok(c)?(function(n){return"Por "+PER[per(c)]+" · le "+(n===1?"falta 1 pago":"faltan "+n+" pagos")})(Math.ceil(tot(c).s/c.cuo.m)):s?"Suele pagar "+din(s)+' · <button data-u="'+es(c.id)+'" data-m="'+s+'">Usar</button>':p.sf?"Tiene "+din(p.sf)+" en abonos sin fecha":"Nunca ha abonado")+"</small></div></div>"}).join("")||'<p class="muted">No hay clientes en esta lista.</p>');
 $("pqQ").oninput=function(){var v=this.value;clearTimeout(lista.t);lista.t=setTimeout(function(){if(ver||!$("pqQ"))return;q=v;lista();var x=$("pqQ");x.focus();x.setSelectionRange(v.length,v.length)},250)};document.querySelectorAll("#pqB [data-i]").forEach(function(x){x.oninput=function(){esc[x.dataset.i]=x.value}})}
function det(c){ver=c;$("pqT").textContent=c.n;$("pqV").hidden=false;var p=por(c),t=tot(c),K=Object.keys(p.q),ini=K.sort()[0],U=ini?ult(24).filter(function(k){return k>=ini}):[];
 $("pqB").innerHTML='<p style="margin:0 0 12px;font-size:1.05rem">Compró <b>'+din(t.t)+"</b> · Ha pagado <b>"+din(t.p)+"</b> · Debe <b>"+din(t.s)+"</b>"+(ok(c)?" · Paga <b>"+din(c.cuo.m)+"</b> por "+PER[per(c)]:"")+"</p>"+
 U.map(function(k,i){var o=p.q[k],m=o?o.m:0,e=qq(c)?(m>=c.cuo.m?'<span class="si">Completo</span>':i?'<span class="fa">Faltó '+din(c.cuo.m-m)+"</span>":"Falta "+din(c.cuo.m-m)):"";return'<div class="pqd"><div><span style="flex:1">'+corto(k)+" "+k.slice(0,4)+"</span>"+(e||"")+'<span style="min-width:90px;text-align:right">'+din(m)+"</span></div>"+(o?o.a.map(function(a){return"<p><span>"+fec(a.f)+"</span><span>"+din(a.m)+"</span></p>"}).join(""):"")+"</div>"}).join("")+(p.sf?'<div class="pqd"><div><span>Abonos sin fecha</span><span>'+din(p.sf)+"</span></div></div>":"")}
function cerrar(){var m=$("pqM");if(m&&!ocup)m.remove()}
async function guardar(id){var v=Math.round(+esc[id]||0),c=D().clientes.find(function(x){return x.id===id});if(!c)return;
 if(esc[id]==null)return H().toast("Escriba el monto primero");
 if(v<0)return H().toast("El monto no puede ser negativo");
 if(!v&&!ok(c))return H().toast("Escriba el monto primero");
 var p=per(c);ocup=true;if(v>0)c.cuo={m:v,per:p};else delete c.cuo;
 try{await H().saveDraft()}catch(_){}
 ocup=false;var n=D().clientes.find(function(x){return x.id===id}),q2=n&&ok(n)?+n.cuo.m:0;/* si canceló la clave, saveDraft devuelve la base como estaba */
 if(q2===v){delete esc[id];H().toast(v?"✅ Cuota guardada":"Cuota quitada")}
 try{H().renderList();H().renderEditor()}catch(_){}
 var B=$("pqB");if(B&&!ver){var y=B.scrollTop;lista();B.scrollTop=y}}
function abrir(){cerrar();tab="sin";q="";esc={};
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
