// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// Aviso en el Panel cuando un cliente escribe en el chat de la tienda (al tocarlo abre el Chat de clientes)
(function(){
  if(window.__avisoChat)return;window.__avisoChat=1;
  var LK="dalacell-chat-ult-aviso";
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(_){}}
  async function sesion(){var S=window.SUPA||{};if(!S.url||!S.key)return null;
    var ref=(/https:\/\/([^.]+)\./.exec(S.url)||[])[1],k="sb-"+ref+"-auth-token",x=null;
    try{x=JSON.parse(ls(k)||"null")}catch(_){}if(!x||!x.access_token)return null;
    if(x.expires_at&&x.expires_at*1000<Date.now()+60000){if(!x.refresh_token)return null;
      try{var r=await fetch(S.url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:S.key,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:x.refresh_token})});
        if(!r.ok)return null;var n=await r.json();x=Object.assign({},x,n,{expires_at:n.expires_at||Math.floor(Date.now()/1000)+(n.expires_in||3600)});ls(k,JSON.stringify(x))}catch(_){return null}}
    return{S:S,t:x.access_token}}
  function sonar(){try{var A=window.AudioContext||window.webkitAudioContext;if(!A)return;var c=window.__acx||(window.__acx=new A());
    [880,1175].forEach(function(f,i){var o=c.createOscillator(),g=c.createGain();o.frequency.value=f;o.connect(g);g.connect(c.destination);
      var t=c.currentTime+i*.18;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.start(t);o.stop(t+.17)})}catch(_){}}
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  var caja,tit0=document.title,parp;
  function mostrar(titulo,texto){
    if(!caja){caja=document.createElement("button");caja.type="button";caja.setAttribute("aria-live","polite");
      caja.style.cssText="position:fixed;right:16px;bottom:16px;z-index:99999;max-width:330px;display:flex;gap:10px;align-items:flex-start;text-align:left;background:#1a1028;color:#fff;border:2px solid #a855f7;border-radius:16px;padding:12px 14px;box-shadow:0 12px 30px -10px #a855f7aa;cursor:pointer;font:14px/1.35 Inter,system-ui,sans-serif";
      caja.onclick=function(e){if(e.target.closest("[data-x]")){quitar();return}location.href="chat-clientes.html"};document.body.appendChild(caja)}
    caja.innerHTML='<span style="font-size:1.6rem;line-height:1">💬</span><span style="flex:1"><b style="display:block">'+esc(titulo)+'</b><span style="opacity:.85">'+esc(texto)+'</span><br><small style="color:#c4b5fd;font-weight:700">Toque para abrir el chat →</small></span><span data-x style="opacity:.7;padding:0 2px;font-size:1rem" title="Cerrar">✕</span>';
    caja.hidden=false;sonar();clearInterval(parp);var on=0;parp=setInterval(function(){document.title=(on=!on)?"💬 Mensaje nuevo":tit0},1000)}
  function quitar(){if(caja)caja.hidden=true;clearInterval(parp);document.title=tit0}
  async function revisar(){var s=await sesion();if(!s)return;
    try{var r=await fetch(s.S.url+"/rest/v1/chat_tienda?select=id,nombre,texto&de=eq.cliente&visto=eq.false&order=id.desc&limit=50",{headers:{apikey:s.S.key,Authorization:"Bearer "+s.t}});
      if(!r.ok)return;var L=await r.json();if(!Array.isArray(L)||!L.length){quitar();return}
      var ult=+ls(LK)||0,nuevos=L.filter(function(m){return +m.id>ult});if(!nuevos.length)return;
      ls(LK,String(L[0].id));
      var m=nuevos[0],txt=String(m.texto||"").replace(/\[\[DLX:[\s\S]*?\]\]/g,"").trim()||"Le mandó un pedido";
      if(txt.length>90)txt=txt.slice(0,90)+"…";
      mostrar(nuevos.length>1?nuevos.length+" mensajes nuevos de clientes":(m.nombre||"Un cliente")+" le escribió",txt)}catch(_){}}
  function arrancar(){revisar();setInterval(revisar,20000);document.addEventListener("visibilitychange",function(){if(!document.hidden)revisar()})}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(arrancar,1500)});else setTimeout(arrancar,1500);
})();
