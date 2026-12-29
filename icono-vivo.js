// © 2026 Bryan Hernández Chaves · DALACELL STORE. Ícono de la pestaña animado: la mascota se mece y parpadea.
(function(){
  if (window.__dlxIconoVivo) return; window.__dlxIconoVivo = true;
  try { if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch (_) {}
  /* En el celular el ícono de la pestaña no se ve moverse: ahí no se anima, para no gastar */
  try { if (matchMedia("(hover: none) and (pointer: coarse)").matches) return; } catch (_) {}
  var img = new Image(), S = 64, cv = document.createElement("canvas"); cv.width = cv.height = S;
  var cx = cv.getContext("2d"); if (!cx) return;
  var link = null;
  function enlace(){
    var l = document.querySelectorAll('link[rel~="icon"]');
    for (var i = 0; i < l.length; i++) if (l[i] !== link) l[i].parentNode.removeChild(l[i]);
    if (!link) { link = document.createElement("link"); link.rel = "icon"; link.type = "image/png"; document.head.appendChild(link); }
  }
  img.onload = function(){
    enlace();
    var t0 = performance.now();
    setInterval(function(){
      var t = (performance.now() - t0) / 1000, b = Math.sin(t * 2.4) * 2, r = Math.sin(t * 1.2) * 0.06;
      cx.clearRect(0, 0, S, S);
      cx.save(); cx.translate(S / 2, S / 2 + b); cx.rotate(r); cx.drawImage(img, -S / 2, -S / 2, S, S); cx.restore();
      var p = t % 3.2;
      if (p > 3.0) { // parpadeo
        cx.save(); cx.translate(S / 2, S / 2 + b); cx.rotate(r); cx.translate(-S / 2, -S / 2);
        cx.fillStyle = "#7b37e0";
        [[27.5, 30.75], [36.5, 30.75]].forEach(function(e){ cx.beginPath(); cx.ellipse(e[0], e[1], 3.6, 4.3, 0, 0, 6.283); cx.fill(); });
        cx.strokeStyle = "#fff"; cx.lineWidth = 1.2; cx.lineCap = "round";
        [[27.5, 31.5], [36.5, 31.5]].forEach(function(e){ cx.beginPath(); cx.arc(e[0], e[1] - 1.2, 2.6, 0.2, Math.PI - 0.2); cx.stroke(); });
        cx.restore();
      }
      try { link.href = cv.toDataURL("image/png"); } catch (_) {}
    }, 125);
  };
  img.src = "icono-v2-192.png";
})();
