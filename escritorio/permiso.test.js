const t = require('node:test'), a = require('assert'), P = require('./permiso');
const cod = P.codigo('4c4c4544-0043-3510-8054-b7c04f4a3132'), h = P.huella(cod), D = 864e5;
const R = (o) => P.revisar({ cod, ahora: 1e12, ...o }), L = (lista, viva = true) => async () => ({ lista, viva }), X = async () => { throw new Error('red'); };
t('código fijo por compu y distinto entre compus', () => { a.match(cod, /^[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{2}$/); a.equal(cod, P.codigo('4C4C4544-0043-3510-8054-B7C04F4A3132 ')); a.notEqual(cod, P.codigo('otra')); a.equal(h, P.huella(cod.toLowerCase().replace(/-/g, ''))); });
t('nueva: espera', async () => { const r = await R({ leer: L([]) }); a.equal(r.ok, false); a.equal(r.motivo, 'pendiente'); });
t('con permiso: abre y lo recuerda', async () => { const r = await R({ leer: L([{ h }]) }); a.ok(r.ok); a.deepEqual(r.guardar, { h, t: 1e12 }); });
t('permiso de otra compu no sirve', async () => { a.equal((await R({ leer: L([{ h: P.huella(P.codigo('otra')) }]) })).ok, false); a.equal((await R({ leer: X, guardado: { h: 'x', t: 1e12 } })).ok, false); });
t('quitado: cierra', async () => { const r = await R({ leer: L([]), guardado: { h, t: 1e12 } }); a.equal(r.ok, false); a.equal(r.motivo, 'quitado'); a.equal(r.guardar, null); });
t('copia atrasada: espera a la segunda', async () => { const g = { h, t: 1e12 }; a.ok((await R({ leer: L([], false), guardado: g })).ok); a.equal((await R({ leer: L([], false), guardado: g, dudas: 1 })).ok, false); });
t('sin internet: 15 días y no más; nueva no abre; reloj atrasado no alarga', async () => { a.ok((await R({ leer: X, guardado: { h, t: 1e12 - 14 * D } })).ok); a.equal((await R({ leer: X, guardado: { h, t: 1e12 - 16 * D } })).ok, false); a.equal((await R({ leer: X, guardado: { h, t: 1e12 + 3 * D } })).ok, false); a.equal((await R({ leer: X })).ok, false); a.equal((await R({ leer: async () => ({}) })).ok, false); });
t('con clave: solo abre con la correcta y no la vuelve a pedir', async () => {
  const k = P.huellaClave(cod, '4K7M-92XT'), l = L([{ h, k }]), otra = P.codigo('otra');
  a.equal((await R({ leer: l })).motivo, 'clave'); a.equal((await R({ leer: l, clave: '4K7M-92XX' })).motivo, 'mala'); a.equal((await R({ leer: l, clave: ' - ' })).motivo, 'clave');
  const r = await R({ leer: l, clave: ' 4k7m92xt ' }); a.ok(r.ok); a.ok((await R({ leer: l, guardado: r.guardar })).ok);
  a.equal((await P.revisar({ cod: otra, ahora: 1e12, leer: L([{ h: P.huella(otra), k }]), clave: '4K7M-92XT' })).ok, false);
  a.equal((await R({ leer: L([]), clave: '4K7M-92XT' })).motivo, 'pendiente'); });
t('misma huella que el Panel', async () => { const w = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('dalacell-permiso:' + cod.replace(/-/g, ''))); a.equal(Buffer.from(w).toString('hex'), h); });
