// Gemensamt för djuren: fyrbenta kroppar, ben som går, ögon och huvuden som kan vridas. Alla djur är vända åt höger.
// Rutor: 0 står · 1 står (blinkar, svans/öra) · 2 och 3 steg · 4 äter · 5 sover · 6 och 7 benen passerar (gången blir 2-6-3-7).
import { Form, ramp } from './form.js';
export { Form, ramp };
export const INK = 0x2a1c1e, GL = 0xfff8ec;
export const gait = (f) => (f === 2 ? 1 : f === 3 ? -1 : 0);
export const gar = (f) => f === 2 || f === 3 || f === 6 || f === 7;
// höjdguppet: kroppen är högst när benen passerar
export const gupp = (f) => (f === 6 || f === 7 ? -1 : 0);
export const djur = (w, h, rita) => ({ w, h, ram: 8, rita(P, f) { const F = Form(w, h); rita(F, f, h - 2); F.bake({ into: P }); } });

// ett ben: höft → knä → fot. k = knäets böjning i x, lyft = foten i luften
export function ben(F, hx, hy, fx, fy, r0, r1, R, o = {}) {
  const kx = (hx + fx) / 2 + (o.k || 0), ky = (hy + fy) / 2 + (o.ky || 0), dl = o.dl || 0;
  F.cap(hx, hy, kx, ky, r0, (r0 + r1) / 2, R, { dl }); F.cap(kx, ky, fx, fy - r1 + 0.4, (r0 + r1) / 2, r1, R, { dl });
  if (o.hov != null) { const b = Math.max(1, Math.round(r1 * 2)); for (let i = 0; i < b + (o.tass ? 1 : 0); i++) for (let j = 0; j < (o.hh || 1); j++) F.px(Math.round(fx - r1) + i, fy - j, o.hov); }
}
// fyra ben: xb/xf = bak/fram, y = höfthöjd. När ben ritas före kroppen är de bortre mörkare.
export function benPar(F, f, G, o, nara) {
  const g = gait(f), s = o.steg || 2, dl = nara ? 0 : -0.5, off = nara ? 0 : (o.djup ?? 2.4);
  const lb = nara ? f === 6 : f === 7, lf = nara ? f === 7 : f === 6, sg = nara ? 1 : -1;
  F.part({ shadow: false, line: nara, mjuk: true });
  ben(F, o.xb + off, o.yb ?? o.y, o.xb + off - g * s * sg, G - (lb ? 2 : 0), o.r0b ?? o.r0, o.r1, o.RL, { k: o.kb ?? -1, hov: o.hov, hh: o.hh, tass: o.tass, dl });
  F.part({ shadow: false, line: nara, mjuk: true });
  ben(F, o.xf + off, o.yf ?? o.y, o.xf + off + g * s * sg, G - (lf ? 2 : 0), o.r0, o.r1, o.RL, { k: o.kf ?? 0.6, hov: o.hov, hh: o.hh, tass: o.tass, dl });
}
// öga: 2×2 med glimt (stor = 2×3), stängt = en båge
export function oga(F, x, y, stangt, o = {}) {
  x = Math.round(x); y = Math.round(y);
  if (stangt) { F.px(x, y + 1, INK); F.px(x + 1, y + 1, INK); if (o.stor) F.px(x + 2, y, INK); return; }
  const b = o.b || 2, h = o.h || 2;
  for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) F.px(x + i, y + j, o.farg && j === h - 1 && i === 0 ? o.farg : INK);
  F.px(x, y, GL);
}
// lokalt koordinatsystem för huvuden: L(dx, dy) → punkt, vridet a radianer runt (x, y)
export const lokal = (x, y, a = 0) => { const c = Math.cos(a), s = Math.sin(a); return (dx, dy) => [x + dx * c - dy * s, y + dx * s + dy * c]; };
export const tuss = (F, x, y, c, n = 3) => { for (let i = 0; i < n; i++) { F.px(x + i, G0(F) - (i % 2), c); } };
const G0 = (F) => F.h - 3;
// mat framför nosen (ruta 4)
export function mat(F, x, y, typ) {
  F.part({ shadow: false });
  if (typ === 'gras') { for (const [dx, dy, c] of [[-1, 0, 0x4c8a36], [0, 0, 0x67a63e], [1, 0, 0x4c8a36], [2, 0, 0x67a63e], [-1, -1, 0x86c04a], [1, -1, 0xa8d65a], [2, -2, 0x86c04a]]) F.px(x + dx, y + dy, c); }
  else if (typ === 'kott') { F.pxs(0xe8604c, x, y, x + 1, y, x, y - 1, x + 1, y - 1); F.px(x, y - 1, 0xff9a84); F.px(x + 2, y, 0xfff8ec); F.px(x + 3, y - 1, 0xf0e4cc); }
  else if (typ === 'fisk') { F.pxs(0x5a90dc, x, y, x + 1, y, x + 2, y); F.pxs(0xb8d8ff, x, y - 1, x + 1, y - 1); F.px(x + 3, y - 1, 0x3d6cb8); F.px(x + 3, y, 0x284a88); }
}
