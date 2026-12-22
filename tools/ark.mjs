// Provark utan webbläsare (under en sekund): node tools/ark.mjs <modul,modul> [skala] [id,id]  → shots/ark-<modul>.png
// Alla motiv i js/art/<modul>.js på gräs, en rad per motiv, alla rutor bredvid varandra, med kontur och markskugga.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { pathToFileURL } from 'node:url';
globalThis.window = globalThis;
await import(pathToFileURL(path.resolve('js/kit.js')).href);
const A = globalThis.ARK, [m = 'djur1', z = '4', id = ''] = process.argv.slice(2), Z = +z, vill = id ? id.split(',') : null;
const rader = []; let fel = 0;
for (const mod of m.split(',')) for (const [, ex] of Object.entries(await import(pathToFileURL(path.resolve(`js/art/${mod}.js`)).href))) {
  if (!ex || typeof ex !== 'object') continue;
  for (const [k, d] of Object.entries(ex)) {
    if (!d || typeof d.rita !== 'function' || (vill && !vill.includes(k))) continue;
    const b = [];
    for (let f = 0; f < (d.ram || 1); f++) { const P = A.Pix(d.w, d.h); try { d.rita(P, f); } catch (e) { console.error('FEL', k, f, e.stack.split('\n').slice(0, 3).join(' ')); fel++; } if (!d.ingenKontur) P.kontur(); b.push(P); }
    rader.push({ k, d, b });
  }
}
// raderna packas: korta motiv läggs bredvid varandra tills raden är full
const MAX = Math.floor(1500 / Z), ut = []; let x = 4, y = 4, hh = 0;
for (const r of rader) { const w = r.b.reduce((s, p) => s + p.w + 4, 0); if (x > 4 && x + w > MAX) { x = 4; y += hh + 5; hh = 0; } ut.push([r, x, y]); x += w + 6; hh = Math.max(hh, r.d.h); }
const W = MAX, H = y + hh + 4, im = new Uint8Array(W * H * 3);
const satt = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; for (let k = 0; k < 3; k++) im[i + k] = im[i + k] * (1 - a) + ((c >> (16 - 8 * k)) & 255) * a; };
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) satt(x, y, A.hash(x, y) < 0.02 ? 0xa8d65a : A.hash(x, y) > 0.98 ? 0x67a63e : 0x86c04a);
for (const [r, x0, y0] of ut) { let x = x0; const base = y0 + Math.max(0, 0); for (const P of r.b) {
  const cx = x + P.w / 2, cy = base + P.h - 2, rx = P.w * 0.36; for (let j = -2; j <= 2; j++) for (let i = -rx; i <= rx; i++) if ((i * i) / (rx * rx) + (j * j) / 5 <= 1) satt(Math.round(cx + i), cy + j, 0x1e1a14, 0.26);
  const al = P.a; for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) { const c = P.get(i, j); if (c >= 0) satt(x + i, base + j, c); } x += P.w + 4; } }
const raw = Buffer.alloc((W * Z * 3 + 1) * H * Z); for (let y = 0; y < H * Z; y++) { const o = y * (W * Z * 3 + 1); for (let x = 0; x < W * Z; x++) { const i = (Math.floor(y / Z) * W + Math.floor(x / Z)) * 3; raw[o + 1 + x * 3] = im[i]; raw[o + 2 + x * 3] = im[i + 1]; raw[o + 3 + x * 3] = im[i + 2]; } }
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8 + b.length); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(zlib.crc32(b), 4 + b.length); return o; };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W * Z, 0); ih.writeUInt32BE(H * Z, 4); ih[8] = 8; ih[9] = 2;
fs.mkdirSync('shots', { recursive: true });
const fil = `shots/ark-${m.replace(/,/g, '+')}.png`;
fs.writeFileSync(fil, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log(fel ? fel + ' FEL' : 'inga fel', '→', fil, rader.map((r) => r.k).join(' '));
