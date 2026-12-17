// js/art/djur-d.js – Pixel Zoo, Havet (Drömgården-stilen, ritat i kod med window.ARK): sjölejon, delfin och akvariet.
// Djuren vända åt höger, fötterna på rad h−2, 1 bildpunkt tom kant (renderaren lägger sel-out-konturen).
// Rutor: 0 står · 1 står (blink) · 2–3 går/simmar · 4 äter · 5 sover.
const A = window.ARK, PAL = A.PAL;
const INK = 0x2a1c1e, GL = 0xfff8ec;

function V(P) {
  const px = (x, y, c) => P.px(x, y, c);
  return {
    px,
    a(x, y, rows, pal) { for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) { const c = pal[rows[j][i]]; if (c != null) px(x + i, y + j, c); } },
    // rund kropp, ljus uppifrån vänster
    blob(cx, cy, rx, ry, R) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry; if (nx * nx + ny * ny > 1.02) continue;
        const s = ny * 0.85 + nx * 0.3; px(x, y, R[Math.min(R.length - 1, s < -0.45 ? 0 : s < 0.25 ? 1 : s < 0.72 ? 2 : 3)]);
      }
    },
    // färga bara där det redan finns något
    pa(x, y, c) { if (P.get(x, y) >= 0) px(x, y, c); },
  };
}
const FISK = { F: 0xa8e4f0, f: 0x6cc4e4, k: 0x3e9ad0 };

// =====================================================  SJÖLEJON  =====================================================
// mörkbrunt, sitter upprätt på framfenorna med lång hals och spetsig nos
const SL = [0xa8784e, 0x86583a, 0x64402c, 0x482c20];
function sjolejon(P, f) {
  const t = V(P), sov = f === 5, eat = f === 4, steg = f === 2 ? 1 : f === 3 ? -1 : 0;
  const pal = { a: SL[0], b: SL[1], c: SL[2], d: SL[3], K: INK, G: GL, n: 0x2a1c1e, w: 0x7a5a48, ...FISK };
  if (sov) {
    t.blob(10, 11.5, 8, 2.4, SL);
    t.a(16, 9, ['.ab.', 'abbn', 'bcc.'], pal);
    t.a(1, 11, ['cc', '.d'], pal);
    return;
  }
  // bakfenor och kropp som lutar uppåt mot huvudet
  t.a(1 + Math.max(0, steg), 12, ['cc..', '.ddd'], pal);
  t.blob(8, 11, 6, 2.6, SL);
  t.blob(12.5, 8.5, 3.2, 3.6, SL);
  // hals och huvud
  const hy = eat ? 3 : 1;
  t.blob(14, hy + 4.5, 2, 3, SL);
  t.a(13, hy, ['.aab..', 'aabbbn', f === 1 ? 'abbbbb' : 'abGKbb', 'bbbbcw', '.cbbc.'], pal);
  t.px(18, hy + 3, 0x2a1c1e);
  // framfena
  t.a(11 + Math.max(0, -steg), 13, ['cd.', '.dd'], pal);
  // ljus buk
  [[14, 9], [15, 10], [15, 11]].forEach(([x, y]) => t.pa(x, y, SL[0]));
  if (eat) t.a(18, hy + 3, ['Ff', 'fk', 'k.'], pal);
}

// =======================================================  DELFIN  ======================================================
// gråblå med ljus buk, simmar i en båge; vattenringar under kroppen
const DF = [0xa8c4d8, 0x7a9cb8, 0x56789a, 0x3c5878];
const BUK = 0xe0ecf4;
function delfin(P, f) {
  const t = V(P), sov = f === 5, eat = f === 4;
  const lyft = f === 2 ? 2 : f === 3 ? -1 : 0;
  const pal = { a: DF[0], b: DF[1], c: DF[2], d: DF[3], K: INK, G: GL, W: BUK, ...FISK };
  // vattnet: en ring där delfinen bryter ytan
  const V1 = PAL.vatten;
  for (let x = 2; x < 22; x++) if ((x + f) % 3) P.px(x, 12, x % 4 ? V1[1] : V1[0]);
  for (let x = 5; x < 19; x += 2) P.px(x, 11, V1[0]);
  if (sov) {
    t.blob(11, 9.6, 8, 1.8, DF);
    t.a(3, 8, ['dd.', '.dd'], pal);
    t.a(18, 9, ['bbb.', 'cccd'], pal);
    return;
  }
  // stjärtfena, kropp i båge, ryggfena och nos
  t.a(1, 4 - lyft, ['d...', 'dd..', '.ddc', '..cc'], pal);
  for (let x = 3; x <= 18; x++) {
    const u = (x - 3) / 15, y = Math.round(8 - Math.sin(u * Math.PI) * (3 + lyft));
    t.px(x, y - 1, DF[0]); t.px(x, y, DF[1]); t.px(x, y + 1, DF[1]); t.px(x, y + 2, x > 6 && x < 17 ? BUK : DF[2]);
    if (x > 5 && x < 16) t.px(x, y - 2, x < 10 ? DF[0] : DF[1]);
  }
  const ty = Math.round(8 - Math.sin(0.55 * Math.PI) * (3 + lyft));
  t.a(10, ty - 5, ['.d.', 'cd.', 'cdd'], pal);
  const ny = Math.round(8 - Math.sin(0.95 * Math.PI) * (3 + lyft));
  t.a(18, ny - 1, ['aa..', 'bbbb', 'Wccd'], pal);
  t.px(18, ny - 1, f === 1 ? DF[1] : INK);
  t.a(12, ny + 3, ['cd'], pal);
  if (eat) t.a(21, ny, ['Ff', 'fk'], pal);
}

export const DJUR_D = {
  sjolejon: { w: 20, h: 16, ram: 6, rita: sjolejon },
  delfin: { w: 24, h: 14, ram: 6, rita: delfin },
};

// ======================================================  AKVARIET  =====================================================
// 3 × 2 rutor: ett stort glasfönster med vatten, fiskar och tång i en träram, blått tak och en skylt med en fisk
function akvarium(P, f) {
  const G = P.h - 2, T = PAL.tra, Vt = PAL.vatten, S = PAL.skiffer, St = PAL.sten;
  // grund av sten
  P.rect(2, G - 4, 44, 4, St[1]); P.rect(2, G - 4, 44, 1, St[0]); P.rect(2, G - 1, 44, 1, St[2]);
  // väggar och ram
  P.rect(3, 18, 42, G - 22, T[1]); P.rect(3, 18, 2, G - 22, T[0]); P.rect(41, 18, 4, G - 22, T[2]);
  // glasfönstret med vatten (ljusare upptill) och sand på botten
  const gx = 7, gy = 22, gw = 34, gh = G - 30;
  P.rect(gx - 1, gy - 1, gw + 2, gh + 2, T[3]);
  for (let y = 0; y < gh; y++) P.rect(gx, gy + y, gw, 1, y < 3 ? Vt[0] : y < gh * 0.5 ? Vt[1] : Vt[2]);
  P.rect(gx, gy + gh - 3, gw, 3, PAL.sand[1]); P.rect(gx, gy + gh - 3, gw, 1, PAL.sand[0]);
  // tång som vajar
  for (const [x, h] of [[10, 8], [12, 6], [33, 9], [36, 6]]) for (let j = 0; j < h; j++) P.px(x + ((j + f) % 3 === 0 ? 1 : 0), gy + gh - 4 - j, j % 2 ? PAL.gras[2] : PAL.gras[1]);
  // fiskar som simmar (ruta 0/1 flyttar dem)
  const fisk = (x, y, c) => { P.rect(x, y, 4, 2, c[1]); P.px(x, y, c[0]); P.px(x + 4, y - 1, c[2]); P.px(x + 4, y + 2, c[2]); P.px(x + 4, y, c[1]); P.px(x + 4, y + 1, c[1]); P.px(x + 1, y, INK); };
  fisk(16 + f * 2, gy + 6, PAL.gul); fisk(26 - f * 2, gy + 11, PAL.rod); fisk(20 + f, gy + 15, PAL.vitt);
  // glans på glaset
  P.px(gx + 2, gy + 2, GL); P.px(gx + 3, gy + 2, GL); P.px(gx + 2, gy + 3, GL);
  // tak: blått, med takfot
  for (let j = 0; j < 8; j++) P.rect(1 + Math.max(0, 7 - j) * 0, 10 + j, 46, 1, j < 2 ? S[0] : j < 6 ? S[1] : S[2]);
  P.rect(0, 17, 48, 2, S[3]);
  // skylten med en fisk ovanpå taket
  P.rect(16, 2, 16, 9, T[1]); P.rect(16, 2, 16, 1, T[0]); P.rect(17, 3, 14, 7, PAL.vitt[0]);
  P.rect(20, 5, 7, 3, Vt[2]); P.px(19, 6, Vt[2]); P.px(27, 4, Vt[2]); P.px(27, 8, Vt[2]); P.px(27, 5, Vt[3]); P.px(27, 7, Vt[3]); P.px(21, 5, INK);
  // dörr
  P.rect(42, G - 12, 0, 0, T[3]);
}

export const BYGG_D = {
  akvarium: { tw: 3, th: 2, w: 48, h: 50, ram: 2, rita: akvarium },
};
