// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 👥 Cuentas juntas: todas las cuentas de una persona en un cuadro, cuánto paga en cada una, y un solo pago repartido entre ellas.
// Junta por teléfono o código. A mano: c.jun = "g…" (ligadas) o "solo:…" (separada); "" = automático. No cambia códigos ni lo que ve el cliente.
// Unida (c.una=1 en cada una): se ve y se cobra como UNA sola cuenta; el abono baja del total. Por dentro las cuentas siguen intactas (el abono se reparte solo). c.cuoA guarda la cuota de antes, para poder separarlas igual.
// La cuota es la misma de la ficha: c.cuo={m,per}. Si no hay, se sugiere el último abono (no se guarda solo).
(function(){
  if(window.CUENTAS_JUNTAS)return;
  var H=function(){return window.__acH||{}},D=function(){try{return window.__acDB&&__acDB()}catch(_){return null}},$=function(i){return document.getElementById(i)};
  var e2=function(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";"})},din=function(n){return H().money(n)},N=function(v){return Math.round(+v||0)};
  var fec=function(f){return /^\d{4}-/.test(f||"")?f.slice(0,10).split("-").reverse().join("/"):"sin fecha"},nor=function(t){return String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()};
  var PER={Quincenal:"quincena",Mensual:"mes",Semanal:"semana"};
  var tot=function(c){var t=0,p=0;(c.compras||[]).forEach(function(x){t+=(+x.c||1)*(+x.p||0)});(c.abonos||[]).forEach(function(x){p+=+x.m||0});return{t:t,p:p,s:t-p}};
  var act=function(c){return!c.nocob&&tot(c).s>0};
  /* ---- quién es quién ---- */
  function grupos(){
    var C=D().clientes||[],P=C.map(function(_,i){return i}),r=function(i){while(P[i]!==i)i=P[i]=P[P[i]];return i},une=function(a,b){P[r(b)]=r(a)},K={},J={},JT={};
    var ks=function(c){var k=H().tels(c.tel).filter(function(t){return!/^(\d)\1{7}$/.test(t)}).map(function(t){return"t"+t});if(c.code)k.push("k"+String(c.code).toUpperCase().replace(/[^A-Z0-9]/g,""));return k};
    C.forEach(function(c,i){if(!c.jun)return;if(J[c.jun]!=null)une(J[c.jun],i);else J[c.jun]=i;if(!/^solo/.test(c.jun))ks(c).forEach(function(k){JT[k]=i})});
    C.forEach(function(c,i){if(c.jun)return;ks(c).forEach(function(k){if(K[k]!=null)une(K[k],i);else K[k]=i})});
    /* una cuenta nueva con el mismo teléfono entra al grupo que ya se ligó a mano */
    C.forEach(function(c,i){if(c.jun)return;ks(c).forEach(function(k){if(JT[k]!=null)une(JT[k],i)})});
    var G={};C.forEach(function(c,i){(G[r(i)]=G[r(i)]||[]).push(c)});return Object.keys(G).map(function(k){return G[k]})}
  function delId(id){return grupos().find(function(g){return g.some(function(c){return c.id===id})})||[]}
  function nombre(g){var a=g.filter(act),L=(a.length?a:g).slice().sort(function(x,y){return tot(y).s-tot(x).s});var c=L.find(function(x){return String(x.nc||"").trim()})||L[0];return String(c.nc||"").trim()||c.n||"Sin nombre"}
  function fechas(c){return(c.abonos||[]).filter(function(a){return/^2\d{3}-/.test(a.f||"")&&a.f>"2010"}).sort(function(a,b){return String(b.f).localeCompare(a.f)})}
  /* cuánto paga: cuota de la ficha; si no hay, el último abono como sugerencia */
  function cuota(c){var s=tot(c).s,q=c.cuo&&+c.cuo.m>0?{m:N(c.cuo.m),per:c.cuo.per||"Quincenal",ok:1}:null,u=fechas(c)[0];if(!q)q={m:u?N(u.m):0,per:"Quincenal",ok:0};
    var R=H().cuoDe(H().today(),q.per),pg=0;(c.abonos||[]).forEach(function(a){if(a.f>=R[0]&&a.f<=R[1])pg+=+a.m||0});
    q.pg=pg;q.m2=Math.min(q.m,s+pg);q.f=Math.max(0,Math.min(q.m-pg,s));q.u=u;return q}
  var ord=function(g){return g.filter(act).sort(function(a,b){return tot(b).s-tot(a).s})};
  var unida=function(g){return g.length>1&&g.some(function(c){return c.una})},per1=function(L){return(L.map(function(c){return c.cuo&&c.cuo.per}).find(Boolean))||"Quincenal"};
  /* reparte: primero lo que le toca a cada cuenta, y lo que sobre baja el saldo en el mismo orden */
  function repartir(L,m){var o=L.map(function(){return 0});L.forEach(function(c,i){var x=Math.min(m,cuota(c).f);o[i]+=x;m-=x});L.forEach(function(c,i){var x=Math.min(m,Math.max(0,tot(c).s-o[i]));o[i]+=x;m-=x});return{o:o,sobra:m}}
  /* partes iguales: ninguna pasa de lo que debe; lo que no cabe en una se reparte entre las otras y no se pierde ni un colón */
  function iguales(L,m){var o=L.map(function(){return 0}),S=L.map(function(c){return tot(c).s});while(m>0){var A=S.map(function(s,i){return i}).filter(function(i){return S[i]-o[i]>0});if(!A.length)break;var p=Math.floor(m/A.length);if(!p){A.slice(0,m).forEach(function(i){o[i]++});break}A.forEach(function(i){var x=Math.min(p,S[i]-o[i]);o[i]+=x;m-=x})}return o}
  var css=".toast{z-index:99500!important}#cjM{position:fixed;inset:0;z-index:99000;background:rgba(10,8,20,.66);display:grid;place-items:center;padding:12px}#cjM[hidden]{display:none}#cjC{background:var(--surface,#fff);color:var(--ink);border-radius:20px;width:min(900px,100%);height:min(92vh,860px);display:flex;flex-direction:column;overflow:hidden}#cjC header{background:linear-gradient(120deg,#3b0f86,#7C3AED);color:#fff;padding:13px 18px;display:flex;align-items:center;gap:10px}#cjC header h2{margin:0;flex:1;min-width:0;color:#fff;font:800 1.2rem var(--display);overflow-wrap:anywhere}#cjC header .btn{background:#fff;color:#5b21b6}"+
    "#cjB{flex:1;overflow:auto;padding:14px 16px;display:flex;flex-direction:column;gap:10px}#cjB input,#cjB select{min-height:46px;box-sizing:border-box;border:1px solid var(--line);border-radius:12px;padding:0 12px;font-size:1rem;background:var(--surface,#fff);color:var(--ink);width:100%}#cjM small{color:var(--muted)}"+
    ".cjp{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid var(--line);background:none;color:var(--ink);border-radius:14px;padding:12px 14px;cursor:pointer;font:inherit}.cjp:hover{border-color:#7C3AED}.cjp span{flex:1;min-width:0;overflow-wrap:anywhere}.cjp small,.cjr small{display:block}.cjp>b{white-space:nowrap}"+
    ".cjt{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cjt div{background:#6D28D9;color:#fff;border-radius:14px;padding:12px 14px}.cjt b{display:block;font:800 1.4rem var(--display)}#cjM .cjt small{color:#e9ddff}"+
    ".cjr{border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,.8fr) minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:center}.cjr>div:first-child{overflow-wrap:anywhere}.cjr label{font-weight:600;font-size:.85rem;color:var(--muted);display:grid;gap:3px}.cjr.ap{border-color:#16a34a;background:rgba(22,163,74,.07)}.cjr .sep{border:0;background:none;color:#6D28D9;font:600 .82rem inherit;padding:4px 0;cursor:pointer;text-decoration:underline}.cjx{font-size:.9rem;color:var(--muted);border:1px dashed var(--line);border-radius:12px;padding:9px 12px}"+
    "#cjF{border-top:1px solid var(--line);padding:12px 16px;display:grid;gap:9px}#cjF[hidden]{display:none}#cjF .l{display:grid;grid-template-columns:1fr 1fr;gap:10px}#cjF label{font-weight:600;font-size:.88rem;display:grid;gap:3px}#cjF input{min-height:46px;box-sizing:border-box;border:1px solid var(--line);border-radius:12px;padding:0 12px;font-size:1.05rem;width:100%;background:var(--surface,#fff);color:var(--ink)}#cjF .btn{min-height:48px}#cjA{font-weight:700}#cjA.mal{color:#b91c1c}#cjA.bien{color:#15803d}"+
    ".cjh{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid var(--line)}#cjM summary{cursor:pointer;font-weight:600}.cjs{color:#6D28D9;padding:9px 0}.cjq{font-weight:600;font-size:.9rem;display:grid;gap:4px;max-width:260px}.cjt small{display:block}"+
    "@media(max-width:640px){.cjr{grid-template-columns:1fr 1fr}.cjr>div:first-child,.cjr:not(.ap)>div:nth-child(2){grid-column:1/-1}.cjr:not(.ap)>div:nth-child(2) small{display:inline;margin-right:6px}.cjt b{font-size:1.15rem}#cjB{padding:12px}}";
  var gid=null,q="",todas=false,modo="",conf="",tm=false,fr=[],ocup=false,hecho=null;/* gid = una cuenta del grupo abierto */
  function pie(v){$("cjF").hidden=!v;if(!v)$("cjF").innerHTML=""}
  function pinta(){hecho=null;gid?persona():lista()}
  function filas(){var k=nor(q).trim(),kt=q.replace(/\D/g,"");return grupos().map(function(g){var a=g.filter(act);return{g:g,a:a,s:a.reduce(function(z,c){return z+tot(c).s},0)}}).filter(function(x){if(!x.a.length)return false;if(k)return x.g.some(function(c){return nor([c.n,c.nc].join(" ")).indexOf(k)>=0||(kt.length>3&&String(c.tel||"").replace(/\D/g,"").indexOf(kt)>=0)});return todas||x.a.length>1}).sort(function(a,b){return b.a.length-a.a.length||b.s-a.s})}
  function lista(){$("cjT").textContent=modo?"🔗 ¿Cuál cuenta es de la misma persona?":"👥 Cuentas juntas";$("cjV").hidden=!modo;pie(false);
    if(!$("cjQ")){$("cjB").innerHTML='<input id="cjQ" type="search" placeholder="Buscar cliente o teléfono" autocomplete="off" aria-label="Buscar cliente o teléfono"><div id="cjL" style="display:grid;gap:8px"></div>';$("cjQ").value=q;$("cjQ").oninput=function(){q=this.value;resul()}}resul()}
  function resul(){var L;
    if(modo){var k=nor(q).trim(),mios=delId(modo).map(function(c){return c.id});L=(D().clientes||[]).filter(function(c){return act(c)&&mios.indexOf(c.id)<0&&k&&(nor([c.n,c.nc].join(" ")).indexOf(k)>=0||String(c.tel||"").replace(/\D/g,"").indexOf(q.replace(/\D/g,"")||"x")>=0)}).slice(0,40);
      $("cjL").innerHTML=L.length?L.map(function(c){return'<button type="button" class="cjp" data-lig="'+e2(c.id)+'"><span><b>'+e2(c.n)+"</b><small>"+e2([c.nc,c.tel].filter(Boolean).join(" · ")||"Sin teléfono")+"</small></span><b>"+din(tot(c).s)+"</b></button>"}).join(""):"<small>"+(k?"No hay otra cuenta con ese nombre que deba.":"Escriba el nombre de la cuenta que falta.")+"</small>";return}
    L=filas();var n=L.length;
    $("cjL").innerHTML=(q?"":"<small>"+n+(todas?" clientes que deben":" clientes con dos o más cuentas")+' · <button type="button" class="btn ghost small" data-cjt>'+(todas?"Ver solo los de varias cuentas":"Ver todos los clientes")+"</button></small>")+
      (n?L.slice(0,150).map(function(x){var f=x.a.reduce(function(z,c){return z+cuota(c).f},0);return'<button type="button" class="cjp" data-per="'+e2(x.a[0].id)+'"><span><b>'+e2(nombre(x.g))+"</b><small>"+(unida(x.g)?"Unida en una sola":x.a.length===1?"1 cuenta":x.a.length+" cuentas")+": "+x.a.slice(0,4).map(function(c){return e2(c.n)}).join(", ")+(x.a.length>4?"…":"")+"</small></span><b>"+din(x.s)+"<small>"+(f?"le toca "+din(f):"")+"</small></b></button>"}).join(""):"<small>Ningún cliente que deba coincide.</small>")}
  function persona(){var g=delId(gid),L=ord(g);if(!L.length&&!g.length){gid=null;return lista()}
    fr=L.map(function(){return 0});tm=false;conf="";if(unida(g)&&L.length)return una(g,L);
    var S=L.reduce(function(z,c){return z+tot(c).s},0),F=L.reduce(function(z,c){return z+cuota(c).f},0),PG=L.reduce(function(z,c){return z+cuota(c).pg},0),sug=L.some(function(c){return!cuota(c).ok&&cuota(c).m});
    $("cjT").textContent=nombre(g);$("cjV").hidden=false;
    var ot=g.filter(function(c){return!act(c)}),nc=ot.filter(function(c){return c.nocob&&tot(c).s>0}),ca=ot.filter(function(c){return tot(c).t>0&&tot(c).s<=0});
    $("cjB").innerHTML='<div class="cjt"><div><small>Debe en '+(L.length===1?"1 cuenta":L.length+" cuentas")+"</small><b>"+din(S)+"</b></div><div><small>Tiene que pagar"+(sug?" (sugerido)":"")+"</small><b>"+din(F)+"</b>"+(PG?"<small>Ya abonó "+din(PG)+"</small>":"")+"</div></div>"+
      (sug?"<small>Donde dice <b>sugerido</b> no hay una cuota puesta: es su último abono. Corríjalo y toque Guardar cuota.</small>":"")+
      L.map(function(c,i){var t=tot(c),Q=cuota(c);return'<div class="cjr" data-i="'+i+'"><div><b>'+e2(c.n)+"</b><small>"+e2(((c.compras||[])[0]||{}).d||"")+"</small><small>"+(Q.u?"Último abono "+din(Q.u.m)+" el "+fec(Q.u.f):(c.abonos||[]).length?"Abonos sin fecha":"Nunca ha abonado")+"</small>"+(g.length>1?'<button type="button" class="sep" data-sep="'+e2(c.id)+'">No es de esta persona</button>':"")+"</div><div><small>Debe</small><b>"+din(t.s)+"</b></div>"+
        '<label>Paga por '+PER[Q.per]+(Q.ok?"":Q.m?" (sugerido)":"")+'<input type="number" min="0" step="1" inputmode="numeric" data-q="'+i+'" data-o="'+(Q.ok?Q.m:"")+'" value="'+(Q.m||"")+'" placeholder="0"></label><label>Abono de hoy<input type="number" min="0" step="1" inputmode="numeric" data-a="'+i+'" placeholder="0"></label></div>'}).join("")+
      (L.length?"":'<div class="cjx">Esta persona no debe nada.</div>')+
      (nc.length?'<div class="cjx">🚫 En No cobrables: '+nc.map(function(c){return e2(c.n)+" ("+din(tot(c).s)+")"}).join(", ")+"</div>":"")+(ca.length?'<div class="cjx">✓ Canceladas: '+ca.map(function(c){return e2(c.n)}).join(", ")+"</div>":"")+
      '<div style="display:flex;gap:8px;flex-wrap:wrap">'+(L.length?btnWa(g):"")+'<button type="button" class="btn ghost" data-cjl>🔗 Agregar una cuenta que falta</button><button type="button" class="btn ghost" id="cjQG" hidden>💾 Guardar cuota</button>'+(L.length>1?'<button type="button" class="btn main" data-cju>Unir en una sola cuenta</button>':"")+"</div>";
    if(!L.length)return pie(false);
    caja(L,F);
    $("cjB").querySelectorAll("[data-a]").forEach(function(x){x.oninput=function(){fr[+x.dataset.a]=N(x.value);if(!tm)$("cjV1").value=fr.reduce(function(a,b){return a+b},0)||"";conf="";aviso()}});
    $("cjB").querySelectorAll("[data-q]").forEach(function(x){x.oninput=function(){$("cjQG").hidden=!cambios(L).length}});
    $("cjQG").hidden=!cambios(L,1).length;aviso()}
  /* cuadro de abajo: cuánto recibió, fecha y forma de pago */
  function caja(L,F){
    $("cjF").innerHTML='<div class="l"><label>Recibí en total ₡<input id="cjV1" type="number" min="1" step="1" inputmode="numeric" placeholder="'+(F||0)+'"></label><label>Fecha<input id="cjD" type="date" value="'+H().today()+'" max="'+H().today()+'"></label></div>'+H().fpChips()+(L.length>1&&!unida(delId(gid))?'<button type="button" class="btn ghost" id="cjI">➗ Dividir en partes iguales</button>':"")+'<div id="cjA" aria-live="polite"></div><button type="button" class="btn main" id="cjG">Aplicar abonos</button>';pie(true);
    $("cjV1").oninput=function(){var m=N(this.value);tm=m>0;var r=repartir(L,m);fr=r.o;L.forEach(function(c,i){var x=$("cjB").querySelector('[data-a="'+i+'"]');if(x)x.value=fr[i]||""});conf="";aviso()};
    $("cjD").onchange=function(){conf="";aviso()};
    if($("cjI"))$("cjI").onclick=function(){var m=N($("cjV1").value);if(!m){aviso("Escriba cuánto recibió.");$("cjV1").focus();return}tm=true;fr=iguales(L,m);L.forEach(function(c,i){var x=$("cjB").querySelector('[data-a="'+i+'"]');if(x)x.value=fr[i]||""});conf="";aviso()};}
  /* ---- cuenta unida: un solo saldo, una sola cuota, un solo abono ---- */
  function una(g,L){
    var S=L.reduce(function(z,c){return z+tot(c).s},0),T=0,PG=0,F=0,Q=0,H1={},per=per1(L);g.forEach(function(c){if(c.nocob)return;T+=tot(c).t;(c.abonos||[]).forEach(function(a){var k=/^2\d{3}-/.test(a.f||"")?a.f:"";H1[k]=(H1[k]||0)+N(a.m)})});
    L.forEach(function(c){var x=cuota(c);F+=x.f;PG+=x.pg;if(x.ok)Q+=x.m});var P=Object.keys(H1).reduce(function(z,k){return z+H1[k]},0),K=Object.keys(H1).sort().reverse(),fila=function(k){return'<div class="cjh"><span>'+(k?fec(k):"Sin fecha")+"</span><b>"+din(H1[k])+"</b></div>"};
    $("cjT").textContent=nombre(g);$("cjV").hidden=false;
    $("cjB").innerHTML='<div class="cjt"><div><small>Debe</small><b>'+din(S)+"</b><small>Compró "+din(T)+" · ha pagado "+din(P)+"</small></div><div><small>Tiene que pagar por "+PER[per]+"</small><b>"+din(F)+"</b>"+(PG?"<small>Ya abonó "+din(PG)+"</small>":"")+"</div></div>"+
      '<label class="cjq">Paga por '+PER[per]+'<input type="number" min="0" step="1" inputmode="numeric" id="cjU" data-o="'+(Q||"")+'" value="'+(Q||"")+'" placeholder="0"></label>'+
      '<details class="cjx"><summary>Cuentas que la forman ('+g.length+")</summary>"+g.map(function(c){return'<div class="cjh"><span><b style="color:var(--ink)">'+e2(c.n)+"</b> · "+e2(((c.compras||[])[0]||{}).d||"")+"</span><b>"+(c.nocob?"No cobrable":tot(c).s>0?din(tot(c).s):"Cancelada")+"</b></div>"}).join("")+"</details>"+
      "<div><b>Abonos hechos</b>"+(K.length?K.slice(0,8).map(fila).join("")+(K.length>8?'<details><summary class="cjs">Ver los '+(K.length-8)+" de antes</summary>"+K.slice(8).map(fila).join("")+"</details>":""):"<br><small>Todavía no ha abonado.</small>")+"</div>"+
      '<div style="display:flex;gap:8px;flex-wrap:wrap">'+btnWa(g)+'<button type="button" class="btn ghost" data-cjl>🔗 Agregar una cuenta que falta</button><button type="button" class="btn ghost" id="cjQG" hidden>💾 Guardar cuota</button><button type="button" class="btn ghost" data-cjd>Volver a separarlas</button></div>';
    caja(L,F);$("cjG").textContent="Aplicar abono";$("cjU").oninput=function(){$("cjQG").hidden=N(this.value)===N(this.dataset.o)};aviso()}
  /* 📲 un solo WhatsApp con el saldo total y el enlace de cada factura que debe. Sin nombre interno ni cuota (el cliente no debe verlos) */
  var telDe=function(g){for(var i=0;i<g.length;i++){var t=H().tels(g[i].tel)[0];if(t)return t}return""},btnWa=function(){return'<button type="button" class="btn ok" data-cjf>📲 Enviar por WhatsApp</button>'};
  async function enviarWa(){if(ocup)return;var id=gid,tel=telDe(delId(id)),w=window.open("about:blank","_blank");ocup=true;
    try{if(ord(delId(id)).some(function(c){return!c.code})){ord(delId(id)).forEach(function(c){if(!c.code)c.code=H().newCode()});await H().saveDraft()}
      if(window.GHPUB&&GHPUB.tok()){H().toast("Guardando las facturas para el cliente…");try{await H().guardarNube(true)}catch(_){}}}catch(_){}
    ocup=false;var g=delId(id),L=ord(g).filter(function(c){return c.code});if(!L.length){if(w)w.close();return H().toast("No se pudo preparar el mensaje")}
    var S=ord(g).reduce(function(z,c){return z+tot(c).s},0),nv=g.find(function(c){return String(c.nc||"").trim()})||L[0],base=location.origin+location.pathname.replace(/[^/]*$/,"")+"factura.html#";
    var txt=H().saludo(nv)+", le saluda "+H().tienda()+".\n"+(L.length===1?"Aquí puede ver su factura:\n":"Aquí puede ver sus facturas:\n")+L.map(function(c){return base+encodeURIComponent(c.code)+"~"+H().fNum(c)}).join("\n")+"\n\nSaldo pendiente"+(L.length>1?" en total":"")+": "+din(S)+H().pieWa();
    var u="https://wa.me/"+(tel?"506"+tel:"")+"?text="+encodeURIComponent(txt);if(w)w.location.href=u;else location.href=u;
    H().toast(tel?"📲 Se abrió WhatsApp: solo falta enviarlo":"📲 No tiene número guardado: escoja el contacto en WhatsApp")}
  function unir(si){var g=delId(gid),id=g.map(function(c){return c.id}),k="g"+Date.now().toString(36);
    guarda(function(){g.forEach(function(c){if(si){c.una=1;if(!c.jun)c.jun=k;if(!c.cuoA)c.cuoA=c.cuo?Object.assign({},c.cuo):{m:0}}else{delete c.una;if(c.cuoA){if(+c.cuoA.m>0)c.cuo=c.cuoA;else delete c.cuo;delete c.cuoA}}})},si?"Ya es una sola cuenta":"Cuentas separadas otra vez, como estaban",function(){return id.every(function(i){return!!cli(i).una===!!si})})}
  /* la cuota de la cuenta unida se reparte por dentro, así Pagos por quincena suma lo mismo */
  function cuotaUna(){var L=ord(delId(gid)),m=N($("cjU").value),per=per1(L),B=L.map(function(c){return c.cuo&&+c.cuo.m>0?+c.cuo.m:0}),b=B.reduce(function(a,x){return a+x},0);if(!b){B=L.map(function(c){return tot(c).s});b=B.reduce(function(a,x){return a+x},0)}
    var o=B.map(function(x){return Math.floor(m*x/b)});o[0]+=m-o.reduce(function(a,x){return a+x},0);var id=L.map(function(c){return c.id});
    guarda(function(){L.forEach(function(c,i){if(!c.cuoA)c.cuoA=c.cuo?Object.assign({},c.cuo):{m:0};if(o[i]>0)c.cuo=Object.assign({},c.cuo,{m:o[i],per:per});else delete c.cuo})},"✅ Cuota guardada",function(){return id.every(function(y,i){var c=cli(y);return N(c.cuo&&c.cuo.m)===o[i]})})}
  /* cuotas escritas que no son las guardadas (las sugeridas solo cuentan si las tocó, o al principio para ofrecer guardarlas) */
  function cambios(L){return[].slice.call($("cjB").querySelectorAll("[data-q]")).filter(function(x){return N(x.value)!==N(x.dataset.o)}).map(function(x){return{c:L[+x.dataset.q],m:N(x.value)}})}
  function aviso(t){var A=$("cjA"),L=ord(delId(gid)),m=N($("cjV1").value),s=fr.reduce(function(a,b){return a+b},0),F=L.reduce(function(z,c){return z+cuota(c).f},0),mx=L.findIndex(function(c,i){return fr[i]>tot(c).s});var U=unida(delId(gid));$("cjG").textContent=conf?"Sí, aplicar":U?"Aplicar abono":"Aplicar abonos";
    A.className="mal";if(t){A.textContent=t;return false}
    if(!m){A.className="";A.textContent="";return false}
    if(fr.some(function(x){return x<0})){A.textContent="Un abono no puede ser menos de cero.";return false}
    if(mx>=0){A.textContent=L[mx].n+" solo debe "+din(tot(L[mx]).s)+".";return false}
    if(s<m){var S=L.reduce(function(z,c){return z+tot(c).s},0);A.textContent=m>S?"Es más de lo que debe ("+din(S)+").":"Falta repartir "+din(m-s)+".";return false}
    if(s>m){A.textContent="Repartió "+din(s-m)+" de más.";return false}
    A.className="bien";if(U){var S1=L.reduce(function(z,c){return z+tot(c).s},0);A.textContent="Debe "+din(S1)+" − "+din(m)+" = le queda "+din(S1-m);return true}A.textContent=F>m?"Repartido. Le faltan "+din(F-m)+" para completar lo que le toca.":"✓ Repartido completo.";return true}
  async function aplicar(){if(ocup||!aviso()){if(!N($("cjV1").value)){aviso("Escriba cuánto recibió.");$("cjV1").focus()}return}
    var L=ord(delId(gid)),f=$("cjD").value,h=H().today();if(!f)return aviso("Escriba la fecha.");if(f>h)return aviso("La fecha no puede ser del futuro.");
    var P=L.map(function(c,i){return{id:c.id,c:c,m:fr[i],n:(c.abonos||[]).length,s:tot(c).s}}).filter(function(x){return x.m>0}),rep=P.filter(function(x){return(x.c.abonos||[]).some(function(a){return a.f===f&&N(a.m)===x.m})});
    if(rep.length&&!conf){conf=1;aviso(unida(delId(gid))?"⚠ Ya hay un abono igual con esa fecha. ¿Es otro?":"⚠ Ya hay un abono igual con esa fecha en "+rep.map(function(x){return x.c.n}).join(", ")+". ¿Es otro?");return}
    ocup=true;$("cjG").disabled=true;var fp=H().fp(),M=$("cjM");
    P.forEach(function(x){(x.c.abonos=x.c.abonos||[]).push({f:f,m:x.m,d:"",fp:fp})});
    /* se guardan todos juntos: una sola clave, y si la cancela no queda ninguno */
    try{await H().saveDraft()}catch(_){}
    ocup=false;var ok=P.every(function(x){var c=D().clientes.find(function(z){return z.id===x.id});return c&&(c.abonos||[]).length>x.n});
    try{H().renderList();H().renderEditor()}catch(_){}
    if(!ok){var v=P.map(function(x){return[x.id,x.m]}),t=$("cjV1").value;persona();$("cjV1").value=t;$("cjD").value=f;tm=true;ord(delId(gid)).forEach(function(c,i){var z=v.find(function(y){return y[0]===c.id});fr[i]=z?z[1]:0;var q1=$("cjB").querySelector('[data-a="'+i+'"]');if(q1)q1.value=fr[i]||""});aviso("No se aplicó nada.");return}
    listo(P.map(function(x){return{id:x.id,n:x.c.n,m:x.m,a:x.s,d:x.s-x.m,i:x.n}}),f)}
  function listo(P,f){var C=function(id){return D().clientes.find(function(z){return z.id===id})},g=delId(P[0].id),T=P.reduce(function(a,x){return a+x.m},0),S=g.filter(act).reduce(function(a,c){return a+tot(c).s},0),tel="";g.forEach(function(c){if(!tel)tel=H().tels(c.tel)[0]||""});
    hecho={P:P,tel:tel,f:f};pie(false);
    var nom=String((g.find(function(c){return String(c.nc||"").trim()})||{}).nc||"").trim().split(/\s+/)[0]||"";
    /* al cliente nunca le va el nombre interno de la cuenta: solo el artículo */
    hecho.txt="Hola"+(nom?" "+nom.charAt(0).toUpperCase()+nom.slice(1).toLowerCase():"")+", gracias por su abono de "+din(T)+" del "+fec(f)+" en DALACELL STORE.\n\n"+(unida(g)?"":P.map(function(x,i){var d=String(((C(x.id).compras||[])[0]||{}).d||"").trim();return"• "+(d&&d!=="Compra"?d.slice(0,50):"Cuenta "+(i+1))+": "+din(x.m)+(x.d>0?", le queda "+din(x.d):", cancelada")}).join("\n")+"\n\n")+(unida(g)?"Su saldo: ":"Saldo total: ")+din(S);
    $("cjB").innerHTML='<div class="cjt"><div><small>Abono aplicado</small><b>'+din(T)+"</b></div><div><small>Ahora debe en total</small><b>"+din(S)+"</b></div></div>"+(unida(g)?[]:P).map(function(x){return'<div class="cjr ap"><div><b>'+e2(x.n)+"</b></div><div><small>Debía</small><b>"+din(x.a)+"</b></div><div><small>Abonó</small><b>"+din(x.m)+"</b></div><div><small>Debe ahora</small><b style='color:#15803d'>"+(x.d>0?din(x.d):"Cancelada")+"</b></div></div>"}).join("")+
      '<div style="display:flex;gap:8px;flex-wrap:wrap">'+(tel?'<button type="button" class="btn ok" data-cjw>📲 Mandar un solo recibo por WhatsApp</button>':"")+'<button type="button" class="btn ghost" data-cjo>Listo</button></div>';$("cjB").scrollTop=0}
  async function recibo(){var h=hecho;if(!h)return;window.open("https://wa.me/506"+h.tel+"?text="+encodeURIComponent(h.txt),"_blank");
    var d=D(),K=h.P.map(function(x){var c=d.clientes.find(function(z){return z.id===x.id});return H().aKey(c,c.abonos[x.i],x.i)}).filter(function(k){return(d.enviados||[]).indexOf(k)<0});if(K.length){d.enviados=(d.enviados||[]).concat(K);try{await H().saveDraft()}catch(_){}}
    H().toast("📲 Se abrió WhatsApp con el recibo: solo falta enviarlo");pinta()}
  async function guarda(fn,bien,si){fn();try{await H().saveDraft()}catch(_){}if(si())H().toast(bien);try{H().renderList();H().renderEditor()}catch(_){}pinta()}
  var cli=function(id){return D().clientes.find(function(c){return c.id===id})};
  function cuotas(){var X=cambios(ord(delId(gid)));if(!X.length)return;var id=X.map(function(x){return[x.c.id,x.m]});
    guarda(function(){X.forEach(function(x){if(x.m>0)x.c.cuo=Object.assign({},x.c.cuo,{m:x.m,per:(x.c.cuo&&x.c.cuo.per)||"Quincenal"});else delete x.c.cuo})},"✅ Cuota guardada",function(){return id.every(function(y){var c=cli(y[0]);return N(c.cuo&&c.cuo.m)===y[1]})})}
  function ligar(id){var A=delId(modo),B=cli(id),g="g"+Date.now().toString(36);modo="";q="";guarda(function(){var u=unida(A);A.concat([B]).forEach(function(c){c.jun=g;if(u){c.una=1;if(!c.cuoA)c.cuoA=c.cuo?Object.assign({},c.cuo):{m:0}}})},"🔗 Cuenta agregada a esta persona",function(){return cli(id).jun===g})}
  function separar(id){var o=delId(gid).filter(function(c){return c.id!==id}),r=ord(o)[0]||o[0];if(gid===id&&r)gid=r.id;guarda(function(){cli(id).jun="solo:"+id},"Cuenta separada: ahora sale aparte",function(){return/^solo/.test(cli(id).jun||"")})}
  function abrir(id){if(!D()||!D().clientes)return;var M=$("cjM");if(!M){var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);M=document.createElement("div");M.id="cjM";
      M.innerHTML='<div id="cjC" role="dialog" aria-modal="true" aria-labelledby="cjT"><header><button type="button" class="btn small" id="cjV" aria-label="Volver a la lista">←</button><h2 id="cjT"></h2><button type="button" class="btn small" id="cjX">Cerrar</button></header><div id="cjB"></div><div id="cjF" hidden></div></div>';document.body.appendChild(M);
      M.addEventListener("click",function(e){var t=e.target.closest("button");if(e.target===M||(t&&t.id==="cjX")){if(!ocup)M.hidden=true;return}if(!t||ocup)return;var d=t.dataset;
        if(t.id==="cjV"){if(modo){gid=modo;modo="";q=""}else gid=null;$("cjB").innerHTML="";pinta()}
        else if(d.per){gid=d.per;pinta();$("cjB").scrollTop=0}else if("cju"in d||"cjd"in d){if(!d.armed){var tx=t.textContent;d.armed=1;t.textContent="¿Seguro? Toque otra vez";setTimeout(function(){if(t.isConnected){delete d.armed;t.textContent=tx}},3500)}else unir("cju"in d)}else if("cjt"in d){todas=!todas;resul()}else if("cjl"in d){modo=gid;gid=null;q="";$("cjB").innerHTML="";lista();$("cjQ").focus()}
        else if(d.lig){gid=modo;ligar(d.lig)}else if(d.sep){if(!d.armed){d.armed=1;t.textContent="¿Seguro? Toque otra vez para separarla";setTimeout(function(){if(t.isConnected){delete d.armed;t.textContent="No es de esta persona"}},3500)}else separar(d.sep)}
        else if(t.id==="cjG")aplicar();else if(t.id==="cjQG")($("cjU")?cuotaUna:cuotas)();else if("cjw"in d)recibo();else if("cjf"in d)enviarWa();else if("cjo"in d)pinta()});
      addEventListener("keydown",function(e){if(e.key==="Escape"&&!M.hidden&&!ocup)M.hidden=true})}
    gid=id||null;modo="";q="";todas=false;$("cjB").innerHTML="";M.hidden=false;pinta();if(!id&&matchMedia("(min-width:700px)").matches)$("cjQ").focus()}
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-juntas]");if(!b)return;e.preventDefault();e.stopPropagation();var a=$("aboM");if(a)a.hidden=true;abrir(b.dataset.juntas)},true);
  window.CUENTAS_JUNTAS={abrir:abrir,cuantas:function(id){return delId(id).filter(act).length}};
})();
