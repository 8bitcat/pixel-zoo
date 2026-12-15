// js/art/djur-a.js – Pixel Zoo, djurgrupp A (Drömgården-stilen, ritat i kod med window.ARK).
// Tio arter, vända åt höger, fötterna på raden h−2. ram 6: 0 står, 1 står (blink/öra/svans), 2–3 går, 4 äter, 5 sover.
// Konturen (sel-out) och markskuggan görs av renderaren. Ägg för anka, flamingo och pingvin i AGG_A.
const A = window.ARK, PAL = A.PAL;
const INK = PAL.kontur, GL = PAL.vitt[0], GRAS = PAL.gras;

// ---------- ritverktyg ovanpå A.Pix ----------
function S(P){
  const o = {
    p(x, y, c){ if(c == null || c < 0) return; P.px(x, y, c); },
    del(x, y){ x = Math.floor(x); y = Math.floor(y); if(x >= 0 && y >= 0 && x < P.w && y < P.h) P.d[y * P.w + x] = -1; },
    r(x, y, w, h, c){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) o.p(x + i, y + j, c); },
    // mönster: en sträng per rad, tecknet slås upp i pal ('.' och okända tecken hoppas över)
    a(x, y, rows, pal){ for(let j = 0; j < rows.length; j++){ const s = rows[j]; for(let i = 0; i < s.length; i++){ const c = pal[s[i]]; if(c !== undefined) o.p(x + i, y + j, c); } } },
    // rund kropp, ljus uppifrån vänster. ramp = [ljus, bas, skugga, mörk]
    blob(cx, cy, rx, ry, ramp, k = [-0.45, 0.25, 0.72]){
      for(let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for(let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++){
        const nx = (x - cx) / rx, ny = (y - cy) / ry; if(nx * nx + ny * ny > 1.02) continue;
        const s = ny * 0.85 + nx * 0.3; o.p(x, y, ramp[Math.min(ramp.length - 1, s < k[0] ? 0 : s < k[1] ? 1 : s < k[2] ? 2 : 3)]); } },
    // kropp av rader (som korna i Drömgården): rader[j] = [x0, bredd]
    kropp(y0, rader, ramp){ const n = rader.length;
      rader.forEach(([x0, w], j) => { for(let i = 0; i < w; i++){ const nx = w > 1 ? (i / (w - 1)) * 2 - 1 : 0, s = (n > 1 ? (j / (n - 1)) * 2 - 1 : 0) + nx * 0.3;
        o.p(x0 + i, y0 + j, ramp[s < -0.62 ? 0 : s < 0.3 ? 1 : s < 0.78 ? 2 : Math.min(3, ramp.length - 1)]); } }); },
    // karta: tecken → ramp [ljus, bas, skugga] (skuggas efter grannarna: fri ovan/vänster = ljus, fri under/höger = skugga)
    // eller ett tal (fast färg). mark(x, y, tecken, färg) får byta färgen (ränder, fläckar).
    karta(x0, y0, rows, reg, mark){
      const H = rows.length, inne = (i, j) => (j >= 0 && j < H && i >= 0 && i < rows[j].length && reg[rows[j][i]] !== undefined) || P.get(x0 + i, y0 + j) >= 0;
      const ut = [];
      for(let j = 0; j < H; j++) for(let i = 0; i < rows[j].length; i++){
        const ch = rows[j][i], r = reg[ch]; if(r === undefined) continue;
        let c;
        if(typeof r === 'number') c = r;
        else { let s = 0; if(!inne(i, j - 1)) s -= 1; if(!inne(i - 1, j)) s -= 0.5; if(!inne(i, j + 1)) s += 1; if(!inne(i + 1, j)) s += 0.5;
          c = r[s < 0 ? 0 : s <= 0.5 ? 1 : Math.min(r.length - 1, s >= 2 ? 3 : 2)]; }
        if(mark){ const m = mark(x0 + i, y0 + j, ch, c); if(m != null) c = m; }
        ut.push([x0 + i, y0 + j, c]);
      }
      ut.forEach(([x, y, c]) => o.p(x, y, c));
    },
    // ett ben: kolumner x..x+bredd−1 från top till fot (fot = raden där hoven/tassen ritas), dx flyttar nedre halvan
    ben(x, top, fot, dx, farg, hov, bredd = 1){
      const mid = Math.floor((top + fot) / 2);
      for(let y = top; y < fot; y++) for(let i = 0; i < bredd; i++) o.p(x + i + (y > mid ? dx : 0), y, farg[Math.min(i, farg.length - 1)]);
      for(let i = 0; i < bredd; i++) o.p(x + i + dx, fot, hov[Math.min(i, hov.length - 1)]);
    },
  };
  return o;
}
// gång: förskjutning för [närmre fram, närmre bak, bortre fram, bortre bak]
const STEG = f => f === 2 ? [1, -1, -1, 1] : f === 3 ? [-1, 1, 1, -1] : [0, 0, 0, 0];
// flytta allt som ritats i P dx/dy (för gupp och vagg)
function flytta(P, dx, dy, fran = 0, till = P.h){
  const d = P.d.slice(); for(let y = fran; y < till; y++) for(let x = 0; x < P.w; x++) P.d[y * P.w + x] = -1;
  for(let y = fran; y < till; y++) for(let x = 0; x < P.w; x++){ const v = d[y * P.w + x]; if(v >= 0) P.px(x + dx, y + dy, v); }
}

/* =====================================  KANIN  ===================================== */
const KANIN = { L: 0xe2caa8, A: 0xbe9e7e, B: 0x9a7c62, C: 0x745c4a, W: GL, w: PAL.vitt[1], N: 0xf0a0a4, n: 0xe07888, K: INK, g: GRAS[3], G: GRAS[1] };
const KANIN_R = [
  ['............', '.....LA.....', '.....LNA....', '......LNLA..', '...LLLLAAAA.', '..LAAAAAKAA.', '.WLAAAAAAAN.', '.WAAAAABwww.', '..BBBBBBBw..', '..CCCB.Bw...'],
  ['............', '......LA....', '.....LNA....', '......LNLA..', '...LLLLAAAA.', '..LAAAAABAA.', '.WLAAAAAAAn.', '.WAAAAABwww.', '..BBBBBBBw..', '..CCCB.Bw...'],
  ['............', '....LLA.....', '.....LNLAA..', '...LLLLAAAA.', '..LAAAAAKAA.', '.WLAAAAAAAN.', '.WAAAAABwww.', '..BBBBBBBw..', '..CB....AB..', '.CC......w..'],
  ['............', '....LA......', '....LNA.....', '.....LNLA...', '...LLLLAAAA.', '..LAAAAAKAA.', '.WLAAAAAAAN.', '.WAAAAABwww.', '..BBBBBBBw..', '...CCCBw....'],
  ['............', '............', '............', '...LA.......', '...LNLA.....', '..LLLLLAA...', '.WLAAAAALAA.', '.WAAAAAAAKA.', '..BBBBBBAAN.', '..CCC.Bwwwg.'],
  ['............', '............', '............', '............', '............', '...LLLLL....', '..LANNNLLA..', '.WLAAAAACAA.', '.WAAAAAAAAN.', '..BBBBBBwww.'],
];
// långa öron: raden med örontopparna dubbleras (ruta 0, 1, 3), annars en tom rad överst
const KANIN_RR = KANIN_R.map((r, f) => [r[0], [0, 1, 3].includes(f) ? r[1] : '............', ...r.slice(1)]);
function ritaKanin(P, f){ S(P).a(0, 0, KANIN_RR[f], KANIN); }

/* =====================================  GET  ===================================== */
const VIT = [GL, PAL.vitt[1], PAL.vitt[2], 0xbca88c];
const GET = { VIT, BEI: [0xf0d4a8, 0xd8b484, 0xb89060, 0x96704a], HORN: [0xd8b47c, 0xb08858, 0x84643e], NOS: 0xe8a8a0, K: INK, D: 0x6a5446, d: 0x4c3a32 };
const GET_HUV = ['.hh.....', '...hh...', '...gggg.', '.eeggggg', '..kggggn', '..kkkgg.', '..kkkbb.', '..kkkb..'];
function getHuvud(s, x, y, sov, blink, utanHals){
  const c = GET, rows = utanHals ? GET_HUV.map(r => r.replace(/k/g, '.')) : GET_HUV;
  s.karta(x, y, rows, { h: c.HORN, g: c.VIT, e: c.BEI, k: c.VIT, n: c.NOS, b: c.VIT.slice(1) });
  if(sov || blink){ s.p(x + 4, y + 3, c.VIT[3]); s.p(x + 5, y + 3, c.VIT[3]); }
  else { s.p(x + 5, y + 3, c.K); }
}
function ritaGet(P, f){
  const s = S(P), c = GET, st = STEG(f), by = f === 3 ? -1 : 0;
  const rygg = (y0) => { s.kropp(y0, [[3, 9], [2, 11], [2, 11], [2, 11], [3, 9]], c.VIT);
    s.kropp(y0, [[5, 5], [4, 6], [5, 4]], c.BEI.slice(0, 3)); };          // beige sadel över ryggen
  if(f === 5){                                     // ligger med benen vikta, huvudet uppe, ögonen stängda
    s.r(3, 14, 4, 1, c.VIT[3]); s.r(9, 14, 4, 1, c.VIT[3]); s.p(6, 14, c.D); s.p(12, 14, c.D);
    rygg(10);
    s.p(1, 10, c.VIT[0]); s.p(1, 11, c.VIT[1]);
    getHuvud(s, 8, 4, 1);
    return;
  }
  const leg = (x, top, dx, far, w) => s.ben(x, top, 14, dx, far ? [c.VIT[3]] : [c.VIT[1], c.VIT[2]], far ? [c.d] : [c.D, c.d], w);
  leg(5, 11 + by, st[3], 1, 1); leg(12, 11 + by, st[2], 1, 1);
  s.p(1, 5 + by, c.VIT[0]); s.p(1, 6 + by, c.VIT[1]); s.p(2, 6 + by, c.VIT[1]);   // svansen
  rygg(6 + by);
  leg(3, 11 + by, st[1], 0, 2); leg(10, 11 + by, st[0], 0, 2);
  if(f === 4){                                     // betar: halsen ned, munnen i gräset
    s.karta(10, 6, ['kkk.', 'kkkk', '.kkk'], { k: c.VIT });
    getHuvud(s, 9, 7, 0, 0, 1); s.p(16, 13, GRAS[3]); s.p(15, 13, GRAS[1]); s.p(16, 12, GRAS[1]);
    return;
  }
  getHuvud(s, 9, 1 + by, 0, f === 1);
  if(f === 1){ s.del(10, 4 + by); s.p(11, 5 + by, c.BEI[1]); }       // örat fälls ned
}

/* =====================================  ALPACKA  ===================================== */
const ALP = { ULL: [GL, 0xf4e8d0, 0xe0cca8, 0xc0a684], ANS: [0xf8e8cc, 0xe8d0ac, 0xc8aa84], NOS: [0xd8b898, 0xb8967a, 0x96745c], K: INK, g: GL, D: 0x6a5448, d: 0x4c3c34 };
const ALP_HUV = ['.e.e...', '.efe...', 'fffff..', '.ffggm.', '..ggmmm', '..kgmm.', '..kkk..'];
function alpHuvud(s, x, y, sov, blink, utanHals){
  const c = ALP, rows = utanHals ? ALP_HUV.slice(0, 6) : ALP_HUV;
  s.karta(x, y, rows, { e: c.ULL.slice(1), f: c.ULL, g: c.ANS, m: c.NOS, k: c.ULL });
  if(sov || blink){ s.p(x + 3, y + 4, c.ANS[2]); s.p(x + 4, y + 4, c.ANS[2]); }
  else { s.p(x + 4, y + 3, c.K); s.p(x + 4, y + 4, c.K); s.p(x + 3, y + 3, c.g); }
  s.p(x + 6, y + 5, c.d);
}
const ALP_BET = ['e....', 'fff..', 'ffgg.', '.fggg', '..gmm', '..mmm'];   // huvudet nedåt när den betar
function ritaAlpacka(P, f){
  const s = S(P), c = ALP, U = c.ULL, st = STEG(f), by = f === 3 ? -1 : 0;
  const ull = (cy) => { s.blob(6.5, cy, 4.8, 2.8, U); [2, 5, 8].forEach(x => s.r(x + 1, Math.round(cy - 3.4), 2, 1, U[0])); [3, 6, 9].forEach(x => s.p(x, Math.round(cy) + 1, U[2])); };
  if(f === 5){                                     // ligger (kush) med halsen uppe, ögonen stängda
    s.r(3, 18, 3, 1, c.D); s.r(9, 18, 3, 1, c.D);
    ull(15.2);
    s.p(1, 14, U[1]); s.p(1, 15, U[2]);
    s.karta(10, 9, ['kkk', 'kkk', 'kkk', 'kkk'], { k: U });
    alpHuvud(s, 8, 4, 1);
    return;
  }
  const leg = (x, dx, far, w) => s.ben(x, 13 + by, 18, dx, far ? [U[3]] : [U[1], U[2]], far ? [c.d] : [c.D, c.d], w);
  leg(5, st[3], 1, 1); leg(11, st[2], 1, 1);
  s.p(1, 10 + by, U[1]); s.p(1, 11 + by, U[2]); s.p(2, 10 + by, U[0]);
  ull(11 + by);
  leg(3, st[1], 0, 2); leg(9, st[0], 0, 2);
  [3, 9].forEach(x => s.r(x, 13 + by, 2, 1, U[1]));                // ullbyxor upptill på benen
  if(f === 4){                                     // betar: halsen snett ned framåt, mulen i gräset
    s.karta(10, 7, ['kkk.', 'kkkk', '.kkk', '..kk'], { k: U });
    s.karta(10, 12, ALP_BET, { e: U.slice(1), f: U, g: c.ANS, m: c.NOS });
    s.p(12, 14, c.K); s.p(13, 14, c.g); s.p(14, 17, c.d);
    return;
  }
  s.karta(10, 6 + by, ['kkk', 'kkk', 'kkk', 'kkk', 'kkk'], { k: U });
  alpHuvud(s, 8, 1 + by, 0, f === 1);
  if(f === 1){ s.del(11, 1 + by); s.p(12, 2 + by, U[1]); }          // örat viker sig
}

/* =====================================  ANKA (gräsandshona)  ===================================== */
const ANKA = { L: 0xdcb88a, A: 0xb88c5c, B: 0x8e6640, C: 0x684a32, H: 0xe6cca2, h: 0x8e6a48, O: 0xf09838, o: 0x8a5a38,
  F: 0xf08a28, f: 0xc8621f, S: 0x3aa0b0, W: GL, K: INK };
const ANKA_R = [
  ['............', '......hhh...', '.....hHKhOO.', '.....HHHHo..', '......HHA...', '.C.LLLLLAA..', '.CLACLALAAB.', '..AACWSSWB..', '...BBBBBBB..', '....FF.Ff...'],
  ['............', '......hhh...', '.....hHhhOO.', '.....HHHHo..', '.C....HHA...', '.C.LLLLLAA..', '..LACLALAAB.', '..AACWSSWB..', '...BBBBBBB..', '....FF.Ff...'],
  ['............', '......hhh...', '.....hHKhOO.', '.....HHHHo..', '......HHA...', '.C.LLLLLAA..', '.CLACLALAAB.', '..AACWSSWB..', '...BBBBBBB..', '...FF...Ff..'],
  ['............', '............', '......hhh...', '.....hHKhOO.', '.....HHHHo..', '.C.LLLHHAA..', '.CLACLALAAB.', '..AACWSSWB..', '...BBBBBBB..', '.....FfF....'],
  ['............', '............', '............', '............', '.C..........', '.CLLLLLA....', '..LACLALhh..', '..AACWSWhKH.', '...BBBBBHHH.', '....FF.FfoO.'],
  ['............', '............', '............', '............', '......hhh...', '.....hHhhOO.', '.C...HHHHo..', '.CLLLLLLAA..', '..ACLCWSSWB.', '...BBBBBBBB.'],
];
function ritaAnka(P, f){ S(P).a(0, 0, ANKA_R[f], ANKA); }

/* =====================================  FLAMINGO  ===================================== */
const FLAM = { L: 0xffc4cc, A: 0xf8a0b0, B: 0xe47888, C: 0xb8526a, T: 0x5a3040, W: 0xfff0e4, D: 0x3e2632, G: 0xe8808c, g: 0xc86070, K: INK };
function ritaFlamingo(P, f){
  const s = S(P), c = FLAM, R = [c.L, c.A, c.B, c.C];
  if(f === 5){                                     // sitter på marken, halsen vikt och huvudet vilar på ryggen
    s.blob(5, 15.8, 4, 2.4, R);
    s.p(1, 15, c.T); s.p(1, 16, c.T); s.p(2, 17, c.T); s.p(3, 14, c.B); s.p(4, 14, c.B); s.p(2, 15, c.C);
    // halsen i en båge, huvudet (stängt öga) vilar på ryggen med näbben bakåt
    s.a(1, 9, ['.....LA..', '....LA.AB', '.DWLCA.AB', '...AAA.AB'], c);
    return;
  }
  const bob = f === 3 ? -1 : 0, at = f === 4;
  // ben: rosa, knä på mitten. Ruta 1: det närmre benet uppdraget.
  const benRak = (x, dx, col) => { for(let y = 12 + bob; y <= 17; y++) s.p(x + (y > 14 ? dx : 0), y, col); s.p(x + dx, 18, col); s.p(x + dx + 1, 18, c.g); };
  benRak(3, f === 3 ? 1 : 0, c.g);
  if(f === 1){ s.p(5, 12, c.G); s.p(5, 13, c.G); s.p(6, 14, c.G); s.p(5, 15, c.G); s.p(4, 15, c.g); }
  else benRak(5, f === 2 ? 1 : 0, c.G);
  // kropp med mörka vingspetsar
  s.blob(4.6, 9.6 + bob + (at ? 0.4 : 0), 3.6, 2.2, R);
  s.p(1, 9 + bob, c.T); s.p(1, 10 + bob, c.T); s.p(2, 11 + bob, c.T);
  s.p(3, 8 + bob, c.B); s.p(4, 8 + bob, c.B); s.p(2, 9 + bob, c.C);
  if(at){                                          // huvudet nere vid marken, halsen böjd framåt
    s.a(7, 8 + bob, ['AL...', '.AL..', '..AL.', '..AL.', '..AA.', '..AL.', '.LAKW', '..AWD', '...D.'], c);
    return;
  }
  const hy = 1 + bob;
  s.a(6, hy, ['.LLA.', '.AKWW', '..A.D', '.LA..', 'LA...', 'LA...', '.LA..', '.LAA.', '..AB.'], c);
  if(f === 1) s.p(8, hy + 1, c.A);
}

/* =====================================  ZEBRA  ===================================== */
const ZEB = { VIT, S: 0x5a3e50, s: 0x46303e, M: [0x6a4a5a, 0x4a3440, 0x3a2834], MUL: [0x5a4050, 0x4a3440, 0x342430], K: INK, D: 0x4a3440, d: 0x2e2028 };
// handritat huvud: z = rand i ansiktet, n = hals (ränder räknas fram), M = man, E/e = öron, m = mule, K = öga
const ZEB_HALS = ['.....Ee....', '....MMhh...', '...MnhKhz..', '..Mnnhhzhz.', '.Mnnnnzhzmm', 'Mnnnnn.hmmm', 'nnnnn...mm.'];
const ZEB_BET  = ['M........', 'nM.......', 'nnM......', 'nnnMEe...', 'nnnnhhh..', '.nnnhKhz.', '..nnhzhhz', '....hhzh.', '.....hhz.', '.....mmm.', '.....mmm.', '......m..'];
function zebHuvud(s, x, y, karta, sov){
  const c = ZEB;
  s.karta(x, y, karta, { M: c.M, n: c.VIT, h: c.VIT, z: c.S, Z: c.S, m: c.MUL, e: c.VIT.slice(1), E: c.M, K: c.K }, (px, py, ch, col) => {
    if(ch === 'n' && (((px - py) % 3) + 3) % 3 === 0) return c.S;
    if(ch === 'K' && sov) return c.s;
    return null;
  });
}
function ritaZebra(P, f){
  const s = S(P), c = ZEB, R = c.VIT, st = STEG(f), by = f === 3 ? -1 : 0;
  const rader = [[5, 11], [4, 13], [3, 14], [3, 14], [3, 14], [4, 12]];
  const kropp = (y0) => { s.kropp(y0, rader, R);
    [6, 9, 12].forEach(x => { for(let j = 0; j < 6; j++){ const xx = x + (j > 3 ? -1 : 0) + (j === 0 ? 1 : 0); if(P.get(xx, y0 + j) >= 0) s.p(xx, y0 + j, j > 3 ? c.s : c.S); } });
    [[4, 2], [4, 4]].forEach(([x, j]) => { s.p(x, y0 + j, c.S); s.p(x + 1, y0 + j, c.S); }); s.p(3, y0 + 3, c.s); };
  if(f === 5){                                     // ligger med benen vikta och huvudet uppe
    s.r(4, 16, 5, 1, R[2]); s.r(12, 16, 5, 1, R[2]); s.p(5, 16, c.S); s.p(7, 16, c.S); s.p(14, 16, c.S); s.p(16, 16, c.d); s.p(8, 16, c.d);
    kropp(10);
    s.p(2, 12, R[2]); s.p(2, 13, R[2]); s.p(1, 14, c.d); s.p(2, 14, c.d);
    zebHuvud(s, 12, 5, ZEB_HALS, 1);
    return;
  }
  const leg = (x, dx, far, w) => { const top = 12 + by, mid = Math.floor((top + 17) / 2);
    s.ben(x, top, 17, dx, far ? [R[3]] : [R[1], R[2]], far ? [c.d] : [c.D, c.d], w);
    for(let y = top + 1; y < 17; y += 2) for(let i = 0; i < w; i++) s.p(x + i + (y > mid ? dx : 0), y, far ? c.s : c.S); };
  leg(7, st[3], 1, 1); leg(16, st[2], 1, 1);
  // svans med tofs
  s.p(2, 7 + by, R[2]); s.p(2, 8 + by, R[2]); s.p(2, 9 + by, c.S); s.p(2, 10 + by, c.D); s.p(1, 11 + by, c.d); s.p(2, 11 + by, c.D); s.p(2, 12 + by, c.d);
  kropp(6 + by);
  leg(4, st[1], 0, 2); leg(14, st[0], 0, 2);
  if(f === 4){ zebHuvud(s, 12, 5 + by, ZEB_BET, 0); s.p(21, 16, GRAS[3]); s.p(20, 16, GRAS[1]); return; }
  zebHuvud(s, 12, 1 + by, ZEB_HALS, f === 1);
}

/* =====================================  SURIKAT  ===================================== */
const SUR = { L: 0xf2dca0, A: 0xe2c27e, B: 0xc8a062, C: 0xa07c48, D: 0x6a4830, V: 0xf8eac4, K: INK };
const SUR_R = [
  ['..........', '....LA....', '...DAKA...', '....ADAD..', '....AV....', '...LAVVA..', '...LAVVB..', '...AAVV...', '..BABVV...', '..BBBBV...', '..DBBBA...'],
  ['..........', '....LAA...', '...DAKAD..', '....ADA...', '....AV....', '...LAVV...', '...LAVVA..', '...AAVVB..', '..BABVV...', '..BBBBV...', '..DBBBA...'],
  ['..........', '..........', '..........', '..........', '..........', '.D........', '.C....DLA.', '..BLLLAKA.', '..AAAAAAD.', '...BVVBB..', '..CB..BC..'],
  ['..........', '..........', '..........', '..........', '.D........', '.C....DLA.', '..BLLLAKA.', '..AAAAAAD.', '...BVVBB..', '...B..C...', '...CB.BC..'],
  ['..........', '..........', '..........', '..........', '..........', '.D........', '.C........', '..BLLLLA..', '..AAAADLA.', '...BVBAKA.', '..CB.BAAD.'],
  ['..........', '..........', '..........', '..........', '..........', '..........', '..........', '...LLDA...', '..LAAACA..', '..AAAAAAD.', '..DBBBBBB.'],
];
function ritaSurikat(P, f){ S(P).a(0, 0, SUR_R[f], SUR); }

/* =====================================  KÄNGURU  ===================================== */
const KANG = { L: 0xeca878, A: 0xcc7e4c, B: 0xa65e36, C: 0x7c4228, V: 0xf6dcb4, v: 0xe4c094, N: 0xe89a88, D: 0x4a2c26, K: INK, g: GL };
function kangHuvud(s, x, y, sov, blink, oronBak){
  const c = KANG;
  if(oronBak){ s.a(x - 1, y + 1, ['BA.', '.BA'], c); }
  else { s.p(x, y, c.A); s.p(x + 1, y, c.L); s.p(x, y + 1, c.A); s.p(x + 1, y + 1, c.N); s.p(x + 2, y, c.B); s.p(x + 2, y + 1, c.B); }
  s.a(x, y + 2, ['.LLA..', 'LAAAA.', 'AAAAAD', '.BAvv.'], c);
  if(sov || blink){ s.p(x + 3, y + 3, c.C); s.p(x + 2, y + 3, c.C); }
  else { s.p(x + 3, y + 3, c.K); s.p(x + 3, y + 2, c.g); }
}
function ritaKanguru(P, f){
  const s = S(P), c = KANG, R = [c.L, c.A, c.B, c.C];
  if(f === 5){                                      // ligger på sidan och sover: lång kropp, foten fram, svansen bak
    s.r(1, 15, 4, 1, c.A); s.r(1, 16, 4, 1, c.B); s.p(1, 14, c.L);
    s.blob(8, 14, 4.6, 2.2, R);
    s.blob(6, 14.4, 2.2, 1.6, R);
    s.r(7, 16, 6, 1, c.C); s.p(12, 15, c.C);
    s.p(11, 15, c.V); s.p(10, 15, c.v);
    kangHuvud(s, 9, 9, 1, 0, 1);
    return;
  }
  const hop = f === 2, land = f === 3, at = f === 4;
  const lift = hop ? 2 : 0, dy = -lift + (land ? 1 : 0);
  // svans
  if(hop){ s.r(1, 11 + dy, 4, 2, c.B); s.r(1, 11 + dy, 4, 1, c.A); s.p(5, 12 + dy, c.B); }
  else { [[5, 12], [4, 13], [3, 14], [2, 15]].forEach(([x, y]) => { s.p(x, y, c.A); s.p(x + 1, y, c.B); }); s.r(1, 16, 3, 1, c.C); s.p(1, 15, c.B); }
  // bakben: lår och lång fot
  s.blob(7, 12.4 + dy, 2.6, 2.4, R);
  if(hop){ s.r(5, 14, 2, 1, c.B); s.r(3, 15, 3, 1, c.C); s.p(4, 14, c.B); }
  else { s.r(6, 16, 5, 1, c.C); s.p(6, 15, c.B); s.p(7, 15, c.B); }
  if(at){                                          // lutar sig fram, tassarna i marken, huvudet nere och betar
    s.blob(9.4, 11.4, 2.8, 2.4, R);
    s.r(11, 13, 1, 3, c.B); s.p(11, 16, c.C); s.p(12, 16, c.C);
    s.p(10, 13, c.V); s.p(9, 13, c.v);
    kangHuvud(s, 9, 8, 0, 0, 1); s.p(14, 16, GRAS[3]); s.p(13, 16, GRAS[1]); s.p(14, 15, GRAS[1]);
    return;
  }
  // kropp upprätt (framåtlutad i hoppet)
  const lx = hop ? 1 : 0;
  s.blob(8.4 + lx, 9.2 + dy, 2.4, 3.6, R);
  s.p(10 + lx, 8 + dy, c.V); s.p(10 + lx, 9 + dy, c.V); s.p(10 + lx, 10 + dy, c.v); s.p(9 + lx, 11 + dy, c.v);
  s.p(11 + lx, 8 + dy, c.B); s.p(11 + lx, 9 + dy, c.C);         // små armar
  kangHuvud(s, 8 + lx, 1 + dy + (hop ? 1 : 0), 0, f === 1, hop);
}

/* =====================================  RÖD PANDA  ===================================== */
const RP = { L: 0xf4a060, A: 0xdc7038, B: 0xb44e26, C: 0x86361e, D: 0x5a3028, d: 0x3e2220, W: GL, w: PAL.vitt[1], K: INK, n: 0x3e2220, g: GRAS[2], G: GRAS[1] };
const RP_ANS = ['WA...AW', 'LLAAAAB', 'LWAAAWB', 'LKAAAKB', 'WCWnWCW', '.wWWWw.'];
const RP_SOV = ['WA...AW', 'LLAAAAB', 'LWAAAWB', 'LCAAACB', 'WWWnWWW', '.wWWWw.'];
const RP_RING = { 6: 0, 5: 0, 4: 1, 3: 1, 2: 0, 1: 2 };
function rpSvans(s, y0, droop){
  const c = RP, ramper = [[c.L, c.A, c.B], [0xfad0a0, 0xeeb078, 0xcc8c58], [c.B, c.C, c.d]];
  for(let x = 6; x >= 1; x--){ const top = y0 + Math.round((6 - x) * droop), n = x === 1 ? 2 : x >= 5 ? 3 : 4, r = ramper[RP_RING[x]];
    for(let j = 0; j < n; j++) s.p(x, top + j + (x === 1 ? 1 : 0), r[j === 0 ? 0 : j === n - 1 ? 2 : 1]); }
}
function ritaRodpanda(P, f){
  const s = S(P), c = RP, R = [c.L, c.A, c.B, c.C], st = STEG(f), by = f === 3 ? -1 : 0;
  if(f === 5){                                     // sover hoprullad, svansen runt om
    s.blob(8.4, 8.2, 4.8, 1.9, R);
    s.r(5, 9, 8, 1, c.D);
    rpSvans(s, 6, 0.4);
    s.r(3, 9, 3, 1, c.B); s.p(3, 9, 0xeeb078);
    s.a(10, 4, RP_SOV, c);
    return;
  }
  const leg = (x, dx, far, w) => s.ben(x, 8 + by, 10, dx, far ? [c.d] : [c.D, c.d], far ? [c.d] : [c.D, c.d], w);
  leg(8, st[3], 1, 1); leg(13, st[2], 1, 1);
  rpSvans(s, 3 + by, f === 4 ? 0.7 : 0.5);
  s.kropp(4 + by, [[6, 6], [5, 8], [5, 8], [5, 8]], R);
  s.r(6, 7 + by, 6, 1, c.D);
  leg(6, st[1], 0, 2); leg(11, st[0], 0, 2);
  if(f === 4){ s.a(10, 3, RP_ANS, c); s.a(14, 8, ['GG', '.g'], c); s.p(16, 7, c.G); return; }   // tuggar på ett bambublad
  s.a(10, 1 + by, f === 1 ? RP_SOV : RP_ANS, c);
  if(f === 1){ s.p(16, 1 + by, c.A); s.del(15, 1 + by); }            // örat viftar
}

/* =====================================  PINGVIN  ===================================== */
const PING = { L: 0x6a6488, A: 0x4a4466, B: 0x36304e, C: 0x241e36, W: GL, w: PAL.vitt[1], v: PAL.vitt[2], Y: 0xf6d050, y: 0xd8a030, O: 0xf08a28, o: 0xc8621f };
function ritaPingvin(P, f){
  const s = S(P), c = PING, R = [c.L, c.A, c.B, c.C];
  if(f === 5){                                      // ligger på magen och sover
    s.blob(4.6, 9.8, 3.8, 1.9, R);
    s.r(3, 11, 5, 1, c.w);
    s.blob(7.2, 8.6, 1.6, 1.4, R);
    s.p(8, 8, c.Y); s.p(9, 9, c.B); s.p(7, 9, c.Y); s.p(8, 9, c.y);
    s.p(7, 8, c.C);
    s.p(1, 11, c.B); s.r(1, 11, 1, 1, c.O);
    return;
  }
  const t = f === 2 ? -1 : f === 3 ? 1 : 0, at = f === 4;
  s.blob(4.4, 7.6, 3.2, 4, R);
  s.blob(4.8 + (at ? 1.2 : 0), 3.6 + (at ? 2 : 0), 2.4, 2.2, R);
  s.blob(5.6, 8.4, 1.9, 2.9, [c.W, c.W, c.w, c.v]);
  s.p(2, 9, c.C); s.p(2, 8, c.B); s.p(3, 7, c.B); s.p(1, 10, c.C);   // vingen
  if(at){ s.p(6, 5, c.Y); s.p(6, 6, c.y); s.p(8, 6, c.B); s.p(8, 7, c.O); s.p(6, 4, c.W); }
  else { s.p(6, 3, c.Y); s.p(6, 4, c.y); s.p(7, 4, c.Y); s.p(7, 3, c.B); s.p(8, 3, c.B); s.p(8, 4, c.O); s.p(6, 2, f === 1 ? c.B : c.W); }
  if(t) flytta(P, t, 0, 0, 6);                     // vaggar: överkroppen lutar
  // fötter
  if(f === 2){ s.r(3, 12, 2, 1, c.O); s.r(6, 11, 2, 1, c.o); }
  else if(f === 3){ s.r(3, 11, 2, 1, c.o); s.r(6, 12, 2, 1, c.O); }
  else { s.r(3, 12, 2, 1, c.O); s.r(6, 12, 2, 1, c.o); }
}

/* =====================================  ÄGG  ===================================== */
// 10×12, ram 0 helt, ram 1 med en spricka. ramp = [ljus, bas, skugga, mörk], prickar = [[x, y, färg]]
function agg(ramp, prickar){
  return { w: 10, h: 12, ram: 2, rita(P, f){
    const s = S(P);
    for(let y = 1; y <= 10; y++) for(let x = 1; x <= 8; x++){
      const ny = (y - 6.2) / 4.9, ryx = 3.7 * Math.sqrt(Math.max(0, 1 - ny * ny)) * (y < 6 ? 0.86 + 0.14 * (y / 6) : 1);
      const nx = (x - 4.5) / (ryx || 0.01); if(Math.abs(x - 4.5) > ryx + 0.1) continue;
      const sh = ny * 0.7 + nx * 0.45; s.p(x, y, ramp[sh < -0.5 ? 0 : sh < 0.25 ? 1 : sh < 0.75 ? 2 : 3]);
    }
    s.p(3, 3, GL); s.p(3, 4, GL);
    prickar.forEach(([x, y, col]) => { if(P.get(x, y) >= 0) s.p(x, y, col); });
    if(f === 1){ const sp = 0x5a4030; [[1, 6], [2, 5], [3, 6], [4, 5], [5, 6], [6, 5], [7, 6], [8, 5]].forEach(([x, y]) => { if(P.get(x, y) >= 0) s.p(x, y, sp); }); s.p(4, 4, ramp[0]); }
  } };
}

export const DJUR_A = {
  kanin:    { w: 12, h: 12, ram: 6, rita: ritaKanin },
  get:      { w: 18, h: 16, ram: 6, rita: ritaGet },
  alpacka:  { w: 16, h: 20, ram: 6, rita: ritaAlpacka },
  anka:     { w: 12, h: 11, ram: 6, rita: ritaAnka },
  flamingo: { w: 12, h: 20, ram: 6, rita: ritaFlamingo },
  zebra:    { w: 24, h: 19, ram: 6, rita: ritaZebra },
  surikat:  { w: 10, h: 12, ram: 6, rita: ritaSurikat },
  kanguru:  { w: 16, h: 18, ram: 6, rita: ritaKanguru },
  rodpanda: { w: 18, h: 12, ram: 6, rita: ritaRodpanda },
  pingvin:  { w: 10, h: 14, ram: 6, rita: ritaPingvin },
};

export const AGG_A = {
  anka:     agg([0xf6f2d0, 0xe4dfae, 0xcac292, 0xa8a070], [[6, 7, 0xcac292]]),
  flamingo: agg([GL, PAL.vitt[1], PAL.vitt[2], 0xbca88c], [[6, 8, 0xf0c8c8], [3, 7, 0xf0d4cc]]),
  pingvin:  agg([0xf4f0dc, 0xe2dcc0, 0xc8bea0, 0xa89c7c], [[5, 7, 0xa07c48], [3, 8, 0x8a6a48], [6, 4, 0xa07c48], [4, 9, 0xc8a062]]),
};
