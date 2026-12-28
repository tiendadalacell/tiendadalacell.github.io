// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// Herramientas de seguridad compartidas: avisos por WhatsApp y correo, subadministradores y autorizaciones.
(function(){
  var ENC=new TextEncoder(),DEC=new TextDecoder();
  var S=function(){return window.SEG||{wa:"50670989264",mail:"brianyzaack@gmail.com",cmb:"",subs:[]}};
  function b64u(u8){var s="";for(var i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
  function unb64u(t){t=String(t).replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";return Uint8Array.from(atob(t),function(c){return c.charCodeAt(0)})}
  var jEnc=function(o){return b64u(ENC.encode(JSON.stringify(o)))},jDec=function(t){return JSON.parse(DEC.decode(unb64u(t)))};
  var hex=function(u){return[].map.call(u,function(x){return x.toString(16).padStart(2,"0")}).join("")};
  // contraseña de subadministrador: PBKDF2 con sal propia
  async function subHash(usuario,pass,sal){var base=await crypto.subtle.importKey("raw",ENC.encode("dalacell-sub:"+String(usuario).toLowerCase()+":"+pass),"PBKDF2",false,["deriveBits"]);
    return hex(new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",salt:ENC.encode("dalacell-sub-sal:"+sal),iterations:120000,hash:"SHA-256"},base,256)))}
  function subDe(u){u=String(u||"").trim().toLowerCase();return(S().subs||[]).find(function(x){return String(x.u).toLowerCase()===u})||null}
  function subSesion(){try{var s=JSON.parse(sessionStorage.getItem("dalacell-sub")||localStorage.getItem("dalacell-sub-rec")||"null");if(!s)return null;var x=subDe(s.u);if(!x||x.off||x.h!==s.h)return null;return x}catch(_){return null}}
  // ---- avisos al dueño: correo (FormSubmit) y WhatsApp automático (CallMeBot, si tiene su clave)
  // Devuelve {mail:{ok,msg}, wa:{ok,msg}} para poder decir qué pasó de verdad.
  function avisar(texto,asunto){var c=S(),r={mail:{ok:false,msg:"No hay correo puesto."},wa:{ok:false,msg:"No hay clave de CallMeBot: el WhatsApp no se manda solo."}},out=[];var msg="DALACELL STORE · "+new Date().toLocaleString("es-CR",{timeZone:"America/Costa_Rica"})+"\n"+texto;
    try{if(c.mail)out.push(fetch("https://formsubmit.co/ajax/"+encodeURIComponent(c.fid&&c.fidMail===c.mail?c.fid:c.mail),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({_subject:asunto||"🔐 DALACELL STORE: aviso de seguridad",mensaje:msg,_template:"box",_captcha:"false"})})
      .then(function(x){return x.json().catch(function(){return{success:x.ok?"true":"false",message:"Respuesta "+x.status}})})
      .then(function(j){var ok=String(j.success)==="true",m=String(j.message||"");
        if(ok)r.mail={ok:true,msg:"Correo enviado a "+c.mail+". Si no lo ve, revise Spam y Promociones."};
        else if(/activ/i.test(m))r.mail={ok:false,act:true,msg:"El correo todavía NO está activado. FormSubmit le mandó a "+c.mail+" un correo con el botón «Activate Form» (búsquelo también en Spam). Tóquelo una vez y vuelva a probar."};
        else r.mail={ok:false,msg:"El correo no salió: "+(m||"error desconocido")}})
      .catch(function(e){r.mail={ok:false,msg:"El correo no salió: no hay internet o el servicio no respondió."}}))}catch(_){}
    try{if(c.cmb&&c.wa){var u="https://api.callmebot.com/whatsapp.php?phone=%2B"+String(c.wa).replace(/\D/g,"")+"&text="+encodeURIComponent(msg)+"&apikey="+encodeURIComponent(c.cmb);r.wa={ok:null,url:u,msg:"WhatsApp pedido a CallMeBot."};
      out.push(fetch(u,{mode:"no-cors"}).catch(function(){r.wa={ok:false,url:u,msg:"El WhatsApp no salió: no hay internet."}}))}}catch(_){}
    return Promise.all(out).then(function(){return r})}
  function waLink(tel,texto){tel=String(tel||"").replace(/\D/g,"");if(tel.length===8)tel="506"+tel;return"https://wa.me/"+tel+"?text="+encodeURIComponent(texto)}
  // ---- autorizaciones: el subadministrador manda SUS CAMBIOS y el dueño los guarda desde su propio aparato.
  // El permiso de GitHub nunca sale del aparato del dueño.
  function nuevaSolicitud(datos){var id=hex(crypto.getRandomValues(new Uint8Array(6))),req=Object.assign({v:2,id:id,t:Date.now()},datos),e=jEnc(req);
    return{req:req,texto:e,link:e.length<6000?location.origin+"/aprobar.html#r="+e:""}}
  // Lo que llega de afuera se limpia: solo los datos de un producto, sin nada que se pueda ejecutar
  function limpiarCambios(c){var T=function(x,n){return String(x==null?"":x).replace(/[<>"`]/g,"").slice(0,n)},N=function(x){x=+x;return isFinite(x)&&x>=0&&x<1e9?x:0},ID=/^[\w-]{1,40}$/,o={put:[],del:[]};c=c||{};
    (Array.isArray(c.put)?c.put:[]).slice(0,500).forEach(function(i){if(!i||!ID.test(i.id))return;var r={id:i.id,n:T(i.n,120),d:T(i.d,600),p:N(i.p),t:(Array.isArray(i.t)?i.t:[]).slice(0,60).map(function(t){return T(t,30)}),ic:/^\w{1,20}$/.test(i.ic)?i.ic:"chip",cat:T(i.cat,60)||"Otros"};
      if(+i.a>0)r.a=N(i.a);if(/^(fotos\/[\w.-]{1,80}|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+)$/.test(i.img||""))r.img=i.img;if(Array.isArray(i.f))r.f=i.f.filter(function(x){return/^(fotos\/[\w.-]{1,80}|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+)$/.test(x)}).slice(0,12);if(/^videos\/[\w.-]{1,80}$/.test(i.vid||""))r.vid=i.vid;o.put.push(r)});
    (Array.isArray(c.del)?c.del:[]).slice(0,500).forEach(function(x){if(x&&ID.test(x.id))o.del.push({id:x.id,n:T(x.n,120)})});return o}
  window.SEGU={subHash:subHash,subDe:subDe,subSesion:subSesion,avisar:avisar,waLink:waLink,nuevaSolicitud:nuevaSolicitud,limpiarCambios:limpiarCambios,jEnc:jEnc,jDec:jDec,
    PERM:{prod:"🛍️ Productos, fotos, inventario y tienda",ventas:"📋 Ventas y proveedores",gastos:"💸 Gastos y tarjetas",pedidos:"🛒 Pedidos y abonos (colaboradores)",ver:"👥 Ver clientes y saldos",cobros:"💵 Anotar cobros y abonos",chat:"💬 Contestar chat de clientes"},
    NUBE:["ver","cobros","chat"]};
})();
