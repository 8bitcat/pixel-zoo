// Pixel Zoo – byggnader och dekor i Drömgården-stilen, ritade i kod med window.ARK (js/kit.js).
// Kontrakt (docs/ARK-KONTRAKT.md): w = tw × 16, h ≥ th × 16, nederkanten = fotavtryckets nederkant (rad h − 2 är
// den sista ritade, rad h − 1 är tom för konturen). Ljus uppifrån vänster. Ingen mark, ingen markskugga, ingen kontur
// (renderaren gör sel-out och markskugga).
const A = window.ARK, PAL = A.PAL, mix = A.mix, mul = A.mul, hash = A.hash, K = PAL.kontur;

// ---------- ramper (ljus → mörk) ----------
const R = {
  tra:    PAL.tra,
  mork:   [0xb07a48, 0x8a5632, 0x6c4028, 0x4e2c1e, 0x341c16],
  puts:   [0xfff4dc, 0xf6e6c0, 0xe6cfa0, 0xcaa878, 0x9c7a50],
  vit:    [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb8a488, 0x8c7860],
  rod:    [0xe8705a, 0xcc4a3e, 0xa83636, 0x842a30, 0x5c1e28],
  gul:    [0xffe890, 0xf2c860, 0xd8a040, 0xb07a30, 0x805424],
  tegel:  [0xf08a64, 0xd8604a, 0xb4443a, 0x8a3030, 0x5e2228],
  skiffer:[0x9cbccc, 0x7498ae, 0x557690, 0x3c566e, 0x2a3c50],
  brun:   [0xc09a74, 0x9c7656, 0x7a5842, 0x5a3e32, 0x3e2a26],
  gron:   [0x9cc86a, 0x74a852, 0x548840, 0x3c6a36, 0x2a4c2c],
  halm:   [0xfae08c, 0xe8c060, 0xc89a44, 0xa07430, 0x744e24],
  sten:   [0xe8dcc4, 0xcdbb9e, 0xae9a80, 0x857464, 0x5c4e48],
  gra:    [0xd0ccc4, 0xa8a4a0, 0x848088, 0x605c68, 0x403c4c],
  bla:    [0xa8d0f0, 0x6ca0d8, 0x4878b8, 0x325890, 0x223c68],
  glas:   [0xd8f4ff, 0x9cd8f0, 0x5ca8d8, 0x3878b0],
  jarn:   [0xc8ccd8, 0x8c94a8, 0x5c6478, 0x3c4254, 0x262a38],
  rosa:   [0xffd6dc, 0xf8a8b8, 0xe07890, 0xb4546e, 0x84384e],
  mint:   [0xd8f6cc, 0xa8e0a8, 0x78c488, 0x56a070, 0x3c7858],
  lila:   [0xe8c8f4, 0xc49ce0, 0xa074c8, 0x7a52a4, 0x56387c],
  mass:   [0xfff0a8, 0xf4cc5c, 0xd89c38, 0xa86e28, 0x74461c],
  termit: [0xeaa676, 0xcc7e50, 0xa85e3a, 0x80432c, 0x5a2e20],
  bambu:  [0xecf08c, 0xc8d860, 0x9cbc48, 0x72983c, 0x4e7030],
  is:     [0xe8f8ff, 0xb4e2f4, 0x84c8e6, 0x5aa6d4, 0x3e82b8],
  sno:    [0xfffcf4, 0xf2eee2, 0xd8dcd6, 0xb4c2c6],
  lov:    [0xc4e868, 0x94ce50, 0x66ac40, 0x46893a, 0x2f6b38, 0x224e34],
  gran:   [0xb4dc6c, 0x7cbe58, 0x56a04c, 0x3c8044, 0x2c6040, 0x1e4636],
  palm:   [0xe8cc90, 0xc8a466, 0xa47e4a, 0x7c5a36],
  bulle:  [0xfde0a0, 0xf2b868, 0xd08c48, 0xa86a34],
  korv:   [0xf49070, 0xd0583e, 0xa83c30, 0x7c2a26],
  strut:  [0xf8d898, 0xe8b468, 0xc88a48, 0x9c6434]
};
const INNE = 0x3a2622, INNE_R = [0x5a3e30, 0x4a3228, 0x3e2a22, 0x32201c, 0x281816];
const BLOM = [0xff7a8a, 0xffd24f, 0xfff8ec, 0xe8604c, 0xc88cf0];

// ---------- små hjälpare (samma teknik som Drömgårdens ark/byggnader.js) ----------
const mork = (P, x, y, w, h, al = 0.22) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) if(P.get(x + i, y + j) >= 0) P.px(x + i, y + j, K, al); };
const ljus = (P, x, y, w, h, al = 0.2) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) if(P.get(x + i, y + j) >= 0) P.px(x + i, y + j, 0xfff4dc, al); };
const bjalke = (P, x, y, w, h, r) => { P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y + h - 1, w, 1, r[2]); };
const stolpe = (P, x, y, w, h, r) => { P.rect(x, y, w, h, r[1]); P.rect(x, y, 1, h, r[0]); P.rect(x + w - 1, y, 1, h, r[2]); };
// 1 px tom kant runt om, så att konturen får plats
function kant(P){ const { w, h, d } = P; for(let x = 0; x < w; x++){ d[x] = -1; d[(h - 1) * w + x] = -1; } for(let y = 0; y < h; y++){ d[y * w] = -1; d[y * w + w - 1] = -1; } }
// rund klump med ljus uppe till vänster; cx, cy i hela bildpunkter (16 = mellan punkt 15 och 16)
function klump(P, cx, cy, rx, ry, r, forskj = 0){
  for(let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for(let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++){
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry; if(nx * nx + ny * ny > 1) continue;
    const t = nx * 0.45 + ny * 0.65 + forskj, n = r.length;
    P.px(x, y, r[Math.min(n - 1, t < -0.55 ? 0 : t < -0.05 ? 1 : t < 0.45 ? 2 : 3)]);
  }
}
// mjukt sken på tomma punkter som inte gränsar till motivet (så att konturen blir likadan i alla rutor)
function sken(P, cx, cy, rx, ry, c, al){
  const f = (x, y) => P.get(x, y) >= 0, ut = [];
  for(let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for(let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++){
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny; if(d > 1) continue;
    if(f(x, y) || f(x + 1, y) || f(x - 1, y) || f(x, y + 1) || f(x, y - 1)) continue;
    ut.push([x, y, d < 0.45 ? al : al * 0.55]);
  }
  for(const [x, y, a] of ut) P.px(x, y, c, a);
}
// vägg: 'ligg' liggande panel · 'sta' stående panel · 'puts' · 'sten'
function vagg(P, x, y, w, h, typ, r, s = 0, klipp){
  for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){
    const X = x + i, Y = y + j; if(klipp && !klipp(X, Y)) continue;
    let c;
    if(typ === 'ligg'){ const k = j & 3, rad = j >> 2; c = k === 0 ? r[0] : k === 3 ? r[2] : r[1];
      if(k !== 3 && (i + rad * 7 + s * 3) % 19 === 0) c = r[2]; }
    else if(typ === 'sta'){ const k = i & 3; c = k === 0 ? r[0] : k === 3 ? r[2] : r[1];
      if(k !== 3 && (j + (i >> 2) * 5 + s) % 13 === 0) c = r[2]; }
    else if(typ === 'puts'){ const t = hash(X, Y, s); c = t < 0.045 ? r[2] : t > 0.965 ? r[0] : r[1]; }
    else { const rad = (j / 4) | 0, k = j % 4, off = (rad & 1) * 3 + ((hash(rad, 7, s) * 2) | 0), ii = (i + off) % 6, bl = ((i + off) / 6) | 0;
      const t = hash(bl, rad, s), b = t < 0.3 ? r[2] : t < 0.82 ? r[1] : r[0];
      c = (k === 3 || ii === 5) ? r[3] : k === 0 ? mix(b, r[0], 0.55) : b; }
    P.px(X, Y, c);
  }
}
// takpanna: i längs raden, j tvärs över (0 = överst)
function panna(r, i, j, s, mrk){
  const k = j & 3, rad = j >> 2, q = i + rad * 3 + 600, ii = q % 6, t = hash((q / 6) | 0, rad, s);
  let c = k === 3 ? r[3] : ii === 0 ? r[2] : k === 0 ? r[0] : r[1];
  if(k !== 3 && ii !== 0){ if(t < 0.2) c = k === 0 ? r[1] : r[2]; else if(t > 0.88 && k !== 0) c = mix(r[1], r[0], 0.5); }
  if(k === 2 && (ii === 1 || ii === 5)) c = r[2];
  return mrk ? mix(c, r[4], mrk) : c;
}
// takfall sett framifrån (nocken vågrät), vl/hl = hur mycket sidorna drar in sig uppåt
function takF(P, x, y, w, h, r, o = {}){
  for(let j = 0; j < h; j++){
    const a = Math.round((h - 1 - j) * (o.vl || 0)), b = Math.round((h - 1 - j) * (o.hl || 0));
    for(let i = a; i < w - b; i++) P.px(x + i, y + j, j === h - 1 ? r[4] : panna(r, i, j, o.s || 0, (j > h * 0.6 ? 0.12 : 0) + (i > w - 4 - b ? 0.18 : 0)));
  }
  if(o.nock !== false){ const a = Math.round((h - 1) * (o.vl || 0)), b = Math.round((h - 1) * (o.hl || 0));
    P.rect(x + a - 1, y - 2, w - a - b + 2, 1, r[0]); P.rect(x + a - 1, y - 1, w - a - b + 2, 1, r[2]);
    for(let i = x + a + 3; i < x + w - b; i += 7) P.px(i, y - 2, r[1]); }
}
function fonster(P, x, y, w, h, o = {}){
  const t = o.karm || R.vit, gl = o.lyse ? [0xfff4b0, 0xffd868, 0xf0a840, 0xc87830] : R.glas;
  P.rect(x - 1, y - 1, w + 2, h + 2, mix(t[4], K, 0.35));
  P.rect(x, y, w, h, t[1]); P.rect(x, y, w, 1, t[0]); P.rect(x, y, 1, h, t[0]); P.rect(x + w - 1, y + 1, 1, h - 1, t[2]); P.rect(x + 1, y + h - 1, w - 1, 1, t[2]);
  for(let j = 0; j < h - 2; j++) for(let i = 0; i < w - 2; i++) P.px(x + 1 + i, y + 1 + j, i + j < (w + h) * 0.28 ? gl[0] : i + j < (w + h) * 0.5 ? gl[1] : gl[2]);
  if(o.sprojs !== false){ P.rect(x + (w >> 1), y + 1, 1, h - 2, t[1]); if(h > 8) P.rect(x + 1, y + (h >> 1), w - 2, 1, t[1]); }
  P.rect(x - 1, y + h, w + 2, 1, t[2]); P.rect(x - 1, y + h + 1, w + 2, 1, mix(t[4], K, 0.35));
  if(o.lada != null) blomlada(P, x - 1, y + h, w + 2, o.lada);
}
function blomlada(P, x, y, w, s){
  P.rect(x, y + 1, w, 3, R.mork[1]); P.rect(x, y + 1, w, 1, R.mork[0]); P.rect(x, y + 3, w, 1, R.mork[3]);
  for(let i = 0; i < w; i++){ const t = hash(i, s, 91);
    P.px(x + i, y, t < 0.5 ? R.gron[2] : R.gron[1]);
    if(i % 2 === (s & 1)){ P.px(x + i, y - 1, BLOM[(i / 2 + s) % 3 | 0]); }
    else if(t > 0.4) P.px(x + i, y - 1, R.gron[2]);
  }
}
function dorr(P, x, y, w, h, r, o = {}){
  const km = o.karm || R.mork;
  P.rect(x - 2, y - 2, w + 4, h + 2, km[1]); P.rect(x - 2, y - 2, w + 4, 1, km[0]); P.rect(x - 2, y - 1, 1, h + 1, km[0]); P.rect(x + w + 1, y - 1, 1, h + 1, km[3]);
  P.rect(x - 1, y - 1, w + 2, h + 1, km[4]);
  P.rect(x, y, w, h, r[1]); P.rect(x, y, 1, h, r[0]); P.rect(x, y, w, 1, r[0]);
  for(let i = 3; i < w - 1; i += 3) P.rect(x + i, y + 1, 1, h - 1, r[2]);
  P.rect(x + w - 1, y + 1, 1, h - 1, r[2]); P.rect(x, y + h - 2, w, 2, r[3]);
  if(o.rund){ P.px(x, y, km[4]); P.px(x + w - 1, y, km[4]); }
  if(o.ruta){ P.rect(x + 1, y + 2, w - 2, 5, r[3]); P.rect(x + 2, y + 3, w - 4, 3, R.glas[1]); P.rect(x + 2, y + 3, w - 4, 1, R.glas[0]); }
  P.px(x + w - 2, y + (h >> 1) + 1, 0xffe890); P.px(x + w - 2, y + (h >> 1) + 2, 0xd8a030);
}
function buske(P, cx, cy, rx, ry, s, blom){
  P.ellips(cx, cy, rx, ry, R.gron[3]); P.ellips(cx - 1, cy - 1, rx - 1, ry - 1, R.gron[2]);
  for(let i = 0; i < rx * 3; i++){ const a = hash(i, s, 3) * 6.28, d = hash(i, s, 4);
    const X = Math.round(cx + Math.cos(a) * d * (rx - 1)), Y = Math.round(cy + Math.sin(a) * d * (ry - 1));
    if(P.get(X, Y) < 0) continue; P.px(X, Y, blom != null && i % 3 === 0 ? blom : Y < cy ? R.gron[1] : R.gron[4]); }
  P.px(cx - (rx >> 1), cy - ry + 1, R.gron[0]);
}
function hobal(P, x, y, w, h){
  P.rect(x, y, w, h, R.halm[1]); P.rect(x, y, w, 2, R.halm[0]); P.rect(x, y + h - 2, w, 2, R.halm[3]);
  for(let i = 1; i < w; i += 2) P.px(x + i, y + 2 + ((i * 5) % (h - 4)), R.halm[2]);
  P.rect(x + (w / 3 | 0), y, 1, h, R.halm[4]); P.rect(x + (w * 2 / 3 | 0), y, 1, h, R.halm[4]);
}
function lykta(P, x, y){ // vägglykta 5×8
  P.rect(x + 1, y, 3, 1, R.jarn[3]); P.rect(x, y + 1, 5, 1, R.jarn[2]); P.rect(x, y + 2, 5, 4, R.jarn[4]);
  P.rect(x + 1, y + 2, 3, 4, 0xffd868); P.px(x + 2, y + 3, 0xfff4b0); P.px(x + 2, y + 5, 0xf0a840); P.rect(x + 1, y + 6, 3, 1, R.jarn[3]);
}
// mönster ur textrader: tecknet slås upp i färgtabellen, '.' är tomt
function monster(P, x, y, rader, f){
  rader.forEach((rad, j) => { for(let i = 0; i < rad.length; i++){ const c = f[rad[i]]; if(c != null) P.px(x + i, y + j, c); } });
}
// glimt: ett litet plustecken i gräddvitt
function glimt(P, x, y, stor){
  P.px(x, y, R.vit[0]);
  if(stor){ P.px(x - 1, y, R.gul[0]); P.px(x + 1, y, R.gul[0]); P.px(x, y - 1, R.gul[0]); P.px(x, y + 1, R.gul[0]); }
}
function anga(P, x, y, f){ // två tussar ånga som stiger
  const o = f ? -1 : 0, s = f ? 1 : -1;
  P.ellips(x, y + o, 2, 1, 0xfff8ec, 0.85); P.px(x - 1, y - 1 + o, 0xffffff, 0.9);
  P.ellips(x + 2 + s, y - 3 + o, 1, 1, 0xf4ecdc, 0.7); P.px(x + 1 - s, y - 5 + o, 0xf4ecdc, 0.5); P.px(x + 2 - s, y - 5 + o, 0xf4ecdc, 0.4);
}

// =====================================================================================
// ENTRÉN  3×2: två biljettbodar med tegeltak, portal med skylt (panda), öppen grind i mitten, flagga som fladdrar
// =====================================================================================
const PANDA = ['dd.....dd', 'ddwwwwwdd', 'wwwwwwwww', 'wddwwwddw', 'wddwnwddw', 'swrwwwrws', '.sswwwss.'];
function grind(P, f){
  const G = P.h - 2, T = R.tra, M = R.mork;
  // bodarna
  for(const [bx, s] of [[2, 1], [33, 4]]){
    takF(P, bx - 1, 37, 15, 7, R.tegel, { s, vl: bx < 20 ? 0.35 : 0, hl: bx < 20 ? 0 : 0.35 });
    vagg(P, bx, 44, 13, G - 43, 'ligg', T, s);
    vagg(P, bx, G - 2, 13, 3, 'sten', R.sten, s + 2); P.rect(bx, G - 3, 13, 1, K, 0.25);
    mork(P, bx, 44, 13, 1, 0.4); mork(P, bx, 45, 13, 1, 0.18);
    stolpe(P, bx, 44, 2, G - 46, M);
    if(bx > 20) mork(P, bx + 9, 46, 4, G - 48, 0.12);
  }
  // biljettluckan med varmt ljus och disk
  fonster(P, 5, 47, 7, 6, { karm: R.vit, lyse: true, sprojs: false });
  P.rect(7, 49, 3, 2, R.vit[0]); P.px(9, 50, R.rod[1]); P.rect(6, 52, 5, 1, mix(0xf0a840, K, 0.3)); // biljetter i luckan
  bjalke(P, 4, 54, 9, 2, R.tra); P.px(10, 53, R.gul[1]); P.px(11, 53, R.gul[2]);
  // affisch med tass på den högra boden
  P.rect(36, 47, 8, 8, M[3]); P.rect(37, 48, 6, 6, R.puts[1]); P.rect(37, 48, 6, 1, R.puts[0]);
  P.rect(39, 51, 3, 2, R.rod[1]); P.px(38, 50, R.rod[1]); P.px(39, 49, R.rod[1]); P.px(41, 49, R.rod[1]); P.px(42, 50, R.rod[1]);
  // pelarna och bjälken
  for(const px of [15, 30]){
    stolpe(P, px, 16, 3, G - 15, M); P.rect(px, 16, 3, 1, M[0]);
    for(let y = 22; y < G - 2; y += 7) P.rect(px, y, 3, 1, M[3]);
    P.rect(px - 1, G - 1, 5, 2, R.sten[2]); P.rect(px - 1, G - 1, 5, 1, R.sten[1]);
  }
  bjalke(P, 13, 25, 22, 3, T); P.rect(15, 28, 18, 1, K, 0.3);
  // öppna grindhalvor mot pelarna
  for(const gx of [18, 28]){
    P.rect(gx, 44, 2, G - 45, R.jarn[2]); P.rect(gx, 44, 1, G - 45, R.jarn[1]);
    for(let y = 46; y < G - 1; y += 5) P.rect(gx, y, 2, 1, R.jarn[3]);
    P.px(gx, 43, R.gul[1]); P.px(gx + 1, 43, R.gul[2]);
  }
  P.rect(20, G - 1, 8, 1, R.sten[1]); P.rect(20, G, 8, 1, R.sten[2]);
  // skylten med panda
  P.rect(14, 15, 20, 10, M[3]); P.rect(15, 16, 18, 8, R.puts[1]); P.rect(15, 16, 18, 1, R.puts[0]); P.rect(15, 23, 18, 1, R.puts[3]);
  P.rect(32, 17, 1, 6, R.puts[2]);
  monster(P, 20, 16, PANDA, { d: 0x3a2c30, w: R.vit[0], s: R.vit[2], n: 0x3a2c30, r: R.rosa[1] });
  for(const [nx, ny] of [[16, 17], [31, 17], [16, 22], [31, 22]]) P.px(nx, ny, R.mass[3]);
  takF(P, 13, 11, 22, 4, R.tegel, { s: 3, vl: 0.8, hl: 0.8 });
  // flaggan
  P.rect(23, 2, 1, 8, R.jarn[1]); P.px(23, 1, R.gul[1]);
  for(let i = 0; i < 7; i++){
    const dy = Math.round(Math.sin(i * 0.95 + (f ? 2.2 : 0)) * 0.9), x = 24 + i, y = 2 + dy, slut = i === 6;
    for(let j = 0; j < 4; j++){ if(slut && (j === 0 || j === 3)) continue;
      const c = j === 0 ? R.rod[0] : j === 3 ? R.rod[2] : R.rod[1];
      P.px(x, y + j, dy > 0 ? mix(c, R.rod[3], 0.35) : c); }
  }
  P.px(26, 3 + Math.round(Math.sin(2 * 0.95 + (f ? 2.2 : 0)) * 0.9), R.vit[0]);
  // lykta på den vänstra pelaren och buskar vid foten
  lykta(P, 11, 30);
  buske(P, 3, G - 1, 2, 2, 3, BLOM[0]); buske(P, 44, G - 1, 3, 2, 7, BLOM[1]);
  kant(P);
}

// =====================================================================================
// KIOSKERNA  2×2: randig markis, disk, varor och en stor symbol på taket
// =====================================================================================
function markis(P, x, y, w, hs, ra, rb){
  for(let i = 0; i < w; i++){
    const band = ((i + 1) >> 2) & 1, r = band ? ra : rb, k = (i + 1) & 3;
    for(let j = 0; j < hs; j++){
      if(j < 2 && (i < 2 - j || i >= w - 2 + j)) continue;
      P.px(x + i, y + j, j === 0 ? r[0] : r[1]);
    }
    P.px(x + i, y + hs, r[1]); P.px(x + i, y + hs + 1, r[2]);
    if(k === 1 || k === 2) P.px(x + i, y + hs + 2, r[2]);
  }
  mork(P, x, y + hs, w, 1, 0.18);
  mork(P, x + w - 4, y, 4, hs + 3, 0.1);
}
function kiosk(P, f, o){
  const G = P.h - 2, X0 = 3, BW = 26, X1 = X0 + BW - 1, TAK = 15, MK = 19, FON = 27, DISK = 34, PAN = 36;
  // platt tak sett ovanifrån
  for(let j = 0; j < MK - TAK; j++) for(let i = 0; i < BW; i++)
    P.px(X0 + i, TAK + j, i === 0 ? o.tak[0] : i >= BW - 2 ? o.tak[3] : j === 0 ? o.tak[0] : j === 2 ? o.tak[2] : o.tak[1]);
  o.symbol(P, f);
  // inne: bakvägg, varor
  vagg(P, X0 + 2, MK + 4, BW - 4, DISK - MK - 4, 'sta', INNE_R, 9);
  o.varor(P, X0 + 3, FON, BW - 6, DISK - FON);
  stolpe(P, X0, MK + 4, 3, DISK - MK - 4, o.kropp); stolpe(P, X1 - 2, MK + 4, 3, DISK - MK - 4, [o.kropp[1], o.kropp[2], o.kropp[3]]);
  // panel, disk
  vagg(P, X0, PAN, BW, G - PAN + 1, 'sta', o.kropp, o.s);
  P.rect(X0, G, BW, 1, o.kropp[3]); P.rect(X0, G - 1, BW, 1, o.kropp[2]);
  ljus(P, X0, PAN, 1, G - PAN, 0.3); mork(P, X1 - 3, PAN, 4, G - PAN + 1, 0.14);
  bjalke(P, X0 - 1, DISK, BW + 2, 2, R.tra); mork(P, X0, DISK + 2, BW, 1, 0.3);
  P.rect(X0 + 1, G - 3, BW - 2, 1, o.kropp[3]); // sparkbräda
  // markis och skuggan under den
  markis(P, X0 - 2, MK, BW + 4, 6, o.ma, o.mb);
  mork(P, X0, MK + 9, BW, 1, 0.35); mork(P, X0, MK + 10, BW, 1, 0.15);
  if(o.fot) o.fot(P);
  if(o.liv) o.liv(P, f);
  kant(P);
}
// symbolerna (centrerade kring x = 16)
function glassSym(P){
  for(let y = 11; y <= 18; y++){ const hw = Math.max(1, Math.round((18 - y) * 0.62 + 0.6));
    for(let x = 16 - hw; x < 16 + hw; x++){ const u = (x + 0.5 - 16) / hw;
      let c = u < -0.5 ? R.strut[0] : u < 0.4 ? R.strut[1] : R.strut[2];
      if(((x + y) & 3) === 0 || ((x - y + 40) & 3) === 0) c = u < 0.4 ? R.strut[2] : R.strut[3];
      P.px(x, y, c); } }
  klump(P, 16, 9.5, 6, 2.8, R.rosa);
  P.px(12, 12, R.rosa[2]); P.px(19, 12, R.rosa[3]); P.px(19, 13, R.rosa[3]);
  klump(P, 15.5, 5.5, 4.5, 2.9, R.mint);
  klump(P, 17, 2.4, 1.5, 1.5, R.rod); P.px(16, 1, R.rod[0]); P.px(18, 1, R.gron[3]);
  P.px(13, 4, R.vit[0]); P.px(12, 8, R.vit[0]);
}
function korvSym(P){
  P.rect(15, 14, 2, 4, R.jarn[2]); P.px(15, 14, R.jarn[1]);
  klump(P, 16, 9.2, 6, 1.7, R.bulle, -0.3);
  klump(P, 16, 10, 10, 2.1, R.korv);
  P.px(7, 9, R.korv[0]); P.px(8, 8, R.korv[0]); P.px(24, 10, R.korv[2]);
  for(let x = 9; x <= 22; x++) P.px(x, 9 - ((x >> 1) & 1), R.gul[1]);
  klump(P, 16, 12.4, 6.6, 2.3, R.bulle);
  P.rect(11, 11, 3, 1, R.bulle[0]);
}
function dryckSym(P){
  for(let y = 6; y <= 17; y++){ const hw = y < 12 ? 5 : 4;
    for(let x = 16 - hw; x < 16 + hw; x++){ const u = (x + 0.5 - 16) / hw, band = y >= 9 && y <= 13, rr = band ? R.bla : R.vit;
      P.px(x, y, u < -0.6 ? rr[0] : u < 0.45 ? rr[1] : rr[2]); } }
  P.rect(11, 9, 1, 5, R.bla[0]); P.rect(13, 11, 6, 1, R.vit[0]); P.px(15, 10, R.vit[0]); P.px(15, 12, R.vit[0]); // en våg på bandet
  P.rect(10, 4, 12, 2, R.bla[1]); P.rect(10, 4, 12, 1, R.bla[0]); P.rect(12, 3, 8, 1, R.bla[0]); P.rect(20, 5, 2, 1, R.bla[3]);
  for(let k = 0; k < 4; k++){ P.px(18 + k, 3 - k + 0, k & 1 ? R.vit[0] : R.rod[1]); P.px(19 + k, 3 - k + 0, k & 1 ? R.rod[2] : R.vit[1]); }
  P.px(12, 7, R.vit[0]); P.px(12, 8, R.vit[0]); P.px(12, 15, R.vit[0]);
}
function popcornSym(P){
  for(let y = 9; y <= 17; y++){ const hw = Math.round(6 - (y - 9) * 0.25);
    for(let x = 16 - hw; x < 16 + hw; x++){ const u = (x + 0.5 - 16) / hw, rand = ((x + 40 - 16) >> 1) & 1, rr = rand ? R.rod : R.vit;
      P.px(x, y, y === 9 ? rr[0] : u < -0.6 ? rr[0] : u < 0.5 ? rr[1] : rr[2]); } }
  const PC = [R.vit[0], R.puts[1], R.gul[1], R.gul[3]];
  for(const [x, y] of [[11, 8], [14, 6.6], [17.5, 7], [20.5, 8], [12.6, 5], [16, 4.4], [19.4, 5.2], [15, 8.4], [18, 8.6]]) klump(P, x, y, 2, 1.8, PC);
  for(const [x, y] of [[13, 6], [17, 5], [19, 8], [11, 9]]) P.px(x, y, R.gul[1]);
}
function varorGlass(P, x, y, w, h){
  P.rect(x, y + 1, w, 1, R.tra[3]); for(let i = 0; i < w; i += 3) P.rect(x + i, y, 2, 1, i % 6 ? R.strut[1] : R.strut[2]);
  const F = [R.rosa, R.mint, R.vit, [0xb88060, 0x8a5a3c, 0x6c4028], R.gul];
  for(let k = 0; k < 5; k++){ const c = F[k]; P.rect(x + k * 4, y + 3, 3, 3, c[1]); P.rect(x + k * 4, y + 3, 3, 1, c[0]); P.px(x + k * 4 + 1, y + 2, c[0]); P.px(x + k * 4 + 2, y + 5, c[2]); }
  P.rect(x, y + 6, w, 1, R.glas[1]);
}
function varorKorv(P, x, y, w, h){
  P.rect(x + 1, y + 3, 12, 4, R.jarn[3]); P.rect(x + 1, y + 3, 12, 1, R.jarn[1]);
  for(let k = 0; k < 3; k++){ P.rect(x + 2 + k * 4, y + 4, 3, 1, R.korv[1]); P.px(x + 2 + k * 4, y + 4, R.korv[0]); }
  for(let k = 0; k < 3; k++){ P.rect(x + 2 + k * 4, y + 5, 3, 1, R.korv[2]); }
  P.rect(x + 15, y + 1, 2, 6, R.rod[1]); P.px(x + 15, y + 1, R.rod[0]); P.px(x + 15, y, R.vit[0]);
  P.rect(x + 18, y + 1, 2, 6, R.gul[1]); P.px(x + 18, y + 1, R.gul[0]); P.px(x + 18, y, R.vit[0]);
}
function varorDryck(P, x, y, w, h){
  const F = [R.gron, R.rod, R.gul, R.bla, R.lila, R.gron];
  for(let k = 0; k < 6; k++){ const c = F[k], bx = x + 1 + k * 3; P.rect(bx, y + 1, 2, 3, c[1]); P.px(bx, y + 1, c[0]); P.px(bx, y, c[2]); P.px(bx + 1, y + 3, c[3]); }
  P.rect(x, y + 4, w, 1, R.tra[2]);
  for(let k = 0; k < 6; k++){ const c = F[5 - k], bx = x + 1 + k * 3; P.rect(bx, y + 5, 2, 2, c[1]); P.px(bx, y + 5, c[0]); }
}
function varorPopcorn(P, x, y, w, h){
  P.rect(x + 1, y, 11, 7, R.rod[3]); P.rect(x + 1, y, 11, 1, R.rod[1]);
  for(let j = 1; j < 7; j++) for(let i = 2; i < 11; i++) P.px(x + i, y + j, j < 2 ? R.glas[0] : hash(i, j, 4) < 0.5 ? R.puts[0] : R.gul[1]);
  P.px(x + 3, y + 2, R.vit[0]); P.px(x + 4, y + 3, R.vit[0]);
  for(let k = 0; k < 2; k++){ const bx = x + 14 + k * 3; for(let j = 2; j < 7; j++){ P.px(bx, y + j, R.rod[1]); P.px(bx + 1, y + j, R.vit[0]); } P.px(bx, y + 1, R.puts[0]); P.px(bx + 1, y + 1, R.gul[1]); }
}
function trefot(P, x, G){ // gatupratare (skylt på marken)
  P.rect(x, G - 7, 6, 6, R.mork[3]); P.rect(x + 1, G - 6, 4, 4, 0x3c4a3c); P.rect(x + 1, G - 5, 3, 1, R.vit[1]); P.rect(x + 1, G - 3, 2, 1, R.rosa[1]);
  P.px(x, G - 1, R.mork[2]); P.px(x + 5, G - 1, R.mork[3]); P.px(x, G, R.mork[2]); P.px(x + 5, G, R.mork[3]);
}
function tunna(P, x, y, w, h){
  P.rect(x, y, w, h, R.tra[2]); P.rect(x, y, 1, h, R.tra[1]); P.rect(x + 1, y, 2, h, R.tra[0]); P.rect(x + w - 2, y, 2, h, R.tra[3]);
  P.rect(x, y + 2, w, 1, R.jarn[2]); P.rect(x, y + h - 3, w, 1, R.jarn[3]); P.rect(x + 1, y, w - 2, 1, R.tra[4]); P.rect(x + 1, y - 1, w - 2, 1, R.tra[1]);
}

// =====================================================================================
// HUS MED TAKFALL FRAMÅT  2×2 (souvenirboden och toaletten)
// =====================================================================================
function stuga(P, o){
  const G = P.h - 2, X0 = 3, BW = 26, VY = o.ty + o.th;
  takF(P, 2, o.ty, 28, o.th, o.tak, { s: o.s, vl: 0.12, hl: 0.12 });
  vagg(P, X0, VY, BW, G - VY + 1, o.vagg, o.vr, o.s);
  vagg(P, X0, G - 2, BW, 3, 'sten', R.sten, o.s + 1); P.rect(X0, G - 3, BW, 1, K, 0.25);
  mork(P, X0, VY, BW, 1, 0.4); mork(P, X0, VY + 1, BW, 1, 0.2);
  stolpe(P, X0, VY, 2, G - VY - 2, o.knut); stolpe(P, X0 + BW - 2, VY, 2, G - VY - 2, [o.knut[1], o.knut[2], o.knut[3]]);
  mork(P, X0 + BW - 6, VY + 2, 4, G - VY - 4, 0.08);
  return { G, VY };
}
const NALLE = ['b...b', 'bBBBb', 'BeBeB', 'BBmBB', 'bBBBb', 'BB.BB'];
function souvenir(P){
  const { G } = stuga(P, { ty: 14, th: 10, tak: R.lila, vagg: 'puts', vr: R.puts, knut: R.mork, s: 5 });
  // skyltfönster med gosedjur
  fonster(P, 6, 29, 12, 10, { karm: R.mork, sprojs: false });
  P.rect(7, 36, 10, 2, R.tra[2]); P.rect(7, 36, 10, 1, R.tra[1]);
  monster(P, 7, 30, NALLE, { b: R.mork[1], B: R.tra[1], e: 0x3a2622, m: R.tra[0] });
  monster(P, 12, 30, NALLE, { b: 0x3a2c30, B: R.vit[0], e: 0x3a2c30, m: R.vit[1] });
  P.px(13, 32, 0x3a2c30); P.px(15, 32, 0x3a2c30);
  P.px(16, 30, R.gul[1]); // liten stjärna i fönstret
  P.rect(5, 41, 14, 2, R.mork[1]); P.rect(5, 41, 14, 1, R.mork[0]);
  for(let i = 0; i < 14; i += 2) P.px(5 + i, 40, BLOM[(i >> 1) % 3]);
  // dörr och skylt med stjärna
  dorr(P, 21, 30, 6, 15, R.rod, { karm: R.mork, ruta: true });
  P.rect(20, 25, 8, 4, R.mork[3]); P.rect(21, 26, 6, 2, R.gul[1]); P.rect(21, 26, 6, 1, R.gul[0]); P.px(23, 26, R.rod[1]); P.px(24, 27, R.rod[1]);
  // ballonger
  // ballonger knutna i takets hörn
  const BAL = [[4.5, 4.5, R.rod], [9, 3, R.gul], [12.5, 6, R.bla]];
  for(const [bx, by] of BAL) P.linje(Math.floor(bx), Math.floor(by + 3), 6, 13, R.vit[3]);
  for(const [bx, by, c] of BAL){ klump(P, bx, by, 2, 2.6, c); P.px(Math.floor(bx) - 1, Math.floor(by) - 1, R.vit[0]); P.px(Math.floor(bx), Math.floor(by + 2.6), c[3]); }
  buske(P, 29, G - 2, 2, 2, 2, BLOM[4]);
  kant(P);
}
const SKYLT_HAN = ['.BBB.', 'BBwBB', 'BwwwB', 'BBwBB', 'BwBwB', '.BBB.'];
const SKYLT_HON = ['.BBB.', 'BBwBB', 'BBwBB', 'BwwwB', 'BwBwB', '.BBB.'];
function toalett(P){
  const { G } = stuga(P, { ty: 12, th: 10, tak: R.skiffer, vagg: 'ligg', vr: R.vit, knut: R.mork, s: 2 });
  // ventilationsrör på taket
  P.rect(22, 6, 2, 6, R.jarn[1]); P.px(22, 6, R.jarn[0]); P.rect(21, 5, 4, 1, R.jarn[2]);
  dorr(P, 6, 28, 7, 15, R.bla, { karm: R.mork });
  dorr(P, 19, 28, 7, 15, R.rod, { karm: R.mork });
  monster(P, 7, 30, SKYLT_HAN, { B: 0x3d6cb8, w: R.vit[0] });
  monster(P, 20, 30, SKYLT_HON, { B: 0xc23e3a, w: R.vit[0] });
  // vägglampa mellan dörrarna
  P.rect(15, 23, 2, 1, R.jarn[3]); P.rect(15, 24, 2, 2, 0xffd868); P.px(15, 24, 0xfff4b0); P.rect(15, 26, 2, 1, R.jarn[3]);
  buske(P, 2, G - 1, 1, 2, 4); P.rect(1, G - 2, 3, 3, R.tegel[2]); P.rect(1, G - 2, 3, 1, R.tegel[0]); P.px(2, G - 4, BLOM[0]);
  buske(P, 29, G - 1, 2, 2, 6, BLOM[1]);
  kant(P);
}

// =====================================================================================
// SMÅSAKER  1×1
// =====================================================================================
function soptunna(P){
  const G = P.h - 2, Gr = R.gron;
  for(let y = 7; y <= G; y++) for(let x = 4; x <= 11; x++){ const u = (x - 4) / 7;
    let c = u < 0.15 ? Gr[0] : u < 0.55 ? Gr[1] : u < 0.85 ? Gr[2] : Gr[3];
    if(y === 9 || y === G - 2) c = mix(c, Gr[4], 0.5);
    if(y === G) c = Gr[3];
    if((x === 6 || x === 9) && y > 9 && y < G - 2) c = mix(c, Gr[3], 0.45);
    P.px(x, y, c); }
  klump(P, 8, 6, 5, 1.8, Gr); P.rect(4, 6, 8, 1, Gr[2]); P.rect(3, 7, 10, 1, Gr[3]);
  P.rect(7, 3, 2, 1, Gr[3]); P.px(6, 4, Gr[2]); P.px(9, 4, Gr[3]);
  // vit pil-symbol
  P.rect(7, 11, 2, 1, R.vit[0]); P.px(7, 12, R.vit[1]); P.px(8, 13, R.vit[1]);
  kant(P);
}
function bank(P){
  const G = P.h - 2, T = R.tra, J = R.jarn;
  // ryggstöd: två brädor, järngavlar
  for(const y of [3, 6]){ P.rect(2, y, 12, 2, T[1]); P.rect(2, y, 12, 1, T[0]); P.px(13, y + 1, T[3]); P.px(13, y, T[2]); P.px(6 + y, y + 1, T[2]); }
  // sits sedd snett ovanifrån
  for(let j = 0; j < 4; j++) P.rect(1, 9 + j, 14, 1, j === 3 ? T[3] : j & 1 ? T[1] : T[0]);
  P.px(5, 10, T[2]); P.px(11, 9, T[2]); P.rect(14, 9, 1, 3, T[2]);
  for(const x of [1, 13]){ P.rect(x, 3, 2, 1, J[3]); P.rect(x, 4, 1, 5, J[2]); P.rect(x, 12, 2, 1, J[3]); P.rect(x, 13, 1, 2, J[3]); P.px(x + 1, 14, J[4]); P.px(x, 8, J[1]); }
  kant(P);
}
function lampa(P, f){
  const G = P.h - 2, J = R.jarn;
  // fot och stolpe
  P.rect(5, G - 2, 6, 3, J[3]); P.rect(5, G - 2, 6, 1, J[1]); P.rect(6, G - 4, 4, 2, J[2]); P.px(6, G - 4, J[1]);
  stolpe(P, 7, 13, 2, G - 16, [J[1], J[2], J[3]]); P.rect(6, 20, 4, 1, J[3]);
  // lyktan
  P.rect(6, 12, 4, 1, J[3]); P.rect(5, 11, 6, 1, J[2]);
  P.rect(5, 6, 6, 5, J[4]); P.rect(6, 6, 4, 5, f ? 0xffe070 : 0xffd060); P.rect(6, 6, 2, 2, 0xfff6c0); P.px(9, 10, 0xf0a840); P.px(8, 8, 0xfff8dc);
  P.rect(7, 6, 1, 5, J[3]); P.rect(4, 5, 8, 1, J[2]); P.rect(5, 4, 6, 1, J[1]); P.rect(6, 3, 4, 1, J[2]); P.px(7, 2, J[1]); P.px(8, 2, J[3]); P.px(7, 1, R.mass[2]);
  sken(P, 8, 8.5, f ? 7.5 : 6, f ? 7.5 : 6, 0xffd868, f ? 0.38 : 0.24);
  kant(P);
}

// =====================================================================================
// LJUDTORNET  2×2: stenfot, trätorn, mässingstratt högst upp, noter och ljudvågor
// =====================================================================================
const NOT = ['.#..', '.##.', '.#.#', '##..', '##..'];
function ljudtorn(P, f){
  const G = P.h - 2, M = R.mork, Ms = R.mass;
  // stenfoten
  vagg(P, 6, G - 17, 20, 18, 'sten', R.sten, 3); ljus(P, 6, G - 17, 2, 17, 0.25); mork(P, 21, G - 17, 5, 18, 0.15);
  bjalke(P, 5, G - 19, 22, 2, R.sten);
  dorr(P, 13, G - 10, 6, 11, M, { rund: true, karm: R.sten });
  P.rect(9, G - 13, 2, 3, INNE); P.rect(22, G - 13, 2, 3, INNE);
  // trätornet
  const ty = G - 38, th = G - 19 - ty;
  vagg(P, 9, ty, 14, th, 'sta', R.tra, 4);
  stolpe(P, 9, ty, 2, th, M); stolpe(P, 21, ty, 2, th, [M[1], M[2], M[3]]);
  mork(P, 18, ty, 3, th, 0.12); mork(P, 9, ty, 14, 2, 0.3);
  for(const by of [ty + 3, ty + th - 3]){ P.rect(9, by, 14, 1, R.jarn[2]); P.rect(9, by, 3, 1, R.jarn[1]); P.px(12, by, R.jarn[0]); P.px(19, by, R.jarn[0]); }
  // runt fönster med ljus
  P.ellips(16, ty + 9, 3, 3, Ms[3]); P.ellips(16, ty + 9, 3, 3, Ms[2]); P.px(14, ty + 7, Ms[1]);
  klump(P, 16, ty + 9.5, 2.4, 2.4, [0xfff4b0, 0xffd868, 0xf0a840, 0xc87830]); P.rect(15, ty + 7, 1, 5, M[3]); P.rect(14, ty + 9, 5, 1, M[3]);
  // plattform och räcke
  P.rect(7, ty - 8, 18, 1, M[0]); P.rect(7, ty - 7, 18, 1, M[2]);
  for(const x of [7, 11, 15, 20, 24]) P.rect(x, ty - 6, 1, 3, M[x > 16 ? 3 : 2]);
  bjalke(P, 6, ty - 3, 20, 3, M); P.rect(6, ty - 1, 20, 1, M[3]);
  // tratten: en kon av skivor från halsen (nere till höger) till klockan (uppe till vänster)
  const steg = 90;
  for(let s = 0; s <= steg; s++){
    const t = s / steg, cx = 16.5 - 4 * Math.pow(t, 1.3), cy = ty - 4 - 18 * t, r = 1.5 + 6.8 * Math.pow(t, 2.6);
    for(let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for(let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++){
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / r; if(nx * nx + ny * ny > 1) continue;
      const u = nx * 0.7 + ny * 0.5;
      let c = u < -0.45 ? Ms[0] : u < 0.05 ? Ms[1] : u < 0.5 ? Ms[2] : Ms[3];
      if(s === 30 || s === 31) c = u < 0 ? Ms[2] : Ms[3];         // en fog på halsen
      P.px(x, y, c);
    }
  }
  // klockans öppning: kant, insidan (ljus nere till höger) och svalget
  const ox = 12.3, oy = ty - 22.6;
  klump(P, ox, oy, 8, 6.4, [Ms[0], Ms[0], Ms[1], Ms[2]], -0.2);
  klump(P, ox + 0.2, oy + 0.3, 6.4, 4.9, [0x5a3418, Ms[4], Ms[3], Ms[2]]);
  klump(P, ox + 1.4, oy + 1.4, 2.4, 1.8, [0x3a2010, 0x3a2010, 0x4a2c18, 0x5a3418]);
  P.px(Math.floor(ox) - 5, Math.floor(oy) - 3, R.vit[0]); P.px(Math.floor(ox) - 4, Math.floor(oy) - 4, R.vit[0]); P.px(Math.floor(ox) - 6, Math.floor(oy) - 1, Ms[0]);
  // ljudvågor (bågar ut från öppningen) och noter
  const bage = (rad, a0, a1, al) => { for(let a = a0; a <= a1; a += 2){ const v = a * Math.PI / 180; P.px(Math.round(ox + Math.cos(v) * rad), Math.round(oy + Math.sin(v) * rad * 0.9), R.vit[0], al); } };
  if(f === 0){ bage(9.6, 200, 250, 0.9); monster(P, 23, 3, NOT, { '#': R.vit[0] }); monster(P, 1, 15, NOT, { '#': R.gul[0] }); }
  else { bage(9.6, 205, 245, 0.55); bage(11.6, 195, 255, 0.9); monster(P, 25, 1, NOT, { '#': R.gul[0] }); monster(P, 21, 8, NOT, { '#': R.vit[0] }); }
  kant(P);
}

// =====================================================================================
// KLÄCKERIET  3×2: växthus med glastak, värmelampor, halm och ägg bakom glaset
// =====================================================================================
const AGG = [[R.vit[0], R.vit[1], R.vit[2]], [R.bla[0], 0x8cbce4, R.bla[2]], [0xf2dca0, 0xe2c27e, 0xc8a062], [R.mint[0], R.mint[1], R.mint[2]], [R.rosa[0], R.rosa[1], R.rosa[2]], [0xf6e6c0, 0xe6cfa0, 0xcaa878]];
function agg(P, x, y, c, prick){ // 4×5
  monster(P, x, y, ['.ab.', 'abbb', 'bbbc', 'bbbc', '.cc.'], { a: c[0], b: c[1], c: c[2] });
  if(prick){ P.px(x + 1, y + 2, 0x96643c); P.px(x + 2, y + 1, 0x96643c); P.px(x + 3, y + 3, 0x96643c); }
}
function klackeri(P){
  const G = P.h - 2, V = R.vit, GY = G - 22, BY = G - 8;   // glasväggens topp, sockelns topp
  // glastaket
  const ty = 12, th = GY - ty;
  for(let j = 0; j < th; j++){ const a = Math.round((th - 1 - j) * 0.15);
    for(let i = a; i < 46 - a; i++){ const X = 1 + i, Y = ty + j;
      let c = (j + i * 0.5) % 9 < 1.4 ? R.glas[0] : i < 14 ? R.glas[1] : mix(R.glas[1], R.glas[2], 0.45);
      if(j % 5 === 4 || (X - 3) % 8 === 0) c = j % 5 === 4 ? V[2] : V[1];
      if(j === th - 1) c = V[3];
      P.px(X, Y, c); } }
  P.rect(3, ty - 2, 42, 1, V[0]); P.rect(3, ty - 1, 42, 1, V[2]);
  mork(P, 36, ty, 11, th - 1, 0.08);
  // inne bakom glaset: vägg, halm, ägg, värmelampor
  vagg(P, 2, GY, 44, BY - GY, 'sta', INNE_R.map(c => mul(c, 0.85)), 3);
  for(const lx of [11, 25]){ // värmelampornas varma ljuskägla
    for(let j = 6; j < BY - GY; j++){ const hw = 1 + ((j - 6) * 0.75 | 0); for(let i = -hw; i <= hw; i++) P.px(lx + i, GY + j, 0xffa040, j < 9 ? 0.3 : 0.22); } }
  P.rect(2, BY - 4, 32, 4, R.halm[2]);
  [4, 9, 20, 25, 29].forEach((x, k) => agg(P, x, BY - 9 + (k & 1), AGG[k], k === 2 || k === 4));
  // en nykläckt kyckling bredvid sitt skal
  monster(P, 14, BY - 9, ['.yy.', 'yeyo', 'yyy.', 'lyyl'], { y: R.gul[0], e: 0x3a2622, o: 0xf08a30, l: R.gul[1] });
  P.px(14, BY - 9, R.gul[1]); P.rect(17, BY - 6, 2, 2, R.vit[1]); P.px(18, BY - 7, R.vit[0]);
  for(let i = 0; i < 32; i++){ P.px(2 + i, BY - 4 - (hash(i, 2, 7) < 0.4 ? 1 : 0), R.halm[(i & 1) ? 1 : 0]); P.px(2 + i, BY - 3, R.halm[hash(i, 3, 7) < 0.5 ? 1 : 2]); if(i % 3 === 1) P.px(2 + i, BY - 2, R.halm[3]); }
  for(const lx of [11, 25]){
    P.rect(lx, GY, 1, 3, R.jarn[3]);
    P.rect(lx - 2, GY + 3, 5, 1, R.rod[1]); P.rect(lx - 3, GY + 4, 7, 1, R.rod[2]); P.px(lx - 3, GY + 4, R.rod[1]); P.px(lx + 3, GY + 4, R.rod[3]);
    P.rect(lx - 1, GY + 5, 3, 1, 0xffd060); P.px(lx, GY + 5, 0xfff4b0); P.px(lx, GY + 6, 0xffd868, 0.8);
  }
  // glaset: ton och reflexer, sedan spröjsar
  for(let j = 0; j < BY - GY; j++) for(let i = 0; i < 44; i++){ const X = 2 + i, Y = GY + j; if(X >= 34) continue;
    if(j < 6) P.px(X, Y, R.glas[1], 0.16); if(((i + j) % 15 === 0 || (i + j) % 15 === 1) && j < 5) P.px(X, Y, R.glas[0], 0.55); }
  for(const x of [11, 19, 27]) P.rect(x, GY, 1, BY - GY, V[1]);
  stolpe(P, 2, GY, 2, BY - GY, V); stolpe(P, 44, GY, 2, BY - GY, [V[1], V[2], V[3]]);
  mork(P, 2, GY, 44, 1, 0.35);
  // sockel i tegel med fönsterbänk
  vagg(P, 2, BY, 44, G - BY + 1, 'sten', R.tegel, 6); mork(P, 38, BY, 8, G - BY + 1, 0.12);
  bjalke(P, 1, BY - 1, 46, 2, V);
  // dörren
  dorr(P, 37, G - 15, 6, 16, R.gron, { karm: V, ruta: true });
  // skylt på nocken: ett ägg som spricker
  P.rect(18, 3, 12, 8, R.mork[3]); P.rect(19, 4, 10, 6, R.puts[1]); P.rect(19, 4, 10, 1, R.puts[0]);
  P.rect(20, 10, 1, 1, R.mork[2]); P.rect(27, 10, 1, 1, R.mork[2]);
  agg(P, 22, 5, AGG[5], false); P.px(23, 7, R.mork[2]); P.px(22, 7, R.mork[2]);
  agg(P, 25, 5, AGG[0], false); P.px(25, 6, R.gul[1]);
  // äggback i trä vid foten
  agg(P, 4, G - 7, AGG[1], false); agg(P, 8, G - 8, AGG[0], false);
  P.rect(3, G - 4, 10, 5, R.tra[1]); P.rect(3, G - 4, 10, 1, R.tra[0]); P.rect(3, G - 2, 10, 1, R.tra[2]); P.rect(12, G - 4, 1, 5, R.tra[3]); P.rect(3, G, 10, 1, R.tra[3]);
  kant(P);
}

// =====================================================================================
// NATUR  1×1 (fontänen 2×2)
// =====================================================================================
function stam(P, cx, y0, y1, hw){
  const T = R.tra;
  for(let y = y0; y <= y1; y++){ let l = cx - hw, r = cx + hw - 1; if(y >= y1 - 1){ l--; r++; }
    for(let x = l; x <= r; x++){ const u = (x - l) / Math.max(1, r - l);
      let c = u < 0.18 ? T[1] : u < 0.45 ? T[0] : u < 0.72 ? T[2] : T[3];
      if(u > 0.2 && u < 0.9 && (y * 2 + x * 3) % 7 === 0) c = T[3];
      if(y < y0 + 3) c = mul(c, 0.72);
      P.px(x, y, c); } }
  P.px(cx - hw - 2, y1, T[2]); P.px(cx + hw + 1, y1, T[4]); P.px(cx - 1, y1 + 1, T[3]); P.px(cx, y1 + 1, T[4]);
}
function krona(P, mitt, bak, klumpar, Rr, seed){
  const [mx, my, mrx, mry] = bak;
  for(let y = my - mry; y <= my + mry; y++) for(let x = mx - mrx; x <= mx + mrx; x++){ const nx = (x - mx) / mrx, ny = (y - my) / mry;
    if(nx * nx + ny * ny <= 1 - hash(x, y, seed) * 0.3) P.px(x, y, Rr[4]); }
  for(const [cx, cy, r] of klumpar){
    for(let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for(let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++){
      const nx = (x - cx) / r, ny = (y - cy) / r, d2 = nx * nx + ny * ny;
      if(d2 > 1 + (hash(x, y, seed + 1) - 0.6) * 0.36) continue;
      const g = ((x - mitt[0]) / mrx) * 0.3 + ((y - mitt[1]) / mry) * 0.42;
      const t = nx * 0.5 + ny * 0.72 + g + (hash(x >> 1, y >> 1, seed + 2) - 0.5) * 0.16;
      P.px(x, y, Rr[t < -0.62 ? 0 : t < -0.28 ? 1 : t < 0.12 ? 2 : t < 0.5 ? 3 : t < 0.86 ? 4 : 5]); } }
  const rnd = A.rng(seed * 977 + 5);
  for(let i = 0; i < mrx * mry * 0.55; i++){
    const x = Math.round(mx + (rnd() * 2 - 1) * mrx), y = Math.round(my + (rnd() * 2 - 1) * mry);
    const k = Rr.indexOf(P.get(x, y)); if(k < 1 || k > 4) continue;
    if(Rr.indexOf(P.get(x + 1, y - 1)) < 0 || Rr.indexOf(P.get(x - 1, y + 1)) < 0) continue;
    const lj = rnd() < (k >= 3 ? 0.45 : 0.7), c = Rr[lj ? k - 1 : k + 1];
    P.px(x, y, c); if(lj) P.px(x + 1, y - 1, c); else P.px(x - 1, y + 1, c); }
}
function trad(P){
  stam(P, 8, 23, 29, 2);
  P.linje(6, 23, 3, 19, R.tra[3]); P.linje(9, 23, 12, 19, R.tra[4]);
  krona(P, [8, 12], [8, 12, 6.5, 10], [[8, 6.5, 4.2], [4, 10, 3.4], [12, 10, 3.4], [3.8, 15, 3.2], [12.2, 15, 3.2], [8, 12, 4.5], [5.5, 19, 3], [10.5, 19, 3], [8, 20, 3]], R.lov, 7);
  kant(P);
}
function gran(P){
  const G = P.h - 2, Gr = R.gran, cx = 8;
  P.rect(7, G - 4, 2, 5, R.tra[2]); P.rect(7, G - 4, 1, 5, R.tra[1]); P.px(6, G, R.tra[3]); P.px(9, G, R.tra[4]);
  const lager = [[15, 27, 7.4], [10, 21, 6], [5, 15, 4.6], [1, 9, 3]];
  lager.forEach(([yt, yb, hw], n) => {
    if(n > 0) for(let x = Math.floor(cx - hw - 1); x <= cx + hw + 1; x++){ if(P.get(x, yb + 1) >= 0) P.px(x, yb + 1, K, 0.3); if(P.get(x, yb + 2) >= 0) P.px(x, yb + 2, K, 0.15); }
    for(let y = yt; y <= yb; y++){ const t = (y - yt) / (yb - yt), h = 0.7 + t * (hw - 0.7);
      for(let x = Math.floor(cx - h); x <= Math.ceil(cx + h); x++){ const u = (x + 0.5 - cx) / h; if(Math.abs(u) > 1) continue;
        if(y === yb && ((x + n) & 1)) continue;
        let k = u < -0.45 ? 1 : u < 0.1 ? 2 : u < 0.6 ? 3 : 4;
        if(y - yt < 2 && k > 1) k--; if(y >= yb - 1) k = Math.min(5, k + 1);
        if(k >= 2 && k <= 3 && hash(x, y, 9 + n) < 0.16) k--;
        P.px(x, y, Gr[k]); } }
  });
  P.px(8, 1, Gr[0]); P.px(6, 7, Gr[0]); P.px(4, 12, Gr[0]);
  kant(P);
}
function palm(P){
  const G = P.h - 2, S = R.palm;
  for(let y = 10; y <= G; y++){ const t = (y - 10) / (G - 10), xc = Math.round(7 + 2.6 * Math.pow(t, 1.4));
    for(let i = -1; i <= 1; i++){ let c = i < 0 ? S[0] : i === 0 ? S[1] : S[2]; if(y % 3 === 0) c = i < 0 ? S[1] : S[3]; P.px(xc + i, y, c); }
    if(y >= G - 1){ P.px(xc - 2, y, S[2]); P.px(xc + 2, y, S[3]); } }
  // kronan: palmblad som kvadratiska bågar ut från toppen, de bakre mörkare
  const cx = 7.5, cy = 9.5;
  const blad = [[4.5, -6, 5, 0], [-4.5, -6, 5, 0], [0.5, -8, 2, 0], [7, 3.5, 5, 1], [-7, 3.5, 5, 1], [5, 8, 2, 1], [-4.5, 8, 2, 1]];
  for(const [dx, dy, lyft, fram] of blad){
    const n = 18, Lr = fram ? R.lov : R.lov.slice(1);
    for(let s = 0; s <= n; s++){ const t = s / n, u = 1 - t;
      const x = u * u * cx + 2 * u * t * (cx + dx * 0.5) + t * t * (cx + dx), y = u * u * cy + 2 * u * t * (cy - lyft) + t * t * (cy + dy);
      const X = Math.floor(x), Y = Math.floor(y);
      P.px(X, Y, Lr[t < 0.45 ? 0 : 1]); P.px(X, Y + 1, Lr[2]);
      if(t > 0.2 && t < 0.97 && s % 2 === 0){ P.px(X, Y + 2, Lr[3]); if(t > 0.35 && t < 0.85) P.px(X, Y + 3, Lr[4]); }
    } }
  klump(P, 6.5, 11, 1.5, 1.5, R.mork); klump(P, 9.2, 11.5, 1.5, 1.5, R.mork); P.px(6, 10, R.mork[0]); P.px(8, 10, R.lov[1]);
  kant(P);
}
function buskeD(P){
  krona(P, [8, 9], [8, 9, 6, 4], [[5, 9, 3], [11, 9, 3], [8, 7, 3.4], [8, 11, 3]], R.lov, 21);
  for(const [x, y, c] of [[5, 7, 0], [10, 6, 0], [12, 10, 0], [7, 11, 0], [4, 11, 0]]){ P.px(x, y, BLOM[c]); P.px(x + 1, y, R.rod[2]); }
  P.px(6, 14, R.tra[3]); P.px(9, 14, R.tra[4]);
  kant(P);
}
function blommor(P){
  const T = R.tra, J = PAL.jord;
  P.rect(1, 6, 14, 1, T[2]); P.rect(1, 6, 1, 6, T[1]); P.rect(14, 6, 1, 6, T[3]);
  for(let y = 7; y <= 10; y++) for(let x = 2; x <= 13; x++) P.px(x, y, hash(x, y, 3) < 0.25 ? J[3] : hash(x, y, 4) < 0.2 ? J[1] : J[2]);
  for(let j = 0; j < 4; j++) for(let x = 1; x <= 14; x++){ let c = j === 0 ? T[0] : j === 3 ? T[3] : T[1]; if(x % 5 === 0 && j > 0) c = T[2]; P.px(x, 11 + j, c); }
  const BL = [[3, 3, R.rosa], [7.5, 2, R.gul], [12, 3, R.lila], [5, 6, R.rod], [10, 6, R.vit]];
  for(const [x, y, c] of BL){ const X = Math.floor(x);
    for(let yy = y + 1; yy <= y + 4; yy++) P.px(X, yy, R.gron[2]);
    P.px(X - 1, y + 3, R.gron[1]); P.px(X + 1, y + 4, R.gron[2]);
    P.px(X, y - 1, c[1]); P.px(X - 1, y, c[0]); P.px(X + 1, y, c[2]); P.px(X, y + 1, c[2]); P.px(X, y, c === R.gul ? 0xa86a34 : R.gul[1]); }
  kant(P);
}
function stenen(P){
  const S = PAL.sten, x0 = 1, y0 = 3, w = 14, h = 12;
  const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, rx = w / 2, ry = h / 2;
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    if(Math.pow(Math.abs(nx), 2.4) + Math.pow(Math.abs(ny), 2.4) > 1) continue;
    const tak = y0 + h * 0.38 + Math.abs(x - (cx - w * 0.08)) * 0.25;
    let c;
    if(y < tak - 1) c = nx < 0.15 ? S[0] : S[1];
    else if(y < tak) c = nx < 0.4 ? S[1] : S[2];
    else c = nx < -0.1 ? S[2] : nx < 0.55 ? (ny > 0.55 ? S[3] : S[2]) : S[3];
    if(y >= tak && ny > 0.72) c = S[3];
    if(nx > 0.55 && ny > 0.3) c = S[4];
    P.px(x, y, c);
  }
  P.px(6, 8, S[3]); P.px(7, 9, S[3]); P.px(7, 10, S[4]); P.px(5, 9, S[1]); P.px(11, 11, S[4]); P.px(12, 11, S[3]);
  P.px(3, 11, R.lov[3]); P.px(4, 11, R.lov[2]); P.px(4, 10, R.lov[1]); P.px(5, 12, R.lov[3]); P.px(10, 4, R.lov[2]); P.px(11, 4, R.lov[1]);
  kant(P);
}
function stock(P){
  const B = R.mork, T = R.tra;
  for(let y = 7; y <= 14; y++) for(let x = 5; x <= 14; x++){
    if(x === 14 && (y === 7 || y === 14)) continue;
    const v = (y - 7) / 7; let c = v < 0.2 ? B[0] : v < 0.5 ? B[1] : v < 0.8 ? B[2] : B[3];
    if(((x * 3 + (y >> 1)) % 5 === 0) && v > 0.15 && v < 0.9) c = B[Math.min(4, (v < 0.5 ? 2 : 3))];
    P.px(x, y, c); }
  klump(P, 4.5, 11, 3.5, 4.1, [B[1], B[2], B[2], B[3]]);
  klump(P, 4.5, 11, 2.6, 3.2, [T[0], T[0], T[1], T[2]]);
  klump(P, 4.6, 11.3, 1.6, 2.2, [0x5a3a28, INNE, INNE, 0x281816]);
  for(const x of [7, 8, 10, 11, 12]) P.px(x, 7, R.lov[x & 1 ? 2 : 1]); P.px(9, 6, R.lov[1]);
  P.rect(11, 4, 3, 1, R.rod[1]); P.px(12, 3, R.rod[0]); P.px(11, 4, R.rod[0]); P.px(13, 4, R.rod[2]); P.px(12, 4, R.vit[0]); P.px(12, 5, R.vit[1]); P.px(12, 6, R.vit[2]);
  kant(P);
}
function isflak(P){
  const I = R.is, S = R.sno;
  // stort block
  P.rect(3, 3, 8, 3, I[1]); P.rect(3, 3, 7, 1, I[0]); P.px(3, 4, I[0]);
  P.rect(3, 6, 8, 7, I[2]); P.rect(3, 6, 2, 7, I[1]); P.rect(9, 6, 2, 7, I[3]); P.rect(3, 6, 8, 1, I[0]);
  P.px(5, 8, I[0]); P.px(6, 9, I[0]); P.px(6, 8, I[0]); P.px(7, 10, I[1]); P.px(8, 11, I[3]); P.px(6, 11, I[3]); P.px(7, 12, I[4]);
  P.rect(4, 3, 4, 1, S[0]); P.px(3, 3, S[1]); P.px(5, 2, S[0]);
  // litet block och en spets
  P.rect(10, 8, 4, 2, I[1]); P.rect(10, 8, 3, 1, I[0]); P.rect(10, 10, 4, 3, I[2]); P.rect(13, 10, 1, 3, I[4]); P.rect(10, 10, 1, 3, I[1]); P.px(11, 11, I[0]);
  P.px(12, 5, I[0]); P.rect(12, 6, 2, 2, I[2]); P.px(12, 6, I[0]); P.px(13, 7, I[3]);
  // snöhög framför
  klump(P, 8, 13, 7, 1.8, S); klump(P, 4, 12, 3, 1.6, S); klump(P, 12.5, 12.6, 2.5, 1.6, S);
  P.px(3, 11, S[0]); P.px(12, 12, S[0]);
  kant(P);
}
function bambu(P){
  const G = P.h - 2, B = R.bambu;
  const stand = [[3, 8, 2, 1], [7, 2, 3, 4], [12, 10, 2, 2]];
  for(const [x, top, w, s] of stand){
    for(let y = top; y <= G; y++) for(let i = 0; i < w; i++){
      let c = i === 0 ? B[0] : i === w - 1 ? B[3] : B[1];
      if((y + s) % 6 === 0) c = i === w - 1 ? B[4] : B[3];
      else if((y + s) % 6 === 1) c = i === w - 1 ? B[2] : B[0];
      P.px(x + i, y, c); }
    P.px(x, top - 1, B[1]);
  }
  const L = R.lov, blad = [[5, 9, 1], [2, 13, -1], [10, 5, 1], [6, 8, -1], [10, 14, 1], [14, 13, 1], [6, 18, -1], [11, 20, 1], [2, 21, -1]];
  for(const [x, y, d] of blad){ for(let k = 0; k < 4; k++){ P.px(x + d * k, y - (k >> 1), L[k < 2 ? 1 : 2]); } P.px(x + d, y + 1 - 0, L[3]); P.px(x + d * 2, y, L[3]); }
  kant(P);
}
function termitstack(P){
  const G = P.h - 2, T = R.termit;
  const spir = [[7, 2, 0.13, 0.5], [11.5, 9, 0.22, 0.45], [3.5, 14, 0.3, 0.4]];
  const inne = (x, y) => {
    const xc = x + 0.5;
    if(y >= 17){ const hw = 3.5 + (y - 17) * 0.36; if(Math.abs(xc - 7.8) <= hw) return true; }
    for(const [cx, top, k] of spir){ if(y < top) continue; const hw = 0.9 + (y - top) * k * 1.6 + (y - top) * 0.02; if(Math.abs(xc - cx) <= hw) return true; }
    return false; };
  for(let y = 1; y <= G; y++){ let l = 99, r = -1; for(let x = 1; x < 15; x++) if(inne(x, y)){ l = Math.min(l, x); r = Math.max(r, x); }
    for(let x = l; x <= r; x++){ if(!inne(x, y)) continue; const u = (x - l) / Math.max(1, r - l);
      let k = u < 0.22 ? 0 : u < 0.55 ? 1 : u < 0.82 ? 2 : 3;
      if(hash(x >> 1, y, 5) < 0.18 && k < 3) k++;
      if(y % 4 === 0 && hash(x, y >> 2, 6) < 0.5 && k < 3) k++;
      if(y >= G - 1) k = Math.min(4, k + 1);
      P.px(x, y, T[k]); } }
  for(const [x, y] of [[6, 13], [9, 19], [5, 22], [11, 23]]){ P.px(x, y, T[4]); P.px(x, y - 1, T[3]); }
  P.px(7, 2, T[0]); P.px(11, 9, T[0]);
  P.px(2, G, R.lov[2]); P.px(3, G - 1, R.lov[1]); P.px(13, G, R.lov[2]);
  kant(P);
}
function fontan(P, f){
  const G = P.h - 2, S = R.sten, W = PAL.vatten, cy = G - 8;
  // bassängens vägg
  for(let x = 2; x <= 29; x++){ const nx = (x + 0.5 - 16) / 14, yb = Math.round(G - 2 + 2 * Math.sqrt(Math.max(0, 1 - nx * nx)));
    for(let y = cy; y <= yb; y++){ const rad = ((y - cy) / 3) | 0, k = (y - cy) % 3, ii = (x + (rad & 1) * 3) % 6;
      let c = nx < -0.6 ? S[0] : nx < 0.2 ? S[1] : nx < 0.7 ? S[2] : S[3];
      if(k === 2 || ii === 5) c = nx < 0.2 ? S[3] : S[4]; else if(k === 0) c = mix(c, S[0], 0.4);
      P.px(x, y, c); } }
  klump(P, 16, cy, 14, 5, [S[0], S[0], S[1], S[2]], -0.2);
  klump(P, 16, cy + 0.3, 12, 3.8, [W[1], W[2], W[2], W[3]], -0.1);
  P.rect(6, cy - 3, 20, 1, S[3]);
  for(let x = 5; x <= 26; x++) if(P.get(x, cy - 3) === W[1] || P.get(x, cy - 3) === W[2]) P.px(x, cy - 3, S[3]);
  // ringar på vattnet
  const vr = f ? [[8, cy + 1, 3], [21, cy, 2]] : [[9, cy, 2], [22, cy + 1, 3]];
  for(const [x, y, n] of vr) for(let i = 0; i < n; i++) P.px(x + i, y, W[0]);
  // pelaren och den övre skålen
  const sy = cy - 10;
  stolpe(P, 14, sy, 4, cy - sy, [S[0], S[1], S[3]]); P.rect(13, cy - 1, 6, 2, S[2]); P.rect(13, cy - 1, 6, 1, S[1]);
  for(let x = 9; x <= 22; x++){ const nx = (x + 0.5 - 16) / 7, yb = Math.round(sy + 1 + 2 * Math.sqrt(Math.max(0, 1 - nx * nx)));
    for(let y = sy; y <= yb; y++) P.px(x, y, nx < -0.3 ? S[1] : nx < 0.4 ? S[2] : S[3]); }
  klump(P, 16, sy, 7, 2, [S[0], S[0], S[1], S[2]]); klump(P, 16, sy, 5.4, 1.2, [W[0], W[1], W[1], W[2]]);
  // toppen och vattnet
  P.rect(15, sy - 5, 2, 5, S[1]); P.px(15, sy - 5, S[0]); klump(P, 16, sy - 6, 1.6, 1.6, S);
  const strale = f ? [[15, sy - 9], [16, sy - 10], [17, sy - 8]] : [[16, sy - 9], [15, sy - 10], [14, sy - 8]];
  for(const [x, y] of strale) P.px(x, y, W[0], 0.85);
  P.px(13, sy - 7, W[1], 0.8); P.px(18, sy - 7, W[1], 0.8); P.px(12, sy - 5, W[1], 0.7); P.px(19, sy - 5, W[1], 0.7);
  for(const sx of [9, 22]) for(let y = sy + 2; y < cy - 1; y++){ if((y + f * 2) % 4 === 3) continue; P.px(sx, y, (y + f) & 1 ? W[0] : W[1], 0.85); }
  P.px(10, cy - 1, W[0]); P.px(21, cy - 1, W[0]);
  kant(P);
}
function staty(P){
  const G = P.h - 2, S = R.sten;
  // sockel
  bjalke(P, 2, G - 9, 12, 2, S); P.rect(3, G - 7, 10, 6, S[1]); P.rect(3, G - 7, 1, 6, S[0]); P.rect(11, G - 7, 2, 6, S[3]); bjalke(P, 2, G - 1, 12, 2, [S[1], S[2], S[3]]);
  P.rect(6, G - 6, 4, 2, R.mass[2]); P.rect(6, G - 6, 4, 1, R.mass[1]);
  // elefant i sten, vänd åt vänster: stort öra, snabel som hänger och svänger framåt
  const yb = G - 10, St = [S[0], S[1], S[2], S[3]];
  P.rect(5, yb - 5, 2, 6, S[1]); P.px(5, yb - 5, S[0]); P.rect(11, yb - 5, 2, 6, S[2]); P.rect(7, yb - 3, 1, 4, S[3]); P.rect(13, yb - 3, 1, 4, S[3]);
  for(const x of [5, 11]) P.rect(x, yb, 2, 1, S[3]);
  klump(P, 10, yb - 7, 4.6, 3.8, St);
  klump(P, 5.5, yb - 10, 3.4, 3.4, St, -0.15);
  klump(P, 8.2, yb - 9, 2.3, 3.2, [S[2], S[2], S[3], S[3]]); P.rect(6, yb - 11, 1, 4, S[1]);
  for(const [x, y, c] of [[3, yb - 7, 1], [2, yb - 7, 1], [2, yb - 6, 1], [3, yb - 6, 2], [2, yb - 5, 1], [2, yb - 4, 2], [2, yb - 3, 2], [1, yb - 2, 1], [1, yb - 3, 1]]) P.px(x, y, S[c]);
  P.px(4, yb - 11, S[4]); P.px(4, yb - 7, R.vit[0]); P.px(4, yb - 6, R.vit[1]); P.px(15 - 1, yb - 8, S[3]);
  kant(P);
}
function blomsterbage(P){
  const G = P.h - 2, V = R.vit, L = R.lov;
  for(const x of [2, 12]) { stolpe(P, x, 13, 2, G - 12, V); for(let y = 15; y < G; y += 3) P.px(x, y, V[2]); }
  for(let y = 2; y <= 14; y++) for(let x = 1; x <= 14; x++){ const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 13); if(d >= 4.6 && d <= 6.6 && y <= 13) P.px(x, y, x < 8 ? V[0] : V[1]); }
  const punkter = [];
  for(let a = 0; a <= 16; a++){ const v = Math.PI - a * Math.PI / 16; punkter.push([8 + Math.cos(v) * 5.6, 13.5 - Math.sin(v) * 5.8]); }
  for(let y = 15; y < G - 1; y += 2){ punkter.push([y & 2 ? 2.4 : 3.6, y]); punkter.push([y & 2 ? 13.6 : 12.4, y + 1]); }
  punkter.forEach(([x, y], i) => { klump(P, x + (hash(i, 1, 4) - 0.5) * 0.8, y + (hash(i, 2, 4) - 0.5) * 0.8, 2, 1.7, [L[1], L[2], L[3], L[4]], (x > 8 ? 0.15 : 0)); });
  punkter.forEach(([x, y], i) => { if(i % 3 !== 1) return; const X = Math.round(x + (i & 4 ? 0.6 : -0.6)), Y = Math.floor(y), c = i % 2 ? R.rosa : R.rod;
    P.px(X, Y, c[1]); P.px(X + 1, Y, c[2]); P.px(X, Y - 1, c[0]); P.px(X + 1, Y - 1, c[1]); P.px(X, Y + 1, L[3]); });
  for(const x of [2, 13]){ klump(P, x + 0.5, G - 0.5, 2.2, 1.6, [L[1], L[2], L[3], L[4]]); }
  kant(P);
}

// ---------- Dekorpaketet (köp, rapportens p8): sex dekorer som bara finns där ----------
const LAMPOR = [R.rod, R.gul, R.bla, R.mint, R.rosa];
function ljusslinga(P, f){
  const G = P.h - 2, T = R.mork;
  for(const x of [2, 27]){ stolpe(P, x, 9, 3, G - 9, T); P.rect(x - 1, 8, 5, 2, T[2]); P.rect(x - 1, 8, 5, 1, T[1]); }
  // tråden hänger i en båge mellan stolparna, lampor var tredje punkt; varannan lampa lyser i varje ruta
  const yv = (x) => 10 + Math.round(6 * (1 - ((x - 15.5) / 11.5) ** 2));
  for(let x = 5; x <= 26; x++) P.px(x, yv(x), T[3]);
  let i = 0;
  for(let x = 6; x <= 25; x += 3, i++){
    const c = LAMPOR[i % LAMPOR.length], y = yv(x) + 1, tand = (i + f) % 2 === 0;
    P.px(x, y, T[3]); P.rect(x - 1, y + 1, 2, 2, tand ? c[1] : c[3]); P.px(x - 1, y + 1, tand ? c[0] : c[2]);
    if(tand) sken(P, x - 0.5, y + 2, 2.6, 2.6, c[0], 0.35);
  }
  kant(P);
}
function karusellhast(P){
  const G = P.h - 2, V = R.vit, M = R.mass;
  bjalke(P, 3, G - 2, 10, 2, M); P.rect(4, G - 3, 8, 1, M[2]);
  stolpe(P, 7, 2, 2, G - 4, M); klump(P, 8, 2.5, 1.6, 1.4, M);
  // hästen i galopp, vänd åt vänster
  klump(P, 9, 16, 5, 2.8, V);
  for(const [x, y] of [[4, 17], [5, 18], [4, 19], [12, 17], [13, 18], [13, 19]]) P.px(x, y, V[2]);
  P.rect(5, 18, 1, 3, V[2]); P.rect(12, 18, 1, 3, V[3]); P.px(5, 21, R.mork[3]); P.px(12, 21, R.mork[3]);
  P.rect(4, 11, 3, 5, V[1]); P.px(4, 11, V[0]);
  klump(P, 3.5, 11, 2.4, 1.8, V); P.px(2, 11, R.mork[4]); P.px(1, 12, V[2]);
  for(let y = 9; y <= 14; y++) P.px(6 + (y & 1), y, M[y & 1 ? 1 : 2]);
  for(let y = 15; y <= 19; y++) P.px(14 + ((y >> 1) & 1), y, M[2]);
  P.rect(8, 13, 4, 2, R.rod[1]); P.rect(8, 13, 4, 1, R.rod[0]); P.px(9, 15, R.rod[2]);
  stolpe(P, 7, 13, 2, 2, M);
  kant(P);
}
function ballongbage(P){
  const G = P.h - 2;
  const pkt = [];
  for(let a = 0; a <= 10; a++){ const v = Math.PI - a * Math.PI / 10; pkt.push([16 + Math.cos(v) * 11.5, 17 - Math.sin(v) * 11]); }
  for(let y = 20; y <= G - 1; y += 3){ pkt.push([4.5, y]); pkt.push([27.5, y]); }
  pkt.sort((a, b) => a[1] - b[1]);
  pkt.forEach(([x, y], i) => { const c = LAMPOR[i % LAMPOR.length]; klump(P, x, y, 2.4, 2.6, c); P.px(Math.round(x - 1), Math.round(y - 1.5), R.vit[0]); });
  kant(P);
}
function isskulptur(P){
  const G = P.h - 2, S = R.sno, I = R.is;
  bjalke(P, 2, G - 5, 12, 5, S); P.rect(2, G - 4, 1, 3, S[0]); P.rect(13, G - 4, 1, 3, S[3]);
  // svanen i is: kropp, vinge, hals i en båge och huvud
  klump(P, 9, G - 9, 4.6, 3, I);
  klump(P, 10.5, G - 11, 3.2, 2.2, [I[0], I[0], I[1], I[2]], -0.2);
  for(const [x, y] of [[5, G - 11], [5, G - 12], [4, G - 13], [4, G - 14], [4, G - 15], [5, G - 16], [5, G - 17], [6, G - 18]]) { P.px(x, y, I[1]); P.px(x + 1, y, I[2]); }
  klump(P, 6.5, G - 19.5, 1.9, 1.5, I); P.px(4, G - 19, I[3]); P.px(3, G - 19, I[3]);
  P.px(6, G - 20, I[0]); P.px(9, G - 11, I[0]); P.px(8, G - 10, I[0]);
  kant(P);
}
function solros(P){
  const G = P.h - 2, T = R.tegel, L = R.lov;
  for(let j = 0; j < 7; j++){ const in_ = j >> 2; P.rect(3 + in_, G - 6 + j, 10 - in_ * 2, 1, j === 0 ? T[0] : T[1]); P.px(3 + in_, G - 6 + j, T[0]); P.px(12 - in_, G - 6 + j, T[3]); }
  P.rect(3, G - 7, 10, 1, T[2]); P.rect(4, G - 7, 8, 1, R.brun[3]);
  P.rect(8, 12, 1, G - 19, L[3]); P.rect(7, 12, 1, G - 19, L[2]);
  klump(P, 5, 19, 2.6, 1.4, L, -0.2); klump(P, 11, 16, 2.6, 1.4, L, 0.1);
  for(let a = 0; a < 12; a++){ const v = a * Math.PI / 6, x = 8 + Math.cos(v) * 4.4, y = 8 + Math.sin(v) * 4.2; klump(P, x, y, 1.6, 1.6, R.gul); }
  klump(P, 8, 8, 2.8, 2.6, R.brun); P.px(7, 7, R.brun[0]); P.px(9, 9, R.brun[3]);
  kant(P);
}
function vindsnurra(P, f){
  const G = P.h - 2, cx = 8, cy = 9;
  stolpe(P, 7, cy, 2, G - cy, R.vit);
  const F = [R.rod, R.gul, R.bla, R.mint];
  for(let b = 0; b < 4; b++){
    const v = b * Math.PI / 2 + f * Math.PI / 4, dx = Math.cos(v), dy = Math.sin(v), px = -dy, py = dx;
    for(let r = 1; r <= 6; r++) for(let k = 0; k <= Math.floor(r / 2); k++){
      const x = Math.round(cx + dx * r + px * k), y = Math.round(cy + dy * r + py * k);
      P.px(x, y, F[b][k === 0 ? 1 : k === Math.floor(r / 2) ? 2 : 0]);
    }
  }
  klump(P, cx, cy, 1.3, 1.3, R.mass);
  kant(P);
}

// =====================================================================================

// ======================================================  NÖJEN (s8)  ===================================================
// karusellhäst sedd från sidan, vänd åt höger (vand = -1 åt vänster); x, y = hovarnas mitt
const HAST = ['........mm..', '.......mhhh.', '.......mhehh', 't.....mhh.hh', 'tbbbbbbbh...', '.bbsssbbb...', '.bbbbbbbb...', '.l.l...l.l..', '.l.....l....'];
function hast(P, x, y, r, vand, galopp){
  const pal = { b: r[1], h: r[1], e: K, m: R.gul[2], t: R.gul[2], s: R.rod[1], l: r[2] };
  for(let j = 0; j < HAST.length; j++) for(let i = 0; i < 12; i++){
    let ch = HAST[j][i];
    if(j === 8 && galopp) ch = HAST[8][i === 3 ? 1 : i === 9 ? 7 : i] === 'l' && (i === 1 || i === 7) ? '.' : (i === 3 || i === 9) ? 'l' : HAST[8][i];
    if(ch === '.') continue;
    let c = pal[ch]; if((ch === 'b' || ch === 'h') && j <= 4) c = r[0];
    P.px(vand > 0 ? x - 6 + i : x + 5 - i, y - 9 + j, c);
  }
}
// karusellen: 3 × 3 rutor, åtta rutor som vrider den ett åttondels varv; hästarna går upp och ner
function karusell(P, f){
  const G = P.h - 2, cx = 24, cy = G - 7;
  // plattformens kant och golv
  for(let x = -21; x <= 21; x++){ const ry = Math.sqrt(Math.max(0, 1 - (x * x) / 441)) * 5;
    for(let y = Math.round(cy - ry); y <= Math.round(cy + ry) + 3; y++){
      const kanten = y > cy + ry - 0.5; P.px(cx + x, y, kanten ? (y > cy + ry + 1.5 ? R.rod[3] : R.rod[2]) : (x < -10 ? R.tra[0] : x > 12 ? R.tra[2] : R.tra[1])); } }
  for(let x = -19; x <= 19; x += 6) P.px(cx + x, cy + Math.round(Math.sqrt(1 - (x * x) / 441) * 5) + 2, R.gul[1]);
  // hästarna: först de bakre, sedan stolpen, sedan de främre
  const FARG = [R.vit, R.brun, R.vit, R.gul];
  const hastar = [0, 1, 2, 3].map((k) => { const a = (k / 4 + f / 32) * Math.PI * 2; return { k, x: cx + Math.round(Math.cos(a) * 15), d: Math.sin(a), y: cy + Math.round(Math.sin(a) * 3) - 4 - ((k + (f >> 1)) & 1) }; });
  const ritaH = (h) => { P.rect(h.x, 24, 1, h.y - 32, R.gul[h.d > 0 ? 1 : 2]); hast(P, h.x, h.y, FARG[h.k], h.d > 0 ? 1 : -1, (h.k + (f >> 1)) & 1); };
  hastar.filter((h) => h.d <= 0).forEach(ritaH);
  P.rect(cx - 2, 18, 4, cy - 18, R.gul[1]); P.rect(cx - 2, 18, 1, cy - 18, R.gul[0]); P.rect(cx + 1, 18, 1, cy - 18, R.gul[3]);
  hastar.filter((h) => h.d > 0).forEach(ritaH);
  // taket: en kon med röda och vita band som vrider sig, och en kappa med bågar
  for(let y = 5; y <= 21; y++){ const hw = 2 + (y - 5) * 1.3;
    for(let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++){
      const u = (x + 0.5 - cx) / hw, band = (Math.floor(Math.asin(Math.max(-1, Math.min(1, u))) * 2.6 + f * 0.5 + 8) & 1);
      const r = band ? R.rod : R.vit; P.px(x, y, r[u < -0.55 ? 0 : u > 0.55 ? 2 : 1]); } }
  for(let i = 0; i < 46; i++){ const band = ((i + f) >> 2) & 1, r = band ? R.rod : R.vit; P.px(1 + i, 22, r[1]); P.px(1 + i, 23, r[2]); if((i & 3) === 1 || (i & 3) === 2) P.px(1 + i, 24, r[2]); }
  mork(P, 2, 25, 44, 1, 0.2);
  // flagga i toppen
  P.rect(cx, 1, 1, 5, R.jarn[2]); P.rect(cx + 1, 1, 4, 2, R.rod[1]); P.px(cx + 5, f & 2 ? 1 : 2, R.rod[2]);
  kant(P);
}
// klapphagen: 4 × 3 rutor, en låg vit hage med halm, ett litet rött skjul och getter och ett lamm som rör sig
const GET = ['.......k...', '......hhhh.', 't.....hhehh', 'tbbbbbbhh..', '.bbbbbbbb..', '.bbbbbbbb..', '.l.l..l.l..', '.l.l..l.l..'];
function smadjur(P, x, y, r, vand, ned, horn = true){
  for(let j = 0; j < GET.length; j++) for(let i = 0; i < 11; i++){
    const ch = GET[j][i]; if(ch === '.' || (ch === 'k' && !horn)) continue;
    const c = ch === 'e' ? K : ch === 'k' ? R.sten[3] : ch === 'l' ? r[3] : ch === 't' ? r[1] : j < 4 ? r[0] : j === 5 ? r[2] : r[1];
    P.px(vand > 0 ? x + i : x + 10 - i, y + j + (ned && j < 3 && i >= 6 ? 2 : 0), c);
  }
}
function klapphage(P, f){
  const G = P.h - 2, X0 = 3, X1 = 60, Y0 = 20;
  // halmgolvet
  for(let y = Y0; y <= G - 2; y++) for(let x = X0; x <= X1; x++){ const t = hash(x, y, 5); P.px(x, y, t < 0.05 ? R.halm[2] : t > 0.95 ? R.halm[0] : R.halm[1]); }
  // skjulet längst bak till höger
  vagg(P, 40, 10, 18, 12, 'sta', R.rod, 2); P.rect(46, 14, 6, 8, INNE);
  for(let j = 0; j < 7; j++) P.rect(38 + Math.max(0, 6 - j) * 0, 3 + j, 22, 1, j < 2 ? R.tegel[0] : j < 5 ? R.tegel[1] : R.tegel[2]);
  P.rect(38, 10, 22, 1, R.tegel[3]);
  // bakre staketet
  for(let x = X0; x <= X1; x++) { P.px(x, Y0 - 3, R.vit[1]); P.px(x, Y0 - 1, R.vit[2]); if(x % 4 === 0) P.rect(x, Y0 - 5, 1, 5, R.vit[x < 30 ? 0 : 1]); }
  // djuren: två getter och ett lamm, som byter plats och äter
  const VIT = [R.vit[0], R.vit[1], R.vit[2], R.brun[3]], BRUN = [R.brun[0], R.brun[1], R.brun[2], R.brun[4]], LAMM = [0xfffcf4, R.puts[1], R.puts[2], R.brun[3]];
  smadjur(P, 8 + f, 23, VIT, 1, f === 1); smadjur(P, 30 - f, 30, BRUN, -1, f === 0); smadjur(P, 44, 25 + f, LAMM, f ? -1 : 1, false, false);
  // ho med hö
  P.rect(18, G - 12, 10, 3, R.tra[2]); P.rect(18, G - 12, 10, 1, R.tra[1]); P.rect(19, G - 13, 8, 1, R.halm[0]);
  // sidor och främre staketet med en grind
  for(let y = Y0 - 3; y <= G; y++){ if(y % 4 === 0) { P.px(X0, y, R.vit[0]); P.px(X1, y, R.vit[2]); } }
  P.rect(X0, Y0 - 3, 1, G - Y0 + 3, R.vit[1]); P.rect(X1, Y0 - 3, 1, G - Y0 + 3, R.vit[2]);
  for(let x = X0; x <= X1; x++){ if(x > 26 && x < 36) continue; P.px(x, G - 4, R.vit[0]); P.px(x, G - 2, R.vit[1]); if(x % 4 === 0) P.rect(x, G - 6, 1, 6, R.vit[x < 30 ? 0 : 1]); }
  P.rect(27, G - 1, 9, 1, R.vit[2]);
  // skylt med ett hjärta
  P.rect(6, G - 16, 1, 12, R.tra[3]); P.rect(2, G - 22, 10, 7, R.tra[1]); P.rect(2, G - 22, 10, 1, R.tra[0]); P.rect(2, G - 16, 10, 1, R.tra[3]);
  P.rect(5, G - 20, 2, 2, R.rod[1]); P.rect(8, G - 20, 2, 2, R.rod[1]); P.rect(5, G - 19, 5, 2, R.rod[1]); P.px(7, G - 17, R.rod[2]);
  kant(P);
}
// zootågets station: 3 × 2 rutor, perrong, tak med markis, biljettlucka och en skylt med ett lok
function zootag(P){
  const G = P.h - 2;
  P.rect(2, G - 5, 44, 5, R.sten[1]); P.rect(2, G - 5, 44, 1, R.sten[0]); P.rect(2, G - 1, 44, 1, R.sten[3]);
  for(let x = 6; x < 46; x += 8) P.rect(x, G - 4, 1, 3, R.sten[2]);
  // biljettluckan till höger
  vagg(P, 30, 20, 14, G - 25, 'sta', R.rod, 1); P.rect(33, 24, 8, 5, INNE); P.rect(33, 29, 8, 1, R.tra[1]); P.rect(32, 23, 10, 1, R.vit[1]);
  // stolpar och bänk
  stolpe(P, 4, 18, 2, G - 23, R.tra); stolpe(P, 26, 18, 2, G - 23, R.tra);
  P.rect(9, G - 10, 13, 2, R.tra[1]); P.rect(9, G - 10, 13, 1, R.tra[0]); P.rect(10, G - 8, 1, 3, R.tra[3]); P.rect(20, G - 8, 1, 3, R.tra[3]);
  // taket
  markis(P, 1, 12, 46, 5, R.gron, R.vit);
  for(let j = 0; j < 4; j++) P.rect(2, 8 + j, 44, 1, j === 0 ? R.gron[0] : R.gron[j === 3 ? 2 : 1]);
  // skylten med ett lok
  P.rect(14, 1, 20, 8, R.tra[1]); P.rect(14, 1, 20, 1, R.tra[0]); P.rect(15, 2, 18, 6, R.vit[0]);
  P.rect(19, 4, 8, 3, R.rod[1]); P.rect(24, 3, 3, 1, R.rod[2]); P.rect(20, 3, 1, 1, K); P.px(19, 7, K); P.px(22, 7, K); P.px(25, 7, K); P.rect(27, 5, 2, 2, R.gul[1]);
  kant(P);
}
// tåget som kör på gångarna: loket och vagnarna, sedda från sidan, vända åt höger; två rutor för hjulen
function hjul(P, x, y, f){ P.rect(x - 1, y - 1, 3, 3, R.jarn[3]); P.px(x, y, f ? R.jarn[1] : R.jarn[2]); P.px(x + (f ? 1 : -1), y - 1, R.jarn[1]); }
function tagLok(P, f){
  const G = P.h - 2;
  P.rect(2, G - 4, 16, 2, K); hjul(P, 5, G - 1, f); hjul(P, 10, G - 1, f); hjul(P, 15, G - 1, f);
  // hytten bak, pannan fram
  P.rect(2, G - 13, 6, 9, R.rod[1]); P.rect(2, G - 13, 6, 1, R.rod[0]); P.rect(3, G - 11, 4, 3, R.glas[1]); P.rect(1, G - 15, 8, 2, R.gron[2]); P.rect(1, G - 15, 8, 1, R.gron[1]);
  P.rect(8, G - 10, 10, 6, R.rod[1]); P.rect(8, G - 10, 10, 1, R.rod[0]); P.rect(8, G - 5, 10, 1, R.rod[3]);
  P.rect(15, G - 15, 2, 5, R.jarn[3]); P.rect(14, G - 16, 4, 1, R.jarn[2]); P.rect(10, G - 12, 2, 2, R.gul[1]);
  P.px(18, G - 8, R.gul[0]); P.px(18, G - 7, R.gul[1]);
  if(f) P.px(16, G - 18, R.vit[1]);
  kant(P);
}
function tagVagn(P, f){
  const G = P.h - 2;
  P.rect(1, G - 4, 14, 2, K); hjul(P, 4, G - 1, f); hjul(P, 12, G - 1, f);
  P.rect(1, G - 9, 14, 5, R.gul[1]); P.rect(1, G - 9, 14, 1, R.gul[0]); P.rect(1, G - 5, 14, 1, R.gul[3]); P.rect(7, G - 8, 1, 3, R.gul[2]);
  // passagerare: två huvuden
  klump(P, 4.5, G - 11, 2, 2, PAL.hud[0]); P.rect(3, G - 13, 3, 1, R.brun[3]);
  klump(P, 11.5, G - 11, 2, 2, PAL.hud[2]); P.rect(10, G - 13, 3, 1, R.gul[3]);
  kant(P);
}

export const BYGGEN = {
  grind:       { tw: 3, th: 2, w: 48, h: 64, ram: 2, rita: grind },
  glasskiosk:  { tw: 2, th: 2, w: 32, h: 46, ram: 2, rita: (P, f) => kiosk(P, f, { s: 1, tak: R.vit, kropp: R.mint, ma: R.rosa, mb: R.vit, symbol: glassSym, varor: varorGlass,
    fot: P => trefot(P, 1, P.h - 2), liv: (P, f) => f ? glimt(P, 24, 4, true) : glimt(P, 9, 7, false) }) },
  korvkiosk:   { tw: 2, th: 2, w: 32, h: 46, ram: 2, rita: (P, f) => kiosk(P, f, { s: 2, tak: R.mork, kropp: R.tra, ma: R.rod, mb: R.gul, symbol: korvSym, varor: varorKorv,
    fot: P => tunna(P, 24, P.h - 9, 6, 8), liv: (P, f) => anga(P, 12, 5, f) }) },
  dryckkiosk:  { tw: 2, th: 2, w: 32, h: 46, ram: 2, rita: (P, f) => kiosk(P, f, { s: 3, tak: R.vit, kropp: R.bla, ma: R.bla, mb: R.vit, symbol: dryckSym, varor: varorDryck,
    fot: P => { const G = P.h - 2; P.rect(23, G - 5, 7, 6, R.rod[1]); P.rect(23, G - 5, 7, 1, R.rod[0]); P.rect(23, G - 3, 7, 1, R.vit[0]); P.rect(29, G - 4, 1, 5, R.rod[3]); },
    liv: (P, f) => { if(f) glimt(P, 9, 5, true); else { P.px(13, 14, R.vit[0]); glimt(P, 23, 9, false); } } }) },
  popcornkiosk:{ tw: 2, th: 2, w: 32, h: 46, ram: 2, rita: (P, f) => kiosk(P, f, { s: 4, tak: R.vit, kropp: R.gul, ma: R.lila, mb: R.vit, symbol: popcornSym, varor: varorPopcorn,
    fot: P => buske(P, 2, P.h - 3, 2, 2, 5, BLOM[1]), liv: (P, f) => { const [x, y] = f ? [24, 3] : [8, 4]; klump(P, x, y, 1.6, 1.4, [R.vit[0], R.puts[1], R.gul[1], R.gul[3]]); } }) },
  souvenir:    { tw: 2, th: 2, w: 32, h: 46, rita: souvenir },
  soptunna:    { tw: 1, th: 1, w: 16, h: 18, rita: soptunna },
  bank:        { tw: 1, th: 1, w: 16, h: 16, rita: bank },
  toalett:     { tw: 2, th: 2, w: 32, h: 44, rita: toalett },
  lampa:       { tw: 1, th: 1, w: 16, h: 36, ram: 2, rita: lampa },
  ljudtorn:    { tw: 2, th: 2, w: 32, h: 74, ram: 2, rita: ljudtorn },
  klackeri:    { tw: 3, th: 2, w: 48, h: 52, rita: klackeri },
  trad:        { tw: 1, th: 1, w: 16, h: 32, rita: trad },
  gran:        { tw: 1, th: 1, w: 16, h: 32, rita: gran },
  palm:        { tw: 1, th: 1, w: 16, h: 32, rita: palm },
  buske:       { tw: 1, th: 1, w: 16, h: 16, rita: buskeD },
  blommor:     { tw: 1, th: 1, w: 16, h: 16, rita: blommor },
  sten:        { tw: 1, th: 1, w: 16, h: 16, rita: stenen },
  stock:       { tw: 1, th: 1, w: 16, h: 16, rita: stock },
  isflak:      { tw: 1, th: 1, w: 16, h: 16, rita: isflak },
  bambu:       { tw: 1, th: 1, w: 16, h: 32, rita: bambu },
  termitstack: { tw: 1, th: 1, w: 16, h: 28, rita: termitstack },
  fontan:      { tw: 2, th: 2, w: 32, h: 40, ram: 2, rita: fontan },
  staty:       { tw: 1, th: 1, w: 16, h: 32, rita: staty },
  blomsterbage:{ tw: 1, th: 1, w: 16, h: 32, rita: blomsterbage },
  ljusslinga:  { tw: 2, th: 1, w: 32, h: 32, ram: 2, fps: 2, rita: ljusslinga },
  karusellhast:{ tw: 1, th: 1, w: 16, h: 32, rita: karusellhast },
  ballongbage: { tw: 2, th: 1, w: 32, h: 32, rita: ballongbage },
  isskulptur:  { tw: 1, th: 1, w: 16, h: 32, rita: isskulptur },
  solros:      { tw: 1, th: 1, w: 16, h: 32, rita: solros },
  vindsnurra:  { tw: 1, th: 1, w: 16, h: 32, ram: 2, fps: 4, rita: vindsnurra },
  karusell:    { tw: 3, th: 3, w: 48, h: 58, ram: 8, fps: 6, rita: karusell },
  klapphage:   { tw: 4, th: 3, w: 64, h: 52, ram: 2, fps: 1, rita: klapphage },
  zootag:      { tw: 3, th: 2, w: 48, h: 46, rita: zootag },
  tag_lok:     { tw: 1, th: 1, w: 20, h: 20, ram: 2, rita: tagLok },
  tag_vagn:    { tw: 1, th: 1, w: 16, h: 16, ram: 2, rita: tagVagn }
};
