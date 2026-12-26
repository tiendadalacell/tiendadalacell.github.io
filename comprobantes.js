// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 🧾 Foto o PDF del comprobante en los abonos de clientes (admin-clientes.html).
// Igual que facturas.js: se guarda en este aparato (IndexedDB "dalacell-facturas", con cb:1) y sube solo a Google Drive,
// carpeta "DALACELL Facturas" (el Apps Script solo acepta ids que empiecen con "fac"). En el abono queda a.adj=[{id,n,t}]. El cliente no lo ve (armarClientes no lo publica).
(function(){
  if(window.COMPROB)return;
  var $=function(i){return document.getElementById(i)},MAX=15*1048576,KU="dalacell-facturas-drive",subiendo=false,bd=null,H=function(){return window.__acH||{}},D=function(){try{return __acDB()}catch(_){return null}};
  var e2=function(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})},toast=function(t){H().toast(t)};
  function db(){return bd||(bd=new Promise(function(ok,no){var r=indexedDB.open("dalacell-facturas",1);r.onupgradeneeded=function(){r.result.createObjectStore("arch",{keyPath:"id"})};r.onsuccess=function(){ok(r.result)};r.onerror=function(){bd=null;no(r.error)}}))}
  function op(modo,f){return db().then(function(d){return new Promise(function(ok,no){var t=d.transaction("arch",modo),q=f(t.objectStore("arch"));t.oncomplete=function(){ok(q&&q.result)};t.onerror=t.onabort=function(){no(t.error)}})})}
  var poner=function(x){return op("readwrite",function(s){return s.put(x)})},leer=function(id){return op("readonly",function(s){return s.get(id)})},todos=function(){return op("readonly",function(s){return s.getAll()})};
  function urls(){try{return JSON.parse(localStorage.getItem(KU)||"{}")||{}}catch(_){return{}}}
  function guion(){var u="";try{u=localStorage.getItem("dalacell-drive-script")||""}catch(_){}return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)?u:""}
  async function achicar(f){if(!/^image\//.test(f.type)||/gif|svg/.test(f.type))return f;
    try{var b=await createImageBitmap(f,{imageOrientation:"from-image"}),k=Math.min(1,1800/Math.max(b.width,b.height)),c=document.createElement("canvas");c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);
      var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);
      var j=await new Promise(function(r){c.toBlob(r,"image/jpeg",.85)});return j&&(j.size<f.size||!/jpe?g|png/.test(f.type))?j:f}catch(_){return f}}
  // guarda el archivo en el aparato y devuelve lo que va en el abono; null = no se pudo
  async function tomar(f,x){if(!f)return null;var pdf=f.type==="application/pdf"||/\.pdf$/i.test(f.name);if(!pdf&&!/^image\//.test(f.type)){toast("✋ Solo foto o PDF");return null}
    var b=pdf?f:await achicar(f);if(b.size>MAX){toast("✋ Ese archivo pesa más de 15 MB");return null}
    var z={id:"faccmp"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),n:f.name||(pdf?"comprobante.pdf":"foto.jpg"),t:pdf?"pdf":"img"};
    try{await poner({id:z.id,n:z.n,t:z.t,cb:1,mime:pdf?"application/pdf":b.type||"image/jpeg",blob:b,f:x.f||"",cl:x.cl||"",a:"Comprobante "+(x.fp||"")+" "+Math.round(x.m||0),fac:"",creado:Date.now(),sub:0})}catch(_){toast("⚠️ No se pudo guardar la foto: la memoria de este aparato está llena");return null}
    try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}
    return z}
  function b64(b){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(",")[1])};r.onerror=no;r.readAsDataURL(b)})}
  // solo sube lo que quedó en un abono guardado
  async function subir(){var u=guion(),d=D();if(subiendo||!u||!d||!d.clientes||navigator.onLine===false)return;subiendo=true;
    try{var s={};d.clientes.forEach(function(c){(c.abonos||[]).forEach(function(a){(a.adj||[]).forEach(function(x){s[x.id]=1})})});var P=(await todos()).filter(function(x){return x.cb&&!x.sub&&s[x.id]});
      for(var i=0;i<P.length;i++){var x=P[i],j;try{var r=await fetch(u,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({tipo:"factura-dalacell",id:x.id,nombre:x.n,mime:x.mime,fecha:x.f,cliente:x.cl,articulo:x.a,factura:"",datos:await b64(x.blob)})});j=await r.json()}catch(_){break}
        if(!j.ok)break;x.sub=Date.now();await poner(x);var m=urls();m[x.id]=j.url||"";try{localStorage.setItem(KU,JSON.stringify(m))}catch(_){}}}
    catch(_){}finally{subiendo=false}}
  // ---- ver, agregar o quitar desde la línea del abono
  var st=document.createElement("style");st.textContent=".cmpb{border:1px solid var(--line);background:none;border-radius:8px;padding:2px 8px;margin-left:6px;cursor:pointer;font:700 .78rem var(--body);color:var(--muted)}.cmpb.si{border-color:#7C3AED;color:#6d28d9;background:#F5F0FF}#cmpM{position:fixed;inset:0;z-index:9500;background:rgba(10,8,20,.66);display:grid;place-items:center;padding:12px}#cmpM[hidden]{display:none}#cmpC{background:var(--surface,#fff);color:var(--ink);border-radius:18px;width:min(520px,100%);max-height:92vh;overflow:auto;padding:16px;box-sizing:border-box;display:grid;gap:12px}#cmpC h3{margin:0;font-family:var(--display)}#cmpC img{width:100%;max-height:58vh;object-fit:contain;background:#111;border-radius:12px}#cmpC .b{display:flex;gap:8px;flex-wrap:wrap}#cmpC label.btn{cursor:pointer;margin:0;text-transform:none;letter-spacing:0;font-size:.95rem}";document.head.appendChild(st);
  var M=document.createElement("div");M.id="cmpM";M.hidden=true;M.innerHTML='<div id="cmpC" role="dialog" aria-modal="true" aria-label="Comprobante"></div>';document.body.appendChild(M);
  var ab=null,vista="";function cerrar(){M.hidden=true;ab=null;if(vista){URL.revokeObjectURL(vista);vista=""}}
  function busca(){var c=ab&&D().clientes.find(function(z){return z.id===ab.c});return c&&(c.abonos||[])[ab.i]&&{c:c,a:c.abonos[ab.i]}}
  async function abrir(cid,i){ab={c:cid,i:+i};var o=busca();if(!o)return cerrar();var x=(o.a.adj||[])[0],r=null;if(x)try{r=await leer(x.id)}catch(_){}
    if(vista)URL.revokeObjectURL(vista);vista=r?URL.createObjectURL(r.blob):"";var u=x&&(urls()[x.id]||"https://drive.google.com/drive/search?q="+encodeURIComponent(x.id));
    $("cmpC").innerHTML="<h3>🧾 Comprobante</h3><div>"+e2(o.c.n)+" · <b>"+H().money(o.a.m)+"</b> · "+e2(H().fdate(o.a.f))+"</div>"+(x?(r&&x.t==="img"?'<img alt="Comprobante" src="'+vista+'">':"")+'<div style="font-weight:700;color:'+(!r||r.sub?"#15803d":"#b45309")+'">'+(!r?"☁️ Está en Google Drive (se puso desde otro aparato)":r.sub?"☁️ Guardado en Google Drive":guion()?"⏳ Guardado aquí, sube solo a Google Drive":"⏳ Guardado en este aparato. Falta activar Google Drive aquí")+"</div>":"<p style='margin:0'>Todavía no tiene comprobante.</p>")+
      '<div class="b">'+(x?'<a class="btn main" target="_blank" rel="noopener" href="'+e2(r?vista:u)+'">Abrir</a><button type="button" class="btn ghost" data-cm="quitar">Quitar</button>':'<label class="btn main">📷 Poner foto o PDF<input type="file" id="cmpF" accept="image/*,application/pdf" hidden></label>')+'<button type="button" class="btn ghost" data-cm="x">Cerrar</button></div>';M.hidden=false}
  async function guarda(){await H().saveDraft();try{H().renderEditor()}catch(_){}}
  M.addEventListener("click",async function(e){if(e.target===M)return cerrar();var b=e.target.closest("[data-cm]");if(!b)return;if(b.dataset.cm==="x")return cerrar();var o=busca();if(!o)return cerrar();
    if(!b.dataset.armed){b.dataset.armed=1;b.textContent="¿Quitar? Toque otra vez";setTimeout(function(){if(b.isConnected){delete b.dataset.armed;b.textContent="Quitar"}},3500);return}o.a.adj="";cerrar();await guarda();toast("Comprobante quitado")});
  M.addEventListener("change",async function(e){if(e.target.id!=="cmpF")return;var f=e.target.files[0],o=busca();if(!f||!o)return;var z=await tomar(f,{f:o.a.f,m:o.a.m,fp:o.a.fp,cl:o.c.n});o=busca();if(!z||!o)return;o.a.adj=[z];cerrar();await guarda();toast("🧾 Comprobante guardado");setTimeout(subir,800)});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!M.hidden)cerrar()});
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-cmp]");if(b){e.preventDefault();e.stopPropagation();var p=b.dataset.cmp.split("|");abrir(p[0],p[1])}},true);
  // botón para escoger el archivo dentro de un formulario de abono
  function campo(id){return'<label class="cmpc" style="display:flex;align-items:center;gap:8px;cursor:pointer;text-transform:none;letter-spacing:0;font-size:.95rem;border:1px dashed #a78bfa;border-radius:12px;padding:10px 12px;color:#6d28d9;font-weight:700">📷 <span>Foto del comprobante <small style="font-weight:500">(opcional)</small></span><input type="file" id="'+id+'" accept="image/*,application/pdf" hidden></label>'}
  document.addEventListener("change",function(e){var l=e.target.closest&&e.target.closest(".cmpc");if(!l)return;var f=e.target.files[0];l.querySelector("span").innerHTML=f?"✅ "+e2(f.name.slice(0,34)):'Foto del comprobante <small style="font-weight:500">(opcional)</small>'});
  setInterval(function(){if(!document.hidden)subir()},60000);setTimeout(subir,7000);addEventListener("online",subir);
  window.COMPROB={campo:campo,tomar:tomar,subir:subir,boton:function(cid,i,a){var n=(a.adj||[]).length;return'<button type="button" class="cmpb'+(n?" si":"")+'" data-cmp="'+e2(cid)+"|"+i+'" title="'+(n?"Ver el comprobante":"Poner foto del comprobante")+'">'+(n?"🧾 Ver comprobante":"📷 +")+"</button>"}};
})();
