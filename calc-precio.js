// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 🏷️ Calculadora de precio y margen: se abre encima de la página, sin salir de donde está. No guarda nada.
(function(){
  if(window.__calcPrecio)return;window.__calcPrecio=1;
  var CAT=[["Tenis y zapatos",45],["Celulares",55],["Audífonos, parlantes y accesorios",66],["Electrodomésticos",53],["Pantallas, compus y tablets",53],["Muebles",50],["Otros",53]],MIN=35;
  var fmt=function(v){return"₡"+Math.round(Number(v)||0).toLocaleString("en-US")};
  var red=function(v){return Math.ceil(v/500)*500};
  var $=function(id){return document.getElementById(id)};
  var st=document.createElement("style");
  st.textContent="#cpBg{position:fixed;inset:0;background:#0009;z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:16px}#cpBg[hidden]{display:none}"+
    "#cpBg .cpw{background:var(--surface,#fff);color:var(--ink,#141A24);max-width:760px;width:100%;margin-top:40px;border-radius:18px;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.35)}"+
    "#cpBg .cph{display:flex;align-items:center;gap:8px}#cpBg .cph b{flex:1;font-size:1.05rem}#cpBg .cpx{border:0;background:var(--chip,#EEF1F5);border-radius:10px;width:36px;height:36px;cursor:pointer;font-size:1rem}"+
    "#cpBg .cpf{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}#cpBg .cpf label{display:flex;flex-direction:column;gap:4px;font-size:.85rem}#cpBg .cpf input,#cpBg .cpf select{width:180px;padding:9px;border:1px solid var(--line,#DDE3EC);border-radius:10px;font:inherit}"+
    "#cpBg .mgops{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:10px}#cpBg .mgops>div{border:1px solid var(--line,#DDE3EC);border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}#cpBg .mgops>div.hi{border:2px solid #7c3aed}#cpBg .mgops b{font-size:1.35rem}#cpBg .mgops small{opacity:.8}"+
    "#cpBg .mgres{margin:10px 0 0;padding:10px 12px;border-radius:12px}#cpBg .mgres.r{background:#fde8e8;color:#9b1c1c}#cpBg .mgres.y{background:#fef6db;color:#854d0e}#cpBg .mgres.g{background:#e7f6ec;color:#166534}";
  document.head.appendChild(st);
  function calc(){var o=$("cpOut");if(!o)return;var c=+$("cpC").value||0,p=+$("cpP").value||0,k=CAT[+$("cpCat").value||0],cn=k[0],m=k[1];if(!c){o.innerHTML="";return}
    var op=[["Mínimo",MIN,"no baje de aquí"],["Sugerido",m,"su promedio en "+cn.toLowerCase()],["Ideal",Math.min(m+10,75),"si el cliente paga a plazos largos"]];
    var h='<div class="mgops">'+op.map(function(x,i){var pv=red(c/(1-x[1]/100));return'<div class="'+(i===1?"hi":"")+'"><span>'+x[0]+' · '+x[1]+'%</span><b>'+fmt(pv)+'</b><small>Gana '+fmt(pv-c)+' · '+x[2]+'</small></div>'}).join("")+'</div>';
    if(p){var g=p-c,mg=g/p*100,cl=mg<MIN?"r":mg<m?"y":"g",tx=g<0?"🔴 Pierde plata con ese precio":mg<MIN?"🔴 Margen muy bajo":mg<m?"🟡 Por debajo de su promedio":"🟢 Buen precio";
      h+='<p class="mgres '+cl+'">Con '+fmt(p)+': gana <b>'+fmt(g)+'</b> · margen <b>'+Math.round(mg)+'%</b> · '+tx+'</p>'}
    o.innerHTML=h}
  function abrir(){var d=$("cpBg");if(!d){d=document.createElement("div");d.id="cpBg";document.body.appendChild(d);
      d.innerHTML='<div class="cpw" role="dialog" aria-modal="true" aria-label="Calculadora de precio y margen"><div class="cph"><b>🏷️ Calculadora de precio y margen</b><button type="button" class="cpx" id="cpX" aria-label="Cerrar">✕</button></div>'+
        '<div class="cpf"><label>Artículo / tipo<select id="cpCat">'+CAT.map(function(x,i){return'<option value="'+i+'">'+x[0]+' · usted gana '+x[1]+'%</option>'}).join("")+'</select></label><label>Costo (compra)<input id="cpC" type="number" min="0" inputmode="numeric" placeholder="15000"></label><label>Precio que piensa dar <small style="opacity:.7">(opcional)</small><input id="cpP" type="number" min="0" inputmode="numeric" placeholder="—"></label></div><div id="cpOut"></div></div>';
      d.addEventListener("click",function(e){if(e.target===d)d.hidden=true});$("cpX").onclick=function(){d.hidden=true};
      d.addEventListener("input",calc);d.addEventListener("change",calc);
      document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!d.hidden)d.hidden=true})}
    d.hidden=false;calc();setTimeout(function(){try{$("cpC").focus()}catch(_){}},50)}
  window.calcPrecioAbrir=abrir;
  // El botón 🏷️ Calculadora del menú abre la calculadora aquí mismo, sin cambiar de página
  document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href$="#calc"]');if(!a)return;e.preventDefault();abrir()},true);
})();
