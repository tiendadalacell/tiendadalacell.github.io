// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 📎 Fotos y PDF de las facturas en Artículos y ventas.
// Cada archivo se guarda en este aparato (IndexedDB "dalacell-facturas") y sube solo a Google Drive,
// carpeta "DALACELL Facturas", con el mismo Apps Script de las copias (respaldo-drive.html).
// En la venta queda v.adj=[{id,n,t}]. El id va en el nombre del archivo de Drive: así se encuentra desde otro aparato.
(function(){
  if(window.FACTURAS)return;
  var $=function(i){return document.getElementById(i)},MAX=15*1048576,KU="dalacell-facturas-drive",viejo=false,subiendo=false,abierta=null,form=[];
  var e2=function(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
  var bd=null;
  function db(){return bd||(bd=new Promise(function(ok,no){var r=indexedDB.open("dalacell-facturas",1);r.onupgradeneeded=function(){r.result.createObjectStore("arch",{keyPath:"id"})};r.onsuccess=function(){ok(r.result)};r.onerror=function(){bd=null;no(r.error)}}))}
  function op(modo,f){return db().then(function(d){return new Promise(function(ok,no){var t=d.transaction("arch",modo),q=f(t.objectStore("arch"));t.oncomplete=function(){ok(q&&q.result)};t.onerror=t.onabort=function(){no(t.error)}})})}
  var poner=function(x){return op("readwrite",function(s){return s.put(x)})},leer=function(id){return op("readonly",function(s){return s.get(id)})},todos=function(){return op("readonly",function(s){return s.getAll()})};
  function urls(){try{return JSON.parse(localStorage.getItem(KU)||"{}")||{}}catch(_){return{}}}
  function guion(){var u="";try{u=localStorage.getItem("dalacell-drive-script")||""}catch(_){}return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)?u:""}

  // las fotos se achican (se siguen leyendo bien) para que suban rápido
  async function achicar(f){if(!/^image\//.test(f.type)||/gif|svg/.test(f.type))return f;
    try{var b=await createImageBitmap(f,{imageOrientation:"from-image"}),k=Math.min(1,2000/Math.max(b.width,b.height)),c=document.createElement("canvas");c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);
      var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);
      var j=await new Promise(function(r){c.toBlob(r,"image/jpeg",.85)});return j&&(j.size<f.size||!/jpe?g|png/.test(f.type))?j:f}catch(_){return f}}
  async function recibir(L){var R=[];for(var i=0;i<L.length;i++){var f=L[i],pdf=f.type==="application/pdf"||/\.pdf$/i.test(f.name);
      if(!pdf&&!/^image\//.test(f.type)){toast("✋ Solo fotos o PDF: "+f.name);continue}
      if(f.size>MAX&&pdf){toast("✋ Ese PDF pesa más de 15 MB: "+f.name);continue}
      var b=pdf?f:await achicar(f);if(b.size>MAX){toast("✋ Esa foto pesa demasiado: "+f.name);continue}
      R.push({id:"fac"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),n:f.name||(pdf?"factura.pdf":"foto.jpg"),t:pdf?"pdf":"img",blob:b,mime:pdf?"application/pdf":b.type||"image/jpeg"})}
    return R}
  // guarda los archivos y los liga a una o varias ventas
  async function ligar(ventas,A){if(!A.length||!ventas.length)return false;var v=ventas[0];
    try{for(var i=0;i<A.length;i++)await poner({id:A[i].id,n:A[i].n,t:A[i].t,mime:A[i].mime,blob:A[i].blob,f:v.f||"",cl:v.cl||"",a:ventas.map(function(x){return x.a}).join(", ").slice(0,60),fac:v.fac||"",creado:Date.now(),sub:0})}
    catch(_){toast("⚠️ No se pudo guardar la factura en este aparato: la memoria está llena");return false}
    try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}
    ventas.forEach(function(x){x.adj=(x.adj||[]).concat(A.map(function(z){return{id:z.id,n:z.n,t:z.t}}));if(!x.web)x.ed=1});return true}

  function b64(b){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(",")[1])};r.onerror=no;r.readAsDataURL(b)})}
  // solo se sube lo que quedó ligado a una venta guardada (si canceló la clave, no se sube)
  function ligados(){var s={};try{((JSON.parse(localStorage.getItem(AK)||"null")||{}).L||[]).forEach(function(v){(v.adj||[]).forEach(function(x){s[x.id]=1})})}catch(_){}return s}
  async function subir(aviso){var u=guion();if(subiendo||!u||navigator.onLine===false)return;subiendo=true;
    try{var s=ligados(),P=(await todos()).filter(function(x){return!x.sub&&s[x.id]});
      for(var i=0;i<P.length;i++){var x=P[i],j;
        try{var r=await fetch(u,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({tipo:"factura-dalacell",id:x.id,nombre:x.n,mime:x.mime,fecha:x.f,cliente:x.cl,articulo:x.a,factura:x.fac,datos:await b64(x.blob)})});j=await r.json()}
        catch(_){break}
        if(!j.ok){viejo=/no es una copia/i.test(j.error||"");if(aviso&&!viejo)toast("⚠️ Google Drive no guardó la factura: "+(j.error||""));break}
        viejo=false;x.sub=Date.now();await poner(x);var m=urls();m[x.id]=j.url||"";try{localStorage.setItem(KU,JSON.stringify(m))}catch(_){}}}
    catch(_){}finally{subiendo=false;pinta()}}

  // ---- ventana de una venta
  var st=document.createElement("style");st.textContent=".xadj{text-align:center}.xadjb{border:1px solid var(--line);background:var(--surface);border-radius:9px;padding:5px 9px;cursor:pointer;font:700 .85rem var(--body);color:var(--muted);white-space:nowrap}.xadjb.si{border-color:#7C3AED;color:#6d28d9;background:#F5F0FF}"+
    "#fcM{position:fixed;inset:0;z-index:9500;background:rgba(10,8,20,.62);display:grid;place-items:center;padding:14px}#fcM[hidden]{display:none}#fcC{background:var(--surface);color:var(--ink);border-radius:18px;width:min(640px,100%);max-height:90vh;overflow:auto;padding:18px;box-sizing:border-box}#fcC h3{margin:0;font-family:var(--display)}"+
    ".fcL{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin:14px 0}.fcI{border:1px solid var(--line);border-radius:12px;padding:8px;display:grid;gap:6px;align-content:start}.fcI .p{height:130px;border:0;border-radius:8px;background:var(--bg) top/cover no-repeat;cursor:pointer;font-size:2.2rem;width:100%}.fcI .n{font-size:.78rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fcI .e{font-size:.76rem;font-weight:700}.fcB{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.fcA{background:#FEF3C7;color:#78350F;border-radius:12px;padding:10px 12px;margin:10px 0 0;font-size:.9rem}.fcA a{color:#6d28d9;font-weight:800}"+
    ".vfL{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.vfL span{background:#F5F0FF;color:#6d28d9;border-radius:8px;padding:4px 8px;font-size:.8rem;font-weight:700}.vfL button{border:0;background:none;color:#C2361F;font-weight:800;cursor:pointer;margin-left:4px}";document.head.appendChild(st);
  var M=document.createElement("div");M.id="fcM";M.hidden=true;M.innerHTML='<div id="fcC" role="dialog" aria-modal="true" aria-labelledby="fcT"></div>';document.body.appendChild(M);
  var vistas=[];function limpia(){vistas.forEach(function(u){URL.revokeObjectURL(u)});vistas=[]}
  function cerrar(){M.hidden=true;abierta=null;limpia()}
  function venta(id){return AV&&AV.L.find(function(x){return x.id===id})}
  async function pinta(){if(!abierta)return;var id=abierta,v=venta(id);if(!v){cerrar();return}
    var A=v.adj||[],R=await Promise.all(A.map(function(x){return leer(x.id).catch(function(){return null})}));if(abierta!==id)return;limpia();
    var pend=R.some(function(r){return r&&!r.sub});
    $("fcC").innerHTML='<div class="fcB" style="justify-content:space-between"><h3 id="fcT">📎 Facturas de '+e2(v.cl)+'</h3><button type="button" class="btn act small" data-fc="x">Cerrar</button></div><div style="color:var(--muted)">'+e2(v.a)+(v.fac?" · factura "+e2(v.fac):"")+'</div>'+
      (A.length?'<div class="fcL">'+A.map(function(x,i){var r=R[i],bg="";if(r&&x.t==="img"){var u=URL.createObjectURL(r.blob);vistas.push(u);bg=' style="background-image:url('+u+')"'}
        var en=r?r.sub:true;return'<div class="fcI"><button type="button" class="p" data-fc="ver" data-i="'+i+'"'+bg+' aria-label="Ver '+e2(x.n)+'">'+(bg?"":x.t==="pdf"?"📄":"🖼️")+'</button><div class="n" title="'+e2(x.n)+'">'+e2(x.n)+'</div><div class="e" style="color:'+(en?"#15803d":"#b45309")+'">'+(r?en?"☁️ En Google Drive":"⏳ Falta subir a Drive":"☁️ Está en Google Drive")+'</div><div class="fcB"><button type="button" class="btn act small" data-fc="ver" data-i="'+i+'">Ver</button><button type="button" class="btn ghost small" data-fc="quitar" data-i="'+i+'">Quitar</button></div></div>'}).join("")+'</div>':'<p>Todavía no tiene facturas. Agregue una foto o un PDF.</p>')+
      '<div class="fcB"><label class="btn main" style="cursor:pointer;text-transform:none;letter-spacing:0;font-size:.95rem;margin:0">➕ Agregar foto o PDF<input type="file" id="fcF" accept="image/*,application/pdf" multiple hidden></label>'+(pend&&guion()&&!viejo?'<button type="button" class="btn act" data-fc="subir">☁️ Subir ahora</button>':"")+'</div>'+
      (pend&&(viejo||!guion())?'<div class="fcA">Está guardada en este aparato. Para que suba a Google Drive falta '+(viejo?"actualizar el código de las copias":"activar Google Drive en este aparato")+' una sola vez: <a href="respaldo-drive.html">ver los pasos</a></div>':"")}
  function abrir(id){abierta=id;M.hidden=false;$("fcC").textContent="";pinta()}
  async function ver(x){var w=window.open("","_blank"),r=null;try{r=await leer(x.id)}catch(_){}
    var u=r?URL.createObjectURL(r.blob):urls()[x.id]||"https://drive.google.com/drive/search?q="+encodeURIComponent(x.id);
    if(w)w.location.href=u;else location.href=u;if(r)setTimeout(function(){URL.revokeObjectURL(u)},120000)}
  M.addEventListener("click",function(e){if(e.target===M)return cerrar();var b=e.target.closest("[data-fc]");if(!b)return;var k=b.dataset.fc,v=venta(abierta);if(k==="x")return cerrar();if(!v)return;
    if(k==="ver")return ver(v.adj[+b.dataset.i]);
    if(k==="subir"){toast("☁️ Subiendo…");return subir(true)}
    if(k==="quitar"){if(!b.dataset.armed){b.dataset.armed=1;b.textContent="¿Quitar? Toque otra vez";setTimeout(function(){if(b.isConnected){delete b.dataset.armed;b.textContent="Quitar"}},3500);return}
      v.adj.splice(+b.dataset.i,1);if(!v.adj.length)delete v.adj;if(!v.web)v.ed=1;boton(v);xGuardar();pinta()}});
  addEventListener("keydown",function(e){if(e.key==="Escape"&&!M.hidden)cerrar()});
  M.addEventListener("change",async function(e){if(e.target.id!=="fcF")return;var id=abierta,A=await recibir([].slice.call(e.target.files)),v=venta(id);if(!v||!A.length)return;
    if(await ligar([v],A)){boton(v);cerrar();xGuardar();toast("📎 Factura guardada");if($("ckM").hidden)abrir(id);setTimeout(subir,600)}});
  function boton(v){var td=document.querySelector('#aTbl tr[data-row="'+CSS.escape(v.id)+'"] [data-xc="adj"]');if(td)td.innerHTML=celda(v)}
  function celda(v){var n=(v.adj||[]).length;return'<button type="button" class="xadjb'+(n?" si":"")+'" data-adj="'+e2(v.id)+'" title="'+(n?"Ver las facturas":"Agregar foto o PDF de la factura")+'">'+(n?"📎 "+n:"📎 +")+"</button>"}
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-adj]");if(b)abrir(b.dataset.adj)});

  // ---- en "Agregar una venta"
  function pintaForm(){var d=$("vfL");if(d)d.innerHTML=form.map(function(x,i){return"<span>"+(x.t==="pdf"?"📄 ":"🖼️ ")+e2(x.n.slice(0,26))+'<button type="button" data-vfx="'+i+'" aria-label="Quitar">✕</button></span>'}).join("")}
  document.addEventListener("change",async function(e){if(e.target.id!=="vFoto")return;var L=[].slice.call(e.target.files);e.target.value="";form=form.concat(await recibir(L));pintaForm()});
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-vfx]");if(b){form.splice(+b.dataset.vfx,1);pintaForm()}});
  setInterval(function(){if(!document.hidden)subir()},60000);setTimeout(subir,5000);addEventListener("online",function(){subir()});
  window.FACTURAS={celda:celda,subir:subir,vaciar:function(){form=[];pintaForm()},tomar:async function(ventas){var A=form;if(!A.length)return true;var ok=await ligar(ventas,A);if(ok)setTimeout(subir,1500);return ok}};
  try{if(!$("art").hidden&&AV)aRender()}catch(_){}
})();
