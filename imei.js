// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 📱 IMEI de los celulares en Artículos y ventas: v.imei = [[imei1, imei2], …], uno por unidad (v.q).
// Las casillas salen solas si el artículo parece celular; en los demás, con el botón 📱 IMEI.
(function(){
  if(window.IMEI)return;
  var $=function(i){return document.getElementById(i)},e2=function(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
  var SI=/CELULAR|TELEFONO|SMARTPHONE|I ?PHONE|SAMSUNG|GALAXY|XIAOMI|XAOMI|REDMI|\bPOCO\b|MOTOROLA|\bMOTO\b|HONOR|INFINIX|TECNO|HUAWEI|OPPO|\bVIVO\b|REALME|NOKIA|\bZTE\b|\bPIXEL\b|\bHOT ?\d|\b[AS]\d\d\b/,
      NO=/CARGADOR|CABLE|COVER|ESTUCHE|FORRO|FUNDA|VIDRIO|PROTECTOR|MICA|AUDIFONO|PANTALLA|TELEVI|\bTV\b|RELOJ|WATCH|CONTROL|PARLANTE|BATERIA|LAVADORA|REFRI|COCINA|HORNO|SOPORTE|MEMORIA|CASCO|LLANTA|BUDS|AIRPOD/;
  var esCel=function(a){a=String(a||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase();return SI.test(a)&&!NO.test(a)};
  var dig=function(t){return String(t||"").replace(/\D/g,"").slice(0,15)};
  // el último número del IMEI comprueba los otros 14
  function bien(n){if(n.length!==15)return false;var s=0;for(var i=0;i<15;i++){var d=+n[i];if(i%2){d*=2;if(d>9)d-=9}s+=d}return s%10===0}
  function repetido(n,vid){return n.length===15&&AV&&AV.L.find(function(v){return v.id!==vid&&(v.imei||[]).some(function(p){return p.indexOf(n)>=0})})}
  function casillas(q,A,modelo){var h="";for(var i=0;i<q;i++){var p=A[i]||[];h+='<div class="imU"><b>'+(q>1?"📱 Celular "+(i+1):"📱 IMEI")+'</b>'+[0,1].map(function(j){return'<div><input class="imI" inputmode="numeric" autocomplete="off" maxlength="40" data-u="'+i+'" data-j="'+j+'" placeholder="IMEI '+(j+1)+(j?" (si trae)":"")+'" aria-label="IMEI '+(j+1)+(q>1?" del celular "+(i+1):"")+'" value="'+e2(p[j]||"")+'"><small></small></div>'}).join("")+"</div>"}return h}
  function leer(c){var A=[];c.querySelectorAll(".imI").forEach(function(i){var u=+i.dataset.u;(A[u]=A[u]||["",""])[+i.dataset.j]=dig(i.value)});return A}
  var hay=function(A){return A.some(function(p){return p[0]||p[1]})};
  // avisos debajo de cada casilla. Devuelve la primera que no tiene 15 números
  function revisar(c,vid){var mal=null,vis={};c.querySelectorAll(".imI").forEach(function(i){var n=dig(i.value),s=i.nextElementSibling,t="",col="#C2361F",r;
      if(n&&n.length<15){t="Lleva "+n.length+" de 15 números";col="#b45309";mal=mal||i}else if(n&&vis[n])t="⚠️ Está repetido aquí mismo";else if(n&&(r=repetido(n,vid)))t="⚠️ Ya está en la venta de "+r.cl+" · "+r.a;else if(n&&!bien(n))t="⚠️ Revíselo: parece mal escrito";else if(n){t="✓ Bien";col="#15803d"}
      if(n)vis[n]=1;s.textContent=t;s.style.color=col});return mal}
  // pegar los dos juntos, o leerlos con pistola de código de barras
  document.addEventListener("input",function(e){var i=e.target;if(!i.matches||!i.matches(".imI"))return;var c=i.closest(".im,#imC"),g=String(i.value).match(/\d{15}/g),L=[].slice.call(c.querySelectorAll(".imI"));
    if(g&&g.length>1){var k=L.indexOf(i);g.forEach(function(n,x){if(L[k+x])L[k+x].value=n})}else if(i.value!==dig(i.value))i.value=dig(i.value);
    revisar(c,c.dataset.vid||"")},true);

  var st=document.createElement("style");st.textContent=".vit .im{grid-column:1/-1;display:grid;gap:8px}.vit .im[hidden]{display:none}.imU{display:grid;grid-template-columns:120px 1fr 1fr;gap:8px;align-items:start;background:#F5F0FF;border-radius:10px;padding:8px 10px}.imU>b{padding-top:11px;font-size:.88rem;color:#5b21b6}.imU input{width:100%;box-sizing:border-box;height:42px;padding:0 10px;border:1px solid #DDD6FE;border-radius:10px;background:var(--surface);color:var(--ink);font:600 1rem var(--body);letter-spacing:.03em}.imU small{display:block;font-size:.76rem;font-weight:700;min-height:1.1em;margin-top:2px}.vit .imB{grid-column:1/-1;justify-self:start;height:auto;padding:5px 11px;font-size:.84rem;color:#6d28d9;border-color:#DDD6FE}.vit .imB[hidden]{display:none}@media(max-width:640px){.imU{grid-template-columns:1fr}.imU>b{padding:0}}"+
    "#imM{position:fixed;inset:0;z-index:9500;background:rgba(10,8,20,.62);display:grid;place-items:center;padding:14px}#imM[hidden]{display:none}#imC{background:var(--surface);color:var(--ink);border-radius:18px;width:min(640px,100%);max-height:90vh;overflow:auto;padding:18px;box-sizing:border-box;display:grid;gap:10px}#imC h3{margin:0;font-family:var(--display)}#imC .b{display:flex;gap:8px;flex-wrap:wrap}";document.head.appendChild(st);

  // ---- en "Agregar una venta": se llama cada vez que cambia una línea
  function linea(d,q){var c=d.querySelector(".im"),b=d.querySelector(".imB");if(!c){b=document.createElement("button");b.type="button";b.className="imB";b.textContent="📱 Poner IMEI";b.onclick=function(){d.dataset.im="1";linea(d,vCant(d));c.querySelector(".imI").focus()};c=document.createElement("div");c.className="im";d.appendChild(b);d.appendChild(c)}
    var a=d.querySelector(".va").value,A=leer(c),ve=d.dataset.im==="1"||esCel(a)||hay(A);q=Math.min(q,50);c.hidden=!ve;b.hidden=ve||!a.trim();
    if(ve&&c.querySelectorAll(".imU").length!==q){c.innerHTML=casillas(q,A);revisar(c,"")}}
  function tomar(d){var c=d.querySelector(".im");return c&&!c.hidden?leer(c):[]}
  function falta(d){var c=d.querySelector(".im");return c&&!c.hidden?revisar(c,""):null}

  // ---- en la lista
  function celda(v){var n=0;(v.imei||[]).forEach(function(p){if(p[0]||p[1])n++});return n||esCel(v.a)?'<button type="button" class="xadjb'+(n?" si":"")+'" data-imei="'+e2(v.id)+'" title="'+(n?"Ver o corregir los IMEI":"Poner los IMEI")+'">'+(n?"📱 "+(n>1||(+v.q||1)>1?n+" de "+(+v.q||1):"…"+(v.imei[0][0]||v.imei[0][1]).slice(-4)):"📱 +")+"</button>":'<button type="button" class="xadjb" style="opacity:.45" data-imei="'+e2(v.id)+'" title="Poner IMEI">+</button>'}
  var M=document.createElement("div");M.id="imM";M.hidden=true;M.innerHTML='<div id="imC" role="dialog" aria-modal="true"></div>';document.body.appendChild(M);var ab=null;
  var venta=function(id){return AV&&AV.L.find(function(v){return v.id===id})};
  function abrir(id){var v=venta(id);if(!v)return;ab=id;var q=Math.min(50,Math.max(+v.q||1,(v.imei||[]).length)),c=$("imC");c.dataset.vid=id;c.innerHTML="<h3>📱 IMEI de "+e2(v.a)+'</h3><div style="color:var(--muted)">'+e2(v.cl)+(q>1?" · "+q+" unidades":"")+"</div>"+casillas(q,v.imei||[])+'<div class="b"><button type="button" class="btn main" id="imG">💾 Guardar</button><button type="button" class="btn act" id="imX">Cerrar</button></div>';M.hidden=false;revisar(c,id);c.querySelector(".imI").focus()}
  function guardar(){var v=venta(ab),c=$("imC");if(!v)return;var m=revisar(c,ab);if(m){toast("✋ El IMEI lleva 15 números");m.focus();return}var A=leer(c);if(hay(A))v.imei=A;else delete v.imei;if(!v.web)v.ed=1;M.hidden=true;
    var td=document.querySelector('#aTbl tr[data-row="'+CSS.escape(v.id)+'"] [data-xc="imei"]');if(td)td.innerHTML=celda(v);xGuardar();if($("ckM").hidden)toast("📱 IMEI guardado")}
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-imei]");if(b)return abrir(b.dataset.imei);if(e.target===M||e.target.id==="imX")M.hidden=true;if(e.target.id==="imG")guardar()});
  M.addEventListener("keydown",function(e){if(e.key==="Escape")M.hidden=true;if(e.key==="Enter"&&e.target.matches(".imI")){e.preventDefault();var L=[].slice.call(M.querySelectorAll(".imI")),n=L[L.indexOf(e.target)+1];(n||$("imG")).focus()}});
  function texto(v){return(v.imei||[]).map(function(p){return p.filter(Boolean).join(" / ")}).filter(Boolean).join("; ")}
  window.IMEI={linea:linea,tomar:tomar,falta:falta,celda:celda,texto:texto,hay:hay,bien:bien,esCel:esCel};
  try{if(!$("art").hidden&&AV){vCalc();aRender()}}catch(_){}
})();
