// js/art/ikoner.js – ikonerna (16 × 16), appikonen (64 × 64) och loggan (120 × 40). Omritade 22 dec 2026.
// Volymerna ljussätts av formmotorn (form.js): ljus uppifrån vänster, 5 toner per material. gfx.js lägger konturen.
import { Form, ramp } from './form.js';
const A = window.ARK, PAL = A.PAL, mix = A.mix, h = A.hash;
const INK = 0x2a1c1e, VITT = 0xfffaf0, R = (c, o) => ramp(c, 5, o);
const GUL = R(0xf6c840), ROD = R(0xe0483c), BLA = R(0x4c88d8), GRO = R(0x68b040), TRA = R(0xc08448), VIT = R(0xfff2e0, { dark: 0.34 }), GRA = R(0xa8a4a8), LILA = R(0xa068cc), ORA = R(0xf08c30), ROSA = R(0xf490a4), MOR = R(0x54444e), PAP = R(0xfcecc8, { dark: 0.36 }), VAT = R(0x54b8e0), SAN = R(0xe4bc6c);
const I = (fn) => ({ w: 16, h: 16, rita: (P) => { const F = Form(16, 16); fn(F, P); F.bake({ into: P }); } });
const rita = (F, x, y, rows, pal) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c != null) F.px(x + i, y + j, c); } });
const stj = (cx, cy, r, r2 = r * 0.46, n = 5, v = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = v + i * Math.PI / n, q = i % 2 ? r2 : r; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
const skiva = (F, c, r = 6.4) => { F.part(); F.ell(7.5, 7.5, r, r, c, { flat: 0.45 }); F.part({ line: false, shadow: false }); F.ell(7.5, 7.5, r - 1.5, r - 1.5, c, { flat: 0.9, dl: -0.02 }); };
const markruta = (F, c, fn) => { F.part(); F.rect(1, 1, 14, 14, c, { bev: 0.5 }); fn?.(); };   // terrängknapparna: en platta mark
const tass = (F, x, y, c, k = 1) => { F.part(); F.ell(x, y + 2 * k, 3.6 * k, 2.9 * k, c); for (const [a, b] of [[-4.4, -1], [-1.7, -3.7], [1.7, -3.7], [4.4, -1]]) { F.part({ line: false }); F.ell(x + a * k, y + b * k, 1.5 * k, 1.8 * k, c); } };
const bok = (F, c) => { F.part(); F.rect(3, 2, 10, 12, c, { bev: 0.6 }); F.rect(2, 2, 2, 12, c, { l: -0.1 }); F.part({ shadow: false }); F.rect(4, 12, 9, 2, PAP, { bev: 0.3 }); F.rect(3, 13, 10, 1, c, { l: -0.5 }); };
const klapp = (F, bark = TRA) => { F.part(); F.rect(2, 2, 12, 13, bark, { bev: 0.6 }); F.part({ shadow: false }); F.rect(4, 4, 8, 10, PAP, { bev: 0.25 }); };
const biljett = (F, c) => { F.part(); F.poly([[1, 6], [12, 2], [15, 9], [4, 13]], c, { l: 0.32 }); for (const [x, y] of [[2, 10], [13, 5]]) F.px(x, y, -1); };
const hus = (F, tak, vagg) => { F.part(); F.rect(3, 7, 10, 7, vagg, { bev: 0.4 }); F.part(); F.poly([[8, 1], [15, 8], [1, 8]], tak, { l: 0.2 }); };

export const IKON = {
  mynt: I((F) => { skiva(F, GUL, 6.4); rita(F, 4, 4, ['...sS...', '...sS...', 'sssssSSS', '.sssssS.', '..ssss..', '.ssSSsS.', '.sS..SS.', 'oo....oo'], { s: 0xb8741c, S: 0x9c5c18, o: null }); F.pxs(0xfffce8, 3, 5, 3, 4, 4, 3, 5, 2); }),
  stjarna: I((F) => { F.part(); F.poly(stj(7.8, 8.2, 7.6, 3.6), GUL, { l: 0.3 }); F.part({ line: false, shadow: false }); F.poly(stj(7.4, 7.8, 4.2, 2.1), R(0xffe468), { l: 0.5, bev: 0 }); F.pxs(0xfffce8, 7, 3, 6, 5, 7, 4, 3, 6, 4, 6); }),
  hjarta: I((F) => { F.part(); F.ell(4.7, 5.4, 3.7, 3.6, ROD); F.ell(10.6, 5.4, 3.7, 3.6, ROD); F.poly([[1.4, 7], [14, 7], [7.8, 14.4]], ROD, { l: 0.15 }); F.ell(7.6, 7, 4, 3, ROD, { flat: 0.6 }); F.pxs(0xffe0d4, 3, 4, 4, 3, 3, 5); F.px(5, 3, 0xffb4a0); }),
  glad: I((F) => { F.part(); F.ell(7.5, 7.5, 6.7, 6.7, GUL); F.pxs(INK, 5, 5, 5, 6, 10, 5, 10, 6); F.pxs(0xf48c60, 3, 8, 12, 8); rita(F, 4, 8, ['.i....i.', '.irrrri.', '..iiii..'], { i: 0x7c3828, r: 0xd84c44 }); F.pxs(0xfffce8, 4, 3, 5, 2); }),
  ledsen: I((F) => { F.part(); F.ell(7.5, 7.5, 6.7, 6.7, R(0x84b0ec)); F.pxs(INK, 5, 6, 5, 7, 10, 6, 10, 7, 6, 10, 7, 10, 8, 10, 9, 10, 5, 11, 10, 11); F.pxs(0x34508c, 3, 5, 4, 4, 5, 4, 10, 4, 11, 4, 12, 5); F.pxs(0xe0f8ff, 4, 9, 4, 10, 3, 10); F.pxs(0xf0f8ff, 5, 2, 6, 2); }),
  glass: I((F) => { F.part(); F.poly([[3.6, 8], [12, 8], [8.4, 15.4], [7.2, 15.4]], SAN, { f: (x, y) => ((x + y) % 3 === 0 || (x - y + 30) % 3 === 0 ? -0.35 : 0.05) }); F.part(); F.ell(5, 6.4, 3.1, 2.9, ROSA); F.part(); F.ell(10.4, 6.4, 3.1, 2.9, R(0x9cdcc0)); F.part(); F.ell(7.8, 3.8, 3.1, 2.9, VIT); F.part(); F.ell(8, 1.2, 1.3, 1.2, ROD); }),
  korv: I((F) => { F.part(); F.cap(3.6, 7, 12, 6, 2.8, 2.8, SAN); F.part(); F.cap(2.2, 8.4, 13.2, 7.4, 2.1, 2.1, R(0xc8482c)); F.part(); F.cap(3.6, 11.4, 12, 10.4, 2.4, 2.4, R(0xf0bc6c)); for (let x = 2; x < 14; x++) F.px(x, 8 - (x % 4 < 2 ? 1 : 0), 0xffe068); }),
  dryck: I((F) => { F.part(); F.line(8, 4, 10, 0, ROD, 0.3); F.line(10, 0, 12, 0, ROD, 0.3); F.part(); F.poly([[3.4, 5], [12.8, 5], [11.4, 15.4], [4.8, 15.4]], ORA, { l: 0.3 }); F.part(); F.rect(2, 3, 12, 3, VIT, { rund: 'x' }); F.part({ line: false }); F.ell(7.8, 10.4, 2.2, 2.2, R(0xffe070)); F.pxs(0xffe8c0, 5, 7, 5, 8, 5, 9); }),
  popcorn: I((F) => { F.part(); F.poly([[2.4, 6], [13.6, 6], [12.2, 15.4], [3.8, 15.4]], ROD, { l: 0.3 }); for (let y = 7; y < 16; y++) for (const x of [5, 6, 9, 10]) if (F.has(x, y)) F.px(x, y, x === 10 ? 0xe4d4c0 : VITT); F.part({ mjuk: true }); for (const [x, y] of [[4, 5], [7.8, 4.6], [11.6, 5], [5.8, 2.6], [9.8, 2.4]]) F.ell(x, y, 2.3, 2.1, R(0xfff0bc, { dark: 0.36 })); F.pxs(0xf0b040, 5, 5, 8, 4, 11, 5, 9, 2); }),
  toalett: I((F) => { F.part(); F.rect(1, 1, 14, 14, BLA, { bev: 0.5 }); rita(F, 3, 3, ['.ww....ww.', '.ww....ww.', '..........', 'wwww..wwww', 'wwww..wwww', '.ww..wwwwww'.slice(0, 10), '.ww...wwww', '.ww....ww.', '.ww....ww.'], { w: VITT }); }),
  skrap: I((F) => { F.part(); F.poly([[2, 8], [5, 4], [9, 5], [10, 9], [7, 12], [3, 11]], VIT, { f: (x, y) => ((x * 3 + y * 5) % 7 < 2 ? -0.35 : 0) }); F.part(); F.kedja([[8, 12, 1.3], [11, 12.6, 1.6], [14, 10.6, 0.9]], GUL); F.part({ line: false }); F.cap(11, 12, 11.6, 8, 1.1, 0.8, GUL); F.pxs(0x7c5020, 11, 7, 14, 10, 8, 12); F.pxs(0x9c8878, 5, 7, 6, 8, 4, 9); }),
  bank: I((F) => { for (const x of [3, 11]) { F.part(); F.rect(x, 3, 2, 12, MOR); } for (const y of [3, 6]) { F.part(); F.rect(1, y, 14, 2, TRA, { bev: 0.4 }); } F.part(); F.rect(0, 9, 16, 3, TRA, { bev: 0.6 }); }),
  soptunna: I((F) => { F.part(); F.rect(3, 6, 10, 9, GRO, { rund: 'x', f: (x) => (x % 3 === 0 ? -0.3 : 0) }); F.part(); F.rect(2, 3, 12, 3, GRO, { rund: 'x', dl: 0.1 }); F.part(); F.rect(6, 1, 4, 2, GRA); }),
  gang: I((F, P) => { const S = [0xf0dcb0, 0xd8b880, 0xb89058, 0x906838]; for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const r = Math.floor((y - 1) / 5), a = (x + r * 4 + 1) % 7, k = (y - 1) % 5, b = Math.floor((x + r * 4 + 1) / 7); let c = h(b, r, 3) < 0.4 ? mix(S[0], S[1], 0.5) : S[1]; if (k === 0) c = S[0]; if (k === 3) c = S[2]; if (k === 4 || a === 6) c = S[3]; if (a === 0 && k < 4) c = mix(c, S[0], 0.5); P.px(x, y, c); } }),
  inhagnad: I((F) => { for (const y of [5, 10]) { F.part(); F.rect(0, y, 16, 3, SAN, { bev: 0.6 }); } for (const x of [2, 11]) { F.part(); F.rect(x, 2, 3, 13, TRA, { bev: 0.6 }); F.rect(x, 2, 3, 1, SAN, { l: 0.6 }); F.px(x + 1, 6, 0x5c3820); F.px(x + 1, 11, 0x5c3820); } }),
  riva: I((F) => { F.part(); F.cap(13, 2.6, 7.4, 8.4, 1, 1, TRA); F.part(); F.cap(11.6, 1.6, 14.2, 4.2, 1, 1, ROD); F.part(); F.poly([[5.4, 6], [9.8, 10.4], [6, 14.4], [1.4, 14.8], [1.6, 10]], GRA, { l: 0.3 }); F.pxs(0xf4f4f8, 4, 9, 3, 10, 3, 11); }),
  djur: I((F) => tass(F, 7.6, 8.4, R(0xa8683c), 1.18)),
  agg: I((F) => { F.part(); F.ell(7.6, 9.2, 5.1, 5.4, VIT); F.ell(7.6, 6.2, 3.9, 5.2, VIT); F.pxs(0xe0a878, 9, 5, 10, 6, 5, 9, 6, 10, 10, 11, 8, 13, 9, 12, 5, 6); F.pxs(0xffffff, 6, 3, 5, 4); }),
  not: I((F) => { F.part(); F.ell(4.4, 12.4, 2.9, 2.3, LILA, { rot: -0.3 }); F.part(); F.ell(11.4, 11, 2.9, 2.3, LILA, { rot: -0.3 }); F.rect(6, 3, 2, 10, LILA); F.rect(13, 2, 2, 10, LILA); F.part(); F.poly([[6, 2.4], [15, 1], [15, 4.4], [6, 5.8]], LILA, { l: 0.3 }); }),
  hogtalare: I((F) => { F.part(); F.rect(1, 5, 4, 6, MOR); F.part(); F.poly([[4, 5], [9, 1.4], [9, 14.6], [4, 11]], GUL, { l: 0.25 }); F.pxs(0xfff8ec, 11, 6, 12, 7, 12, 8, 11, 9, 13, 3, 14, 5, 15, 7, 15, 8, 14, 10, 13, 12, 14, 6, 14, 9, 13, 4, 13, 11); }),
  ljudav: I((F) => { F.part(); F.rect(1, 5, 4, 6, MOR); F.part(); F.poly([[4, 5], [9, 1.4], [9, 14.6], [4, 11]], GRA, { l: 0.25 }); F.part(); F.cap(11, 5.4, 14.4, 10, 0.8, 0.8, ROD); F.cap(14.4, 5.4, 11, 10, 0.8, 0.8, ROD); }),
  kugghjul: I((F) => { F.part(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; F.cap(7.5, 7.5, 7.5 + Math.cos(a) * 5.8, 7.5 + Math.sin(a) * 5.8, 1.5, 1.2, GRA); } F.ell(7.5, 7.5, 5, 5, GRA, { flat: 0.4 }); F.part({ shadow: false }); F.ell(7.5, 7.5, 2.4, 2.4, MOR, { dl: -0.3 }); }),
  butik: I((F) => { F.part({ shadow: false }); F.kedja([[5, 5, 0.8], [5.6, 2, 0.8], [9.6, 2, 0.8], [10.2, 5, 0.8]], TRA); F.part(); F.poly([[2, 5], [13.6, 5], [14.8, 15], [1, 15]], ROD, { l: 0.25 }); F.part({ line: false }); F.poly(stj(7.8, 10.2, 3.4, 1.7), GUL, { l: 0.4 }); F.pxs(0x6c2028, 5, 6, 10, 6); }),
  gava: I((F) => { F.part(); F.rect(2, 7, 12, 8, ROD, { bev: 0.5 }); F.part(); F.rect(1, 5, 14, 3, ROD, { bev: 0.5, dl: 0.15 }); F.part({ line: false }); F.rect(7, 5, 2, 10, GUL); F.part(); F.ell(5, 3, 2.7, 1.7, GUL, { rot: 0.4 }); F.part(); F.ell(10.6, 3, 2.7, 1.7, GUL, { rot: -0.4 }); F.pxs(0xa87020, 5, 3, 10, 3); F.part(); F.ell(7.7, 4.2, 1.4, 1.2, GUL); }),
  kalender: I((F) => { F.part(); F.rect(1, 2, 14, 13, PAP, { bev: 0.4 }); F.part({ shadow: false }); F.rect(1, 2, 14, 4, ROD, { bev: 0.4 }); F.pxs(0xfff8ec, 4, 1, 4, 2, 4, 3, 11, 1, 11, 2, 11, 3); for (let i = 0; i < 9; i++) { const x = 3 + (i % 3) * 4, y = 7 + Math.floor(i / 3) * 3 - (i > 5 ? 1 : 0); F.pxs(i === 4 ? 0xe0483c : 0xb89c78, x, y, x + 1, y); } F.pxs(0xe0483c, 7, 11, 8, 11); }),
  pokal: I((F) => { F.part({ shadow: false }); F.kedja([[3.6, 3.4, 0.8], [1.6, 4.4, 0.8], [2.4, 7, 0.8], [5, 8, 0.8]], GUL); F.kedja([[11.8, 3.4, 0.8], [13.8, 4.4, 0.8], [13, 7, 0.8], [10.4, 8, 0.8]], GUL); F.part(); F.rect(6, 9, 3, 4, GUL, { rund: 'x' }); F.part(); F.poly([[3, 1.6], [12.6, 1.6], [11.6, 7.6], [9, 10.4], [6.6, 10.4], [4, 7.6]], GUL, { rund: 'x' }); F.part(); F.rect(4, 13, 8, 2, TRA); F.pxs(0xfffce8, 5, 3, 5, 4, 5, 5); }),
  vanner: I((F) => { const g = (x, y, hud, har, t) => { F.part(); F.ell(x, y + 7.6, 3.8, 4.4, t); F.part(); F.ell(x, y + 1.4, 3, 3.1, hud); F.part({ line: false }); F.ell(x, y - 0.6, 3.1, 1.8, har); F.pxs(INK, x - 1, y + 2, x + 1, y + 2); }; g(10.9, 4.6, R(0x96623e), R(0x40303a), LILA); g(4.6, 5.4, R(0xf4c49c), R(0xecc058), BLA); }),
  flerspel: I((F) => { F.part(); F.cap(3.8, 9.4, 11.6, 9.4, 3.6, 3.6, LILA); F.ell(7.7, 8, 5, 3, LILA); F.pxs(0xfff8ec, 4, 8, 4, 9, 4, 10, 3, 9, 5, 9); F.pxs(0xf6d050, 11, 8); F.pxs(0xff9c84, 12, 9); F.pxs(0x9cdcc0, 10, 9); F.pxs(0x8cc4f8, 11, 10); }),
  dela: I((F) => { F.part(); F.rect(2, 7, 12, 8, BLA, { bev: 0.5 }); F.part({ shadow: false }); F.rect(5, 7, 6, 3, R(0x34589c), { bev: 0 }); F.part(); F.rect(7, 4, 2, 7, VIT); F.part(); F.poly([[7.9, 0.4], [12.4, 5.4], [3.6, 5.4]], VIT, { l: 0.35 }); }),
  info: I((F) => { skiva(F, BLA); rita(F, 6, 3, ['.ww', '.ww', '...', 'www', '.ww', '.ww', '.ww', 'wwww'], { w: VITT }); }),
  paus: I((F) => { for (const x of [3, 9]) { F.part(); F.rect(x, 2, 4, 12, VIT, { bev: 0.6 }); } }),
  spela: I((F) => { F.part(); F.poly([[3, 1.4], [14.4, 8], [3, 14.6]], VIT, { l: 0.35 }); }),
  snabb: I((F) => { for (const x of [1, 7.6]) { F.part(); F.poly([[x, 2.4], [x + 7.6, 8], [x, 13.6]], VIT, { l: 0.35 }); } }),
  plus: I((F) => { F.part(); F.rect(2, 6, 12, 4, GRO, { bev: 0.6 }); F.rect(6, 2, 4, 12, GRO, { bev: 0.6 }); F.rect(5, 7, 6, 2, GRO, { bev: 0 }); }),
  stang: I((F) => { F.part(); F.cap(3.8, 3.8, 11.4, 11.4, 1.5, 1.5, VIT); F.cap(11.4, 3.8, 3.8, 11.4, 1.5, 1.5, VIT); }),
  las: I((F) => { F.part({ shadow: false }); F.kedja([[4.6, 8, 1.1], [4.6, 4.4, 1.1], [7.6, 2, 1.1], [10.8, 4.4, 1.1], [10.8, 8, 1.1]], GRA); F.part(); F.rect(2, 7, 12, 8, GUL, { bev: 0.6 }); F.pxs(0x6c4418, 7, 9, 8, 9, 7, 10, 8, 10, 7, 11, 8, 11, 7, 12); }),
  bock: I((F) => { F.part(); F.cap(2.8, 8.2, 6.2, 11.6, 1.5, 1.5, GRO); F.cap(6.2, 11.6, 13, 3.6, 1.5, 1.4, GRO); }),
  hem: I((F) => { hus(F, ROD, PAP); F.part({ shadow: false }); F.rect(6, 10, 4, 4, TRA); F.px(9, 12, 0xffe890); F.pxs(0x9c6040, 12, 3, 12, 4, 13, 3, 13, 4); }),
  bok: I((F) => { bok(F, GRO); tass(F, 8.2, 6.4, R(0xfff0c8), 0.62); }),
  uppdrag: I((F) => { klapp(F); F.part(); F.rect(5, 1, 6, 3, GRA); F.pxs(0x4c9a38, 5, 6, 6, 7, 7, 6, 8, 5, 5, 10, 6, 11, 7, 10, 8, 9); F.pxs(0xa88c68, 9, 7, 10, 7, 9, 11, 10, 11); }),
  biljett: I((F) => { biljett(F, ORA); F.pxs(0xfff0d0, 6, 7, 7, 7, 8, 6, 9, 6, 7, 9, 8, 9, 9, 8, 10, 8); F.pxs(0x9c5020, 4, 6, 5, 9, 6, 11); }),
  personal: I((F) => { F.part(); F.ell(7.6, 14, 5.6, 3.6, GRO); F.part(); F.ell(7.6, 8, 4.2, 4.3, R(0xf0b888)); F.part(); F.ell(7.6, 3.8, 4.4, 2.8, SAN); F.part(); F.ell(7.6, 5.8, 6.9, 1.4, SAN, { dl: 0.1 }); F.pxs(INK, 6, 8, 6, 9, 9, 8, 9, 9); F.pxs(0xa85848, 7, 11, 8, 11); F.pxs(0x8c5830, 4, 4, 5, 4, 6, 4, 7, 4, 8, 4, 9, 4, 10, 4, 11, 4); }),
  kiosk: I((F) => { F.part(); F.rect(2, 7, 12, 8, TRA, { bev: 0.4, f: (x) => (x % 3 === 0 ? -0.2 : 0) }); F.rect(3, 7, 10, 3, R(0x3c2420), { bev: 0 }); F.rect(2, 10, 12, 1, VIT); F.part(); F.rect(1, 2, 14, 5, ROD, { bev: 0.4 }); for (let x = 1; x < 15; x++) { const v = Math.floor((x - 1) / 3) % 2; for (let y = 2; y < 8; y++) if (v && y < 7) F.px(x, y, y > 5 ? 0xd8c4ac : VITT); if ((x - 1) % 3 === 1) F.px(x, 7, v ? 0xd8c4ac : 0xa83434); } }),
  dekor: I((F) => { F.part({ line: false }); F.line(7, 9, 7, 15, GRO); F.line(8, 9, 8, 15, GRO, -0.3); F.part(); F.ell(4.4, 12.6, 2.6, 1.4, GRO, { rot: 0.5 }); F.ell(11, 12.6, 2.6, 1.4, GRO, { rot: -0.5 }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5; F.part({ mjuk: true }); F.ell(7.6 + Math.cos(a) * 3.5, 5.4 + Math.sin(a) * 3.4, 2.1, 2, ROSA); } F.part(); F.ell(7.6, 5.4, 1.9, 1.8, GUL); }),
  ang: I((F) => { markruta(F, R(0x90cc50)); F.pxs(0xc4e878, 3, 4, 8, 3, 12, 6, 5, 10, 10, 12); F.pxs(0x5c9c38, 4, 4, 9, 3, 13, 6, 6, 10, 11, 12, 3, 12); for (const [x, y, c] of [[5, 6, 0xffffff], [11, 9, 0xf490a4], [4, 12, 0xf6d050]]) { F.pxs(c, x, y - 1, x - 1, y, x + 1, y, x, y + 1); F.px(x, y, 0xf6c840); } }),
  savann: I((F) => { markruta(F, SAN); F.part(); F.rect(7, 6, 2, 7, TRA); F.part(); F.ell(7.6, 5, 5.4, 2, R(0x8ca840)); F.pxs(0xb48440, 3, 11, 4, 12, 11, 12, 12, 11); }),
  skog: I((F) => { markruta(F, R(0x4c8c40)); F.part({ line: false }); F.rect(7, 11, 2, 3, TRA); F.part(); F.poly([[8, 5], [12.6, 12], [3.4, 12]], R(0x3c8048), { l: 0.1 }); F.part(); F.poly([[8, 1.6], [11.6, 8], [4.4, 8]], R(0x4c9450), { l: 0.15 }); }),
  is: I((F) => { markruta(F, R(0xd8ecf4, { dark: 0.4 })); F.part(); F.poly([[4, 12], [6, 4], [8, 7], [9, 12]], R(0x98d8f0), { l: 0.3 }); F.part(); F.poly([[8, 12.4], [10.6, 6], [13, 12.4]], R(0x98d8f0), { l: 0.2 }); F.pxs(0xffffff, 6, 5, 6, 6, 5, 8, 10, 7); }),
  damm: I((F) => { markruta(F, VAT); F.pxs(0xd4f4fc, 3, 4, 4, 4, 5, 4, 9, 5, 10, 5, 11, 5, 5, 11, 6, 11, 11, 12, 12, 12); F.part(); F.ell(6.4, 8.4, 3, 1.8, GRO); F.pxs(0x2c6c9c, 7, 8, 8, 9); F.pxs(0xf490a4, 6, 7, 5, 6, 6, 6, 7, 6); }),
  djungel: I((F) => { markruta(F, R(0x3c7c44)); for (const [x, y, r] of [[4.6, 9, -0.9], [11, 9, 0.9], [5.4, 5.6, -0.5], [10.2, 5.6, 0.5], [7.8, 9.6, 0]]) { F.part(); F.ell(x, y, 1.9, 4.2, R(0x64b448), { rot: r }); } F.pxs(0xf48c60, 7, 12, 8, 12, 8, 13); }),
  blixt: I((F) => { F.part(); F.poly([[9, 0.6], [3, 8.8], [7, 8.8], [5.4, 15.4], [13, 6], [8.8, 6], [11.4, 0.6]], GUL, { l: 0.4 }); }),
  klocka: I((F) => { skiva(F, TRA, 6.8); F.part({ shadow: false }); F.ell(7.5, 7.5, 5, 5, VIT, { flat: 0.8 }); F.pxs(INK, 7, 4, 7, 5, 7, 6, 7, 7, 8, 7, 9, 8, 10, 8); F.pxs(0xc89868, 7, 3, 12, 7, 3, 7, 7, 12); }),
  kort: I((F) => { F.part(); F.poly([[1, 4], [9, 2], [11, 12], [3, 14]], LILA, { l: 0.1 }); F.part(); F.rect(6, 3, 9, 12, PAP, { bev: 0.4 }); F.part({ shadow: false }); F.rect(7, 4, 7, 6, R(0x90cc50), { bev: 0.2 }); tass(F, 10.4, 6.8, R(0xa8683c), 0.52); F.pxs(0xa88c68, 8, 12, 9, 12, 10, 12, 11, 12); }),
  guldbiljett: I((F) => { biljett(F, GUL); F.part({ line: false }); F.poly(stj(8, 7.6, 3.2, 1.6), R(0xfff0a0), { l: 0.5 }); F.pxs(0xffffff, 13, 1, 14, 2, 12, 2, 13, 3); }),
  torn: I((F) => { F.part(); F.poly([[5, 9], [11, 9], [12.4, 15], [3.6, 15]], GRA, { l: 0.2, f: (x, y) => (y % 3 === 0 || (x + y) % 4 === 0 ? -0.25 : 0) }); F.part(); F.rect(4, 8, 8, 2, TRA); F.part(); F.cap(8, 8, 9.4, 5, 1, 1.2, GUL); F.part(); F.cap(9.4, 5, 5, 4, 1.4, 3, GUL); F.part({ shadow: false }); F.ell(4, 4, 2.4, 3.2, R(0x7c4a28), { rot: 0.2, dl: -0.2 }); F.pxs(0xfff8ec, 12, 2, 13, 3, 14, 5, 13, 1, 15, 3); }),
};

// ---------- pandan: appikonen och loggan ----------
const SVA = [0x8c7c94, 0x64546c, 0x463850, 0x302438, 0x201828], PV = [0xffffff, 0xfff6e8, 0xf0dccc, 0xd0b4b4, 0x9c8494];
function panda(F, x, y, k) {
  for (const s of [-1, 1]) { F.part(); F.ell(x + s * 10 * k, y - 8.6 * k, 4.6 * k, 4.5 * k, SVA); F.part({ line: false, shadow: false }); F.ell(x + s * 10 * k, y - 8 * k, 2.4 * k, 2.4 * k, SVA, { dl: -0.35 }); }
  F.part(); F.ell(x, y, 13.6 * k, 11.6 * k, PV, { dl: 0.1 });
  for (const s of [-1, 1]) { F.part({ line: false, shadow: false }); F.ell(x + s * 5.8 * k, y - 0.4 * k, 3.5 * k, 4.5 * k, SVA, { rot: s * -0.5, dl: 0.05 }); }
  F.part({ line: false, shadow: false }); F.ell(x, y + 5.6 * k, 5 * k, 3.7 * k, PV, { dl: 0.22 });
}
function ansikte(P, x, y, k) {   // ögon, nos och mun ovanpå (platta färger)
  const E = (cx, cy, rx, ry, c) => { for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) if ((i / rx) ** 2 + (j / ry) ** 2 <= 1.08) P.px(Math.round(cx + i), Math.round(cy + j), c); };
  for (const s of [-1, 1]) { E(x + s * 5.4 * k, y - 0.2 * k, 1.9 * k, 2.2 * k, 0x140c14); E(x + s * 5.4 * k - 0.7 * k, y - 1 * k, 0.75 * k, 0.75 * k, 0xffffff); P.px(Math.round(x + s * 5.4 * k + 0.8 * k), Math.round(y + 0.9 * k), 0xb8a0c0); E(x + s * 9.6 * k, y + 4.8 * k, 1.8 * k, 1.1 * k, 0xffb4a8); }
  E(x, y + 3.9 * k, 1.8 * k, 1.1 * k, 0x2c1c28); P.px(Math.round(x - 0.7 * k), Math.round(y + 3.4 * k), 0x8c7084);
  const m = Math.round(y + 6.2 * k), c = 0x6c4850, X = Math.round(x), n = Math.max(2, Math.round(1.9 * k)); P.px(X, m - 1, c); P.px(X, m, c); for (const s of [-1, 1]) { for (let i = 1; i < n; i++) P.px(X + s * i, m + 1, c); P.px(X + s * n, m, c); }
}
export const APPIKON = {
  appikon: { w: 64, h: 64, ingenKontur: true, rita(P) {
    // himlen i band, solstrålar och moln
    const S = [0x5cb8e8, 0x74c8f0, 0x90d8f4, 0xb4e8f8, 0xd8f4f8];
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const b = Math.min(4, Math.floor((y + (x % 2) * ((y % 10) === 9 ? 1 : 0)) / 10)), a = Math.atan2(y - 34, x - 32), st = Math.floor((a / Math.PI + 1) * 9) % 2; P.px(x, y, st ? mix(S[b], 0xffffff, 0.16) : S[b]); }
    const moln = (cx, cy, k) => { const F = Form(64, 64); F.part({ mjuk: true }); for (const [a, b, r] of [[-4, 1, 3.4], [0, -1.4, 4.4], [5, 0.6, 3.6], [1, 2, 4]]) F.ell(cx + a * k, cy + b * k, r * k, r * k * 0.8, [0xffffff, 0xffffff, 0xecf6fc, 0xc8e4f4, 0xa8d0e8]); F.bake({ into: P }); }; moln(9, 11, 1.1); moln(57, 17, 0.9);
    // trädtopparna och gräset bakom
    { const F = Form(64, 64); for (const [x, y, r] of [[2, 40, 9], [13, 42, 8], [62, 40, 9], [51, 43, 8], [32, 46, 9]]) { F.part({ mjuk: true }); F.ell(x, y, r, r, [0xb0e060, 0x7cc048, 0x509c40, 0x347838, 0x245830], { f: (a, b) => (h(a >> 1, b >> 1, 5) - 0.5) * 0.7 }); } F.bake({ into: P }); }
    const K = (fn) => { const Q = A.Pix(64, 64); fn(Q); Q.kontur(); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const c = Q.get(x, y); if (c >= 0) P.px(x, y, c); } };
    K((Q) => { const F = Form(64, 64); F.part(); F.ell(32, 52, 18, 12, SVA); panda(F, 32, 28, 1.72); F.bake({ into: Q }); ansikte(Q, 32, 28, 1.72); });
    // staketet
    const T = [0xf4c080, 0xd89850, 0xb06c38, 0x844828, 0x583020];
    K((Q) => { const F = Form(64, 64); for (const x of [-1, 13, 45, 59]) { F.part(); F.poly([[x, 45], [x + 3.5, 41], [x + 7, 45], [x + 7, 64], [x, 64]], T, { l: 0.15, f: (a, b) => (h(a, b >> 2, 6) < 0.15 ? -0.3 : 0) }); } F.part(); F.rect(0, 53, 64, 6, [0x7cc048, 0x509c40, 0x3c8038, 0x2c6830, 0x245830], { bev: 0 }); for (const y of [48, 58]) { F.part(); F.rect(0, y, 64, 6, T, { bev: 0.6, f: (a, b) => (h(a >> 3, b, 7) < 0.25 ? -0.25 : 0) }); } for (const x of [2, 16, 48, 62]) for (const y of [50, 60]) { F.px(x, y, 0x6c4830); F.px(x + 1, y, 0xf0e0c0); } F.bake({ into: Q }); });
    // tassarna över brädan
    K((Q) => { const F = Form(64, 64); for (const s of [-1, 1]) { F.part(); F.ell(32 + s * 10.5, 49, 6, 5, SVA); } F.bake({ into: Q }); for (const s of [-1, 1]) for (const k of [-3, 0, 3]) { Q.px(32 + s * 10 + k, 51, 0x201828); Q.px(32 + s * 10 + k, 52, 0x201828); Q.px(32 + s * 10 + k, 53, 0xd8c8d8); } });
  } },
  logga: { w: 120, h: 40, rita(P) {
    const T = [0xf0bc80, 0xcc8c50, 0xa46838, 0x784428, 0x502c1c], F = Form(120, 40), Q = A.Pix(120, 40);
    // plankorna: tre brädor med ojämna ändar
    for (const [y, a, b] of [[14, 4, 115], [21, 2, 117], [28, 5, 116]]) { F.part(); F.rect(a, y, b - a, 8, T, { bev: 0.6, f: (x, yy) => (h(x >> 3, yy, 8) < 0.22 ? -0.22 : h(x >> 2, yy, 9) < 0.1 ? 0.2 : 0) }); }
    F.bake({ into: P });
    for (const x of [8, 110]) for (const y of [17, 31]) { P.px(x, y, 0xfff0a0); P.px(x + 1, y, 0xf0c040); P.px(x, y + 1, 0xf0c040); P.px(x + 1, y + 1, 0x906020); }
    const over = (M) => { for (let y = 0; y < 40; y++) for (let x = 0; x < 120; x++) { const c = M.get(x, y); if (c >= 0) P.px(x, y, c); } };
    // pandan tittar upp bakom skylten
    { const H = Form(120, 40); panda(H, 90, 12.4, 0.82); H.bake({ into: Q }); ansikte(Q, 90, 12.4, 0.82); for (let y = 16; y < 40; y++) for (let x = 0; x < 120; x++) Q.d[y * 120 + x] = -1; Q.kontur(); over(Q); const H2 = Form(120, 40), Q2 = A.Pix(120, 40); for (const s of [-1, 1]) { H2.part(); H2.ell(90 + s * 10, 15.6, 3, 2.3, SVA); } H2.bake({ into: Q2 }); Q2.kontur(); over(Q2); }
    // bokstäverna
    const B = { P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'], I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'], X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'], E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'], L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'], Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'], O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'] };
    const M = A.Pix(120, 40), G = A.Pix(120, 40); let x = 6, i = 0; const zoo = new Set();
    for (const ch of 'PIXEL ZOO') { if (ch === ' ') { x += 4; continue; } const by = 17 + (i % 2 ? 1 : 0); B[ch].forEach((r, j) => { for (let k = 0; k < 5; k++) if (r[k] === '#') for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) M.px(x + k * 2 + a, by + j * 2 + b, by); }); if (i > 4) zoo.add(x); x += 13; i++; }
    const zx = Math.min(...zoo), fy = (a, b) => M.get(a, b) >= 0;
    for (let y = 0; y < 40; y++) for (let a = 0; a < 120; a++) if (fy(a, y)) { const r = y - M.get(a, y), V = a >= zx ? [0xf0ffc0, 0xb8e860, 0x80c444, 0x4c9038] : [0xfffce0, 0xffe868, 0xf8c038, 0xd08828]; let c = r < 5 ? V[1] : r < 10 ? mix(V[1], V[2], 0.5) : V[2]; if (!fy(a, y - 1)) c = V[0]; else if (!fy(a - 1, y) && r < 11) c = mix(V[0], V[1], 0.5); if (!fy(a, y + 1)) c = V[3]; else if (!fy(a + 1, y)) c = V[2]; G.px(a, y, c); }
    for (let y = 39; y >= 0; y--) for (let a = 0; a < 120; a++) if (fy(a, y)) for (const k of [1, 2]) if (!fy(a, y + k) && G.get(a, y + k) < 0) G.px(a, y + k, k === 1 ? 0x6c3820 : 0x481f18);
    G.kontur(); over(G);
    // blad och blommor i hörnen
    const L = Form(120, 40); for (const [a, b, r] of [[4, 35, 0.7], [8, 37, 1.3], [113, 36, -1.2], [117, 33, -0.6], [4, 14, 2.3]]) { L.part(); L.ell(a, b, 2, 4, R(0x68b040), { rot: r }); } for (const [a, b, c] of [[6, 34, ROSA], [114, 33, VIT]]) { L.part(); for (const [p, q] of [[-1.4, 0], [1.4, 0], [0, -1.4], [0, 1.4]]) L.ell(a + p, b + q, 1.4, 1.4, c); L.px(a, b, 0xf6c840); } L.bake({ into: P });
  } },
};
