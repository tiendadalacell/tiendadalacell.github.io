/* DALACELL STORE · Enlace "Trabaje con nosotros" al pie de la tienda. Solo sale si el dueño lo pone en Planilla → Solicitudes y está recibiendo propuestas.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  var a = document.querySelector('a[href="aviso-legal.html"]'); if (!a) return;
  var S = window.SUPA && SUPA.url ? SUPA : { url: "https://kerqjontlqwzfjljfenv.supabase.co", key: "sb_publishable_MeFKcXxdnC792YfsMZgDjA_HxLoD7NS" };
  fetch(S.url + "/rest/v1/rpc/empleo_info", { method: "POST", headers: { apikey: S.key, Authorization: "Bearer " + S.key, "Content-Type": "application/json" }, body: "{}" })
    .then(function(r){ return r.ok ? r.json() : null; }).then(function(i){ if (!i || !i.abierto || !i.boton) return;
      var b = document.createElement("a"); b.href = "trabajo.html"; b.id = "lkTrabajo"; b.textContent = "Trabaje con nosotros"; b.style.cssText = "display:table;margin:0 auto 12px;padding:12px 22px;border-radius:999px;background:#7C3AED;color:#fff;font:700 15px Inter,system-ui,sans-serif;text-decoration:none";
      a.parentNode.insertBefore(b, a.parentNode.firstChild); }).catch(function(){});
})();
