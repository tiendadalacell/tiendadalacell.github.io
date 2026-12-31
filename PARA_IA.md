# DALACELL: guía del código para cualquier IA o programador

Lee esto antes de tocar el código. Describe todo el sistema, cómo están guardados los datos y qué hay que respetar para seguir agregando funciones sin romper nada.

> **Regla de oro:** el dueño no es programador y escribe en español. Toda la interfaz va en **español de Costa Rica**, con pasos cortos, botones grandes y sin tecnicismos. Antes de entregar algo, pruébalo en un navegador en tamaño **teléfono (390 px)** y **computadora**.

---

## 1. Qué es

Tienda en línea y sistema de cobros de **DALACELL** (Costa Rica). Vende tenis, pantallas, celulares, lavadoras y relojes inteligentes, a crédito y en abonos. También lleva **préstamos** con interés y cuotas.

- Sitio público: **https://tiendadalacell.github.io**
- Repositorio (público): **github.com/tiendadalacell/tiendadalacell.github.io**, rama `main`, servido con **GitHub Pages**.
- La cuenta que publica es la del dueño (`facturasbrianyzaack-sys`). Otras cuentas no tienen permiso de escritura.
- **No hay servidor ni base de datos.** Todo es HTML + JS puro. Los datos viven en dos archivos `.js` del repositorio y en el navegador del dueño.
- WhatsApp de la tienda (clientes, pedidos, proveedores): `50670477013`. WhatsApp del dueño solo para seguridad, contraseñas y códigos de rescate: `50670989264` (en `seguridad.js`). Moneda: colones (₡), formato `toLocaleString("es-CR")`.

## 2. Archivos

| Archivo | Para qué | Quién lo usa |
|---|---|---|
| `index.html` | Página principal: hero oscuro, **buscador con sugerencias**, categorías, ofertas, sección de crédito. Lee `productos.js`. | Público |
| `catalogo.html` | Catálogo con filtros por categoría (chips), carrito y pedido por WhatsApp. Acepta `?q=texto`, `?cat=X` o `#Categoría`. | Público |
| `cuenta.html` | "Mi cuenta": el cliente pone su código (XXXX-XXXX) y ve su **estado de cuenta** (tipo factura, se guarda como imagen). Incluye el **registro** de clientes nuevos (cédula, dirección CR, consentimiento Ley 8968). | Público |
| `pedido.html` | Formulario de pedido (nombre, WhatsApp, descripción, foto). Se envía por WhatsApp. | Público |
| `admin.html` | **Administrar productos**: 20 espacios de foto por categoría, nombre, precio y descripción en cada foto, inventario, **⚡ Publicar** (sube `productos.js`). | Dueño |
| `admin-clientes.html` | **Clientes, pagos, cobros, pedidos y préstamos**. Es el archivo más grande. **⚡ Publicar** sube `clientes.js`. | Dueño |
| `productos.js` | Datos públicos de la tienda y el catálogo (`window.TIENDA`, `window.CATALOGO`). Lo genera `admin.html`. | Todos |
| `clientes.js` | `window.CLIENTES`: cuentas **cifradas**. Lo genera `admin-clientes.html`. | cuenta.html y admin |
| `tienda-config.js` | `window.TIENDA_CFG`: configuración de la tienda. Hoy: `portada` = `{modo:"auto"|"elegidas", cats:[], cant, ids:[id de producto], precio, original, cada}`. Lo genera **panel.html → ⚙️ Configuración de la tienda** (`panel.html#config`, solo el dueño, pide su clave; `admin.html#config` redirige allá). `index.html` lo lee para el carrusel de la portada (`?vistaPortada=1` muestra la vista previa guardada en `localStorage["dalacell-portada-vista"]`). | Todos |
| `iconos.js` | `window.ICONS` y `window.svg(k)`: íconos SVG de respaldo cuando un producto no tiene foto. | Todos |
| `PARA_IA.md` | Este documento. | Programadores |

Las páginas cargan los datos con `document.write('<script src="productos.js?v='+Date.now()+'">')` para saltarse la caché de GitHub Pages (unos 10 min).

Los archivos sueltos como `productos (4).js` o `productos (6).js` son subidas por error. No se usan y se pueden borrar.

## 3. Datos

### 3.1 `productos.js` (público, sin cifrar)
```js
window.TIENDA = { nombre, whatsapp, moneda:"₡", envio:2500, envioGratisDesde:40000, telefonoVisible, proveedores:[], claveAdmin? };
window.CATALOGO = [ { cat:"Tenis", items:[ { id, n:"nombre", d:"descripción", p:precio, a?:precioAntes, t:["nuevo"|"oferta"|"gratis"], ic:"ícono", img?:"data:image/jpeg;base64,…", s?:existencias, min?:mínimo, sku? } ] }, … ];
```
- Categorías actuales: **Tenis, Pantallas, Celulares, Lavadoras, Relojes inteligentes**.
- Las fotos van **dentro del archivo** en base64 (JPEG de 640 px, calidad 0.74). Cuidado con el tamaño: más de unos 5 MB hace lenta la tienda.
- **Nunca** guardes costos ni datos privados aquí: es público.

### 3.2 `clientes.js` (público, cifrado)
```js
window.CLIENTES = { v:1, iter:120000, sal, actualizado, cuentas:{ "<id>": "<iv>.<ct>" }, maestro:{ sal, d:"z.<iv>.<ct>" } };
```
- **`cuentas`**: una entrada por **código de cliente** (8 caracteres, alfabeto sin 0/O/1/I/L). La clave se deriva con PBKDF2-SHA256 de `"dalacell:"+código` y `sal` (120 000 iteraciones). Los primeros 12 bytes dan el `id` y los bytes 16 a 48 la clave AES-GCM. El cliente solo puede abrir **su** cuenta. Contenido: `{n, tel, act, compras, abonos, nota}` o `{n, cuentas:[…]}` si un código agrupa varias cuentas, más `ped` (sus pedidos).
- **`maestro`**: toda la base del dueño (`DB`), comprimida con gzip y cifrada con AES-GCM. La clave sale de **la contraseña del dueño** (PBKDF2 200 000 iteraciones, `maestro.sal`). Si cambia la contraseña, la base vieja no se puede abrir.

### 3.3 `DB` (objeto del dueño dentro de `maestro`)
```js
DB = {
  sal,                       // sal de las cuentas de clientes
  clientes:[{ id, n:"nombre interno/apodo (PRIVADO)", nc:"nombre visible", ref, tel, code:"XXXX-XXXX", nota, ni?,
              compras:[{f:"AAAA-MM-DD", d:"artículo", c:cant, p:precio, ped?}], abonos:[{f, m:monto, d?, ni?}],
              reg?:{ced, correo, edad, dir, ok, …}, creado }],
  pedidos:[{ id, num:"P261202-XXX", f, n, tel, code, d, foto, est:"pendiente|entregado|completado", fe?, fc?, cta?, monto? }],
  importados:[ids de paquetes ya cargados], enviados:[claves de avisos WhatsApp ya enviados],
  // PRÉSTAMOS
  prest:{ act, fuente:"nombre del Excel", lista:[{ id?, fi?:N°ficha_Excel, src?:"web", n:"CLIENTE/CUENTA", tel, pr:préstamo, in:interés,
          ini:"AAAA-MM-DD", mod:"Diario|Semanal|Quincenal|Mensual|Bimestral|Trimestral|Semestral|Anual", cu:N°cuotas, nota,
          ab:[{ f, m, w?:1 (registrado en la web), d?:nota }] }] },
  prestCli:[{ id, n:"CLIENTE", tel, ced, nota }],   // clientes de préstamos (se sincronizan con la parte del nombre antes de "/")
  prestEnv:{ "<clave>":"AAAA-MM-DD" }              // recordatorios ya enviados
}
```
- **Privacidad:** `n`, `ref` y `ni` de los clientes son apodos internos, algunos groseros. **Nunca** se muestran al cliente ni se publican sin cifrar. El cliente solo ve `nc`.
- Clave de un préstamo (`prInfo(p).key`): `p.id` si `src==="web"`, si no `"f"+fi+"·"+NOMBRE`.

### 3.4 Cálculos de préstamos (`prInfo`, `prCuotas`, `prFecha`)
- Total = `pr + in`. Cuota = total / cu (la última cuota ajusta el redondeo).
- Fecha de la cuota k: meses con `PR_MESES` (EDATE, sin pasarse del fin de mes) o días (Semanal 7, Quincenal 15, Diario 1).
- Estados (`PR_EST`): `pag` (pagado), `ven` (pasó la fecha final), `cven` (**cuota atrasada**), `mit` (más de la mitad del plazo), `ati` (a tiempo), `sinf` (sin fecha), `vac` (vacío). Es la misma lógica de "Alerta de tiempo" del Excel COBROS.
- Los abonos se aplican **en orden** a las cuotas (`rest` es lo que falta de cada una).

## 4. Seguridad e ingreso
- `admin.html` y `admin-clientes.html` piden contraseña. Se compara SHA-256(`"dalacell·2026·"+clave`) con `CLAVE_FIJA` (o `TIENDA.claveAdmin`). Es una puerta básica: la protección real es el cifrado y la cuenta de GitHub.
- Una sola sesión para las dos páginas (sessionStorage).
- **Paquetes cifrados de importación** (`PEND`, `PNOM`, `PTEL`, `PART`, `PLIG`, `PPRE`): datos del Excel metidos en `admin-clientes.html`, cifrados con un **código de importación** de 12 caracteres (PBKDF2 150 000 + AES-GCM + gzip). Los códigos **no** están en el repositorio. Los tiene el dueño.
- **No subas nunca** contraseñas, tokens ni códigos al repositorio: es público.

## 5. Publicar
> **Decisión del dueño (2/12/2026): 💾 Guardar NO debe pedir códigos ni tokens.** Sin token, 💾 Guardar guarda en el navegador y en la compu (respaldo completo en `admin-clientes.html`; `productos.js` descargado en `admin.html`). Subir a la tienda es aparte: **⬆ Subir a la tienda** (copiar y pegar en GitHub). El código de `GHPUB` sigue ahí pero **nunca** abre el cuadro de conexión por su cuenta: solo actúa si ya hay un token guardado.

1. **⚡ Publicar directo** (componente `GHPUB`, al final de las dos páginas de administración): el dueño pega una vez un **token de GitHub de grano fino** (solo este repositorio, *Contents: Read and write*). Se guarda en `localStorage["dalacell-gh-token"]`. Al publicar se hace `GET contents` (para el `sha`, con `Accept: application/vnd.github.object` para archivos de más de 1 MB) y luego `PUT contents` con el archivo en base64. Si falla se reintenta una vez (409/422). Hay mensajes claros para 401 y 403.
   - El botón se llama **💾 Guardar** (verde). Con el token conectado, **se guarda solo** 10–12 s después de cada cambio (`programarGuardado` / `programarP`), salvo que el dueño lo apague en **⚙️ Guardado automático** (`localStorage["dalacell-autoguardar"]="0"`). No sube nada si no hubo cambios (`gLastDB`, `gLast`). En `admin.html` no guarda si hay productos sin nombre o sin precio.
   - El componente `GHPUB` usa `.ghm[hidden]{display:none!important}`: `admin.html` no tiene una regla global para `[hidden]`, así que cualquier modal nuevo con `display:flex` necesita esa regla.
2. **Manual (respaldo)**: copiar el archivo y pegarlo en `github.com/…/edit/main/<archivo>`, luego "Commit changes" dos veces.

## 6. Guardar y respaldar
- **Borrador**: cada cambio se guarda cifrado en `localStorage` (`DRAFT`). En productos se guarda sin cifrar en `localStorage["dalacell-admin-borrador"]`, y **Descartar cambios** vuelve a lo publicado.
- **🕘 Historial automático**: IndexedDB `dalacell-respaldos`, almacén `hist`. Guarda una copia cifrada cada 5 minutos, al publicar y antes de volver atrás, hasta 80 copias. Se puede volver a cualquiera.
- **💻 Guardar en mi compu** (Ctrl+S): `bkArmar()` arma **un solo HTML** con todos los archivos del sitio, `PARA_IA.md` y un `clientes.js` recién cifrado que incluye lo no publicado. En Chrome o Edge de computadora se escribe en una carpeta elegida (File System Access API, el permiso se guarda en IndexedDB `kv/carpeta`). En otros navegadores va a Descargas. Hay opción de guardar una copia sola cada vez que se publica.
- El HTML de respaldo, al abrirlo, muestra cada archivo con **Copiar / Abrir GitHub / Crear** para restaurar el sitio completo. **♻️ Restaurar datos** carga solo el `DB` (necesita la misma contraseña).

## 7. Mapa de `admin-clientes.html`
Pestañas (`.atabs`): 🏠 Tienda · 📦 Productos · 🗃️ Inventario (admin.html) · 👥 Clientes · 💰 Pagos · 📒 Cobros · 🛒 Pedidos.
- **Clientes** (`renderList`, `renderEditor`): cuentas de la tienda, compras y abonos, código, ligar registros (`lmodal`), importar, Excel (SheetJS 0.18.5 desde cdnjs), "Pasar abonos al Excel" (JSZip).
- **Pagos** (`pRender`): 1) periodo y buscador (`#pChips`, fechas en `#pFecB`), 2) cobrado y formas de pago (`#pTot`, las tarjetas son el único filtro), 3) una sola lista (`pVer`: cuentas, abonos o meses). El dueño quiere TODOS los totales a la vista: tarjetas Vendido, Abonado y Saldo, fila Total en cada lista y `#pK` (toda la tienda) abierto al final. No quitarlos.
- **Cobros** (`cRender`): dos modos (`prSetModo`):
  - **🏪 Cuentas de la tienda**: hoja de cobro con estado 🔴/🟡/🟢 según los días sin abonar.
  - **💵 Préstamos**: aviso 🔔 de vencidos, buscador arriba y sub-vistas (`prSetVista`):
    - **📋 Préstamos** (`prRender`): agregar préstamo en línea (`prAdd`), KPIs, filtros, tabla, cola de recordatorios por WhatsApp (`prColaAbrir`).
    - **💵 Abonar** (`abRender`): cobrar a varios a la vez.
    - **👤 Clientes** (`clRender`): tarjetas; al tocarlas se abre la **ficha del cliente** (`clFicha`) para cobrar, ver pagos, enviar estado, editar y eliminar.
    - **🗂️ Fichas** (`fxRender`): igual que la hoja del Excel. Se busca la ficha, se ve la proyección de cuotas, se editan o borran abonos en una copia de trabajo y se guarda con **💾 Guardar ficha**.
  - **Componente de cobro** compartido: `cobRow` + `cobBind` + `cobGuardar` + `resRender` + `reciboTxt`. Si hace falta cobrar en otro lugar, **reutilízalo**, no dupliques.
- **Pedidos** (`pdRender`).
- Al final del script: Respaldo, historial, carpeta y el componente `GHPUB`.

## 8. Estilo y convenciones
- Sin frameworks ni compilación: HTML con `<style>` y `<script>` dentro. Variables CSS en `:root` (`--bg --surface --ink --muted --line --accent --ok --sale --warn --tile --chip --display --body`), con modo oscuro (`prefers-color-scheme` y `[data-theme]`).
- Fuentes: Sora (títulos) e Inter (texto) desde Google Fonts. Librerías externas **solo desde cdnjs con versión fija**.
- Ayudantes: `$`, `esc`, `money`, `norm`, `isoD`, `fLarga`, `tels8`, `toast`, `saveDraft`, `prNum`.
- Botones que borran: **se tocan dos veces** (`data-armed`). Después de cambiar datos: `saveDraft()` y, si corresponde, decirle al dueño "Toca ⚡ Publicar cambios".
- Textos de WhatsApp: `https://wa.me/506XXXXXXXX?text=…`, con `*negrita*` y viñetas `•`.
- Fechas internas: siempre `AAAA-MM-DD`. Se muestran como `DD/MM/AAAA`.

## 9. Cómo probar
- Sirve la carpeta con `python3 -m http.server` y abre las páginas con Playwright/Chromium.
- Para entrar al administrador en pruebas, cambia `CLAVE_FIJA` por el hash de una contraseña de prueba **solo en la copia de prueba**.
- Datos de prueba de préstamos: carga el paquete `PPRE` con su código (lo tiene el dueño) o usa "📊 Traer del Excel" con `COBROS_ACTUALIZADO.xlsx`.
- Para probar **⚡ Publicar** sin tocar GitHub, simula `api.github.com` con `page.route`.

## 10. Cosas a tener en cuenta
- GitHub Pages tarda 1 o 2 minutos en mostrar cambios. Para ver la versión nueva, abre con `?v=numero`.
- Cuando el dueño sube archivos a mano, a veces pega uno en el lugar de otro. Revisa el `<title>` de cada archivo con `git log -- archivo`.
- El borrador viejo del administrador de productos puede traer categorías viejas. Se arregla con **Descartar cambios** dos veces.
- Algunos teléfonos del Excel de préstamos parecen inventados en serie (por ejemplo ROSI 7157…7176-6560). Revisa antes de mandar mensajes.
- Pendiente o posible: dirección y horario reales en `index.html`, precios reales de los tenis, una lista de artículos que el dueño iba a mandar en Excel, y que un abogado revise el consentimiento.

## Subadministradores en la nube (dic 2026)
- Permisos viejos (`prod`, `ventas`, `gastos`, `pedidos`) viven en `seguridad.js` y se usan en `admin.html`/`colaborador.html`.
- Permisos nuevos (`ver`, `cobros`, `chat`) usan Supabase (`SUBADMINS.sql`): tablas `subadmins`, `resumen_clientes`, `abonos_sub`, funciones `es_sub`, `resumen_reemplazar`, `clientes_nombres`, `chat_visto`.
- El sub crea su cuenta en `acceder.html`; el dueño pone ese correo (`co`) en Panel → Seguridad y al **Guardar seguridad** se sincroniza la tabla `subadmins` (el dueño debe tener sesión de Supabase en ese aparato).
- `admin-clientes.html` sube el resumen de saldos (nombre visible `nc`, o `n` si no hay) al guardar, y muestra en Cobros los abonos pendientes para **Aplicar/Rechazar**.
- El sub entra en `subadmin.html`; el chat en `chat-clientes.html` en modo sub (sin borrar, archivar ni agregar montos).
- **Versiones:** si sube el número de una página en `version.json`, cambie también `V="…"` en la primera línea de esa página; si no coinciden, la página se recarga.

## Ventas de colaboradores (dic 2026)
- En la factura (Facturación) el dueño elige **🤝 Vendido por**: `cliente.vcol = id del colaborador` (de `DB.colabs`).
- Cada artículo puede llevar comisión en colones: `compra.com` (monto) y `compra.col` (id del colaborador). El programa avisa si la comisión está bien comparándola con la ganancia (`(p - co) × c`); sin costo `co`, la compara con el precio.
- La comisión **se gana conforme el cliente paga**: comisión × (abonado ÷ total de compras del cliente).
- Pagos al colaborador: `DB.colPag[idColaborador] = [{f, m, n}]`.
- Solo el dueño lo ve (va dentro de `maestro`, cifrado). `armarClientes` publica al cliente solo `{f,d,c,p}` de cada compra: **no agregue** `com`, `col` ni `co` ahí.
- Pantalla: 👥 Colaboradores → **💰 Ventas y ganancia** de cada uno. El código está dentro del programa principal de `admin-clientes.html`, justo antes de su cierre (busque "Ventas de colaboradores").

## Clientes y ganancias de cada colaborador (dic 2026)
- En **Pedidos → ⚙️ Colaboradores**, cada colaborador (no mensajero) tiene un cuadro con: clientes, vendido, abonado, saldo, **ganancia de la tienda** (precio − costo 🔒 − comisión), **comisión ganada** (conforme pagan los clientes) y **le debe**. Arriba va el total de todos.
- **👥 Ver y ligar clientes**: buscar y ligar clientes (pone `cliente.vcol = id del colaborador`), pasar un cliente de un colaborador a otro, o quitarlo.
- **Comisión % de la ganancia** por colaborador (`colab.pct`, privado: no se publica en `colab/equipo.json`). Se usa en los artículos que no tienen comisión anotada en la factura (`x.com`) y que sí tienen costo (`x.co`). Lo calcula `comDe(x,id)` dentro de `colDatos()`.
- **💵 Pagar** anota en `DB.colPag[id]` (lo mismo que el detalle de Colaboradores).

## Aviso "Hay actualizaciones" (dic 2026)
- Cada página tiene arriba `window.__PV={P:"pagina.html",V:"número"}` y carga `actualizar.js`. Ya **no** se recarga sola: si `version.json` trae otro número para esa página (o cambia `v`), sale una ventana **🔄 Hay actualizaciones** con **✅ Aceptar** (recarga con `?v=`) y **Después** (20 min).
- Al subir cambios: suba el número de la página en `version.json` **y** en su `window.__PV`, cambie `v` y escriba en `notas` qué hay de nuevo (eso se le muestra al dueño).

## 📲 Apps: cómo funcionan las APK desde el Panel (dic 2026)
- Íconos (27/12/2026, aprobados por el dueño): cada APK lleva dibujo y color propios para no confundirlas. Principal = muñeco morado; clientes = bolsa verde; equipo = personas azul; proveedores = camión naranja; pedidos = lista amarilla. No volver a poner el muñeco en todas. La de proveedores se llama "Proveedores DALACELL".
- `apps-monitor.js` corre **solo** dentro de las apps (agente `DalacellApp/… (paquete) DlxVer/N`) o en la app web instalada (`display-mode: standalone`). Lo carga `actualizar.js`, así que toda página con `actualizar.js` reporta sin tocar el HTML ni reinstalar la APK.
- Cada 5 min (y al volver el internet) llama `rpc/app_latido` con: id del aparato (`localStorage["dalacell-dispositivo"]`), app, `vc` de la APK, página y su versión, modelo, quién (Dueño / Colaborador / Sub / Cliente), `pend` (la variable global `dirty` o `window.DLX_PEND` encendida más de 2 min) y el último rato sin internet (`dalacell-mon-srd/srh`).
- Errores (`error`, `unhandledrejection` y `DLX_ERROR(msg, donde)`) se guardan en `localStorage["dalacell-mon-err"]` y se mandan con `rpc/app_error` (máx. 20/hora por aparato, se borran a los 45 días).
- Tablas `apps_uso` y `apps_errores` (`APPS_MONITOR.sql`, también al final de `PEGAR_EN_SUPABASE.sql`): solo el dueño lee, edita el apodo o borra; los demás solo pueden llamar las dos funciones.
- Pantalla: `panel-apps.js` dentro de la caja `#apkBox` del Panel (`panel.html#apps`). Compara la APK con `descargas/versiones.json` y la app web con `version.json`. Usa la sesión de nube del dueño (la misma de `nube-dueno.js`).

## 🔎 ¿Quién lo tiene? (dic 2026)
- Botón `#pdQlt` en **Pedidos** (`admin-clientes.html#pedidos`) → `quien-lo-tiene.js` (`DLX_QUIEN_LO_TIENE()`). El dueño sube/pega la foto del cliente y se compara con las fotos de la tienda; muestra producto(s) y proveedor(es) con botón 📲 Pedir (`DLX_PROV_WA`).
- Proveedor de cada producto: `DB.prodProv[id].pv/pv2` (privado); si no hay, el lote de `lotes-fotos.json` (huella SHA-256 del nombre).
- Huellas de las fotos: `fotos-huellas.json` (`{f:{"fotos/x.jpg":"phash|dhash|mini16|color"}}`), hechas con la MISMA función de `quien-lo-tiene.js` en Node (`module.exports`) + `jpeg-js`. **Al subir fotos nuevas, regenerar `fotos-huellas.json`**; si no, el programa las calcula solo en el aparato y las guarda en `localStorage["dalacell-huellas-extra"]`.
- Busca en `tienda-productos.js?fresco=` (el `sw.js` no aplica el límite de 3 s a `?fresco`) + `CATALOGO_TODO` + `BORRADOR.C`. Para capturas de pantalla usa `zona()` (quita franjas casi lisas).
- Umbrales: ≤0.17 "Es este", ≤0.25 "Parecido". Prueba con 150 fotos simuladas de WhatsApp: 147 en primer lugar (recortes centrados y sin franja de arriba/abajo).

## 🛵 Entregas con mensajero (dic 2026)
- Pedido: `p.ubi` = "lat,lng" o enlace de mapa (`ubiNorm`/`ubiLinks` en admin-clientes.html). Viene de la tienda (botón 📍 de catalogo.html, tag `ubi`) o lo pega el dueño. Va al mensajero en el item `entrega.ubi`.
- Estados del mensajero en su item: `asignado` → `aceptado` → `camino` (`fc`) → `entregado` / `noent` (`fn`, `mot`). Reenviar un `noent` lo vuelve `asignado`. `pdSyncEnt` copia a `p.ment`.
- Cierre del día: `pdCieDatos`, tarifa por envío en `c.tar` (DB.colabs), cierres en `DB.cierres`.
- 📡 En vivo (como Uber): al tocar "Voy en camino" (con permiso del mensajero) se crean `it.trk` (id público) y `it.trkk` (clave). Ubicación en Supabase `rastreo` (RASTREO.sql, también al final de PEGAR_EN_SUPABASE.sql) con `rpc/rastreo_poner` (clave) y `rpc/rastreo_ver` (id). Mapa público: `sigue.html#<trk>` (Leaflet + OpenStreetMap). Se apaga con `est:"fin"` al entregar / no entregar.
- App web: `watchPosition` + wakeLock, cada 12 s, solo con la pantalla abierta. APK: `DalacellApp.rastreoIniciar(id,k,url,key,extra)` → servicio `Rastreo.java` (primer plano, notificación fija, cada 10 s, se apaga a las 4 h). La APK también da permiso de ubicación a la WebView (botón 📍 de la tienda).
- Al subir cambios de páginas: subir el número en `version.json` **y** en `window.__PV` de la página (si no, el aviso de actualización se repite).

## 👟 Buscador de tallas de tenis (dic 2026)
- `catalogo.html` (`#tll`, `TG`, `tallasDe`): Hombre = "Tenis de hombre" + "Tenis"; Mujer = "Tenis de dama" + "Tenis"; Niños = "Tenis de niños". Sale en Todo y en las categorías de tenis.
- La talla se toma de la descripción si trae números ("Tallas 36 al 40."); si dice "Tallas en la foto", de `tallas.js` (`"36-41,44":"primeros 8 del nombre de la foto …"`), leído de las fotos con OCR (`rapidocr-onnxruntime`) y revisado a ojo.
- **Al subir tenis nuevos:** ponga los números en la descripción ("Tallas 40 al 44." o "Tallas 40, 41 y 43."). Si no, agregue la foto a `tallas.js`, o ese par no sale en el buscador.

## 🧮 Calculadora flotante del Panel (dic 2026)
- `calc-flotante.js` (`panel.html`, `admin-clientes.html`, `admin.html`; el botón 🏷️ Calculadora `#calc` abre esta; la de antes, `calc-precio.js` y `MG_CAT`, se quitó): ícono `#mgfB` sobre el chat, abre/oculta `#mgfP` sin bloquear la página. Se mueve por el título. "Por pagos": botones Total (de fábrica, `E.f!=="c"`: cuota = total ÷ pagos) y Por quincena/semana/mes (`E.f="c"`: total = pago × pagos), con aviso `#mgfFx` si el monto parece de la otra forma; margen = (total − costo) ÷ total. Recuerda en `localStorage["dalacell-calc-panel"]`. Los márgenes están en `CAT`.

## Etiqueta "Nuevo", ofertas y redes (23/12/2026)
- Cada producto nuevo lleva `f:"AAAA-MM-DD"` (fecha en que se subió, hora de Costa Rica). "Nuevo" sale solo si tiene `t:["nuevo"]` **y** `f` de los últimos 7 días. **Si sube productos por fuera de `admin.html`, póngales `f`.**
- "Ofertas" (menú) y los filtros "Solo ofertas" y "Envío gratis" salen solos cuando hay productos así.
- Redes: enlaces en `DLX_REDES` de `index.html`; la que queda vacía no sale.

## Panel: nuevo orden (23/12/2026)
- El dueño **no quiere** el cuadro "Hoy" en el Panel (se quitó el 23/12/2026). `hoyDatos` solo alimenta el número rojo de atrasados; mismas cuentas que `prInfo` de `admin-clientes.html`.
- Los cuadros que se abren (portada, destino de pedidos, apps, seguridad) se agregan solos a `#ajT` (Ajustes). "Cómo va el negocio" entra en `#dinT`.
- `admin.html#precios` abre 🏷️ Precios por grupo. El número rojo de Cobros cuenta solo préstamos atrasados.

## 📎 Facturas con foto o PDF (25/12/2026)
- `facturas.js` (lo carga `admin.html`): cada venta lleva `v.adj=[{id,n,t}]`. El archivo vive en IndexedDB `dalacell-facturas` y sube a Google Drive (carpeta "DALACELL Facturas"/mes) con el Apps Script de `respaldo-drive.html` (`tipo:"factura-dalacell"`). Nunca va al repositorio.
- Solo sube lo que quedó ligado a una venta ya guardada con la clave. El `id` va en el nombre del archivo de Drive para hallarlo desde otro aparato.
- Ventas: `v.q` = cantidad; `v.c` y `v.p` son el **total** de la línea. Sin `q` es 1.

## 📒 Pasar ventas a una cuenta (25/12/2026)
- `a-factura.js` (en `admin.html` y `admin-clientes.html`): lo pendiente va en `localStorage["dalacell-a-factura"]`; Facturación lo muestra y el dueño confirma (`saveDraft`, con clave). Cada compra lleva `vta` (id o ids de la venta) para no repetirla. `vta`, `co`, `pv` y `nf` no se publican al cliente.

## 📜 Registro (25/12/2026)
- `bitacora.js` va en el `<head>`, **antes** del candado de clave: compara lo anterior con lo nuevo y anota solo lo que quedó guardado. Clientes: `REGISTRO.clientes(DB)` en `saveDraft0`; si reemplaza `DB` por algo que no hizo el usuario, llame `REGISTRO.base(DB)`.
- Se ve en `panel.html#registro`. Va a `nube_dueno` (clave `dalacell-registro:<aparato>`) y a las copias de Drive.

## 📱 IMEI (25/12/2026)
- `imei.js` (en `admin.html`): `v.imei=[[imei1,imei2],…]`, uno por unidad. Las casillas salen solas si el nombre parece celular (`IMEI.esCel`). Al pasar la venta a una cuenta va en `ni` (nota privada: el cliente no la ve).

## 🚫 No cobrables (25/12/2026)
- `c.nocob="AAAA-MM-DD"` (vacío = se cobra). `no-cobrables.js` lista las que tienen más de 1 año sin abonar (o sin fecha) y el dueño escoge cuáles apartar. `noCob(c)`: no se suma en Por cobrar, Pagos, Cobros, Resultados, Panel ni Estadísticas, ni sale en recordatorios de atrasados. Tampoco cuentan en número de cuentas, facturado, cobrado ni Excel (hoja aparte); solo salen al buscarlas por nombre. Las ventas y abonos por fecha (Resultados, Estadísticas) sí siguen, porque esa plata sí entró. El cliente sigue viendo su saldo.

## 👤 Clientes que no se pierden (25/12/2026)
- `guardarNube` espera si el cliente abierto no tiene nombre (antes lo borraba a los 4 s).
- `DB.borr={id:fecha}`: cuentas borradas a propósito con "Borrar este cliente". `juntarDB` solo quita una cuenta si está ahí; si otro aparato guardó una versión sin ella, se conserva. Al borrar una cuenta por código hay que anotarla en `borr`.

## 📋 A quién cobrarle hoy y + Abono (25/12/2026)
- `hoyHtml()` llena Facturación cuando no hay búsqueda: `fEstado==="at"`, primero sin aviso en 7 días (`DB.atrEnv`) y mayor saldo. `atrMandar(c)` manda el WhatsApp (también lo usa Atrasados). `aboAbrir(id)` = abono rápido (avisa si es repetido o mayor al saldo). Fechas anteriores a 2010 son celdas vacías del Excel.

## 📅 Promesa de pago y 📲 recibo (25/12/2026)
- `c.prom={f:día prometido, n:abonos que tenía, h:día en que se anotó}`; `""` = sin promesa (no usar delete: no llega a los otros aparatos). `promDe(c)` da hoy/mal/esp y se cumple sola con cualquier abono nuevo. El cliente no la ve.
- `reciboVer(c,i)` sale después de `aboAbrir` y usa la plantilla de Abonos recibidos.
- Mensajes a clientes: saludar SIEMPRE con `saludo(c)` (solo `nc`). `c.n` es privado y puede ser un apodo.

## 🏦 Forma de pago Transferencia (25/12/2026)
- `fpDe(a)` devuelve SINPE, Efectivo, Transferencia o "". Los totales por forma de pago (Cobros, Pagos, resumen del día y caja de Gastos en admin.html) tienen las tres más "sin indicar". Si se agrega otra forma, hay que ponerla en todos esos lugares.

## 👤 Cobros por persona, aviso antes de fiar y comprobantes (25/12/2026)
- `personas(L)` junta cuentas con el mismo código o teléfono (ignora números de un solo dígito repetido). `hoyLista` sale por persona; si abonó en 30 días a cualquiera de sus cuentas no está atrasada. `atrMandar(c, grupo)` manda un solo mensaje. `promPer(grupo)`: un abono a cualquier cuenta cumple la promesa. `c.prom.m` = monto opcional.
- `FIAR_RIESGO(db,c)` (a-factura.js, en admin.html y admin-clientes.html): aviso antes de agregar una compra. Solo avisa, no bloquea.
- `comprobantes.js`: `a.adj=[{id,n,t}]` en los abonos (`""` = quitado). El id empieza con `fac` porque el Apps Script no acepta otro. No se publica al cliente.
- `semDatos()` = promesas + próxima cuota de préstamos de hoy a 6 días. `stelAbrir()` = poner teléfonos.
- El dueño NO quiere ver saldos a favor de clientes ni lista de "pagaron de más".

## 🧹 Totales sin repetir (25/12/2026)
- Facturación no lleva tarjetas de totales (el dueño las quitó). Por cobrar y atrasadas: Cobros (`#cK`, tarjetas que filtran; incluye "Nunca han abonado", así suman igual que el total). Facturado y cobrado de toda la tienda: Pagos (`#pK`). El detalle de abonos por forma de pago está solo en Pagos; Cobros tiene el resumen del mes (`cFpRender`).

## 👥 Cuentas juntas (`cuentas-juntas.js`, en `admin-clientes.html`)
- Se abre con cualquier botón `data-juntas=""` (lista) o `data-juntas="<id de cuenta>"` (esa persona). Junta por teléfono o código, igual que `personas()`.
- A mano: `c.jun="g…"` (ligadas), `"solo:…"` (separada), vacío = automático. No cambia el código del cliente ni lo que él ve; no se publica.
- La cuota es `c.cuo={m,per}` (la misma de la ficha). Si no hay, se muestra el último abono como sugerencia y no se guarda sola.
- Un pago repartido agrega un abono normal en cada cuenta con un solo `saveDraft()`: una clave, y si se cancela no queda ninguno.
- El recibo de WhatsApp usa el artículo, nunca `c.n` (nombre interno).
- **Dividir en partes iguales** (30/12/2026): `iguales(L,m)`, botón `#cjI` (no sale si está unida). En "A quién cobrarle hoy", + Abono con `data-var` abre esto directo.
- **Una fila por persona** (30/12/2026): `personas()` respeta `c.jun` como `grupos()`; `atrLista()` agrupa y `atrMandar` recibe `deEsta(c)`. En Cobros, una cuenta `c.una` lleva 👥 en vez de WhatsApp.
- **Enviar por WhatsApp** (30/12/2026): `enviarWa()`, un mensaje como el de `fWa` con el saldo total y un enlace de `factura.html` por cada cuenta que debe. Sin cuota ni `c.n`. Sin teléfono abre WhatsApp para escoger el contacto.
- **Unida** (`c.una=1` en cada cuenta del grupo): se ve como una sola, con un saldo, una cuota y un abono. Por dentro las cuentas no se tocan: el abono se reparte con `repartir()` y la cuota se divide en `c.cuo`; `c.cuoA` guarda la cuota de antes para "Volver a separarlas". En Facturación siguen saliendo aparte.
- El cliente NO debe ver la cuota: no va en `factura.html`, ni en la factura en PDF (`factImprimir`), ni en lo que se publica para él.

## Gestión de cobro, prima y fórmulas (27/12/2026)
- `planDatos()`/`planAbrir()` (botón en Facturación, `data-fx="plan"`): cartera, metas (`PLAN`: ₡1 500 000 y 60 cuentas al mes), antigüedad y 20 clientes, 5 por semana. No entran: abonó este mes, promesa sin vencer, compra de 30 días o menos sin abonos, No cobrables. `planPdf` = reporte interno. Omitidos: `localStorage dalacell-plan-no` (se borra cada mes).
- `calc-flotante.js`, modo `prima`: recomendada = la más baja (20–50%) que recupera el costo en 1 mes; si no hay, en 2; si no, 50%.
- Pagos: `#pOcu` oculta la lista (`dalacell-pg-lista`) y `#pForB` abre las fórmulas (`#pFor`). Si cambia un cálculo de `pRender`, cambiar también su explicación.
- El dueño quiere diseño profesional: sin emojis ni estrellas en lo nuevo, con tablas.
- Pagos: `tGru(quin)` suma por quincena (1–15, 16–fin) o mes, con quién abonó y quién no (`falta`). `muAbrir()` = Registrar abonos a muchas cuentas: una fecha, un solo `saveDraft()`; si se cancela la clave no queda ninguno.
- No cobrables → Cancelar (`no-cobrables.js`): agrega un abono sin fecha por el saldo (`{f:"",m,d:"Cuenta cancelada",can:1}`). Suma en Total cobrado, en ningún mes. "Canceladas" lo deshace.
- `colaborador.html` 47: menú abajo según el rol (`papel()`, `men` de `equipo.json`). Todo cambio pasa por `mandar()`: si no hay internet queda en cola cifrada (`dalacell-cola-<id>`) y sale solo. Ítems nuevos en `colab/<id>.json`: `cierre` (id `cie-AAAA-MM-DD`, `rec` = el dueño lo recibió) y `clis` (solo nombre e id de sus clientes, nunca saldos).
- Pedidos → Equipo (`eqAbrir` en admin-clientes.html): `eqHoy`, `eqAsi` (varias entregas con una sola clave, `pdEnviarLista`) y `eqRen`. `coEntSync` copia el estado de la entrega al pedido del colaborador (`it.ent`). Claves nuevas del equipo: mínimo 8.
- **Seguridad del equipo** (`EQUIPO.sql` + `equipo-nube.js`, panel `#eqSeg` en Accesos): se activa con `DB.eq.on` y `seg:1` en `colab/equipo.json`. Activa: los archivos `colab/…` van a Supabase (tablas `equipo_*`, solo por las funciones `equipo_leer/guardar/lista`) y la llave de cada persona es `eq1.<id>.<sha256("dalacell-equipo:"+k)>`. Use siempre `EQN.f` en vez de `fetch` para `colab/…`; `coTok()` = datos del equipo, `ghTok()` = GitHub. NUNCA vuelva a meter la llave de GitHub en la sesión del equipo. Sin activar, todo sigue por GitHub.
- **Planilla** (`planilla.js`): cédula (`e.ced`) y currículos (`e.cv`: PDF o fotos cifrados en Supabase como `cv-<empleado>/<archivo>-<parte>.txt`, con `EQN`; visor con `pdfjs/`). **Solicitudes de trabajo**: `trabajo.html` (pública) + `TRABAJO.sql` (`empleo_info/enviar/dueno`); llegan cifradas con la llave pública y la privada está en `DB.empJob.pr`: si se pierde, no se pueden abrir. `trabajo-enlace.js` pone el botón en la tienda solo si `boton` y `abierto`. Nunca suba cédulas ni currículos al repositorio.

## Sin internet (27 dic 2026)
- **Clientes** (`admin-clientes.html`): el borrador lleva `b` = versión de la tienda de la que salió; la base cifrada está en IndexedDB (`base-clientes` y `base-clientes-ant`). Al abrir con trabajo sin subir y la tienda cambiada, `start()` junta con `juntarDB(base, borrador, tienda)`. `gRed` = falló por internet: se reintenta cada 20 s.
- **Productos** (`admin.html`): 💾 Guardar sin internet deja `dalacell-prod-pend` con la huella de lo aprobado y la base en IndexedDB `dalacell-prod`. `pendRevisar()` lo sube solo si no cambió nada después; si otro aparato guardó, junta por producto (`juntarC`). Publicar siempre necesita internet.
- **Nube** (`nube-dueno.js`): si dos aparatos cambiaron lo mismo, junta por `id` (o `n`) y avisa con el evento `nube-mezcla`.
- **sw.js**: todo archivo nuevo que use una página se agrega a `BASE`, o esa página falla sin internet.

- **Consultar precio con confirmación** (27/12/2026, `mascota.js` → `confirmarConsulta`): el botón no manda nada hasta que el cliente toca "✅ Sí, enviar consulta". `DLX_CHAT.preguntar(txt, true)` manda directo (lo que el cliente escribió él mismo).

## Clave del dueño, autorizaciones y equipo (27 dic 2026)
- `clave-segura.js` (`window.CLV`) va justo después de `clientes.js`. `CLIENTES.clave` = `k1.` + sha256 de la llave PBKDF2 (200 000 vueltas). **Nunca** vuelva a publicar un sha256 directo de la clave ni ponga una clave de fábrica. La huella vieja (64 hex) se cambia sola en el primer guardado desde Clientes.
- Clave nueva: `CLV.mala()` (mínimo 12). Comparar siempre con `CLV.hash(...)===CLV.guardada()`.
- Subadministradores: mandan sus cambios (`SEGU.nuevaSolicitud`, enlace o archivo) y el dueño los guarda en su aparato (`aprobar.html` → `aplicarAprobado()` en `admin.html`). El token de GitHub **no se comparte**. Todo lo que llega pasa por `SEGU.limpiarCambios`.
- `colab/equipo.json` es público y va **sin nombres**. Se entra solo con la clave (`abrirCual`). Los nombres para los chats van cifrados en el dato `clis.eq` de cada persona.
- **Ficha de empleado completa** (27/12/2026, `planilla.js` → `XD`, `extra`, `datos`): datos personales, trabajo, pago, emergencia y notas; todos opcionales, dentro de `DB.emp` (cifrado). `e.fpp` es la forma de pago que sale escogida en Pagar.
- **Planilla en el ☰ Menú** (27/12/2026): en `admin-clientes.html` lo agrega `planilla.js` (`#tabPln`, no sale a subadministradores) y pide la clave cada vez; en `panel.html` es un enlace a `admin-clientes.html#planilla`.

## Cobros (27 dic 2026)
- `#cobros` y `#prestamos` abren directo **Préstamos** (con clave). El dueño pidió quitar de ahí la lista "Cuentas de la tienda"; esas cuentas siguen en `DB.clientes` y se ven en Facturación. `#cTienda` y `cRender()` quedan en el código sin mostrarse.
- **Horas por empleado** (27/12/2026, `planilla.js`, pestaña 🧮 Horas): `e.hor[primer día del periodo]={d:[{f,e,s,a}],vh,sal,es,hp,nd,rx}` (últimos 14). Hora = salario ÷ (días del pago: 30/15/7 × horas de la jornada 8/7/6). "Pasar las extras al pago" llena Horas extra en Pagar.

## Juntar aparatos, respaldo completo (28 dic 2026)
- `juntarDB` → `lista`: el mismo abono, compra o pago de préstamo editado en dos aparatos se junta campo por campo. `_i` = marca de cada anotación nueva (`sellarNuevos`, en `saveDraft` y `saveDraft0`); lo viejo no la lleva y no se publica al cliente.
- Dos anotaciones iguales con `_i` distinto: queda una y la otra va a `DB.dudas` (`{id,t:"a"|"c"|"p",k,x}`). `duAviso`/`duAbrir` le preguntan al dueño. Nunca sumar ni borrar sin preguntar.
- Respaldo: `bkMas` toma los archivos de `BASE` en `sw.js` más `BK_MAS`. Un archivo que no esté en `sw.js` se anota en `BK_MAS`.

## Clave una vez al año (28 dic 2026)
- El dueño pidió que la clave para guardar se pida una vez al año en cada aparato: `CLV.recordar()`/`CLV.recordada()` (`dalacell-dueno-hasta` = `{t,h}`). Va atada a la contraseña: si la cambia, o toca Salir, se vuelve a pedir. Con la casilla sin marcar se pide en cada cambio (`claveT`/`claveYa`).
- Entrar a Préstamos y borrar o cambiar préstamos y pagos (`prClave` → `__claveDueno`) la siguen pidiendo siempre.
- Factura nueva: una sola clave mientras se llena (`nuevoOk`, 15 min). Nombre, teléfono y nota se guardan al salir de la casilla (`txGuardar`), no en cada letra.

## Cobros más rápido (29/12/2026)
- `prQ` y `cQ` esperan 220 ms antes de redibujar. `prRender`, `clRender` y `abRender` van dentro de `prUna()`: `prInfo` se calcula una vez por préstamo y por dibujo (`prMem`), y se olvida al terminar. No cambie préstamos dentro de esas funciones. `prFecha` recuerda resultados.
- `clientKey` se prepara solo cuando no se toca la pantalla (`ultToque`). `revisar()` pregunta con HEAD antes de bajar `clientes.js`. `icono-vivo.js` no se anima en celulares.
- "Cuánto ha pagado por" (`cuoTabla`) muestra la fecha del abono; el rango solo sale si no pagó.

## Botones flotantes dentro del "+" (30/12/2026)
- En Clientes, `admin-mejoras.js` esconde `#mgfB`, `#dlxAtras`, `#nubeChip` y `#driveChip` y los abre desde `#fabM` (`data-t` = id del botón, se le hace `.click()`). Punto naranja en el "+" si la nube o Drive tienen pendiente.

## 💳 Pagos por quincena (`pagos-quincena.js`, 30/12/2026)
- Botón en Facturación (`data-pq`). Lista cuentas con saldo y sin `nocob`: Sin cuota / Con cuota / Todos, con lo pagado en las últimas 4 quincenas. "Ver sus pagos" abre todas (hasta 24).
- Guarda en `c.cuo={m,per}`, la misma cuota de la ficha, con `saveDraft` (pide la clave si toca). Si se cancela, no cambia. Respeta el periodo Mensual o Semanal ya puesto; Completo/Faltó solo sale en cuota quincenal.
- "Suele pagar" es la mediana de lo pagado por quincena; es sugerencia y no se guarda sola. Los abonos sin fecha salen aparte.
- **Día de pago** (30/12/2026): `c.cuo.dia` / `c.cuo.dia2` (día del mes; en Semanal 0=domingo), opcionales. Quien guarde `c.cuo` debe conservarlos. "Una fecha exacta" no crea cuota: guarda la promesa `c.prom={f,m,h,n}`, que también sale en "A quién cobrarle hoy". `prox()` da el próximo pago o el atrasado.
- **Totales y factura** (30/12/2026): `resumen()` suma las cuotas (tope: el saldo) por quincena; quincenal cuenta en las dos, mensual donde cae `dia` (hasta 15 / después). Semanal, fecha exacta y mensual sin día van aparte. `fac()` muestra la factura solo para verla; PDF usa `factImprimir`.
- **Check No cobrable** (30/12/2026): `nocob(id,on)` pone o quita `c.nocob`, la misma marca de `no-cobrables.js` (vacío `""` al quitar, no se borra la clave). Pestaña `nc` = apartadas con saldo.

## ✨ Precio sugerido (`precio-sugerido.js`, 30/12/2026)
- El dueño pidió que estos precios **no salgan en la tienda**: van cifrados en `DB.pvta` {id: precio} y `DB.pcos` {id: costo a mano}; nunca en `tienda-productos.js`. 0 = quitado (`juntarDB` los une por producto, no se borra la clave).
- Costo = `DLX_PRECIO.de` (el más alto si hay dos proveedores). Precio = costo ÷ (1 − ganancia), hacia arriba de ₡500 en ₡500.
- Se abre en Pedidos, o desde Productos con `admin-clientes.html#precio-sugerido`. El precio sale también en ¿Quién lo tiene? y llena la casilla de precio al agregar una compra.

## 👥 La misma teni con otro proveedor (`tenis-iguales.json`, 30/12/2026)
- `{g:[[id,id…]]}`: productos que son el mismo modelo y color con fotos distintas. Se revisan **a ojo** (el comparador automático se confunde con los fondos). Público: solo ids, **nunca** nombres de proveedor.
- `quien-lo-tiene.js` → `otrosDe`: en "Es este" muestra los otros proveedores con su precio privado. Hecho: Nike. Falta: las demás marcas y las tenis de niños.
- Si se quita un producto o cambia su id, quitarlo también de aquí (si falta, no pasa nada).

## 📞 Llamadas del equipo en el Chat (30/12/2026)
- Voz y video entre el dueño y su equipo. **No** hay llamadas de clientes. Regla del dueño: las llamadas no se mezclan (cada una es de dos personas y de un solo chat; cada quien ve solo las suyas).
- `LLAMADAS.sql` (después de `EQUIPO.sql`, misma llave `eq1.<quién>.<secreto>`): tablas `llam`, `llam_sen`, `llam_cfg`; funciones `llam_*`. `llam_puede` decide quién llama a quién: el dueño a cualquiera del chat; los demás al dueño, o entre ellos si el chat es de dos. Se activa en Chat → 👥 Equipo → ⚙️ Ajustes de llamadas.
- Avisos en vivo: `realtime.send` manda solo `toque` al canal secreto de cada persona. Si no llegan, se revisa cada pocos segundos.
- `llam-red.js` (nube y tonos), `llamadas.js` (`DLX_LLAM`: botones, historial, timbre en la web), `llamada.html` (pantalla, WebRTC; en la web va en un iframe). La usan `equipo-chat.js` y `colaborador.html`.
- El audio va directo entre teléfonos. Servidor de apoyo (TURN) opcional en `llam_cfg.apoyo`, para datos móviles.
- APK (solo `tienda` y `equipo`, `src/llamadas/AndroidManifest.xml`): `Timbre.java` queda en primer plano y timbra, `Canal.java` escucha los avisos, `Llamada.java` abre `llamada.html` aparte (con el teléfono bloqueado no se ven las cuentas), `TimbreArranque.java` al encender. Puente: `DalacellApp.llam*` y `DalacellLlam`.

- **Chat del equipo con pedidos y código de entrega** (30/12/2026, `chat-pedidos.js` → `window.CHP`): la lista solo muestra chats con mensajes (en 👥 Equipo también los que tienen llamadas; ➕ Nuevo muestra los demás). Un mensaje puede llevar `ped:{ref:{p:id}|{c:cid,i:iid},num,n,d,monto,foto,est,men,cok,sin}`; `CHP.limpio` quita teléfono, dirección y ubicación, y nunca lleva proveedor ni costo. La foto va pequeña dentro del mensaje (solo en los últimos 20) porque el equipo no puede guardar archivos `chat-…/foto` en Supabase. `chPedSync` copia el estado de la entrega al mensaje. Código: `p.codE` (4 números, solo en el programa del dueño); al mensajero le llega solo la huella `codH`+`codS`. Al entregar pone `cok:1`; sin código exige foto y sale "sin código".
- **Llamadas en machote** (30/12/2026, orden del dueño): nada se ve ni se enciende hasta que él corra `LLAMADAS.sql`. `llamadas.js` → `activar()` lo revisa con `llam_yo`; si da 404 no hay botones, permisos ni servicio en la APK. Propuesto y sin hacer: horario de batería (lunes a sábado 8 a. m. a 4 p. m.).

## 💻 Programa de Windows y permiso por computadora (`escritorio/`, 30/12/2026)
- Electron; abre `app.html` en línea (mismos datos). Mismo `appId` y `productName` que la versión 1.0.0: se instala encima y conserva la sesión (`%APPDATA%\DALACELL STORE`). **No cambiarlos.**
- `permiso.js`: código por compu (sale de `MachineGuid`). Lista `descargas/compus.json` `{c:[{h,f}]}`, `h = sha256("dalacell-permiso:"+código sin guiones)`; es pública, por eso sin códigos ni nombres. Sin internet abre 15 días si ya tenía permiso.
- **QR (31/12/2026, pedido del dueño; reemplaza la clave de 8 letras):** la compu sin permiso muestra un QR (`escritorio/qr.js`) con `panel.html?compu=código&n=nombre`. El dueño lo escanea, el Panel pregunta "¿Autorizar esta computadora?" en toda la pantalla (`#cpuQ`, `panel-compus.js`) y la compu abre sola (revisa cada 6 s los primeros 3 minutos, después cada 72 s). La `k` que traen algunas entradas ya no se usa. En el instalador sale en el último paso (`escritorio/build/installer.nsh`), con el mismo programa: `--estado`, `--vigilar`, `--pedir` y `--salida=carpeta` (deja `codigo.txt`, `qr.bmp` y `ok.txt`). Con permiso guardado abre directo. El celular necesita su sesión de dueño y GitHub conectado (baja solo con la nube, `nube-dueno.js`). El enlace por WhatsApp va al **7047-7013**.
- Panel → 💻 Computadoras (`panel-compus.js`): da y quita con la clave del dueño y su GitHub. Las que piden permiso llegan por `rpc/app_latido` (`app="com.dalacell.windows"`, `disp="compu-"+código`); el nombre va en `apodo`.
- Se arma con `.github/workflows/dalacell-escritorio.yml` (prueba en Windows con `prueba.js`, y en `main` publica el release `dalacell-escritorio` y `descargas/escritorio.json`, con el que se actualiza solo). La instalación silenciosa lleva `/S /currentuser`: así no pregunta para quién. Se arma con el NSIS del sistema (3.13): el 3.0.4 de electron-builder se caía a ratos (`System.dll`).

- **Todas las apps** (31/12/2026): las APK (`Permiso.java`; `pide_permiso` en `build.gradle`, "no" solo en clientes) y Pedidos de Windows (`escritorio-pedidos/compu.js`; el workflow copia `permiso.js`, `qr.js`, `qr-mit.js` y `espera.html` de `escritorio/`). Cada app en cada aparato tiene su código y su QR, con `&a=<paquete>`. Avisan con `app="permiso:<paquete>"`. En el Panel: 🔑 Permisos (sigue siendo `panel-compus.js` y `#computadoras`), con los instaladores. Las máquinas de prueba (`runnervm…`) no se muestran.
- `prueba-apk.yml` prueba las APK en un emulador (rama `qr-todas`), con una lista de permisos de mentira.
- **Navegador** (31/12/2026, pedido del dueño): `permiso-web.js` va en el `<head>` SOLO de las páginas de administración (admin, admin-clientes, panel, chat-clientes, subadmin, proveedores-app); el dueño pidió que la tienda y lo demás queden igual, antes de todo. Sin permiso manda a `permiso-nav.html` (QR, `a=com.dalacell.web`). Pasan solos el dueño (contraseña puesta, recordada o su GitHub en ese navegador) y las apps. `entrar.html` y `aprobar.html` quedan libres a propósito: piden la contraseña de dueño, y así él nunca se queda afuera. **Una página de administración nueva debe llevar esa línea.**
- **Secciones del Panel** (31/12/2026): cada cuadrito de Ajustes abre su sección sola en la pantalla (`body.secOn`, `.secA`), con "← Volver al Panel" y el botón atrás del celular. Nunca dos juntas.
- **¿Quién lo tiene? con capturas** (31/12/2026): `buscarCaptura` en `quien-lo-tiene.js` busca rectángulos por sus orillas dentro de la captura y afina la orilla de los 4 mejores. Solo corre si la búsqueda normal no da algo claro (≤0,12). Las huellas guardadas no cambian.
- **📷 Buscar con una foto (tienda)** (31/12/2026): `busca-foto.js` en `index.html` y `catalogo.html`. Compara con `huella-foto.js` (motor compartido con `quien-lo-tiene.js`; las huellas se siguen generando con `require("./quien-lo-tiene.js")` en Node). Al chat llega `[[DLX:{t:"foto",f,fn,id?,n?}]]` y la foto en pedazos `[[FP:clave:k:n:datos]]` (máx. 5, 5 fotos por hora), que `mascota.js` y `chat-clientes.html` arman y nunca se muestran como texto. `cli-avisos.js` y el conteo del Panel no los cuentan. Nunca lleva proveedor.
- **↩ Deshacer abono** (31/12/2026, `abonos-extra.js` en `admin-clientes.html`): engancha `REGISTRO.clientes`, compara los abonos de antes y después de cada guardado y guarda lo hecho en `localStorage["dalacell-abonos-ult"]` (7 días, este aparato). Barra y botón en el recibo, y Facturación → ↩ Deshacer abono. Un pago repartido se deshace completo.
- **🧾 Comprobantes de clientes** (31/12/2026): `comprobante-cliente.js` (en `acceder.html`) manda `[[DLX:{t:"comp",f,fn,code,m,d,fp,ref,cli}]]` y la foto en `[[FP:…]]` (máx. 24 pedazos; el chat aguanta 40 por hora, se cuentan en `dlx-piezas`). El dueño toca ✅ en el chat → `admin-clientes.html#abono=` → `abonos-extra.js` lo revisa y guarda (avisa si repite fecha y monto o referencia, `ni` lleva "Ref. N") → vuelve a `chat-clientes.html#hecho=` y se responde `{t:"ok",mid,k}` (o `{t:"no"}`). El cliente nunca cambia su saldo.
- **🛍️ Responder con producto y 🔎 Lo que buscan** (31/12/2026, `chat-extra.js`): mensaje `{t:"prod",id,n}` con foto; sin precio, porque el dueño vende a pagos (solo la cuota si él la escribe). Lo que buscan sale de los `{t:"foto"}` sin `id`; va a `nube_dueno` clave `dalacell-buscan` (máx. 80), junto por foto parecida.
- **📣 Links de publicidad** (31/12/2026): `promo/<tema>.html` + `.jpg` (1200×630). Solo sirven para pegar en estados de WhatsApp: la vista previa muestra la imagen (`og:image`) y la página redirige al catálogo o a wa.me. Sin precios ni proveedores.
