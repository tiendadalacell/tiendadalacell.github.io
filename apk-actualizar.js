/* DALACELL STORE · Aviso dentro de las apps Android cuando hay una APK nueva.
   Compara la versión instalada (DlxVer/NNN en el agente) con descargas/versiones.json.
   © 2026 Bryan Hernández Chaves. Todos los derechos reservados. */
(function(){
  var ua = navigator.userAgent, m = ua.match(/DalacellApp\/\d+ \(([\w.]+)\)(?: DlxVer\/(\d+))?/);
  if (!m) return;
  var pkg = m[1], tengo = +(m[2] || 0);
  var APK = { "com.dalacell.tienda": "DALACELL.apk", "com.dalacell.clientes": "DALACELL-Clientes.apk",
              "com.dalacell.proveedores": "DALACELL-Proveedores.apk", "com.dalacell.equipo": "DALACELL-Equipo.apk",
              "com.dalacell.pedidos": "DALACELL-Pedidos.apk" };
  var archivo = APK[pkg]; if (!archivo) return;
  try { if (sessionStorage.getItem("dlx-apk-luego")) return; } catch (_) {}
  fetch("descargas/versiones.json?_=" + Date.now(), { cache: "no-store" }).then(function(r){ return r.json(); }).then(function(v){
    if (!v || !v.vc || tengo >= v.vc) return;
    var url = location.origin + "/descargas/" + archivo + "?v=" + v.vc;
    var d = document.createElement("div");
    d.setAttribute("role", "dialog");
    d.style.cssText = "position:fixed;left:12px;right:12px;bottom:14px;z-index:2147483000;max-width:520px;margin:0 auto;padding:16px;border-radius:18px;background:linear-gradient(135deg,#2a1150,#14082a);border:1px solid #a78bfa;box-shadow:0 12px 40px rgba(0,0,0,.6);color:#f3e8ff;font:15px/1.4 system-ui,sans-serif";
    d.innerHTML = '<div style="font-weight:800;font-size:17px;margin-bottom:4px">📲 Hay una versión nueva de la app</div>' +
      '<div style="color:#c4b5fd;margin-bottom:12px">Toque <b>Actualizar</b>. Cuando termine de bajar, toque <b>Instalar</b>. No se pierde nada.</div>' +
      '<div style="display:flex;gap:10px"><a id="dlxApkSi" href="' + url + '" download="' + archivo + '" style="flex:1;text-align:center;min-height:46px;line-height:46px;border-radius:14px;background:linear-gradient(135deg,#7c3aed,#ff5a36);color:#fff;font-weight:800;text-decoration:none">Actualizar</a>' +
      '<button id="dlxApkNo" type="button" style="min-height:46px;padding:0 16px;border-radius:14px;border:1px solid #6d28d9;background:transparent;color:#e9d5ff;font-weight:700">Luego</button></div>';
    document.body.appendChild(d);
    function cerrar(){ try { sessionStorage.setItem("dlx-apk-luego", "1"); } catch (_) {} d.remove(); }
    d.querySelector("#dlxApkNo").onclick = cerrar;
    d.querySelector("#dlxApkSi").onclick = function(){ setTimeout(function(){ d.querySelector("div").textContent = "⬇️ Bajando la actualización…"; }, 50); setTimeout(cerrar, 4000); };
  }).catch(function(){});
})();
