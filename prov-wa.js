/* DALACELL STORE · Reenviar el pedido al proveedor por WhatsApp CON la foto del producto.
   En la app DALACELL STORE manda la foto directo al chat del proveedor; en el celular usa "Compartir"; en la compu, el enlace de la foto.
   © 2026 DALACELL STORE. Todos los derechos reservados. */
window.DLX_PROV_WA = function(o){
  var num = String(o.tel || "").replace(/\D/g, ""); if (num.length === 8) num = "506" + num;
  var img = o.img ? new URL(o.img, location.href).href : "";
  var conFoto = o.conLink ? o.texto : o.texto + (img ? "\n📷 Foto: " + img : "");
  if (!num) { if (o.web) window.open(/^https?:/i.test(o.web) ? o.web : "https://" + o.web, "_blank", "noopener"); return; }
  if (window.DalacellApp && DalacellApp.compartirWa) { DalacellApp.compartirWa(img, o.texto, num); return; }
  var wa = function(){ var u = "https://wa.me/" + num + "?text=" + encodeURIComponent(conFoto); var w = window.open(u, "_blank", "noopener"); if (!w) location.href = u; };
  if (img && navigator.canShare && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
    fetch(img).then(function(r){ return r.blob(); }).then(function(b){
      var f = new File([b], "producto.jpg", { type: b.type || "image/jpeg" });
      if (!navigator.canShare({ files: [f] })) throw new Error("no");
      return navigator.share({ files: [f], text: o.texto });
    }).catch(function(e){ if (e && e.name === "AbortError") return; wa(); });
    return;
  }
  wa();
};
