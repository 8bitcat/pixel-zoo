// Pixel Zoo – ikonerna (16×16, ritas ×2 med sel-out som i Drömgården 8-ui.png), appikonen och loggan.
// Ritat i kod: teckenkartor och små formfunktioner. Ljus uppifrån vänster, 3–4 toner per material, varmt.
const A = window.ARK, PAL = A.PAL, mix = A.mix, mul = A.mul;
const GUL = PAL.gul, ROD = PAL.rod, VIT = PAL.vitt, TRA = PAL.tra, BLA = PAL.bla, GR = PAL.gras, ST = PAL.sten,
  VA = PAL.vatten, PP = PAL.papper, LI = PAL.lila, SA = PAL.sand, JO = PAL.jord, HUD = PAL.hud[0];
const ORA = [0xffc078, 0xf09848, 0xd06c30, 0xa04c24], ROSA = [0xffc8c0, 0xf2909a, 0xd0647c, 0xa04460];
const OGA = 0x3a2420;

// teckenpaletten (samma bokstav = samma färg i alla kartor)
const C = {
  y: GUL[0], Y: GUL[1], o: GUL[2], O: GUL[3],
  r: ROD[0], R: ROD[1], q: ROD[2], Q: ROD[3],
  w: VIT[0], W: VIT[1], v: VIT[2], V: 0xb4a488,
  t: TRA[0], T: TRA[1], u: TRA[2], U: TRA[3], k: TRA[4],
  b: BLA[0], B: BLA[1], n: BLA[2], N: BLA[3],
  g: GR[0], G: GR[1], h: GR[2], H: GR[3], j: GR[4],
  s: ST[0], S: ST[1], x: ST[2], X: ST[3], '%': ST[4],
  a: VA[0], A: VA[1], c: VA[2], '~': VA[3],
  p: PP[0], P: PP[1], m: PP[2], M: PP[3], '&': PP[4],
  l: LI[0], L: LI[1], i: LI[2], I: LI[3],
  d: SA[0], D: SA[1], e: SA[2], E: SA[3],
  1: ORA[0], 2: ORA[1], 3: ORA[2], 4: ORA[3],
  5: ROSA[0], 6: ROSA[1], 7: ROSA[2], 8: ROSA[3],
  f: HUD[0], F: HUD[1], z: OGA,
};
function karta(P, ox, oy, rows, pal = C){
  for(let j = 0; j < rows.length; j++){ const r = rows[j];
    for(let i = 0; i < r.length; i++){ const c = pal[r[i]]; if(c != null) P.px(ox + i, oy + j, c); } }
}
// skuggad boll/ellips: R = [ljus, bas, skugga]. Ljus kant uppe till vänster, skugga nere till höger.
function boll(P, cx, cy, rx, ry, R, glans = true){
  for(let y = 0; y < P.h; y++) for(let x = 0; x < P.w; x++){
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if(d > 1) continue;
    let c = R[1];
    if(dx + dy > 0.62 && d > 0.3) c = R[2];
    else if(dx + dy < -0.7 && d > 0.5) c = R[0];
    P.px(x, y, c);
  }
  if(glans){ const gx = Math.round(cx - rx * 0.5 - 0.5), gy = Math.round(cy - ry * 0.5 - 0.5); P.px(gx, gy, VIT[0]); }
}
// fylld form: test(x, y) → färg eller null
function form(P, fn){ for(let y = 0; y < P.h; y++) for(let x = 0; x < P.w; x++){ const c = fn(x, y); if(c != null) P.px(x, y, c); } }

const I16 = rita => ({ w: 16, h: 16, rita });

// ---------- ikonerna ----------
export const IKON = {
  mynt: I16(P => {   // runt guldmynt med präglad stjärna
    const c = 7.5;
    form(P, (x, y) => { const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 8); if(d > 6.9) return null;
      const ner = (x - c) + (y - c) > 1.5;
      if(d > 5.8) return ner ? GUL[3] : (x - c) + (y - c) < -4 ? GUL[1] : GUL[2];
      if(d > 4.9) return ner ? GUL[2] : GUL[0];
      return GUL[1]; });
    karta(P, 5, 5, ['...O', '..OOO', 'OOOOOOO', '.OOOOO', '.OO.OO']);
    karta(P, 5, 4, ['...y', '..yyy', 'yyyyyyy', '.yyyyy', '.yy.yy']);
    P.px(4, 3, VIT[0]); P.px(3, 4, VIT[0]);
  }),
  stjarna: I16(P => karta(P, 0, 0, ['',
    '.......yo',
    '......yYYo',
    '......wYYo',
    '.....yYYYYo',
    '.yyyyyYYYYoooo',
    '..yYYYYYYYYYo',
    '...yYYYYYYYo',
    '....yYYYYYo',
    '....yYYYYYo',
    '...yYYYooYYo',
    '...yYYo..oYYo',
    '..yYo......oYo',
    '..Yo........oO'])),
  hjarta: I16(P => karta(P, 0, 0, ['', '',
    '...rRR....RRq',
    '..rwRRR..RRRRq',
    '.rrwRRRRRRRRRRq',
    '.rRRRRRRRRRRRRq',
    '.RRRRRRRRRRRRqq',
    '..RRRRRRRRRRqq',
    '...RRRRRRRRqq',
    '....RRRRRRqq',
    '.....RRRRqq',
    '......RRqQ',
    '.......qQ'])),
  glad: I16(P => {
    boll(P, 8, 8, 6.6, 6.6, [GUL[0], GUL[1], GUL[2]]);
    for(const x of [5, 10]){ P.px(x, 5, OGA); P.px(x, 6, OGA); }
    karta(P, 3, 8, ['6........6', '.O......O', '..ORRRRO', '...OOOO']);
  }),
  ledsen: I16(P => {
    boll(P, 8, 8, 6.6, 6.6, [0xc8e0ff, 0x8cb4ec, 0x5a86cc]);
    for(const x of [5, 10]){ P.px(x, 6, OGA); P.px(x, 7, OGA); }
    P.px(4, 4, BLA[3]); P.px(5, 4, BLA[3]); P.px(10, 4, BLA[3]); P.px(11, 4, BLA[3]);
    karta(P, 5, 10, ['.NNNN', 'N....N']);
    P.px(4, 9, VA[0]); P.px(4, 10, VA[1]); P.px(3, 10, VA[0]);
  }),
  glass: I16(P => {
    // strut
    form(P, (x, y) => { if(y < 8 || y > 14) return null; const half = 3.6 - (y - 8) * 0.55; const dx = x + 0.5 - 8;
      if(Math.abs(dx) > half) return null; return (x + y) % 3 === 0 ? SA[3] : dx > half - 1.2 ? SA[2] : SA[1]; });
    boll(P, 8, 6, 5, 3.6, [ROSA[0], ROSA[1], ROSA[2]]);
    karta(P, 3, 8, ['6.66.66.66'.replace(/\./g, '7')]);
    P.px(9, 2, ROD[1]); P.px(10, 2, ROD[2]); P.px(9, 1, ROD[0]); P.px(10, 1, GR[3]);
  }),
  korv: I16(P => karta(P, 0, 0, ['', '', '', '',
    '....tttttttt',
    '..ttTTTTTTTTTu',
    '.RRqRRRqRRRqRRQ',
    '.RyRRyRRyRRyRRQ',
    '.qRRRRRRRRRRRQQ',
    '..tTTTTTTTTTTu',
    '..TTTTTTTTTTuu',
    '...uuuuuuuuuU'], { ...C, R: 0xd85440, q: 0xa83030, Q: 0x7a2228, r: ROD[0] })),
  dryck: I16(P => karta(P, 0, 0, ['',
    '..........wq',
    '.........wq',
    '........wq',
    '...wwwwwwwwWv',
    '...WWWWWWWWvV',
    '....rRRRRRRq',
    '....rRRRRRRq',
    '....wwwwWWWv',
    '....wwYYYWWv',
    '....wwwwWWWv',
    '....rRRRRRRq',
    '.....RRRRRq',
    '.....RRRRqQ',
    '.....qqqqQ'])),
  popcorn: I16(P => {
    form(P, (x, y) => { if(y < 6 || y > 14) return null; const half = 6 - (y - 6) * 0.3, dx = x + 0.5 - 8; if(Math.abs(dx) > half) return null;
      const rand = Math.abs(dx) > half - 1; const st = Math.floor((dx + 8) / 2) % 2;
      return y === 6 ? (st ? VIT[0] : ROD[0]) : st ? (rand && dx > 0 ? VIT[2] : VIT[0]) : (rand && dx > 0 ? ROD[2] : ROD[1]); });
    for(const [x, y, r] of [[4, 4.5, 1.8], [7.5, 3.2, 2], [11, 4.2, 1.8], [5.8, 2, 1.3], [9.8, 2.2, 1.4], [13, 5.5, 1.2], [3, 6, 1.2]])
      boll(P, x, y, r, r, [VIT[0], VIT[1], GUL[1]], false);
    P.px(7, 2, VIT[0]); P.px(4, 3, VIT[0]); P.px(10, 3, GUL[0]); P.px(6, 4, GUL[1]);
  }),
  toalett: I16(P => {   // parkskylt: blå platta med man och kvinna
    form(P, (x, y) => { if(x < 1 || x > 14 || y < 1 || y > 14) return null; if((x === 1 || x === 14) && (y === 1 || y === 14)) return null;
      return y === 1 || x === 1 ? BLA[1] : y === 14 || x === 14 ? BLA[3] : BLA[2]; });
    karta(P, 0, 0, ['', '', '',
      '....ww....ww',
      '....wW....wW',
      '...wwwW..wwwW',
      '...wwwW..wwwW',
      '...wwwW.wwwwwW',
      '....wW..wwwwwW',
      '....wW....wW',
      '....wW....wW',
      '....wW....wW']);
    for(let y = 3; y <= 12; y++) P.px(7, y, BLA[3]);
  }),
  skrap: I16(P => {   // skräp på marken: tillknycklat papper och ett bananskal
    boll(P, 4.8, 9.6, 3.6, 3.4, [VIT[0], VIT[1], VIT[2]], false);
    karta(P, 2, 7, ['..v', '.v.V', '...vV', '.V..', '..vV']);
    karta(P, 0, 0, ['', '', '', '', '',
      '.........U',
      '.........yo',
      '........yYYo',
      '........yYYo',
      '.......yYYYYo',
      '......yYoYYoYo',
      '.....yYo.Yo.oYo',
      '....yYo..Yo..oO',
      '.........oO']);
    P.px(9, 5, TRA[3]); P.px(3, 13, JO[2]); P.px(13, 6, JO[2]); P.px(12, 4, JO[1]);
  }),
  bank: I16(P => karta(P, 0, 0, ['', '', '', '',
    '..tttttttttttu',
    '..TTTTTTTTTTTU',
    '...x.......x',
    '..tttttttttttu',
    '..TTTTTTTTTTTU',
    '.ttttttttttttttu'.slice(0, 15),
    '.TTTTTTTTTTTTTU',
    '.uUUUUUUUUUUUUU',
    '..sx........sx',
    '..xX........xX',
    '..XX........XX'])),
  soptunna: I16(P => karta(P, 0, 0, ['',
    '......sxx',
    '.....s..X',
    '...gGGGGGGh',
    '..gGGGGGGGGh',
    '..HHHHHHHHHHj',
    '...gGhGGhGGH',
    '...gGhGGhGGH',
    '...gGhGGhGGH',
    '...gGhGGhGGH',
    '...gGhGGhGGH',
    '...gGhGGhGGH',
    '...gGhGGhGGH',
    '...HHHHHHHHj',
    '....jjjjjjj'], { ...C, g: 0x86c04a, G: 0x5e9c3c, h: 0x467832, H: 0x386c2e, j: 0x2c5228 })),
  gang: I16(P => form(P, (x, y) => {
    if(x < 1 || x > 14 || y < 2 || y > 13) return null;
    const by = y - 2, band = Math.floor(by / 4), off = band % 2 ? 3 : 0;
    if(by % 4 === 3 || (x + off) % 6 === 0) return SA[3];
    if(by % 4 === 0 || (x + off) % 6 === 1) return SA[0];
    return (x + off) % 6 === 5 || by % 4 === 2 ? SA[2] : SA[1];
  })),
  inhagnad: I16(P => {
    for(const x0 of [2, 7, 12]){ P.px(x0 + 1, 2, TRA[0]); for(let y = 3; y <= 14; y++){ P.px(x0, y, TRA[0]); P.px(x0 + 1, y, TRA[1]); P.px(x0 + 2, y, TRA[2]); } P.px(x0 + 2, 3, TRA[3]); }
    for(const y0 of [5, 10]) for(let x = 1; x <= 14; x++){ if([2, 3, 4, 7, 8, 9, 12, 13, 14].includes(x) && false) continue;
      P.px(x, y0, TRA[0]); P.px(x, y0 + 1, TRA[2]); }
    for(const x0 of [2, 7, 12]) for(const y0 of [5, 10]){ P.px(x0 + 1, y0, TRA[1]); P.px(x0 + 1, y0 + 1, TRA[3]); }
  }),
  riva: I16(P => {
    const p = { a: 0xf4f0e6, b: 0xccc4b4, c: 0x9e9484, e: 0x6e6658 };
    karta(P, 0, 7, ['.....ab', '....abbc', '...abbbcc', '..abbbccc', '..bbbccce', '..bccce', '..cce'], p);
    for(let i = 0; i < 6; i++){ P.px(7 + i, 8 - i, i % 3 === 1 ? TRA[0] : TRA[1]); P.px(8 + i, 8 - i, TRA[2]); }
    karta(P, 11, 1, ['tTu', '.Tu.', '..TU'], C); P.px(13, 3, TRA[3]);
  }),
  djur: I16(P => {   // tass
    const R = [JO[0], JO[1], JO[3]];
    boll(P, 8, 10.5, 4.2, 3.4, R, false);
    for(const [x, y] of [[3, 6.2], [6.2, 3.6], [9.8, 3.6], [13, 6.2]]) boll(P, x, y, 1.9, 2.1, R, false);
    P.px(6, 8, JO[0]); P.px(2, 5, JO[0]); P.px(5, 2, JO[0]);
  }),
  agg: I16(P => {
    boll(P, 8, 8.6, 4.8, 6, [PP[0], PP[1], PP[3]], false);
    for(const [x, y] of [[9, 5], [6, 9], [10, 10], [8, 12], [11, 7]]) P.px(x, y, SA[2]);
    P.px(5, 5, VIT[0]); P.px(5, 6, VIT[0]); P.px(6, 4, VIT[0]);
  }),
  not: I16(P => {
    boll(P, 5.5, 11.5, 3, 2.3, [LI[0], LI[1], LI[2]], false);
    for(let y = 2; y <= 11; y++){ P.px(7, y, LI[1]); P.px(8, y, LI[2]); }
    karta(P, 7, 2, ['lLL', '.LLLi', '..LLLi', '....Li', '....Li', '...Li'], C);
    P.px(4, 10, VIT[0]);
  }),
  hogtalare: I16(P => {
    hogtal(P);
    karta(P, 11, 5, ['b', '.B', '.B', '.B', '.B', 'n']); karta(P, 13, 3, ['b', '.', '.', '.', '.', '.', '.', '.', 'n'].map(s => s));
    for(let y = 4; y <= 10; y++) P.px(13, y, BLA[1]);
  }),
  ljudav: I16(P => {
    hogtal(P);
    karta(P, 10, 5, ['rR..Rq', '.rRRq', '..RR', '.RRRq', 'RRq.Rq'.replace('q.R', 'q.R')]);
  }),
  kugghjul: I16(P => {
    for(let y = 1; y < 15; y++) for(let x = 1; x < 15; x++){ const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if(d < 1.7) continue;
      if(d <= 4.7 || (d <= 6.6 && Math.cos(a * 8) > 0.25 && (Math.abs(dx) < 1.2 || Math.abs(dy) < 1.2 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.5)))
        P.px(x, y, dy + dx < -3 ? ST[0] : dy + dx > 4 ? ST[3] : ST[1]); }
    for(let y = 5; y <= 10; y++) for(let x = 5; x <= 10; x++){ const d = Math.hypot(x - 7.5, y - 7.5); if(d > 1.7 && d < 2.9) P.px(x, y, x + y > 15 ? ST[1] : ST[2]); }
  }),
  butik: I16(P => karta(P, 0, 0, ['',
    '.....UUUU',
    '....U....U',
    '....U....U',
    '..rrrrrrrrrrq',
    '..rRRRRRRRRRq',
    '..rRRRRRRRRRq',
    '..rRRRyYRRRRq',
    '..rRRyYYoRRRq',
    '..rRRRYoRRRRq',
    '..rRRRRRRRRRq',
    '..rRRRRRRRRRq',
    '..RRRRRRRRRqQ',
    '..qqqqqqqqqqQ'])),
  gava: I16(P => karta(P, 0, 0, ['', '',
    '...yYo...yYo',
    '...yooY.Yooo',
    '....YoYYYoO',
    '.rrrrrryYrrrrq',
    '.rRRRRRyYRRRRq',
    '.qqqqqqYoqqqqQ',
    '..rRRRRyYRRRq',
    '..rRRRRyYRRRq',
    '..rRRRRyYRRRq',
    '..rRRRRyYRRRq',
    '..RRRRRyoRRqQ',
    '..qqqqqooqqqQ'])),
  kalender: I16(P => karta(P, 0, 0, ['',
    '....s....s',
    '...sX...sX',
    '..rRxRRRRxRRq',
    '..rRRRRRRRRRq',
    '..qqqqqqqqqqQ',
    '..pPPPPPPPPPm',
    '..pmPmPmPmPPm',
    '..pPPPPPPPPPm',
    '..pmPmPRqmPPm',
    '..pPPPPqQPPPm',
    '..pmPmPmPmPPm',
    '..pPPPPPPPPPm',
    '..mmmmmmmmmmM'])),
  pokal: I16(P => karta(P, 0, 0, ['',
    '...yyyyyyyyyo',
    '.yYwYYYYYYYYoO',
    'y.yYYYYYYYYoo.O',
    'y.yYYYYYYYYoo.O',
    '.yyYYYYYYYYoO',
    '...yYYYYYYoo',
    '....yYYYYoo',
    '......Yo',
    '......Yo',
    '.....yYoo',
    '....tTTTTu',
    '...tTTyoTTu',
    '...uuuuuuuU'])),
  vanner: I16(P => {
    boll(P, 10.5, 5, 2.8, 2.8, [HUD[0], HUD[1], HUD[2]], false);
    karta(P, 8, 2, ['.uuuu', 'uUUUUu', 'U....U']);
    form(P, (x, y) => { const dx = (x + 0.5 - 10.5) / 4.5, dy = (y + 0.5 - 13) / 4.5; return y >= 8 && y <= 14 && dx * dx + dy * dy <= 1 ? (dx < -0.6 ? BLA[0] : dx > 0.5 ? BLA[2] : BLA[1]) : null; });
    boll(P, 5, 7, 2.8, 2.8, [PAL.hud[2][0], PAL.hud[2][1], PAL.hud[2][2]], false);
    karta(P, 2, 4, ['.1222', '12222', '2....3']);
    form(P, (x, y) => { const dx = (x + 0.5 - 5) / 4.3, dy = (y + 0.5 - 15) / 4.5; return y >= 10 && y <= 14 && dx * dx + dy * dy <= 1 ? (dx < -0.6 ? ROD[0] : dx > 0.5 ? ROD[2] : ROD[1]) : null; });
    for(const [x, y] of [[4, 7], [6, 7], [9, 5], [11, 5]]) P.px(x, y, OGA);
  }),
  flerspel: I16(P => {
    karta(P, 0, 0, ['', '', '', '', '',
      '..lLLLLLLLLLi',
      '.lLLLLLLLLLLLi',
      '.lLLLLLLLLLLLi',
      '.lLLLLLLLLLLLi',
      '.LLLLLiiiLLLLi',
      '.LLLLi...iLLLI',
      '.iLLi.....iLiI',
      '..iI.......iI']);
    karta(P, 2, 6, ['.w', 'wWW', '.W'], { w: ST[0], W: ST[1] });
    P.px(11, 6, ROD[1]); P.px(12, 7, GUL[1]); P.px(10, 7, BLA[1]); P.px(11, 8, GR[1]);
    P.px(6, 7, LI[2]); P.px(8, 7, LI[2]);
  }),
  dela: I16(P => {
    karta(P, 0, 0, ['', '', '', '', '', '',
      '..tT......Tu',
      '..tT......Tu',
      '..tT......Tu',
      '..tT......Tu',
      '..tT......Tu',
      '..tTTTTTTTTu',
      '..uuuuuuuuuU']);
    karta(P, 0, 0, ['',
      '.......gh',
      '......gGGh',
      '.....gGGGGh',
      '....gGGGGGGh',
      '......gGh',
      '......gGh',
      '......gGh',
      '......gGh',
      '......gGh',
      '......hHH']);
  }),
  info: I16(P => {
    boll(P, 8, 8, 6.6, 6.6, [BLA[0], BLA[1], BLA[2]], false);
    karta(P, 6, 3, ['.ww', '.wW', '', 'www', '.wW', '.wW', '.wW', '.wW', 'wwWW']);
    P.px(4, 3, VIT[0]);
  }),
  paus: I16(P => { for(const x0 of [4, 9]) for(let y = 3; y <= 12; y++){ P.px(x0, y, VIT[0]); P.px(x0 + 1, y, VIT[1]); P.px(x0 + 2, y, y === 12 ? VIT[2] : VIT[1]); } for(const x0 of [4, 9]) P.px(x0 + 2, 12, VIT[2]); }),
  spela: I16(P => form(P, (x, y) => { if(y < 2 || y > 13 || x < 4) return null; const half = 6 - (x - 4) * 0.62, dy = y + 0.5 - 8; if(Math.abs(dy) > half) return null;
    return dy < -half + 1.2 ? VIT[0] : dy > half - 1.2 ? VIT[2] : VIT[1]; })),
  snabb: I16(P => { for(const x0 of [2, 8]) form(P, (x, y) => { if(y < 3 || y > 12 || x < x0 || x > x0 + 6) return null; const half = 5 - (x - x0) * 0.78, dy = y + 0.5 - 8; if(Math.abs(dy) > half) return null;
    return dy < -half + 1.2 ? VIT[0] : dy > half - 1.2 ? VIT[2] : VIT[1]; }); }),
  plus: I16(P => form(P, (x, y) => { const GR = [0xa8e070, 0x62b440, 0x428c34, 0x2e6a2c];
    const v = x >= 6 && x <= 9 && y >= 2 && y <= 13, h = y >= 6 && y <= 9 && x >= 2 && x <= 13; if(!v && !h) return null;
    if((v && x === 6 && (y < 6 || y > 9)) || (h && y === 6 && (x < 6 || x > 9)) || (y === 2 && v) || (x === 2 && h)) return GR[0];
    if((v && x === 9) || (h && y === 9) || (v && y === 13) || (h && x === 13)) return GR[3];
    return GR[1]; })),
  stang: I16(P => form(P, (x, y) => {
    if(x < 2 || x > 13 || y < 2 || y > 13) return null;
    const a = x - y, b = x + y - 15;
    if(Math.abs(a) <= 1.5 || Math.abs(b) <= 1.5){ const k = Math.abs(a) <= 1.5 ? a : -b; return k <= -1 ? ROD[0] : k >= 1 ? ROD[2] : ROD[1]; }
    return null; })),
  las: I16(P => {
    karta(P, 0, 0, ['',
      '.....sSSSx',
      '....s....xX',
      '....S....xX',
      '....S....xX',
      '....S....xX']);
    karta(P, 0, 6, [
      '..yyyyyyyyyyo',
      '..yYYYYYYYYYo',
      '..yYYYYOOYYYo',
      '..yYYYYOOYYYo',
      '..yYYYYYOYYYo',
      '..yYYYYYOYYoo',
      '..YYYYYYYYYoO',
      '..ooooooooooO']);
  }),
  bock: I16(P => {
    const pts = [];
    for(let i = 0; i <= 4; i++) pts.push([2 + i, 7 + i]);
    for(let i = 1; i <= 7; i++) pts.push([6 + i, 11 - i]);
    const B = [0xa8e070, 0x62b440, 0x428c34, 0x2e6a2c];
    for(const [x, y] of pts){ P.px(x, y - 1, B[0]); P.px(x, y, B[1]); P.px(x, y + 1, B[1]); P.px(x, y + 2, B[2]); }
    P.px(6, 13, B[3]); P.px(7, 12, B[2]);
  }),
  hem: I16(P => karta(P, 0, 0, ['',
    '.......rq..tu',
    '......rRRq.tu',
    '.....rRRRRqtu',
    '....rRRRRRRqu',
    '...rRRRRRRRRq',
    '..rRRRRRRRRRRq',
    '.rqqqqqqqqqqqqQ',
    '...dDDDDDDDDE',
    '...dDaaDDtTDE',
    '...dDcAD.TuDE',
    '...dDDDDDTuDE',
    '...dDDDDDTuDE',
    '...dDDDDDTuDE',
    '...EEEEEEUUEE'])),
  bok: I16(P => {
    karta(P, 0, 0, ['',
      '..hgggggggggG',
      '..hGGGGGGGGGGp',
      '..hGGGGGGGGGGp',
      '..hGGGGyGyGGGp',
      '..hGGGGyGyGGGp',
      '..hGGGyGGGyGGp',
      '..hGGGGyyyGGGp',
      '..hGGGyyyyyGGp',
      '..hGGGGyyyGGGp',
      '..hGGGGGGGGGGp',
      '..hGGGGGGGGGGp',
      '..hHHHHHHHHHHm',
      '..hpppppppppPm',
      '..jHHHHqHHHHH',
      '.......Q']);
  }),
  uppdrag: I16(P => karta(P, 0, 0, ['',
    '.....sSSSx',
    '..tTTsxxxXTTu',
    '..TpppppppppU',
    '..TpgGpMMMmpU',
    '..TpHgpppppPU',
    '..TpppppppppU',
    '..TpgGpMMMmpU',
    '..TpHgpppppPU',
    '..TpppppppppU',
    '..TpwwpMMmppU',
    '..TpwvpppppPU',
    '..TPPPPPPPPPU',
    '..uUUUUUUUUUk'])),
  biljett: I16(P => biljett(P, [ROSA[0], ROSA[1], ROSA[2], ROSA[3]], ROD[1])),
  personal: I16(P => {
    boll(P, 8, 7.2, 3.6, 3.4, [HUD[0], HUD[1], HUD[2]], false);
    karta(P, 0, 0, ['', '',
      '.....gGGGGh',
      '....gGGwGGGh',
      '....HHHHHHHHjj',
      '', '', '', '', '', '',
      '...gGGGyGGGh',
      '..gGGGGGGGGGh',
      '..gGGGGGGGGGh',
      '..GGGGGGGGGHh'], { ...C, g: 0x8cbc5a, G: 0x62983e, h: 0x467832, H: 0x386c2e, j: 0x2c5228 });
    P.px(6, 7, OGA); P.px(9, 7, OGA); P.px(5, 9, ROSA[1]); P.px(10, 9, ROSA[1]);
  }),
  kiosk: I16(P => karta(P, 0, 0, ['',
    '..rRwwRRwwRRq',
    '.rRRwwRRwwRRRq',
    '.rRRwwRRwwRRRq',
    '.RqRwvRqwvRqRQ',
    '..q..q...q..q',
    '..tT........u',
    '..tT.UUUUUU.u',
    '..tT.UkkkkU.u',
    '..ttttttttttu',
    '..TTTTTTTTTTU',
    '..tTTTTTTTTTU',
    '..tTTyoTTTTTU',
    '..tTTTTTTTTTU',
    '..uUUUUUUUUUk'])),
  dekor: I16(P => {
    for(let y = 8; y <= 14; y++) P.px(8, y, GR[2]);
    karta(P, 4, 10, ['gG', '.Gh', '..h']); karta(P, 9, 11, ['.Gg', 'hG']);
    for(const [x, y] of [[8, 2.8], [11.3, 5.3], [10, 9], [6, 9], [4.7, 5.3]]) boll(P, x, y, 2.3, 2.3, [ROSA[0], ROSA[1], ROSA[2]], false);
    boll(P, 8, 6.2, 1.9, 1.9, [GUL[0], GUL[1], GUL[2]], false);
    P.px(7, 5, VIT[0]);
  }),
  ang: I16(P => {
    karta(P, 0, 0, ['', '', '',
      '.......g',
      '..g....gG....g',
      '...g..gGG...gG',
      '...gG.gGh..gG',
      '....gGgGhgGh',
      '.g..gGGGhGGh..g',
      '..gGgGGGGGhh.gG',
      '..gGGGGGGGGhgGh',
      '...hGGGGGGGGGh',
      '...hhGGGGGGhhh',
      '....hhhhhhhhh']);
    karta(P, 10, 2, ['.w', 'wyw', '.w']);
  }),
  savann: I16(P => {
    karta(P, 0, 0, ['', '',
      '...gGGGGGGGGh',
      '.gGGGGGGGGGGGGh',
      '.hhGGGGGGGGGhhH',
      '..HHhhhhhhhhHH',
      '.....U..u.U',
      '......U.uU',
      '.......uU',
      '.......uU',
      '.......uU',
      '..Y..Y.uUY..Y',
      '.YyYYoYYYYYyYo',
      '.oYYYYoYYoYYoO',
      '..ooOoooooOoo'], { ...C, g: 0xb4cc5a, G: 0x8aa840, h: 0x6a8a34, H: 0x4e6c2c });
  }),
  skog: I16(P => karta(P, 0, 0, ['',
    '.......gh',
    '......gGGh',
    '.....gGGGHh',
    '....gGGGGGHj',
    '......gGHh',
    '.....gGGGHh',
    '....gGGGGGHh',
    '...gGGGGGGGHj',
    '.....gGGGGHh',
    '....gGGGGGGHh',
    '...gGGGGGGGGHj',
    '..hHHHHHHHHHHjj',
    '.......uU',
    '.......UU'], { ...C, g: 0x86c04a, G: 0x5e9c3c, h: 0x467832, H: 0x386c2e, j: 0x2c5228 })),
  is: I16(P => {
    const c = VA[0], d = VA[1];
    for(let i = -6; i <= 6; i++){ P.px(7 + i, 7, i < 0 ? VIT[0] : c); P.px(7, 7 + i, i < 0 ? VIT[0] : c);
      if(Math.abs(i) <= 4){ P.px(7 + i, 7 + i, d); P.px(7 + i, 7 - i, d); } }
    for(const [sx, sy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const ex = 7 + sx * 4, ey = 7 + sy * 4;
      P.px(ex + sy, ey + sx, c); P.px(ex - sy, ey - sx, c); P.px(ex + sy - sx, ey + sx - sy, c); P.px(ex - sy - sx, ey - sx - sy, c); }
    P.px(7, 7, VIT[0]);
  }),
  damm: I16(P => {
    form(P, (x, y) => { const dx = x + 0.5 - 8, dy = y + 0.5 - 9.8; const inne = dy >= 0 ? dx * dx + dy * dy <= 4.8 * 4.8 : Math.abs(dx) <= 4.8 * (1 + dy / 8.6) && dy > -8.6;
      if(!inne) return null; return dx + dy > 3.2 ? VA[3] : dx + dy > 0.5 ? VA[2] : dx < -2.5 && dy < 2 ? VA[0] : VA[1]; });
    P.px(5, 9, VIT[0]); P.px(5, 10, VIT[0]); P.px(6, 7, VA[0]);
  }),
  djungel: I16(P => {
    form(P, (x, y) => { const u = (x + 0.5 - 8.5), v = (y + 0.5 - 6.5); const a = (u + v) / Math.SQRT2, b = (v - u) / Math.SQRT2;
      if((a * a) / 42 + (b * b) / 16 > 1) return null;
      if(Math.abs(b) < 0.6) return GR[3];
      const snitt = Math.abs(b) > 1.6 && Math.abs(((a + (b > 0 ? 1 : 0)) % 3 + 3) % 3 - 1.5) < 0.5 && Math.abs(b) > 2; if(snitt) return null;
      return b < 0 ? (a < 0 ? GR[0] : GR[1]) : GR[2]; });
    for(let i = 0; i < 4; i++) P.px(3 + i - 1, 13 - i, GR[3]);
  }),
  blixt: I16(P => karta(P, 0, 0, ['',
    '.......yYYYo',
    '......yYYYo',
    '.....yYYYo',
    '....yYYYo',
    '...yYYYYYYYo',
    '......yYYYo',
    '.....yYYYo',
    '.....yYYo',
    '....yYYo',
    '....yYo',
    '...yYo',
    '...Yo',
    '..Yo'])),
  klocka: I16(P => karta(P, 0, 0, ['',
    '..tttttttttTu',
    '..TTTTTTTTTTU',
    '...T.aaaa.u',
    '...T.aYYA.u',
    '...T..YA..u',
    '...T...A..u',
    '...T..ao..u',
    '...T..aY..u',
    '...T.a.YA.u',
    '...T.aYYoAu',
    '...TYYYYYoU',
    '..tttttttttTu',
    '..uUUUUUUUUUk'], { ...C, a: 0xd8f0f4, A: 0xa8d0dc })),
  kort: I16(P => {
    karta(P, 0, 0, ['',
      '...pppppppppm',
      '..pPPPPPPPPPPm',
      '..pPmPPPPPPmPm',
      '..pPPPPPPPPPPm',
      '..pPPPPPPPPPPm',
      '..pPPPPPPPPPPm',
      '..pPPPPPPPPPPm',
      '..pPPPPPPPPPPm',
      '..pPPPPPPPPPPm',
      '..pPPPPPPPPPPm',
      '..pPPPPPPPPPPm',
      '..pPmPPPPPPmPm',
      '..mPPPPPPPPPPM',
      '...MMMMMMMMMM']);
    karta(P, 5, 4, ['...iII', '...iIIi', '...i..I', '...i', '.LLi', 'LLLi', '.II']);
  }),
  guldbiljett: I16(P => biljett(P, [GUL[0], GUL[1], GUL[2], GUL[3]], VIT[0])),
  torn: I16(P => {   // Ljudtornet: ett stentorn med en guldtratt som sjunger ut åt höger
    karta(P, 0, 0, ['',
      '..........yo',
      '.........yYOo.b',
      '...yYYYYYYOOo.B',
      '...ooooooYOOo.B',
      '......U..oOOo.n',
      '......U...oo',
      '....tTTTTTu',
      '.....sSSSx',
      '.....sxSSx',
      '.....sSSSx',
      '....sSSxSSx',
      '....sSSSSSx',
      '...sSSSuSSSx',
      '...xxxxUxxxX']);
    P.px(12, 1, VA[0]);
  }),
};

function hogtal(P){
  karta(P, 0, 0, ['', '', '',
    '.......sx',
    '......sSx',
    '..sSSsSSx',
    '..sSxsSSx',
    '..sSxsSSx',
    '..sSxsSSx',
    '..xxXsSSx',
    '......sSx',
    '.......xX'], C);
}
function biljett(P, R, prick){
  form(P, (x, y) => { if(x < 1 || x > 14 || y < 4 || y > 12) return null;
    if((x === 1 || x === 14) && (y === 7 || y === 8 || y === 9)) return null;
    if((x === 1 || x === 14) && (y === 4 || y === 12)) return null;
    if(x === 10 && y % 2 === 0) return R[0];
    return y === 4 || x === 1 ? R[0] : y === 12 || x === 14 ? R[2] : R[1]; });
  karta(P, 3, 6, ['..w', '.wPw', 'wPPPw', '.P.P'].map(s => s), { ...C, w: prick, P: prick });
  P.rect(11, 6, 2, 1, R[2]); P.rect(11, 8, 2, 1, R[2]); P.rect(11, 10, 2, 1, R[2]);
}

// ---------- appikonen (64×64, fyller hela rutan) och loggan (120×40) ----------
const MORK = [0x7a6470, 0x5a4652, 0x42323c, 0x2e2228];   // pandans mörka päls: varm brunlila, inte svart
function kopiera(P, Q){ for(let i = 0; i < Q.d.length; i++) if(Q.d[i] >= 0) P.d[i] = Q.d[i]; }
function ellipsF(Q, cx, cy, rx, ry, fn){
  for(let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) for(let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++){
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy; if(d <= 1){ const c = fn(dx, dy, d, x, y); if(c != null) Q.px(x, y, c); } }
}
const skugg = (R) => (dx, dy, d) => dx + dy > 0.75 && d > 0.35 ? R[2] : dx + dy < -0.85 && d > 0.5 ? R[0] : R[1];

// panda som tittar fram, ritad i en egen buffert med egen kontur. ox, oy = huvudets mitt, s = skala (1 för 64-ikonen)
function panda(W, H, cx, cy){
  const Q = A.Pix(W, H);
  // kropp (axlarna, mörka) bakom huvudet
  ellipsF(Q, cx, cy + 22, 19, 11, skugg([MORK[1], MORK[2], MORK[3]]));
  // öron
  for(const sx of [-1, 1]) ellipsF(Q, cx + sx * 13.5, cy - 11.5, 6, 6, (dx, dy, d) => d < 0.3 ? MORK[2] : dx + dy > 0.6 ? MORK[3] : dx + dy < -0.7 ? MORK[0] : MORK[1]);
  Q.kontur();
  const K = A.Pix(W, H);
  // huvudet
  ellipsF(K, cx, cy, 18, 15, (dx, dy, d) => dx + dy > 0.95 && d > 0.45 ? VIT[2] : dx + dy > 0.45 && d > 0.55 ? VIT[1] : VIT[0]);
  // ögonfläckar (lite lutade)
  for(const sx of [-1, 1]) ellipsF(K, cx + sx * 7.5, cy + 1.5, 5.2, 6.2, (dx, dy, d) => {
    const t = sx * dx * 0.55 + dy; if(Math.abs(dx * 0.8 + sx * dy * 0.35) > 1) return null; return t > 0.5 ? MORK[2] : MORK[1]; });
  // ögon: stora och blanka
  for(const sx of [-1, 1]){ const ex = Math.round(cx + sx * 7) - 2, ey = Math.round(cy) - 1;
    K.rect(ex, ey, 4, 5, 0x2a1c1e); K.rect(ex + 1, ey - 1, 2, 7, 0x2a1c1e); K.rect(ex, ey, 2, 2, VIT[0]); K.px(ex + 2, ey + 3, 0x8c7a8a); }
  // nos och mun
  ellipsF(K, cx, cy + 9, 6.5, 4.2, (dx, dy, d) => dx + dy > 0.8 ? VIT[1] : 0xfffcf4);
  K.rect(Math.round(cx) - 2, Math.round(cy) + 6, 4, 2, MORK[2]); K.rect(Math.round(cx) - 1, Math.round(cy) + 8, 2, 1, MORK[2]); K.px(Math.round(cx) - 2, Math.round(cy) + 6, MORK[0]);
  const mx = Math.round(cx), my = Math.round(cy) + 10;
  K.px(mx - 1, my, MORK[2]); K.px(mx, my, MORK[2]); K.px(mx - 2, my + 1, MORK[2]); K.px(mx + 1, my + 1, MORK[2]); K.px(mx - 3, my, MORK[2]); K.px(mx + 2, my, MORK[2]);
  K.px(mx - 1, my + 1, ROSA[1]); K.px(mx, my + 1, ROSA[1]);
  // kinder
  for(const sx of [-1, 1]){ const kx = Math.round(cx + sx * 12) - 1, ky = Math.round(cy) + 6; K.rect(kx, ky, 3, 2, ROSA[1]); K.px(kx + (sx < 0 ? 0 : 2), ky, ROSA[0]); }
  K.kontur();
  kopiera(Q, K);
  return Q;
}

export const APPIKON = {
  appikon: { w: 64, h: 64, ingenKontur: true, rita(P){
    // himmel i två platta band, sol uppe till vänster, ett moln
    P.rect(0, 0, 64, 64, 0x9cdcf0);
    P.rect(0, 0, 64, 14, 0x8cd0ec);
    for(let x = 0; x < 64; x++) if(x % 2 === 0) P.px(x, 14, 0x8cd0ec);
    ellipsF(P, 9, 9, 7.5, 7.5, (dx, dy, d) => d > 0.7 ? GUL[1] : GUL[0]);
    for(const [cx, cy, r] of [[50, 11, 4], [55, 9, 5], [60, 11, 4], [46, 12.5, 2.5]]) ellipsF(P, cx, cy, r + 1, r, (dx, dy) => dy > 0.4 ? VIT[1] : VIT[0]);
    // kullar och buskar längst bak
    ellipsF(P, 6, 52, 22, 14, (dx, dy) => dy < -0.85 ? GR[0] : GR[1]);
    ellipsF(P, 58, 50, 22, 14, (dx, dy) => dy < -0.85 ? GR[0] : GR[1]);
    P.rect(0, 46, 64, 18, GR[1]);
    // pandan
    const Q = panda(64, 64, 32, 29); kopiera(P, Q);
    // staketet
    const S = A.Pix(64, 64), T = TRA;
    for(const x0 of [1, 15, 29, 43, 57]){ const w = 7;
      for(let y = 40; y < 64; y++) for(let x = x0; x < x0 + w && x < 64; x++){
        const top = y < 43 && Math.abs(x + 0.5 - (x0 + w / 2)) > (y - 39) * 1.3; if(top) continue;
        S.px(x, y, x === x0 ? T[0] : x === x0 + w - 1 ? T[2] : (x === x0 + 3 && (y % 7 === 2)) ? T[2] : T[1]); }
    }
    for(const [y0, h] of [[45, 4], [56, 3]]) for(let y = y0; y < y0 + h; y++) for(let x = 0; x < 64; x++)
      S.px(x, y, y === y0 ? T[0] : y === y0 + h - 1 ? T[3] : (x % 11 === 4 ? T[2] : T[1]));
    S.kontur(); kopiera(P, S);
    // tassarna vilar på räcket
    const Tp = A.Pix(64, 64);
    for(const sx of [-1, 1]) ellipsF(Tp, 32 + sx * 10, 44.5, 4.6, 3.6, (dx, dy, d) => dx + dy > 0.7 ? MORK[3] : dx + dy < -0.7 && d > 0.45 ? MORK[0] : MORK[1]);
    for(const sx of [-1, 1]) for(const k of [-2, 0, 2]) Tp.px(32 + sx * 10 + k - (k > 0 ? 1 : 0) + (k === 0 ? 0 : 0), 46, MORK[2]);
    Tp.kontur(); kopiera(P, Tp);
    // gräs framför staketet
    P.rect(0, 61, 64, 3, GR[2]);
    for(let x = 0; x < 64; x += 3){ const hgt = 2 + (A.hash(x, 7) * 3 | 0); for(let k = 0; k < hgt; k++) P.px(x + (k > 1 ? 1 : 0), 60 - k, k === hgt - 1 ? GR[1] : GR[2]); }
    for(const x of [6, 21, 40, 52]){ P.px(x, 59, ROSA[0]); P.px(x + 1, 59, VIT[0]); }
  } },

  logga: { w: 120, h: 40, rita(P){
    // skylten: en träplanka
    const x0 = 3, x1 = 116, y0 = 13, y1 = 36;
    for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){
      if((x === x0 || x === x1) && (y === y0 || y === y1)) continue;
      let c = TRA[1];
      if(y === y0 || y === y0 + 1) c = TRA[0];
      else if(y >= y1 - 1) c = TRA[3];
      else if(x === x0) c = TRA[0]; else if(x === x1) c = TRA[3];
      else if(y === 21 || y === 29) c = TRA[2];
      else if((y < 21 ? x % 23 : y < 29 ? (x + 9) % 29 : (x + 4) % 19) === 0) c = TRA[2];
      P.px(x, y, c);
    }
    for(const sx of [x0 + 3, x1 - 3]) for(const sy of [y0 + 3, y1 - 4]){ P.px(sx, sy, GUL[1]); P.px(sx + 1, sy, GUL[2]); P.px(sx, sy + 1, GUL[2]); P.px(sx + 1, sy + 1, GUL[3]); }
    // pandan tittar upp över skylten ovanför ZOO
    const cx = 90;
    const Hd = A.Pix(120, 40);
    for(const sx of [-1, 1]) ellipsF(Hd, cx + sx * 8, 5.5, 3.6, 3.6, (dx, dy, d) => dx + dy > 0.6 ? MORK[3] : MORK[1]);
    ellipsF(Hd, cx, 13, 10.5, 9, (dx, dy, d) => dx + dy > 0.8 && d > 0.5 ? VIT[1] : VIT[0]);
    for(const sx of [-1, 1]){ ellipsF(Hd, cx + sx * 4.5, 11.5, 2.6, 3, () => MORK[1]); Hd.rect(Math.round(cx + sx * 4.5) - 1, 10, 2, 2, 0x2a1c1e); Hd.px(Math.round(cx + sx * 4.5) - 1, 10, VIT[0]); }
    for(let y = 13; y < 40; y++) for(let x = 0; x < 120; x++) Hd.d[y * 120 + x] = -1;
    Hd.kontur();
    // tassar på kanten
    for(const sx of [-1, 1]) ellipsF(Hd, cx + sx * 9.5, 13.5, 3, 2.2, (dx, dy) => dx + dy > 0.6 ? MORK[2] : MORK[1]);
    // bokstäverna i guld med egen kontur och en mörk skuggkant
    const F = {
      P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
      I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
      X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
      E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
      L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
      Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
      O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
    };
    const B = A.Pix(120, 40), by = 16;
    const fylld = (x, y) => B.get(x, y) >= 0;
    let x = 9;
    for(const ch of 'PIXEL ZOO'){
      if(ch === ' '){ x += 6; continue; }
      const g = F[ch];
      for(let j = 0; j < 7; j++) for(let i = 0; i < 5; i++) if(g[j][i] === '#')
        for(let yy = 0; yy < 3; yy++) for(let xx = 0; xx < 3; xx++) B.px(x + i * 2 + xx, by + j * 2 + yy, 1);
      x += 13;
    }
    // färga: band uppifrån (ljus → mörk), skuggkant under/höger
    const G = A.Pix(120, 40);
    for(let y = 0; y < 40; y++) for(let xx = 0; xx < 120; xx++){ if(!fylld(xx, y)) continue;
      const r = y - by; let c = r < 2 ? GUL[0] : r < 9 ? GUL[1] : GUL[2];
      if(!fylld(xx, y + 1)) c = GUL[3]; else if(!fylld(xx + 1, y) && r >= 2) c = GUL[2];
      if(!fylld(xx - 1, y) && r >= 2 && r < 9) c = GUL[0];
      G.px(xx, y, c); }
    // extrudering: 2 rader mörkt trä under bokstäverna
    for(let y = 39; y >= 0; y--) for(let xx = 0; xx < 120; xx++) if(fylld(xx, y)){ for(const k of [1, 2]) if(!fylld(xx, y + k) && G.get(xx, y + k) < 0) G.px(xx, y + k, k === 1 ? TRA[3] : TRA[4]); }
    G.kontur();
    kopiera(P, G);
    kopiera(P, Hd);
  } },
};
