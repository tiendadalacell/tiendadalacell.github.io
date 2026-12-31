// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// 💻 Permiso por computadora. Cada compu tiene un código propio (sale de Windows, no se copia con el programa).
// El dueño la autoriza en Panel → Computadoras; eso escribe descargas/compus.json {c:[{h,f}]}, donde h = huella del código (el código no se publica).
// La clave: el dueño la da en el Panel y se escribe una sola vez, al final de la instalación. En la lista va k = huella de código + clave.
// Sin internet abre solo si ya tenía permiso, y por DIAS días desde la última revisión.
const crypto = require('crypto');
const DIAS = 15, ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const sha = (t) => crypto.createHash('sha256').update(t).digest();
function codigo(semilla) {
  const b = sha('dalacell-compu:' + String(semilla).trim().toLowerCase()); let n = 0n;
  for (let i = 0; i < 8; i++) n = (n << 8n) | BigInt(b[i]);
  let s = ''; for (let i = 0; i < 10; i++) { s += ABC[Number(n & 31n)]; n >>= 5n; }
  return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8);
}
const huella = (c) => sha('dalacell-permiso:' + String(c).toUpperCase().replace(/[^0-9A-Z]/g, '')).toString('hex');
const limpia = (c) => String(c == null ? '' : c).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
const huellaClave = (c, k) => sha('dalacell-clave:' + limpia(c) + ':' + limpia(k)).toString('hex');
/* leer(): {lista, viva} (viva = directo de GitHub, sin demora) o error si no hay internet.
   guardado: {h, t} del último permiso. Devuelve {ok, motivo, guardar} */
async function revisar({ cod, leer, guardado, ahora, dudas, clave }) {
  const h = huella(cod), vale = guardado && guardado.h === h; let r;
  try { r = await leer(); if (!r || !Array.isArray(r.lista)) throw new Error('lista'); }
  catch (e) {
    const d = vale ? ahora - guardado.t : -1;
    return vale && d > -864e5 && d < DIAS * 864e5 ? { ok: true, motivo: 'sin-internet' } : { ok: false, motivo: vale ? 'vencido' : 'sin-internet' };
  }
  const x = r.lista.find((y) => y && y.h === h);
  /* sin k: permiso dado antes de que hubiera clave. vale: aquí ya se escribió */
  if (x) return !x.k || vale || (limpia(clave) && huellaClave(cod, clave) === x.k) ? { ok: true, motivo: 'permiso', guardar: { h, t: ahora } } : { ok: false, motivo: limpia(clave) ? 'mala' : 'clave' };
  /* la copia de la página puede venir atrasada unos minutos: no se cierra a la primera */
  if (vale && !r.viva && !dudas) return { ok: true, motivo: 'duda', duda: true };
  return { ok: false, motivo: vale ? 'quitado' : 'pendiente', guardar: null };
}
module.exports = { codigo, huella, huellaClave, revisar, DIAS };
