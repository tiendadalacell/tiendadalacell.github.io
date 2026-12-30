/* DALACELL STORE · 🏷️ Precios por grupo: escoge categoría o proveedor, marca productos y pone un precio a todos.
   Enseña el resumen antes de aplicar, pide la clave del dueño y se puede deshacer. No publica nada.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  if(window.SUB||!window.__pgr)return;
  var A=window.__pgr,ad=document.getElementById("addCat");if(!ad)return;
  var $=function(i){return document.getElementById(i)},esc=A.esc,fmt=function(v){return"₡"+Math.round(+v||0).toLocaleString("en-US")};
  var nrm=function(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")};
  var st=document.createElement("style");st.textContent=
  "#pgBg{position:fixed;inset:0;z-index:9990;background:#0b0710;color:#f3e8ff;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif}#pgBg[hidden]{display:none}"+
  "#pgBg *{box-sizing:border-box}#pgBg button,#pgBg input,#pgBg select{font:600 15px Inter,system-ui,sans-serif}"+
  "#pgBg .ph{display:flex;align-items:center;gap:12px;padding:12px 20px;background:linear-gradient(90deg,#4c1d95,#7c3aed)}#pgBg .ph h2{flex:1;margin:0;font-size:1.2rem;color:#fff}"+
  "#pgBg .b{min-height:44px;border:1px solid #6d28d9;background:#1b1030;color:#e9d5ff;border-radius:12px;padding:8px 16px;cursor:pointer}#pgBg .b.m{background:#7c3aed;border-color:#a855f7;color:#fff}#pgBg .b:disabled{opacity:.45;cursor:not-allowed}#pgBg :focus-visible{outline:3px solid #fde68a;outline-offset:2px}"+
  "#pgBg .fi{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;padding:14px 20px 8px}#pgBg label.c{display:flex;flex-direction:column;gap:5px;font-size:13px;color:#c4b5fd;font-weight:600;min-width:0}"+
  "#pgBg .fi input,#pgBg .fi select,#pgPr{width:100%;min-height:46px;border-radius:12px;border:1px solid #4c2d7d;background:#150b24;color:#fff;padding:8px 12px}"+
  "#pgBg .t{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:6px 20px 12px}#pgBg .t .n{flex:1;min-width:150px;color:#c4b5fd;font-size:14px}#pgBg label{text-transform:none!important;letter-spacing:0!important;margin:0}#pgBg label.k{color:#e9d5ff!important;flex-direction:row;align-items:center;gap:8px;cursor:pointer;min-height:44px;font-size:14px}#pgBg input[type=checkbox]{margin:0!important;flex:none;width:22px;height:22px;accent-color:#a855f7}"+
  "#pgL{flex:1;min-height:0;overflow:auto;grid-auto-rows:max-content;padding:4px 20px 20px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;align-content:start}"+
  "#pgL .p{position:relative;display:block;min-height:176px;border:2px solid #2e1a4d;background:#150b24;color:#f3e8ff;border-radius:14px;padding:0 0 10px;text-align:left;cursor:pointer;overflow:hidden}#pgL .p[aria-pressed=true]{border-color:#a855f7;background:#24113f}"+
  "#pgL .im{height:120px;background:#fff;display:flex;align-items:center;justify-content:center}#pgL .im img{width:100%;height:100%;object-fit:contain}#pgL .im span{color:#6b7280;font-size:13px}#pgL .p b{display:block;padding:8px 10px 2px;font-size:13px;line-height:1.3}#pgL .p i{display:block;padding:0 10px;font-style:normal;font-size:13px;color:#fcd34d}#pgL .p i.s{color:#86efac}"+
  "#pgL .v{position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:8px;border:2px solid #7c3aed;background:#fff;color:#fff;display:flex;align-items:center;justify-content:center;font-size:17px}#pgL .p[aria-pressed=true] .v{background:#7c3aed}"+
  "#pgL .mas{grid-column:1/-1}#pgL .va{grid-column:1/-1;text-align:center;color:#c4b5fd;padding:40px 10px}"+
  "#pgBg .pf{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 20px;background:#150b24;border-top:1px solid #4c2d7d}#pgBg .pf .n{flex:1;min-width:140px;font-size:16px}#pgPr{width:190px!important;font-size:18px!important}"+
  "#pgC{position:absolute;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;padding:16px}#pgC[hidden]{display:none}#pgC .d{background:#1b1030;border:1px solid #7c3aed;border-radius:18px;padding:22px;max-width:460px;width:100%}#pgC h3{margin:0 0 12px;font-size:1.25rem;color:#fff}#pgC p{margin:0 0 10px;line-height:1.5}#pgC .w{color:#fcd34d}#pgC .r{display:flex;gap:10px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap}"+
  "@media(max-width:700px){#pgBg .fi{grid-template-columns:1fr 1fr;padding:10px 12px 4px;gap:8px}#pgBg .fi .q{grid-column:1/-1}#pgBg .t,#pgBg .pf{padding-left:12px;padding-right:12px}#pgL{padding:4px 12px 16px;grid-template-columns:repeat(2,1fr);gap:8px}#pgBg .ph{padding:10px 12px}#pgBg .ph h2{font-size:1.05rem}#pgBg .pf .n{flex-basis:100%}#pgPr{flex:1;width:auto!important;min-width:0}}";
  document.head.appendChild(st);
  var d=document.createElement("div");d.id="pgBg";d.hidden=true;d.tabIndex=-1;d.style.outline="none";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Precios por grupo");
  d.innerHTML='<div class="ph"><h2>🏷️ Precios por grupo</h2><button class="b" id="pgU" type="button" hidden>↩️ Deshacer</button><button class="b" id="pgX" type="button">✕ Cerrar</button></div>'+
  '<div class="fi"><label class="c">Categoría<select id="pgK"></select></label><label class="c">Proveedor<select id="pgV"></select></label><label class="c q">Buscar<input id="pgQ" placeholder="Ej.: nike, puma, gorra"></label></div>'+
  '<div class="t"><span class="n" id="pgN" aria-live="polite"></span><label class="k"><input type="checkbox" id="pgS" checked> Solo los que no tienen precio</label><button class="b" id="pgT" type="button"></button></div>'+
  '<div id="pgL"></div><div class="pf"><span class="n" id="pgM" aria-live="polite"></span><input id="pgPr" inputmode="numeric" placeholder="₡ Precio" aria-label="Precio para los marcados"><button class="b m" id="pgA" type="button">Poner precio</button></div>'+
  '<div id="pgC" hidden><div class="d" id="pgD"></div></div>';
  document.body.appendChild(d);
  var M={},L=[],sel=new Set(),lim=60,und=null,G={};
  function prov(id){return(M[id]&&M[id].pv)||G[id]||""}
  function grupos(){fetch("lotes-fotos.json").then(function(r){return r.json()}).then(function(j){(j.lotes||[]).forEach(function(l){var c={},t=0,m="";l.ids.forEach(function(x){var p=M[x]&&M[x].pv;if(p){t++;c[p]=(c[p]||0)+1;if(!m||c[p]>c[m])m=p}});if(m&&c[m]/t>=.9)l.ids.forEach(function(x){if(!M[x])G[x]=m})});provs();pinta()}).catch(function(){})}
  function todos(){var o=[];A.C().forEach(function(c,k){c.items.forEach(function(i){if(String(i.n||"").trim())o.push({i:i,k:k,c:c.cat})})});return o}
  function provs(){var v=$("pgV").value,s={};todos().forEach(function(x){var p=prov(x.i.id);if(p)s[p]=(s[p]||0)+1});
    $("pgV").innerHTML='<option value="">Todos</option>'+Object.keys(s).sort().map(function(p){return'<option value="'+esc(p)+'">'+esc(p)+" ("+s[p]+")</option>"}).join("")+'<option value="?">Sin proveedor</option>';$("pgV").value=v}
  function filtra(){var k=$("pgK").value,v=$("pgV").value,q=nrm($("pgQ").value).split(/\s+/).filter(Boolean),s=$("pgS").checked;
    L=todos().filter(function(x){if(k!==""&&x.k!==+k)return false;var p=prov(x.i.id);if(v==="?"?p:v&&p!==v)return false;if(s&&+x.i.p>0)return false;var t=nrm(x.i.n+" "+(x.i.d||""));return q.every(function(w){return t.indexOf(w)>=0})});L=L.filter(function(x){return x.i.img}).concat(L.filter(function(x){return!x.i.img}))}
  function pinta(){filtra();$("pgL").innerHTML=L.slice(0,lim).map(function(x){var i=x.i,p=+i.p>0;return'<button type="button" class="p" data-id="'+esc(i.id)+'" aria-pressed="'+sel.has(i.id)+'"><span class="v" aria-hidden="true">✓</span><span class="im">'+(i.img?'<img src="'+esc(i.img)+'" alt="" loading="lazy">':"<span>Sin foto</span>")+"</span><b>"+esc(i.n)+'</b><i class="'+(p?"s":"")+'">'+(p?fmt(i.p):"Sin precio")+"</i></button>"}).join("")+(L.length>lim?'<button type="button" class="b mas" id="pgMas">Ver 60 más ('+(L.length-lim)+" quedan)</button>":"")||'<p class="va">No hay productos con ese filtro.</p>';cuenta()}
  function cuenta(){var n=sel.size,td=L.length&&L.every(function(x){return sel.has(x.i.id)});
    $("pgN").textContent=L.length.toLocaleString("en-US")+(L.length===1?" producto":" productos");$("pgT").textContent=td?"Quitar las marcas":"Marcar los "+L.length.toLocaleString("en-US");$("pgT").disabled=!L.length;
    $("pgM").innerHTML=n?"<b>"+n.toLocaleString("en-US")+"</b> marcado"+(n>1?"s":""):"Marque los productos";$("pgA").disabled=!n;$("pgU").hidden=!und}
  function cambia(){sel.clear();lim=60;$("pgL").scrollTop=0;pinta()}
  function abre(){try{M=JSON.parse(localStorage.getItem("dalacell-prodprov")||"{}")||{}}catch(_){M={}}
    $("pgK").innerHTML='<option value="">Todas</option>'+A.C().map(function(c,k){return'<option value="'+k+'">'+esc(c.cat)+" ("+c.items.length+")</option>"}).join("");
    var cs=window.catSel;if(cs>=0)$("pgK").value=String(cs);sel.clear();lim=60;G={};provs();d.hidden=false;document.body.style.overflow="hidden";pinta();grupos();d.focus()}
  function cierra(){d.hidden=true;$("pgC").hidden=true;document.body.style.overflow="";b.focus()}
  $("pgK").onchange=$("pgV").onchange=$("pgS").onchange=cambia;var qt;$("pgQ").oninput=function(){clearTimeout(qt);qt=setTimeout(cambia,250)};
  $("pgX").onclick=cierra;$("pgT").onclick=function(){var td=L.every(function(x){return sel.has(x.i.id)});L.forEach(function(x){td?sel.delete(x.i.id):sel.add(x.i.id)});pinta()};
  $("pgL").onclick=function(e){if(e.target.id==="pgMas"){lim+=60;var y=$("pgL").scrollTop;pinta();$("pgL").scrollTop=y;return}var p=e.target.closest(".p");if(!p)return;var id=p.dataset.id,s=!sel.has(id);s?sel.add(id):sel.delete(id);p.setAttribute("aria-pressed",s);cuenta()};
  $("pgPr").oninput=function(){var v=this.value.replace(/\D/g,"").slice(0,9);this.value=v?(+v).toLocaleString("en-US"):""};
  $("pgPr").onkeydown=function(e){if(e.key==="Enter")$("pgA").click()};
  d.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();$("pgC").hidden?cierra():($("pgC").hidden=true)}});
  $("pgA").onclick=function(){var v=+$("pgPr").value.replace(/\D/g,"");if(!v){$("pgPr").focus();A.toast("Escriba el precio");return}
    var X=todos().filter(function(x){return sel.has(x.i.id)}),con=X.filter(function(x){return+x.i.p>0&&+x.i.p!==v}).length;
    $("pgD").innerHTML="<h3>¿Poner "+fmt(v)+" a "+X.length.toLocaleString("en-US")+(X.length===1?" producto?":" productos?")+"</h3>"+(con?'<p class="w">⚠️ '+con+(con===1?" ya tenía otro precio y se va":" ya tenían otro precio y se van")+" a cambiar.</p>":"<p>Ninguno tenía precio.</p>")+'<p>Los clientes no lo ven hasta que usted toque 🚀 Publicar en la tienda.</p><div class="r"><button class="b" type="button" id="pgNo">Cancelar</button><button class="b m" type="button" id="pgSi">Sí, poner precio</button></div>';
    $("pgC").hidden=false;$("pgSi").focus();$("pgNo").onclick=function(){$("pgC").hidden=true};
    $("pgSi").onclick=async function(){$("pgC").hidden=true;d.style.zIndex=50;var ok=false;try{ok=await A.clave("Para poner "+fmt(v)+" a "+X.length+" productos escriba su clave de dueño.")}finally{d.style.zIndex=""}
      if(!ok){A.toast("Cancelado: no se cambió ningún precio");return}
      und={v:v,L:X.map(function(x){return[x.i.id,x.i.p]})};X.forEach(function(x){x.i.p=v});A.listo();sel.clear();$("pgPr").value="";pinta();A.toast("✅ "+fmt(v)+" puesto a "+X.length+(X.length===1?" producto":" productos"))}};
  $("pgU").onclick=function(){if(!und)return;var m={},n=0;und.L.forEach(function(x){m[x[0]]=x[1]});todos().forEach(function(x){if(x.i.id in m&&+x.i.p===und.v){x.i.p=m[x.i.id];n++}});und=null;A.listo();pinta();A.toast("↩️ "+n+(n===1?" precio volvió":" precios volvieron")+" a como estaban")};
  var b=document.createElement("button");b.type="button";b.id="pgBtn";b.className="btn ghost small";b.textContent="🏷️ Precios por grupo";b.onclick=abre;ad.parentNode.insertBefore(b,ad);
  /* ✨ Precio sugerido vive en Clientes, donde están los costos cifrados */
  var ps=document.createElement("a");ps.id="psLnk";ps.className="btn ghost small";ps.href="admin-clientes.html#precio-sugerido";ps.textContent="✨ Precio sugerido";ad.parentNode.insertBefore(ps,ad);
  /* Desde el Panel: admin.html#precios abre esta pantalla */
  if(location.hash==="#precios"){history.replaceState(null,"",location.pathname+"#productos");(function esp(n){if(!document.body.classList.contains("locked")&&A.C().length)abre();else if(n)setTimeout(function(){esp(n-1)},200)})(50)}
})();
