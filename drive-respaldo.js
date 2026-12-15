// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 📁 Copia automática en Google Drive cada 30 minutos (mientras el programa esté abierto).
// Guarda en la carpeta "DALACELL Respaldos" de su Drive: ventas, gastos, proveedores, clientes (cifrados),
// productos y configuración de la tienda. Solo el dueño; el permiso de Google es solo para archivos que crea esta página.
(function(){
  var CFG=window.DRIVE_CFG||{};
  try{if(window.SUB||sessionStorage.getItem("dalacell-sub")||localStorage.getItem("dalacell-sub-rec"))return}catch(_){}
  var CADA=30*60000,CARPETA="DALACELL Respaldos",GUARDAR=150;
  var LS=["dalacell-ventas-excel","dalacell-gastos","dalacell-proveedores","dalacell-revendedores"];
  var ARCH=["clientes.js","tienda-productos.js","tienda-config.js","tienda-borrador.js","seguridad.js","supabase-config.js","version.json"];
  var tok=null,tokHasta=0,cliente=null,carpetaId=null;
  var ls=function(k){try{return localStorage.getItem(k)}catch(_){return null}};
  var lset=function(k,v){try{(window.__lsOrig||Storage.prototype.setItem).call(localStorage,k,v)}catch(_){}};
  var hora=function(t){return new Date(t).toLocaleString("es-CR",{timeZone:"America/Costa_Rica",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})};

  function chip(txt,color){var b=document.getElementById("driveChip");if(!b){b=document.createElement("button");b.id="driveChip";b.type="button";
      b.style.cssText="position:fixed;left:10px;z-index:9990;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:#1c1528;color:#fff;font-size:16px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;opacity:.85;box-shadow:0 2px 8px rgba(0,0,0,.3);bottom:calc(50px + env(safe-area-inset-bottom,0px))";b.innerHTML='📁<i style="position:absolute;right:1px;top:1px;width:10px;height:10px;border-radius:50%;border:2px solid #1c1528"></i>';
      b.onclick=clic;document.body.appendChild(b)}
    b.querySelector("i").style.background=color==="ok"?"#22c55e":"#F59E0B";b.title=b.ariaLabel=txt}
  function pinta(){var u=+ls("dalacell-drive-ult")||0;
    if(!CFG.clientId)return chip("Drive: falta el permiso de Google","no");
    if(!ls("dalacell-drive-ok"))return chip("Toque para conectar Google Drive (copias cada 30 min)","no");
    chip(u?"Copia en Google Drive hace "+Math.max(0,Math.round((Date.now()-u)/60000))+" min · toque para copiar ahora":"Google Drive conectado","ok")}
  function listoGIS(){return !!(window.google&&google.accounts&&google.accounts.oauth2)}
  function bloqueada(e){var m=e&&e.message||String(e);return /popup_failed_to_open|popup_closed|bloque/i.test(m)}
  function clic(){
    /* La ventana de Google solo se abre en el mismo toque; si Google aún no cargó, se prepara y se pide tocar otra vez */
    if(CFG.clientId&&!listoGIS()){cargarGIS().then(function(){if(!cliente&&listoGIS())prepararCliente()}).catch(function(){});alert("Un momento: se está preparando Google.\n\nToque 📁 otra vez en 2 segundos.");return}
    if(ls("dalacell-drive-ok")&&CFG.clientId){copia(true,true);return}if(!CFG.clientId){alert("Para las copias automáticas en Google Drive falta el permiso de Google (se hace una vez).\n\nPídale a Claude los pasos de \"Google Cloud\" y mándele el Client ID.");return}
    pedirToken(true,true).then(function(){lset("dalacell-drive-ok","1");return copia(true,true)}).catch(function(e){var m=e&&e.message||String(e);
      if(bloqueada(e))alert("El navegador no dejó abrir la ventana de Google.\n\n1. Arriba a la derecha de la barra de dirección toque el ícono de ventana bloqueada y escoja «Permitir siempre ventanas emergentes de tiendadalacell.github.io».\n2. Vuelva a tocar 📁.");
      else alert("No se pudo conectar con Google Drive: "+m)})}

  function cargarGIS(){return window.google&&google.accounts&&google.accounts.oauth2?Promise.resolve():new Promise(function(ok,no){var s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.onload=ok;s.onerror=function(){no(new Error("sin internet"))};document.head.appendChild(s)})}
  function pedirToken(conVentana,desdeToque){if(tok&&tokHasta>Date.now()+60000)return Promise.resolve(tok);
    /* Sin un toque del dueño nunca se abre la ventana de Google (el navegador la bloquearía) */
    if(!desdeToque)return Promise.reject(new Error("toque"));
    var pide=function(){return new Promise(function(ok,no){espera={ok:ok,no:no};if(!cliente)prepararCliente();cliente.requestAccessToken({prompt:conVentana?"consent":""})})};
    if(window.google&&google.accounts&&google.accounts.oauth2)return pide(); /* ya cargado: se abre la ventana en el mismo toque */
    return cargarGIS().then(pide)}
  var espera=null;
  function prepararCliente(){cliente=google.accounts.oauth2.initTokenClient({client_id:CFG.clientId,scope:"https://www.googleapis.com/auth/drive.file",hint:CFG.correo||"brianyzaack@gmail.com",
      callback:function(r){var w=espera;espera=null;if(!w)return;if(r&&r.access_token){tok=r.access_token;tokHasta=Date.now()+(+r.expires_in||3600)*1000;w.ok(tok)}else w.no(new Error(r&&r.error||"sin permiso"))},
      error_callback:function(e){var w=espera;espera=null;if(w)w.no(new Error(e&&e.type||"cancelado"))}})}

  async function api(url,opt){opt=opt||{};opt.headers=Object.assign({Authorization:"Bearer "+tok},opt.headers||{});var r=await fetch(url,opt);if(!r.ok)throw new Error("Drive "+r.status+": "+(await r.text()).slice(0,120));return r.status===204?null:r.json()}
  async function carpeta(){if(carpetaId)return carpetaId;carpetaId=ls("dalacell-drive-carpeta");
    if(carpetaId){try{var f=await api("https://www.googleapis.com/drive/v3/files/"+carpetaId+"?fields=id,trashed");if(!f.trashed)return carpetaId}catch(_){}}
    var q=encodeURIComponent("name='"+CARPETA+"' and mimeType='application/vnd.google-apps.folder' and trashed=false");
    var L=await api("https://www.googleapis.com/drive/v3/files?q="+q+"&fields=files(id)");
    carpetaId=L.files&&L.files[0]?L.files[0].id:(await api("https://www.googleapis.com/drive/v3/files?fields=id",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:CARPETA,mimeType:"application/vnd.google-apps.folder"})})).id;
    lset("dalacell-drive-carpeta",carpetaId);return carpetaId}

  async function armar(){var d={tipo:"respaldo-auto-dalacell",v:1,fecha:new Date().toISOString(),aparato:navigator.userAgent.slice(0,120),local:{},archivos:{}};
    LS.forEach(function(k){var v=ls(k);if(v)d.local[k]=v});
    for(var i=0;i<ARCH.length;i++){try{var r=await fetch(ARCH[i]+"?v="+Date.now(),{cache:"no-store"});if(r.ok)d.archivos[ARCH[i]]=await r.text()}catch(_){}}
    return JSON.stringify(d)}
  async function limpiar(id){try{var L=await api("https://www.googleapis.com/drive/v3/files?q="+encodeURIComponent("'"+id+"' in parents and trashed=false and name contains 'respaldo-auto'")+"&orderBy=createdTime desc&pageSize=1000&fields=files(id)");
      var viejos=(L.files||[]).slice(GUARDAR);for(var i=0;i<viejos.length;i++)await api("https://www.googleapis.com/drive/v3/files/"+viejos[i].id,{method:"DELETE"})}catch(_){}}

  var corriendo=false,porToque=false;
  /* El permiso de Google dura 1 hora y el navegador solo deja renovarlo con un toque del dueño.
     Por eso, si toca copiar y no hay permiso, se renueva en silencio con el siguiente toque en cualquier parte del programa. */
  document.addEventListener("click",function(e){if(!porToque||corriendo||!ls("dalacell-drive-ok")||!listoGIS())return;
    if(e.target&&e.target.closest&&e.target.closest("#driveChip"))return;if(!cliente)prepararCliente();porToque=false;copia(false,true)},true);
  async function copia(aviso,desdeToque){if(corriendo||!CFG.clientId||!ls("dalacell-drive-ok"))return;corriendo=true;
    try{await pedirToken(false,desdeToque);var id=await carpeta(),cuerpo=await armar();
      var f=new Date().toLocaleString("sv-SE",{timeZone:"America/Costa_Rica"}).slice(0,16).replace(" ","-").replace(":","");
      var meta={name:"respaldo-auto-dalacell-"+f+".json",parents:[id],mimeType:"application/json"},b="dlx"+Date.now();
      var body="--"+b+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+JSON.stringify(meta)+"\r\n--"+b+"\r\nContent-Type: application/json\r\n\r\n"+cuerpo+"\r\n--"+b+"--";
      await api("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id",{method:"POST",headers:{"Content-Type":"multipart/related; boundary="+b},body:body});
      lset("dalacell-drive-ult",String(Date.now()));pinta();limpiar(id);if(aviso)alert("📁 Listo: copia guardada en Google Drive, carpeta \""+CARPETA+"\".\nDesde ahora se hace sola cada 30 minutos mientras el programa esté abierto.")}
    catch(e){var m=e&&e.message||String(e);
      if(m==="toque"){porToque=true;chip("📁 La copia se hace sola en su próximo toque en el programa (o toque aquí)","no")}
      else{chip("📁 Drive: toque para reconectar","no");tok=null;
        if(aviso)alert(bloqueada(e)?"El navegador no dejó abrir la ventana de Google.\n\n1. Arriba a la derecha de la barra de dirección toque el ícono de ventana bloqueada y escoja «Permitir siempre ventanas emergentes de tiendadalacell.github.io».\n2. Vuelva a tocar 📁.":"No se pudo copiar en Google Drive: "+m)}}
    finally{corriendo=false}}

  function revisar(){var u=+ls("dalacell-drive-ult")||0;if(Date.now()-u>=CADA)copia(false)}
  /* Se carga Google desde antes, para que al tocar 📁 la ventana de permiso abra de una vez (si se carga al tocar, el navegador la bloquea) */
  function iniciar(){pinta();if(CFG.clientId)setTimeout(function(){cargarGIS().then(function(){if(!cliente&&window.google&&google.accounts&&google.accounts.oauth2)prepararCliente()}).catch(function(){})},800);setTimeout(revisar,15000);setInterval(function(){revisar();pinta()},60000)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
  window.DRIVE_RESPALDO={copia:copia};
})();
