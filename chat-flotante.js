// © 2026 Bryan Hernández Chaves · DALACELL STORE — 💬 Chat flotante con aviso de mensajes nuevos de los mensajeros
(function(){if(document.getElementById("dlxChat")||document.getElementById("dlxChatTab"))return;
  var GH="https://api.github.com/repos/tiendadalacell/tiendadalacell.github.io/contents/";
  var esMens=/colaborador\.html/.test(location.pathname);
  var st=document.createElement("style");
  st.textContent="#dlxChat{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9991;width:58px;height:58px;border-radius:50%;border:0;background:#7C3AED;color:#fff;font-size:26px;cursor:pointer;box-shadow:0 10px 24px -6px rgba(9,40,90,.55);display:grid;place-items:center;transition:transform .15s}#dlxChat:active{transform:scale(.93)}#dlxChat b{position:absolute;top:-4px;right:-4px;min-width:24px;height:24px;border-radius:12px;padding:0 6px;background:#E5321C;color:#fff;font:800 13px/24px system-ui,sans-serif;border:2px solid #fff}#dlxChat b[hidden]{display:none}#dlxChat.pulso{animation:dlxp 1.6s infinite}@keyframes dlxp{0%{box-shadow:0 0 0 0 rgba(229,50,28,.6)}70%{box-shadow:0 0 0 14px rgba(229,50,28,0)}100%{box-shadow:0 0 0 0 rgba(229,50,28,0)}}"+
    "#dlxChatP{position:fixed;right:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9992;width:min(360px,calc(100vw - 32px));max-height:60vh;overflow:auto;background:#fff;color:#141A24;border-radius:18px;box-shadow:0 20px 50px rgba(0,0,0,.3);font:400 14px/1.4 Inter,system-ui,sans-serif}#dlxChatP[hidden]{display:none}#dlxChatP h4{margin:0;padding:14px 16px 8px;font:800 16px system-ui}#dlxChatP a{display:block;padding:10px 16px;border-top:1px solid #EEF1F5;text-decoration:none;color:inherit}#dlxChatP a:hover{background:#F3F6FB}#dlxChatP small{display:block;color:#5B6576}#dlxChatP .n{color:#E5321C;font-weight:800}#dlxChatP p{margin:0;padding:6px 16px 16px;color:#5B6576}@media print{#dlxChat,#dlxChatP{display:none}}"+
    "#dlxChatTab{position:relative}#dlxChatTab b{position:absolute;top:2px;right:4px;min-width:20px;height:20px;border-radius:10px;padding:0 5px;background:#E5321C;color:#fff;font:800 11px/20px system-ui,sans-serif;border:2px solid #fff}#dlxChatTab b[hidden]{display:none}#dlxChatTab.pulso i{display:inline-block;animation:dlxs 1.2s infinite}@keyframes dlxs{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}";
  document.head.appendChild(st);
  var b=document.createElement("button");b.type="button";b.id="dlxChat";b.title=esMens?"Chat con DALACELL STORE":"Chat con colaboradores y mensajeros";b.setAttribute("aria-label",b.title);b.innerHTML="💬<b hidden>0</b>";
  var p=document.createElement("div");p.id="dlxChatP";p.hidden=true;
  /* Si la página tiene la barra de arriba (Facturación, Pagos, Cobros…), el chat va ahí como una pestaña más */
  function poner(){(document.body||document.documentElement).appendChild(p);
    var nav=document.querySelector("nav.atabs,nav.ptabs");
    if(nav){var a=document.createElement("a");a.href="#";a.id="dlxChatTab";a.title=b.title;a.setAttribute("aria-label",b.title);
      a.innerHTML=nav.classList.contains("atabs")?'<i>💬</i><span class="tl">Chat equipo</span><b hidden>0</b>':'💬 Chat equipo<b hidden>0</b>';
      nav.appendChild(a);b=a}
    else(document.body||document.documentElement).appendChild(b);
    b.onclick=function(e){if(e)e.preventDefault();p.hidden=!p.hidden;if(p.hidden)return;
      if(b.id==="dlxChatTab"){var r=b.getBoundingClientRect();p.style.top=Math.max(8,r.bottom+8)+"px";p.style.bottom="auto";p.style.right=Math.max(8,Math.min(innerWidth-r.right,innerWidth-Math.min(360,innerWidth-32)-8))+"px"}
      pintar()}}
  if(document.body)poner();else document.addEventListener("DOMContentLoaded",poner);
  var lista=[],antes=-1;
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function fh(iso){try{var d=new Date(iso);return d.toLocaleDateString("es-CR",{day:"2-digit",month:"2-digit"})+" "+d.toLocaleTimeString("es-CR",{hour:"2-digit",minute:"2-digit"})}catch(_){return""}}
  function ls(k){try{return localStorage.getItem(k)||""}catch(_){return""}}
  function pintar(){var n=lista.reduce(function(a,x){return a+x.nl},0),bd=b.querySelector("b");bd.hidden=!n;bd.textContent=n>99?"99+":n;b.classList.toggle("pulso",n>0);
    b.title=n?("Tiene "+n+" mensaje"+(n===1?"":"s")+" nuevo"+(n===1?"":"s")):"Chat con "+(esMens?"DALACELL STORE":"los mensajeros");
    if(antes>=0&&n>antes){try{navigator.vibrate&&navigator.vibrate(120)}catch(_){}}antes=n;
    var l=lista.slice().sort(function(a,c){return(c.nl-a.nl)||String(c.u).localeCompare(String(a.u))}).slice(0,15);
    p.innerHTML="<h4 style='display:flex;align-items:center;gap:8px'><span style='flex:1'>💬 "+(esMens?"Chats con DALACELL STORE":"Chats de colaboradores")+"</span><button type='button' data-todos style='border:0;border-radius:10px;padding:7px 10px;background:#7C3AED;color:#fff;font:700 13px system-ui;cursor:pointer'>"+(esMens?"Ver chats":"Abrir chats / ➕ Nuevo")+"</button></h4>"+(l.length?l.map(function(x){return'<a href="'+x.ir+'" data-pid="'+esc(x.pid)+'"><b>'+esc(x.t)+'</b>'+(x.nl?' <span class="n">· '+x.nl+' nuevo'+(x.nl===1?"":"s")+'</span>':"")+'<small>'+esc(x.ult||"Sin mensajes todavía")+(x.u?" · "+fh(x.u):"")+'</small></a>'}).join(""):"<p>Todavía no hay conversaciones. Se abren solas cuando un pedido tiene mensajero.</p>")}
  document.addEventListener("click",function(e){if(!p.hidden&&!p.contains(e.target)&&!b.contains(e.target))p.hidden=true});
  p.addEventListener("click",function(e){if(e.target.closest("[data-todos]")){p.hidden=true;if(typeof window.__dlxChatAbrir==="function")window.__dlxChatAbrir();else location.href="admin-clientes.html#chats";return}var a=e.target.closest("a[data-pid]");if(!a)return;try{sessionStorage.setItem("dalacell-chat-ir",a.dataset.pid)}catch(_){}
    if(typeof window.__dlxChatIr==="function"){e.preventDefault();p.hidden=true;window.__dlxChatIr(a.dataset.pid)}});
  // Dentro del administrador de clientes la página ya trae los datos
  function desdePagina(){if(typeof window.__dlxChatDatos!=="function")return false;try{lista=window.__dlxChatDatos()||[]}catch(_){lista=[]}pintar();return true}
  // En las demás páginas: lee los chats cifrados con las llaves de esta sesión
  function b64(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
  async function dec(k,s){var x=String(s).split("."),key=await crypto.subtle.importKey("raw",b64(k),"AES-GCM",false,["decrypt"]);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b64(x[0])},key,b64(x[1]))))}
  async function leer(){if(desdePagina())return;
    if(esMens){var s=null;try{s=JSON.parse(sessionStorage.getItem("dalacell-colab-sesion")||localStorage.getItem("dalacell-colab-sesion")||"null")}catch(_){}if(!s||!s.k||!s.t)return;
      try{var r=await (window.EQN?EQN.f:fetch)(GH+"colab/"+s.id+".json?ref=main&_="+Date.now(),{headers:{Authorization:"Bearer "+(window.EQN&&ls("dalacell-eq-seg")==="1"?await EQN.llave(s.id,s.k):s.t),Accept:"application/vnd.github.raw"},cache:"no-store"});if(!r.ok)return;
        var d=await dec(s.k,JSON.parse(await r.text()).d),v=ls("dalacell-colab-vistoE-"+s.id);
        lista=(d.items||[]).filter(function(it){return it.tipo==="entrega"}).map(function(it){var ms=it.msgs||[],u=ms[ms.length-1];return{pid:it.id,t:"Pedido "+it.ped+" · "+(it.cn||""),nl:ms.filter(function(m){return m.de==="admin"&&m.f>v}).length,ult:u?(u.de==="admin"?"DALACELL STORE: ":"Usted: ")+u.t:"",u:u?u.f:it.f,ir:"colaborador.html#entregas"}});pintar()}catch(_){}return}
    var ks=[],tok=window.EQN?EQN.mia():ls("dalacell-gh-token");try{ks=JSON.parse(sessionStorage.getItem("dalacell-chat-keys")||"[]")}catch(_){}
    if(!ks.length||!tok){pintar();return}var out=[];
    for(var i=0;i<ks.length;i++){var c=ks[i];try{var r2=await (window.EQN?EQN.f:fetch)(GH+"colab/"+c.id+".json?ref=main&_="+Date.now(),{headers:{Authorization:"Bearer "+tok,Accept:"application/vnd.github.raw"},cache:"no-store"});if(!r2.ok)continue;
      var d2=await dec(c.k,JSON.parse(await r2.text()).d);(d2.items||[]).forEach(function(it){if(it.tipo!=="entrega"||!it.pid)return;var ms=it.msgs||[];if(!ms.length)return;var v=ls("dalacell-pdchat-visto-"+it.pid),u=ms[ms.length-1];
        out.push({pid:it.pid,t:"🛵 "+c.n+" · Pedido "+it.ped,nl:ms.filter(function(m){return m.de!=="admin"&&m.f>v}).length,ult:(u.de==="admin"?"Usted: ":c.n+": ")+u.t,u:u.f,ir:"admin-clientes.html#pedidos"})})}catch(_){}}
    var cv=[];try{cv=JSON.parse(sessionStorage.getItem("dalacell-chat-convs")||"[]")}catch(_){}
    for(var j=0;j<cv.length;j++){var q=cv[j];try{var r3=await (window.EQN?EQN.f:fetch)(GH+"colab/chat-"+q.id+".json?ref=main&_="+Date.now(),{headers:{Authorization:"Bearer "+tok,Accept:"application/vnd.github.raw"},cache:"no-store"});if(!r3.ok)continue;
      var d3=await dec(q.k,JSON.parse(await r3.text()).d),ms=d3.msgs||[],v3=ls("dalacell-chv-"+q.id),u3=ms[ms.length-1];if(!u3)continue;
      out.push({pid:"conv:"+q.id,t:"💬 "+q.n,nl:ms.filter(function(m){return m.de!=="admin"&&m.f>v3}).length,ult:u3?((u3.de==="admin"?"Usted: ":(u3.n||"")+": ")+u3.t):"Chat en blanco",u:u3?u3.f:"",ir:"admin-clientes.html#chats"})}catch(_){}}
    lista=out;pintar()}
  window.__dlxChatPintar=function(){desdePagina()};
  setTimeout(leer,1500);setInterval(function(){if(!document.hidden)leer()},12000);
  document.addEventListener("visibilitychange",function(){if(!document.hidden)leer()});
})();
