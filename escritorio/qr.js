// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
// Código QR del enlace para autorizar esta computadora: camino SVG para la pantalla y BMP para el instalador.
const gen = require('./qr-mit');
function matriz(t) { const q = gen(0, 'L'); q.addData(t, 'Byte'); q.make(); const n = q.getModuleCount(); return { n, en: (f, c) => f >= 0 && c >= 0 && f < n && c < n && q.isDark(f, c) }; }
function camino(t) { const m = matriz(t); let d = ''; for (let f = 0; f < m.n; f++) for (let c = 0; c < m.n; c++) if (m.en(f, c)) d += 'M' + (c + 4) + ' ' + (f + 4) + 'h1v1h-1z'; return { n: m.n + 8, d }; }
function bmp(t, px) {
  const m = matriz(t), l = (m.n + 8) * px, fila = (l * 3 + 3) & ~3, b = Buffer.alloc(54 + fila * l, 255);
  b.fill(0, 0, 54); b.write('BM'); b.writeUInt32LE(b.length, 2); b.writeUInt32LE(54, 10); b.writeUInt32LE(40, 14); b.writeInt32LE(l, 18); b.writeInt32LE(l, 22); b.writeUInt16LE(1, 26); b.writeUInt16LE(24, 28); b.writeUInt32LE(fila * l, 34);
  for (let y = 0; y < l; y++) for (let x = 0; x < l; x++) if (m.en(Math.floor(y / px) - 4, Math.floor(x / px) - 4)) b.fill(0, 54 + (l - 1 - y) * fila + x * 3, 57 + (l - 1 - y) * fila + x * 3);
  return b;
}
module.exports = { camino, bmp };
