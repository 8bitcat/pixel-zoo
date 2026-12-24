// js/art/djur2.js – skogens, isens, djungelns och havets djur, och äggen (omritade 22 dec 2026).
import { ramp, INK, GL, gait, gar, gupp, djur, ben, benPar, oga, lokal, mat } from './djurkit.js';
const A = window.ARK, PAL = A.PAL;
// måla en yta bara där djuret redan finns (fläckar, masker), i samma del som det senaste
const pa = (F, fn, test) => { F.clip = (x, y) => F.has(x, y) && (!test || test(x, y)); fn(); F.clip = null; };
// kattdjurens kropp: lång rygg, mjuka tassar, svans. m = mönster(F, y) ovanpå kroppen
function katt(F, f, G, o) {
  const sov = f === 5, b = gupp(f), y = sov ? G - o.r - 0.2 : G - o.hojd + b, R = o.R, sm = f === 2 || f === 3 ? 0.6 : 0;
  const B = { xb: o.xb, xf: o.xf, y: y + 1.6, r0: o.rb, r0b: o.rb + 0.4, r1: o.rt, RL: R, hov: o.tassf, tass: 1, steg: o.steg || 2.6 };
  if (!sov) benPar(F, f, G, B, false);
  o.svans(y, sov);
  F.part(); F.kedja([[o.xb, y, o.r], [(o.xb + o.xf) / 2, y + 0.6 + sm, o.r - 0.6], [o.xf, y - 0.2, o.r + 0.1]], R); F.cap(o.xb + 2, y + o.r - 0.8, o.xf - 2, y + o.r - 0.6, 1, 1, o.L, { dl: -0.25 });
  o.monster(y);
  if (sov) { F.part({ mjuk: true }); F.ell(o.xb, G - 2, o.r - 0.4, 2.3, R); F.part(); F.cap(o.xf, G - 0.7, o.xf + 9, G - 0.3, 1.3, 1.1, R); } else { benPar(F, f, G, B, true); }
  o.benm?.(y, sov);
  return y;
}

// ---------- röd panda ----------
const RP = { p: ramp(0xd8683a), m: ramp(0x5a3430, 5, { dark: 0.35 }), v: ramp(0xfff0dc), s: ramp(0xe89858) };
const rodpanda = djur(29, 19, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 3.8 : G - 7 + b;
  const B = { xb: 11, xf: 18, y: y + 1, r0: 1.9, r1: 1.3, RL: RP.m, steg: 2 };
  if (!sov) benPar(F, f, G, B, false);
  // yvig randig svans
  const S = sov ? [[9, G - 2, 2], [4, G - 2, 2.4], [2.4, G - 2, 1.8]] : [[9, y, 2], [5.4, y + (f === 1 ? -1.6 : 1), 2.8], [2.8, y + (f === 1 ? -4 : 2.4), 2]];
  F.part(); F.kedja(S, RP.p); pa(F, () => F.kedja(S.map(([x, yy, r]) => [x, yy, r + 0.4]), RP.s), (x) => x % 4 < 2 && x < 9);
  F.part(); F.kedja([[10.6, y, 3.9], [14, y + 0.3, 3.7], [18, y, 3.7]], RP.p); F.cap(11, y + 3, 17, y + 3, 0.9, 0.9, RP.m, { dl: -0.1 });
  if (sov) { F.part(); F.cap(18, G - 0.6, 25, G - 0.4, 1.2, 1.1, RP.m); } else benPar(F, f, G, B, true);
  const hx = 22, hy = at || sov ? G - 4 : y - 3.4;
  F.part({ shadow: false }); F.ell(hx - 3, hy - 3.6, 1.7, 1.9, RP.p); F.px(hx - 3, hy - 3, RP.v[0]); F.px(hx - 3, hy - 4, RP.v[0]); F.ell(hx + 2.8, hy - 3.6, 1.6, 1.8, RP.v); F.px(hx + 3, hy - 3, RP.m[2]);
  F.part(); F.ell(hx, hy, 4.4, 3.7, RP.p);
  pa(F, () => { F.ell(hx - 3.2, hy + 1.2, 1.4, 1.6, RP.v, { dl: 0.1 }); F.ell(hx + 3.6, hy + 0.8, 1.2, 1.6, RP.v, { dl: 0.1 }); F.ell(hx + 1.4, hy + 1.8, 2, 1.5, RP.v, { dl: 0.15 }); });
  F.pxs(RP.v[0], hx - 2, hy - 2.4, hx + 3, hy - 2.4); F.pxs(0x8c3a28, hx - 2, hy + 1, hx - 2, hy + 2);
  F.pxs(INK, hx + 1, hy + 1, hx + 2, hy + 1); oga(F, hx - 1.4, hy - 1, sov || f === 1); oga(F, hx + 2.6, hy - 1, sov || f === 1, { b: 1 });
  if (at) mat(F, 25, G, 'gras');
});

// ---------- uggla ----------
const UG = { p: ramp(0xa0704a), l: ramp(0xf0d8ac), v: ramp(0x7c5238), n: 0xe8a838 };
const uggla = djur(17, 21, (F, f, G) => {
  const sov = f === 5, at = f === 4, go = gar(f), b = f === 6 || f === 7 ? -2 : 0, y = G - 5.4 + b;
  for (const [x, l] of [[6, f === 7 ? 1 : 0], [10, f === 6 ? 1 : 0]]) { F.pxs(UG.n, x, G - l, x + 1, G - l, x - 1, G - l); F.px(x, G - 1 - l, UG.n); }
  F.part(); F.ell(8, y, 5, 5, UG.p);
  F.part({ line: false }); F.ell(8.4, y + 1, 3.2, 3.8, UG.l); F.pxs(UG.p[2], 7, y - 1, 9, y, 7, y + 1, 10, y + 2, 8, y + 3, 6, y + 2.4);
  // vingarna: ruta 6/7 slår ut dem
  F.part(); if (b) { F.kedja([[4, y - 2, 1.9], [1.8, y - 4, 1.4]], UG.v); F.part(); F.kedja([[12.4, y - 2, 1.9], [14.6, y - 4, 1.4]], UG.v); } else { F.cap(3.4, y - 1.6, 4, y + 3, 1.7, 1.2, UG.v); F.part(); F.cap(12.8, y - 1.6, 12.4, y + 3, 1.7, 1.2, UG.v); }
  const hy = y - 6 + (sov ? 1.4 : 0) + (at ? 2.4 : 0), hx = 8 + (at ? 1 : 0);
  F.part(); F.cap(hx - 3.6, hy - 1.8, hx - 4.4, hy - 4, 1.2, 0.6, UG.p); F.cap(hx + 3.6, hy - 1.8, hx + 4.4, hy - 4, 1.2, 0.6, UG.p); F.ell(hx, hy, 4.8, 3.8, UG.p);
  F.part({ line: false }); F.ell(hx - 2, hy + 0.2, 2.2, 2.3, UG.l, { dl: 0.12 }); F.ell(hx + 2.2, hy + 0.2, 2.2, 2.3, UG.l, { dl: 0.12 });
  if (sov || f === 1) { F.pxs(UG.v[3], hx - 3, hy + 1, hx - 2, hy + 1, hx - 1, hy + 1, hx + 1, hy + 1, hx + 2, hy + 1, hx + 3, hy + 1); }
  else for (const ex of [hx - 3, hx + 1]) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) F.px(ex + i, hy - 1 + j, 0xf6c040); F.pxs(INK, ex + 1, hy - 1, ex + 1, hy, ex + 2, hy, ex + 2, hy - 1); F.px(ex + 1, hy - 1, GL); }
  F.px(hx, hy + 1, UG.n); F.px(hx, hy + 2, 0xb87828); if (at) mat(F, 13, G, 'kott');
});

// ---------- pingvin ----------
const PI = { m: ramp(0x3c3c5c, 5, { cool: 300, lite: 0.35 }), v: ramp(0xfff4e4), g: ramp(0xf6c048), n: 0xf09838 };
const pingvin = djur(16, 20, (F, f, G) => {
  const sov = f === 5, at = f === 4, g = gait(f), lut = g * 0.8 + (f === 6 ? 0.4 : f === 7 ? -0.4 : 0), b = f === 6 || f === 7 ? -1 : 0, y = G - 6 + b;
  if (sov) {
    F.pxs(PI.n, 1, G, 2, G); F.part(); F.ell(6.8, G - 2.8, 5.2, 3, PI.m); F.part({ line: false }); F.ell(8, G - 1.4, 3.8, 1.4, PI.v);
    F.part(); F.cap(5, G - 3, 9, G - 1.8, 1.2, 0.8, PI.m, { dl: -0.2 }); F.part(); F.ell(11.6, G - 3, 2.7, 2.5, PI.m); F.pxs(PI.g[1], 11, G - 2, 11, G - 1); F.pxs(PI.n, 14, G - 2); oga(F, 12, G - 4, true); return;
  }
  F.pxs(PI.n, 5 + (g > 0 ? 1 : 0), G - (f === 7 ? 1 : 0), 6 + (g > 0 ? 1 : 0), G - (f === 7 ? 1 : 0), 9 + (g < 0 ? 1 : 0), G - (f === 6 ? 1 : 0), 10 + (g < 0 ? 1 : 0), G - (f === 6 ? 1 : 0));
  F.part({ shadow: false }); F.cap(3.4, y - 1.6, f === 1 ? 0.9 : 2, y + (f === 1 ? 0.6 : 3), 1.2, 0.7, PI.m, { dl: -0.2 });
  F.part(); F.kedja([[7.4, y + 1, 4.4], [7.6 + lut * 0.5, y - 2.4, 3.8]], PI.m); F.part({ line: false }); F.kedja([[8.8, y + 1.2, 3.1], [9 + lut * 0.5, y - 1.6, 2.5]], PI.v);
  F.part(); F.cap(11.6 + lut * 0.5, y - 2, f === 1 ? 14.2 : 12.6, y + (f === 1 ? 0.6 : 2.6), 1.1, 0.7, PI.m);
  const hx = 8 + lut + (at ? 1.4 : 0), hy = y - 6.8 + (at ? 2.4 : 0);
  F.part(); F.ell(hx, hy, 3.4, 3.1, PI.m); F.part({ line: false }); pa(F, () => { F.ell(hx + 1.6, hy + 0.6, 1.9, 1.9, PI.v, { dl: 0.1 }); }); F.pxs(PI.g[1], hx - 1, hy + 1.4, hx - 1, hy + 2.4, hx, hy + 2.6); F.px(hx + 1, hy + 2.8, PI.g[2]);
  F.pxs(PI.n, hx + 3.6, hy + 0.6, hx + 4.6, hy + 0.8 + (at ? 0.6 : 0)); F.px(hx + 3.6, hy + 1.6, 0xc87028); oga(F, hx + 0.8, hy - 0.8, f === 1);
  if (at) mat(F, 11, G, 'fisk');
});

// ---------- varg ----------
const VA = { p: ramp(0x94887e), l: ramp(0xe8dcc8), m: ramp(0x5c5250) };
const varg = djur(31, 24, (F, f, G) => {
  const sov = f === 5, at = f === 4; const pals = (x, y) => (A.hash(x, y >> 1, 4) - 0.5) * 0.4;
  const y = katt(F, f, G, { xb: 8, xf: 18, r: 3.7, rb: 1.8, rt: 1.1, hojd: 9.4, R: VA.p, L: VA.l, tassf: VA.l[1], steg: 2.8,
    svans: (y, sov) => { F.part(); const S = sov ? [[5.4, G - 2, 1.6], [2, G - 1.2, 1.4]] : [[5.4, y - 1, 1.5], [2.6, y + (f === 1 ? -1.6 : 1.4), 2.1], [1.6, y + (f === 1 ? -3 : 4.4), 1.1]]; F.kedja(S, VA.p, { f: pals }); F.px(S[S.length - 1][0], S[S.length - 1][1] + 0.4, VA.l[1]); },
    monster: (y) => pa(F, () => { F.cap(6, y - 3, 19, y - 3, 1.7, 1.9, VA.m, { f: pals, dl: 0.1 }); }) });
  const hx = at ? 24 : 23, hy = at ? G - 4.6 : sov ? G - 3 : y - 4.4, a = at ? 0.7 : sov ? 0.15 : 0.12, L = lokal(hx, hy, a);
  F.part(); F.cap(18, y - 0.6, hx - 1.4, hy + 0.6, 3.6, 2.7, VA.p, { f: pals }); F.part({ line: false }); if (!sov) F.cap(20, y + 1, hx - 0.4, hy + 2.4, 2, 1.5, VA.l, { f: pals });
  F.part({ shadow: false }); F.cap(...L(-1.8, -1.6), ...L(-2.4, sov ? -3 : -4.6), 1.3, 0.6, VA.m); F.part({ shadow: false }); F.cap(...L(0.8, -1.8), ...L(0.6, sov ? -3 : -4.8), 1.3, 0.6, VA.p); F.px(...L(0.7, -2.8), 0xc89a88);
  F.part(); F.ell(...L(0, 0), 2.9, 2.6, VA.p); F.cap(...L(1.8, 0.5), ...L(4.6, 0.9), 1.5, 1, VA.l); F.pxs(VA.p[2], ...L(2.6, -0.6), ...L(3.6, -0.3), ...L(4.4, -0.1)); F.px(...L(5.8, 0.2), INK);
  pa(F, () => F.ell(...L(-0.8, 1.6), 1.6, 1.3, VA.l)); if (sov || f === 1) oga(F, ...L(0.6, -1), true); else { const [ex, ey] = L(0.8, -0.8); F.px(ex, ey, 0xf6c040); F.px(ex + 1, ey, INK); F.pxs(VA.m[2], ex, ey - 1, ex + 1, ey - 1); }
  if (at) mat(F, 27, G, 'kott');
});

// ---------- jättepanda ----------
const JP = { v: ramp(0xfff2e0, 5, { dark: 0.36 }), m: ramp(0x4c404c, 5, { dark: 0.4 }) };
const jpHuvud = (F, hx, hy, stangt) => {
  F.part({ shadow: false }); F.ell(hx - 3.6, hy - 4, 1.9, 1.8, JP.m); F.ell(hx + 3.2, hy - 4.2, 1.8, 1.7, JP.m);
  F.part(); F.ell(hx, hy, 5, 4.5, JP.v); F.part({ line: false }); F.ell(hx + 2.2, hy + 1.8, 2.6, 2, JP.v, { dl: 0.15 });
  pa(F, () => { F.ell(hx - 1.4, hy, 1.5, 1.9, JP.m, { rot: 0.5, flat: 0.5 }); F.ell(hx + 3.4, hy - 0.2, 1.2, 1.7, JP.m, { rot: -0.4, flat: 0.5 }); });
  if (stangt) F.pxs(JP.v[2], hx - 2, hy + 1, hx - 1, hy + 1, hx + 3, hy + 1); else { F.pxs(GL, hx - 1, hy - 0.6, hx + 3, hy - 0.8); F.pxs(INK, hx - 1, hy + 0.4, hx + 3, hy + 0.2); }
  F.pxs(INK, hx + 1.6, hy + 1.4, hx + 2.6, hy + 1.4); F.px(hx + 2, hy + 3, JP.m[1]);
};
const panda = djur(29, 23, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 5 : G - 9 + b;
  if (at) {   // sitter och äter bambu
    F.part(); F.ell(11, G - 6, 6.4, 6.2, JP.v); F.part(); F.cap(8, G - 1.8, 13, G - 1.2, 2.3, 2, JP.m); F.part(); F.cap(14, G - 2.4, 18.4, G - 1.4, 2.3, 2, JP.m);
    F.part(); F.cap(9, G - 10, 13, G - 7, 2.2, 1.8, JP.m); jpHuvud(F, 13.6, G - 13.4, false);
    F.part({ shadow: false }); F.line(20, G - 3, 21, G - 16, ramp(0x7cb04a), 0.4); F.line(21, G - 3, 22, G - 16, ramp(0x7cb04a), 0); F.pxs(0xa8d65a, 23, G - 14, 24, G - 15, 19, G - 12, 18, G - 13, 23, G - 8); F.part(); F.cap(15, G - 8.6, 20, G - 8, 1.9, 1.6, JP.m); return;
  }
  const B = { xb: 7, xf: 17, y: y + 2.4, r0: 2.6, r1: 2, RL: JP.m, steg: 2.4, djup: 3.2 };
  if (!sov) benPar(F, f, G, B, false);
  F.part(); F.ell(1.8, y - 1, 1.3, 1.3, JP.v);
  F.part(); F.kedja([[7.4, y, 5.4], [12, y - 0.2, 5.4], [16.4, y, 5]], JP.v); pa(F, () => F.ell(17.2, y, 3.2, 6, JP.m, { flat: 0.3 }));
  if (sov) { F.part(); F.cap(17, G - 1.4, 24, G - 1, 1.9, 1.7, JP.m); F.part(); F.ell(7, G - 2, 3.6, 2.2, JP.m); jpHuvud(F, 21, G - 5.4, true); return; }
  benPar(F, f, G, B, true); jpHuvud(F, 21.4, y - 3.4, f === 1);
});

// ---------- isbjörn ----------
const IS = { p: ramp(0xf6ecd8, 5, { dark: 0.34 }), m: 0x4a3c40 };
const isbjorn = djur(38, 24, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 5.6 : G - 11 + b, pals = (x, yy) => (A.hash(x, yy >> 1, 8) - 0.5) * 0.25;
  const B = { xb: 9, xf: 22, y: y + 3, r0: 3.2, r1: 2.3, RL: IS.p, steg: 2.8, djup: 3.6, kb: -0.5 };
  const klor = (xs) => { for (const x of xs) for (const k of [0, 2]) if (F.has(x + k, G)) F.px(x + k, G, IS.m); }, g = gait(f);
  if (!sov) benPar(F, f, G, B, false);
  F.part(); F.ell(2.8, y - 1.6, 1.5, 1.6, IS.p); F.kedja([[9, y, 6], [15.4, y + 0.6, 5.8], [22, y, 5.2]], IS.p, { f: pals });
  if (sov) { F.part({ mjuk: true }); F.ell(9, G - 2.6, 5, 2.8, IS.p); F.part(); F.cap(22, G - 1.2, 33, G - 0.8, 2, 1.7, IS.p); } else { benPar(F, f, G, B, true); klor([9.6 - g * 2.8, 22.6 + g * 2.8]); }
  const hx = at ? 30 : 29, hy = at ? G - 5 : sov ? G - 5 : y - 3.4, a = at ? 0.55 : 0.12, L = lokal(hx, hy, a);
  F.part({ mjuk: true }); F.cap(22, y - 0.8, hx - 1.6, hy + 0.4, 4.6, 3, IS.p, { f: pals });
  F.part({ shadow: false }); F.ell(...L(-2.2, -3), 1.4, 1.3, IS.p); F.part(); F.ell(...L(0, 0), 3.6, 3.1, IS.p); F.cap(...L(2, 0.8), ...L(5.2, 1.2), 2, 1.4, IS.p); F.part({ shadow: false }); F.ell(...L(-0.4, -3.2), 1.2, 1.2, IS.p); F.px(...L(-0.4, -3), 0xc8a498);
  F.pxs(INK, ...L(6.2, 0.2), ...L(7, 0.4), ...L(6.6, 1)); F.pxs(0xb09c8c, ...L(4, 2.2), ...L(5, 2.4)); oga(F, ...L(1, -1.2), sov || f === 1);
  if (at) mat(F, 33, G, 'fisk');
});

// ---------- gorilla ----------
const GO = { p: ramp(0x5e5260, 5, { dark: 0.42, lite: 0.42 }), s: ramp(0xa89c9c), h: ramp(0x84706c) };
const gorilla = djur(29, 27, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), g = gait(f), pals = (x, y) => (A.hash(x, y >> 1, 6) - 0.5) * 0.35;
  const ansikte = (hx, hy, st) => {
    F.part(); F.ell(hx - 0.6, hy - 2.4, 3.2, 3.2, GO.p, { f: pals }); F.ell(hx, hy, 3.9, 3.8, GO.p, { f: pals }); F.part({ line: false }); F.ell(hx + 1.6, hy + 0.4, 2.6, 2.9, GO.h); F.ell(hx + 2.4, hy + 2, 2.2, 1.5, GO.h, { dl: 0.15 });
    F.part({ line: false }); F.line(hx - 0.6, hy - 1.4, hx + 3.6, hy - 1.4, GO.p, 0.1); F.pxs(INK, hx + 2, hy + 1, hx + 3, hy + 1, hx + 1, hy + 3, hx + 2, hy + 3, hx + 3, hy + 3);
    if (st) F.pxs(INK, hx, hy, hx + 1, hy, hx + 3, hy); else { F.pxs(INK, hx, hy, hx + 1, hy, hx + 3, hy); F.px(hx, hy, GL); } F.part({ shadow: false }); F.ell(hx - 3, hy + 0.2, 0.9, 1.2, GO.h);
  };
  if (sov) { F.part(); F.kedja([[8, G - 5, 5.2], [15, G - 4.6, 5]], GO.p, { f: pals }); pa(F, () => F.ell(9, G - 8, 5, 2.6, GO.s)); F.part(); F.cap(14, G - 1.4, 24, G - 1, 2, 1.7, GO.p); ansikte(20, G - 5, true); return; }
  if (at) {
    F.part(); F.kedja([[11, G - 5.4, 6], [12, G - 11, 5.6]], GO.p, { f: pals }); F.part(); F.cap(9, G - 1.8, 15, G - 1.2, 2.4, 1.8, GO.p); F.cap(15, G - 1, 17.4, G - 1, 1.4, 1.2, GO.h); ansikte(15.4, G - 17, false);
    F.part({ shadow: false }); F.line(21, G - 12, 23, G - 18, ramp(0x7cb04a), 0.4); F.pxs(0xa8d65a, 24, G - 18, 22, G - 19, 24, G - 16, 21, G - 16, 25, G - 19);
    F.part(); F.kedja([[10, G - 12, 3], [14.6, G - 7.6, 2.4], [20, G - 11.6, 1.9]], GO.p, { f: pals }); F.ell(20.8, G - 12, 1.5, 1.4, GO.h); return;
  }
  // knoggång: långa armar fram, korta ben bak, silverrygg
  const y = G - 11 + b, lb = f === 6 ? 2 : 0, lf = f === 7 ? 2 : 0;
  F.part({ line: false, shadow: false }); ben(F, 10, y + 4, 10 + g * 2, G - lf, 2.7, 1.9, GO.p, { dl: -0.4 }); ben(F, 20, y + 1, 21 - g * 2.4, G - lb, 2.7, 1.8, GO.p, { dl: -0.4, k: 1 });
  F.part(); F.kedja([[8, y + 1.6, 5], [13, y - 1.4, 5.6], [17.4, y - 3, 5.4]], GO.p, { f: pals }); pa(F, () => F.kedja([[5.6, y - 1.4, 2.8], [10, y - 4, 3]], GO.s, { f: pals }), (x) => x < 13);
  F.part({ mjuk: true }); ben(F, 7.4, y + 4, 7 - g * 2, G - lb, 3.1, 2, GO.p); F.cap(6.6 - g * 2, G - lb - 0.6, 9.6 - g * 2, G - lb - 0.4, 1.1, 0.9, GO.h);
  F.part({ mjuk: true }); ben(F, 17.4, y - 1, 17.6 + g * 2.4, G - lf, 3.4, 2.1, GO.p, { k: 1.4 }); F.cap(17.6 + g * 2.4, G - lf - 0.7, 19.6 + g * 2.4, G - lf - 0.6, 1.2, 1.1, GO.h);
  ansikte(22, y - 6 + (f === 1 ? -0.6 : 0), f === 1);
});

// ---------- tiger ----------
const TI = { p: ramp(0xf0903c), s: 0x4a2c28, s2: 0x7a4430, l: ramp(0xfff0dc) };
const tiger = djur(38, 23, (F, f, G) => {
  const sov = f === 5, at = f === 4;
  const strimmor = (y, x0, x1) => { for (let i = 0, x = x0; x <= x1; x += 3, i++) { const n = 3 + (i % 2) * 2; for (let k = 0; k < n; k++) { const px = Math.round(x - k * 0.35), py = Math.round(y - 3.6 + k); if (F.has(px, py)) { F.px(px, py, TI.s); if (k < 2 && F.has(px + 1, py)) F.px(px + 1, py, k ? TI.s2 : TI.s); } } } };
  const y = katt(F, f, G, { xb: 9.4, xf: 22, r: 4, rb: 2.3, rt: 1.5, hojd: 9.6, R: TI.p, L: TI.l, tassf: TI.l[1],
    svans: (y, sov) => { F.part(); const S = sov ? [[6, G - 1.6, 1.3], [1.8, G - 0.8, 1.1]] : [[6, y - 1.4, 1.3], [2.6, y + 1, 1.2], [f === 1 ? 1.6 : 2, y - 4 + (f === 1 ? -1 : 0), 1.2], [4, y - 6.4, 1]]; F.kedja(S, TI.p); pa(F, () => F.kedja(S.map((p) => [p[0], p[1], p[2] + 0.5]), ramp(TI.s)), (x, yy) => (sov ? x : yy) % 3 === 0 && x < 6); },
    monster: (y) => strimmor(y, 6, 25),
    benm: (y, sov) => { if (!sov) { const g = gait(f); for (const [x, d] of [[9, -g], [21.4, g]]) for (const k of [4, 6]) { const px = Math.round(x - 1 + d * (k - 2) * 0.4); for (let i = 0; i < 2; i++) if (F.has(px + i, Math.round(y + k))) F.px(px + i, Math.round(y + k), TI.s2); } } } });
  const hx = at ? 28.6 : 28, hy = at ? G - 4.6 : sov ? G - 4.8 : y - 4;
  F.part({ mjuk: true }); F.cap(22, y - 0.6, hx - 1.6, hy + 0.8, 3.9, 3, TI.p);
  F.part({ shadow: false }); F.ell(hx - 3, hy - 3.8, 1.6, 1.5, TI.p); F.px(hx - 3, hy - 4, TI.s); F.ell(hx + 2.4, hy - 4, 1.5, 1.4, TI.p); F.px(hx + 2.4, hy - 4, TI.s);
  F.part(); F.ell(hx, hy, 4.3, 3.9, TI.p); pa(F, () => { F.ell(hx - 2.8, hy + 2, 2, 1.6, TI.l, { dl: 0.1 }); F.ell(hx + 0.4, hy - 1.8, 2.6, 0.9, TI.l, { dl: 0.1 }); }); F.part({ line: false }); F.ell(hx + 2.6, hy + 1.7, 2.3, 1.7, TI.l, { dl: 0.12 });
  F.pxs(0xd86868, hx + 3, hy + 0.5, hx + 4, hy + 0.5); F.px(hx + 3.4, hy + 2.2, TI.s2);
  F.pxs(TI.s, hx, hy - 4, hx, hy - 3, hx - 4, hy, hx - 3, hy, hx - 4, hy + 2, hx - 2, hy - 2.6, hx + 2, hy - 3);
  oga(F, hx - 0.6, hy - 1.2, sov || f === 1); oga(F, hx + 3, hy - 1.2, sov || f === 1, { b: 1 }); if (at) mat(F, 32, G, 'kott');
});

// ---------- snöleopard ----------
const SN = { p: ramp(0xe8ded0, 5, { dark: 0.38 }), s: ramp(0x5c4c50, 5, { lite: 0.15 }), l: [0xffffff, 0xfffaf2, 0xf2e8dc, 0xdccfc6, 0xb4a6a2] };
const snoleopard = djur(38, 22, (F, f, G) => {
  const sov = f === 5, at = f === 4;
  const flack = (test) => { for (let j = 0; j < 22; j += 3) for (let i = 0; i < 38; i += 4) { const x = i + ((j / 3) & 1) * 2, y = j; if (!test(x, y) || !F.has(x, y) || !F.has(x + 1, y + 1) || !F.has(x, y - 1)) continue; F.px(x, y, SN.s[1]); F.px(x + 1, y, SN.s[2]); if ((i + j) % 3 === 0) F.px(x + 1, y + 1, SN.s[1]); } };
  const y = katt(F, f, G, { xb: 11.4, xf: 22.4, r: 3.8, rb: 2.1, rt: 1.5, hojd: 9, R: SN.p, L: SN.l, tassf: SN.l[1],
    svans: (y, sov) => { F.part(); const S = sov ? [[8, G - 2, 1.8], [2.6, G - 1.8, 1.9]] : [[8, y - 1, 1.7], [4, y + 2.4, 1.9], [2.4, y - 1 + (f === 1 ? -1.4 : 0), 1.9], [4.2, y - 5 + (f === 1 ? -1 : 0), 1.7]]; F.kedja(S, SN.p); pa(F, () => F.kedja(S.map((p) => [p[0], p[1], p[2] + 0.5]), SN.s), (x, yy) => (sov ? x : yy) % 4 === 0 && x < 8); },
    monster: (y) => flack((x, yy) => x > 7 && yy < y + 3), benm: (y, sov) => { if (!sov) flack((x, yy) => yy >= y + 3 && yy < G - 2); } });
  const hx = at ? 28.6 : 28, hy = at ? G - 4.4 : sov ? G - 4.6 : y - 3.8;
  F.part({ mjuk: true }); F.cap(22, y - 0.6, hx - 1.6, hy + 0.8, 3.7, 2.9, SN.p); F.pxs(SN.s[1], 23, y - 2, 25, y);
  F.part({ shadow: false }); F.ell(hx - 3, hy - 3.6, 1.5, 1.4, SN.p); F.px(hx - 3, hy - 3.6, SN.s[2]); F.ell(hx + 2.4, hy - 3.8, 1.4, 1.3, SN.p); F.px(hx + 2.4, hy - 3.8, SN.s[2]);
  F.part(); F.ell(hx, hy, 4.1, 3.7, SN.p); F.part({ line: false }); F.ell(hx + 2.4, hy + 1.6, 2.3, 1.7, SN.l, { dl: 0.1 }); F.pxs(0xd88888, hx + 3, hy + 0.5, hx + 4, hy + 0.5); F.pxs(SN.s[1], hx - 1, hy - 3, hx + 1, hy - 3, hx - 3, hy - 1, hx - 3, hy + 1); F.px(hx + 3, hy + 2.4, SN.s[1]);
  const st = sov || f === 1; if (st) { oga(F, hx - 0.6, hy - 1, true); F.px(hx + 3, hy, INK); } else { F.pxs(INK, hx - 1, hy - 1, hx, hy - 1, hx, hy, hx + 3, hy - 1, hx + 3, hy); F.px(hx - 1, hy, 0x5ab8d8); } if (at) mat(F, 32, G, 'kott');
  // rosetterna: små ringar över rygg och sida, prickar på bog och lår
  const by = sov ? G - 5 : y, ro = (x, yy) => { if (!F.has(x, yy) || !F.has(x + 2, yy + 1)) return; F.pxs(0x6c5c60, x, yy, x + 1, yy - 1, x + 2, yy); F.pxs(0x8c7c7c, x, yy + 1, x + 2, yy + 1); F.px(x + 1, yy, 0xc8b4a4); };
  for (const [a, b] of [[9, -1], [13, -2], [17, -1], [21, -2], [11, 2], [15, 1.4], [19, 2]]) ro(a, Math.round(by + b));
  if (!sov) for (const [a, b] of [[10, 5], [12, 5], [22, 4], [24, 2]]) if (F.has(a, by + b)) F.px(a, Math.round(by + b), 0x6c5c60);
});

// ---------- lemur ----------
const LM = { p: ramp(0xa89c94), v: ramp(0xfff4e4), m: ramp(0x4a3c40) };
const lemur = djur(24, 25, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 3.4 : G - 6.6 + b;
  const B = { xb: 8.4, xf: 14.4, y: y + 1, r0: 1.7, r1: 1, RL: LM.p, hov: LM.m[2], steg: 2, djup: 1.8 };
  if (!sov) benPar(F, f, G, B, false);
  // den randiga svansen i en båge
  const w = f === 1 ? -1 : 0, S = sov ? [[6, G - 1.6, 1.5], [3, G - 1.6, 1.6], [2.4, G - 5, 1.5]] : [[6.4, y - 1, 1.3], [3.2, y - 3, 1.5], [2.6 + w, y - 8, 1.7], [5 + w, y - 12.4, 1.7], [8 + w, y - 12.4, 1.3]];
  F.part(); F.kedja(S, LM.v); pa(F, () => F.kedja(S.map((p) => [p[0], p[1], p[2] + 0.5]), LM.m), (x, yy) => (x < 7 && yy < y - 1 ? (Math.floor(yy) + (yy < y - 11 ? Math.floor(x) : 0)) % 4 < 2 : sov && x < 7 && (x + Math.floor(yy)) % 4 < 2));
  F.part(); F.kedja([[8, y, 3.2], [11, y + 0.2, 2.9], [14, y - 0.2, 3]], LM.p); F.cap(9, y + 2.6, 13, y + 2.6, 0.8, 0.8, LM.v, { dl: -0.2 });
  if (!sov) benPar(F, f, G, B, true); else { F.part(); F.cap(14, G - 0.6, 19, G - 0.4, 1, 0.9, LM.p); }
  const hx = 17.6, hy = at || sov ? G - 3.4 : y - 4;
  F.part({ shadow: false }); F.ell(hx - 2.4, hy - 3, 1.4, 1.6, LM.v); F.ell(hx + 2.2, hy - 3.2, 1.3, 1.5, LM.v);
  F.part(); F.ell(hx, hy, 3.5, 3.1, LM.p); pa(F, () => F.ell(hx + 0.8, hy + 0.4, 2.9, 2.4, LM.v, { dl: 0.1 })); pa(F, () => { F.ell(hx - 0.4, hy - 0.2, 1.3, 1.4, LM.m, { flat: 0.6 }); F.ell(hx + 2.8, hy - 0.2, 1, 1.4, LM.m, { flat: 0.6 }); });
  if (sov || f === 1) F.pxs(LM.v[2], hx - 1, hy, hx, hy, hx + 3, hy); else { F.pxs(0xf6a838, hx, hy, hx + 3, hy); F.pxs(INK, hx, hy - 1, hx + 3, hy - 1); } F.part({ line: false }); F.cap(hx + 1.8, hy + 1.4, hx + 3.4, hy + 1.7, 1, 0.8, LM.v); F.px(hx + 4, hy + 1.2, INK); F.px(hx + 3, hy + 1, INK);
  if (at) mat(F, 20, G, 'gras');
});

// ---------- papegoja ----------
const PA = { r: ramp(0xe04a40), b: ramp(0x3f78d0), g: ramp(0xf6c840), v: ramp(0xfff0e0), n: ramp(0x54464c) };
const papegoja = djur(19, 21, (F, f, G) => {
  const sov = f === 5, at = f === 4, flax = f === 6 || f === 7 || f === 1, b = f === 6 || f === 7 ? -2 : 0, y = G - 7.4 + b + (sov ? 1 : 0);
  F.part(); F.kedja([[6.4, y + 3.4, 1.7], [3, G - 0.8 + b, 0.9]], PA.b); F.line(6, y + 5, 3.6, G + b, PA.r, 0.1);
  for (const [x, l] of [[8, f === 7 ? 1 : 0], [11, f === 6 ? 1 : 0]]) { F.pxs(PA.n[2], x, G - l + (b ? -1 : 0), x + 1, G - l + (b ? -1 : 0)); F.px(x, G - 1 - l + (b ? -1 : 0), PA.n[1]); }
  F.part(); F.kedja([[8.4, y + 1.4, 3.6], [9.8, y - 2, 3.4]], PA.r);
  if (flax) { F.part(); const up = f === 7 ? -1 : 0; F.kedja([[7.4, y - 1.4, 2.2], [4, y - 4 + up, 1.9], [1.8, y - 6 + up, 1]], PA.b); F.kedja([[7.6, y - 2.4, 1.6], [4.6, y - 5 + up, 1.2]], PA.g); F.kedja([[8, y - 3, 1.4], [6, y - 5 + up, 0.9]], PA.r); }
  else { F.part(); F.cap(7.4, y - 1.4, 5.6, y + 3.4, 2.4, 1.3, PA.b); F.cap(7.6, y - 1.8, 6.4, y + 1, 2, 1.5, PA.g); F.ell(8, y - 2.4, 1.9, 1.4, PA.r, { dl: 0.1 }); }
  const hx = at ? 12 : 10.6, hy = at ? y - 3.4 : sov ? y - 4 : y - 6.4;
  F.part({ line: false }); F.ell(hx, hy, 3.3, 3.1, PA.r); F.part({ line: false }); pa(F, () => F.ell(hx + 1.6, hy + 0.2, 1.7, 1.8, PA.v, { dl: 0.15 }));
  F.part(); F.kedja([[hx + 3, hy - 0.2, 1.5], [hx + 4.4, hy + 1, 1.2], [hx + 4.2, hy + 2.4, 0.6]], ramp(0xf4e4c4)); F.px(hx + 3, hy + 2, PA.n[2]);
  if (sov || f === 1) F.pxs(INK, hx + 1, hy, hx + 2, hy); else { F.px(hx + 1, hy - 0.4, INK); F.px(hx + 1, hy + 0.6, INK); F.px(hx + 2, hy - 0.4, 0xf6c840); } if (at) mat(F, 15, G, 'gras');
});

// ---------- kasuar ----------
const KA = { p: ramp(0x54465c, 5, { dark: 0.36, lite: 0.26 }), h: ramp(0x3f86c8), r: ramp(0xe04a40), k: ramp(0xc8a070), b: ramp(0xa89884) };
const kasuar = djur(25, 34, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 5 : G - 13 + b, g = gait(f);
  const lem = (x, fx, lyft, dl) => { F.part({ shadow: false }); const ky = (y + G) / 2 + 1.6; F.cap(x, y + 3, x - 0.8, ky, 1.9, 1, KA.p, { dl }); F.cap(x - 0.8, ky, fx, G - 1 - lyft, 0.9, 0.8, KA.b, { dl }); F.pxs(KA.b[dl ? 3 : 2], fx, G - lyft, fx + 1, G - lyft, fx + 2, G - lyft); };
  if (!sov) { lem(11.6, 11.4 - g * 2.4, f === 7 ? 3 : 0, -0.5); lem(8.6, 8.4 + g * 2.4, f === 6 ? 3 : 0, 0); }
  // kroppen: en rund svart fjäderboll med hängande tofsar
  F.part(); F.kedja([[4.6, y + 1.6, 2.8], [8.6, y - 0.6, 5.2], [13, y, 4.4]], KA.p);
  F.kedja([[3.6, y + 2, 1.6], [1.8, y + 4.4 + (f === 1 ? -1 : 0), 0.8]], KA.p);
  F.pxs(KA.p[1], 6, y - 3, 7, y - 3, 10, y - 3, 5, y - 1, 9, y - 1, 12, y - 1); F.pxs(KA.p[3], 5, y + 2, 5, y + 3, 8, y + 2, 8, y + 3, 11, y + 2, 11, y + 3);
  let hx, hy, N;
  if (at) { hx = 19; hy = G - 5; N = [[14.6, y - 1.4, 2.6], [17.8, y - 1, 1.7], [18.8, G - 7, 1.4]]; }
  else if (sov) { hx = 17.4; hy = y - 4; N = [[14.4, y - 1, 2.4], [17, y - 2, 1.7]]; }
  else { hx = 17.6; hy = y - 11.4; N = [[14.2, y - 2, 2.7], [16, y - 5.4, 1.7], [16.6, y - 9, 1.4]]; }
  F.part({ shadow: false }); F.kedja(N, KA.h);
  if (!sov) { const [nx, ny] = N[1]; F.pxs(KA.r[1], nx - 1, ny - 1, nx - 1, ny); F.part({ shadow: false }); F.cap(nx + 1.6, ny + 0.4, nx + 1.8, ny + 2.6, 0.8, 0.9, KA.r); }
  // hjälmen, huvudet och näbben
  F.part(); F.kedja([[hx - 0.4, hy - 2, 1.7], [hx - 1, hy - 4.6, 1.2]], KA.k);
  F.part({ line: false }); F.ell(hx, hy, 2.5, 2.1, KA.h);
  F.part(); if (at) F.kedja([[hx + 1.4, hy + 1.8, 1], [hx + 2, hy + 3.6, 0.6]], KA.b); else F.kedja([[hx + 2.6, hy + 0.4, 1], [hx + 4.8, hy + 1, 0.6]], KA.b);
  oga(F, hx - 0.4, hy - 1, sov || f === 1, { b: 1, h: 2 });
  if (at) mat(F, 22, G, 'gras');
});

// ---------- okapi ----------
const OK = { p: ramp(0x7c3e30, 5, { lite: 0.38 }), v: ramp(0xfff0dc), m: ramp(0x4c2c2c), a: ramp(0xd0a888) };
const okapi = djur(31, 34, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), y = sov ? G - 5 : G - 14 + b;
  const B = { xb: 7, xf: 18, y: y + 2.6, r0: 2.3, r0b: 2.8, r1: 1.2, RL: OK.v, hov: OK.m[2], hh: 2, steg: 2.6 };
  const ran = (dl) => { F.part({ line: false, shadow: false }); F.clip = (x, yy) => F.has(x, yy) && yy > y + 3 && yy < y + 9 && (yy - Math.round(y)) % 2 === 0 && (x < 13 || yy > y + 5); F.rect(2, y + 3, 22, 7, OK.p, { l: 0.1 + dl, bev: 0 }); F.clip = null; };
  if (!sov) { benPar(F, f, G, B, false); ran(-0.4); }
  F.part(); F.kedja([[3.4, y - 1, 0.9], [f === 1 ? 1 : 2, y + 4.6, 0.8]], OK.p); F.px(f === 1 ? 1 : 2, y + 6, OK.m[2]);
  F.part(); F.kedja([[7.2, y + 0.4, 4.7], [12.4, y + 0.4, 4.5], [17.8, y - 0.8, 4.8]], OK.p);
  if (sov) { F.part(); F.cap(16, G - 1, 23, G - 0.6, 1.4, 1.1, OK.v); F.part(); F.ell(7, G - 2, 3.6, 2.2, OK.v); F.pxs(OK.p[2], 5, G - 3, 6, G - 3, 7, G - 3, 8, G - 3, 5, G - 1, 6, G - 1, 7, G - 1, 8, G - 1); } else { benPar(F, f, G, B, true); ran(0); }
  const hx = at ? 24 : 23, hy = at ? G - 5.4 : sov ? G - 14.6 : y - 10.4, a = at ? 1.05 : 0.38, L = lokal(hx, hy, a);
  F.part(); F.cap(18.2, y - 1.8, hx - 0.8, hy + 1, 3.6, 2.1, OK.p);
  F.part({ shadow: false }); F.cap(...L(-1.8, -1.2), ...L(-4, f === 1 ? -2 : -4), 1.4, 0.9, OK.p); F.px(...L(-2.6, -2.2), OK.a[1]); F.part({ shadow: false }); F.line(...L(0, -2), ...L(-0.8, -4.6), OK.a, 0.4); F.px(...L(-1, -5), OK.m[2]);
  F.part(); F.cap(...L(-0.4, 0), ...L(4, 0.6), 2.4, 1.6, OK.a); pa(F, () => F.cap(...L(-1, -2), ...L(1.6, -1.8), 1.1, 0.7, OK.p)); F.part({ line: false }); F.ell(...L(4.8, 0.8), 1.5, 1.4, OK.m); oga(F, ...L(0.3, -1), sov || f === 1);
  if (at) mat(F, 27, G, 'gras');
});

// ---------- guldpåfågel ----------
const GP = { g: ramp(0xf0b838), t: ramp(0x38b0b0), m: ramp(0xb87428), b: ramp(0x3a78c8) };
const guldpafagel = djur(36, 32, (F, f, G) => {
  const sov = f === 5, at = f === 4, b = gupp(f), g = gait(f), sol = f === 1, bx = sol ? 18 : 22, y = sov ? G - 3.6 : G - 7.6 + b;
  if (sol) {   // stjärten utslagen i en solfjäder
    const cx = 17, cy = G - 6; F.part(); F.ell(cx, cy - 4, 14.6, 14.6, GP.g, { flat: 0.6 });
    F.clip = (x, yy) => F.has(x, yy); for (let i = -6; i <= 6; i++) { const a = -Math.PI / 2 + i * 0.25; F.line(cx, cy, cx + Math.cos(a) * 18, cy - 2 + Math.sin(a) * 18, GP.m, 0.2); }
    F.clip = null; for (const [r, n, o] of [[11.4, 6, 0], [7.6, 4, 0.12]]) for (let i = -n; i <= n; i++) { const a = -Math.PI / 2 + (i * 1.5) / n + o * 0, x = Math.round(cx + Math.cos(a) * r), yy = Math.round(cy - 4 + Math.sin(a) * r); if (yy > G - 2) continue; F.pxs(GP.t[1], x, yy, x + 1, yy, x, yy + 1, x + 1, yy + 1); F.px(x, yy, GP.b[2]); F.px(x + 1, yy + 1, GP.g[0]); }
  } else {   // släpet bakåt
    F.part(); F.kedja([[bx - 3, y, 3], [bx - 11, y + 1.6 + g * 0.5, 3.3], [3.4, G - 2.2 - Math.abs(g) * 0.6, 2.4]], GP.g, { f: (x, yy) => ((x + yy * 2) % 4 === 0 ? -0.35 : 0) });
    for (const [x, d] of [[4, 0], [8, -1], [8, 2], [12, 0], [15, -2], [16, 1]]) { const yy = Math.round(G - 2.4 + ((x - 3.4) / (bx - 6.4)) * (y - G + 2.4)) + d; if (F.has(x, yy)) { F.pxs(GP.t[1], x, yy, x + 1, yy); F.px(x, yy + 1, GP.t[2]); F.px(x + 1, yy - 1, GP.b[2]); } }
  }
  if (!sov) for (const [x, s, l] of [[bx + 1, -1, f === 7 ? 1 : 0], [bx - 1, 1, f === 6 ? 1 : 0]]) { F.part({ shadow: false }); F.line(x, y + 3, x + g * s, G - l, GP.m, 0.2); F.pxs(GP.m[2], x + g * s + 1, G - l, x + g * s + 2, G - l); }
  F.part(); F.ell(bx, y, 4.6, 3.8, GP.g, { rot: -0.2 }); F.part(); F.ell(bx - 1.4, y, 3, 2.2, GP.m, { rot: 0.2, dl: 0.15 });
  const hx = at ? bx + 7.4 : bx + 4.6, hy = at ? G - 3 : sov ? y - 5 : y - 10;
  F.part({ line: false }); F.kedja(at ? [[bx + 3, y - 1, 2.6], [bx + 6, y - 1, 1.8], [hx, hy, 1.7]] : [[bx + 2.6, y - 1, 2.8], [bx + 3.8, (y + hy) / 2, 1.9], [hx, hy, 1.8]], GP.t);
  F.part(); F.ell(hx, hy, 2.2, 2, GP.t); F.part({ shadow: false }); F.pxs(0xf6e0a0, hx + 2.4, hy + 0.2, hx + 3.4, hy + 0.6); oga(F, hx + 0.2, hy - 0.8, sov || f === 1, { b: 1 });
  for (const [dx, dy] of [[-2, -4], [0, -5], [2, -4]]) { F.px(hx + dx * 0.5, hy - 3, GP.m[1]); F.px(hx + dx, hy + dy, GP.g[1]); F.px(hx + dx, hy + dy - 1, GP.t[0]); } if (at) mat(F, 31, G, 'gras');
});

// ---------- krokodil ----------
const KR = { p: ramp(0x78984a), l: ramp(0xe4dca0), m: 0x44602c };
const krokodil = djur(42, 16, (F, f, G) => {
  const sov = f === 5, at = f === 4, gap = f === 1 || at, g = gait(f), y = sov ? G - 2.8 : G - 4.6 + (gupp(f) ? -0.6 : 0);
  const lem = (x, d, dl, l) => { F.part({ shadow: false }); F.kedja([[x, y + 1, 1.7], [x - 1 + d * 0.4, y + 2.6, 1.3], [x + 0.6 + d, G - l, 1]], KR.p, { dl }); F.pxs(KR.l[1], x + 2 + d, G - l); };
  if (!sov) { lem(16, g * 2, -0.5, 0); lem(26, -g * 2, -0.5, 0); }
  const sk = (x, yy) => (yy < y - 1 && (x + (yy & 1)) % 3 === 0 ? -0.35 : 0);
  F.part(); F.kedja([[13, y, 2.8], [7, y + 1 + g * 0.6, 2], [1.8, G - 1 - (f === 1 ? 1 : 0) - g * 0.6, 0.8]], KR.p, { f: sk }); F.part({ line: false }); F.kedja([[13, y, 3.2], [19, y, 3.7], [26, y, 3.2]], KR.p, { f: sk }); F.cap(13, y + 3, 27, y + 3, 0.9, 0.9, KR.l, { dl: -0.2 });
  for (let x = 4; x < 28; x += 3) { let yy = 0; while (yy < 16 && !F.has(x, yy)) yy++; F.px(x, yy - 1, KR.p[1]); F.px(x + 1, yy, KR.m); }   // ryggtaggar
  if (!sov) { lem(13.6, -g * 2, 0, f === 6 ? 1 : 0); lem(24.6, g * 2, 0, f === 7 ? 1 : 0); } else { F.part(); F.cap(24, G - 0.5, 28, G, 1, 0.8, KR.p); }
  const hx = 31, hy = sov ? G - 2.6 : y - 0.6;
  if (gap) { F.part({ shadow: false }); F.cap(hx, hy + 2, hx + 7.6, hy + 2.6, 1.3, 0.8, KR.l); F.line(hx + 1, hy + 1, hx + 7, hy + 1, ramp(0xe07868), 0.3); }
  F.part({ line: false }); F.cap(27, y, hx, hy, 3, 2.4, KR.p); F.part(); F.cap(hx + 0.6, hy + (gap ? -1 : 0), hx + 8, hy + (gap ? -2.4 : 0.8), 2, 1.1, KR.p); if (!gap) F.cap(hx + 1, hy + 2.2, hx + 8, hy + 2.2, 0.7, 0.6, KR.l, { dl: -0.1 });
  for (let x = hx + 2; x <= hx + 8; x += 2) F.px(x, hy + (gap ? 0.4 - (x - hx) * 0.12 : 1.6), GL); F.px(hx + 8.6, hy + (gap ? -3.4 : -0.4), KR.m);
  F.part(); F.ell(hx + 0.4, hy - 2.2 + (gap ? -0.8 : 0), 1.4, 1.2, KR.p); if (sov) F.pxs(KR.m, hx, hy - 2, hx + 1, hy - 2); else { F.px(hx + 1, hy - 2.4 + (gap ? -0.8 : 0), INK); F.px(hx, hy - 2.4 + (gap ? -0.8 : 0), 0xf6d050); }
});

// ---------- sköldpadda ----------
const SK = { s: ramp(0x8a9048), m: 0x54582c, k: ramp(0xb8a070), r: ramp(0xdcc07c) };
const skoldpadda = djur(23, 15, (F, f, G) => {
  const sov = f === 5, at = f === 4, g = gait(f), b = gupp(f), y = (sov ? G - 3 : G - 4.4) + b * 0.6;
  const lem = (x, d, l, dl) => { F.part({ shadow: false }); F.cap(x, y + 1.4, x + d, G - l - 0.4, 1.6, 1.2, SK.k, { dl }); };
  if (!sov) { lem(7.4, g * 1.4, 0, -0.5); lem(14.6, -g * 1.4, 0, -0.5); F.part(); F.cap(3, y + 2, 1.4, y + 3 - (f === 1 ? 1 : 0), 0.9, 0.5, SK.k); }
  const hx = at ? 18.6 : 18.4, hy = at ? G - 1.8 : y - 1.4 - (f === 1 ? 1 : 0);
  if (!sov) { F.part(); F.cap(14, y + 1, hx - 0.8, hy + 0.6, 1.8, 1.4, SK.k); F.ell(hx, hy, 2.2, 1.9, SK.k); oga(F, hx + 0.4, hy - 0.8, f === 1); F.px(hx + 2, hy + 1, SK.k[3]); } else { F.part(); F.ell(16.4, G - 1.4, 1.4, 1.2, SK.k); F.px(17, G - 2, INK); }
  if (!sov) { lem(5.2, -g * 1.4, f === 6 ? 1 : 0, 0); lem(12.6, g * 1.4, f === 7 ? 1 : 0, 0); }
  // skalet: en kupol med plattor och ljus kant
  F.part(); F.clip = (x, yy) => yy <= y + 1.6; F.ell(9.4, y + 1, 7.4, 6, SK.s); F.clip = null;
  for (const [x, yy] of [[9, y - 4], [6, y - 2], [12, y - 2], [9, y - 1], [4, y], [14, y]]) { for (const [dx, dy] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) if (F.has(x + dx * 2, yy + dy)) F.px(x + dx * 2, yy + dy, SK.m); if (F.has(x, yy)) { F.px(x, yy, SK.s[0]); F.px(x - 1, yy, SK.s[0]); } }
  F.part({ line: false }); F.cap(2.8, y + 2, 16, y + 2, 0.9, 0.9, SK.r); if (at) mat(F, 19, G, 'gras');
});

// ---------- säl, sjölejon ----------
const SA = { p: ramp(0xa8a09c), s: 0x847a7c, l: ramp(0xdcd0c0) }, SJ = { p: ramp(0x90603f), l: ramp(0xc89468) };
const sal = djur(29, 17, (F, f, G) => {
  const sov = f === 5, at = f === 4, g = gait(f), h = f === 6 || f === 7 ? 1 : 0, y = G - 4 - h * 0.6;
  F.part(); F.cap(4.6, G - 1.8, 1.6, G - 3.6 - (f === 1 ? 1 : 0), 1.1, 0.8, SA.p); F.part(); F.cap(4.6, G - 1.4, 1.4, G - 0.8, 1.1, 0.8, SA.p);
  F.part(); F.kedja([[5.6, G - 2, 2], [11, y + 0.4, 4.1], [17, y, 4.2]], SA.p); F.cap(9, G - 0.8, 18, G - 0.6, 1, 1, SA.l, { dl: -0.2 }); for (const [x, yy] of [[8, y - 1], [11, y - 2], [10, y + 1], [14, y - 1], [16, y - 3]]) if (F.has(x, yy)) F.pxs(SA.s, x, yy, x + 1, yy);
  const hx = 22, hy = sov || at ? G - 3.4 : y - 4 - (f === 1 ? 0.6 : 0);
  F.part({ line: false }); F.cap(17.4, y - 0.4, hx - 0.8, hy + 0.8, 3.9, 2.8, SA.p); F.ell(hx, hy, 3.3, 3, SA.p); F.part(); F.ell(hx + 2.4, hy + 1.2, 1.9, 1.5, SA.l); F.pxs(INK, hx + 3, hy + 0.2, hx + 4, hy + 0.2);
  oga(F, hx + 0.2, hy - 1.4, sov || f === 1, { h: 2 }); F.px(hx - 1.4, hy + 0.2, SA.s); F.part(); F.cap(15, G - 1.6, 17.4 + g * 1.4, G - 0.2, 1.4, 0.9, SA.p, { dl: -0.1 }); if (at) mat(F, 25, G, 'fisk');
});
const sjolejon = djur(29, 22, (F, f, G) => {
  const sov = f === 5, at = f === 4, g = gait(f), b = f === 6 || f === 7 ? -1 : 0;
  F.part(); F.cap(4.8, G - 1.6, 1.4, G - 0.6 - (f === 1 ? 1.6 : 0), 1.3, 0.8, SJ.p, { dl: -0.2 });
  if (sov) { F.part(); F.kedja([[6, G - 2.4, 2.2], [12, G - 3.6, 3.8], [18, G - 3, 3.4], [22, G - 2.6, 2.6]], SJ.p); F.part(); F.cap(16, G - 1.4, 12, G - 0.2, 1.4, 0.9, SJ.p); F.part(); F.cap(23.4, G - 2.4, 25.6, G - 1.6, 1.5, 1.1, SJ.l); F.px(27, G - 2, INK); oga(F, 22, G - 4, true); return; }
  F.part({ shadow: false }); F.kedja([[16, G - 5, 1.7], [18 - g, G - 0.8, 1.2], [20.6 - g, G - 0.3, 0.8]], SJ.p, { dl: -0.4 });
  F.part(); F.kedja([[6, G - 2.4, 2.4], [11, G - 4 + b * 0.5, 4], [15.6, G - 7 + b, 4.2]], SJ.p);
  const hx = at ? 23 : 20.4, hy = at ? G - 6 : G - 15 + b, L = lokal(hx, hy, at ? 0.7 : f === 1 ? -0.5 : -0.15);
  F.part({ line: false }); F.cap(16, G - 8 + b, hx - 0.4, hy + 0.8, 3.5, 2.4, SJ.p); F.cap(18.4, G - 6 + b, hx + 0.8, hy + 2.6, 1.5, 1.1, SJ.l, { dl: -0.2 });
  F.part({ line: false }); F.ell(...L(0, 0), 2.7, 2.4, SJ.p); F.part(); F.cap(...L(2, 0.5), ...L(3.8, 0.7), 1.6, 1.2, SJ.l); F.px(...L(5, 0), INK); F.px(...L(4.4, -0.4), INK); F.px(...L(-1.8, 0), SJ.p[4]); oga(F, ...L(0.2, -1.2), f === 1);
  F.part(); F.kedja([[13.6, G - 5 + b, 1.9], [13.4 + g, G - 0.8, 1.3], [16 + g, G - 0.2, 0.8]], SJ.p); if (at) mat(F, 25, G, 'fisk');
});

// ---------- delfin (i vattnet: skum runt magen) ----------
const DE = { p: ramp(0x5484b4, 5, { cool: 250, lite: 0.45 }), l: ramp(0xf0f0ec) };
const delfin = djur(35, 20, (F, f, G) => {
  const sov = f === 5, at = f === 4, hopp = f === 6 || f === 7 ? 3 : f === 1 ? 2 : 0, g = gait(f), y = G - 6 - hopp + (sov ? 2 : 0), r = hopp ? -0.12 : 0.05;
  const L = lokal(16, y, r), ly = f === 2 ? 1 : 0;
  F.part(); F.kedja([[...L(-8, 0.6), 1.8], [...L(-12, 1 - hopp * 0.4 + g), 1]], DE.p); F.part(); F.cap(...L(-12, 1 - hopp * 0.4 + g), ...L(-15, -1.4 - hopp * 0.4 + g), 1, 0.7, DE.p); F.part(); F.cap(...L(-12, 1 - hopp * 0.4 + g), ...L(-14.4, 3 - hopp * 0.4 + g), 1, 0.7, DE.p);
  F.part({ shadow: false }); F.kedja([[...L(-1, -3), 1.6], [...L(-3.2, -6.4), 0.7]], DE.p);
  F.part({ line: false }); F.kedja([[...L(-8.6, 0.6), 2], [...L(-3, 0), 3.8], [...L(4, 0), 4], [...L(8.6, 0.2), 3.2]], DE.p); F.kedja([[...L(-5, 2.6), 1], [...L(3, 2.8), 1.6], [...L(8.6, 2), 1.3]], DE.l, { dl: -0.1 });
  F.part(); F.cap(...L(11, 0.9), ...L(15 + 0.6, 1.4 + (at ? 0.6 : 0)), 1.3, 0.8, DE.p); F.line(...L(11, 2), ...L(15, 2.4), DE.l, 0.5); oga(F, ...L(8.6, -1), sov || f === 1); F.px(...L(10.4, 1.4), DE.p[3]);
  F.part(); F.cap(...L(3, 2.6), ...L(0.6, 6), 1.4, 0.8, DE.p, { dl: -0.1 });
  // skum
  F.part({ line: false, shadow: false }); const V = PAL.vatten; for (let x = 4; x < 31; x++) { const d = Math.abs(x - 16) / 14, k = A.hash(x, f, 3); if (d > 1 || (hopp > 2 && (x < 9 || x > 23) && k < 0.5)) continue; F.px(x, G - (k > 0.5 && d < 0.8 ? 1 : 0), k > 0.35 ? 0xe8f8fc : V[0]); if (k > 0.7) F.px(x, G, V[0]); }
  if (hopp) F.pxs(0xe8f8fc, 7, G - 3, 25, G - 4, 27, G - 2); if (at) mat(F, 32 - 2, G - 6, 'fisk');
});

export const DJUR_2 = { rodpanda, uggla, pingvin, varg, sal, sjolejon, delfin, krokodil, skoldpadda, lemur, papegoja, kasuar, isbjorn, panda, gorilla, tiger, snoleopard, okapi, guldpafagel };

// ---------- äggen: 10×12, ruta 0 helt, ruta 1 med en spricka (menus.js aggKlacks ritar fler sprickor ovanpå) ----------
import { Form } from './djurkit.js';
const agg = (bas, prick, form = 0) => ({ w: 10, h: 12, ram: 2, rita(P, f) {
  const F = Form(10, 12), R = ramp(bas, 5, { dark: 0.36 });
  F.part(); F.clip = (x, y) => y > 0 && y < 11; F.ell(4.5, 6.4, 3.6 + form * 0.2, 4, R); F.ell(4.5, 4.6, 2.8 + form * 0.3, 3.6, R, { dl: 0.06 }); F.clip = null;
  prick.forEach(([x, y, c, b]) => { for (let i = 0; i < (b || 1); i++) if (F.has(x + i, y)) F.px(x + i, y, c); });
  F.pxs(GL, 3, 3, 3, 4, 4, 2);
  if (f) { [[1, 5], [2, 6], [3, 5], [4, 6], [5, 5], [6, 6], [7, 5], [8, 6]].forEach(([x, y]) => { if (F.has(x, y)) { F.px(x, y, 0x6c4a3c); if (F.has(x, y + 1)) F.px(x, y + 1, GL); } }); F.px(5, 7, 0x6c4a3c); F.px(6, 8, 0x6c4a3c); }
  F.bake({ into: P });
} });
export const AGG = {
  anka: agg(0xe4e8c8, [[6, 8, 0xc8cca4]]),
  flamingo: agg(0xfce4e0, [[6, 7, 0xf0b8b8, 2], [3, 8, 0xf0b8b8]]),
  pingvin: agg(0xece8e4, [[5, 4, 0xb8b4bc], [3, 7, 0xb8b4bc, 2], [6, 9, 0xb8b4bc]]),
  skoldpadda: agg(0xf4ecd0, [[4, 8, 0xd8c898, 2]], 1),
  uggla: agg(0xf6e8d0, [[5, 4, 0xb8885c], [3, 7, 0xb8885c], [6, 7, 0xb8885c, 2], [5, 9, 0xb8885c]], 1),
  krokodil: agg(0xe0e4c0, [[3, 7, 0x9cac6c, 2], [6, 5, 0x9cac6c], [5, 9, 0x9cac6c]]),
  papegoja: agg(0xfcd8cc, [[5, 4, 0xe8604c, 2], [3, 7, 0x5a90dc], [6, 8, 0xf6c840], [4, 9, 0xe8604c]]),
  kasuar: agg(0x9ccc8c, [[5, 4, 0x5c9c6c, 2], [2, 7, 0x5c9c6c], [6, 7, 0x5c9c6c, 2], [4, 9, 0x5c9c6c]], 1),
  guldpafagel: agg(0xf6c848, [[5, 4, 0x38b0b0, 2], [2, 7, 0x38b0b0, 2], [6, 7, 0x3a78c8], [4, 9, 0x38b0b0]]),
  komodo: agg(0xe0d0a8, [[3, 5, 0x9c8c5c], [5, 7, 0x9c8c5c, 2], [2, 8, 0x9c8c5c], [6, 9, 0x9c8c5c]]),
};
