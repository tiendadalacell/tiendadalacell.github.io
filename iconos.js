// Íconos de respaldo cuando un producto no tiene foto
window.ICONS={
  plug:'<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  battery:'<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M22 11v2M7 10v4M11 10v4"/>',
  audio:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  fridge:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 9h14M8 5v2M8 12v4"/>',
  washer:'<rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="13" r="5"/><path d="M7 5h2"/>',
  stove:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8" r="2"/><circle cx="15.5" cy="8" r="2"/><path d="M6 13h12v6H6z"/>',
  micro:'<rect x="2" y="5" width="20" height="14" rx="2"/><rect x="5" y="8" width="10" height="8" rx="1"/><path d="M18 9v1M18 13v1"/>',
  tv:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  watch:'<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6V2h6v4M9 18v4h6v-4M12 10v2l1.5 1"/>',
  chip:'<path d="M6 2h9l4 4v16H6z"/><path d="M10 2v4M13 2v4"/>',
  fan:'<circle cx="12" cy="9" r="7"/><circle cx="12" cy="9" r="1.5"/><path d="M12 16v6M8 22h8"/>',
  blender:'<path d="M7 2h10l-2 12H9z"/><rect x="7" y="14" width="10" height="8" rx="2"/>',
  iron:'<path d="M3 18h18l-2-7a5 5 0 0 0-5-4H8"/><path d="M9 11h9"/>'
};
window.svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${window.ICONS[k]||window.ICONS.chip}</svg>`;
// Archivo generado por admin.html. Puedes editarlo desde https://tiendadalacell.github.io/admin.html
window.TIENDA = {
 "nombre": "DALACELL",
 "whatsapp": "50670477013",
 "moneda": "₡",
 "envio": 2500,
 "envioGratisDesde": 40000,
 "telefonoVisible": "+506 7047 7013"
};
window.CATALOGO = [
 {
  "cat": "Accesorios para celular",
  "items": [
   {
    "id": "a1",
    "n": "Cargador rápido USB-C 25 W",
    "d": "Compatible con Samsung, Motorola y iPhone 15 o más nuevo.",
    "p": 6900,
    "a": 9900,
    "t": [
     "oferta"
    ],
    "ic": "plug"
   },
   {
    "id": "a2",
    "n": "Cable USB-C a USB-C 1 m",
    "d": "Trenzado, carga y datos, resistente a dobleces.",
    "p": 2900,
    "t": [],
    "ic": "plug"
   },
   {
    "id": "a3",
    "n": "Funda antigolpes transparente",
    "d": "Esquinas reforzadas. Dinos el modelo de tu celular.",
    "p": 3900,
    "t": [
     "nuevo"
    ],
    "ic": "phone"
   },
   {
    "id": "a4",
    "n": "Mica de vidrio templado 9H",
    "d": "Instalación gratis en tienda.",
    "p": 1900,
    "t": [],
    "ic": "phone"
   },
   {
    "id": "a5",
    "n": "Batería portátil 10,000 mAh",
    "d": "Dos salidas USB, carga dos celulares a la vez.",
    "p": 10900,
    "a": 13900,
    "t": [
     "oferta"
    ],
    "ic": "battery"
   },
   {
    "id": "a6",
    "n": "Audífonos inalámbricos",
    "d": "Bluetooth 5.3, estuche de carga, 20 h de batería.",
    "p": 14900,
    "t": [
     "nuevo"
    ],
    "ic": "audio"
   },
   {
    "id": "a7",
    "n": "Soporte de celular para auto",
    "d": "Rejilla de ventilación, giro 360°.",
    "p": 4900,
    "t": [],
    "ic": "phone"
   }
  ]
 },
 {
  "cat": "Línea blanca",
  "items": [
   {
    "id": "l1",
    "n": "Refrigerador 11 pies cúbicos",
    "d": "Dos puertas, sin escarcha, color acero.",
    "p": 251900,
    "a": 279900,
    "t": [
     "oferta",
     "gratis"
    ],
    "ic": "fridge"
   },
   {
    "id": "l2",
    "n": "Lavadora automática 19 kg",
    "d": "Carga superior, 8 ciclos de lavado.",
    "p": 209900,
    "t": [
     "gratis"
    ],
    "ic": "washer"
   },
   {
    "id": "l3",
    "n": "Estufa 4 quemadores 20\"",
    "d": "Horno con encendido eléctrico, cubierta esmaltada.",
    "p": 128900,
    "t": [
     "gratis"
    ],
    "ic": "stove"
   },
   {
    "id": "l4",
    "n": "Horno de microondas 1.1 pies³",
    "d": "10 niveles de potencia, plato giratorio.",
    "p": 52900,
    "a": 61900,
    "t": [
     "oferta",
     "gratis"
    ],
    "ic": "micro"
   },
   {
    "id": "l5",
    "n": "Secadora eléctrica 20 kg",
    "d": "Sensor de humedad, 6 ciclos.",
    "p": 231900,
    "t": [
     "nuevo",
     "gratis"
    ],
    "ic": "washer"
   }
  ]
 },
 {
  "cat": "Electrónica",
  "items": [
   {
    "id": "e1",
    "n": "Pantalla Smart TV 43\" Full HD",
    "d": "Netflix, YouTube y Prime Video integrados.",
    "p": 153900,
    "a": 175900,
    "t": [
     "oferta",
     "gratis"
    ],
    "ic": "tv"
   },
   {
    "id": "e2",
    "n": "Bocina Bluetooth portátil",
    "d": "Resistente al agua IPX5, 12 h de música.",
    "p": 19900,
    "t": [],
    "ic": "audio"
   },
   {
    "id": "e3",
    "n": "Smartwatch deportivo",
    "d": "Ritmo cardiaco, pasos y notificaciones.",
    "p": 24900,
    "t": [
     "nuevo"
    ],
    "ic": "watch"
   },
   {
    "id": "e4",
    "n": "Memoria microSD 128 GB",
    "d": "Clase 10, ideal para celular y cámara.",
    "p": 5900,
    "t": [],
    "ic": "chip"
   }
  ]
 },
 {
  "cat": "Hogar",
  "items": [
   {
    "id": "h1",
    "n": "Ventilador de pedestal 18\"",
    "d": "3 velocidades, oscilante, altura ajustable.",
    "p": 24900,
    "t": [],
    "ic": "fan"
   },
   {
    "id": "h2",
    "n": "Licuadora 10 velocidades",
    "d": "Vaso de vidrio de 1.5 L.",
    "p": 30900,
    "a": 35900,
    "t": [
     "oferta"
    ],
    "ic": "blender"
   },
   {
    "id": "h3",
    "n": "Plancha de vapor",
    "d": "Suela antiadherente, golpe de vapor.",
    "p": 14900,
    "t": [],
    "ic": "iron"
   },
   {
    "id": "h4",
    "n": "Extensión eléctrica 6 contactos",
    "d": "Con supresor de picos y 2 puertos USB.",
    "p": 7900,
    "t": [
     "nuevo"
    ],
    "ic": "plug"
   }
  ]
 }
];
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>Administrar DALACELL</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Inter:wght@400;500;600&display=swap">
<style>
/* Layout: sticky top bar with save/download; two columns (product list | editor) that stack on phones */
:root{
  --bg:#F3F5F8; --surface:#FFFFFF; --ink:#141A24; --muted:#5B6576; --line:#DFE3EA;
  --accent:#0E6BDB; --accent-ink:#FFFFFF; --chip:#E8ECF2; --sale:#C2361F; --ok:#1E7F4E; --tile:#E9EEF6; --warn:#9A5B00; --warnbg:#FFF4DB;
  --display:"Sora","Segoe UI",system-ui,sans-serif; --body:"Inter",system-ui,-apple-system,sans-serif;
}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){
  --bg:#0F131A; --surface:#181E28; --ink:#E9EDF3; --muted:#A0AABA; --line:#2A3240; --accent:#4C9BFF; --accent-ink:#06121F;
  --chip:#212937; --sale:#FF7A63; --ok:#5ED39A; --tile:#202838; --warn:#F5C26B; --warnbg:#2B2312; color-scheme:dark}}
:root[data-theme="dark"]{
  --bg:#0F131A; --surface:#181E28; --ink:#E9EDF3; --muted:#A0AABA; --line:#2A3240; --accent:#4C9BFF; --accent-ink:#06121F;
  --chip:#212937; --sale:#FF7A63; --ok:#5ED39A; --tile:#202838; --warn:#F5C26B; --warnbg:#2B2312; color-scheme:dark}
*{box-sizing:border-box}
html,body{margin:0}
body{background:var(--bg);color:var(--ink);font-family:var(--body);font-size:15px;line-height:1.5}
.wrap{max-width:1180px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--surface)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
h1,h2,h3{font-family:var(--display);margin:0;line-height:1.15}
.top{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:var(--surface);border-bottom:1px solid var(--line)}
.top .wrap{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding-block:12px}
.top h1{font-size:1.2rem;flex:1;min-width:180px}
.top h1 small{display:block;font:500 .78rem var(--body);color:var(--muted)}
.btn{border:0;border-radius:10px;padding:10px 16px;font:600 .9rem var(--body);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
.btn.main{background:var(--accent);color:var(--accent-ink)}
.btn.ghost{background:var(--chip);color:var(--ink)}
.btn.danger{background:transparent;color:var(--sale);border:1px solid var(--line)}
.btn.small{padding:6px 10px;font-size:.82rem}
.banner{background:var(--warnbg);color:var(--warn);border-radius:12px;padding:12px 16px;margin-top:16px;font-size:.9rem}
.banner b{color:var(--ink)}
.cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,420px);gap:20px;align-items:start;padding-block:16px 60px}
@media (max-width:900px){.cols{grid-template-columns:1fr}}
.panel{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:18px}
.panel h2{font-size:1.05rem;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.cat{margin-top:18px}
.cat:first-child{margin-top:0}
.cathead{display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap}
.cathead input{flex:1;min-width:140px;font:700 1rem var(--display);border:1px solid transparent;background:transparent;color:var(--ink);padding:4px 6px;border-radius:8px}
.cathead input:hover,.cathead input:focus{border-color:var(--line);background:var(--bg)}
.count{font-size:.75rem;color:var(--muted)}
.row{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:12px;align-items:center;padding:8px;border-radius:12px;border:1px solid var(--line);margin-bottom:8px;background:var(--surface);cursor:pointer}
.row:hover{border-color:var(--accent)}
.row.sel{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent) inset}
.thumb{width:56px;height:56px;border-radius:10px;background:var(--tile);display:grid;place-items:center;overflow:hidden;color:var(--accent)}
.thumb img{width:100%;height:100%;object-fit:cover}
.thumb svg{width:55%;height:55%}
.rname{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rmeta{font-size:.8rem;color:var(--muted);display:flex;gap:8px;flex-wrap:wrap}
.rmeta .t{font-weight:600}.t.oferta{color:var(--sale)}.t.nuevo{color:var(--accent)}.t.gratis{color:var(--ok)}
.rbtns{display:flex;gap:4px}
.ico{width:32px;height:32px;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:8px;cursor:pointer;font-size:.95rem}
.ico:disabled{opacity:.35;cursor:default}
.nophoto{font-size:.7rem;color:var(--warn);font-weight:600}
label{display:block;font-size:.76rem;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin:12px 0 5px}
input[type=text],input[type=number],textarea,select{width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:inherit}
textarea{resize:vertical}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.photo{border:2px dashed var(--line);border-radius:14px;aspect-ratio:4/3;max-width:100%;display:grid;place-items:center;background:var(--tile);overflow:hidden;position:relative;cursor:pointer;color:var(--muted);text-align:center}
.photo.drag{border-color:var(--accent)}
.photo img{width:100%;height:100%;object-fit:cover}
.photo .hint{padding:16px;font-size:.9rem}
.photo .hint b{display:block;color:var(--accent);font-size:1rem;margin-bottom:4px}
.photobtns{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
.tags{display:flex;gap:8px;flex-wrap:wrap}
.tag{display:flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:999px;padding:6px 12px;cursor:pointer;font-size:.88rem;font-weight:500;text-transform:none;letter-spacing:0;color:var(--ink);margin:0}
.tag input{accent-color:var(--accent)}
.preview{margin-top:16px;border-top:1px dashed var(--line);padding-top:14px}
.preview .card{border:1px solid var(--line);border-radius:14px;padding:12px;max-width:240px;display:flex;flex-direction:column;gap:6px}
.preview .pic{aspect-ratio:4/3;border-radius:10px;background:var(--tile);display:grid;place-items:center;overflow:hidden;position:relative;color:var(--accent)}
.preview .pic img{width:100%;height:100%;object-fit:cover}.preview .pic svg{width:44%;height:44%}
.flag{position:absolute;top:8px;left:8px;font-size:.68rem;font-weight:700;padding:2px 7px;border-radius:5px;background:var(--sale);color:#fff}
.flag.new{background:var(--accent);color:var(--accent-ink)}
.price{font-family:var(--display);font-weight:700;font-variant-numeric:tabular-nums}
.old{color:var(--muted);text-decoration:line-through;font-size:.85rem;margin-left:6px}
.actions{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap}
.steps{margin:0;padding-left:20px;color:var(--muted);font-size:.9rem}
.steps li{margin:4px 0}
.steps b{color:var(--ink)}
.toast{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:10px;font-weight:600;font-size:.9rem;z-index:40;max-width:calc(100% - 32px)}
.empty{color:var(--muted);text-align:center;padding:30px 10px}
</style>
</head>
<body>
<header class="top">
  <div class="wrap">
    <h1><span class="brandName">DALACELL</span> · Administrar productos<small id="status">Cambios guardados en este navegador</small></h1>
    <a class="btn ghost" href="catalogo.html" target="_blank" rel="noopener">Ver tienda</a>
    <button class="btn main" id="download">⬇ Descargar productos.js</button>
  </div>
</header>

<main class="wrap">
  <div class="banner">Los cambios <b>no salen en la tienda</b> hasta que descargues <b>productos.js</b> y lo subas a GitHub. Abajo a la derecha están los pasos.</div>

  <div class="cols">
    <div>
      <div class="panel">
        <h2>Productos <span><button class="btn ghost small" id="addCat">+ Categoría</button> <button class="btn main small" id="addProd">+ Producto</button></span></h2>
        <div id="list"></div>
      </div>
    </div>

    <div style="display:flex;flex-direction:column;gap:20px">
      <div class="panel" id="editor">
        <h2 id="edTitle">Editar producto</h2>
        <div id="edEmpty" class="empty">Toca un producto de la lista para editarlo, o toca <b>+ Producto</b>.</div>
        <form id="form" hidden>
          <div class="photo" id="photo" tabindex="0" role="button" aria-label="Subir foto">
            <div class="hint" id="photoHint"><b>📷 Subir foto</b>Toca aquí o arrastra una imagen.<br>Se ajusta sola al tamaño correcto.</div>
            <img id="photoImg" alt="" hidden>
          </div>
          <input type="file" id="file" accept="image/*" hidden>
          <div class="photobtns">
            <button type="button" class="btn ghost small" id="changePhoto">Cambiar foto</button>
            <button type="button" class="btn danger small" id="removePhoto">Quitar foto</button>
          </div>

          <label for="fName">Nombre del producto</label>
          <input type="text" id="fName" placeholder="Ej. Cargador rápido USB-C 25 W" maxlength="80">
          <label for="fDesc">Descripción corta</label>
          <textarea id="fDesc" rows="2" placeholder="Ej. Compatible con Samsung y iPhone. Incluye cable." maxlength="160"></textarea>
          <label for="fCat">Categoría</label>
          <select id="fCat"></select>
          <div class="two">
            <div><label for="fPrice">Precio (₡)</label><input type="number" id="fPrice" min="0" step="100" inputmode="numeric" placeholder="6900"></div>
            <div><label for="fOld">Precio antes (opcional)</label><input type="number" id="fOld" min="0" step="100" inputmode="numeric" placeholder="9900"></div>
          </div>
          <label>Etiquetas</label>
          <div class="tags">
            <label class="tag"><input type="checkbox" id="tOferta"> Oferta</label>
            <label class="tag"><input type="checkbox" id="tNuevo"> Nuevo</label>
            <label class="tag"><input type="checkbox" id="tGratis"> Envío gratis</label>
          </div>
          <label for="fIcon">Ícono si no hay foto</label>
          <select id="fIcon"></select>

          <div class="preview">
            <label style="margin-top:0">Así se verá en la tienda</label>
            <div class="card" id="pv"></div>
          </div>
          <div class="actions">
            <button type="button" class="btn danger" id="del">Borrar producto</button>
          </div>
        </form>
      </div>

      <div class="panel">
        <h2>Datos de la tienda</h2>
        <label for="sName">Nombre</label><input type="text" id="sName">
        <div class="two">
          <div><label for="sWa">WhatsApp (con 506)</label><input type="text" id="sWa" inputmode="numeric"></div>
          <div><label for="sTel">Teléfono visible</label><input type="text" id="sTel"></div>
        </div>
        <div class="two">
          <div><label for="sEnvio">Costo de envío</label><input type="number" id="sEnvio" min="0" step="100"></div>
          <div><label for="sGratis">Envío gratis desde</label><input type="number" id="sGratis" min="0" step="1000"></div>
        </div>
      </div>

      <div class="panel">
        <h2>Publicar los cambios</h2>
        <ol class="steps">
          <li>Toca <b>⬇ Descargar productos.js</b> (arriba).</li>
          <li>Abre tu repositorio en GitHub: <b>tiendadalacell / tiendadalacell.github.io</b>.</li>
          <li>Toca <b>Add file → Upload files</b> y arrastra <b>productos.js</b>.</li>
          <li>Toca <b>Commit changes</b>. En 1–2 minutos la tienda se actualiza.</li>
        </ol>
        <div class="actions">
          <a class="btn ghost small" href="https://github.com/tiendadalacell/tiendadalacell.github.io/upload/main" target="_blank" rel="noopener">Abrir GitHub para subir</a>
          <button class="btn ghost small" id="openFile">Abrir un productos.js</button>
          <button class="btn danger small" id="discard">Descartar cambios</button>
        </div>
        <input type="file" id="jsFile" accept=".js,text/javascript" hidden>
      </div>
    </div>
  </div>
</main>
<div class="toast" id="toast" hidden></div>

<script src="iconos.js"></script>
<script src="productos.js"></script>
<script>
const $=id=>document.getElementById(id);
const KEY="dalacell-admin-borrador";
const clone=o=>JSON.parse(JSON.stringify(o));
let T, C, cur=null; // cur = {c: índiceCategoría, i: índiceProducto}
function loadInitial(){
  try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d&&d.T&&d.C){T=d.T;C=d.C;$("status").textContent="Tienes cambios sin publicar (guardados en este navegador)";return}}catch(e){}
  T=clone(window.TIENDA||{nombre:"DALACELL",whatsapp:"",moneda:"₡",envio:0,envioGratisDesde:0});
  C=clone(window.CATALOGO||[]);
}
let saveTimer;
function save(){
  clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>{
    try{localStorage.setItem(KEY,JSON.stringify({T,C}));$("status").textContent="Tienes cambios sin publicar (guardados en este navegador)"}
    catch(e){$("status").textContent="⚠ Sin espacio para guardar el borrador: descarga productos.js pronto"}
  },300);
}
const money=v=>(T.moneda||"₡")+Number(v||0).toLocaleString("en-US",{maximumFractionDigits:0});
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pic=i=>i.img?`<img src="${i.img}" alt="">`:window.svg(i.ic||"chip");
const newId=()=>"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);

function renderList(){
  if(!C.length){$("list").innerHTML=`<p class="empty">Todavía no hay categorías. Toca <b>+ Categoría</b>.</p>`;return}
  $("list").innerHTML=C.map((c,ci)=>`
    <div class="cat">
      <div class="cathead">
        <input value="${esc(c.cat)}" data-catname="${ci}" aria-label="Nombre de la categoría">
        <span class="count">${c.items.length} productos</span>
        <button class="ico" data-catup="${ci}" ${ci===0?"disabled":""} title="Subir categoría">↑</button>
        <button class="ico" data-catdown="${ci}" ${ci===C.length-1?"disabled":""} title="Bajar categoría">↓</button>
        <button class="ico" data-catdel="${ci}" title="Borrar categoría">🗑</button>
      </div>
      ${c.items.map((i,ii)=>`
        <div class="row ${cur&&cur.c===ci&&cur.i===ii?"sel":""}" data-pick="${ci},${ii}">
          <div class="thumb">${pic(i)}</div>
          <div style="min-width:0">
            <div class="rname">${esc(i.n)||"<i>Sin nombre</i>"}</div>
            <div class="rmeta"><span>${money(i.p)}</span>${i.t.map(t=>`<span class="t ${t}">${{oferta:"Oferta",nuevo:"Nuevo",gratis:"Envío gratis"}[t]}</span>`).join("")}${i.img?"":`<span class="nophoto">Sin foto</span>`}</div>
          </div>
          <div class="rbtns">
            <button class="ico" data-up="${ci},${ii}" ${ii===0?"disabled":""} title="Subir">↑</button>
            <button class="ico" data-down="${ci},${ii}" ${ii===c.items.length-1?"disabled":""} title="Bajar">↓</button>
          </div>
        </div>`).join("")||`<p class="count" style="padding:4px 6px">Sin productos en esta categoría.</p>`}
    </div>`).join("");
}
function item(){return cur?C[cur.c].items[cur.i]:null}
function renderEditor(){
  const i=item();
  $("form").hidden=!i; $("edEmpty").hidden=!!i;
  if(!i) return;
  $("fName").value=i.n||""; $("fDesc").value=i.d||"";
  $("fCat").innerHTML=C.map((c,ci)=>`<option value="${ci}" ${ci===cur.c?"selected":""}>${esc(c.cat)}</option>`).join("");
  $("fPrice").value=i.p||""; $("fOld").value=i.a||"";
  $("tOferta").checked=i.t.includes("oferta"); $("tNuevo").checked=i.t.includes("nuevo"); $("tGratis").checked=i.t.includes("gratis");
  $("fIcon").innerHTML=Object.keys(window.ICONS).map(k=>`<option value="${k}" ${k===i.ic?"selected":""}>${{plug:"Cargador / enchufe",phone:"Celular",battery:"Batería",audio:"Audífonos / bocina",fridge:"Refrigerador",washer:"Lavadora / secadora",stove:"Estufa",micro:"Microondas",tv:"Pantalla",watch:"Reloj",chip:"Memoria / otro",fan:"Ventilador",blender:"Licuadora",iron:"Plancha"}[k]||k}</option>`).join("");
  photoUI(); preview();
}
function photoUI(){const i=item();$("photoImg").hidden=!i.img;$("photoHint").hidden=!!i.img;if(i.img)$("photoImg").src=i.img;$("removePhoto").hidden=$("changePhoto").hidden=!i.img}
function preview(){
  const i=item(); if(!i) return;
  const flag=i.t.includes("oferta")&&i.a>i.p?`<span class="flag">-${Math.round((1-i.p/i.a)*100)}%</span>`:i.t.includes("nuevo")?`<span class="flag new">Nuevo</span>`:"";
  $("pv").innerHTML=`<div class="pic">${flag}${pic(i)}</div><b>${esc(i.n)||"Nombre del producto"}</b><span style="color:var(--muted);font-size:.84rem">${esc(i.d)}</span>${i.t.includes("gratis")?`<span style="color:var(--ok);font-size:.76rem;font-weight:600">Envío gratis</span>`:""}<div><span class="price">${money(i.p)}</span>${i.a?`<span class="old">${money(i.a)}</span>`:""}</div>`;
}
function pickRow(ci,ii){cur={c:ci,i:ii};renderList();renderEditor();if(matchMedia("(max-width:900px)").matches)$("editor").scrollIntoView({behavior:"smooth"})}
function toast(m){const t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,2600)}
function changed(){save();renderList();preview()}

// --- Fotos: se reducen a 800 px en JPEG para que la tienda cargue rápido
function readPhoto(file){
  if(!file||!file.type.startsWith("image/")){toast("Ese archivo no es una imagen");return}
  const r=new FileReader();
  r.onload=()=>{const im=new Image();im.onload=()=>{
    const max=800,k=Math.min(1,max/Math.max(im.width,im.height));
    const cv=document.createElement("canvas");cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
    const g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height);
    item().img=cv.toDataURL("image/jpeg",0.8);photoUI();changed();toast("Foto lista");
  };im.onerror=()=>toast("No se pudo leer esa imagen. Prueba con JPG o PNG.");im.src=r.result};
  r.readAsDataURL(file);
}
$("photo").onclick=()=>$("file").click();
$("photo").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();$("file").click()}};
$("changePhoto").onclick=()=>$("file").click();
$("file").onchange=e=>{readPhoto(e.target.files[0]);e.target.value=""};
["dragenter","dragover"].forEach(ev=>$("photo").addEventListener(ev,e=>{e.preventDefault();$("photo").classList.add("drag")}));
["dragleave","drop"].forEach(ev=>$("photo").addEventListener(ev,e=>{e.preventDefault();$("photo").classList.remove("drag")}));
$("photo").addEventListener("drop",e=>readPhoto(e.dataTransfer.files[0]));
$("removePhoto").onclick=()=>{delete item().img;photoUI();changed()};

// --- Campos del producto
$("fName").oninput=e=>{item().n=e.target.value;changed()};
$("fDesc").oninput=e=>{item().d=e.target.value;changed()};
$("fPrice").oninput=e=>{item().p=Number(e.target.value)||0;changed()};
$("fOld").oninput=e=>{const v=Number(e.target.value);if(v)item().a=v;else delete item().a;changed()};
[["tOferta","oferta"],["tNuevo","nuevo"],["tGratis","gratis"]].forEach(([id,t])=>$(id).onchange=e=>{const i=item();i.t=i.t.filter(x=>x!==t);if(e.target.checked)i.t.push(t);changed()});
$("fIcon").onchange=e=>{item().ic=e.target.value;changed()};
$("fCat").onchange=e=>{const to=Number(e.target.value);const [it]=C[cur.c].items.splice(cur.i,1);C[to].items.push(it);cur={c:to,i:C[to].items.length-1};save();renderList();renderEditor()};
$("del").onclick=()=>{
  const b=$("del");
  if(b.dataset.armed){C[cur.c].items.splice(cur.i,1);cur=null;delete b.dataset.armed;b.textContent="Borrar producto";save();renderList();renderEditor();toast("Producto borrado");return}
  b.dataset.armed="1";b.textContent="¿Seguro? Toca otra vez para borrar";setTimeout(()=>{delete b.dataset.armed;b.textContent="Borrar producto"},3500);
};

// --- Lista
$("list").addEventListener("click",e=>{
  const b=e.target.closest("button,[data-pick]");if(!b)return;
  const d=b.dataset;
  if(d.up||d.down){const [ci,ii]=(d.up||d.down).split(",").map(Number);const j=d.up?ii-1:ii+1;const a=C[ci].items;[a[ii],a[j]]=[a[j],a[ii]];if(cur&&cur.c===ci&&(cur.i===ii||cur.i===j))cur.i=cur.i===ii?j:ii;save();renderList();return}
  if(d.catup||d.catdown){const ci=Number(d.catup||d.catdown);const j=d.catup?ci-1:ci+1;[C[ci],C[j]]=[C[j],C[ci]];cur=null;save();renderList();renderEditor();return}
  if(d.catdel){const ci=Number(d.catdel);
    if(C[ci].items.length){toast("Primero mueve o borra los productos de esta categoría");return}
    C.splice(ci,1);cur=null;save();renderList();renderEditor();return}
  if(d.pick){e.stopPropagation();const [ci,ii]=d.pick.split(",").map(Number);pickRow(ci,ii)}
});
$("list").addEventListener("input",e=>{if(e.target.dataset.catname!==undefined){C[Number(e.target.dataset.catname)].cat=e.target.value;save();if(cur)renderEditor()}});
$("addCat").onclick=()=>{C.push({cat:"Nueva categoría",items:[]});save();renderList();toast("Categoría creada: cámbiale el nombre en la lista")};
$("addProd").onclick=()=>{
  if(!C.length)C.push({cat:"Productos",items:[]});
  const ci=cur?cur.c:0;
  C[ci].items.unshift({id:newId(),n:"",d:"",p:0,t:[],ic:"chip"});
  pickRow(ci,0);$("fName").focus();save();
};

// --- Datos de la tienda
const S=[["sName","nombre"],["sWa","whatsapp"],["sTel","telefonoVisible"],["sEnvio","envio",1],["sGratis","envioGratisDesde",1]];
function renderStore(){S.forEach(([id,k])=>$(id).value=T[k]??"");document.querySelectorAll(".brandName").forEach(e=>e.textContent=T.nombre||"Tienda")}
S.forEach(([id,k,num])=>$(id).oninput=e=>{let v=e.target.value;if(k==="whatsapp")v=v.replace(/\D/g,"");T[k]=num?Number(v)||0:v;save();if(k==="nombre")renderStore()});

// --- Descargar / abrir / descartar
function buildFile(){
  return "// Archivo generado por admin.html — "+new Date().toLocaleString("es-CR")+"\nwindow.TIENDA = "+JSON.stringify(T,null,1)+";\nwindow.CATALOGO = "+JSON.stringify(C,null,1)+";\n";
}
$("download").onclick=()=>{
  const empty=C.flatMap(c=>c.items).filter(i=>!i.n.trim()||!i.p);
  if(empty.length){toast(`Hay ${empty.length} producto(s) sin nombre o sin precio. Complétalos o bórralos.`);return}
  const blob=new Blob([buildFile()],{type:"text/javascript"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="productos.js";document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast("Descargado. Ahora súbelo a GitHub (pasos abajo).");
};
$("openFile").onclick=()=>$("jsFile").click();
$("jsFile").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{
  try{const s=r.result;const t=JSON.parse(s.match(/window\.TIENDA\s*=\s*(\{[\s\S]*?\});\s*\n\s*window\.CATALOGO/)[1]);const c=JSON.parse(s.match(/window\.CATALOGO\s*=\s*(\[[\s\S]*\]);/)[1]);T=t;C=c;cur=null;save();renderStore();renderList();renderEditor();toast("Archivo abierto")}
  catch(err){toast("Ese archivo no es un productos.js válido")}};r.readAsText(f);e.target.value=""};
$("discard").onclick=()=>{const b=$("discard");
  if(!b.dataset.armed){b.dataset.armed="1";b.textContent="¿Seguro? Toca otra vez";setTimeout(()=>{delete b.dataset.armed;b.textContent="Descartar cambios"},3500);return}
  try{localStorage.removeItem(KEY)}catch(e){}
  T=clone(window.TIENDA);C=clone(window.CATALOGO);cur=null;delete b.dataset.armed;b.textContent="Descartar cambios";
  $("status").textContent="Mostrando lo que está publicado";renderStore();renderList();renderEditor();toast("Volviste a lo que está publicado")};

loadInitial();renderStore();renderList();renderEditor();
</script>
</body>
</html>
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Catálogo DALACELL</title>
<meta name="description" content="Catálogo de DALACELL: accesorios para celular, línea blanca, electrónica y hogar. Arma tu pedido y envíalo por WhatsApp.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Inter:wght@400;500;600&display=swap">
<style>
/* Layout: sticky search + category chips, responsive product grid, bottom cart bar opening a checkout drawer */
:root{
  --bg:#F3F5F8; --surface:#FFFFFF; --ink:#141A24; --muted:#5B6576; --line:#DFE3EA;
  --accent:#0E6BDB; --accent-ink:#FFFFFF; --chip:#E8ECF2; --sale:#C2361F; --ok:#1E7F4E; --tile:#E9EEF6;
  --display:"Sora","Segoe UI",system-ui,sans-serif;
  --body:"Inter",system-ui,-apple-system,sans-serif;
}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){
  --bg:#0F131A; --surface:#181E28; --ink:#E9EDF3; --muted:#A0AABA; --line:#2A3240;
  --accent:#4C9BFF; --accent-ink:#06121F; --chip:#212937; --sale:#FF7A63; --ok:#5ED39A; --tile:#202838; color-scheme:dark}}
:root[data-theme="dark"]{
  --bg:#0F131A; --surface:#181E28; --ink:#E9EDF3; --muted:#A0AABA; --line:#2A3240;
  --accent:#4C9BFF; --accent-ink:#06121F; --chip:#212937; --sale:#FF7A63; --ok:#5ED39A; --tile:#202838; color-scheme:dark}
*{box-sizing:border-box}
html,body{margin:0}
body{background:var(--bg);color:var(--ink);font-family:var(--body);font-size:15px;line-height:1.5;padding-bottom:100px}
.wrap{max-width:1100px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--bg)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
header.top{padding-block:22px 6px}
.back{color:var(--muted);text-decoration:none;font-weight:600;font-size:.85rem}
h1{font-family:var(--display);font-weight:800;font-size:clamp(1.8rem,5vw,2.5rem);margin:8px 0 0;letter-spacing:-.02em;text-wrap:balance}
h1 span{color:var(--accent)}
.sub{color:var(--muted);margin:6px 0 0}
.sticky{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:var(--bg);padding-block:12px 10px;border-bottom:1px solid var(--line)}
.search{width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit}
.chips{display:flex;gap:8px;overflow-x:auto;margin-top:10px;scrollbar-width:none}
.chips::-webkit-scrollbar{display:none}
.chip{flex:none;border:0;background:var(--chip);color:var(--ink);padding:8px 14px;border-radius:999px;font:600 .85rem var(--body);cursor:pointer}
.chip[aria-pressed="true"]{background:var(--ink);color:var(--bg)}
.filters{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;align-items:center}
.toggle{border:1px solid var(--line);background:transparent;color:var(--muted);padding:5px 10px;border-radius:8px;font:500 .8rem var(--body);cursor:pointer}
.toggle[aria-pressed="true"]{border-color:var(--accent);color:var(--accent);background:var(--chip)}
select{padding:5px 8px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:500 .8rem var(--body);margin-left:auto}
section.cat{padding-top:24px}
h2{font-family:var(--display);font-weight:700;font-size:1.25rem;margin:0 0 12px;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
h2 small{font:500 .75rem var(--body);color:var(--muted);text-transform:uppercase;letter-spacing:.08em}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.prod{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px;min-width:0}
.pic{aspect-ratio:4/3;max-width:100%;border-radius:10px;background:var(--tile);display:grid;place-items:center;position:relative;color:var(--accent)}
.pic svg{width:44%;height:44%}
.pic img{width:100%;height:100%;object-fit:cover;border-radius:10px;display:block}
.pic{overflow:hidden}
.pic .flag{position:absolute;top:8px;left:8px;font-size:.68rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;padding:2px 7px;border-radius:5px;background:var(--sale);color:#fff}
.pic .flag.new{background:var(--accent);color:var(--accent-ink)}
.name{font-weight:600;font-size:.98rem;line-height:1.3}
.desc{color:var(--muted);font-size:.84rem;margin:0;flex:1}
.ship{font-size:.76rem;color:var(--ok);font-weight:600}
.pr{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.price{font-family:var(--display);font-weight:700;font-size:1.15rem;font-variant-numeric:tabular-nums}
.old{color:var(--muted);text-decoration:line-through;font-size:.85rem;font-variant-numeric:tabular-nums}
.add{border:0;background:var(--accent);color:var(--accent-ink);font:600 .88rem var(--body);padding:9px 14px;border-radius:10px;cursor:pointer;width:100%}
.qty{display:flex;align-items:center;justify-content:space-between;gap:4px;background:var(--chip);border-radius:10px;padding:3px}
.qty button{width:34px;height:32px;border:0;border-radius:8px;background:var(--surface);color:var(--ink);font-size:1.1rem;cursor:pointer}
.qty span{min-width:22px;text-align:center;font-weight:600;font-variant-numeric:tabular-nums}
.empty{padding:40px 0;text-align:center;color:var(--muted)}
.bar{position:fixed;left:0;right:0;bottom:0;z-index:20;padding:12px max(16px,env(safe-area-inset-right,0px)) calc(12px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));background:linear-gradient(to top,var(--bg) 70%,transparent)}
.bar button{display:flex;justify-content:space-between;align-items:center;width:100%;max-width:760px;margin:0 auto;border:0;border-radius:14px;padding:15px 18px;background:var(--ink);color:var(--bg);font:600 1rem var(--body);cursor:pointer}
.bar button:disabled{opacity:.45;cursor:default}
.badge{background:var(--accent);color:var(--accent-ink);border-radius:999px;padding:1px 9px;margin-right:8px;font-size:.85rem}
.scrim{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:30}
.drawer{position:fixed;left:0;right:0;bottom:0;z-index:31;max-height:90vh;overflow:auto;background:var(--surface);border-radius:20px 20px 0 0;padding:20px max(16px,env(safe-area-inset-right,0px)) calc(20px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}
.drawer .in{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
.dhead{display:flex;justify-content:space-between;align-items:center}
.dhead h3{font-family:var(--display);font-size:1.35rem;margin:0}
.x{border:0;background:var(--chip);color:var(--ink);width:36px;height:36px;border-radius:10px;font-size:1.2rem;cursor:pointer}
.line{display:grid;grid-template-columns:1fr 120px 90px;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
.line .n{min-width:0}
.line .p{font-variant-numeric:tabular-nums;font-weight:600;text-align:right}
@media (max-width:480px){.line{grid-template-columns:1fr auto}.line .p{grid-column:2}}
.seg{display:flex;background:var(--chip);border-radius:12px;padding:3px}
.seg button{flex:1;border:0;background:transparent;color:var(--muted);padding:9px;border-radius:9px;font:600 .88rem var(--body);cursor:pointer}
.seg button[aria-pressed="true"]{background:var(--surface);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media (max-width:520px){.two{grid-template-columns:1fr}}
label{font-size:.78rem;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;display:block;margin-bottom:6px}
.field input,.field textarea{width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:inherit;resize:vertical}
.totals{display:flex;flex-direction:column;gap:4px;font-variant-numeric:tabular-nums}
.totals div{display:flex;justify-content:space-between;color:var(--muted)}
.totals .t{color:var(--ink);font-weight:700;font-size:1.15rem;font-family:var(--display)}
.hint{font-size:.82rem;color:var(--ok);font-weight:600;margin:0}
.primary{border:0;border-radius:14px;padding:15px;background:var(--accent);color:var(--accent-ink);font:700 1rem var(--body);cursor:pointer}
.primary:disabled{opacity:.5}
.ghost{border:1px solid var(--line);border-radius:12px;padding:11px;background:transparent;color:var(--ink);font:600 .9rem var(--body);cursor:pointer;text-align:center;text-decoration:none}
pre.ticket{white-space:pre-wrap;background:var(--bg);border:1px dashed var(--line);border-radius:12px;padding:14px;font:500 .85rem/1.5 ui-monospace,Menlo,Consolas,monospace;margin:0;overflow-x:auto}
.note{font-size:.82rem;color:var(--muted);margin:0}
.toast{position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:9px 16px;border-radius:10px;font-weight:600;font-size:.88rem;z-index:40}
@media (prefers-reduced-motion:no-preference){.drawer{animation:up .22s ease-out}@keyframes up{from{transform:translateY(30px);opacity:.6}}}
</style>
</head>
<body>

<header class="top wrap">
  <a class="back" href="index.html">← Volver al inicio</a>
  <h1>Catálogo <span>DALACELL</span></h1>
  <p class="sub">Agrega productos al carrito y envía tu pedido por WhatsApp. Te confirmamos existencia y entrega.</p>
</header>

<div class="sticky">
  <div class="wrap">
    <input id="q" class="search" type="search" placeholder="Buscar: funda, cargador, lavadora, refrigerador…" aria-label="Buscar productos">
    <div class="chips" id="chips" role="toolbar" aria-label="Categorías"></div>
    <div class="filters">
      <button class="toggle" id="fSale" aria-pressed="false">Solo ofertas</button>
      <button class="toggle" id="fShip" aria-pressed="false">Envío gratis</button>
      <select id="sort" aria-label="Ordenar">
        <option value="">Ordenar: destacados</option>
        <option value="asc">Precio: menor a mayor</option>
        <option value="desc">Precio: mayor a menor</option>
      </select>
    </div>
  </div>
</div>

<main class="wrap" id="list"></main>

<div class="bar"><button id="openCart" disabled><span><span class="badge" id="count">0</span>Ver carrito</span><span id="barTotal">₡0</span></button></div>

<div class="scrim" id="scrim" hidden></div>
<div class="drawer" id="drawer" hidden role="dialog" aria-modal="true" aria-labelledby="dTitle">
  <div class="in">
    <div class="dhead"><h3 id="dTitle">Tu carrito</h3><button class="x" id="close" aria-label="Cerrar">×</button></div>
    <div id="lines"></div>
    <div class="seg" id="mode">
      <button data-m="Recoger en tienda" aria-pressed="true">Recoger en tienda</button>
      <button data-m="Envío a domicilio" aria-pressed="false">Envío a domicilio</button>
    </div>
    <div class="two">
      <div class="field"><label for="who">Tu nombre</label><input id="who" placeholder="Ej. Ana López"></div>
      <div class="field"><label for="pay">Forma de pago</label><input id="pay" placeholder="Efectivo, tarjeta, transferencia"></div>
    </div>
    <div class="field" id="addrBox" hidden><label for="addr">Dirección de entrega</label><input id="addr" placeholder="Calle, número, colonia, ciudad"></div>
    <div class="field"><label for="notes">Comentarios</label><textarea id="notes" rows="2" placeholder="Color, modelo de tu celular, horario para recibir…"></textarea></div>
    <div class="totals">
      <div><span>Subtotal</span><span id="sub">₡0</span></div>
      <div><span>Envío</span><span id="shipT">₡0</span></div>
      <div class="t"><span>Total</span><span id="tot">₡0</span></div>
    </div>
    <p class="hint" id="hint"></p>
    <button class="primary" id="confirm">Generar pedido</button>
    <div id="ticketBox" hidden>
      <pre class="ticket" id="ticket"></pre>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="ghost" id="copy" style="flex:1">Copiar pedido</button>
        <a class="ghost" id="wa" target="_blank" rel="noopener" style="flex:1">Enviar por WhatsApp</a>
      </div>
      <p class="note" style="margin-top:8px">Si WhatsApp no se abre, copia el pedido y mándalo al <b style="user-select:all" id="telVis"></b>.</p>
      <button class="ghost" id="reset" style="width:100%;margin-top:10px">Vaciar carrito</button>
    </div>
  </div>
</div>
<div class="toast" id="toast" hidden></div>

<script src="iconos.js"></script>
<script src="productos.js"></script>
<script>
// Los productos y datos de la tienda están en productos.js (edítalos con admin.html)
const TIENDA = window.TIENDA, CATALOGO = window.CATALOGO;
const ALL=CATALOGO.flatMap(c=>c.items.map(i=>({...i,cat:c.cat})));
const byId=Object.fromEntries(ALL.map(i=>[i.id,i]));
const money=v=>TIENDA.moneda+v.toLocaleString("en-US",{maximumFractionDigits:0});
let cart={}, cat="Todo", onlySale=false, onlyShip=false, sort="", mode="Recoger en tienda";
try{cart=JSON.parse(localStorage.getItem("dalacell-cart")||"{}")||{}}catch(e){}
const save=()=>{try{localStorage.setItem("dalacell-cart",JSON.stringify(cart))}catch(e){}};
const $=id=>document.getElementById(id);
try{const c=new URLSearchParams(location.search).get("cat")||decodeURIComponent(location.hash.slice(1));if(CATALOGO.some(x=>x.cat===c))cat=c}catch(e){}

function chips(){$("chips").innerHTML=["Todo",...CATALOGO.map(c=>c.cat)].map(c=>`<button class="chip" aria-pressed="${c===cat}" data-c="${c}">${c}</button>`).join("")}
function ctl(id){const q=cart[id]||0;
  return q?`<div class="qty"><button data-dec="${id}" aria-label="Quitar uno">−</button><span>${q}</span><button data-inc="${id}" aria-label="Agregar uno">+</button></div>`
          :`<button class="add" data-inc="${id}">Agregar al carrito</button>`}
function card(i){
  const flag=i.t.includes("oferta")&&i.a?`<span class="flag">-${Math.round((1-i.p/i.a)*100)}%</span>`:i.t.includes("nuevo")?`<span class="flag new">Nuevo</span>`:"";
  return `<article class="prod"><div class="pic">${flag}${i.img?`<img src="${i.img}" alt="${i.n}" loading="lazy">`:svg(i.ic)}</div>
    <div class="name">${i.n}</div><p class="desc">${i.d}</p>
    ${i.t.includes("gratis")?`<span class="ship">Envío gratis</span>`:""}
    <div class="pr"><span class="price">${money(i.p)}</span>${i.a?`<span class="old">${money(i.a)}</span>`:""}</div>
    <div id="c-${i.id}">${ctl(i.id)}</div></article>`}
function render(){
  const q=$("q").value.trim().toLowerCase(); let html="";
  for(const c of CATALOGO){
    if(cat!=="Todo"&&c.cat!==cat) continue;
    let items=c.items.filter(i=>(!onlySale||i.t.includes("oferta"))&&(!onlyShip||i.t.includes("gratis"))&&(!q||(i.n+" "+i.d+" "+c.cat).toLowerCase().includes(q)));
    if(sort) items=[...items].sort((a,b)=>sort==="asc"?a.p-b.p:b.p-a.p);
    if(!items.length) continue;
    html+=`<section class="cat"><h2>${c.cat}<small>${items.length} productos</small></h2><div class="grid">${items.map(card).join("")}</div></section>`;
  }
  $("list").innerHTML=html||`<p class="empty">No encontramos productos con esa búsqueda. Pregúntanos por WhatsApp, quizá lo tenemos.</p>`;
  bar();
}
function totals(){
  const ids=Object.keys(cart).filter(id=>byId[id]);
  const s=ids.reduce((a,id)=>a+byId[id].p*cart[id],0);
  const allFree=ids.length&&ids.every(id=>byId[id].t.includes("gratis"));
  const ship=mode==="Envío a domicilio"&&s>0&&!(s>=TIENDA.envioGratisDesde||allFree)?TIENDA.envio:0;
  return{s,ship,total:s+ship,n:ids.reduce((a,id)=>a+cart[id],0)}}
function bar(){const T=totals();$("count").textContent=T.n;$("barTotal").textContent=money(T.s);$("openCart").disabled=!T.n}
function change(id,d){cart[id]=(cart[id]||0)+d;if(cart[id]<=0)delete cart[id];save();
  const el=$("c-"+id);if(el)el.innerHTML=ctl(id);bar();if(!$("drawer").hidden)lines()}
function lines(){
  const ids=Object.keys(cart).filter(id=>byId[id]);
  $("lines").innerHTML=ids.length?ids.map(id=>`<div class="line"><div class="n">${byId[id].n}</div>${ctl(id)}<div class="p">${money(byId[id].p*cart[id])}</div></div>`).join(""):`<p class="empty">Tu carrito está vacío.</p>`;
  const T=totals();$("sub").textContent=money(T.s);$("shipT").textContent=mode==="Recoger en tienda"?"Sin costo":(T.ship?money(T.ship):"Gratis");$("tot").textContent=money(T.total);
  const falta=TIENDA.envioGratisDesde-T.s;
  $("hint").textContent=mode==="Envío a domicilio"&&T.ship?`Te faltan ${money(falta)} para envío gratis.`:"";
  $("confirm").disabled=!T.n}
function open(){lines();$("scrim").hidden=$("drawer").hidden=false;$("close").focus()}
function close(){$("scrim").hidden=$("drawer").hidden=true}
function toast(m){const t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,2400)}
function ticket(){
  const T=totals(), v=id=>$(id).value.trim();
  let s=`Hola, quiero hacer un pedido en ${TIENDA.nombre}:\n\n`;
  for(const [id,q] of Object.entries(cart)) if(byId[id]) s+=`• ${q} x ${byId[id].n} — ${money(byId[id].p*q)}\n`;
  s+=`\nSubtotal: ${money(T.s)}\nEnvío: ${mode==="Recoger en tienda"?"Recojo en tienda":(T.ship?money(T.ship):"Gratis")}\nTOTAL: ${money(T.total)}\n`;
  if(v("who")) s+=`\nNombre: ${v("who")}`;
  s+=`\nEntrega: ${mode}`;
  if(mode==="Envío a domicilio"&&v("addr")) s+=`\nDirección: ${v("addr")}`;
  if(v("pay")) s+=`\nPago: ${v("pay")}`;
  if(v("notes")) s+=`\nComentarios: ${v("notes")}`;
  return s}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.inc) change(b.dataset.inc,1);
  else if(b.dataset.dec) change(b.dataset.dec,-1);
  else if(b.dataset.c){cat=b.dataset.c;chips();render();window.scrollTo({top:0})}
  else if(b.dataset.m){mode=b.dataset.m;document.querySelectorAll("#mode button").forEach(x=>x.setAttribute("aria-pressed",x===b));$("addrBox").hidden=mode!=="Envío a domicilio";lines()}
});
$("q").addEventListener("input",render);
$("sort").onchange=e=>{sort=e.target.value;render()};
$("fSale").onclick=()=>{onlySale=!onlySale;$("fSale").setAttribute("aria-pressed",onlySale);render()};
$("fShip").onclick=()=>{onlyShip=!onlyShip;$("fShip").setAttribute("aria-pressed",onlyShip);render()};
$("openCart").onclick=open;$("close").onclick=close;$("scrim").onclick=close;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("drawer").hidden)close()});
$("confirm").onclick=()=>{const s=ticket();$("ticket").textContent=s;$("wa").href=`https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent(s)}`;$("ticketBox").hidden=false;$("ticket").scrollIntoView({behavior:"smooth",block:"center"})};
$("copy").onclick=()=>{const s=$("ticket").textContent;
  (navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(()=>toast("Pedido copiado"))
  .catch(()=>{const r=document.createRange();r.selectNodeContents($("ticket"));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);toast("Texto seleccionado: cópialo con Ctrl+C")})};
$("reset").onclick=()=>{cart={};save();$("ticketBox").hidden=true;close();render();toast("Carrito vacío")};
$("telVis").textContent=TIENDA.telefonoVisible||("+"+TIENDA.whatsapp);
document.querySelectorAll(".brandName").forEach(e=>e.textContent=TIENDA.nombre);
chips();render();
</script>
</body>
</html>
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>DALACELL</title>
<meta name="description" content="DALACELL: accesorios para celular, línea blanca, electrónica y artículos para el hogar. Pide por WhatsApp con envío a domicilio.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Inter:wght@400;500;600&display=swap">
<style>
/* Layout: deep-navy hero with category shortcuts, offers grid, benefits strip, store info + contact */
:root{
  --bg:#F3F5F8; --surface:#FFFFFF; --ink:#141A24; --muted:#5B6576; --line:#DFE3EA;
  --accent:#0E6BDB; --accent-ink:#FFFFFF; --chip:#E8ECF2; --sale:#C2361F; --ok:#1E7F4E; --tile:#E9EEF6;
  --hero:#0B1730; --hero-ink:#EEF3FB; --hero-muted:#A9B7CE; --hero-card:#14244A; --volt:#5FD0FF;
  --display:"Sora","Segoe UI",system-ui,sans-serif;
  --body:"Inter",system-ui,-apple-system,sans-serif;
}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){
  --bg:#0F131A; --surface:#181E28; --ink:#E9EDF3; --muted:#A0AABA; --line:#2A3240;
  --accent:#4C9BFF; --accent-ink:#06121F; --chip:#212937; --sale:#FF7A63; --ok:#5ED39A; --tile:#202838; --hero:#081022; --hero-card:#111D3A; color-scheme:dark}}
:root[data-theme="dark"]{
  --bg:#0F131A; --surface:#181E28; --ink:#E9EDF3; --muted:#A0AABA; --line:#2A3240;
  --accent:#4C9BFF; --accent-ink:#06121F; --chip:#212937; --sale:#FF7A63; --ok:#5ED39A; --tile:#202838; --hero:#081022; --hero-card:#111D3A; color-scheme:dark}
*{box-sizing:border-box}
html,body{margin:0}
body{background:var(--bg);color:var(--ink);font-family:var(--body);font-size:16px;line-height:1.6}
.wrap{max-width:1100px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
a{color:inherit}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
h1,h2,h3{font-family:var(--display);line-height:1.1;text-wrap:balance;margin:0}
.eyebrow{font-size:.76rem;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--accent)}

.hero{background:var(--hero);color:var(--hero-ink);position:relative;overflow:hidden;margin-top:calc(-1 * env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px)}
.hero::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(95,208,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(95,208,255,.07) 1px,transparent 1px);background-size:32px 32px;pointer-events:none}
nav{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-block:20px;position:relative;flex-wrap:wrap}
.logo{font-family:var(--display);font-weight:800;font-size:1.3rem;text-decoration:none;display:flex;align-items:center;gap:8px}
.logo i{width:26px;height:26px;border-radius:8px;background:var(--volt);display:inline-grid;place-items:center;color:var(--hero);font-style:normal;font-size:.9rem}
.links{display:flex;gap:18px;flex-wrap:wrap}
.links a{text-decoration:none;color:var(--hero-muted);font-weight:500;font-size:.92rem}
.links a:hover{color:var(--hero-ink)}
.hero-body{position:relative;display:grid;grid-template-columns:1.1fr 1fr;gap:36px;align-items:center;padding-block:44px 64px}
.hero-body>div{min-width:0}
.hero h1{font-weight:800;font-size:clamp(2.3rem,6vw,3.8rem);letter-spacing:-.03em;margin-top:10px}
.hero h1 em{font-style:normal;color:var(--volt)}
.hero p{color:var(--hero-muted);font-size:1.08rem;margin:16px 0 26px;max-width:50ch}
.ctas{display:flex;gap:12px;flex-wrap:wrap}
.btn{display:inline-block;text-decoration:none;font-weight:600;padding:14px 22px;border-radius:12px}
.btn.main{background:var(--volt);color:#06121F}
.btn.alt{border:1px solid rgba(238,243,251,.3);color:var(--hero-ink)}
.cats{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.cats a{background:var(--hero-card);border:1px solid rgba(95,208,255,.18);border-radius:14px;padding:18px;text-decoration:none;display:flex;flex-direction:column;gap:10px;transition:border-color .2s}
.cats a:hover{border-color:var(--volt)}
.cats svg{width:30px;height:30px;color:var(--volt)}
.cats b{font-family:var(--display);font-size:1rem}
.cats span{font-size:.82rem;color:var(--hero-muted)}

.benefits{background:var(--surface);border-bottom:1px solid var(--line)}
.benefits .wrap{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;padding-block:20px}
.ben{display:flex;gap:10px;align-items:flex-start;font-size:.88rem;color:var(--muted)}
.ben b{display:block;color:var(--ink);font-size:.95rem}
.ben svg{flex:none;width:24px;height:24px;color:var(--accent)}

section{padding-block:56px}
.head{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.head h2{font-size:clamp(1.7rem,4vw,2.3rem);margin-top:6px}
.head a{font-weight:600;color:var(--accent);text-decoration:none}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
.prod{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:6px;text-decoration:none}
.pic{aspect-ratio:4/3;max-width:100%;border-radius:10px;background:var(--tile);display:grid;place-items:center;position:relative;color:var(--accent);margin-bottom:6px}
.pic svg{width:42%;height:42%}
.pic{overflow:hidden}
.pic img{width:100%;height:100%;object-fit:cover;display:block}
.flag{position:absolute;top:8px;left:8px;font-size:.68rem;font-weight:700;letter-spacing:.05em;padding:2px 7px;border-radius:5px;background:var(--sale);color:#fff}
.prod .c{font-size:.74rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:600}
.prod .n{font-weight:600}
.pr{display:flex;gap:8px;align-items:baseline;margin-top:auto}
.price{font-family:var(--display);font-weight:700;font-size:1.15rem;font-variant-numeric:tabular-nums}
.old{color:var(--muted);text-decoration:line-through;font-size:.85rem;font-variant-numeric:tabular-nums}

.info{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.info>div{min-width:0}
.panel{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:22px}
.panel h3{font-size:1.15rem;margin-bottom:10px}
.row{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px dashed var(--line);font-variant-numeric:tabular-nums}
.row:last-child{border:0}
.row.today{font-weight:600;color:var(--accent)}
.open{display:inline-flex;align-items:center;gap:8px;font-size:.85rem;font-weight:600;margin-top:12px;color:var(--ok)}
.open i{width:8px;height:8px;border-radius:50%;background:currentColor}
.k{font-size:.74rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:600;display:block;margin-top:14px}
.k:first-of-type{margin-top:0}
.v{font-size:1.05rem;font-weight:600;user-select:all;overflow-wrap:anywhere}
.go{display:inline-block;margin-top:4px;font-weight:600;color:var(--accent);text-decoration:none;font-size:.92rem}
.faq details{border-bottom:1px solid var(--line);padding:12px 0}
.faq summary{cursor:pointer;font-weight:600}
.faq p{color:var(--muted);margin:8px 0 0}
footer{padding-block:28px;color:var(--muted);font-size:.85rem;border-top:1px solid var(--line)}
footer .wrap{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.wa-float{position:fixed;right:calc(16px + env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));background:#1FA855;color:#fff;text-decoration:none;font-weight:700;padding:13px 18px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.25);z-index:20;font-size:.92rem}
@media (max-width:820px){.hero-body,.info{grid-template-columns:1fr}.benefits .wrap{grid-template-columns:1fr 1fr}}
@media (max-width:420px){.benefits .wrap{grid-template-columns:1fr}}
</style>
</head>
<body>

<header class="hero">
  <div class="wrap">
    <nav>
      <a class="logo" href="index.html"><i>⚡</i>DALACELL</a>
      <div class="links">
        <a href="catalogo.html">Catálogo</a>
        <a href="#ofertas">Ofertas</a>
        <a href="#tienda">Tienda</a>
        <a href="#preguntas">Preguntas</a>
      </div>
    </nav>
    <div class="hero-body">
      <div>
        <div class="eyebrow" style="color:var(--volt)">Accesorios · Línea blanca · Electrónica</div>
        <h1>Del cargador al <em>refrigerador</em>, todo en un solo lugar.</h1>
        <p>Fundas, micas, cargadores y audífonos para tu celular, y lavadoras, estufas y refrigeradores para tu casa. Pide por WhatsApp y recibe a domicilio.</p>
        <div class="ctas">
          <a class="btn main" href="catalogo.html">Ver catálogo y pedir</a>
          <a class="btn alt" href="#ofertas">Ver ofertas</a>
        </div>
      </div>
      <div class="cats">
        <a href="catalogo.html#Accesorios%20para%20celular"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg><b>Accesorios para celular</b><span>Fundas, cargadores, micas</span></a>
        <a href="catalogo.html#L%C3%ADnea%20blanca"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 9h14M8 5v2M8 12v4"/></svg><b>Línea blanca</b><span>Refris, lavadoras, estufas</span></a>
        <a href="catalogo.html#Electr%C3%B3nica"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg><b>Electrónica</b><span>Pantallas, bocinas, relojes</span></a>
        <a href="catalogo.html#Hogar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="9" r="7"/><circle cx="12" cy="9" r="1.5"/><path d="M12 16v6M8 22h8"/></svg><b>Hogar</b><span>Ventiladores, licuadoras</span></a>
      </div>
    </div>
  </div>
</header>

<div class="benefits">
  <div class="wrap">
    <div class="ben"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg><div><b>Envío gratis</b>En compras desde <span class="envioGratis">₡40,000</span></div></div>
    <div class="ben"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/></svg><div><b>Garantía</b>12 meses en línea blanca</div></div>
    <div class="ben"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg><div><b>Pagos</b>Efectivo, tarjeta y transferencia</div></div>
    <div class="ben"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M9 7h6"/></svg><div><b>Mica gratis</b>Te la instalamos en tienda</div></div>
  </div>
</div>

<main>
  <section id="ofertas">
    <div class="wrap">
      <div class="head">
        <div><div class="eyebrow">Esta semana</div><h2>Ofertas destacadas</h2></div>
        <a href="catalogo.html">Ver todo el catálogo →</a>
      </div>
      <div class="grid" id="ofertasGrid"></div>
    </div>
  </section>

  <section id="tienda" style="padding-top:0">
    <div class="wrap info">
      <div class="panel">
        <h3>Horario de la tienda</h3>
        <div id="hours"></div>
        <div class="open" id="openNow"></div>
      </div>
      <div class="panel">
        <h3>Visítanos o escríbenos</h3>
        <span class="k">Dirección</span>
        <span class="v">San José, Costa Rica</span><br>
        <a class="go" href="https://www.google.com/maps/search/?api=1&query=San+Jose+Costa+Rica" target="_blank" rel="noopener">Abrir en Google Maps →</a>
        <span class="k">WhatsApp y pedidos</span>
        <span class="v" id="telVis">+506 7047 7013</span><br>
        <a class="go" href="https://wa.me/50670477013" target="_blank" rel="noopener">Escribir por WhatsApp →</a>
      </div>
    </div>
  </section>

  <section id="preguntas" style="padding-top:0">
    <div class="wrap faq" style="max-width:780px">
      <div class="head"><div><div class="eyebrow">Dudas</div><h2>Preguntas frecuentes</h2></div></div>
      <details><summary>¿Cómo hago un pedido?</summary><p>Entra al catálogo, agrega los productos al carrito y toca "Enviar por WhatsApp". Te confirmamos existencia, precio final y hora de entrega.</p></details>
      <details><summary>¿Cuánto cuesta el envío?</summary><p><span class="envioCosto">₡2,500</span> dentro del área metropolitana. Es gratis en compras desde <span class="envioGratis">₡40,000</span> y en toda la línea blanca.</p></details>
      <details><summary>¿Instalan los aparatos de línea blanca?</summary><p>Te llevamos el aparato hasta tu casa. La instalación de lavadoras y estufas tiene un costo extra; pregúntanos al hacer tu pedido.</p></details>
      <details><summary>¿Tienen fundas para mi modelo de celular?</summary><p>Manejamos los modelos más comunes de Samsung, Motorola, Xiaomi y iPhone. Escribe tu modelo en los comentarios del pedido.</p></details>
    </div>
  </section>
</main>

<footer><div class="wrap"><span>© <span id="y"></span> DALACELL</span><span>Precios en colones, IVA incluido. Sujetos a existencia.</span></div></footer>
<a class="wa-float" href="https://wa.me/50670477013" target="_blank" rel="noopener">WhatsApp</a>

<script src="iconos.js"></script>
<script src="productos.js"></script>
<script>
(function(){
  const T=window.TIENDA||{}, C=window.CATALOGO||[];
  const money=v=>(T.moneda||"")+Number(v).toLocaleString("en-US",{maximumFractionDigits:0});
  const all=C.flatMap(c=>c.items.map(i=>({...i,cat:c.cat})));
  let pick=all.filter(i=>i.t.includes("oferta")&&i.a);
  if(pick.length<4) pick=pick.concat(all.filter(i=>!pick.includes(i))).slice(0,4); else pick=pick.slice(0,4);
  document.getElementById("ofertasGrid").innerHTML=pick.map(i=>`<a class="prod" href="catalogo.html"><div class="pic">${i.a?`<span class="flag">-${Math.round((1-i.p/i.a)*100)}%</span>`:""}${i.img?`<img src="${i.img}" alt="${i.n}" loading="lazy">`:window.svg(i.ic)}</div><span class="c">${i.cat}</span><span class="n">${i.n}</span><div class="pr"><span class="price">${money(i.p)}</span>${i.a?`<span class="old">${money(i.a)}</span>`:""}</div></a>`).join("");
  if(T.whatsapp){document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a=>{a.href=a.href.replace(/wa\.me\/\d+/,"wa.me/"+T.whatsapp)})}
  if(T.telefonoVisible) document.getElementById("telVis").textContent=T.telefonoVisible;
  if(T.envioGratisDesde){const e=money(T.envioGratisDesde);document.querySelectorAll(".envioGratis").forEach(x=>x.textContent=e)}
  if(T.envio){const e=money(T.envio);document.querySelectorAll(".envioCosto").forEach(x=>x.textContent=e)}
})();
</script>
<script>
const H=[["Domingo","11:00 – 16:00"],["Lunes","10:00 – 20:00"],["Martes","10:00 – 20:00"],["Miércoles","10:00 – 20:00"],["Jueves","10:00 – 20:00"],["Viernes","10:00 – 20:00"],["Sábado","10:00 – 18:00"]];
const d=new Date(), today=d.getDay();
document.getElementById("hours").innerHTML=[1,2,3,4,5,6,0].map(i=>`<div class="row${i===today?" today":""}"><span>${H[i][0]}${i===today?" (hoy)":""}</span><span>${H[i][1]}</span></div>`).join("");
const [a,b]=H[today][1].split(" – ").map(t=>parseInt(t)); const now=d.getHours();
document.getElementById("openNow").innerHTML=`<i></i>${now>=a&&now<b?"Abierto ahora":"Cerrado en este momento"}`;
document.getElementById("y").textContent=d.getFullYear();
</script>
</body>
</html>
