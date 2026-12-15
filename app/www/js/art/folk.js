// Pixel Zoo – folket i parken: besökare, barn, djurskötare och städare. Drömgården-stilen, ritat i kod.
// Varje figur: w 14, h 24, ram 12 = riktning × 4 + ruta (riktning 0 ner/mot kameran, 1 upp/ryggen, 2 höger;
// ruta 0 står, 1 går A, 2 står, 3 går B). Fötterna står på rad 22, rad 23 och kolumn 0/13 är tomma för konturen.
// Huvudet är 8 rader (ca 1/3), ögonen 2×2 med glimt, rosa kind. Renderaren lägger sel-out och markskugga.
const A = window.ARK, PAL = A.PAL, mix = A.mix, mul = A.mul;

// ---------- färger: ramper ljus → bas → skugga → mörk, nära ARK.PAL ----------
const ramp = (l, b, s, d) => ({ l, b, s, d: d ?? mul(s, 0.78) });
const KL = {
  rod:      ramp(0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636),
  rosa:     ramp(0xffc8c0, 0xf2909a, 0xd0647c, 0xa04460),
  gul:      ramp(0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020),
  orange:   ramp(0xffc078, 0xf09848, 0xd06c30, 0xa04c24),
  bla:      ramp(0x9cc4f4, 0x5a90dc, 0x3d6cb8, 0x284a88),
  jeans:    ramp(0x7aa4e0, 0x4a78c4, 0x34589c, 0x243e74),
  marin:    ramp(0x7484bc, 0x50609c, 0x3a467a, 0x2a3058),
  lila:     ramp(0xcca0e6, 0xa874d0, 0x7a4ca8, 0x52307c),
  gron:     ramp(0xb4dc6c, 0x86c04a, 0x5e9c3c, 0x447a32),
  skog:     ramp(0x8cbc5a, 0x62983e, 0x467832, 0x325a28),
  sand:     ramp(0xf2dca0, 0xe2c27e, 0xc8a062, 0xa07c48),
  vit:      ramp(0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb4a488),
  brun:     ramp(0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e),
  halm:     ramp(0xfff4c0, 0xf2d890, 0xd8b468, 0xa88848),
  plat:     ramp(0xe6e0d4, 0xbcb4a6, 0x8e867a, 0x645e58),   // hinken: varm plåt (sten-rampen)
  sko:      ramp(0xa46a3a, 0x7c4a2a, 0x56321e, 0x3e2418),
  skoMork:  ramp(0x7a5a50, 0x5a403a, 0x402c2a, 0x2e2020),
  skoVit:   ramp(0xfff8ec, 0xe4d4b8, 0xbca484, 0x8c7458),
  skoRod:   ramp(0xf07a60, 0xc8463c, 0x92293a, 0x6a1c28),
};
const HAR = {
  brun:    ramp(0xb07848, 0x8a5634, 0x643c24, 0x4a2a1a),
  blond:   ramp(0xfff0a0, 0xf2cc58, 0xd4a03a, 0xa87828),
  svart:   ramp(0x6e5048, 0x4c3632, 0x382628, 0x2a1c1e),
  rod:     ramp(0xf8a060, 0xe0743a, 0xb4502a, 0x86381e),
  gra:     ramp(0xfff8ec, 0xe6dccc, 0xc6b8a2, 0x9c907e),
  kastanj: ramp(0xc8804c, 0xa45c34, 0x7c4026, 0x5a2c1c),
};
const OGA = 0x3a2420, GLIMT = 0xfff8ec;

// ---------- frisyrer som teckenkartor: 14 tecken breda, första raden = huvudets topp − 3 ----------
// L/B/S/D = hårets ramp. '.' = inget. Huvudet (hud) ritas först, sedan håret ovanpå.
// Framifrån är huvudet x 2–11 (rad 0 och 7 x 3–10), från sidan x 3–11 med ansiktet åt höger.
const FRISYR = {
  kort: {
    fram: ['', '', '....LLBBBB', '...LLBBBBBS', '..LBBBBBBBBS', '..BBBSBBBSBS', '..B........S'],
    bak:  ['', '', '....LLBBBB', '...LBBBBBBS', '..LBBBBBBBBS', '..BBBBBBBBBS', '..BBBBBBBBBS', '..BBBBBBBBSS', '..SBBBBBBBSS', '..SSBBBBBSSS', '...S......S'],
    sida: ['', '', '.....LLBBB', '....LBBBBBB', '...LBBBBBBBS', '...BBBBBB.BS', '...BBBB', '...BBB', '...BBS', '...SS'],
  },
  lang: {
    fram: ['', '', '....LLBBBB', '...LLBBBBBS', '..LBBBBBBBBS', '.LBBBBS.BBBBS', '.LB........BS', '.LB........BS', '.BB........SS', '.BS........SS', '.BS........SD', '.BS........SD', '.SS........DD'],
    bak:  ['', '', '....LLBBBB', '...LBBBBBBS', '..LBBBBBBBBS', '..BBBBBBBBBS', '.LBBBBBBBBBS', '.BBBBBBBBBBSS', '.BBBBBBBBBBSS', '.BBBBBBBBBBSS', '.BSBBBBBBBSSD', '..SSBSBBSBSD', '...S.S..S.S'],
    sida: ['', '', '.....LLBBB', '....LBBBBBB', '...LBBBBBBBS', '..LBBBBBB.BS', '..BBBBB', '..BBBB', '..BBBS', '..BBSS', '..BSS', '..SSD', '..SD'],
  },
  tofs: {
    fram: ['', '', '....LLBBBB', '...LLBBBBBS', '..LBBBBBBBBS', '..BBBBS.BBBSS', '..B........SS', '...........SS', '............S'],
    bak:  ['', '', '....LLBBBB', '...LBBBBBBS', '..LBBBBBBBBS', '..BBBBBBBBBS', '..BBBBRRBBBS', '..SBBBBBBBSS', '...SSBBSSSS', '.....BS', '.....BS', '......S'],
    sida: ['', '', '.....LLBBB', '....LBBBBBB', '...LBBBBBBBS', '..LBBBBBB.BS', '.LRBBBB', '.BBBBBB', '.BS.BBS', '.BS.SS', '..S'],
  },
  lockig: {
    fram: ['', '....LBBBBS', '..LLBLBBBBBS', '.LBBLBBBLBBBS', '.LBBBBBBBBBBS', '.BBBSBBSBBSBS', '.BB........SS', '.BS........SS', '..S........S'],
    bak:  ['', '....LBBBBS', '..LLBLBBBBBS', '.LBBLBBBLBBBS', '.LBBBBBBBBBBS', '.BBBBBLBBBBBS', '.BBLBBBBBBBSS', '.BBBBBBBBBBSS', '..SBBBBBBBSS', '...SSSSSSSS'],
    sida: ['', '.....LBBBS', '...LLBLBBBBS', '..LBBLBBBLBBS', '..LBBBBBBBBBS', '..BBBBBBBS.S', '..BBBLB', '..BBBB', '..BBBS', '...SS'],
  },
  flator: {
    fram: ['', '', '....LLBBBB', '...LLBBBBBS', '..LBBBBBBBBS', '..BBBSBBSBBS', '.RB........SR', '.LB........SS', '.BS........SS', '.BS........SD', '..S........D'],
    bak:  ['', '', '....LLBBBB', '...LBBBBBBS', '..LBBBBBBBBS', '..BBBBSBBBBS', '.RBBBBSBBBBSR', '.LBBBBSBBBBSS', '.BSBBBSBBBSSS', '.BS.SSSSSS.SD', '..S........D'],
    sida: ['', '', '.....LLBBB', '....LBBBBBB', '...LBBBBBBBS', '...BBBBBB.BS', '..RBBBB', '..LBBB', '..BSBS', '..BS', '...S'],
  },
  snagg: { // kortklippt, mest vid tinningarna
    fram: ['', '', '....LBBBBB', '...LBBBBBBS', '..LBBBBBBBBS', '..BB......SS', '..S........S'],
    bak:  ['', '', '....LBBBBB', '...LBBBBBBS', '..LBBBBBBBBS', '..BBBBBBBBBS', '..BBBBBBBBBS', '..BBBBBBBBSS', '..SBBBBBBBSS', '...SSSSSSSS'],
    sida: ['', '', '.....LBBBB', '....LBBBBBB', '...LBBBBBBSS', '...BBBBB', '...BBB', '...BS', '...S'],
  },
};
// hattar: samma format. L/B/S/D = hattens ramp, R/r = bandets ljus/skugga, W = märke
const HATT = {
  keps: {
    fram: ['', '', '....LLBBBB', '...LBBWBBBS', '..LBBBBBBBBS', '..SSSSSSSSSD'],
    bak:  ['', '', '....LLBBBB', '...LBBBBBBS', '..LBBBBBBBBS', '..BBS....SBS'],
    sida: ['', '', '.....LLBBB', '....LBBBBBB', '...LBBBBBBBS', '...BBBBBSSSSS'],
  },
  solhatt: {
    fram: ['', '....LLBBBS', '...LLBBBBBS', '...RRRRRRrr', '.LLBBBBBBBBBS', '..SSS....SSS'],
    bak:  ['', '....LLBBBS', '...LLBBBBBS', '...RRRRRRrr', '.LLBBBBBBBBBS', '..SSS....SSS'],
    sida: ['', '.....LBBBS', '....LLBBBBS', '....RRRRRrr', '.LLBBBBBBBBBS', '..SS.....SS'],
  },
  safari: {
    fram: ['', '.....LBBB', '...LLBBBBBS', '...RRRRRRrr', '.LBBBBBBBBBBS', '.S..........S'],
    bak:  ['', '.....LBBB', '...LLBBBBBS', '...RRRRRRrr', '.LBBBBBBBBBBS', '.S..........S'],
    sida: ['', '.....LBBB', '....LBBBBBS', '....RRRRRrr', '.LBBBBBBBBBBS', '.S..........S'],
  },
};

function karta(P, oy, rows, pal){
  for(let j = 0; j < rows.length; j++){ const r = rows[j];
    for(let i = 0; i < r.length; i++){ const c = pal[r[i]]; if(c != null) P.px(i, oy + j, c); } }
}

// ---------- själva figuren ----------
// L: { hud 0–4, har: ramp, frisyr, hatt?, hattF?: ramp, band?: ramp, troja: ramp, byxa: ramp, kjol?, shorts?, kortarm?,
//      overall?: ramp, sko?: ramp, barn?, ryggsack?: ramp, sak?: 'ballong'|'glass'|'hink'|'kvast' }
function figur(P, f, L){
  const dir = Math.floor(f / 4) % 3, ruta = f % 4, gar = ruta === 1 || ruta === 3, fas = ruta === 1 ? 1 : ruta === 3 ? -1 : 0;
  const barn = !!L.barn, bob = gar ? 1 : 0;
  const T = (barn ? 7 : 3) + bob;          // huvudets översta rad (håret börjar en rad ovanför)
  const tT = T + 8, tH = barn ? 4 : 6;     // bålen
  const lT = tT + tH;                      // benen börjar
  const ST = 21;                           // skons översta rad (sulan på rad 22)
  const hd = PAL.hud[L.hud], H = ramp(hd[0], hd[1], hd[2], mul(hd[2], 0.85));
  const c = L.troja, sk = L.sko || KL.sko, ov = L.overall;
  const px = (x, y, col) => P.px(x, y, col);
  const KIND = mix(H.l, 0xe8604c, 0.42), MUN = mix(0xc23e3a, H.s, 0.25);
  const tx0 = barn ? 4 : 3, tx1 = barn ? 9 : 10;          // bålen framifrån
  const sak = L.sak, haller = sak === 'hink' || sak === 'kvast' || sak === 'glass' || sak === 'ballong';

  // benets färg på rad y: byxa, kjol eller hud
  const kjolRader = barn ? 1 : 2;
  const ben = y => {
    if(L.kjol) return y < lT + kjolRader ? null : H;
    if(L.shorts) return y < lT + 1 ? (ov || L.byxa) : H;
    return ov || L.byxa;
  };
  const tröja = (x, y, x0, x1) => {   // bålens färg vid (x, y)
    const r = c;
    return x === x0 ? r.l : x === x1 ? r.s : r.b;
  };
  const hairPal = { L: L.har.l, B: L.har.b, S: L.har.s, D: L.har.d, R: (L.rosett || KL.rod).b };
  const hatPal = L.hatt ? { L: L.hattF.l, B: L.hattF.b, S: L.hattF.s, D: L.hattF.d, R: (L.band || KL.rod).b, r: (L.band || KL.rod).s, W: KL.vit.l } : null;
  const handY = tT + tH - 1;

  // ---------- saker bakom figuren ----------
  const ballong = (bx) => {   // ballongen ovanför, snöret ned till handen
    const by = T - 6;
    const BAL = KL.rod;
    P.rect(bx, by, 3, 4, BAL.b); px(bx - 1, by + 1, BAL.b); px(bx - 1, by + 2, BAL.s); px(bx + 3, by + 1, BAL.s); px(bx + 3, by + 2, BAL.s);
    px(bx, by, BAL.l); px(bx + 2, by + 3, BAL.s); px(bx + 1, by + 3, BAL.s); px(bx, by + 3, BAL.b);
    px(bx, by + 1, GLIMT);
    px(bx + 1, by + 4, BAL.d);
    return { x: bx + 1, y: by + 5 };
  };

  // glasstrut: handen håller spetsen (hx, y0 + 1), kulan högst upp. sx = åt vilket håll den lutar
  const glass = (hx, hy, sx) => {   // handen i (hx, hy), struten ovanför och utåt, kulan överst
    const G = KL.rosa, S = KL.sand;
    px(hx + sx, hy - 1, S.s); px(hx + sx, hy - 2, S.b); px(hx + 2 * sx, hy - 2, S.s); px(hx + 2 * sx, hy - 1, S.d);
    px(hx, hy - 3, G.b); px(hx + sx, hy - 3, G.b); px(hx + 2 * sx, hy - 3, G.s);
    px(hx + sx, hy - 4, G.l); px(hx + 2 * sx, hy - 4, G.b); px(hx + sx, hy - 4, GLIMT);
    px(hx + 2 * sx, hy - 5, KL.rod.b);
  };

  if(dir === 0 || dir === 1){
    const bak = dir === 1;
    // ---------- ben och skor ----------
    for(const [sida, x0] of [[0, 4], [1, 7]]){
      const lyft = (fas === 1 && sida === 0) || (fas === -1 && sida === 1) ? 1 : 0;
      const st = ST - lyft;
      for(let y = lT; y < st; y++){ const r = ben(y); if(!r) continue;
        if(sida === 0){ px(4, y, r.b); px(5, y, r.b); px(6, y, r.s); }
        else { px(7, y, r.b); px(8, y, r.b); px(9, y, r.s); } }
      if(sida === 0){ px(4, st, bak ? sk.s : sk.l); px(5, st, sk.b); px(6, st, sk.b); px(4, st + 1, sk.s); px(5, st + 1, sk.s); px(6, st + 1, sk.d); }
      else { px(7, st, sk.b); px(8, st, sk.b); px(9, st, sk.s); px(7, st + 1, sk.s); px(8, st + 1, sk.d); px(9, st + 1, sk.d); }
    }
    // kjol
    if(L.kjol){ const k = L.kjol;
      for(let y = lT; y < lT + kjolRader; y++) for(let x = tx0 - 1; x <= tx1 + 1; x++)
        px(x, y, x === tx0 - 1 ? k.l : x === tx1 + 1 ? k.s : y === lT + kjolRader - 1 ? (x % 2 ? k.s : k.b) : k.b);
    }
    // ---------- bål ----------
    for(let y = tT; y < lT; y++) for(let x = tx0; x <= tx1; x++){
      let col = tröja(x, y, tx0, tx1);
      if(y === lT - 1 && !L.klanning) col = L.kjol ? (x === tx0 ? L.kjol.l : x === tx1 ? L.kjol.s : L.kjol.b) : (ov || L.byxa)[x === tx1 ? 's' : 'b'];
      if(ov && y >= tT + 2) col = x === tx0 ? ov.l : x === tx1 ? ov.s : ov.b;
      if(ov && y >= tT && y < tT + 2 && x >= 5 && x <= 8){ col = (y === tT && (x === 6 || x === 7)) ? c.b : ov.b; if(x === 8) col = ov.s; }
      px(x, y, col);
    }
    if(!bak){
      if(!ov){ px(6, tT, H.b); px(7, tT, H.s); }                       // halsringning
      if(ov){ px(5, tT + 1, KL.gul.b); px(8, tT + 1, KL.gul.s); px(6, tT + 3, ov.l); px(7, tT + 3, ov.l); }   // knappar och ficka
      if(L.balte && !L.kjol){ px(6, lT - 1, KL.gul.b); px(7, lT - 1, KL.gul.s); }
      if(L.ryggsack){ const r = L.ryggsack; for(let y = tT; y < tT + 4; y++){ px(tx0 + 1, y, r.s); px(tx1 - 1, y, r.d); } }
    } else {
      if(ov){ P.rect(5, tT, 1, 2, ov.b); P.rect(8, tT, 1, 2, ov.s); P.rect(6, tT, 2, 2, c.b); }
      if(L.ryggsack){ const r = L.ryggsack, x0 = tx0 + 1, x1 = tx1 - 1;
        for(let y = tT; y < tT + (barn ? 4 : 5); y++) for(let x = x0; x <= x1; x++)
          px(x, y, x === x0 ? r.l : x === x1 ? r.s : y === tT ? r.l : r.b);
        P.rect(x0 + 1, tT + 2, x1 - x0 - 1, 2, r.s); px(Math.floor((x0 + x1) / 2), tT + 2, KL.gul.b); px(Math.floor((x0 + x1) / 2) + 1, tT + 2, KL.gul.s);
      }
    }
    // ---------- armar ----------
    for(const sida of [0, 1]){
      const x = sida === 0 ? tx0 - 1 : tx1 + 1;
      const hand = (bak ? 1 - sida : sida) === 1;              // figurens högra hand (bär saken)
      const lyft = !(haller && hand) && gar && ((fas === 1 && sida === 1) || (fas === -1 && sida === 0)) ? 1 : 0;
      let hy = handY - lyft;
      for(let y = tT + 1; y < hy; y++){
        const arm = L.kortarm && y > tT + 2 ? H : c;
        px(x, y, sida === 0 ? arm.b : arm.s);
      }
      px(x, hy, sida === 0 ? H.l : H.b);
    }
    // ---------- huvud ----------
    for(let r = 0; r < 8; r++){ const x0 = r === 0 || r === 7 ? 3 : 2, x1 = r === 0 || r === 7 ? 10 : 11;
      for(let x = x0; x <= x1; x++) px(x, T + r, x === x1 || r === 7 ? H.b : H.l); }
    if(!bak){
      px(4, T + 3, GLIMT); px(5, T + 3, OGA); px(4, T + 4, OGA); px(5, T + 4, OGA);
      px(8, T + 3, GLIMT); px(9, T + 3, OGA); px(8, T + 4, OGA); px(9, T + 4, OGA);
      px(3, T + 5, KIND); px(10, T + 5, KIND);
      px(6, T + 5, MUN); px(7, T + 5, MUN);
    }
    karta(P, T - 3, FRISYR[L.frisyr][bak ? 'bak' : 'fram'], hairPal);
    if(L.hatt) karta(P, T - 3, HATT[L.hatt][bak ? 'bak' : 'fram'], hatPal);

    // ---------- saker i handen ----------
    const hx = bak ? tx0 - 1 : tx1 + 1, sx = bak ? -1 : 1;   // handens x och åt vilket håll saken sticker ut
    if(sak === 'hink'){ const m = KL.plat, x0 = hx - 1, y0 = handY + 1;
      for(let x = x0; x < x0 + 3; x++){ px(x, y0, x === x0 ? m.l : m.b); px(x, y0 + 1, x === x0 ? m.b : m.s); px(x, y0 + 2, x === x0 + 2 ? m.d : m.s); }
      px(hx, y0 - 1, H.b); px(x0 + 1, y0, KL.orange.b); px(x0 + 2, y0 - 1, KL.orange.l);
    }
    if(sak === 'kvast'){ const t = KL.brun, x = hx + sx;
      for(let y = tT - 3; y < 20; y++) px(x, y, y % 4 === 0 ? t.l : t.b);
      px(x, 20, KL.rod.b); px(x - sx, 20, KL.rod.s);
      for(let y = 21; y <= 22; y++){ px(x - sx, y, KL.gul.s); px(x, y, y === 21 ? KL.gul.l : KL.gul.b); }
      px(x - 2 * sx, 22, KL.gul.s);
      px(hx, handY, H.l);
    }
    if(sak === 'ballong'){ const b = ballong(bak ? 2 : 9), x = bak ? 1 : 12;
      for(let y = b.y; y < handY - 1; y++) px(x, y, KL.vit.s);
      px(x - sx, handY - 1, KL.vit.s);
    }
    if(sak === 'glass') glass(hx, handY, sx);
    return;
  }

  // ======================= från sidan (vänd åt höger) =======================
  const sx0 = barn ? 5 : 4, sx1 = barn ? 8 : 9;
  // ballong och ryggsäck bakom
  if(sak === 'ballong'){ const b = ballong(9); P.linje(12, b.y, 12, T + 8, KL.vit.s); P.linje(12, T + 8, 9, handY - 1, KL.vit.s); }
  if(L.ryggsack){ const r = L.ryggsack, x0 = sx0 - 2;
    for(let y = tT; y < tT + (barn ? 4 : 5); y++){ px(x0, y, r.l); px(x0 + 1, y, y === tT ? r.l : r.b); px(x0 + 2, y, r.s); }
    px(x0 + 1, tT + 2, KL.gul.b); }
  // ben: det bortre först (mörkare), sedan det närmre
  const nBen = ST - lT;
  const rita1Ben = (dx, nara) => {
    for(let i = 0; i < nBen; i++){ const y = lT + i, r = ben(y); if(!r) continue;
      const o = Math.round(dx * (i + 1) / nBen), x = (barn ? 6 : 6) + o - (dx < 0 ? 1 : 0);
      px(x, y, nara ? r.b : r.s); px(x + 1, y, nara ? r.s : r.d); }
    const fx = (barn ? 6 : 6) + dx - (dx < 0 ? 1 : 0);
    px(fx, ST, nara ? sk.l : sk.s); px(fx + 1, ST, nara ? sk.b : sk.s);
    px(fx, ST + 1, nara ? sk.s : sk.d); px(fx + 1, ST + 1, nara ? sk.s : sk.d); px(fx + 2, ST + 1, nara ? sk.b : sk.s);
  };
  if(gar){ rita1Ben(fas === 1 ? -2 : 2, false); rita1Ben(fas === 1 ? 2 : -2, true); }
  else rita1Ben(0, true);
  if(L.kjol){ const k = L.kjol; for(let y = lT; y < lT + kjolRader; y++) for(let x = sx0 - 1; x <= sx1 + 1; x++) px(x, y, x === sx0 - 1 ? k.l : x === sx1 + 1 ? k.s : k.b); }
  // bål
  for(let y = tT; y < lT; y++) for(let x = sx0; x <= sx1; x++){
    let col = tröja(x, y, sx0, sx1);
    if(y === lT - 1 && !L.klanning) col = L.kjol ? L.kjol.b : (ov || L.byxa)[x === sx1 ? 's' : 'b'];
    if(ov && (y >= tT + 2 || (x >= sx1 - 1 && y >= tT + 1))) col = x === sx0 ? ov.l : x === sx1 ? ov.s : ov.b;
    px(x, y, col);
  }
  if(!ov) px(sx1, tT, H.b);
  // arm (svänger), bär den saken hålls den stilla och lite framåt
  const sving = sak === 'glass' ? 2 : haller ? 1 : gar ? -fas : 0;
  const ax = (barn ? 6 : 6);
  let hyS = handY;
  for(let y = tT + 1; y < hyS; y++){ const o = y >= tT + 3 ? sving : 0, arm = L.kortarm && y > tT + 2 ? H : c;
    px(ax + o, y, arm.b); px(ax + 1 + o, y, arm.s); }
  const hxS = ax + (hyS > tT + 3 ? sving : 0);
  px(hxS, hyS, H.l); px(hxS + 1, hyS, H.b);
  // huvud
  for(let r = 0; r < 8; r++){ const x0 = r === 0 || r === 7 ? 4 : 3, x1 = r === 0 || r === 7 ? 10 : 11;
    for(let x = x0; x <= x1; x++) px(x, T + r, r === 7 || x === 3 ? H.b : H.l); }
  px(9, T + 3, GLIMT); px(10, T + 3, OGA); px(10, T + 4, OGA);
  px(9, T + 5, KIND); px(11, T + 5, MUN);
  karta(P, T - 3, FRISYR[L.frisyr].sida, hairPal);
  px(6, T + 4, H.b); px(6, T + 5, H.s);                       // örat
  if(L.hatt) karta(P, T - 3, HATT[L.hatt].sida, hatPal);
  // saker
  if(sak === 'hink'){ const m = KL.plat, x0 = hxS, y0 = hyS + 1;
    for(let x = x0; x < x0 + 3; x++){ px(x, y0, x === x0 ? m.l : m.b); px(x, y0 + 1, x === x0 ? m.b : m.s); px(x, y0 + 2, x === x0 + 2 ? m.d : m.s); }
    px(x0 + 1, y0, KL.orange.b); px(x0 + 2, y0 - 1, KL.orange.l); }
  if(sak === 'kvast'){ const t = KL.brun, x = hxS + 2;
    for(let y = tT - 3; y < 20; y++) px(x, y, y % 4 === 0 ? t.l : t.b);
    px(x, 20, KL.rod.b); px(x - 1, 20, KL.rod.s); px(x + 1, 20, KL.rod.s);
    for(let y = 21; y <= 22; y++) for(let k = -1; k <= 1; k++) px(x + k, y, k < 0 ? KL.gul.l : y === 22 ? KL.gul.s : KL.gul.b);
    px(x + 2, 22, KL.gul.s); }
  if(sak === 'glass'){ px(hxS + 2, hyS, H.b); glass(hxS + 2, hyS, 1); }
}

const FIG = L => ({ w: 14, h: 24, ram: 12, rita: (P, f) => figur(P, f, L) });

export const FOLK = {
  vuxen_0: FIG({ hud: 1, har: HAR.brun, frisyr: 'kort', hatt: 'keps', hattF: KL.rod, troja: KL.gul, byxa: KL.jeans, balte: true, sko: KL.skoVit }),
  vuxen_1: FIG({ hud: 3, har: HAR.svart, frisyr: 'lockig', troja: KL.lila, byxa: KL.sand, kjol: KL.sand, sko: KL.sko }),
  vuxen_2: FIG({ hud: 0, har: HAR.blond, frisyr: 'lang', hatt: 'solhatt', hattF: KL.halm, band: KL.rod, troja: KL.vit, byxa: KL.bla, kjol: KL.bla, kortarm: true, sko: KL.skoRod }),
  vuxen_3: FIG({ hud: 4, har: HAR.svart, frisyr: 'snagg', troja: KL.bla, byxa: KL.sand, ryggsack: KL.orange, sko: KL.skoMork, kortarm: true }),
  vuxen_4: FIG({ hud: 2, har: HAR.rod, frisyr: 'tofs', rosett: KL.gron, troja: KL.gron, byxa: KL.marin, sko: KL.sko }),
  vuxen_5: FIG({ hud: 0, har: HAR.gra, frisyr: 'kort', troja: KL.rosa, byxa: KL.brun, balte: true, sko: KL.skoMork }),
  barn_0: FIG({ barn: true, hud: 2, har: HAR.kastanj, frisyr: 'tofs', rosett: KL.gul, troja: KL.gul, byxa: KL.bla, shorts: true, sak: 'ballong', sko: KL.skoRod }),
  barn_1: FIG({ barn: true, hud: 0, har: HAR.blond, frisyr: 'kort', troja: KL.bla, byxa: KL.sand, shorts: true, kortarm: true, sak: 'glass', sko: KL.skoVit }),
  barn_2: FIG({ barn: true, hud: 4, har: HAR.svart, frisyr: 'flator', rosett: KL.rosa, troja: KL.lila, byxa: KL.lila, kjol: KL.lila, klanning: true, sko: KL.skoRod }),
  barn_3: FIG({ barn: true, hud: 1, har: HAR.rod, frisyr: 'kort', hatt: 'keps', hattF: KL.bla, troja: KL.gron, byxa: KL.jeans, sko: KL.sko }),
  skotare: FIG({ hud: 2, har: HAR.brun, frisyr: 'kort', hatt: 'safari', hattF: KL.sand, band: KL.brun, troja: KL.sand, overall: KL.skog, byxa: KL.skog, kortarm: true, sak: 'hink', sko: KL.sko }),
  stadare: FIG({ hud: 3, har: HAR.svart, frisyr: 'snagg', troja: KL.vit, overall: KL.bla, byxa: KL.bla, sak: 'kvast', sko: KL.skoMork }),
};
