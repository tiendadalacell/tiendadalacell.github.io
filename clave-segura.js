// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 🔐 Clave del dueño: en lo público solo va una comprobación LENTA (200 000 vueltas, con sal propia), nunca una huella rápida.
// Se carga justo después de clientes.js. "k1.…" = comprobación nueva; 64 letras/números = la vieja (se cambia sola al guardar).
window.CLV=(function(){
  var E=new TextEncoder(),FL="dalacell-clave-corta";
  /* La clave para guardar se pide una vez al año en cada aparato. Queda atada a la contraseña actual: si el dueño la cambia, todos los aparatos la vuelven a pedir */
  var AN="dalacell-dueno-hasta",ANIO=365*864e5;
  function recordar(){set(localStorage,AN,JSON.stringify({t:Date.now()+ANIO,h:guardada()}))}
  function recordada(){try{var o=JSON.parse(get(localStorage,AN)||"null"),q=o&&o.t-Date.now();return!!(o&&o.h&&o.h===guardada()&&o.h!=="sin-datos"&&q>0&&q<=ANIO)}catch(_){return false}}
  function get(s,k){try{return s.getItem(k)}catch(_){return null}}
  function set(s,k,v){try{s.setItem(k,v)}catch(_){}}
  function rot(x,n){return x>>>n|x<<32-n}
  var K=[],H0=[];(function(){for(var n=2,c=0;c<64;n++){for(var p=1,i=2;i*i<=n;i++)if(n%i===0){p=0;break}if(!p)continue;var f=function(v){return(v-Math.floor(v))*4294967296|0};if(c<8)H0.push(f(Math.sqrt(n)));K.push(f(Math.cbrt(n)));c++}})();
  function sha(t){var b=E.encode(t),l=b.length,n=(l+9+63>>6)<<6,m=new Uint8Array(n),d=new DataView(m.buffer),h=H0.slice(),w=new Int32Array(64);m.set(b);m[l]=128;d.setUint32(n-4,l*8);
    for(var o=0;o<n;o+=64){for(var i=0;i<64;i++){if(i<16)w[i]=d.getInt32(o+i*4);else{var x=w[i-15],y=w[i-2];w[i]=w[i-16]+(rot(x,7)^rot(x,18)^x>>>3)+w[i-7]+(rot(y,17)^rot(y,19)^y>>>10)|0}}
      var a=h.slice();for(i=0;i<64;i++){var e=a[4],q=a[0],t1=a[7]+(rot(e,6)^rot(e,11)^rot(e,25))+(e&a[5]^~e&a[6])+K[i]+w[i]|0,t2=(rot(q,2)^rot(q,13)^rot(q,22))+(q&a[1]^q&a[2]^a[1]&a[2])|0;a=[t1+t2|0,a[0],a[1],a[2],a[3]+t1|0,a[4],a[5],a[6]]}
      for(i=0;i<8;i++)h[i]=h[i]+a[i]|0}
    return h.map(function(v){return(v>>>0).toString(16).padStart(8,"0")}).join("")}
  function M(){return(window.CLIENTES&&CLIENTES.maestro)||{}}
  /* Sin clientes.js no hay con qué comprobar: nadie entra (antes valía una clave de fábrica) */
  function guardada(){return(window.CLIENTES&&CLIENTES.clave)||"sin-datos"}
  function deLlave(k64){return"k1."+sha("dalacell-comprobar:"+k64)}
  async function llave(p,sal){var b=await crypto.subtle.importKey("raw",E.encode("dalacell-dueno:"+p),"PBKDF2",false,["deriveBits"]);
    var r=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",salt:Uint8Array.from(atob(sal),function(c){return c.charCodeAt(0)}),iterations:200000,hash:"SHA-256"},b,256)),s="";r.forEach(function(x){s+=String.fromCharCode(x)});return btoa(s)}
  /* Lo que hay que comparar con lo guardado, en el mismo formato */
  async function hash(p,contra,sal){contra=contra||guardada();sal=sal||M().sal;
    var h=/^k1\./.test(contra)?(sal?deLlave(await llave(p,sal)):""):sha("dalacell·2026·"+p);
    if(h===contra){if(mala(p))set(localStorage,FL,"1");else try{localStorage.removeItem(FL)}catch(_){}}
    return h}
  /* "" si la clave nueva sirve; si no, por qué no */
  function mala(p){p=String(p||"");if(p.length<12)return"Mínimo 12 letras o números. Pruebe con 4 o 5 palabras sueltas.";if(/^\d+$/.test(p))return"No use solo números. Pruebe con 4 o 5 palabras sueltas.";
    if(new Set(p.toLowerCase()).size<6)return"Tiene muy pocas letras distintas.";if(/^(dalacell|bryan|brian)[\W\d_]*$/i.test(p.replace(/\s+/g,"")))return"No use su nombre ni el de la tienda.";return""}
  /* Quien ya había entrado sigue adentro aunque cambie el formato de la comprobación */
  function seguir(){var g=guardada(),s=M().sal,ss=null,rr=null;if(!s||g==="sin-datos")return;
    var vale=function(o){return o&&o.k&&o.s===s&&(!/^k1\./.test(g)||deLlave(o.k)===g)};
    try{rr=JSON.parse(get(localStorage,"dalacell-recordar")||"null")}catch(_){}
    if(rr&&rr.h!==g&&vale(rr)){rr.h=g;set(localStorage,"dalacell-recordar",JSON.stringify(rr))}
    try{ss=JSON.parse(get(sessionStorage,"dalacell-clientes-llave")||"null")}catch(_){}
    var ab=get(sessionStorage,"dalacell-admin-abierto");if(ab&&ab!==g&&vale(ss))set(sessionStorage,"dalacell-admin-abierto",g)}
  seguir();
  function cambiando(){var c=document.getElementById("chpBg");return!!(c&&!c.hidden)}
  /* Aviso de clave corta en el Panel y en Clientes */
  addEventListener("load",function(){setTimeout(function rev(){if(!/(panel|admin-clientes)\.html$/.test(location.pathname)||document.getElementById("clvAv"))return;
    if(get(localStorage,FL)!=="1"||get(sessionStorage,"dalacell-clave-luego")||document.body.classList.contains("locked")||cambiando())return setTimeout(rev,4000);
    var d=document.createElement("div");d.id="clvAv";d.setAttribute("role","alert");d.style.cssText="position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9980;max-width:520px;margin:auto;background:#1c1033;color:#fff;border:2px solid #f59e0b;border-radius:16px;padding:14px;font:500 15px/1.45 Inter,system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.45)";
    d.innerHTML='<b style="display:block;font-size:16px;margin-bottom:4px">🔑 Su clave es corta</b>Cámbiela por una de 12 letras o más para proteger los datos de sus clientes.<div style="display:flex;gap:8px;margin-top:10px"><button type="button" data-si style="flex:1;border:0;border-radius:11px;padding:11px;font:800 15px inherit;background:#7C3AED;color:#fff;cursor:pointer">Cambiar ahora</button><button type="button" style="border:0;border-radius:11px;padding:11px 16px;font:700 15px inherit;background:#ffffff1f;color:#fff;cursor:pointer">Luego</button></div>';
    d.onclick=function(e){var b=e.target.closest("button");if(!b)return;d.remove();set(sessionStorage,"dalacell-clave-luego","1");if(b.hasAttribute("data-si")){var c=document.getElementById("chPass");if(c)c.click();else location.href="admin-clientes.html#contrasena"}};
    document.body.appendChild(d);var t=setInterval(function(){if(!d.isConnected)clearInterval(t);else d.hidden=cambiando()},300);var st=document.createElement("style");st.textContent="#clvAv[hidden]{display:none!important}";d.appendChild(st)},2500)});
  return{recordar:recordar,recordada:recordada,hash:hash,guardada:guardada,deLlave:deLlave,mala:mala,seguir:seguir,sha:sha,quitarAviso:function(){try{localStorage.removeItem(FL)}catch(_){}var a=document.getElementById("clvAv");if(a)a.remove()}};
})();
