// js/art/djur-c.js – de episka och legendariska djuren i Pixel Zoo, ritade i kod i Drömgården-stilen.
// Alla vända åt höger, fötterna på rad h−2, ram 6: 0 står, 1 står med rörelse, 2–3 går, 4 äter, 5 sover.
// Konturen (sel-out) och markskuggan görs av renderaren.
const A = window.ARK, PAL = A.PAL;

// ---------- gemensamma verktyg ----------
const INK = 0x3a2630, INK2 = 0x5a4048, GLIMT = 0xfff8ec, ROSA = 0xf4a0a8;
const TROSK = { 2: [0.2], 3: [-0.3, 0.5], 4: [-0.45, 0.25, 0.72], 5: [-0.55, -0.1, 0.35, 0.75] };
// rund form med ljus uppifrån vänster, R = ramp ljus → mörk
function blob(P, cx, cy, rx, ry, R, mask) {
  const T = TROSK[R.length];
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const nx = (x - cx) / rx, ny = (y - cy) / ry; if (nx * nx + ny * ny > 1.02) continue;
    if (mask && !mask(x, y)) continue;
    const s = ny * 0.85 + nx * 0.3; let i = 0; while (i < T.length && s >= T[i]) i++;
    P.px(x, y, R[i]);
  }
}
// rader med tecken → färger (punkt = hoppa över)
function rad(P, x, y, rows, pal) { rows.forEach((s, j) => { for (let i = 0; i < s.length; i++) { const c = pal[s[i]]; if (c !== undefined) P.px(x + i, y + j, c); } }); }
// ben: kolumnfärger cols, från top till bot, fot = färger på nedersta raden
function ben(P, x, top, bot, cols, fot) { for (let y = top; y <= bot; y++) cols.forEach((c, i) => P.px(x + i, y, y === bot && fot ? (fot[i] ?? c) : c)); }
// färga om redan ritade punkter i en ruta (t.ex. mage, sadel)
function tona(P, x0, y0, x1, y1, fn) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = P.get(x, y); if (c < 0) continue; const n = fn(x, y, c); if (n != null) P.px(x, y, n); } }
// gång: [dx, lyft] för benen [bortre bak, bortre fram, närmre bak, närmre fram]
function gang(f) {
  if (f === 2) return { L: [[1, 1], [-1, 0], [-1, 0], [1, 1]], by: 0 };
  if (f === 3) return { L: [[-1, 0], [1, 1], [1, 1], [-1, 0]], by: -1 };
  return { L: [[0, 0], [0, 0], [0, 0], [0, 0]], by: 0 };
}
// öga: 2 punkter högt, glimt uppe till vänster; stängt = streck
function oga(P, x, y, stangt, morkt = INK) {
  if (stangt) { P.px(x, y + 1, morkt); P.px(x + 1, y + 1, morkt); return; }
  P.px(x, y, GLIMT); P.px(x + 1, y, morkt); P.px(x, y + 1, morkt); P.px(x + 1, y + 1, morkt);
}

// ================================================  ELEFANT  ================================================
const EL = [0xd2c6be, 0xb4a6a2, 0x928486, 0x706468, 0x52484e];
const EL_ORA = [0xc0b2ae, 0xa09294, 0x82767a];
const EL_ROSA = [0xf8c4c0, 0xe8a4a8];
function elefant(P, f) {
  const fy = 24, lie = f === 5, eat = f === 4, G = gang(f), by = lie ? 4 : G.by, L = G.L;
  const hy = eat ? 3 : lie ? 6 : 0;
  // bortre ben
  if (!lie) {
    ben(P, 10 + L[0][0], 16 + by, fy - L[0][1], [EL[3], EL[3], EL[4], EL[4]]);
    ben(P, 22 + L[1][0], 16 + by, fy - L[1][1], [EL[3], EL[3], EL[4], EL[4]]);
  }
  // svans med tofs
  const sv = f === 1 ? 1 : 0;
  rad(P, 2 - sv, 9 + by, ['..a', '.a.', '.a.', 'a..', 'a..', 'bb.', 'b..'].map((s) => s), { a: EL[3], b: EL[4] });
  // kropp
  blob(P, 15, 12.5 + by, 11.2, 7.6, EL);
  // rynkor över rygg och lår
  if (!lie) { P.px(8, 14 + by, EL[2]); P.px(8, 15 + by, EL[2]); P.px(20, 13 + by, EL[2]); P.px(20, 14 + by, EL[2]); }
  // närmre ben
  const nagel = [0xf0e4cc, EL[2], 0xf0e4cc, EL[3]];
  if (!lie) {
    ben(P, 5 + L[2][0], 16 + by, fy - L[2][1], [EL[1], EL[1], EL[2], EL[3]], nagel);
    ben(P, 18 + L[3][0], 16 + by, fy - L[3][1], [EL[1], EL[1], EL[2], EL[3]], nagel);
  } else {
    rad(P, 4, 22, ['aaaaab', 'nbnbbc'], { a: EL[1], b: EL[2], c: EL[3], n: 0xf0e4cc });
    rad(P, 17, 22, ['aaaaab', 'nbnbbc'], { a: EL[1], b: EL[2], c: EL[3], n: 0xf0e4cc });
  }
  // huvud
  const hx = 25, hyy = 9 + by + hy - (lie ? 5 : 0);
  blob(P, hx, hyy, 5, 5.5, EL);
  // snabel: mittlinje per rad
  let sn;
  if (lie) sn = [[29, 3], [29, 3], [30, 3], [30, 2], [30, 2], [31, 2], [31, 2]];
  else if (eat) sn = [[29, 3], [29, 3], [30, 3], [30, 2], [31, 2], [31, 2], [31, 2], [32, 1]];
  else if (f === 1) sn = [[29, 3], [29, 3], [30, 3], [30, 2], [31, 2], [31, 2], [32, 2], [32, 1], [31, 1]];
  else sn = [[29, 3], [29, 3], [29, 3], [30, 2], [30, 2], [30, 2], [30, 2], [31, 2], [31, 2], [31, 1]];
  const s0 = hyy + 3;
  sn.forEach(([cx, w], j) => {
    const y = s0 + j, x0 = cx - (w >> 1);
    for (let i = 0; i < w; i++) P.px(x0 + i, y, i === 0 ? EL[1] : i === w - 1 && w > 1 ? EL[3] : EL[2]);
    if (j % 3 === 2 && w > 1) P.px(x0, y, EL[2]);   // veck
  });
  if (f === 1) { P.px(32, s0 + 9, EL[2]); P.px(31, s0 + 9, EL[3]); }
  if (lie) { for (let x = 26; x <= 31; x++) P.px(x, fy, x === 26 ? EL[2] : EL[3]); P.px(31, fy - 1, EL[2]); }
  if (eat) { rad(P, 28, s0 + 7, ['.g.g', 'gGgG', 'GG.G'], { g: PAL.gras[0], G: PAL.gras[2] }); }
  // bete
  rad(P, hx, hyy + 4, ['a...', '.ab.', '..bb'], { a: 0xd8c8ac, b: 0xfff8ec });
  // öra: stort, rosa innanför framkanten
  const ox = f === 1 ? -1 : 0;
  blob(P, 21 + ox, hyy + 2, 4.6, 6.2, [EL[2], EL[3], EL[4]]);          // örats kant i skugga
  blob(P, 20.6 + ox, hyy + 1.6, 3.6, 5.2, EL_ORA);
  blob(P, 21.6 + ox, hyy + 1.4, 1.8, 3.4, EL_ROSA);
  // öga och kind
  oga(P, 26, hyy - 1, lie, INK);
  P.px(27, hyy + 2, ROSA);
}

// ================================================  ISBJÖRN  ================================================
const IB = [0xfff8ec, 0xf6e8cc, 0xe6cc98, 0xc8a46c];
function isbjorn(P, f) {
  const fy = 16, lie = f === 5, eat = f === 4, G = gang(f), by = lie ? 3 : G.by, L = G.L;
  if (!lie) {
    ben(P, 8 + L[0][0], 11 + by, fy - L[0][1], [IB[2], IB[2], IB[3]]);
    ben(P, 18 + L[1][0], 11 + by, fy - L[1][1], [IB[2], IB[2], IB[3]]);
  }
  P.px(2, 7 + by, IB[1]); P.px(2, 8 + by, IB[2]);   // liten svans
  blob(P, 11, 9 + by, 9, 4.8, IB);                 // kropp, rumpan högre
  blob(P, 6, 8 + by, 4, 3.6, IB);
  // nacke + huvud (lågt hållet, långt)
  const hd = eat ? 4 : lie ? 3 : f === 1 ? -1 : 0;
  const hx = 20, hy = 8 + by + hd;
  blob(P, 17, 8 + by + (hd >> 1), 3.6, 3.4, IB);      // lång hals
  blob(P, hx, hy, 3, 2.7, IB);                         // skalle
  rad(P, hx + 2, hy - 1, ['aa...', 'aaabn', 'bbbc.', '.cc..'], { a: IB[0], b: IB[1], c: IB[2], n: 0x3a2a30 });   // lång nos
  rad(P, hx - 2, hy - 4, ['ab', 'bc'], { a: IB[1], b: IB[2], c: IB[3] });   // runt öra
  if (lie) { P.px(hx, hy - 1, IB[3]); P.px(hx + 1, hy - 1, IB[3]); }
  else { P.px(hx, hy - 2, GLIMT); P.px(hx + 1, hy - 2, INK); P.px(hx, hy - 1, INK); P.px(hx + 1, hy - 1, INK2); }
  if (eat) rad(P, hx + 3, hy + 2, ['bB.', 'bbB', '.b.'], { b: PAL.vatten[2], B: PAL.vatten[3] });
  if (!lie) {
    ben(P, 4 + L[2][0], 11 + by, fy - L[2][1], [IB[0], IB[1], IB[2]], [IB[1], IB[2], IB[3]]);
    ben(P, 15 + L[3][0], 11 + by, fy - L[3][1], [IB[0], IB[1], IB[2]], [IB[1], IB[2], IB[3]]);
    P.px(7 + L[2][0], fy - L[2][1], IB[3]); P.px(18 + L[3][0], fy - L[3][1], IB[3]);
  } else {
    rad(P, 17, 14, ['aaab', 'bbbc'], { a: IB[1], b: IB[2], c: IB[3] });
    rad(P, 3, 14, ['aaab', 'bbbc'], { a: IB[1], b: IB[2], c: IB[3] });
  }
}

// ================================================  PANDA  ================================================
const PV = [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xbcaa92];
const PD = [0x6e5a74, 0x52425c, 0x3c2e48, 0x2c2036];
const BAMBU = [0xc8ec78, 0x86c04a, 0x5a9a3a, 0x386c2e];
function pandaHuvud(P, hx, hy, stangt, blink) {
  rad(P, hx - 3, hy - 4, ['.dd..dd.', 'dDDd.dDd'], { d: PD[1], D: PD[2] });
  blob(P, hx, hy, 3.8, 3.3, PV);
  // ögonfläck
  rad(P, hx, hy - 1, ['.dd', 'ddd', 'dd.'], { d: PD[2] });
  if (stangt || blink) { P.px(hx + 1, hy, PD[3]); P.px(hx, hy, PD[3]); }
  else { P.px(hx + 1, hy - 1, GLIMT); P.px(hx + 1, hy, INK); }
  P.px(hx + 4, hy, PD[3]); P.px(hx + 4, hy + 1, PV[2]); P.px(hx + 3, hy + 1, PV[1]);
  P.px(hx - 1, hy + 2, ROSA);
}
function panda(P, f) {
  const fy = 15, G = gang(f), L = G.L;
  if (f === 4) {   // sitter och äter bambu
    rad(P, 13, 1, ['.l.l', 'lLl.', '.Ll.'], { l: BAMBU[1], L: BAMBU[2] });
    blob(P, 8, 10, 5.6, 4.6, PV);
    blob(P, 5, 12.5, 3.2, 2.4, PD);                   // bakben
    rad(P, 8, 12, ['..DD', '.dDDD', 'dddDD'], { d: PD[0], D: PD[1] });  // fot framåt
    blob(P, 9, 7.5, 4.6, 1.8, PD);                    // axelband
    pandaHuvud(P, 10, 5, false, false);
    for (let y = 2; y <= 14; y++) { P.px(14, y, y % 4 === 1 ? BAMBU[3] : BAMBU[1]); P.px(15, y, y % 4 === 1 ? BAMBU[3] : BAMBU[2]); }
    rad(P, 15, 3, ['.ll', 'lL.'], { l: BAMBU[0], L: BAMBU[1] });
    rad(P, 12, 8, ['ddD', 'dDD'], { d: PD[0], D: PD[1] });   // tass runt stjälken
    return;
  }
  if (f === 5) {   // sover ihoprullad
    blob(P, 4, 12.5, 2.8, 2.2, PD);                  // bakben
    blob(P, 9, 11, 6.8, 3.6, PV);
    tona(P, 3, 11, 6, 14, (x, y, c) => PV.includes(c) && (x - 3) + (y - 11) > 3 ? PD[1] : null);
    blob(P, 12, 11, 1.8, 3.6, PD);                    // axelband
    rad(P, 12, 13, ['ddddD', 'DDDDD'], { d: PD[0], D: PD[1] });   // framtassar under hakan
    pandaHuvud(P, 16, 11, true, false);
    return;
  }
  const by = G.by;
  ben(P, 7 + L[0][0], 10 + by, fy - L[0][1], [PD[2], PD[2], PD[3]]);
  ben(P, 14 + L[1][0], 10 + by, fy - L[1][1], [PD[2], PD[2], PD[3]]);
  P.px(2, 7 + by, PV[1]);
  blob(P, 9, 8.5 + by, 7, 4.5, PV);
  blob(P, 5, 10.5 + by, 3.2, 2.6, PD);                  // bakdelens mörka ben
  blob(P, 12.5, 8.5 + by, 2.2, 4.6, PD);                // axelband
  ben(P, 3 + L[2][0], 11 + by, fy - L[2][1], [PD[0], PD[1], PD[2]]);
  ben(P, 11 + L[3][0], 11 + by, fy - L[3][1], [PD[0], PD[1], PD[2]]);
  pandaHuvud(P, 16, 6 + by + (f === 1 ? 1 : 0), false, f === 1);
}

// ================================================  GORILLA  ================================================
const GO = [0x8a7488, 0x6a566c, 0x523f56, 0x3c2c40];
const GS = [0xd6cac8, 0xb6aab0, 0x988c98];
const GF = [0x9a8090, 0x6e5864, 0x4a3846];   // ansiktets hud: ljus nos, mellan, mörk
// huvudet: (hx, hy) = ögat. Kraftig panna, platt ansikte, hjässkam bakåt
function gorillaHuvud(P, hx, hy, stangt) {
  blob(P, hx - 1, hy, 3, 3.1, GO);
  rad(P, hx - 3, hy - 4, ['.bb.', 'abbb'], { a: GO[0], b: GO[1] });            // hjässkam
  rad(P, hx - 1, hy - 1, ['dddd', '.ffg', '.FFFF', '.FgFF', '..gg'], { d: GO[3], f: GF[1], F: GF[0], g: GF[2] });
  if (stangt) { P.px(hx, hy, GF[2]); P.px(hx + 1, hy, GF[2]); }
  else { P.px(hx, hy, GLIMT); P.px(hx + 1, hy, INK); }
  P.px(hx + 3, hy + 1, GF[2]);                                                // näsborre
}
function gorilla(P, f) {
  const fy = 18, G = gang(f), L = G.L;
  const silver = (x0, y0, x1, y1) => tona(P, x0, y0, x1, y1, (x, y, c) => GO.includes(c) ? GS[GO.indexOf(c) > 2 ? 2 : GO.indexOf(c)] : null);
  if (f === 4) {   // sitter upprätt och äter ett blad
    blob(P, 7.5, 11.5, 5.2, 5.8, GO);
    silver(2, 8, 5, 13);
    rad(P, 6, 15, ['..aaab', '.aaabbc', 'ffffggg'], { a: GO[1], b: GO[2], c: GO[3], f: GF[1], g: GF[2] });   // ben och fötter framåt
    gorillaHuvud(P, 11, 5, false);
    // arm upp till munnen med en grön kvist
    rad(P, 9, 8, ['abb.', 'aabbb', '.abbb', '..ab'], { a: GO[0], b: GO[1] });
    rad(P, 13, 5, ['..l.', '.lLl', 'ffl.', 'gg..'], { l: PAL.gras[0], L: PAL.gras[2], f: GF[0], g: GF[1] });
    return;
  }
  if (f === 5) {   // sover på sidan, hopkurad
    blob(P, 8.5, 14, 7, 3.6, GO);
    silver(3, 10, 11, 13);
    rad(P, 2, 16, ['.aaaabb', 'ffggg..'], { a: GO[1], b: GO[2], f: GF[1], g: GF[2] });
    gorillaHuvud(P, 15, 14, true);
    rad(P, 11, 16, ['aaaab', '.ffgg'], { a: GO[0], b: GO[1], f: GF[0], g: GF[1] });
    return;
  }
  const by = G.by;
  // bortre ben och arm (mörka)
  ben(P, 7 + L[0][0], 14 + by, fy - L[0][1], [GO[2], GO[3]], [GF[2], GF[2]]);
  ben(P, 14 + L[1][0], 11 + by, fy - L[1][1], [GO[2], GO[3], GO[3]], [GF[1], GF[2], GF[2]]);
  // kropp: låg bakdel, hög axelpuckel – ryggen sluttar bakåt
  blob(P, 5, 11.5 + by, 4, 3.4, GO);
  blob(P, 10, 9.5 + by, 4.6, 4.8, GO);
  blob(P, 9.6, 6 + by, 3.2, 2.6, GO);
  // silversadel: ryggen och höften, inte axlarna
  tona(P, 1, 6 + by, 9, 12 + by, (x, y, c) => GO.includes(c) && (y - by) <= 12 - Math.max(0, x - 5) * 1.5 ? GS[Math.min(2, GO.indexOf(c))] : null);
  // närmre bakben: kort och böjt, foten framåt
  const lb = L[2];
  ben(P, 3 + lb[0], 13 + by, fy - lb[1], [GO[1], GO[1], GO[2]]);
  rad(P, 3 + lb[0], fy - lb[1], ['fffg'], { f: GF[1], g: GF[2] });
  // närmre arm: lång och kraftig, lätt böjd, går på knogarna
  const la = L[3], ab = fy - la[1];
  for (let y = 8 + by; y <= ab; y++) {
    const x0 = 10 + la[0] + (y > 12 + by ? 1 : 0), w = y > 12 + by ? 3 : 4;
    for (let i = 0; i < w; i++) P.px(x0 + i, y, y === ab ? (i < w - 1 ? GF[0] : GF[2]) : i === 0 ? GO[0] : i === w - 1 ? GO[2] : GO[1]);
  }
  P.px(10 + la[0], ab, GF[1]);
  // nacke i skugga så att huvudet lossnar från bålen
  const hy = 8 + by + (f === 1 ? 1 : 0);
  for (let y = hy - 2; y <= hy + 1; y++) P.px(12, y, GO[3]);
  gorillaHuvud(P, 15, hy, f === 1);
}

// ================================================  TIGER  ================================================
const TI = [0xffc274, 0xf8963c, 0xd8702a, 0xa8521e];
const RAND = 0x4a2a30, RAND2 = 0x6e3a2e;
const VIT = [0xfff8ec, 0xf0e4cc, 0xd8c8ac];
function tigerHuvud(P, hx, hy, stangt) {
  rad(P, hx - 3, hy - 4, ['.a..a.', 'abv.av'], { a: TI[1], b: RAND, v: VIT[1] });
  blob(P, hx, hy, 3.5, 3.1, TI);
  // vita ögonbryn, kinder och nos
  P.px(hx, hy - 2, VIT[0]); P.px(hx + 1, hy - 2, VIT[0]);
  rad(P, hx - 2, hy + 1, ['vv....', '.vvvvv', '..vvv.'], { v: VIT[1] });
  rad(P, hx + 2, hy, ['vvv', 'vvn'], { v: VIT[0], n: 0xd87888 });
  P.px(hx + 4, hy, 0xc8607a);
  // ränder i pannan och på kinden
  P.px(hx - 1, hy - 2, RAND); P.px(hx - 2, hy - 1, RAND); P.px(hx - 2, hy, RAND2);
  if (stangt) { P.px(hx, hy - 1, RAND); P.px(hx + 1, hy - 1, RAND); }
  else { P.px(hx, hy - 1, 0xc8d860); P.px(hx + 1, hy - 1, INK); }
}
function tiger(P, f) {
  const fy = 14, G = gang(f), L = G.L, lie = f === 5, eat = f === 4, by = lie ? 3 : G.by;
  const benF = (x, l, far) => { ben(P, x + l[0], 10 + by, fy - l[1], far ? [TI[2], TI[3]] : [TI[1], TI[1], TI[2]], far ? null : [VIT[1], VIT[1], VIT[2]]); P.px(x + l[0] + 1, 11 + by, RAND); };
  if (!lie) { benF(9, L[0], 1); benF(18, L[1], 1); }
  // svans: lång, krökt uppåt, ringad med mörk spets
  const sw = f === 1 ? 1 : 0;
  const sv = lie ? [[3, 10], [2, 11], [1, 12], [2, 12], [3, 12]] : [[3, 7], [2, 8], [2, 9], [1, 10], [1, 11 - sw], [2, 12 - sw * 3]];
  sv.forEach(([x, y], i) => P.px(x, y + (lie ? 0 : by), i === sv.length - 1 ? RAND : i % 2 ? RAND2 : TI[1]));
  blob(P, 12.5, 8 + by, 9.2, 3.9, TI);
  // vit mage
  tona(P, 6, 10 + by, 20, 12 + by, (x, y, c) => TI.includes(c) && y >= 11 + by ? VIT[1] : null);
  // ränder
  [[5, 3], [8, 4], [11, 3], [14, 4], [17, 3]].forEach(([x, n]) => {
    for (let j = 0; j < n; j++) { const xx = x - (j > 1 ? 1 : 0), yy = 5 + by + j; if (TI.includes(P.get(xx, yy))) P.px(xx, yy, j === 0 ? RAND2 : RAND); }
  });
  if (!lie) { benF(5, L[2], 0); benF(15, L[3], 0); }
  else { rad(P, 17, 12, ['aaaav', 'bbbvv'], { a: TI[1], b: TI[2], v: VIT[1] }); rad(P, 4, 12, ['aaab'], { a: TI[1], b: TI[2] }); }
  const hd = eat ? 5 : lie ? 2 : f === 1 ? -1 : 0;
  tigerHuvud(P, 22, 6 + by + hd, lie);
  if (eat) rad(P, 24, 12, ['ww.', '.rr'], { w: VIT[0], r: PAL.rod[1] });
}

// ================================================  SNÖLEOPARD  ================================================
const SL = [0xfaf2e6, 0xe8ded2, 0xd0c4ba, 0xae9e9a];
const ROS = 0x6a5a66, ROS2 = 0x8e7e88, ISBLA = 0x9ae0f4;
function snoleopard(P, f) {
  const fy = 13, G = gang(f), L = G.L, lie = f === 5, eat = f === 4, by = lie ? 2 : G.by;
  if (!lie) {
    ben(P, 10 + L[0][0], 10 + by, fy - L[0][1], [SL[2], SL[3]]);
    ben(P, 18 + L[1][0], 10 + by, fy - L[1][1], [SL[2], SL[3]]);
  }
  // lång tjock svans, J-formad
  const sw = f === 1 ? 1 : 0;
  const sv = lie
    ? [[6, 10], [5, 11], [4, 11], [3, 11], [2, 11], [1, 10], [1, 9], [2, 8]]
    : [[6, 7], [5, 8], [4, 9], [3, 10], [2, 10], [1, 9], [1, 8], [1 + sw, 7], [2 + sw, 6], [2 + sw * 2, 5]];
  sv.forEach(([x, y], i) => {
    const yy = y + (lie ? 0 : by), mork = i === sv.length - 1 || i === sv.length - 2;
    P.px(x, yy, mork ? ROS : i % 3 === 1 ? ROS2 : SL[1]); P.px(x + 1, yy, mork ? ROS : SL[i % 3 === 2 ? 3 : 2]);
  });
  blob(P, 13.5, 8 + by, 7.6, 3.4, SL);
  tona(P, 8, 11 + by, 20, 11 + by, (x, y, c) => SL.includes(c) ? SL[1] : null);
  // rosetter
  // rosetter: små C-formade ringar, och enstaka prickar
  [[8, 6], [12, 5], [16, 6], [11, 8], [15, 9]].forEach(([x, y]) => {
    const yy = y + by;
    [[1, 0], [0, 1], [1, 2], [2, 1]].forEach(([dx, dy], i) => { if (i < 3 && SL.includes(P.get(x + dx, yy + dy))) P.px(x + dx, yy + dy, i === 1 ? ROS : ROS2); });
  });
  [[19, 6], [7, 9], [18, 9]].forEach(([x, y]) => { if (SL.includes(P.get(x, y + by))) P.px(x, y + by, ROS2); });
  if (!lie) {
    ben(P, 7 + L[2][0], 10 + by, fy - L[2][1], [SL[1], SL[2]], [SL[1], SL[2]]); P.px(9 + L[2][0], fy - L[2][1], SL[2]);
    ben(P, 16 + L[3][0], 10 + by, fy - L[3][1], [SL[0], SL[2]], [SL[1], SL[2]]); P.px(18 + L[3][0], fy - L[3][1], SL[2]);
  } else { rad(P, 17, 11, ['aaaab'], { a: SL[1], b: SL[2] }); }
  const hd = eat ? 4 : lie ? 2 : f === 1 ? -1 : 0, hx = 20, hy = 6 + by + hd;
  rad(P, hx - 2, hy - 3, ['a..a', 'b..b'], { a: SL[1], b: ROS });
  blob(P, hx, hy, 3, 2.7, SL);
  rad(P, hx + 2, hy, ['aan', 'aa.'], { a: SL[0], n: 0xd88a98 });
  P.px(hx - 2, hy - 1, ROS2); P.px(hx - 1, hy + 2, ROS2);
  if (lie) { P.px(hx, hy, ROS); P.px(hx + 1, hy, ROS); }
  else { P.px(hx, hy - 1, GLIMT); P.px(hx + 1, hy - 1, ISBLA); P.px(hx, hy, ISBLA); P.px(hx + 1, hy, INK); }
  if (eat) rad(P, hx + 3, hy + 2, ['.r', 'rr'], { r: PAL.rod[2] });
}

// ================================================  OKAPI  ================================================
const OK = [0x9a5c48, 0x7a4434, 0x5c302a, 0x422024];
const OH = [0xd0aa88, 0xae8a6c, 0x8a6a54];
function okapi(P, f) {
  const fy = 20, G = gang(f), L = G.L, lie = f === 5, eat = f === 4, by = lie ? 6 : G.by;
  const benO = (x, l, far) => {
    const bot = fy - l[1];
    for (let y = 12 + by; y <= bot; y++) for (let i = 0; i < 2; i++) {
      const rel = y - 12 - by; let c;
      if (y === bot) c = OK[3];
      else if (rel < 4) c = rel % 2 ? (far ? 0x3a2024 : 0x4a2a2a) : (far ? VIT[2] : VIT[i]);
      else if (y === bot - 1) c = far ? 0x3a2024 : OK[2];
      else c = far ? VIT[2] : VIT[i];
      P.px(x + l[0] + i, y, c);
    }
  };
  if (!lie) { benO(7, L[0], 1); benO(14, L[1], 1); }
  rad(P, 2, 8 + by, ['a', 'a', 'a', 'b', 'b'], { a: OK[2], b: OK[3] });   // svans
  blob(P, 9, 10.5 + by, 6.6, 3.6, OK);
  blob(P, 13, 9.5 + by, 3.2, 3.4, OK);
  // randig bakdel
  tona(P, 2, 9 + by, 6, 14 + by, (x, y, c) => OK.includes(c) && (y - by) % 2 === 0 && x <= 6 - ((y - by - 9) >> 2) ? (x < 4 ? VIT[0] : VIT[1]) : null);
  if (!lie) { benO(4, L[2], 0); benO(12, L[3], 0); }
  else { rad(P, 3, 17, ['vvvvb', 'dddd.'], { v: VIT[1], b: OK[2], d: OK[3] }); rad(P, 11, 17, ['vvvvvb', 'ddddd.'], { v: VIT[1], b: OK[2], d: OK[3] }); }
  // hals och huvud
  if (!eat) {
    const y0 = lie ? 10 : 5 + by, y1 = lie ? 15 : 10 + by;
    for (let y = y0; y <= y1; y++) { const x0 = Math.round(13 + (y1 - y) * 0.4); P.px(x0, y, OK[0]); P.px(x0 + 1, y, OK[1]); P.px(x0 + 2, y, OK[2]); }
    okapiHuvud(P, 16, y0 + (f === 1 ? 1 : 0), lie, f === 1);
  } else {
    for (let x = 12; x <= 15; x++) { const y = 9 + Math.round((x - 12) * 1.5); P.px(x, y, OK[0]); P.px(x, y + 1, OK[1]); P.px(x, y + 2, OK[2]); P.px(x, y + 3, OK[2]); }
    okapiHuvud(P, 16, 16, false, false);
    P.px(19, 19, 0x7a6aac); P.px(20, 19, 0x5a4c8c);   // lång blålila tunga
    rad(P, 18, 19, ['g', 'G'].map((s) => s), { g: PAL.gras[0], G: PAL.gras[2] });
  }
}
function okapiHuvud(P, hx, hy, stangt, ora) {
  // stora öron bakåt, små horntappar, ljust ansikte, mörk mule
  rad(P, hx - 3, hy - 2 + (ora ? 1 : 0), ['ab.', 'aab'], { a: OH[1], b: OK[2] });
  P.px(hx, hy - 2, OK[3]); P.px(hx, hy - 3, OK[2]);
  rad(P, hx - 1, hy - 1, ['aaab..', 'aaabb.', 'vvbbbm', '.vvbmm'], { a: OH[0], b: OH[1], v: VIT[0], m: OK[2] });
  if (stangt) { P.px(hx, hy, OK[2]); P.px(hx + 1, hy, OK[2]); }
  else { P.px(hx, hy, GLIMT); P.px(hx + 1, hy, INK); }
}

// ================================================  GULDPÅFÅGEL  ================================================
const GU = [0xfff4b0, 0xf8d458, 0xdca434, 0xac7424];
const TU = [0x9af0e4, 0x3ec8c0, 0x2a98a4, 0x1e6880];
function pafOga(P, x, y, stor) {
  if (stor) { rad(P, x - 1, y - 1, ['yay', 'abc', 'ycy'], { a: TU[1], b: TU[3], c: TU[2], y: GU[0] }); }
  else { P.px(x, y, TU[2]); P.px(x, y - 1, TU[1]); }
}
// huvud med tofs: (hx, hy) = hjässan
function pafHuvud(P, hx, hy, stangt) {
  rad(P, hx, hy - 3, ['k.k.k', 'g.g.g', '.g.g.'], { k: TU[1], g: GU[2] });
  rad(P, hx, hy, ['.aaa.', 'aawea', '.abaab', '..cc.'], { a: GU[1], b: GU[2], c: TU[2], w: VIT[0], e: INK });
  P.px(hx + 5, hy + 2, PAL.tra[2]);
  if (stangt) { P.px(hx + 3, hy + 1, GU[3]); P.px(hx + 4, hy + 1, GU[2]); }
}
function guldpafagel(P, f) {
  const fy = 18, lie = f === 5, eat = f === 4, by = (f === 3 ? -1 : 0) + (lie ? 3 : 0);
  if (f === 1) {   // slår ut stjärten som en solfjäder
    // halvcirkel, lite högre än bred, med strålar och en ljus kant
    const cx = 10, cy = 15, RX = 9, RY = 11.5;
    for (let y = 1; y <= 15; y++) for (let x = 1; x <= 19; x++) {
      const dx = (x - cx) / RX, dy = (y - cy) / RY, d = Math.hypot(dx, dy); if (d > 1) continue;
      const ang = Math.atan2(dy, dx), straale = Math.floor((ang + Math.PI) / (Math.PI / 12)) % 2;
      P.px(x, y, d > 0.88 ? GU[0] : d < 0.3 ? GU[3] : straale ? GU[1] : GU[2]);
    }
    // ögonfläckar: yttre bågen stora, inre små
    for (let k = 0; k <= 4; k++) { const a = Math.PI * (1.1 + k * 0.2); pafOga(P, Math.round(cx + Math.cos(a) * RX * 0.7), Math.round(cy + Math.sin(a) * RY * 0.7), 1); }
    for (let k = 0; k <= 3; k++) { const a = Math.PI * (1.2 + k * 0.2); pafOga(P, Math.round(cx + Math.cos(a) * RX * 0.42), Math.round(cy + Math.sin(a) * RY * 0.42), 0); }
  } else {
    // släp längs marken
    for (let x = 1; x <= 11; x++) {
      const t = (11 - x) / 10, top = Math.round(11 + by + t * 4.5), bot = Math.min(fy - (lie ? 0 : 1), Math.round(13 + by + t * 3.2));
      for (let y = top; y <= bot; y++) P.px(x, y, y === top ? GU[1] : (x + y) % 3 === 0 ? GU[3] : GU[2]);
    }
    [[3, 15], [6, 14], [9, 13]].forEach(([x, y]) => pafOga(P, x, y + by + (lie ? -1 : 0), 0));
  }
  // ben
  if (!lie) {
    const l = f === 2 ? [1, 0] : f === 3 ? [0, 1] : [0, 0];
    [[11, l[0]], [13, l[1]]].forEach(([x, d], i) => { for (let y = 15 + by; y <= fy - d; y++) P.px(x + (i ? d : -d), y, i ? 0xa07048 : 0x7c5034); P.px(x + 1 + (i ? d : -d), fy - d, i ? 0xa07048 : 0x7c5034); });
  }
  const KR = [0xf8d050, 0xe0a83c, 0xbc842c, 0x8c5a20];   // kroppen en ton djupare än stjärten
  blob(P, 13, 12.5 + by, 3.6, 3, KR);
  rad(P, 11, 11 + by, ['bcb.', '.cbc', '..c.'], { b: KR[2], c: KR[3] });   // vinge
  // hals och huvud
  if (eat) {
    for (let i = 0; i < 4; i++) { P.px(14 + i, 10 + i + by, TU[1]); P.px(15 + i, 10 + i + by, TU[2]); }
    pafHuvud(P, 15, 13, false);
    rad(P, 19, 16, ['.g', 'g.'], { g: PAL.gras[2] });
    return;
  }
  const hy = lie ? 9 : 5 + by;
  if (!lie) for (let y = hy + 3; y <= 11 + by; y++) { P.px(14, y, TU[0]); P.px(15, y, TU[1]); P.px(16, y, TU[2]); }
  pafHuvud(P, 14, hy, lie);
}

// ================================================  KOMODOVARAN  ================================================
const KO = [0xc8b694, 0xa48e6e, 0x806a54, 0x5e4c40];
const KOB = [0xe0d0aa, 0xcab88e];   // ljus buk och hals
function komodo(P, f) {
  const fy = 8, lie = f === 5, eat = f === 4;
  // gång: krypande, benen växlar och kroppen slingrar
  const st = f === 2 ? 1 : f === 3 ? -1 : 0, by = lie ? 1 : 0;
  const pal = { a: KO[1], b: KO[2], c: KO[3], k: 0xf0e4cc };
  // bortre ben (mörka, skymtar under kroppen)
  const farB = (x, d) => { if (lie) return; rad(P, x + d, 6, ['cc', '.c', 'ccc'], pal); };
  farB(10, -st); farB(20, st);
  // svans: tjock vid roten, smal spets som släpar
  for (let x = 1; x <= 9; x++) {
    const t = (x - 1) / 8, cy = 6.6 - t * 1.8 + (x < 5 ? st * 0.5 * (5 - x) / 4 : 0), half = 0.2 + t * 1.6;
    const y0 = Math.round(cy - half), y1 = Math.round(cy + half);
    for (let y = y0; y <= y1; y++) P.px(x, y + by, y === y0 ? KO[1] : y === y1 && y1 > y0 ? KO[3] : KO[2]);
  }
  blob(P, 14, 4.6 + by, 7.8, 2.2, KO);
  tona(P, 8, 6 + by, 20, 6 + by, (x, y, c) => KO.includes(c) ? KOB[1] : null);   // ljus buk
  // fjäll: ljusa och mörka prickar i rader
  [[8, 4], [11, 3], [14, 4], [17, 3], [10, 5], [13, 5], [16, 5], [19, 4], [12, 4], [18, 5]].forEach(([x, y], i) => { const yy = y + by; if (KO.includes(P.get(x, yy))) P.px(x, yy, i % 3 === 2 ? KO[3] : i % 2 ? KO[2] : KO[0]); });
  // närmre ben: armbåge utåt, klor fram
  const benN = (x, d, fram) => {
    if (lie) { rad(P, x, 6 + by, ['aab', 'kbbk'], pal); return; }
    rad(P, x + d, 5, fram ? ['aa..', '.ab.', '.abb', '.bkbk'] : ['.aa.', 'aab.', 'ab..', 'kbbk'], pal);
  };
  benN(6, st, 0); benN(17, -st, 1);
  // hals och huvud: platt, långt, med tung käke
  const hd = eat ? 1 : 0, hx = 18, hy = 3 + by + hd;
  // långt, smalt huvud som smalnar av mot nosen
  rad(P, hx, hy, ['.aaa...', 'aAAAaa.', 'aaaaaab', 'BBBBbc.'], { A: KO[0], a: KO[1], b: KO[2], c: KO[3], B: KOB[1] });
  P.px(hx + 3, hy + 3, KO[3]); P.px(hx + 4, hy + 2, KO[3]); P.px(hx + 5, hy + 2, KO[3]);   // munlinje
  if (lie) { P.px(hx + 2, hy + 1, KO[3]); P.px(hx + 3, hy + 1, KO[3]); }
  else { P.px(hx + 2, hy + 1, GLIMT); P.px(hx + 3, hy + 1, INK); P.px(hx + 2, hy, KO[3]); P.px(hx + 3, hy, KO[3]); }
  // kluven gul tunga
  if (f === 1) { P.px(hx + 6, hy + 2, PAL.gul[2]); P.px(hx + 7, hy + 2, PAL.gul[1]); P.px(hx + 8, hy + 1, PAL.gul[1]); P.px(hx + 8, hy + 3, PAL.gul[1]); }
  if (eat) rad(P, hx + 5, hy + 3, ['rR', 'Rr'], { r: PAL.rod[1], R: PAL.rod[2] });
}

// ================================================  ÄGG  ================================================
const AGG_FORM = ['..xxxx..', '.xxxxxx.', '.xxxxxx.', 'xxxxxxxx', 'xxxxxxxx', 'xxxxxxxx', 'xxxxxxxx', 'xxxxxxxx', '.xxxxxx.', '..xxxx..'];
function agg(P, R, prickar, spricka) {
  AGG_FORM.forEach((s, j) => { for (let i = 0; i < 8; i++) if (s[i] === 'x') {
    const nx = (i - 3.5) / 4, ny = (j - 4.8) / 5, v = ny * 0.85 + nx * 0.4, T = [-0.5, 0.05, 0.55];
    let k = 0; while (k < 3 && v >= T[k]) k++; P.px(1 + i, 1 + j, R[k]);
  } });
  prickar.forEach(([x, y, c]) => P.px(x, y, c));
  if (spricka) [[1, 6], [2, 5], [3, 6], [4, 5], [5, 6], [6, 5], [7, 6], [8, 5]].forEach(([x, y], i) => P.px(x, y + (i % 2 && i > 3 ? 1 : 0), spricka));
}

export const DJUR_C = {
  elefant: { w: 34, h: 26, ram: 6, rita: elefant },
  isbjorn: { w: 28, h: 18, ram: 6, rita: isbjorn },
  panda: { w: 22, h: 17, ram: 6, rita: panda },
  gorilla: { w: 20, h: 20, ram: 6, rita: gorilla },
  tiger: { w: 28, h: 16, ram: 6, rita: tiger },
  snoleopard: { w: 26, h: 15, ram: 6, rita: snoleopard },
  okapi: { w: 22, h: 22, ram: 6, rita: okapi },
  guldpafagel: { w: 22, h: 20, ram: 6, rita: guldpafagel },
  komodo: { w: 28, h: 10, ram: 6, rita: komodo },
};

export const AGG_C = {
  guldpafagel: { w: 10, h: 12, ram: 2, rita(P, f) {
    agg(P, [0xfff4b0, 0xf8d458, 0xdca434, 0xac7424], [[6, 7, TU[1]], [3, 8, TU[2]], [7, 4, TU[2]]], f ? 0x7c4a20 : 0);
    // glitter: ett ljust kors och en liten stjärna
    if (!f) { P.px(3, 3, 0xffffff); P.px(2, 3, 0xfff4b0); P.px(4, 3, 0xfff4b0); P.px(3, 2, 0xfff4b0); P.px(3, 4, 0xfff4b0); }
    P.px(6, 9, 0xfff4b0);
  } },
  komodo: { w: 10, h: 12, ram: 2, rita(P, f) {
    agg(P, [0xfff4dc, 0xf2e0b8, 0xe0c890, 0xc8a468], [[3, 4, 0xb08a60], [6, 3, 0xc8a468], [5, 6, 0xb08a60], [2, 8, 0xc8a468], [7, 8, 0x9c7a48], [4, 9, 0xb08a60]], f ? 0x7c5a3a : 0);
  } },
};
