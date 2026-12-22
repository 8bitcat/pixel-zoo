// js/art/djur1.js – ängens, dammens och savannens djur (omritade 22 dec 2026, se djurkit.js för rutorna).
import { ramp, INK, GL, gait, gar, gupp, djur, ben, benPar, oga, lokal, mat, Form } from './djurkit.js';
const A = window.ARK, PAL = A.PAL;

// ---------- kanin ----------
const KA = { p: ramp(0xb88a64), l: ramp(0xf4e2c8), i: 0xf0a898 };
const kanin = djur(17, 19, (F, f, G) => {
  const sov = f === 5, hopp = f === 6 || f === 7 ? 2 : 0, at = f === 4, lang = f === 2 ? 1 : 0;
  const y = G - 4 - hopp + (sov ? 1 : 0);
  F.part(); F.ell(2.2, y + 0.6, 1.7, 1.6, KA.l);                               // svanstuss
  if (!sov) { F.part({ line: false }); F.cap(10, y + 2, 11.5 + lang, G - hopp * 0.5, 1.1, 0.9, KA.p, { dl: -0.5 }); }
  F.part(); F.ell(6, y, 4.3, 3.8, KA.p); F.ell(9, y + 0.7, 3, 3, KA.p);
  F.part(); F.ell(5.2 - lang, y + 2.2, 2.8, 2, KA.p, { dl: 0.1 }); F.cap(4 - lang, G - hopp * 0.6, 7.6 - lang, G - hopp * 0.6, 0.8, 0.8, KA.l);  // låret och tassen
  if (!sov) { F.part({ shadow: false }); F.cap(9.6, y + 2, 10 + lang, G - hopp * 0.5, 1, 0.8, KA.p); F.px(10 + lang, G - Math.round(hopp * 0.5), KA.l[0]); }
  const hx = at ? 12 : 11.4, hy = at ? G - 3 : sov ? G - 3 : y - 3.4;
  // öronen
  F.part({ shadow: false });
  if (sov) { F.cap(hx - 1, hy - 1, hx - 5, hy - 2.4, 1.1, 0.8, KA.p, { dl: -0.2 }); }
  else if (f === 1) { F.cap(hx - 1.6, hy - 2, hx - 3.6, hy - 6.4, 1, 0.8, KA.p, { dl: -0.3 }); F.part(); F.cap(hx + 0.2, hy - 2, hx + 1.6, hy - 5.4, 1, 0.8, KA.p); }
  else { F.cap(hx - 1.8, hy - 2, hx - 3, hy - 6.6 + (at ? 1 : 0), 1, 0.8, KA.p, { dl: -0.3 }); F.part(); F.cap(hx, hy - 2, hx - 0.4, hy - 7 + (at ? 1 : 0), 1.1, 0.9, KA.p); F.px(hx, hy - 4, KA.i); F.px(hx, hy - 5, KA.i); }
  F.part(); F.ell(hx, hy, 3.1, 2.8, KA.p); F.ell(hx + 1.8, hy + 1, 1.6, 1.4, KA.l, { dl: 0.1 });
  oga(F, hx, hy - 1, sov || f === 1, { h: 2 });
  F.px(hx + 3.4, hy + 0.2, 0xe07a7a);
  if (at) mat(F, 14, G, 'gras');
});

// ---------- get ----------
const GE = { v: ramp(0xf0e4cc, 5, { dark: 0.42 }), b: ramp(0xb07844), h: ramp(0xc8b088), hov: 0x56321e };
const get = djur(24, 22, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 4 : G - 10 + b;
  const B = { xb: 5, xf: 14, y: y + 2, r0: 1.7, r1: 0.9, RL: GE.v, hov: GE.hov, hh: 2, steg: 2 };
  if (!sov) benPar(F, f, G, B, false);
  F.part(); F.cap(3, y - 1.5, f === 1 ? 0.8 : 1.6, y - 4, 1.2, 0.8, GE.v);
  F.part(); F.kedja([[5.4, y, 3.7], [9.5, y + 0.8, 3.7], [13.6, y - 0.2, 3.6]], GE.v, { f: (x, yy) => (x > 5 && x < 12 && yy < y + 0.5 - ((x * 3) % 2) ? 0 : 0) });
  // sadelfläck
  F.clip = (x, yy) => F.has(x, yy); F.ell(8, y - 1.8, 4.2, 2.6, GE.b); F.clip = null;
  if (sov) { F.part(); F.cap(12, G - 1, 17, G - 0.5, 1.2, 0.9, GE.v); F.part(); F.ell(6, G - 1.6, 3, 1.8, GE.v); } else benPar(F, f, G, B, true);
  const hx = at ? 18.6 : 18, hy = at ? G - 3.4 : sov ? y - 5 : y - 6, a = at ? 0.9 : 0.35, L = lokal(hx, hy, a);
  F.part(); F.cap(14.4, y - 1, hx - 0.6, hy + 0.6, 2.8, 2, GE.v);
  // horn och öra
  F.part({ shadow: false }); F.kedja([[...L(-0.6, -1.8), 1], [...L(-2, -4), 0.8], [...L(-4, -4.6), 0.5]], GE.h);
  F.part(); F.cap(...L(-1, 0), ...L(3.4, 0.5), 2.3, 1.5, GE.v); F.clip = (x, yy) => F.has(x, yy); F.ell(...L(-1, -1.4), 2, 1.2, GE.b, { rot: a }); F.clip = null;
  F.part({ shadow: false }); F.cap(...L(-1.6, 0), ...L(-4, f === 1 ? 0 : 1.4), 0.9, 0.7, GE.b);
  oga(F, ...L(0.2, -1), sov || f === 1); F.px(...L(4.6, 0.6), 0xb07060);
  F.part({ shadow: false }); F.line(...L(2, 2.4), ...L(2, 4), GE.v, 0);               // skägg
  if (at) mat(F, 21, G, 'gras');
});

// ---------- alpacka ----------
const AL = { u: ramp(0xf4e6d0, 5, { dark: 0.4 }), a: ramp(0xd8b890), hov: 0x6c4028 };
const ull = (x, y) => (A.hash(x >> 1, y >> 1, 3) - 0.5) * 0.55;
const alpacka = djur(23, 30, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 4.6 : G - 10 + b;
  const B = { xb: 5.4, xf: 13.4, y: y + 3, r0: 2, r1: 1.1, RL: AL.u, hov: AL.hov, steg: 1.8 };
  if (!sov) benPar(F, f, G, B, false);
  F.part(); F.ell(2.6, y - 2, 1.7, 2, AL.u, { f: ull });
  F.part(); F.kedja([[5.6, y, 4.6], [9.5, y + 0.2, 4.8], [13, y, 4.4]], AL.u, { f: ull });
  if (sov) { F.part(); F.cap(12, G - 1, 17, G - 0.6, 1.3, 1, AL.u); } else benPar(F, f, G, B, true);
  const hx = at ? 18 : 16.6, hy = at ? G - 4 : sov ? G - 14 : y - 11, a = at ? 0.8 : 0.1, L = lokal(hx, hy, a);
  F.part(); F.cap(13.6, y - 1.6, hx - 0.6, hy + 1.5, 3.2, 2.3, AL.u, { f: ull });
  F.part({ shadow: false }); F.cap(...L(-1.6, -1.6), ...L(-2.4, f === 1 ? -4 : -5), 0.9, 0.6, AL.a, { dl: -0.2 }); F.part({ shadow: false }); F.cap(...L(0.6, -2), ...L(0.6, -5), 0.9, 0.6, AL.u);
  F.part(); F.ell(...L(0, 0), 2.7, 2.6, AL.u, { f: ull }); F.part({ line: false }); F.ell(...L(2.4, 0.8), 2, 1.6, AL.a, { dl: 0.12 });
  F.ell(...L(0, -2.4), 2, 1.3, AL.u, { f: ull, dl: 0.15 });
  oga(F, ...L(0.6, -0.8), sov || f === 1); F.px(...L(4, 0.4), 0x7c4a3a); F.px(...L(3.4, 1.8), 0x9c6a4a);
  if (at) mat(F, 20, G, 'gras');
});

// ---------- gräsand ----------
const AN = { b: ramp(0xb0a090), br: ramp(0x9c6038), g: ramp(0x3c8a58), v: ramp(0xf4ead8), n: ramp(0xf0b038) };
const anka = djur(19, 16, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = f === 6 || f === 7 ? -1 : 0, y = sov ? G - 3 : G - 4.4 + b;
  if (!sov) { const g = gait(f); F.part({ shadow: false }); for (const [x, s] of [[9.5, -1], [7, 1]]) { F.line(x, y + 3, x + g * s, G - 1, AN.n, 0); F.pxs(0xd87a28, x + g * s, G, x + g * s + 1, G); } }
  F.part(); F.cap(3.4, y - 0.6, 1.4, y - 2.6 - (f === 1 ? 1 : 0), 1.8, 0.7, AN.v);
  F.part(); F.ell(7.6, y, 5.4, 3.4, AN.b); F.part({ line: false }); F.ell(11, y + 0.4, 2.8, 2.8, AN.br);
  F.part(); F.ell(6.4, y - 0.4, 3.8, 2.1, AN.b, { rot: -0.1, dl: -0.22 }); F.pxs(0x3d6cb8, 5, y + 1, 6, y + 1, 7, y + 1); F.pxs(GL, 4, y + 1, 8, y + 1);
  const hx = at ? 14 : sov ? 9.6 : 13, hy = at ? G - 2.4 : sov ? y - 3 : y - 5.4;
  if (!sov) { F.part({ line: false }); F.cap(11.4, y - 1, hx - 0.2, hy + 2, 2, 1.8, AN.g); F.pxs(GL, 10.6, y - 2, 11.6, y - 1.6, 12.6, y - 1.8); }
  F.part({ shadow: false }); if (!sov) F.cap(hx + 2, hy + 0.8, hx + 4.4, hy + (at ? 1.8 : 1.2), 1, 0.7, AN.n); else F.cap(hx - 2, hy + 0.8, hx - 4.2, hy + 1.4, 0.9, 0.6, AN.n);
  F.part(); F.ell(hx, hy, 2.8, 2.6, AN.g); oga(F, hx + (sov ? -1.4 : 0), hy - 1, sov || f === 1);
  if (at) mat(F, 16, G, 'gras');
});

// ---------- flamingo ----------
const FL = { r: ramp(0xf28a98, 5, { warm: 20, cool: 320 }), m: ramp(0xe05c7c, 4, { cool: 320 }), b: 0xc8506c };
const flamingo = djur(20, 28, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = G - 12 + b + (sov ? 1 : 0), g = gait(f), M = FL.m;
  const lem = (x, fx, lyft, dl) => { F.part({ shadow: false }); const ky = (y + G) / 2 + 1; F.line(x, y + 2, x - 0.6, ky, M, 0.75 + dl); F.px(x - 0.6, ky, FL.b); F.line(x - 0.6, ky, fx, G - lyft, M, 0.75 + dl); F.px(fx + 1, G - lyft, M[2]); };
  if (sov) { lem(9, 9, 0, 0); F.part({ shadow: false }); F.line(7, y + 2, 5, y + 5, M, 0); F.line(5, y + 5, 9, y + 6, M, 0); }
  else { lem(10, 10 - g * 2, f === 7 ? 3 : 0, -0.5); lem(8, 8 + g * 2, f === 6 ? 3 : 0, 0); }
  F.part(); F.cap(4, y - 0.4, 1.8, y + 1 + (f === 1 ? -1 : 0), 1.7, 0.8, FL.r, { dl: -0.2 });
  F.part(); F.ell(7.6, y, 5, 3.5, FL.r, { rot: 0.12 });
  F.part(); F.ell(6.4, y - 0.4, 3.6, 2.2, FL.r, { rot: 0.25, dl: 0.05 }); F.pxs(FL.m[2], 3.6, y + 1.2, 5, y + 1.7, 6.6, y + 1.9);
  let hx, hy, H;
  if (at) { H = [[11.4, y - 1, 1.7], [15, y - 1.5, 1.3], [16.4, y + 3, 1.2], [15.6, G - 4, 1.2]]; hx = 15.4; hy = G - 3; }
  else if (sov) { H = [[11, y - 1, 1.8], [12.6, y - 4, 1.4], [10, y - 5.4, 1.4]]; hx = 8.4; hy = y - 4; }
  else { H = [[11.4, y - 1, 1.8], [13.6, y - 4, 1.3], [11.6, y - 7.4, 1.2], [13, y - 11, 1.3]]; hx = 14; hy = y - 11.4; }
  F.part({ shadow: false }); F.kedja(H, FL.r);
  F.part(); F.ell(hx, hy, 2.1, 1.9, FL.r);
  if (at) { F.pxs(GL, hx + 1, hy + 1, hx + 1, hy + 2); F.pxs(INK, hx + 1, hy + 3, hx, hy + 3); }
  else if (sov) { F.pxs(GL, hx - 2, hy + 1); F.px(hx - 3, hy + 2, INK); }
  else { F.pxs(0xf8d8c8, hx + 2, hy, hx + 3, hy, hx + 2, hy + 1, hx + 3, hy + 1); F.pxs(INK, hx + 4, hy + 1, hx + 4, hy + 2, hx + 3, hy + 2); }
  oga(F, hx - 0.4, hy - 1, sov || f === 1, { b: 1, h: 2 });
});

// ---------- zebra ----------
const ZE = { v: [0xfffcf4, 0xf6eee0, 0xe2d6c8, 0xbcaca2, 0x8c7c78], s: ramp(0x44343a, 5, { dark: 0.4, lite: 0.2 }), hov: 0x3a2a2c };
// ränderna: en del av kroppens bildpunkter byter ramp men behåller ljuset
const rand = (F, test, R, box) => { F.clip = (x, y) => F.has(x, y) && test(x, y); F.ell(...box, R, { flat: 0.55 }); F.clip = null; };
const zebra = djur(31, 28, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 5 : G - 12 + b;
  const B = { xb: 7, xf: 18, y: y + 2.5, r0: 2.3, r0b: 2.7, r1: 1.2, RL: ZE.v, hov: ZE.hov, hh: 2, steg: 2.6 };
  const benRand = (dl) => { F.part({ line: false, shadow: false }); F.clip = (x, yy) => F.has(x, yy) && yy > y + 5 && yy < G - 1 && (yy - Math.round(y)) % 3 === 0; F.rect(0, y + 5, 26, G - y - 6, ZE.s, { l: 0.2 + dl, bev: 0 }); F.clip = null; };
  if (!sov) { benPar(F, f, G, B, false); benRand(-0.4); }
  F.part(); F.kedja([[3.4, y - 1, 1], [f === 1 ? 0.8 : 1.8, y + 3, 0.9], [f === 1 ? 1.2 : 1.8, y + 6, 1.3]], ZE.s);
  F.part(); F.kedja([[7.2, y, 4.8], [12.5, y + 0.8, 4.6], [17.8, y - 0.2, 4.7]], ZE.v);
  rand(F, (x, yy) => { const u = x + Math.abs(yy - y) * (x < 10 ? 0.5 : x > 16 ? -0.35 : 0.1); return ((u % 3.4) + 3.4) % 3.4 < 1.25 && yy < y + 3.6; }, ZE.s, [12.5, y, 11, 6]);
  if (sov) { F.part(); F.cap(16, G - 1, 23, G - 0.6, 1.5, 1.1, ZE.v); F.pxs(ZE.s[2], 19, G - 2, 19, G - 1, 21, G - 1); F.part(); F.ell(7, G - 2, 3.6, 2.2, ZE.v); F.pxs(ZE.s[2], 5, G - 3, 7, G - 3, 9, G - 3); } else { benPar(F, f, G, B, true); benRand(0); }
  const hx = at ? 24 : 23, hy = at ? G - 5 : sov ? G - 12.6 : y - 8.6, a = at ? 1.05 : 0.5, L = lokal(hx, hy, a);
  F.part(); F.cap(18, y - 1.6, hx - 1, hy + 1, 3.6, 2.4, ZE.v);
  const nx = hx - 18, ny = hy - y, nl = Math.hypot(nx, ny); rand(F, (x, yy) => { const u = ((x - 18) * nx + (yy - y) * ny) / nl; return u > 2 && ((u % 3) + 3) % 3 < 1.2; }, ZE.s, [(18 + hx) / 2, (y + hy) / 2, 8, 9]);
  F.part({ shadow: false }); F.kedja([[16.6, y - 4.6, 1.1], [(16.6 + hx) / 2 - 1.4, (y - 5 + hy) / 2 - 1, 1.3], [...L(-1.6, -2.4), 1.1]], ZE.s, { f: (x) => (x % 2 ? 0.25 : -0.1) });
  F.part({ shadow: false }); F.cap(...L(-1.6, -1.6), ...L(-2.8, f === 1 ? -3.4 : -4.4), 1, 0.7, ZE.v);
  F.part(); F.cap(...L(-0.6, 0), ...L(3.8, 0.4), 2.5, 1.8, ZE.v); F.part({ line: false }); F.ell(...L(5, 0.5), 1.7, 1.7, ZE.s);
  F.pxs(ZE.s[2], ...L(1.8, -1.4), ...L(2.4, 0.2), ...L(1.6, 1.6)); oga(F, ...L(0, -1.2), sov || f === 1);
  if (at) mat(F, 28, G, 'gras');
});

// ---------- surikat ----------
const SU = { p: ramp(0xd8ac70), l: ramp(0xf6e2bc), m: 0x5e3a28 };
const surikat = djur(16, 19, (F, f, G) => {
  if (gar(f) || f === 4 || f === 5) {
    const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 2.6 : G - 4.4 + b;
    const B = { xb: 5, xf: 10, y: y + 1, r0: 1.3, r1: 0.7, RL: SU.p, hov: SU.m, steg: 1.6, djup: 1.4 };
    if (!sov) benPar(F, f, G, B, false);
    F.part(); F.cap(3.4, y, 0.9, y - 3.4 + (sov ? 5 : 0), 1, 0.6, SU.p); F.px(1, y - 4 + (sov ? 5 : 0), SU.m);
    F.part(); F.kedja([[4.8, y, 2.4], [7.5, y + 0.2, 2.2], [10, y - 0.2, 2.3]], SU.p); F.pxs(SU.p[4], 5, y - 1, 7, y - 1.4, 9, y - 1.4);
    if (!sov) benPar(F, f, G, B, true);
    const hx = 12.4, hy = at || sov ? G - 2 : y - 2.6;
    F.part(); F.ell(hx, hy, 2.1, 1.9, SU.p); F.ell(hx + 1.6, hy + 0.7, 1.2, 0.9, SU.l); F.px(hx + 2.8, hy + 0.4, INK); F.px(hx - 1.6, hy - 1.4, SU.m);
    F.px(hx + 0.4, hy - 0.2, SU.m); if (!sov) F.px(hx + 0.6, hy - 0.6, INK); if (at) mat(F, 13, G, 'kott');
    return;
  }
  // står på bakbenen och spanar; ruta 1 vrider huvudet
  F.part(); F.cap(5, G - 1.4, 1.2, G - 0.4, 1, 0.7, SU.p); F.px(1, G, SU.m);
  F.part(); F.kedja([[7, G - 3, 3], [7.2, G - 6.5, 2.7], [7.6, G - 10, 2.2]], SU.p); F.part({ line: false }); F.kedja([[8.4, G - 3.4, 1.7], [8.6, G - 7, 1.5]], SU.l);
  F.part(); F.cap(6, G - 0.4, 8.4, G - 0.4, 0.9, 0.9, SU.p); F.cap(9, G - 0.4, 10.6, G - 0.4, 0.8, 0.7, SU.p);
  F.part(); F.kedja([[6.4, G - 9, 1], [7.4, G - 6.4, 0.9], [9.4, G - 6, 0.8]], SU.p); F.px(10, G - 6, SU.m);
  const hy = G - 13, hx = 8;
  F.part(); F.ell(hx, hy, 2.7, 2.4, SU.p); F.pxs(SU.m, hx - 2.6, hy - 1); const s = f === 1 ? -1 : 1;
  F.ell(hx + 2 * s, hy + 0.8, 1.4, 1.1, SU.l); F.px(hx + 3.4 * s, hy + 0.4, INK);
  F.pxs(SU.m, hx, hy - 1, hx + 1 * s, hy - 1, hx, hy, hx + s, hy); F.px(hx + s, hy - 1, GL); F.px(hx + s, hy, INK);
});

// ---------- känguru ----------
const KU = { p: ramp(0xc07c4c), l: ramp(0xecc8a0), m: 0x5e3226 };
const kanguru = djur(26, 30, (F, f, G) => {
  const sov = f === 5, at = f === 4, hopp = f === 6 ? 5 : f === 7 ? 3 : f === 3 ? 1 : 0;
  if (sov) {
    F.part(); F.cap(6, G - 1.6, 0.8 + 1, G - 0.6, 1.8, 0.8, KU.p);
    F.part(); F.kedja([[8, G - 3.6, 3.8], [14, G - 3, 3]], KU.p); F.part(); F.ell(8, G - 2.4, 3.4, 2.4, KU.p, { dl: 0.1 }); F.cap(8, G, 13, G, 0.8, 0.7, KU.p);
    F.part({ shadow: false }); F.cap(17.6, G - 4, 15, G - 6.4, 1.1, 0.7, KU.p); F.part(); F.ell(18, G - 2.6, 2.6, 2.2, KU.p); F.ell(20.4, G - 1.6, 1.7, 1.3, KU.l); oga(F, 18.4, G - 3.4, true); F.px(22, G - 2, INK);
    return;
  }
  const fr = hopp > 1, y = G - 8.4 - hopp, lut = at ? 1 : fr ? 0.7 : 0;
  F.part(); F.kedja([[6.4, y + 3, 2.2], [3.4, y + 6.6 - (fr ? 4 : 0), 1.7], [1.2, G - 0.6 - hopp - (fr ? 3 : 0) - (f === 1 ? 1 : 0), 0.9]], KU.p, { dl: -0.1 });
  const cx = 12 + lut * 3, cy = y - 5 + lut * 4;
  F.part(); F.cap(8.6, y + 1.4, cx, cy, 4.6, 2.7, KU.p); F.part({ line: false }); F.cap(11, y + 2, cx + 1.4, cy + 1.6, 2.4, 1.4, KU.l, { dl: -0.05 });
  // bakbenet: stort lår och lång fot
  F.part(); F.ell(8.8, y + 3, 3.6, 3.3, KU.p, { dl: 0.08 }); F.cap(9, y + 5, 7, G - 1.6 - hopp, 1.6, 1.1, KU.p); F.cap(6.6, G - 0.4 - hopp + (fr ? 1 : 0), fr ? 10.6 : 12.4, G - 0.2 - hopp + (fr ? 2 : 0), 1, 0.8, KU.p); F.px(12.6, G - hopp + (fr ? 2 : 0), KU.m);
  // armarna
  F.part(); F.kedja([[cx - 0.4, cy + 2, 1.2], [cx + 2, cy + 4.4, 1], [cx + 4, cy + 3.6 + (at ? 3 : 0), 0.8]], KU.p); F.px(cx + 5, cy + 4 + (at ? 3 : 0), KU.m);
  const hx = at ? 20 : cx + 3, hy = at ? G - 4 : cy - 4.6, L = lokal(hx, hy, at ? 0.7 : 0.15);
  F.part(); F.cap(cx, cy, hx - 0.8, hy + 1, 2.4, 1.8, KU.p);
  F.part({ shadow: false }); F.cap(...L(-1.6, -1.4), ...L(-3.4, f === 1 ? -4 : -5), 1.1, 0.8, KU.p, { dl: -0.2 }); F.part({ shadow: false }); F.cap(...L(-0.2, -1.8), ...L(-0.6, -5.6), 1.2, 0.8, KU.p); F.pxs(0xe8a08c, ...L(-0.3, -3), ...L(-0.5, -4));
  F.part(); F.ell(...L(0, 0), 2.5, 2.2, KU.p); F.cap(...L(1.4, 0.4), ...L(3.4, 0.8), 1.7, 1.2, KU.l); F.px(...L(4.8, 0.2), INK); oga(F, ...L(0.4, -1.2), f === 1);
  if (at) mat(F, 22, G, 'gras');
});

// ---------- giraff ----------
const GI = { g: ramp(0xf6d088, 5, { dark: 0.42 }), p: ramp(0xb8682c), h: 0x6c4028, m: ramp(0x9c5a2c) };
const giraff = djur(33, 46, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 5 : G - 19 + b;
  const B = { xb: 7, xf: 17.4, yb: y + 3, yf: y + 2, r0: 2.3, r1: 1.2, RL: GI.g, hov: GI.h, hh: 2, steg: 3, kb: -1.2 };
  const flack = (box, st, ox, oy) => { F.clip = (x, yy) => { if (!F.has(x, yy)) return false; const r = Math.floor((yy - oy) / st), lx = x - ox + (r & 1) * (st >> 1), k = Math.floor(lx / st), iy = (((yy - Math.floor(oy)) % st) + st) % st, ix = ((lx % st) + st) % st; if (iy >= st - 1 || ix >= st - 1) return false; return !((iy === 0 || iy === st - 2) && (ix < 1) && A.hash(k, r, 7) < 0.6); }; F.ell(...box, GI.p, { flat: 0.35 }); F.clip = null; };
  if (!sov) benPar(F, f, G, B, false);
  F.part(); F.kedja([[3.6, y - 1, 0.8], [f === 1 ? 1.2 : 2.2, y + 4, 0.7]], GI.g); F.pxs(GI.h, f === 1 ? 1 : 2, y + 5, f === 1 ? 1 : 2, y + 6, f === 1 ? 0 + 1 : 3, y + 7);
  F.part(); F.kedja([[7, y + 0.6, 4.5], [12, y + 0.4, 4.6], [17, y - 1, 4.7]], GI.g); flack([12, y - 0.6, 10.4, 4.4], 4, 2, Math.round(y) - 6);
  if (sov) { F.part(); F.cap(16, G - 1, 23, G - 0.6, 1.5, 1.1, GI.g); F.part(); F.ell(7, G - 2, 3.6, 2.2, GI.g); F.pxs(GI.p[2], 6, G - 3, 7, G - 3, 8, G - 2); } else { benPar(F, f, G, B, true); F.part({ line: false }); for (const [x, yy] of [[7, y + 6], [17, y + 6], [18, y + 9], [6, y + 9]]) if (F.has(x, yy)) { F.px(x, yy, GI.p[1]); F.px(x, yy + 1, GI.p[2]); } }
  const hx = at ? 27 : sov ? 24 : 24.4, hy = at ? G - 6 : sov ? G - 20 : y - 18, a = at ? 1.1 : 0.42, L = lokal(hx, hy, a), nx0 = 18.6, ny0 = y - 2.6;
  F.part({ shadow: false }); F.kedja([[nx0 - 3.2, ny0 - 1.4, 0.9], [...L(-2.4, -1), 1]], GI.m, { f: (x, yy) => (yy % 2 ? 0.2 : -0.2) });
  F.part(); F.cap(nx0, ny0, hx - 0.6, hy + 1, 3.4, 1.9, GI.g); flack([(nx0 + hx) / 2, (ny0 + hy) / 2 + 1, 5.6, Math.abs(ny0 - hy) / 2 + 1], 4, 1, 0);
  F.part({ shadow: false }); F.line(...L(-0.6, -2), ...L(-1.6, -4.4), GI.g, 0.4); F.line(...L(0.8, -2), ...L(0.2, -4.4), GI.g, 0.5); F.pxs(GI.h, ...L(-1.8, -5), ...L(0, -5));
  F.part({ shadow: false }); F.cap(...L(-1.8, -1), ...L(-4.2, f === 1 ? -0.4 : -1.8), 1, 0.6, GI.g);
  F.part(); F.cap(...L(-0.2, 0), ...L(4, 0.4), 2.3, 1.6, GI.g); F.part({ line: false }); F.ell(...L(4.6, 0.6), 1.6, 1.4, ramp(0xf8e8cc)); F.px(...L(5.6, 0), GI.h);
  F.px(...L(1.6, 1), GI.p[1]); oga(F, ...L(0.2, -1.2), sov || f === 1);
  if (at) mat(F, 30, G, 'gras');
});

// ---------- elefant ----------
const EL = { p: ramp(0xa89c98, 5, { dark: 0.45 }), i: ramp(0xeab0a8), t: ramp(0xfff4dc) };
const elefant = djur(42, 33, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 8.6 : G - 15 + b;
  const vk = (x, yy) => (A.hash(x >> 1, yy, 9) < 0.06 ? -0.3 : 0);
  const B = { xb: 9, xf: 21, y: y + 4, r0: 3.6, r1: 2.6, RL: EL.p, steg: 2.4, djup: 4.4, kb: -0.4, kf: 0.2 };
  const klor = (xs, dl) => { for (const x of xs) for (const k of [-2, 0, 2]) if (F.has(x + k, G)) F.px(x + k, G, dl ? 0xc8b49c : 0xf0e0c4); };
  const g = gait(f);
  if (!sov) { benPar(F, f, G, B, false); klor([13.4 + g * 2.4, 25.4 - g * 2.4], 1); }
  F.part(); F.kedja([[3, y - 1, 1], [f === 1 ? 1.4 : 2, y + 4, 0.8], [f === 1 ? 1.2 : 2.4, y + 7, 0.8]], EL.p); F.px(f === 1 ? 1 : 2, y + 8, INK);
  F.part(); F.kedja([[10, y, 8], [16, y - 0.4, 8.2], [21, y - 0.6, 7.4]], EL.p, { f: vk });
  if (sov) { F.part(); F.cap(20, G - 1.6, 27, G - 1, 2.4, 2, EL.p); F.part(); F.ell(10, G - 3, 5, 3, EL.p); } else { benPar(F, f, G, B, true); klor([9 - g * 2.4, 21 + g * 2.4], 0); }
  const hx = 28, hy = (sov ? G - 9 : y - 3.6) + (at ? 2 : 0);
  // snabeln
  F.part({ shadow: false });
  const S = at ? [[32, hy + 2, 2.6], [35, hy + 8, 2.1], [34.6, G - 3, 1.7], [36.6, G - 1, 1.3]] : sov ? [[32, hy + 2, 2.6], [35.6, G - 3, 2], [39, G - 1.2, 1.4]] : f === 1 ? [[32, hy + 2, 2.7], [35.4, hy + 7, 2.1], [37.4, hy + 9, 1.7], [38.8, hy + 6, 1.3]] : [[32, hy + 2, 2.7], [35, hy + 8, 2.1], [35.4 + g, hy + 14, 1.7], [37.4 + g, hy + 16.4, 1.3]];
  F.kedja(S, EL.p, { f: (x, yy) => (yy % 3 === 0 ? -0.18 : 0) });
  F.part(); F.ell(hx, hy, 6, 6, EL.p, { f: vk }); F.ell(hx + 1, hy - 2.6, 4.4, 3.4, EL.p, { dl: 0.1 });
  F.part({ shadow: false }); F.kedja([[hx + 3.4, hy + 4.4, 1.1], [hx + 6, hy + 7, 0.9], [hx + 8.2, hy + 6.6, 0.6]], EL.t);
  // örat
  F.part(); const e = f === 1 ? 1 : 0; F.ell(hx - 4 - e, hy + 0.6, 4.4 + e * 0.6, 6, EL.p, { rot: 0.12, dl: 0.06 }); F.part({ line: false }); F.ell(hx - 3.6 - e, hy + 1.2, 2.6, 4, EL.i, { rot: 0.12, dl: -0.1 });
  oga(F, hx + 2.4, hy - 1, sov, { h: 2 }); if (!sov) F.pxs(EL.p[4], hx + 2, hy - 2.4, hx + 3, hy - 2.6);
  if (at) mat(F, 38, G, 'gras');
});

// ---------- lejon ----------
const LE = { p: ramp(0xe8b464), m: ramp(0xa85428), m2: ramp(0xc87434), l: ramp(0xfae4bc) };
const lejon = djur(35, 27, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 4.6 : G - 10.6 + b;
  const B = { xb: 8, xf: 19.4, y: y + 2, r0: 2.6, r0b: 3, r1: 1.5, RL: LE.p, hov: LE.l[1], tass: 1, steg: 2.6 };
  if (!sov) benPar(F, f, G, B, false);
  F.part(); F.kedja(sov ? [[4, G - 2, 1], [1.6, G - 0.6, 0.9]] : [[4, y - 1, 1], [1.6, y + 2, 0.8], [f === 1 ? 1.4 : 2.4, y - 4 + (f === 1 ? -1 : 0), 0.8]], LE.p); if (!sov) { F.part({ shadow: false }); F.ell(f === 1 ? 1.6 : 2.6, y - 6 + (f === 1 ? -1 : 0), 1.4, 1.7, LE.m); }
  F.part(); F.kedja([[8, y, 4.4], [13.4, y + 0.8, 4], [19, y - 0.4, 4.8]], LE.p); F.part({ line: false }); F.cap(10, y + 3.6, 16, y + 3.8, 1, 1, LE.l, { dl: -0.25 });
  if (sov) { F.part(); F.ell(8, G - 2.4, 4, 2.6, LE.p); F.part(); F.cap(20, G - 0.8, 30, G - 0.4, 1.5, 1.2, LE.p); F.pxs(LE.p[4], 30, G - 1, 30, G); } else benPar(F, f, G, B, true);
  const hx = at ? 26 : 25, hy = at ? G - 6.6 : sov ? G - 6.6 : y - 5;
  // manen: en krans av tussar, sedan en ljusare inre krans
  F.part(); F.ell(hx - 1.6, hy + 1, 7, 7.4, LE.m, { f: (x, yy) => { const a = Math.atan2(yy - hy - 1, x - hx + 1.6); return Math.sin(a * 11) * 0.28; } });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28; F.ell(hx - 1.6 + Math.cos(a) * 6.4, hy + 1 + Math.sin(a) * 6.8, 1.5, 1.5, LE.m, { dl: Math.cos(a + 2.3) * 0.35 }); }
  F.part({ line: false }); F.ell(hx - 0.6, hy + 0.6, 5, 5, LE.m2, { f: (x, yy) => Math.sin(Math.atan2(yy - hy, x - hx) * 9) * 0.3 });
  F.part({ shadow: false }); F.ell(hx - 2.8, hy - 4.2, 1.6, 1.5, LE.p); F.px(hx - 3, hy - 4, LE.m[2]); F.ell(hx + 2.6, hy - 4.4, 1.5, 1.4, LE.p); F.px(hx + 2.6, hy - 4, LE.m[2]);
  F.part(); F.ell(hx + 0.6, hy, 3.8, 3.6, LE.p); F.part({ line: false }); F.ell(hx + 3, hy + 1.7, 2.6, 1.9, LE.l);
  F.pxs(0x7c3a30, hx + 4, hy + 0.4, hx + 5, hy + 0.4, hx + 4.4, hy + 1); F.px(hx + 3.6, hy + 2.4, LE.m[3]); F.px(hx + 4.6, hy + 2.8, LE.m[3]);
  oga(F, hx, hy - 1.4, sov || f === 1); oga(F, hx + 3, hy - 1.4, sov || f === 1, { b: 1 });
  if (at) mat(F, 30, G, 'kott');
});

// ---------- komodovaran ----------
const KO = { p: ramp(0x8c8060), l: ramp(0xd0c090), m: 0x4c4434 };
const fj = (x, y) => ((x + y) % 3 === 0 ? -0.22 : A.hash(x, y, 5) < 0.14 ? 0.3 : 0);
const komodo = djur(40, 15, (F, f, G) => {
  const sov = f === 5, at = f === 4, g = gait(f), y = sov ? G - 2.6 : G - 4.6 + (gupp(f) ? -0.6 : 0), s = g * 1.4;
  const lem = (x, d, dl, ly) => { F.part({ shadow: false }); F.kedja([[x, y + 0.6, 1.7], [x - 1.4 + d * 0.5, y + 2, 1.3], [x + 0.6 + d, G - ly, 0.9]], KO.p, { dl }); F.pxs(KO.m, x + 1.6 + d, G - ly, x + 2.8 + d, G - ly); };
  if (!sov) { lem(15, g * 2, -0.5, f === 7 ? 1 : 0); lem(26, -g * 2, -0.5, f === 6 ? 1 : 0); }
  F.part(); F.kedja([[13, y, 2.6], [7, y + 1.4 - s, 1.8], [2, G - 1.2 + (f === 1 ? -1.4 : 0) + (s < 0 ? -1 : 0), 0.7]], KO.p, { f: fj });
  F.part({ line: false }); F.kedja([[13, y, 3], [19, y + 0.4, 3.6], [25.5, y - 0.2, 3.1]], KO.p, { f: fj }); F.cap(15, y + 3, 24, y + 3, 0.7, 0.7, KO.l, { dl: -0.3 });
  if (!sov) { lem(13, -g * 2, 0, f === 6 ? 1 : 0); lem(24.4, g * 2, 0, f === 7 ? 1 : 0); } else { F.part(); F.cap(24, G - 0.6, 28, G, 1, 0.8, KO.p); F.part(); F.cap(12, G - 0.4, 9, G, 1.1, 0.8, KO.p); }
  const hx = 32, hy = at || sov ? G - 2.4 : y - 2.4 - (f === 1 ? 0.6 : 0);
  F.part({ line: false }); F.cap(26.4, y - 0.6, hx - 1, hy + 0.2, 2.6, 2, KO.p, { f: fj });
  F.part(); F.cap(hx, hy, hx + 4, hy + 0.8, 2.1, 1.3, KO.p); F.cap(hx + 1, hy + 1.8, hx + 4, hy + 1.8, 0.6, 0.6, KO.l, { dl: -0.1 }); F.pxs(KO.m, hx + 1, hy + 1, hx + 3, hy + 1, hx + 5, hy + 0.6);
  if (sov) F.pxs(INK, hx + 1, hy - 1, hx + 2, hy - 1); else { F.px(hx + 1, hy - 1, 0xf6d050); F.px(hx + 2, hy - 1, INK); }
  if (f === 1) F.pxs(0xe8604c, hx + 6, hy + 1, hx + 7, hy + 0.6), F.px(39 - 1, hy, 0xe8604c);
  if (at) mat(F, 36, G, 'kott');
});

export const DJUR_1 = { kanin, get, alpacka, anka, flamingo, zebra, surikat, kanguru, giraff, elefant, lejon, komodo };
