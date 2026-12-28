/* DALACELL STORE · Estado de guardado claro (Clientes y Productos).
   Solo cambia cómo se ve y cómo avisa: no toca los datos.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  var C=window.GUARDADO_CLARO||{};var $=function(i){return document.getElementById(i)};
  var st=$(C.status||"status"),row=document.querySelector(C.row||".actrow"),tope=document.querySelector(C.despues||".bar");
  if(!st||!row||!tope)return;
  var css=document.createElement("style");css.textContent=
  "#"+st.id+"{display:none!important}#tkChip{display:none!important}"+
  ".gpill{display:inline-flex;align-items:center;gap:9px;min-height:42px;padding:0 16px 0 6px;border-radius:999px;font:700 .92rem system-ui,sans-serif;border:1px solid;white-space:nowrap;margin-right:auto;max-width:100%;overflow:hidden;text-overflow:ellipsis}"+
  ".gpill i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:.95rem;flex:none}"+
  ".gpill[data-e=ok]{background:#f0fdf4;color:#15803d;border-color:#bbf7d0}.gpill[data-e=ok] i{background:#dcfce7}"+
  ".gpill[data-e=saving]{background:#f5f3ff;color:#5b21b6;border-color:#ddd6fe}.gpill[data-e=saving] i{background:#ede9fe}"+
  ".gpill[data-e=pend]{background:#fffbeb;color:#92400e;border-color:#fde68a}.gpill[data-e=pend] i{background:#fef3c7}"+
  ".gpill[data-e=bad],.gpill[data-e=off]{background:#fef2f2;color:#b91c1c;border-color:#fecaca;cursor:pointer;animation:gpulse 1.8s ease infinite}.gpill[data-e=bad] i,.gpill[data-e=off] i{background:#fee2e2}"+
  ".gspin{width:15px;height:15px;border:3px solid #c4b5fd;border-top-color:#7c3aed;border-radius:50%;animation:gsp .8s linear infinite}"+
  "@keyframes gsp{to{transform:rotate(360deg)}}@keyframes gpulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.45)}50%{box-shadow:0 0 0 8px rgba(239,68,68,0)}}"+
  ".gavisow{margin-top:14px}.gaviso{width:100%;text-align:left;background:linear-gradient(135deg,#fff,#fff7f7);border:1px solid #fecaca;border-radius:20px;padding:18px 22px;display:flex;gap:18px;align-items:center;box-shadow:0 16px 40px rgba(0,0,0,.35);color:#3b1d1d;animation:gin .5s ease}"+
  ".gaviso .gi{width:58px;height:58px;border-radius:16px;background:#fee2e2;display:grid;place-items:center;font-size:28px;flex:none}"+
  ".gaviso b.t{display:block;font:800 1.15rem system-ui;color:#7f1d1d}.gaviso p{margin:4px 0 0;font-size:.95rem;line-height:1.45;color:#6b4b4b}"+
  ".gaviso .gb{display:flex;gap:8px;flex-wrap:wrap}.gaviso button{min-height:48px;border-radius:14px;font:800 1rem system-ui;padding:0 18px;cursor:pointer;border:0}"+
  ".gaviso .gc{background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff}.gaviso .gr{background:#16a34a;color:#fff}.gaviso .gl{background:transparent;color:#7f1d1d;border:1px solid #fecaca}"+
  "@keyframes gin{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}"+
  ".gwiz{position:fixed;inset:0;z-index:9995;background:rgba(11,7,16,.6);backdrop-filter:blur(3px);display:grid;place-items:center;padding:16px}"+
  ".gwiz>div{background:#fff;color:#1f1630;border-radius:24px;padding:26px 28px;max-width:600px;width:100%;box-shadow:0 30px 80px rgba(0,0,0,.55);animation:gin .3s ease}"+
  ".gwiz .st{display:flex;gap:14px;align-items:flex-start;padding:12px 14px;border-radius:14px;margin-top:10px;border:1px solid #eee7f7}"+
  ".gwiz .st i{font-style:normal;width:30px;height:30px;border-radius:50%;background:#ede9fe;color:#6d28d9;display:grid;place-items:center;font-weight:800;flex:none}"+
  ".gwiz .st span{color:#6b5b86;font-size:.92rem}.gwiz button{min-height:48px;border-radius:14px;font:800 1rem system-ui;padding:0 20px;cursor:pointer;border:0}"+
  "#dlxAtras{left:14px!important;bottom:calc(14px + env(safe-area-inset-bottom,0px))!important}#nubeChip,#driveChip{left:18px!important;width:40px!important;height:40px!important;border-radius:13px!important}#nubeChip{bottom:calc(72px + env(safe-area-inset-bottom,0px))!important}#driveChip{bottom:calc(120px + env(safe-area-inset-bottom,0px))!important}"+
  "@media(max-width:700px){.gpill{width:100%;margin-right:0}.gaviso{flex-direction:column;align-items:stretch}}";
  document.head.appendChild(css);
  var pill=document.createElement("span");pill.className="gpill";pill.setAttribute("role","status");pill.setAttribute("aria-live","polite");row.insertBefore(pill,row.firstChild);
  var card=null,luego=false;try{luego=sessionStorage.getItem("dlx-gcard-luego")==="1"}catch(_){}
  function ultimo(){var a=window.__datAct;if(!a)return"";try{return new Date(a).toLocaleString("es-CR",{timeZone:"America/Costa_Rica",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}).replace(/\.$/,"")}catch(_){return""}}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
  function pinta(){var t=(st.textContent||"").trim(),tok=!!(window.GHPUB&&GHPUB.tok()),e,txt,ic;
    if(/Guardando|Subiendo/i.test(t)){e="saving";ic='<span class="gspin"></span>';txt=/Subiendo/i.test(t)?t:"Guardando en internet…"}
    else if(/^📴/.test(t)){e="pend";ic="📴";txt=/guardado en este aparato/.test(t)?"Sin internet · guardado aquí, se sube solo":"Sin internet · puede seguir trabajando"}
    else if(/No se guardó|sin nombre/i.test(t)){e="bad";ic="⚠️";txt="No se pudo guardar en internet"}
    else if(!tok){e="off";ic="⚠️";txt="No se guarda en internet en este aparato"}
    else if(/Se guarda solo|sin guardar|Otro aparato/i.test(t)){e="pend";ic="●";txt=/Otro aparato/i.test(t)?"Otro aparato guardó cambios · toque Guardar":"Cambios por subir · se guardan solos"}
    else if(/✓|Guardado|guardado|al día/.test(t)){e="ok";ic="✓";var h=/(\d{1,2}:\d{2}(?:\s*[ap]\.?\s?m\.?)?)/i.exec(t);txt="Guardado en internet"+(h?" · "+h[1]:"")+(/Publicar/.test(t)?" · falta 🚀 Publicar":"")}
    else{e="pend";ic="●";txt=t}
    pill.dataset.e=e;pill.innerHTML="<i>"+ic+"</i>"+esc(txt).replace("&lt;span","<span");if(e==="saving"&&!/Subiendo/i.test(t))pill.innerHTML='<i><span class="gspin"></span></i>Guardando en internet…';pill.title=t;
    var mal=e==="bad"||e==="off";
    if(mal&&!luego){if(!card){var cw=document.createElement("div");cw.className="wrap gavisow";card=document.createElement("div");card.className="gaviso";card.setAttribute("role","alert");cw.appendChild(card);tope.parentNode.insertBefore(cw,tope.nextSibling)}
      var u=ultimo(),k=e+"|"+u;if(card.dataset.k!==k){card.dataset.k=k;
      card.innerHTML='<div class="gi">☁️</div><div style="flex:1;min-width:0"><b class="t">Tus cambios están seguros en este aparato</b><p>Pero <b>no se están subiendo a internet</b>, así que no se ven en el celular, la app ni otros aparatos.'+
        (e==="bad"?'<br>Si al tocar <b>Intentar otra vez</b> no se arregla, la llave de GitHub se venció: toque <b>Conectar</b> y ponga una nueva.':'')+
        (u?'<br><b style="color:#b91c1c">Lo último que se subió fue el '+u+'.</b>':'')+'</p></div><div class="gb">'+
        (e==="bad"?'<button type="button" class="gr" data-g="re">🔁 Intentar otra vez</button>':'')+
        '<button type="button" class="gc" data-g="con">🔑 Conectar</button><button type="button" class="gl" data-g="lue">Luego</button></div>';
      card.onclick=function(ev){var b=ev.target.closest("[data-g]");if(!b)return;var g=b.dataset.g;
        if(g==="con")wiz();else if(g==="re"){var s=$(C.guardar||"publish");if(s)s.click()}
        else{luego=true;try{sessionStorage.setItem("dlx-gcard-luego","1")}catch(_){}card.parentNode.remove();card=null}}}}
    else if(!mal&&card){card.parentNode.remove();card=null}}
  pill.onclick=function(){if(pill.dataset.e==="bad"||pill.dataset.e==="off")wiz()};
  function wiz(){if(!window.GHPUB)return;var d=document.createElement("div");d.className="gwiz";
    d.innerHTML='<div role="dialog" aria-modal="true" aria-labelledby="gwT"><div style="display:flex;gap:12px;align-items:center"><div style="width:48px;height:48px;border-radius:14px;background:#ede9fe;display:grid;place-items:center;font-size:24px">🔑</div><div><b id="gwT" style="font:800 1.35rem system-ui">Conectar con internet</b><div style="color:#6b5b86;font-size:.92rem">3 pasos · menos de 2 minutos · no se borra nada</div></div></div>'+
      '<div class="st"><i>1</i><div><b>Abrir GitHub</b><br><span>Se abre la página para crear la llave nueva.</span></div></div>'+
      '<div class="st"><i>2</i><div><b>Copiar la llave nueva</b><br><span>Póngale la fecha más larga para que no se venza.</span></div></div>'+
      '<div class="st"><i>3</i><div><b>Pegarla aquí</b><br><span>El programa revisa que sirva y después sube todo, juntándolo con lo que haya en internet.</span></div></div>'+
      '<div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap"><button type="button" id="gwGo" style="flex:1;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff">Empezar</button><button type="button" id="gwX" style="background:#f1edf8;color:#3b2a57">Cerrar</button></div></div>';
    document.body.appendChild(d);
    d.querySelector("#gwX").onclick=function(){d.remove()};d.onclick=function(ev){if(ev.target===d)d.remove()};
    d.querySelector("#gwGo").onclick=function(){d.remove();GHPUB.config(function(){try{if(typeof C.despuesConectar==="function")C.despuesConectar()}catch(_){}setTimeout(pinta,500)})}}
  new MutationObserver(pinta).observe(st,{childList:true,characterData:true,subtree:true});
  pinta();setInterval(pinta,5000);
})();
