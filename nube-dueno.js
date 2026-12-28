// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// ☁️ Nube del dueño: guarda en la base de datos (Supabase, solo el dueño la ve)
// las ventas del Excel, los gastos, los proveedores y el permiso de GitHub (así no lo pide en cada aparato).
(function(){
  var C=window.SUPA||{};if(!C.url||!C.key)return;
  var ADM=String(C.admin||"brianyzaack@gmail.com").toLowerCase();
  var REF=(/https:\/\/([^.]+)\./.exec(C.url)||[])[1],SKEY="sb-"+REF+"-auth-token";
  var CLAVES=["dalacell-ventas-excel","dalacell-gastos","dalacell-proveedores","dalacell-revendedores","dalacell-gh-token"];
  var ls={get:function(k){try{return localStorage.getItem(k)}catch(_){return null}},
          set:function(k,v){window.__sinReg=1;/* lo que baja de la nube no lo hizo este aparato */try{(window.__lsOrig||Storage.prototype.setItem).call(localStorage,k,v)}catch(_){}window.__sinReg=0},
          del:function(k){try{localStorage.removeItem(k)}catch(_){}}};
  if(window.SUB||ls.get("dalacell-sub-rec"))return;
  try{if(sessionStorage.getItem("dalacell-sub"))return}catch(_){}

  function ses(){try{return JSON.parse(ls.get(SKEY)||"null")}catch(_){return null}}
  async function token(){var s=ses();if(!s||!s.access_token)return null;
    if(String((s.user||{}).email||"").toLowerCase()!==ADM)return null;
    if(s.expires_at&&s.expires_at*1000<Date.now()+60000){
      if(!s.refresh_token)return null;
      try{var r=await fetch(C.url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:s.refresh_token})});
        if(!r.ok)return null;var n=await r.json();n.expires_at=n.expires_at||Math.floor(Date.now()/1000)+(n.expires_in||3600);ls.set(SKEY,JSON.stringify(n));s=n}catch(_){throw new TypeError("Failed to fetch")/* sin internet: no es que falte entrar */}}
    return s.access_token}
  async function api(path,opt){var t=await token();if(!t)throw new Error("sesion");opt=opt||{};
    var r=await fetch(C.url+path,Object.assign({},opt,{headers:Object.assign({apikey:C.key,Authorization:"Bearer "+t,"Content-Type":"application/json"},opt.headers||{})}));
    if(!r.ok){var e=new Error(await r.text());e.st=r.status;throw e}return r.status===204?null:r.json().catch(function(){return null})}

  // huella para saber qué cambió
  function huella(v){v=v||"";var h=0;for(var i=0;i<v.length;i++){h=(h*31+v.charCodeAt(i))|0}return v.length+":"+h}
  var subido={};try{subido=JSON.parse(ls.get("dalacell-nube-huellas")||"{}")||{}}catch(_){}
  function guardarHuellas(){ls.set("dalacell-nube-huellas",JSON.stringify(subido))}

  var estado="",falta=false,malo=false,ultErr="";
  function pinta(){var b=document.getElementById("nubeChip");if(!b){b=document.createElement("button");b.id="nubeChip";b.type="button";
      b.style.cssText="position:fixed;left:10px;z-index:9990;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:#1c1528;color:#fff;font-size:16px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;opacity:.85;box-shadow:0 2px 8px rgba(0,0,0,.3);bottom:calc(10px + env(safe-area-inset-bottom,0px))";b.innerHTML='☁️<i style="position:absolute;right:1px;top:1px;width:10px;height:10px;border-radius:50%;border:2px solid #1c1528"></i>';
      b.onclick=function(){if(falta)entrar();else if(malo&&/NUBE_DUENO/.test(estado))alert("Falta activar la nube una sola vez:\n\n1. Entre a supabase.com con brianyzaack@gmail.com\n2. Abra su proyecto → SQL Editor → New query\n3. Pegue todo el archivo NUBE_DUENO.sql y toque Run\n4. Vuelva aquí y toque este botón.");else if(malo)alert("Detalle del error de la nube:\n\n"+ultErr.slice(0,400));else sync(true)};document.body.appendChild(b)}
    var am=falta||/⚠️/.test(estado);b.querySelector("i").style.background=am?"#F59E0B":"#22c55e";
    b.title=b.ariaLabel=falta?"Nube: toque para entrar (así no se pierde nada)":estado||"Guardado en la nube";
    try{dispatchEvent(new CustomEvent("nube-dueno",{detail:est()}))}catch(_){}}
  function est(){return{falta:falta,malo:malo,ok:!falta&&!malo&&/Guardado/.test(estado),estado:estado}}

  /* Dos aparatos cambiaron lo mismo (uno sin internet): se juntan las dos listas en vez de que una borre la otra.
     B = lo último igual en los dos, L = este aparato, R = la nube */
  var BK="dalacell-nube-base:";
  function llaveDe(x){return x&&typeof x==="object"?(x.id!=null?"i:"+x.id:x.n!=null?"n:"+String(x.n).toUpperCase():"j:"+JSON.stringify(x)):"v:"+JSON.stringify(x)}
  function juntar(B,L,R){var j=JSON.stringify;if(j(L)===j(R)||j(R)===j(B))return L;if(j(L)===j(B))return R;
    if(Array.isArray(L)&&Array.isArray(R)){var m=function(a){var o=new Map();(Array.isArray(a)?a:[]).forEach(function(x){o.set(llaveDe(x),x)});return o},b=m(B),l=m(L),r=m(R),out=[];
      L.forEach(function(x){var k=llaveDe(x);if(r.has(k))out.push(b.has(k)||j(x)!==j(r.get(k))?juntar(b.get(k),x,r.get(k)):x);else if(!b.has(k)||j(b.get(k))!==j(x))out.push(x)});
      R.forEach(function(x){var k=llaveDe(x);if(!l.has(k)&&(!b.has(k)||j(b.get(k))!==j(x)))out.push(x)});return out}
    if(L&&R&&typeof L==="object"&&typeof R==="object"&&!Array.isArray(L)&&!Array.isArray(R)){var o={};Object.keys(R).concat(Object.keys(L)).forEach(function(k){if(k in o)return;var x=B&&typeof B==="object"?B[k]:undefined;
        if(!(k in L)){if(x===undefined||j(x)!==j(R[k]))o[k]=R[k];return}if(!(k in R)){if(x===undefined||j(x)!==j(L[k]))o[k]=L[k];return}o[k]=juntar(x,L[k],R[k])});return o}
    return L}
  /* Solo si sobra espacio en el aparato: nunca le quita lugar a los datos */
  function baseSet(k,v){if(k==="dalacell-gh-token")return;try{var n=v.length;for(var i=0;i<localStorage.length;i++){var q=localStorage.key(i);if(q!==BK+k)n+=q.length+(localStorage.getItem(q)||"").length}
      if(n>3200000){localStorage.removeItem(BK+k);return}(window.__lsOrig||Storage.prototype.setItem).call(localStorage,BK+k,v)}catch(_){}}

  // 1) traer de la nube lo que falta o es más nuevo
  async function traer(){var L=await api("/rest/v1/nube_dueno?select=clave,valor,act&clave=in.("+CLAVES.map(encodeURIComponent).join(",")+")");var cambio=false;
    (L||[]).forEach(function(x){if(CLAVES.indexOf(x.clave)<0||x.valor==null)return;var loc=ls.get(x.clave),hl=huella(loc),hr=huella(x.valor);
      var ultLocal=+ls.get("dalacell-nube-t:"+x.clave)||0,tRem=Date.parse(x.act)||0;
      if(hl===hr){subido[x.clave]=hr;if(huella(ls.get(BK+x.clave))!==hr)baseSet(x.clave,x.valor);return}
      if(loc&&x.clave!=="dalacell-gh-token"&&subido[x.clave]&&subido[x.clave]!==hl&&subido[x.clave]!==hr){try{var bt=ls.get(BK+x.clave);if(bt&&huella(bt)!==subido[x.clave])bt=null;
        var z=JSON.stringify(juntar(bt?JSON.parse(bt):null,JSON.parse(loc),JSON.parse(x.valor)));ls.set(x.clave,z);baseSet(x.clave,x.valor);subido[x.clave]=hr;try{dispatchEvent(new CustomEvent("nube-mezcla",{detail:x.clave}))}catch(_){}return}catch(_){}}
      if(!loc||loc==="null"||loc==="[]"||tRem>ultLocal&&subido[x.clave]===hl){ls.set(x.clave,x.valor);ls.set("dalacell-nube-t:"+x.clave,String(tRem));subido[x.clave]=hr;baseSet(x.clave,x.valor);cambio=true}});
    guardarHuellas();return cambio}
  // 2) subir lo que cambió aquí
  async function subir(){var rows=[];CLAVES.forEach(function(k){var v=ls.get(k);if(v==null||v==="")return;var h=huella(v);if(subido[k]!==h)rows.push({clave:k,valor:v,act:new Date().toISOString(),_h:h})});
    if(!rows.length)return 0;
    await api("/rest/v1/nube_dueno",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(rows.map(function(r){return{clave:r.clave,valor:r.valor,act:r.act}}))});
    rows.forEach(function(r){subido[r.clave]=r._h;baseSet(r.clave,r.valor);ls.set("dalacell-nube-t:"+r.clave,String(Date.parse(r.act)))});guardarHuellas();return rows.length}

  // 3) a qué proveedor va cada producto (sale de Clientes y saldos): se sube para que el chat lo tenga en cualquier aparato
  async function subirProv(){var D=null;try{D=window.__acDB&&window.__acDB()}catch(_){}var m=D&&D.prodProv;if(!m||!Object.keys(m).length)return;
    var k="dalacell-prodprov",h=huella(JSON.stringify(m));if(subido[k]===h)return;
    var L=await api("/rest/v1/nube_dueno?select=valor&clave=eq."+k),r={};try{r=JSON.parse(((L||[])[0]||{}).valor||"{}")||{}}catch(_){}
    await api("/rest/v1/nube_dueno",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify([{clave:k,valor:JSON.stringify(Object.assign(r,m)),act:new Date().toISOString()}])});
    subido[k]=h;guardarHuellas()}

  var corriendo=false;
  async function sync(aviso){if(corriendo)return;corriendo=true;
    try{if(!(await token())){falta=true;pinta();return}falta=false;malo=false;
      var cambio=await traer();
      if(cambio){var k="dalacell-nube-recarga";try{if(!sessionStorage.getItem(k)){sessionStorage.setItem(k,"1");location.reload();return}}catch(_){}}
      var n=await subir();await subirProv();estado="☁️ Guardado en la nube";pinta();
      if(aviso)alert(n?"☁️ Listo: se guardaron "+n+" cosas en la nube.":"☁️ Todo ya estaba guardado en la nube.")}
    catch(e){var m=String(e&&e.message||"");ultErr=m;
      if(e instanceof TypeError||/Failed to fetch|NetworkError|Load failed/i.test(m)){estado=navigator.onLine===false?"⚠️ Sin internet: se guarda al volver":"⚠️ No se pudo conectar a la nube"}
      else if(m==="sesion"||e.st===401||/jwt|token/i.test(m)){falta=true;try{localStorage.removeItem(SKEY)}catch(_){}}
      else if(e.st===404||/PGRST205|does not exist|relation|schema cache|could not find/i.test(m)){estado="⚠️ Falta activar la nube (NUBE_DUENO.sql)";malo=true}
      else{estado="⚠️ La nube dio un error (toque aquí)";malo=true}pinta()}
    finally{corriendo=false}}

  function entrar(){var d=document.createElement("div");d.style.cssText="position:fixed;inset:0;background:rgba(10,20,40,.6);z-index:99999;display:grid;place-items:center;padding:16px";
    d.innerHTML='<form style="background:#fff;color:#141A24;border-radius:18px;padding:20px;width:min(400px,100%);font:400 15px system-ui;display:grid;gap:10px"><h3 style="margin:0">☁️ Entrar a la nube</h3><p style="margin:0;color:#4B5563">Una sola vez en este aparato. Es la cuenta de <b>Mi cuenta</b> con su correo de dueño. Así se guardan solas las ventas, los gastos y los proveedores.</p>'+
      '<input type="email" value="'+ADM+'" autocomplete="username" style="padding:12px;border:1px solid #DDE3EA;border-radius:12px;font-size:1rem"><input type="password" placeholder="Contraseña de Mi cuenta" autocomplete="current-password" style="padding:12px;border:1px solid #DDE3EA;border-radius:12px;font-size:1rem">'+
      '<p class="e" style="color:#C2361F;font-weight:700;margin:0" hidden></p><div style="display:flex;gap:8px"><button type="button" style="flex:1;border:0;border-radius:12px;padding:12px;font-weight:700">Después</button><button style="flex:1;border:0;border-radius:12px;padding:12px;font-weight:700;background:#7C3AED;color:#fff">Entrar</button></div>'+
      '<a href="acceder.html" target="_blank" rel="noopener" style="font-size:.85rem;color:#7C3AED">¿Olvidó la contraseña? Abrir Mi cuenta</a></form>';
    document.body.appendChild(d);var f=d.querySelector("form"),I=f.querySelectorAll("input"),E=f.querySelector(".e");setTimeout(function(){I[1].focus()},50);
    f.querySelector("button[type=button]").onclick=function(){d.remove()};
    f.onsubmit=async function(e){e.preventDefault();E.hidden=true;var b=f.querySelector("button:not([type])");b.disabled=true;b.textContent="Entrando…";
      try{var r=await fetch(C.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({email:I[0].value.trim(),password:I[1].value})});
        var j=await r.json();if(!r.ok||!j.access_token)throw 0;
        if(String((j.user||{}).email||"").toLowerCase()!==ADM){E.textContent="Esa no es la cuenta del dueño.";E.hidden=false;b.disabled=false;b.textContent="Entrar";return}
        j.expires_at=j.expires_at||Math.floor(Date.now()/1000)+(j.expires_in||3600);ls.set(SKEY,JSON.stringify(j));d.remove();falta=false;sync(false)}
      catch(_){E.textContent="Correo o contraseña incorrectos.";E.hidden=false;b.disabled=false;b.textContent="Entrar"}}}

  function iniciar(){pinta();sync(false);setInterval(function(){if(!document.hidden)sync(false)},20000);
    document.addEventListener("visibilitychange",function(){if(document.hidden)sync(false)});addEventListener("pagehide",function(){sync(false)});addEventListener("online",function(){setTimeout(function(){sync(false)},1000)})}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
  window.NUBE_DUENO={sync:sync,entrar:entrar,estado:est};
})();
