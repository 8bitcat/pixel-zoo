// js/art/djur-b.js – Pixel Zoo, djur B (Drömgården-stilen, ritat i kod med window.ARK).
// Sköldpadda, uggla, giraff, säl, krokodil, lemur, varg, papegoja och lejon + ägg för de äggläggande.
// Alla vända åt höger, fötterna på rad h−2, 1 bildpunkt tom kant (renderaren lägger sel-out-konturen).
// Rutor: 0 står · 1 står (blink/svans/öra) · 2–3 går · 4 äter · 5 sover.
const A = window.ARK, PAL = A.PAL;
const INK = 0x2a1c1e, GL = 0xfff8ec;

// ---------- små verktyg ovanpå ARK.Pix ----------
function V(P){
  const px = (x, y, c) => P.px(x, y, c);
  const T = {
    px,
    r: (x, y, w, h, c) => P.rect(x, y, w, h, c),
    // rader med tecken → färger ur pal ('.' och okända tecken hoppas över)
    a(x, y, rows, pal){ for(let j = 0; j < rows.length; j++){ const s = rows[j]; for(let i = 0; i < s.length; i++){ const c = pal[s[i]]; if(c != null) px(x + i, y + j, c); } } },
    del(x, y){ if(x >= 0 && y >= 0 && x < P.w && y < P.h) P.d[y * P.w + x] = -1; },
    // yta: '#' fylls med rampen R (ljus kant upptill/vänster, skugga nedtill/höger, mörkare nedre band),
    // andra tecken tas ur pal.
    yta(x0, y0, rows, R, pal = {}, band = 0.6){
      const H = rows.length, n = R.length;
      const is = (i, j) => j >= 0 && j < H && i >= 0 && i < rows[j].length && rows[j][i] !== '.' && rows[j][i] !== ' ';
      for(let j = 0; j < H; j++) for(let i = 0; i < rows[j].length; i++){
        const ch = rows[j][i];
        if(ch === '#'){
          const fr = H > 1 ? j / (H - 1) : 0;
          let t = fr < band ? 1 : 2;
          if(!is(i, j - 1)) t = 0; else if(!is(i - 1, j) && fr < 0.5) t = 0;
          if(!is(i, j + 1)) t = n - 1; else if(!is(i + 1, j)) t = Math.max(t, 2);
          px(x0 + i, y0 + j, R[Math.min(t, n - 1)]);
        } else if(pal[ch] != null) px(x0 + i, y0 + j, pal[ch]);
      }
    },
    // rund kropp, ljus uppifrån vänster
    blob(cx, cy, rx, ry, R){
      for(let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for(let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++){
        const nx = (x - cx) / rx, ny = (y - cy) / ry; if(nx * nx + ny * ny > 1.02) continue;
        const s = ny * 0.85 + nx * 0.3; px(x, y, R[Math.min(R.length - 1, s < -0.45 ? 0 : s < 0.25 ? 1 : s < 0.72 ? 2 : 3)]);
      }
    },
    // färga bara där det redan finns något (fläckar inne i en kropp)
    pa(x, y, c){ if(P.get(x, y) >= 0) px(x, y, c); },
  };
  return T;
}
// gång: benförskjutning för ruta 2/3 (diagonala benpar växlar)
const steg = f => f === 2 ? 1 : f === 3 ? -1 : 0;

// =====================================================  SKÖLDPADDA  =====================================================
const SK = { a: 0xd4bc66, b: 0xa89448, c: 0x7c6c38, M: 0x4e4a2a, m: 0x646034, R: 0xd8b874, r: 0xa48852,
  k: [0xc8bca0, 0xa09478, 0x7c7060, 0x5c5248] };
function skoldpadda(P, f){
  const t = V(P), K = SK.k, sov = f === 5, by = sov ? 1 : (f === 2 ? -1 : 0), y0 = 2 + by;
  const pal = { a: SK.a, b: SK.b, c: SK.c, M: SK.M, m: SK.m, R: SK.R, r: SK.r, h: K[0], H: K[1], n: K[2], N: K[3], K: INK, e: K[3], g: 0x86c04a, G: 0x4c8a36 };
  if(!sov){
    const s = steg(f);
    const ben = (x, dx, lyft, far) => { for(let y = y0 + 4; y <= 8 - lyft; y++){ t.px(x + dx, y, far ? K[3] : K[1]); t.px(x + dx + 1, y, far ? K[3] : K[2]); } };
    ben(5, -s, 0, true); ben(10, s, 0, true);
    ben(3, s, f === 3 ? 1 : 0, false); ben(8, -s, f === 2 ? 1 : 0, false);
    t.px(1, y0 + 3, K[2]);                                                   // svans
  } else { t.a(3, 8, ['N.....N'], pal); }
  // skal: ljusa plattor, mörka fogar, ljus kant nederst
  t.a(2, y0, ['...aaab...', '.aaMabbMm.', 'abbMbbcMcm', 'MMcMMcMMcm', 'RRRRRRRRRr'], pal);
  // huvud
  if(sov){ t.a(11, y0 + 2, ['N', 'n'], pal); return; }
  if(f === 4){ t.a(11, y0 + 2, ['HH..', 'Hhh.', '.hKh', '.HHH', '..gG'], pal); return; }
  const hy = y0 + (f === 1 ? 0 : 1);
  t.a(11, hy, ['.hh.', 'hhKh', 'Hhhh', 'NHH.', 'NN..'], pal);
}

// =======================================================  UGGLA  =======================================================
const UG = { b: [0xdcac70, 0xb48050, 0x8c5c38, 0x643e26], f: [0xfff0d0, 0xf0dcb0, 0xd8bc88], y: [0xfff0a0, 0xf6d050], n: 0xd8a030 };
function uggla(P, f){
  const t = V(P), B = UG.b, F = UG.f;
  const sov = f === 5, by = sov || f === 2 ? 1 : 0;
  const hx = 0, hy = f === 4 ? 2 : 0;
  const pal = { T: B[2], B: B[1], b: B[0], D: B[3], f: F[0], F: F[1], c: F[1], C: F[2], v: B[2], W: B[2], w: B[3],
    Y: UG.y[1], y: UG.y[0], K: INK, n: UG.n, N: 0xa87020, e: B[2], o: 0xd8a030, O: 0xa87020 };
  // kropp
  t.yta(1, 6 + by, ['.######.', '########', '########', '########', '.######.'], B, {}, 0.7);
  t.a(1, 6 + by, ['..cccc..', '.WccccW.', '.WcvcvW.', '.WCcvCw.', '..wCCw..'], pal);
  if(sov) t.a(1, 10 + by, ['.DDDDDD.'], pal);
  // fötter (ruta 2: hukar, ruta 3: lyfter ena foten)
  if(!sov){
    const rf = f === 3 ? 1 : 0;
    t.a(3, 11, ['oO'], pal); t.a(6, 11 - rf, ['oO'], pal);
    if(f === 4){ t.px(8, 11, 0xff9a84); t.px(7, 11, 0xe8604c); }       // en mask
  }
  // huvud
  const X = 1 + hx, Y = 1 + by + hy;
  t.a(X, Y, sov ? ['........', '.bBBBBB.', 'bBffffBB', 'BfeefeeB', 'BffnfffB', '.BBNBBB.']
    : ['T.....T.', 'TbBBBBBT', 'bBffffBB', 'BYyfYyFB', 'BYKfYKFB', '.BBnNBB.'], pal);
  if(f === 1) t.a(X, Y + 3, ['BffffFFB', 'BeefeeFB'], pal);
  if(!sov && f !== 1){ t.px(X + 1, Y + 3, GL); t.px(X + 4, Y + 3, GL); }
}

// ======================================================  GIRAFF  ======================================================
const GI = { g: [0xffe6b0, 0xf4c878, 0xd8a458, 0xb07c3c], p: [0xc87a3c, 0xa45e2c, 0x7c4424], h: [0x8c5a3c, 0x5e3a28], m: 0x9c5a2c };
// fläckmönster: tegel med rundade hörn, rör sig med kroppen (ox, oy)
function giraffFlack(t, P, mask, ox, oy, st = 4){
  for(let y = 0; y < P.h; y++) for(let x = 0; x < P.w; x++){
    if(!mask(x, y)) continue;
    const ly = y - oy, rad = Math.floor(ly / st), lx = x - ox + (rad & 1) * 2, kol = Math.floor(lx / st);
    const iy = ((ly % st) + st) % st, ix = ((lx % st) + st) % st;
    if(iy === st - 1 || ix === st - 1) continue;                         // ljusa linjer mellan fläckarna
    if((iy === 0 || iy === st - 2) && (ix === 0 || ix === st - 2) && A.hash(kol * 3 + (ix >> 1), rad * 5 + (iy >> 1), 7) < 0.45) continue; // rundade hörn
    const c = P.get(x, y); if(c < 0) continue;
    const ti = GI.g.indexOf(c); if(ti < 0) continue;
    t.px(x, y, GI.p[Math.max(0, Math.min(2, ti - 1))]);
  }
}
function giraff(P, f){
  const t = V(P), G = GI.g;
  const sov = f === 5, eat = f === 4, by = f === 2 ? -1 : 0, s = steg(f);
  const kropp = new Set(), hals = new Set();
  // ben (långa, smala, mörka hovar, knän)
  if(!sov){
    const ben = (x, dx, far, lyft) => { const c = far ? G[2] : G[1], c2 = far ? G[3] : G[2];
      for(let y = 22 + by; y <= 34 - lyft; y++){ const xx = x + (y > 27 ? dx : 0); const hov = y >= 33 - lyft;
        t.px(xx, y, hov ? (far ? GI.h[1] : GI.h[0]) : y === 27 ? c2 : c); t.px(xx + 1, y, hov ? GI.h[1] : c2); } };
    ben(7, -s, true, 0); ben(17, s, true, 0);
    ben(4, s, false, f === 3 ? 1 : 0); ben(14, -s, false, f === 2 ? 1 : 0);
  }
  // svans
  const ty = sov ? 28 : 17 + by;
  t.px(2, ty, G[2]); t.px(2, ty + 1, G[2]); t.px(1, ty + 2, G[2]); t.px(1, ty + 3, G[3]);
  t.r(1, ty + 4, 2, 2, GI.h[0]); t.px(1, ty + 6, GI.h[1]);
  // kropp – manke högre än korset
  const ky = sov ? 26 : 15 + by;
  const KR = ['..........#####.', '......##########', '..##############', '################', '################', '################', '.##############.', '..############..', '....########....'];
  t.yta(2, ky, KR, G, {}, 0.65);
  KR.forEach((r, j) => { for(let i = 0; i < r.length; i++) if(r[i] === '#') kropp.add((2 + i) + ',' + (ky + j)); });
  if(sov) t.a(3, 33, ['bbcc.......bbcc.', 'hhH.........hhH.'], { b: G[1], c: G[2], h: GI.h[0], H: GI.h[1] });
  // hals
  const neck = [];
  if(eat) for(let i = 0; i <= 9; i++) neck.push([15 + Math.round(i * 0.45), ky + 1 + i]);
  else for(let i = 0; i <= 11; i++) neck.push([14 + Math.round(i * 0.25), ky + 1 - i]);
  neck.forEach(([x, y]) => { for(let k = 0; k < 4; k++){ t.px(x + k, y, k === 0 ? G[0] : k === 3 ? G[2] : G[1]); hals.add((x + k) + ',' + y); } });
  // kort man längs halsens bakkant
  neck.forEach(([x, y], i) => { if(i > 0 && i < neck.length - 1) t.px(x - 1, y, i & 1 ? GI.m : GI.h[0]); });
  giraffFlack(t, P, (x, y) => kropp.has(x + ',' + y), 2, ky);
  giraffFlack(t, P, (x, y) => hals.has(x + ',' + y) && !kropp.has(x + ',' + y), 1, 0, 3);
  // huvud
  const hp = { a: G[0], b: G[1], c: G[2], d: G[3], K: INK, G: GL, h: GI.h[0], H: GI.h[1], m: 0xffe0b8, M: 0xe8c090, n: 0x8c5a3c, o: 0xd8a458, e: GI.h[0], g: 0x67a63e, q: 0x4c8a36 };
  if(eat){
    const [hx, hy] = [16, ky + 8];
    t.a(hx, hy, ['.H.....', 'Hhcbb..', '.oabbb.', '..bGKbb', '..cbbbm', '...cbmm', '....Mmn', '....gqg'], hp);
    return;
  }
  const hy = ky - 13;
  const oga = (sov || f === 1) ? '.cabeebb' : '.cabGKbb';
  t.a(15, hy, ['..H.H...', '..h.h...', 'ooaabbb.', oga, '..cbbbmm', '...cbmmn', '....cMM.'], hp);
}

// ========================================================  SÄL  ========================================================
const SA = { s: [0xc8bcac, 0xa29484, 0x7e7166, 0x5c524a], b: [0xf0e6d6, 0xe0d4c0], d: 0x6c6058 };
function sal(P, f){
  const t = V(P), S = SA.s, sov = f === 5, eat = f === 4;
  const pal = { a: S[0], b: S[1], c: S[2], d: S[3], K: INK, G: GL, n: 0x4a3a40, W: SA.b[0], w: 0x8a7a70, e: S[3],
    F: 0xa8e4f0, f: 0x6cc4e4, k: 0x3e9ad0, D: S[3] };
  // bakfenor
  t.a(1, 6, f === 3 ? ['....', 'cc..', '.ccc', 'dd..'] : ['cc..', '.cc.', '.ccd', 'dd..'], pal);
  // kropp: rund, tjock bål som lyfter bröstet mot huvudet
  if(sov) t.blob(9.5, 7.3, 7.5, 2.1, S);
  else if(f === 2){ t.blob(9, 6.6, 6.5, 2.8, S); t.blob(13.5, 5, 3, 3.4, S); }
  else if(f === 3){ t.blob(8.5, 7.2, 6.8, 2.2, S); t.blob(13.5, 5.2, 3, 3.2, S); }
  else { t.blob(9, 7, 7, 2.4, S); t.blob(13.5, 5, 3, 3.4, S); }
  // ljus buk vid bröstet och några mörka prickar
  [[14, 7], [15, 6], [15, 7]].forEach(([x, y]) => t.pa(x, y, SA.b[1]));
  (sov ? [[7, 8], [10, 7], [12, 8]] : [[6, 6], [9, 6], [11, 7], [7, 8], [12, 4]]).forEach(([x, y]) => t.pa(x, y, SA.d));
  // framfena
  if(f === 1) t.a(11, 6, ['.d', 'cd', 'd.'], pal); else if(!sov) t.a(11, 8, ['cd.', '.dd'], pal);
  // huvud
  if(sov){
    t.a(13, 4, ['.aab..', 'aabbbb', 'abeebn', 'bbbWWw', '.cbbc.'], pal);
    return;
  }
  const hx = 13, hy = eat ? 2 : 1;
  t.a(hx, hy, ['.aabb.', 'aabbbb', f === 1 ? 'abbbbn' : 'abGKbn', f === 1 ? 'bbeeWW' : 'bbKKWW', 'bbbWwW', '.cbbc.'], pal);
  if(eat) t.a(16, hy + 4, ['Ff', 'fk', 'fk', 'k.'], pal);
}

// =====================================================  KROKODIL  =====================================================
const KO = { o: [0xb8bc6c, 0x8e9c4c, 0x6a7c3c, 0x4c5c30], b: [0xece0a4, 0xccbc80], y: 0xf6d050 };
function krokodil(P, f){
  const t = V(P), O = KO.o, sov = f === 5, s = steg(f), by = sov ? 1 : 0;
  const pal = { a: O[0], b: O[1], c: O[2], d: O[3], Y: KO.y, K: INK, w: GL, r: 0xe8604c, R: 0xc23e3a, B: KO.b[0], C: KO.b[1], n: O[3],
    F: 0xa8e4f0, f: 0x6cc4e4, k: 0x3e9ad0 };
  // ben, utåtsträckta
  if(!sov){
    const ben = (x, dx, far) => { const c = far ? O[3] : O[1], c2 = far ? O[3] : O[2];
      t.px(x + dx, 7, c); t.px(x + dx + 1, 7, c2); t.px(x + dx - 1, 8, c); t.px(x + dx, 8, c2); t.px(x + dx + 1, 8, c2); };
    ben(11, -s, true); ben(20, s, true); ben(7, s, false); ben(16, -s, false);
  }
  // kropp + svans (svansen slingrar när den kryper)
  const sv = f === 2 ? -1 : f === 3 ? 1 : 0;
  const KB = [
    '.......##############....',
    '....###################..',
    '.#######################.',
    '########################.',
    '.....###############.....'];
  if(sv < 0) KB[3] = '.' + KB[3].slice(1);
  if(sv > 0) KB[2] = '#' + KB[2].slice(1);
  t.yta(1, 3 + by, KB, O, {}, 0.55);
  // buk
  for(let x = 6; x <= 20; x++) t.pa(x, 7 + by, x & 1 ? KO.b[1] : KO.b[0]);
  // taggig rygg och sköldar
  for(let x = 3; x <= 21; x += 2) t.px(x, 2 + by + (x < 8 ? 1 : 0), O[3]);
  for(let x = 9; x <= 20; x += 3){ t.pa(x, 4 + by, O[2]); t.pa(x + 1, 5 + by, O[2]); }
  // huvud
  const hx = 20, hy = 3 + by;
  if(f === 1){   // gapar
    t.a(hx, hy - 1, ['..dY.....', '.abbbbbb.', 'bbbbbbbbn', 'bwrwrwrw.', 'brRRRRR..', 'CBwBwBB..'], pal);
    t.px(hx + 3, hy - 1, KO.y); t.px(hx + 4, hy - 1, INK);
    return;
  }
  t.a(hx, hy, ['..dY.....', 'abbbbbbb.', 'bbbbbbbbn', 'cwcwcwcw.', 'CBBBBB...'], pal);
  if(sov){ t.px(hx + 3, hy, O[2]); } else t.px(hx + 4, hy, INK);
  if(f === 4) t.a(hx + 7, hy + 2, ['F.', 'fk', 'f.', 'k.'], pal);
}

// =======================================================  LEMUR  =======================================================
const LE = { g: [0xd0c8bc, 0xa8a094, 0x847c74, 0x605852], w: [0xfff8ec, 0xf0e4cc, 0xd8c8ac], d: [0x4e4246, 0x3a3034], y: 0xf6d050 };
function lemur(P, f){
  const t = V(P), G = LE.g, sov = f === 5, eat = f === 4, by = f === 2 ? 1 : 0, s = steg(f);
  const pal = { a: G[0], b: G[1], c: G[2], d: G[3], w: LE.w[0], W: LE.w[1], x: LE.w[2], K: LE.d[1], E: LE.d[0], Y: LE.y, r: 0xe8604c, R: 0xc23e3a, e: LE.d[0] };
  if(sov){
    // ihoprullad boll med svansen runt om
    t.yta(3, 9, ['..######..', '.########.', '##########', '##########', '.########.'], G, {}, 0.6);
    t.a(4, 11, ['.WWWW', 'WWWW'], pal);
    t.a(8, 8, ['.x..x', 'bbbbb', 'beebb', 'wwwwK', '.www.'], pal);
    for(let x = 2; x <= 12; x++) t.px(x, 14, (x & 1) ? LE.d[0] : LE.w[0]);
    [[2, 13], [2, 12], [3, 11]].forEach(([x, y], i) => t.px(x, y, i & 1 ? LE.w[0] : LE.d[0]));
    return;
  }
  // svans: lång, svartvitt ringad, böjd uppåt
  const w = f === 1 ? 1 : 0;
  const svans = [[3, 9 + by], [2, 8 + by], [2, 7 + by], [1, 6 + by], [1, 5 + by], [1, 4 + by], [1, 3 + by], [2 + w, 2 + by], [3 + w, 1 + by]];
  svans.forEach(([x, y], i) => { const d = i & 1; t.px(x, y, d ? LE.d[0] : LE.w[0]); t.px(x + 1, y, d ? LE.d[1] : LE.w[1]); });
  // ben
  const ben = (x, dx, far, lyft) => { for(let y = 11 + by; y <= 14 - lyft; y++) t.px(x + dx, y, far ? G[3] : (y === 14 - lyft ? G[2] : G[1])); };
  ben(6, -s, true, 0); ben(11, s, true, 0);
  ben(4, s, false, f === 3 ? 1 : 0); ben(9, -s, false, f === 2 ? 1 : 0);
  // kropp
  t.yta(3, 8 + by, ['.#######.', '#########', '#########', '.#######.'], G, {}, 0.55);
  t.a(3, 8 + by, ['', '', '...WWWWW.', '....xxx'], pal);
  // huvud: grå hjässa, ljusa öron bakåt, vitt ansikte, mörk ögonfläck, spetsig mörk nos
  if(eat){
    t.a(7, 8 + by, ['x.x...', 'bxbb..', 'bbbbbw', 'bEYEww', '.wwEwK', '..wrR.'], pal);
    return;
  }
  t.a(7, 4 + by, ['x.x...', 'bxbb..', 'bbbbbw', f === 1 ? 'bEEEww' : 'bEYEww', 'wwEwwK', '.wwW..'], pal);
}

// =======================================================  VARG  =======================================================
const VA = { g: [0xe4d8c4, 0xbcae98, 0x988a78, 0x6e6458], s: [0x8a7c6c, 0x645a50], c: [0xfff0dc, 0xead8bc], n: 0x3a2c2c, y: 0xf6c050 };
function varg(P, f){
  const t = V(P), G = VA.g, sov = f === 5, eat = f === 4, by = f === 2 ? 1 : 0, s = steg(f);
  const pal = { a: G[0], b: G[1], c: G[2], d: G[3], S: VA.s[0], s: VA.s[1], w: VA.c[0], W: VA.c[1], K: INK, n: VA.n, Y: VA.y, e: VA.s[1], p: 0xe8604c, P: 0xc87a3c, r: 0xd8986e };
  if(sov){
    // ligger ihoprullad, nosen på tassarna, svansen runt fram
    t.yta(3, 10, ['...########...', '.############.', '##############', '##############', '.############.'], G, {}, 0.55);
    t.a(3, 10, ['...SSSSSSSS', '.SSSSSSSSSss', '..SsSSsss'], pal);
    t.a(2, 13, ['cbbbbbbbbbc', '.dbbbbbbbbbc'], pal);
    t.a(13, 8, ['.S.S....', 'SbSb....', 'bbbbbb..', 'beebbbbn', '.wwwwww.', '..ww....'], pal);
    return;
  }
  // yvig svans med mörk spets (ruta 1: viftar uppåt)
  t.a(1, 4 + by, f === 1 ? ['.aS..', 'abSS.', 'abbSS', 'abbc.', 'abc..', 'dd...'] : ['....S', '...aS', '..abS', '.abbc', '.abbc', 'abbc.', 'abc..', 'dd...', 'd....'], pal);
  // ben
  const ben = (x, dx, far, lyft) => { for(let y = 10 + by; y <= 14 - lyft; y++){ const fot = y === 14 - lyft; t.px(x + dx, y, far ? G[3] : fot ? G[0] : G[1]); t.px(x + dx + 1, y, far ? G[3] : G[2]); } };
  ben(8, -s, true, 0); ben(15, s, true, 0);
  ben(5, s, false, f === 3 ? 1 : 0); ben(13, -s, false, f === 2 ? 1 : 0);
  // kropp med mörkare sadel och ljus buk
  t.yta(4, 6 + by, ['..#########.', '############', '############', '############', '.##########.'], G, {}, 0.6);
  t.a(4, 6 + by, ['..SSSSSSSs', '.SSSSSSSsss', '...Sssss', '......wwW', '......WW'], pal);
  // huvud: spetsiga öron, ljusa kinder, lång nos
  if(eat){
    t.a(13, 6 + by, ['.S..S...', 'SSbSS...', 'Sbbbbb..', 'bbYKbbb.', 'wwbbbbbb', '.wwwwwwn', '.....rP.'], pal);
    return;
  }
  const oga = f === 1 ? 'abbeebbb.' : 'abbYKbbb.';
  t.a(12, 1 + by, [f === 1 ? '...S.....' : '..S..S...', '.SS.SS...', '.SbbSbb..', oga, 'wbbbbbbbn', 'wwwwwwww.', '.wwwW....', '..wW.....'], pal);
}

// =====================================================  PAPEGOJA  =====================================================
const PA = { r: [0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636], y: [0xfff0a0, 0xf6d050, 0xd8a030], b: [0xb8d8ff, 0x5a90dc, 0x3d6cb8, 0x284a88] };
function papegoja(P, f){
  const t = V(P), R = PA.r, sov = f === 5, eat = f === 4, by = f === 2 ? 1 : 0;
  const pal = { R: R[1], r: R[2], q: R[3], L: R[0], W: GL, w: 0xf0e4cc, K: INK, H: 0xf0e4cc, h: 0x4a3a40, Y: PA.y[1], y: PA.y[0], j: PA.y[2],
    B: PA.b[1], b: PA.b[2], c: PA.b[3], l: PA.b[0], o: 0x8a8278, O: 0x645e58, e: R[3] };
  // stjärt
  t.a(1, 9, ['.rR', 'brr', 'bb.', 'c..'], pal);
  // fötter
  if(!sov){ const l = f === 2 ? 1 : 0, r = f === 3 ? 1 : 0; t.a(4, 12 - l, ['oO'], pal); t.a(6, 12 - r, ['oO'], pal); }
  // kropp
  t.yta(2, 5 + by + (sov ? 1 : 0), ['..####..', '.######.', '.######.', '.######.', '..#####.', '...###..'], R, {}, 0.7);
  // vinge (ruta 1 flaxar: vingen uppåt)
  if(f === 1) t.a(1, 1 + by, ['l...', 'Bl..', 'BBy.', 'bBYy', '.bYY', '..YY'], pal);
  else t.a(2, 6 + by + (sov ? 1 : 0), ['.yY..', 'yYYY.', 'YjBB.', 'BBBb.', 'bBbc.', '.bc..'], pal);
  // huvud
  if(sov){ t.a(3, 3, ['.LRR..', 'LRRRR.', 'RWWRR.', 'RheRrH', '.RRrrh'], pal); return; }
  const hx = 2, hy = (eat ? 4 : 1) + by;
  t.a(hx, hy, ['.LRR..', 'LRRRHH', 'RWKRHHH', 'RwWRhhH', '.RRRhh.'], pal);
  if(eat){ t.px(hx + 5, hy + 5, 0xd8a030); t.px(hx + 6, hy + 5, 0xa87020); }
}

// ======================================================  LEJON  ======================================================
const LJ = { g: [0xffe2a4, 0xf4c674, 0xd8a052, 0xb07c38], m: [0xe4944e, 0xbc6430, 0x904428, 0x662e20] };
const MAN = ['...####...', '.#######..', '#########.', '##########', '##########', '##########', '##########', '#########.', '#########.', '.########.', '..######..', '...####...'];
function lejonHuvud(t, x, y, pal, slut){
  t.yta(x, y, MAN, LJ.m, {}, 0.55);
  t.a(x, y, ['', '..L..m', '.L..m..m', '...m', '.L', '..m', '.L..m', '...m', '.m..m', '..m..m'], pal);   // lockar
  // ansiktet i profil, nosen sticker ut ur manen åt höger
  t.a(x + 5, y + 2, ['.cc....', 'aaaa...', 'aaaab..', slut ? 'acaabb.' : 'aKaabb.', slut ? 'aaabwwN' : 'akabwwN', 'bbbwwww', '.ccwWW.'], pal);
}
function lejon(P, f){
  const t = V(P), G = LJ.g, M = LJ.m, sov = f === 5, eat = f === 4, by = f === 2 ? 1 : 0, s = steg(f);
  const pal = { a: G[0], b: G[1], c: G[2], d: G[3], M: M[1], m: M[2], L: M[0], D: M[3], K: INK, k: 0x5e3a30, N: 0x8c4a3a, w: 0xfff0d0, W: 0xe8d0a8, r: 0xc23e3a, R: 0xe8604c, x: 0xfff0d0 };
  if(sov){
    t.a(1, 14, ['.c', 'c.', 'cMM', '.DM'], pal);
    t.yta(3, 12, ['...###########..', '.##############.', '################', '################', '.##############.', '..#############.'], G, {}, 0.6);
    t.a(3, 12, ['', '', '', '', '...WWWWWW', ''], pal);
    lejonHuvud(t, 13, 6, pal, true);
    t.a(19, 17, ['aaab.'], pal);
    return;
  }
  // svans med tofs (ruta 1: tofsen svänger upp)
  if(f === 1) t.a(1, 4 + by, ['DM..', 'Mm..', '.c..', '.c..', '..cc'], pal);
  else t.a(1, 8 + by, ['..cc', '.c..', 'c...', 'c...', 'DM..', 'Mm..'], pal);
  // ben
  const ben = (x, dx, far, lyft) => { for(let y = 12 + by; y <= 17 - lyft; y++){ const fot = y === 17 - lyft;
    t.px(x + dx, y, far ? G[3] : fot ? G[0] : G[1]); t.px(x + dx + 1, y, far ? G[3] : fot ? G[1] : G[1]); if(!far) t.px(x + dx + 2, y, G[2]); } };
  ben(7, -s, true, 0); ben(17, s, true, 0);
  ben(4, s, false, f === 3 ? 1 : 0); ben(14, -s, false, f === 2 ? 1 : 0);
  // kropp
  t.yta(3, 7 + by, ['.############..', '###############', '###############', '###############', '###############', '.#############.'], G, {}, 0.6);
  t.a(3, 7 + by, ['', '', '', '', '...WWWWWWW', '....WWWW'], pal);
  // man + huvud
  if(eat){ lejonHuvud(t, 13, 5 + by, pal, false); t.a(21, 15, ['RRr', 'wRr'], pal); return; }
  lejonHuvud(t, 13, 1 + by, pal, f === 1);
}

export const DJUR_B = {
  skoldpadda: { w: 16, h: 10, ram: 6, rita: skoldpadda },
  uggla:      { w: 10, h: 13, ram: 6, rita: uggla },
  giraff:     { w: 24, h: 36, ram: 6, rita: giraff },
  sal:        { w: 20, h: 11, ram: 6, rita: sal },
  krokodil:   { w: 30, h: 10, ram: 6, rita: krokodil },
  lemur:      { w: 14, h: 16, ram: 6, rita: lemur },
  varg:       { w: 22, h: 16, ram: 6, rita: varg },
  papegoja:   { w: 10, h: 14, ram: 6, rita: papegoja },
  lejon:      { w: 26, h: 19, ram: 6, rita: lejon },
};

// =========================================================  ÄGG  =========================================================
// 10 × 12: ruta 0 helt, ruta 1 med en spricka
function agg(skal, prickar, rx = 3.6, ry = 4.6){
  return (P, f) => {
    const t = V(P);
    t.blob(4.5, 10.4 - ry, rx, ry, skal);
    t.px(3, 3, GL); t.px(3, 4, skal[0]);
    prickar.forEach(([x, y, c]) => t.pa(x, y, c));
    if(f === 1){ const sp = 0x5e4a3e; [[1, 6], [2, 5], [3, 6], [4, 5], [5, 6], [6, 5], [7, 6], [8, 5]].forEach(([x, y]) => t.pa(x, y, sp)); t.pa(4, 4, sp); t.pa(6, 7, sp); }
  };
}
export const AGG_B = {
  skoldpadda: { w: 10, h: 12, ram: 2, rita: agg([0xfff8ec, 0xf4ead4, 0xe0d0b0, 0xc4b08c], [[6, 4, 0xe0d0b0], [5, 8, 0xe0d0b0], [2, 7, 0xe0d0b0]], 3.9, 3.9) },
  uggla:      { w: 10, h: 12, ram: 2, rita: agg([0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb8a88c], [[6, 4, 0xc8a468], [3, 8, 0xc8a468], [6, 8, 0x9c7a48], [5, 3, 0xc8a468]], 3.7, 4.2) },
  krokodil:   { w: 10, h: 12, ram: 2, rita: agg([0xf8f0dc, 0xeadcbc, 0xd4c098, 0xb09c78], [[2, 5, 0xd4c098], [3, 5, 0xd4c098], [4, 5, 0xd4c098], [5, 5, 0xd4c098], [6, 5, 0xd4c098], [7, 5, 0xb09c78], [3, 8, 0xb09c78]], 3.2, 4.7) },
  papegoja:   { w: 10, h: 12, ram: 2, rita: agg([0xfff4e4, 0xfae0d4, 0xe8c4b4, 0xc89c8c], [[6, 3, 0xe8604c], [3, 7, 0x5a90dc], [6, 8, 0xf6d050], [5, 5, 0xe8604c]]) },
};
