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
  // ---- autorizaciones (llave ECDH de un solo uso)
  async function nuevaSolicitud(datos){var kp=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveKey"]);
    var pub=await crypto.subtle.exportKey("jwk",kp.publicKey),priv=await crypto.subtle.exportKey("jwk",kp.privateKey);
    var id=hex(crypto.getRandomValues(new Uint8Array(6)));var req=Object.assign({id:id,t:Date.now(),k:{x:pub.x,y:pub.y}},datos);
    try{localStorage.setItem("dalacell-solicitud",JSON.stringify({id:id,acc:datos.acc,priv:priv,t:req.t}))}catch(_){}
    return{req:req,link:location.origin+"/aprobar.html#r="+jEnc(req)}}
  async function llave(privJwk,pubXY,uso){var priv=await crypto.subtle.importKey("jwk",privJwk,{name:"ECDH",namedCurve:"P-256"},false,["deriveKey"]);
    var pub=await crypto.subtle.importKey("jwk",{kty:"EC",crv:"P-256",x:pubXY.x,y:pubXY.y,ext:true},{name:"ECDH",namedCurve:"P-256"},false,[]);
    return crypto.subtle.deriveKey({name:"ECDH",public:pub},priv,{name:"AES-GCM",length:256},false,[uso])}
  async function aprobar(req,tok){var kp=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveKey"]);var pub=await crypto.subtle.exportKey("jwk",kp.publicKey),priv=await crypto.subtle.exportKey("jwk",kp.privateKey);
    var key=await llave(priv,req.k,"encrypt"),iv=crypto.getRandomValues(new Uint8Array(12));
    var ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,ENC.encode(JSON.stringify({tok:tok,id:req.id,acc:req.acc,exp:Date.now()+30*60000}))));
    return jEnc({id:req.id,k:{x:pub.x,y:pub.y},iv:b64u(iv),ct:b64u(ct)})}
  async function abrirAprobacion(code){var o=jDec(code),s=JSON.parse(localStorage.getItem("dalacell-solicitud")||"null");
    if(!s||s.id!==o.id)throw new Error("Esta autorización no es para este aparato o ya se usó.");
    var key=await llave(s.priv,o.k,"decrypt");var r=JSON.parse(DEC.decode(new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64u(o.iv)},key,unb64u(o.ct)))));
    if(r.exp<Date.now())throw new Error("La autorización venció (dura 30 minutos). Pídala otra vez.");return r}
  window.SEGU={subHash:subHash,subDe:subDe,subSesion:subSesion,avisar:avisar,waLink:waLink,nuevaSolicitud:nuevaSolicitud,aprobar:aprobar,abrirAprobacion:abrirAprobacion,jEnc:jEnc,jDec:jDec,
    PERM:{prod:"🛍️ Productos, fotos, inventario y tienda",ventas:"📋 Ventas y proveedores",gastos:"💸 Gastos y tarjetas",pedidos:"🛒 Pedidos y abonos (colaboradores)",ver:"👥 Ver clientes y saldos",cobros:"💵 Anotar cobros y abonos",chat:"💬 Contestar chat de clientes"},
    NUBE:["ver","cobros","chat"]};
})();
