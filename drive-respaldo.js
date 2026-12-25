// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 📁 Copia automática en Google Drive cada 30 minutos (mientras el programa esté abierto).
// Usa el "Apps Script" del dueño (respaldo-drive.html): sin ventanas de Google y sin permisos que se vencen cada hora.
// Guarda en la carpeta "DALACELL Respaldos" de su Drive: ventas, gastos, proveedores, clientes (cifrados),
// productos y configuración de la tienda. Solo el dueño. El enlace del script se guarda solo en este aparato.
(function(){
  try{if(window.SUB||sessionStorage.getItem("dalacell-sub")||localStorage.getItem("dalacell-sub-rec"))return}catch(_){}
  var CADA=30*60000;
  var LS=["dalacell-ventas-excel","dalacell-gastos","dalacell-proveedores","dalacell-revendedores","dalacell-registro"];
  var ARCH=["clientes.js","tienda-productos.js","tienda-config.js","tienda-borrador.js","seguridad.js","supabase-config.js","version.json"];
  var ls=function(k){try{return localStorage.getItem(k)}catch(_){return null}};
  var lset=function(k,v){try{(window.__lsOrig||Storage.prototype.setItem).call(localStorage,k,v)}catch(_){}};
  var url=function(){var u=ls("dalacell-drive-script")||"";return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)?u:""};

  function chip(txt,color){var b=document.getElementById("driveChip");if(!b){b=document.createElement("button");b.id="driveChip";b.type="button";
      b.style.cssText="position:fixed;left:10px;z-index:9990;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:#1c1528;color:#fff;font-size:16px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;opacity:.85;box-shadow:0 2px 8px rgba(0,0,0,.3);bottom:calc(50px + env(safe-area-inset-bottom,0px))";b.innerHTML='📁<i style="position:absolute;right:1px;top:1px;width:10px;height:10px;border-radius:50%;border:2px solid #1c1528"></i>';
      b.onclick=clic;document.body.appendChild(b)}
    b.querySelector("i").style.background=color==="ok"?"#22c55e":"#F59E0B";b.title=b.ariaLabel=txt}
  function pinta(){var u=+ls("dalacell-drive-ult")||0;
    if(!url())return chip("Toque para activar las copias en Google Drive","no");
    if(u&&Date.now()-u<CADA+15*60000)return chip("Copia en Google Drive hace "+Math.max(0,Math.round((Date.now()-u)/60000))+" min · toque para copiar ahora","ok");
    chip(u?"La última copia en Google Drive fue hace "+Math.round((Date.now()-u)/60000)+" min · toque para copiar ahora":"Google Drive activado · toque para hacer la primera copia","no")}

  function clic(){
    if(url()){copia(true);return}
    if(confirm("Las copias en Google Drive todavía no están activadas en este aparato.\n\n¿Abrir los pasos para activarlas (se hace una sola vez)?"))location.href="respaldo-drive.html"}

  async function armar(){var d={tipo:"respaldo-auto-dalacell",v:1,fecha:new Date().toISOString(),aparato:navigator.userAgent.slice(0,120),local:{},archivos:{}};
    LS.forEach(function(k){var v=ls(k);if(v)d.local[k]=v});
    for(var i=0;i<ARCH.length;i++){try{var r=await fetch(ARCH[i]+"?v="+Date.now(),{cache:"no-store"});if(r.ok)d.archivos[ARCH[i]]=await r.text()}catch(_){}}
    return JSON.stringify(d)}

  var corriendo=false;
  async function copia(aviso){var u=url();if(corriendo||!u)return;corriendo=true;
    try{var cuerpo=await armar(),ok=false;
      try{var r=await fetch(u,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:cuerpo});var j=await r.json();if(!j.ok)throw new Error(j.error||"Google no la guardó");ok=true}
      catch(e){if(e&&e.name==="TypeError"){await fetch(u,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:cuerpo});ok=true}else throw e}
      if(ok){lset("dalacell-drive-ult",String(Date.now()));pinta();if(aviso)alert("📁 Listo: copia guardada en Google Drive, carpeta \"DALACELL Respaldos\".\nSe hace sola cada 30 minutos.")}}
    catch(e){chip("📁 No se pudo copiar en Google Drive · toque para intentar otra vez","no");
      if(aviso)alert("No se pudo copiar en Google Drive: "+(e&&e.message||e)+"\n\nRevise el internet. Si sigue, abra tiendadalacell.github.io/respaldo-drive.html y vuelva a hacer el paso 6.")}
    finally{corriendo=false}}

  function revisar(){var u=+ls("dalacell-drive-ult")||0;if(url()&&Date.now()-u>=CADA)copia(false)}
  function iniciar(){pinta();setTimeout(revisar,15000);setInterval(function(){revisar();pinta()},60000)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
  window.DRIVE_RESPALDO={copia:copia};
})();
