/* DALACELL STORE · 🌐 Permiso para entrar por Chrome u otro navegador (solo las páginas de administración; el equipo, los proveedores y la tienda no lo piden).
   Va en el <head>, antes de todo: sin permiso no se carga nada de la página y sale el QR (permiso-nav.html).
   Pasan sin permiso: el dueño (entró con su contraseña o tiene su GitHub conectado; la página igual comprueba la contraseña) y las apps, que ya tienen el suyo.
   En este navegador: localStorage "dalacell-nav" {id,c,h,t}. La lista es descargas/compus.json (Panel → Permisos). Sin internet vale 15 días.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  if(location.protocol!=="https:"&&location.hostname!=="127.0.0.1")return;
  if(/DalacellApp\/\d/.test(navigator.userAgent)||window.DALACELL_ESCRITORIO)return;
  var K="dalacell-nav",DIA=864e5,MIN10=6e5,duda=0,yendo=false;
  function leer(){try{return JSON.parse(localStorage.getItem(K)||"null")||{}}catch(_){return{}}}
  function dueno(){try{return!!(sessionStorage.getItem("dalacell-admin-abierto")||localStorage.getItem("dalacell-recordar")||localStorage.getItem("dalacell-gh-token"))}catch(_){return false}}
  function vale(n){var d=Date.now()-(n.t||0);return!!n.h&&d>-DIA&&d<15*DIA}
  function afuera(){if(yendo)return;yendo=true;try{sessionStorage.setItem("dalacell-nav-ir",location.pathname.split("/").pop()+location.search+location.hash)}catch(_){}location.replace("permiso-nav.html")}
  var J=function(u,h){return fetch(u,{cache:"no-store",headers:h||{}}).then(function(r){if(!r.ok)throw 0;return r.json()})};
  function lista(){return J("https://api.github.com/repos/tiendadalacell/tiendadalacell.github.io/contents/descargas/compus.json?ref=main",{Accept:"application/vnd.github.raw+json"}).then(function(j){return{c:j.c,viva:1}}).catch(function(){return J("descargas/compus.json?_="+Date.now()).then(function(j){return{c:j.c}})}).then(function(r){if(!Array.isArray(r.c))throw 0;return r})}
  /* "si", "no" o "red" (sin internet). La copia de la página puede venir atrasada: no se cierra a la primera */
  function revisar(){var n=leer();if(!n.h)return Promise.resolve("no");return lista().then(function(r){
      if(r.c.some(function(x){return x&&x.h===n.h})){duda=0;n.t=Date.now();localStorage.setItem(K,JSON.stringify(n));return"si"}
      if(!r.viva&&vale(n)&&!duda++)return"si";delete n.t;localStorage.setItem(K,JSON.stringify(n));return"no"},function(){return"red"})}
  window.PERMISO_WEB={leer:leer,revisar:revisar,dueno:dueno,vale:vale,K:K};
  if(/permiso-nav\.html$/.test(location.pathname)||dueno())return;
  if(!vale(leer())){afuera();document.write('<plaintext style="display:none">');return}
  function ver(){if(document.hidden||dueno()||Date.now()-leer().t<MIN10)return;revisar().then(function(r){if(r==="no")afuera()})}
  ver();setInterval(ver,60000);document.addEventListener("visibilitychange",ver);
})();
