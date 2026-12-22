// js/art/natur.js – träd, växter, stenar och säsongsdekor (omritade 22 dec 2026). w får vara bredare än fotavtrycket:
// renderaren centrerar motivet över sin ruta. ram 2 = lövverket rör sig svagt i vinden.
import { Form, ramp } from './form.js';
const A = window.ARK, PAL = A.PAL, h = A.hash;
const LOV = [0xb4e06a, 0x86c04a, 0x5c9c3c, 0x3f7a34, 0x2c5a2c], GRAN = [0x86bc64, 0x569a4c, 0x3c7a42, 0x2c5c3a, 0x204432], STAM = [0xd09a62, 0xa87040, 0x7e5030, 0x5a3624, 0x40261c];
const form = (P, fn) => { const F = Form(P.w, P.h); fn(F, P.h - 2); F.bake({ into: P }); };
const lov = (s) => (x, y) => (h(x >> 1, y >> 1, s) - 0.5) * 0.7;

const trad = (P, f = 0) => form(P, (F, G) => {
  F.part(); F.kedja([[14, G, 2.4], [14, G - 6, 1.9], [14.4, G - 14, 1.6]], STAM, { f: (x, y) => (h(x, y >> 2, 3) - 0.5) * 0.5 }); F.cap(14, G, 10.6, G, 1.2, 0.6, STAM); F.cap(14, G, 17.6, G, 1.2, 0.6, STAM, { dl: -0.2 }); F.line(14, G - 10, 10, G - 14, STAM, 0);
  const w = f ? 0.6 : 0;
  for (const [x, y, r, dl] of [[8, G - 17, 5.4, -0.25], [20.4, G - 17, 5.2, -0.4], [14, G - 14.6, 5.4, -0.35]]) { F.part({ line: false }); F.ell(x + w, y, r, r * 0.86, LOV, { f: lov(1), dl }); }
  for (const [x, y, r, dl] of [[8.4, G - 22, 5.6, 0], [19, G - 22.6, 5.4, -0.12], [13.6, G - 27.4, 6, 0.08], [14, G - 20.6, 5, 0]]) { F.part({ mjuk: true, shadow: true }); F.ell(x + w, y, r, r * 0.88, LOV, { f: lov(2), dl }); }
  for (const [x, y] of [[6, 24], [11, 18], [17, 27], [21, 21], [13, 30], [9, 15]]) F.pxs(LOV[0], x, G - y, x + 1, G - y); for (const [x, y] of [[18, 16], [12, 22], [22, 17], [8, 19]]) F.pxs(LOV[4], x, G - y, x + 1, G - y + 1);
});
const gran = (P) => form(P, (F, G) => {
  F.part(); F.cap(12, G, 12, G - 6, 1.8, 1.5, STAM); F.cap(12, G, 9.4, G, 1, 0.6, STAM);
  const vaning = (top, bot, hw) => { F.part(); for (let y = top; y <= bot; y++) { const t = (y - top) / (bot - top), w = 1 + t * hw + ((y - top) % 3 === 2 ? 1 : 0); for (let x = -Math.round(w); x <= Math.round(w); x++) { const n = x / (w + 0.5); F.line(12 + x, y, 12 + x, y, GRAN, 0.5 - n * 0.65 - t * 0.35 + (h(x, y, 7) - 0.5) * 0.5 + (y === bot ? -0.3 : 0)); } } for (let x = -hw; x <= hw; x += 3) F.line(12 + x, bot + 1, 12 + x, bot + 1, GRAN, -0.2 - x / hw * 0.3); };
  vaning(G - 17, G - 5, 9); vaning(G - 25, G - 12, 7); vaning(G - 32, G - 19, 5); vaning(G - 37, G - 27, 3); F.px(12, G - 38, GRAN[0]);
});
const palm = (P, f = 0) => form(P, (F, G) => {
  F.part(); F.kedja([[13, G, 2.4], [13.6, G - 8, 1.9], [15.4, G - 17, 1.6], [16, G - 25, 1.5]], [0xe0b478, 0xc08c54, 0x966a3c, 0x6e4a2c, 0x503420], { f: (x, y) => (y % 3 === 0 ? -0.55 : 0) });
  const B = [0xa8dc5c, 0x6cb044, 0x44883a, 0x2e6632, 0x214a2a], w = f ? 0.8 : 0;
  for (const [ex, ey, k, dl] of [[4, -1, 3, -0.4], [27.6, -1, 3, -0.45], [2.4, 7, 5, -0.1], [29, 7, 5, -0.25], [9, -8, 2, 0.1], [23, -8, 2, 0], [8, 9.6, 5, 0], [23.6, 9.6, 5, -0.15]]) {
    F.part({ shadow: false }); const x0 = 16, y0 = G - 26, x1 = ex + w, y1 = y0 + ey, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - k; let px = x0, py = y0;
    for (let i = 1; i <= 12; i++) { const t = i / 12, x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1; F.cap(px, py, x, y, 1.2 - t * 0.5, 1.1 - t * 0.6, B, { dl: dl + 0.2 }); if (i % 2 && i > 2) { F.line(x, y + 1, x - Math.sign(x1 - x0) * 0.6, y + 3 - t, B, dl - 0.2); } px = x; py = y; }
  }
  F.part(); F.ell(14, G - 24, 1.7, 1.7, STAM); F.part(); F.ell(18, G - 23.6, 1.7, 1.7, STAM);
});
const buske = (P, f = 0) => form(P, (F, G) => {
  for (const [x, y, r, dl] of [[5.6, G - 4.4, 4.4, -0.05], [14.4, G - 4.2, 4.2, -0.2], [10, G - 7.4, 4.8, 0.1], [10, G - 3, 4, -0.1]]) { F.part({ mjuk: true }); F.ell(x + (f && y < G - 5 ? 0.6 : 0), y, r, r * 0.84, LOV, { f: lov(5), dl }); }
  for (const [x, y] of [[5, 6], [10, 10], [14, 6], [9, 4], [12, 7]]) { F.px(x, G - y, PAL.rod[1]); F.px(x + 1, G - y, PAL.rod[0]); F.px(x, G - y + 1, PAL.rod[2]); }
});
// blomrabatten: en murad låda med tulpaner och prästkragar
const BL = [[PAL.rod[0], PAL.rod[1]], [PAL.gul[0], PAL.gul[1]], [PAL.lila[0], PAL.lila[1]], [0xfff8ec, 0xf0c8d0], [0xffc070, 0xf09838]];
function blommor(P, f = 0) {
  const G = P.h - 2, T = PAL.sten;
  for (let i = 0; i < 9; i++) { const x = 2 + Math.round(i * 1.5), hh = 4 + Math.round(h(i, 2, 8) * 4), c = BL[i % 5], dx = f && i % 2 ? 1 : 0; for (let y = 0; y < hh; y++) P.px(x, G - 6 - y, y % 2 ? LOV[2] : LOV[1]); P.px(x + 1, G - 7, LOV[1]); P.px(x - 1, G - 8, LOV[2]);
    const by = G - 6 - hh; P.px(x + dx, by, c[1]); P.px(x + dx, by - 1, i % 3 ? PAL.gul[1] : c[0]); P.px(x - 1 + dx, by - 1, c[0]); P.px(x + 1 + dx, by - 1, c[1]); P.px(x + dx, by - 2, c[0]); }
  P.rect(1, G - 6, 16, 6, T[1]); P.rect(1, G - 6, 16, 1, 0xe8e0d0); P.rect(1, G - 5, 16, 1, T[0]); for (let r = 0; r < 2; r++) for (let x = 1 + r * 3; x < 17; x += 6) P.rect(x, G - 4 + r * 2, 1, 2, T[3]); P.rect(1, G - 2, 16, 1, T[2]); P.rect(1, G - 1, 16, 1, T[2]); P.rect(1, G, 16, 1, T[3]); P.rect(15, G - 4, 2, 4, T[2]);
}
const sten = (P) => form(P, (F, G) => {
  const S = [0xe4dccc, 0xc0b6a6, 0x968c82, 0x6e665e, 0x4c4440], f = (x, y) => (h(x >> 1, y >> 1, 12) - 0.5) * 0.4;
  F.part(); F.ell(6.4, G - 3.4, 5, 3.8, S, { f, flat: 0.1, dl: -0.1 }); F.part(); F.ell(12, G - 5, 6, 5.6, S, { f, flat: 0.1 }); F.part(); F.ell(16, G - 2, 2.8, 2.3, S, { f });
  F.pxs(S[4], 11, G - 6, 12, G - 5, 12, G - 4, 13, G - 3, 14, G - 8); F.pxs(LOV[1], 8, G - 9, 9, G - 10, 10, G - 9, 5, G - 6); F.pxs(LOV[2], 9, G - 9, 6, G - 6, 11, G - 9);
});
const stock = (P) => form(P, (F, G) => {
  F.part(); F.cap(6, G - 3.6, 17.6, G - 3.8, 3.7, 3.5, STAM, { f: (x, y) => ((y + (x >> 2)) % 3 === 0 ? -0.4 : (h(x >> 1, y, 14) - 0.5) * 0.3) }); F.part(); F.ell(4.4, G - 3.6, 2.6, 3.5, [0xf4d4a0, 0xe0b478, 0xc08c54, 0x966a3c], { flat: 0.7 }); F.pxs(0xa87040, 4, G - 4, 5, G - 4, 4, G - 3, 5, G - 3, 3, G - 6, 6, G - 5, 3, G - 2);
  F.part(); F.cap(12, G - 7, 14, G - 10, 1.3, 1, STAM); F.pxs(LOV[0], 9, G - 8, 10, G - 8, 15, G - 11, 16, G - 8, 17, G - 8); F.pxs(LOV[1], 8, G - 7, 9, G - 7, 10, G - 7, 14, G - 11, 16, G - 10, 17, G - 7, 18, G - 7); F.pxs(PAL.rod[1], 18, G - 9, 19, G - 9); F.px(18, G - 10, PAL.rod[0]); F.px(18, G - 8, PAL.vitt[1]);
});
const isflak = (P) => form(P, (F, G) => {
  const I = [0xffffff, 0xdcf2fa, 0xacdcf0, 0x78b8dc, 0x5490c0];
  F.part(); F.poly([[1, G - 1], [4, G - 5], [18, G - 5], [20, G], [17, G + 1], [3, G + 1]], I, { l: 0.5 }); F.part(); F.poly([[4, G - 3], [5, G - 11], [8, G - 14], [11, G - 10], [12, G - 3]], I, { l: 0.55 }); F.part(); F.poly([[8, G - 14], [11, G - 10], [12, G - 3], [9, G - 3]], I, { l: -0.05, bev: 0.15 }); F.part(); F.poly([[12, G - 2], [13, G - 8], [15.4, G - 10], [17.4, G - 7], [18, G - 2]], I, { l: 0.45 }); F.poly([[15.4, G - 10], [17.4, G - 7], [18, G - 2], [16, G - 2]], I, { l: -0.1, bev: 0.1 });
  F.pxs(0xffffff, 6, G - 9, 6, G - 8, 7, G - 6, 14, G - 6, 3, G - 2, 4, G - 2);
});
const bambu = (P, f = 0) => form(P, (F, G) => {
  const B = [0xd4ec84, 0xa0cc58, 0x74a444, 0x4c7c36, 0x345c2c];
  for (const [x, t, dl] of [[4, 27, -0.2], [15.6, 25, -0.3], [7.6, 35, 0], [12.4, 32, -0.1], [10, 29, 0.1]]) { F.part({ shadow: false }); F.cap(x, G, x + (t > 30 ? 0.4 : 0), G - t, 1.2, 1, B, { dl, f: (a, y) => ((G - y) % 6 === 0 ? -0.75 : (G - y) % 6 === 5 ? 0.4 : 0) }); }
  for (const [x, y, d] of [[7, 35, -1], [8, 33, 1], [12, 31, 1], [4, 27, -1], [15, 25, 1], [10, 25, -1], [12, 22, 1], [5, 20, -1], [15, 17, 1], [7, 14, -1]]) { F.part({ line: false, shadow: false }); const w = f ? 1 : 0; F.line(x + d, G - y, x + d * 4, G - y + 2 + w, B, 0.6); F.line(x + d, G - y + 1, x + d * 3, G - y + 3 + w, B, -0.1); }
});
const termitstack = (P) => form(P, (F, G) => {
  const T = [0xf0b078, 0xcc8250, 0xa46038, 0x7a422a, 0x582e22], f = (x, y) => (h(x, y >> 1, 16) - 0.5) * 0.7;
  F.part(); F.kedja([[14, G - 1, 3.4], [15, G - 8, 2.2], [15.4, G - 13, 1.2]], T, { f, dl: -0.15 }); F.part(); F.kedja([[9, G - 1.6, 5.4], [8.6, G - 10, 4], [9.4, G - 18, 2.6], [8.6, G - 25, 1.2]], T, { f }); F.part(); F.kedja([[3.8, G - 1, 2.6], [3.6, G - 7, 1.5]], T, { f });
  F.pxs(T[4], 8, G - 6, 9, G - 6, 8, G - 5, 9, G - 5, 11, G - 12, 11, G - 11, 8, G - 17, 15, G - 5); F.pxs(PAL.sand[0], 1, G, 17, G, 6, G);
});
const solros = (P, f = 0) => form(P, (F, G) => {
  const x = 10 + (f ? 0.6 : 0); F.part(); F.cap(9.6, G - 5, x, G - 20, 1, 0.9, [0x86c04a, 0x5c9c3c, 0x3f7a34, 0x2c5a2c]); F.part(); F.ell(6, G - 11, 3, 1.4, LOV, { rot: 0.5 }); F.part(); F.ell(13.6, G - 14, 3, 1.4, LOV, { rot: -0.5, dl: -0.1 });
  F.part(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; F.ell(x + Math.cos(a) * 5, G - 24 + Math.sin(a) * 5, 2, 1.2, ramp(0xf6c030), { rot: a, dl: -Math.sin(a + 0.7) * 0.3 }); } F.part(); F.ell(x, G - 24, 3.5, 3.5, [0xb87840, 0x8c5430, 0x6a3c24, 0x4c2a1c], { f: (a, b) => ((a + b) % 2 ? 0.2 : -0.2) });
  F.part(); F.poly([[5, G - 6], [15, G - 6], [14, G + 1], [6, G + 1]], ramp(0xc8603c), { l: 0.35 }); F.part(); F.rect(4, G - 8, 12, 3, ramp(0xd8704a));
});
const julgran = (P, f = 0) => {
  gran(P); const G = P.h - 2, c = [PAL.rod, PAL.gul, PAL.bla, PAL.lila];
  const S = 0xfffdf6; for (let y = 0; y < P.h - 6; y++) for (let x = 0; x < P.w; x++) if (P.get(x, y) >= 0 && P.get(x, y - 1) < 0 && h(x, y, 18) < 0.75) P.px(x, y, S);
  for (const [y, w] of [[G - 26, 3], [G - 19, 5], [G - 11, 7]]) for (let x = -w; x <= w; x++) if (x % 2 === 0) P.px(12 + x, y + Math.round((1 - (x / w) ** 2) * 2), PAL.gul[1]);
  [[10, 29], [14, 26], [8, 22], [12, 21], [16, 19], [6, 15], [11, 14], [17, 13], [5, 8], [10, 8], [15, 7], [19, 9]].forEach(([x, y], i) => { const k = c[(i + f) % 4]; P.px(x, G - y, k[0]); P.px(x + 1, G - y, k[1]); P.px(x, G - y + 1, k[1]); P.px(x + 1, G - y + 1, k[2]); });
  const yy = G - 39; for (const [dx, dy, k] of [[0, -2, 0], [-1, -1, 0], [0, -1, 0], [1, -1, 1], [-3, 0, 0], [-2, 0, 0], [-1, 0, 0], [0, 0, 1], [1, 0, 1], [2, 0, 1], [3, 0, 2], [-1, 1, 1], [0, 1, 1], [1, 1, 2], [-2, 2, 1], [2, 2, 2]]) P.px(12 + dx, yy + dy, PAL.gul[k]);
  P.rect(2, G - 3, 6, 4, PAL.rod[1]); P.rect(2, G - 3, 6, 1, PAL.rod[0]); P.rect(4, G - 3, 2, 4, PAL.gul[1]); P.rect(17, G - 4, 5, 5, PAL.bla[1]); P.rect(17, G - 4, 5, 1, PAL.bla[0]); P.rect(19, G - 4, 1, 5, 0xfff8ec);
};
const M = (w, hh, rita, o = {}) => ({ tw: 1, th: 1, w, h: hh, rita, ...o });
export const NATUR = {
  trad: M(29, 38, trad, { ram: 2, fps: 0.8 }), gran: M(26, 42, gran), palm: M(33, 40, palm, { ram: 2, fps: 0.8 }), buske: M(21, 17, buske, { ram: 2, fps: 0.8 }), blommor: M(18, 20, blommor, { ram: 2, fps: 1 }),
  sten: M(21, 16, sten), stock: M(23, 17, stock), isflak: M(22, 20, isflak), bambu: M(21, 39, bambu, { ram: 2, fps: 0.8 }), termitstack: M(20, 32, termitstack), solros: M(21, 34, solros, { ram: 2, fps: 0.8 }), julgran: M(26, 45, julgran, { ram: 2, fps: 1.5 }),
};
