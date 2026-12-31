/* DALACELL STORE · Panel → 💻 Computadoras: a cuáles compus se les da permiso de abrir el programa de Windows (escritorio/).
   La lista es descargas/compus.json {c:[{h,f,k}]}: h = huella del código, k = huella de código + clave (público, por eso sin códigos, claves ni nombres). La clave se da aquí y en esa compu se escribe una sola vez. El nombre va en apps_uso.apodo (solo el dueño).
   Dar o quitar pide la clave del dueño y se guarda con su GitHub. © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  var caja=document.getElementById("cpuBox");if(!caja)return;
  var A=window.DLX_APPS_API,F="descargas/compus.json",U="https://api.github.com/repos/tiendadalacell/tiendadalacell.github.io/contents/"+F,APP="com.dalacell.windows";
  var $=function(i){return document.getElementById(i)},esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";"})};
  var tok=function(){try{return localStorage.getItem("dalacell-gh-token")||""}catch(_){return""}},HD=function(t){return Object.assign({"X-GitHub-Api-Version":"2022-11-28",Accept:"application/vnd.github+json"},t?{Authorization:"Bearer "+t}:{})};
  var lim=function(c){return String(c||"").toUpperCase().replace(/[^0-9A-Z]/g,"").replace(/O/g,"0").replace(/[IL]/g,"1")},cod=function(c){c=lim(c);return c.slice(0,4)+"-"+c.slice(4,8)+"-"+c.slice(8)};
  async function huella(c){var b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("dalacell-permiso:"+lim(c)));return[].map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,"0")}).join("")}
  async function huellaClave(c,k){var b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("dalacell-clave:"+lim(c)+":"+lim(k)));return[].map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,"0")}).join("")}
  function nueva(){var A="23456789ABCDEFGHJKMNPQRSTVWXYZ",s="",u=new Uint8Array(1);while(s.length<8){crypto.getRandomValues(u);if(u[0]<240)s+=A[u[0]%30]}return s.slice(0,4)+"-"+s.slice(4)}
  /* las claves dadas quedan solo en este aparato, para volver a verlas */
  var KS="dalacell-compu-claves",claves=function(){try{return JSON.parse(localStorage.getItem(KS)||"{}")||{}}catch(_){return{}}},pon=function(h,k){var m=claves();if(k)m[h]=k;else delete m[h];try{localStorage.setItem(KS,JSON.stringify(m))}catch(_){}};
  function verClave(h){var k=claves()[h];return k?'<div class="ck"><small>Clave de esta computadora</small><b>'+esc(k)+'</b></div><a class="hb wa" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent("Su clave para DALACELL STORE es: "+k+"\nSirve solo en esa computadora y se escribe una sola vez.")+'">Enviar por WhatsApp</a>':""}
  var fec=function(t){return t?new Date(t).toLocaleString("es-CR",{timeZone:"America/Costa_Rica",day:"2-digit",month:"2-digit",year:"numeric",hour:"numeric",minute:"2-digit"}):""};
  var st=document.createElement("style");st.textContent="#cpuBox{display:grid;gap:12px}#cpuBox .cp{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border:1px solid var(--l);border-radius:14px;padding:12px}#cpuBox .cp>div{flex:1;min-width:200px;overflow-wrap:anywhere}#cpuBox .cp.nu{border:2px solid #f59e0b}#cpuBox small{color:var(--m);display:block}#cpuBox .r{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#cpuBox input{min-height:44px;border:1px solid var(--l);border-radius:12px;padding:0 12px;font:inherit;background:var(--s);color:var(--i);min-width:0;flex:1 1 170px}#cpuBox .hb{color:var(--i);background:var(--s);border:1px solid var(--l)}#cpuBox .hb.si{background:#16a34a;border-color:#16a34a;color:#fff}#cpuBox .hb.no{color:#C2361F}#cpuBox .cp .ck{flex:1 1 100%}#cpuBox .ck b{font:800 1.7rem ui-monospace,Consolas,monospace;letter-spacing:.08em}#cpuBox .hb.wa{background:#15803d;border-color:#15803d;color:#fff;text-decoration:none}#cpuBox h3{margin:4px 0 0;font-size:1rem}";document.head.appendChild(st);
  var L=[],V=[],nube="",ocup=false,P=null;
  /* vino de un enlace de WhatsApp o correo (panel.html?compu=…): se muestra aparte para confirmarlo. Vale 1 hora */
  try{P=JSON.parse(localStorage.getItem("dalacell-compu-pide")||"null");if(P&&!(Date.now()-P.t<36e5&&lim(P.c).length===10))P=null}catch(_){P=null}
  if(P&&!location.hash)try{history.replaceState(null,"","#computadoras")}catch(_){} /* viene de poner la contraseña */
  function fin(){P=null;try{localStorage.removeItem("dalacell-compu-pide")}catch(_){}}
  function pide(){if(!P)return"";return'<div class="cp nu"><div><b>¿Le da la clave a esta computadora?</b><small>Código '+cod(P.c)+(P.n?" · "+esc(P.n):"")+'</small><small>Revise que sea el código que sale en esa pantalla.</small></div><input data-nm="'+cod(P.c)+'" maxlength="40" value="'+esc(P.n)+'" aria-label="Nombre de la computadora"><button type="button" class="hb si" data-d="'+cod(P.c)+'">Dar la clave</button><button type="button" class="hb" data-x="1">No</button></div>'}
  async function lista(){try{var r=await fetch(U+"?ref=main&_="+Date.now(),{headers:HD(tok()),cache:"no-store"});if(r.ok){var j=await r.json();return{c:(JSON.parse(atob(j.content.replace(/\s/g,"")))||{}).c||[],sha:j.sha}}if(r.status===404)return{c:[]}}catch(_){}
    var p=await fetch(F+"?_="+Date.now(),{cache:"no-store"});if(!p.ok)throw new Error("lista");return{c:(await p.json()).c||[],vieja:1}}
  async function cargar(){if(ocup)return;try{L=(await lista()).c;nube="";try{V=await A.api("/rest/v1/apps_uso?select=disp,modelo,apodo,primero,ultimo&app=eq."+APP+"&order=ultimo.desc&limit=200")||[]}catch(e){V=[];nube=e.sesion?"sesion":"no"}
      for(var i=0;i<V.length;i++){V[i].c=cod(V[i].disp.replace(/^compu-/,""));V[i].h=await huella(V[i].c)}pinta()}catch(_){$("cpuL").innerHTML="<p>No se pudo revisar. Vea el internet y toque Actualizar.</p>"}}
  function fila(v,si,x){return'<div class="cp'+(si?"":" nu")+'"><div><b>'+esc(v?v.apodo||v.modelo||"Computadora":"Computadora con permiso")+"</b><small>"+(v?"Código "+v.c+(v.apodo&&v.modelo?" · "+esc(v.modelo):"")+" · último uso "+fec(v.ultimo):"Permiso desde "+esc((x.f||"").split("-").reverse().join("/")))+"</small></div>"+(si?verClave(x.h)+'<button type="button" class="hb no" data-q="'+(v?v.h:x.h)+'">Quitar permiso</button>':'<input data-nm="'+v.c+'" maxlength="40" placeholder="Póngale nombre (ej. la Dell)" aria-label="Nombre de la computadora"><button type="button" class="hb si" data-d="'+v.c+'">Dar la clave</button>')+"</div>"}
  function pinta(){var con=L.map(function(x){return{x:x,v:V.find(function(v){return v.h===x.h})}}),pen=V.filter(function(v){return!(P&&v.c===cod(P.c))&&!L.some(function(x){return x.h===v.h})&&Date.now()-new Date(v.ultimo)<7*864e5}),esc0={};
    [].forEach.call(caja.querySelectorAll("[data-nm]"),function(i){esc0[i.dataset.nm]=i.value});
    $("cpuL").innerHTML=pide()+(nube?'<p>Para ver aquí las computadoras que piden permiso'+(nube==="sesion"?", entre a la nube con su correo de dueño en la sección Apps":" hace falta la nube")+". Mientras tanto puede darlo escribiendo el código.</p>":"")+(pen.length?"<h3>Piden la clave ("+pen.length+")</h3>"+pen.map(function(v){return fila(v,0)}).join(""):"")+"<h3>Con permiso ("+con.length+")</h3>"+(con.map(function(k){return fila(k.v,1,k.x)}).join("")||"<p>Todavía no hay ninguna.</p>");
    [].forEach.call(caja.querySelectorAll("[data-nm]"),function(i){if(esc0[i.dataset.nm])i.value=esc0[i.dataset.nm]})}
  var di=function(t){$("cpuM").textContent=t};
  async function guardar(cambia,que){var t=tok();if(!t){di("Primero conecte GitHub: entre a Clientes y saldos y toque 💾 Guardar una vez. Después vuelva aquí.");return false}
    if(ocup||!(await window.__panelClave(que+" Escriba su clave de dueño.")))return false;ocup=true;di("Guardando…");
    try{for(var n=0;n<2;n++){var a=await lista();if(a.vieja)throw 0;var c=cambia(a.c.slice()),w=await fetch(U,{method:"PUT",headers:Object.assign(HD(t),{"Content-Type":"application/json"}),body:JSON.stringify({message:"Computadoras con permiso",content:btoa(JSON.stringify({c:c})+"\n"),branch:"main",sha:a.sha})});
        if(w.ok){L=c;return true}if(w.status!==409&&w.status!==422)throw w.status}throw 409}
    catch(e){di(e===401?"El permiso de GitHub se venció. Conéctelo de nuevo en Clientes y saldos → 💾 Guardar.":"No se pudo guardar. Revise el internet e intente de nuevo.");return false}finally{ocup=false}}
  async function dar(c,nom){c=cod(c);if(lim(c).length!==10){di("El código tiene 10 letras o números, por ejemplo K7F3-92QD-4M.");return false}
    var h=await huella(c);if(L.some(function(x){return x.h===h})){if(P){fin();pinta()}di("Esa computadora ya tiene permiso. Para darle otra clave, primero toque Quitar permiso.");return false}var k=nueva(),hk=await huellaClave(c,k);
    if(!(await guardar(function(l){return l.filter(function(x){return x.h!==h}).concat([{h:h,f:new Date().toLocaleDateString("en-CA",{timeZone:"America/Costa_Rica"}),k:hk}])},"Va a dar la clave a la computadora "+c+".")))return false;pon(h,k);
    if(nom)try{await A.api("/rest/v1/apps_uso?disp=eq.compu-"+lim(c),{method:"PATCH",body:JSON.stringify({apodo:nom.slice(0,40)})})}catch(_){}
    if(P&&cod(P.c)===c)fin();await cargar();di("✅ La clave de "+(nom||c)+" es "+k+". Escríbala allá o envíela por WhatsApp.");return true}
  caja.addEventListener("click",async function(e){var b=e.target.closest("button");if(!b)return;
    if(b.id==="cpuR"){di("");cargar()}
    else if(b.dataset.x){fin();pinta();di("No se le dio la clave.")}
    else if(b.id==="cpuG"){if(await dar($("cpuC").value,$("cpuN").value.trim())){$("cpuC").value="";$("cpuN").value=""}}
    else if(b.dataset.d)dar(b.dataset.d,caja.querySelector('[data-nm="'+b.dataset.d+'"]').value.trim());
    else if(b.dataset.q){if(!b.dataset.s){b.dataset.s=1;b.textContent="¿Seguro? Toque otra vez";setTimeout(function(){if(b.isConnected){delete b.dataset.s;b.textContent="Quitar permiso"}},4000);return}
      var h=b.dataset.q;if(await guardar(function(l){return l.filter(function(x){return x.h!==h})},"Va a quitar el permiso de una computadora.")){pon(h);di("Permiso quitado. Si está abierta, se cierra en unos 10 minutos.");cargar()}}});
  fetch("descargas/escritorio.json?_="+Date.now(),{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(v){if(v&&/^https:\/\/github\.com\/tiendadalacell\//.test(v.url)){$("cpuB").href=v.url;$("cpuB").hidden=false}}).catch(function(){});
  var ab=false;setInterval(function(){var v=!caja.hidden&&caja.offsetParent!==null;if(v&&!ab)cargar();ab=v},700);setInterval(function(){if(ab&&!document.hidden)cargar()},60000);
})();
