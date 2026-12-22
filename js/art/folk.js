// js/art/folk.js – besökare, barn, djurskötare och städare (omritade 22 dec 2026, Drömgården-stilen).
// w 18, h 25, ram 12 = riktning × 4 + ruta (0 ner, 1 upp, 2 höger; ruta 0 står, 1 steg A, 2 benen passerar, 3 steg B).
// Fötterna står på rad 23. Kroppen är 8 bred och centrerad på x 8,5. gfx.js lägger konturen, renderaren markskuggan.
const A = window.ARK, mix = A.mix;
const r4 = (b, l = 0.32, d = 0.3) => [mix(b, 0xfff0c8, l), b, mix(b, 0x502848, d), mix(b, 0x38182c, d + 0.26)];
const HUD = [r4(0xf8cca4, 0.35, 0.26), r4(0xe8b080, 0.32, 0.28), r4(0xc48858, 0.3, 0.3), r4(0x96623e, 0.28, 0.32), r4(0x744a34, 0.26, 0.34)];
const K = { rod: r4(0xdc5044), rosa: r4(0xf08c9c), gul: r4(0xf4c848), orange: r4(0xee8c38), bla: r4(0x4c88d4), jeans: r4(0x4870b4), marin: r4(0x485890), lila: r4(0x9c68c8), gron: r4(0x74b444), skog: r4(0x58903c), sand: r4(0xdcbc7c), vit: r4(0xf4e8d4, 0.7, 0.22), brun: r4(0x98603a), mint: r4(0x64bca4), halm: r4(0xecd088), plat: r4(0xa8a4a0), svart: r4(0x54424a) };
const HAR = { brun: r4(0x7c4a2c), blond: r4(0xecc058), svart: r4(0x40303a, 0.22), rod: r4(0xd06830), gra: r4(0xd8ccbc, 0.5), kastanj: r4(0x984e2c) };
const OGA = 0x38202a;

function figur(P, f, o) {
  const dir = f >> 2, ruta = f & 3, barn = !!o.barn, G = 23, R = (x, y, w, h, c) => { if (w > 0 && h > 0) P.rect(x, y, w, h, c); }, X = (x, y, c) => P.px(x, y, c);
  const ben = barn ? 4 : 6, kropp = barn ? 5 : 7, steg = ruta === 1 ? 1 : ruta === 3 ? -1 : 0, ned = steg ? 1 : 0;
  const kt = G - ben - kropp + 1 + ned, ht = kt - 8, hud = HUD[o.hud], H = o.har, T = o.troja, B = o.byxa, S = o.sko, sida = dir === 2, rygg = dir === 1, kj = o.kjol;
  const bt = kt + kropp;                                   // benens överkant
  // ---------- ben ----------
  const ettBen = (x, lyft, dx, mork) => { const t = bt - 1, b = G - 1 - lyft, F = o.shorts || kj ? hud : B, k = mork ? 1 : 0; for (let y = t; y <= b; y++) { const u = Math.round(dx * (y - t) / Math.max(1, b - t)), hy = o.shorts && y < t + 2 ? B : F; X(x + u, y, hy[k]); X(x + 1 + u, y, hy[k + 1]); if (!barn && !sida) X(x + 2 + u, y, hy[Math.min(3, k + 1)]); } const w = sida ? 4 : barn ? 2 : 3; R(x + dx, b, w, 2, S[1 + k]); R(x + dx, b, w - 1, 1, S[k]); };
  if (sida) { ettBen(8, steg > 0 ? 1 : 0, -2 * steg, true); ettBen(7, steg < 0 ? 1 : 0, 2 * steg, false); }
  else { const a = barn ? 6 : 5; ettBen(a, steg > 0 ? 2 : 0, 0, false); ettBen(barn ? 9 : 9, steg < 0 ? 2 : 0, 0, !barn && false); }
  // ---------- armar bakom ----------
  const L = o.kortarm ? 2 : 9, arm = (x, dx, dy, k) => { const n = barn ? 4 : 6; for (let i = 0; i < n; i++) { const u = Math.round(dx * i / n), F = i >= n - 1 || i >= L ? hud : T; X(x + u, kt + 1 + i + dy, F[k]); X(x + 1 + u, kt + 1 + i + dy, F[Math.min(3, k + 1)]); } };
  if (sida) arm(8, 3 * steg, 0, 1);
  // ---------- kropp ----------
  const x0 = sida ? 6 : 5, w = sida ? 6 : 8;
  for (let j = 0; j < kropp; j++) { const F = kj && j >= kropp - (barn ? 2 : 3) ? kj : !kj && j >= kropp - 1 ? B : T, ut = kj && j >= kropp - 2 ? 1 : 0; for (let i = -ut; i < w + ut; i++) { let c = i < 2 - ut ? F[0] : i >= w - 2 ? F[2] : F[1]; if (j === 0) c = mix(c, F[2], 0.35); if (kj && F === kj && (i + 9) % 3 === 0) c = F[2]; if (o.rand && F === T && j % 2 === 1) c = i >= w - 2 ? o.rand[2] : o.rand[1]; X(x0 + i, kt + j, c); } }
  if (kj && !barn) { R(x0 - 1, bt, w + 2, 1, kj[2]); }
  if (o.balte) { R(x0, bt - 2, w, 1, K.brun[2]); if (!rygg) X(x0 + (w >> 1), bt - 2, K.gul[0]); }
  if (o.overall) { const V = o.overall; if (sida) { R(x0 + 1, kt + 2, w - 1, kropp - 2, V[1]); R(x0 + 1, kt + 2, 1, kropp - 2, V[0]); R(x0 + w - 1, kt + 3, 1, kropp - 3, V[2]); X(x0 + 2, kt, V[1]); X(x0 + 2, kt + 1, V[1]); } else { R(x0 + 1, kt + (rygg ? 3 : 2), w - 2, kropp - (rygg ? 3 : 2), V[1]); R(x0 + 1, kt + 3, 1, kropp - 3, V[0]); R(x0 + w - 2, kt + 3, 1, kropp - 3, V[2]); R(x0, bt - 2, w, 2, V[1]); R(x0 + w - 1, bt - 2, 1, 2, V[2]); for (const q of [1, w - 2]) R(x0 + q, kt, 1, 3, V[1]); if (!rygg) { R(x0 + 3, kt + 3, 2, 2, V[2]); X(x0 + 1, kt + 2, K.gul[0]); X(x0 + w - 2, kt + 2, K.gul[1]); } } }
  if (!rygg && !sida && !o.overall && !o.rand && !barn) { X(8, kt, hud[1]); X(9, kt, hud[2]); if (o.krage) { X(7, kt, o.krage[0]); X(10, kt, o.krage[1]); X(8, kt + 1, o.krage[1]); X(9, kt + 1, o.krage[2]); } }
  // ---------- armar framför ----------
  if (sida) arm(7, -3 * steg, 0, 0); else { const n = barn ? 4 : 6; for (const [x, s] of [[3, steg], [13, -steg]]) for (let i = 0; i < n; i++) { const F = i >= n - 1 || i >= L ? hud : T, k = x === 3 ? 0 : 1; X(x, kt + 1 + i - (s > 0 ? 1 : 0), F[k]); X(x + 1, kt + 1 + i - (s > 0 ? 1 : 0), F[k + 1]); } }
  // ---------- det man bär på kroppen ----------
  if (o.ryggsack) { const V = o.ryggsack; if (rygg) { R(5, kt, 8, 6, V[1]); R(5, kt, 8, 1, V[0]); R(5, kt, 1, 6, V[0]); R(12, kt + 1, 1, 5, V[2]); R(6, kt + 3, 6, 1, V[3]); X(8, kt + 4, K.gul[0]); X(9, kt + 4, K.gul[1]); } else if (sida) { R(3, kt, 4, 6, V[1]); R(3, kt, 4, 1, V[0]); R(3, kt + 1, 1, 4, V[0]); R(3, kt + 5, 4, 1, V[3]); } else { R(6, kt, 1, 5, V[1]); R(11, kt, 1, 5, V[2]); } }
  if (o.kamera && !rygg) { const cx = sida ? 11 : 7; X(cx, kt, K.brun[2]); X(cx + (sida ? 0 : 3), kt, K.brun[2]); R(cx, kt + 2, sida ? 2 : 4, 3, K.svart[2]); R(cx, kt + 2, sida ? 2 : 4, 1, K.svart[0]); X(cx + 1, kt + 3, 0xb8e4f0); }
  // ---------- huvud: 8 × 8 ----------
  const hx = sida ? 6 : 5, h = ht;
  R(hx + 1, h, 6, 8, hud[1]); R(hx, h + 1, 8, 6, hud[1]); R(hx, h + 3, 1, 3, hud[0]); R(hx + 1, h + 3, 2, 1, hud[0]); R(hx + 7, h + 2, 1, 5, hud[2]); R(hx + 1, h + 7, 6, 1, hud[2]);
  if (!rygg) {
    if (sida) { X(hx + 8, h + 5, hud[1]); X(hx + 5, h + 4, OGA); X(hx + 5, h + 5, OGA); X(hx + 4, h + 6, mix(hud[1], 0xf06070, 0.45)); X(hx + 6, h + 7, hud[3]); X(hx + 2, h + 5, hud[2]); if (o.skagg) { R(hx + 3, h + 6, 5, 2, H[1]); X(hx + 6, h + 6, hud[3]); } if (o.glas) { R(hx + 4, h + 4, 3, 2, 0x3c5878); X(hx + 5, h + 4, 0xa8d8f0); } }
    else { for (const e of [1, 5]) { X(hx + e + (e === 1 ? 1 : 0), h + 4, OGA); X(hx + e + (e === 1 ? 1 : 0), h + 5, OGA); } X(hx + 1, h + 6, mix(hud[1], 0xf06070, 0.45)); X(hx + 6, h + 6, mix(hud[1], 0xf06070, 0.45)); X(hx + 3, h + 6, hud[3]); X(hx + 4, h + 6, hud[3]); if (o.skagg) { R(hx, h + 6, 8, 2, H[1]); R(hx + 1, h + 7, 6, 1, H[2]); X(hx + 3, h + 6, hud[3]); X(hx + 4, h + 6, hud[3]); } if (o.glas) { for (const e of [1, 5]) { R(hx + e, h + 4, 2, 2, 0x3c5878); X(hx + e, h + 4, 0xa8d8f0); } X(hx + 3, h + 4, 0x3c5878); X(hx + 4, h + 4, 0x3c5878); } }
  }
  // ---------- hår ----------
  const snagg = o.frisyr === 'snagg', lock = o.frisyr === 'lockig', topp = snagg ? 0 : -1;
  for (let j = topp; j < (rygg ? (snagg ? 5 : 7) : 3); j++) for (let i = 0; i < 8; i++) {
    if ((j === topp || (rygg && j === 6)) && (i === 0 || i === 7)) continue;
    if (!rygg && j === 2) { if (snagg && !(i === 0 || i === 7)) continue; if (!sida && [3, 4].includes(i) && !lock) continue; if (sida && i > 5) continue; }
    let c = i < 2 ? H[1] : i > 5 ? H[2] : H[1]; if (j <= 0 && i > 1 && i < 5) c = H[0]; if (rygg && j > 1 && i % 3 === 2) c = H[2]; if (rygg && j === 6) c = H[2]; X(hx + i, h + j, c);
  }
  if (!rygg && !snagg) { if (sida) { R(hx, h + 2, 3, o.frisyr === 'kort' ? 3 : 5, H[1]); R(hx, h + 3, 1, 2, H[0]); X(hx + 2, h + 4, H[2]); if (o.frisyr === 'kort') { X(hx + 2, h + 4, hud[1]); X(hx + 2, h + 5, hud[2]); } } else { R(hx, h + 2, 1, 3, H[1]); R(hx + 7, h + 2, 1, 3, H[2]); } }
  const lang = barn ? 9 : 11;
  if (o.frisyr === 'lang') { if (rygg) for (let j = 6; j < lang; j++) for (let i = 0; i < 8; i++) X(hx + i, h + j, i % 3 === 2 ? H[2] : j === lang - 1 ? H[2] : i < 2 ? H[0] : H[1]); else if (sida) { R(hx - 1, h + 2, 4, lang - 3, H[1]); R(hx - 1, h + 3, 1, lang - 5, H[0]); R(hx + 2, h + 5, 1, lang - 6, H[2]); R(hx - 1, h + lang - 2, 4, 1, H[2]); } else { R(hx - 1, h + 2, 2, lang - 3, H[1]); R(hx - 1, h + 3, 1, lang - 5, H[0]); R(hx + 7, h + 2, 2, lang - 3, H[2]); X(hx + 7, h + 3, H[1]); X(hx - 1, h + lang - 2, H[2]); } }
  if (o.frisyr === 'tofs') { const V = o.rosett || K.rod; if (rygg) { R(hx + 3, h + 3, 3, 7, H[1]); R(hx + 3, h + 4, 1, 5, H[0]); R(hx + 5, h + 4, 1, 6, H[2]); R(hx + 3, h + 2, 3, 1, V[1]); } else if (sida) { R(hx - 2, h + 1 + ned, 2, 6, H[1]); R(hx - 3, h + 2 + ned, 1, 4, H[0]); X(hx - 2, h + 7 + ned, H[2]); R(hx - 1, h + 1, 1, 2, V[1]); } else { R(hx + 8, h + 1 + ned, 2, 6, H[1]); X(hx + 9, h + 6 + ned, H[2]); X(hx + 8, h + 7 + ned, H[2]); R(hx + 7, h + 1, 1, 2, V[1]); } }
  if (lock) { const p = rygg ? [[-1, 1], [-1, 4], [8, 1], [8, 4], [1, -2], [4, -2], [-1, 6], [8, 6], [2, 7], [5, 7]] : sida ? [[-1, 1], [-1, 4], [1, -2], [4, -2], [-1, 6], [1, 6]] : [[-1, 1], [-1, 4], [7, 1], [7, 4], [1, -2], [4, -2]]; for (const [i, j] of p) { R(hx + i, h + j, 2, 2, H[1]); X(hx + i, h + j, H[0]); X(hx + i + 1, h + j + 1, H[2]); } }
  if (o.frisyr === 'flator') { const V = o.rosett || K.rosa, fl = (x) => { for (let j = 0; j < 4; j++) { X(x, h + 5 + j + ned, j % 2 ? H[2] : H[0]); X(x + 1, h + 5 + j + ned, j % 2 ? H[1] : H[2]); } R(x, h + 4 + ned, 2, 1, V[0]); X(x, h + 9 + ned, V[1]); }; if (sida) fl(hx); else { fl(hx - 1); fl(hx + 7); } }
  // ---------- hatt ----------
  const V = o.hattF; if (o.hatt === 'keps') { R(hx + 1, h - 2, 6, 1, V[0]); R(hx, h - 1, 8, 3, V[1]); R(hx, h - 1, 2, 2, V[0]); R(hx + 6, h - 1, 2, 3, V[2]); if (sida) { R(hx + 5, h + 1, 6, 1, V[1]); R(hx + 6, h + 2, 5, 1, V[3]); } else if (!rygg) { R(hx, h + 1, 8, 1, V[0]); R(hx, h + 2, 8, 1, V[3]); X(hx + 3, h - 1, 0xfff8e8); X(hx + 4, h - 1, 0xfff8e8); } else { R(hx + 2, h + 1, 4, 1, H[1]); } }
  if (o.hatt === 'solhatt' || o.hatt === 'safari') { const b = o.hatt === 'solhatt' ? 2 : 1, D = o.band; R(hx + 1, h - 3, 6, 1, V[0]); R(hx, h - 2, 8, 2, V[1]); R(hx, h - 2, 2, 2, V[0]); R(hx + 6, h - 2, 2, 2, V[2]); R(hx, h, 8, 1, D[1]); R(hx + 6, h, 2, 1, D[2]); R(hx - b, h + 1, 8 + 2 * b, 1, V[0]); R(hx - b, h + 2, 8 + 2 * b, 1, V[2]); if (o.hatt === 'safari') { X(hx + 3, h - 2, V[2]); X(hx + 3, h - 1, V[2]); } }
  if (o.mossa) { const M = o.mossa; R(hx + 1, h - 2, 6, 1, M[0]); R(hx, h - 1, 8, 2, M[1]); R(hx + 6, h - 1, 2, 2, M[2]); R(hx, h + 1, 8, 1, M[2]); }
  // ---------- det man håller i ----------
  const hy = kt + (barn ? 4 : 6), hand = sida ? [8 - 2 * steg + (steg ? 0 : 2), hy] : [rygg ? 3 : 14, hy - (steg < 0 ? 1 : 0)];
  if (o.sak === 'ballong') { const bx = Math.min(14, hand[0] + (rygg ? 0 : 0)), C = o.ballong || K.rod, by = 2; for (let y = by + 5; y < hand[1]; y++) X(bx + (y % 6 > 3 ? 1 : 0), y, 0x8c6c58); R(bx - 1, by - 1, 3, 7, C[1]); R(bx - 2, by, 5, 5, C[1]); R(bx + 1, by + 1, 2, 3, C[2]); R(bx - 1, by + 5, 3, 1, C[2]); X(bx - 1, by + 1, 0xfff8ec); X(bx - 1, by, C[0]); X(bx, by, C[0]); X(bx - 2, by + 1, C[0]); }
  if (o.sak === 'glass' && !rygg) { const gx = sida ? 12 : 13; R(gx, kt - 1, 3, 2, 0xffd0d8); X(gx + 1, kt - 2, 0xfff0f0); X(gx + 2, kt, 0xe87c90); X(gx, kt + 1, 0xd8a058); X(gx + 1, kt + 1, 0xf0bc70); X(gx + 1, kt + 2, 0xd8a058); if (sida) { X(gx - 1, kt + 2, hud[1]); X(gx - 2, kt + 2, T[1]); X(gx - 3, kt + 1, T[1]); } }
  if (o.sak === 'hink') { const [x, y] = hand, b = Math.min(13, x - 1); R(b, y + 1, 4, 4, K.plat[1]); R(b, y + 1, 1, 4, K.plat[0]); R(b + 3, y + 1, 1, 4, K.plat[2]); R(b, y + 1, 4, 1, K.gron[1]); X(b + 1, y, K.gron[0]); X(b + 2, y, K.orange[1]); X(b + 1, y + 4, K.plat[2]); }
  if (o.sak === 'kvast') { const x = sida ? 13 : rygg ? 3 : 14, d = sida && steg ? 1 : 0; for (let y = kt - 4; y < G - 2; y++) X(x + d, y, y % 5 ? K.sand[1] : K.sand[2]); R(x - 1 + d, G - 3, 3, 1, K.rod[1]); R(x - 1 + d, G - 2, 3, 2, K.gul[1]); X(x - 1 + d, G - 1, K.gul[2]); X(x + 1 + d, G - 1, K.gul[2]); X(x + d, G, K.gul[2]); X(x + d, hy, hud[1]); }
}
const FIG = (o) => ({ w: 18, h: 25, ram: 12, rita: (P, f) => figur(P, f, o) });
export const FOLK = {
  vuxen_0: FIG({ hud: 1, har: HAR.brun, frisyr: 'kort', hatt: 'keps', hattF: K.rod, troja: K.gul, byxa: K.jeans, balte: true, sko: K.vit, kortarm: true }),
  vuxen_1: FIG({ hud: 3, har: HAR.svart, frisyr: 'lockig', troja: K.lila, byxa: K.sand, kjol: K.halm, sko: K.brun, krage: K.vit }),
  vuxen_2: FIG({ hud: 0, har: HAR.blond, frisyr: 'lang', hatt: 'solhatt', hattF: K.halm, band: K.rod, troja: K.vit, byxa: K.bla, kjol: K.bla, kortarm: true, sko: K.rod }),
  vuxen_3: FIG({ hud: 4, har: HAR.svart, frisyr: 'snagg', troja: K.bla, byxa: K.sand, ryggsack: K.orange, sko: K.svart, kortarm: true, kamera: true }),
  vuxen_4: FIG({ hud: 2, har: HAR.rod, frisyr: 'tofs', rosett: K.gron, troja: K.mint, byxa: K.marin, sko: K.brun, glas: true }),
  vuxen_5: FIG({ hud: 0, har: HAR.gra, frisyr: 'kort', troja: K.rosa, byxa: K.brun, balte: true, sko: K.svart, skagg: true, krage: K.vit }),
  barn_0: FIG({ barn: true, hud: 2, har: HAR.kastanj, frisyr: 'tofs', rosett: K.gul, troja: K.gul, byxa: K.bla, shorts: true, sak: 'ballong', sko: K.rod }),
  barn_1: FIG({ barn: true, hud: 0, har: HAR.blond, frisyr: 'kort', troja: K.bla, rand: K.vit, byxa: K.sand, shorts: true, kortarm: true, sak: 'glass', sko: K.vit }),
  barn_2: FIG({ barn: true, hud: 4, har: HAR.svart, frisyr: 'flator', rosett: K.rosa, troja: K.lila, byxa: K.lila, kjol: K.lila, sko: K.rod }),
  barn_3: FIG({ barn: true, hud: 1, har: HAR.rod, frisyr: 'kort', hatt: 'keps', hattF: K.bla, troja: K.gron, byxa: K.jeans, sko: K.brun }),
  skotare: FIG({ hud: 2, har: HAR.brun, frisyr: 'kort', hatt: 'safari', hattF: K.sand, band: K.brun, troja: K.sand, overall: K.skog, byxa: K.skog, kortarm: true, sak: 'hink', sko: K.brun }),
  stadare: FIG({ hud: 3, har: HAR.svart, frisyr: 'snagg', mossa: K.bla, troja: K.vit, overall: K.bla, byxa: K.bla, sak: 'kvast', sko: K.svart }),
};
