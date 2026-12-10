// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 🔒 Número de factura: una vez escrito queda bloqueado (no se puede borrar sin querer). Se cambia solo tocando ✏️.
(function(){
  if(window.__facLock)return;window.__facLock=1;
  var SEL='input[data-k="fac"]:not([data-x="nuevo"]),input[data-cnf]';
  var st=document.createElement("style");
  st.textContent=".flk{display:inline-flex;align-items:center;gap:2px;width:100%}.flk input{flex:1;min-width:0}.flk input[readonly]{background:#F3F4F6!important;color:#374151;cursor:default}"+
    ".flkb{flex:none;border:0;background:transparent;cursor:pointer;font-size:.85rem;padding:2px 4px;border-radius:6px;line-height:1}.flkb:hover{background:#EDE9FE}";
  document.head.appendChild(st);
  function cerrar(i){if(String(i.value).trim()){i.readOnly=true;i.title="🔒 N° de factura bloqueado. Toque ✏️ para cambiarlo.";if(i._b){i._b.textContent="✏️";i._b.hidden=false}}else{i.readOnly=false;i.title="";if(i._b)i._b.hidden=true}}
  function poner(i){if(i._flk)return;i._flk=1;
    var w=document.createElement("span");w.className="flk";i.parentNode.insertBefore(w,i);w.appendChild(i);
    var b=document.createElement("button");b.type="button";b.className="flkb";b.title="Editar el número de factura";b.setAttribute("aria-label","Editar el número de factura");w.appendChild(b);i._b=b;
    b.addEventListener("mousedown",function(e){e.preventDefault()});
    b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();
      if(!i.readOnly){cerrar(i);return}
      if(!confirm("¿Quiere cambiar el número de factura "+i.value.trim()+"?"))return;
      i.readOnly=false;i.title="";b.textContent="🔒";i.focus();try{i.select()}catch(_){}});
    i.addEventListener("blur",function(){setTimeout(function(){if(document.activeElement!==i)cerrar(i)},150)});
    i.addEventListener("change",function(){setTimeout(function(){if(i.isConnected)cerrar(i)},0)});
    cerrar(i)}
  function revisar(r){(r||document).querySelectorAll(SEL).forEach(poner)}
  function iniciar(){revisar();new MutationObserver(function(ms){for(var k=0;k<ms.length;k++){if(ms[k].addedNodes.length){revisar();return}}}).observe(document.body,{childList:true,subtree:true})}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
})();
