// Marken i Pixel Zoo (omritad 22 dec 2026): varje bildpunkt målas ur sin plats i parken, så att inga rutor syns.
// Kanterna mellan marktyperna slingrar sig, gången kantas av sten, dammen har strand, grunt och djup. Ingen kontur.
const A = window.ARK, PAL = A.PAL, mix = A.mix, h = A.hash;
const G = PAL.gras, S = PAL.sand, V = PAL.vatten, VI = PAL.vitt;

// mjukt brus 0..1 (värdebrus med mjuk övergång) och en taggig kant på fläckarna
function brus(x, y, s, seed) {
  const fx = x / s, fy = y / s, x0 = Math.floor(fx), y0 = Math.floor(fy); let u = fx - x0, v = fy - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = h(x0, y0, seed), b = h(x0 + 1, y0, seed), c = h(x0, y0 + 1, seed), d = h(x0 + 1, y0 + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// små motiv som läggs i ett glest rutnät: varje cell (cw × ch) får ett motiv på en slumpad plats. rows = tecken → färg
function strossel(x, y, cw, ch, seed, chans, lista) {
  const cx = Math.floor(x / cw), cy = Math.floor(y / ch), r = h(cx, cy, seed);
  if (r > chans) return -1;
  const m = lista[Math.floor(h(cx, cy, seed + 1) * lista.length)], mw = m.r[0].length, mh = m.r.length;
  const ox = Math.floor(h(cx, cy, seed + 2) * Math.max(1, cw - mw)), oy = Math.floor(h(cx, cy, seed + 3) * Math.max(1, ch - mh));
  const i = x - cx * cw - ox, j = y - cy * ch - oy;
  if (i < 0 || j < 0 || i >= mw || j >= mh) return -1;
  const c = m.f[m.r[j][i]]; return c === undefined ? -1 : c;
}
const tuva = (l, m, d) => ({ r: ['l.m', 'lmm', '.d.'], f: { l, m, d } }), tuva2 = (l, m, d) => ({ r: ['.l..m', 'l.m.m', 'lmdmd', '.ddd.'], f: { l, m, d } });
const strang = (l, d) => ({ r: ['l', 'l', 'd'], f: { l, d } });
const blomma = (k, m, d) => ({ r: ['.k.', 'kmk', '.k.', '.d.'], f: { k, m, d } });
const sten = { r: ['.ab.', 'abbc', '.cc.'], f: { a: PAL.sten[0], b: PAL.sten[1], c: PAL.sten[2] } }, sten2 = { r: ['ab', 'cc'], f: { a: PAL.sten[0], b: PAL.sten[1], c: PAL.sten[2] } };
const g01 = mix(G[0], G[1], 0.55), g12 = mix(G[1], G[2], 0.4);

const YTA = {
  gras(x, y) {
    let c = strossel(x, y, 13, 11, 11, 0.34, [tuva(G[0], G[2], G[3]), tuva2(G[0], G[2], G[3]), strang(G[0], G[2]), strang(G[2], G[3]), strang(G[0], G[2])]); if (c >= 0) return c;
    c = strossel(x, y, 29, 23, 15, 0.3, [blomma(VI[0], PAL.gul[1], G[3]), blomma(PAL.gul[0], PAL.gul[2], G[3]), blomma(PAL.rod[0], VI[0], G[3]), sten2]); if (c >= 0) return c;
    const n = brus(x, y, 26, 1) + (h(x, y, 3) - 0.5) * 0.16; return n > 0.66 ? g01 : n < 0.36 ? g12 : G[1];
  },
  gang(x, y) {
    let c = strossel(x, y, 9, 7, 21, 0.42, [{ r: ['ab', '.c'], f: { a: S[0], b: mix(S[0], S[1], 0.4), c: S[2] } }, { r: ['aab', 'bcc'], f: { a: S[0], b: S[2], c: S[2] } }, { r: ['c'], f: { c: S[2] } }, { r: ['aa'], f: { a: S[0] } }]); if (c >= 0) return c;
    c = strossel(x, y, 31, 27, 25, 0.4, [sten2, sten]); if (c >= 0) return c;
    const n = brus(x, y, 15, 5) + (h(x, y, 6) - 0.5) * 0.14; return n > 0.68 ? mix(S[0], S[1], 0.5) : n < 0.32 ? mix(S[1], S[2], 0.35) : S[1];
  },
  ang(x, y) {
    let c = strossel(x, y, 11, 10, 51, 0.5, [tuva(0xd4f088, G[1], G[2]), tuva2(0xd4f088, G[1], G[2]), strang(0xd4f088, G[1]), strang(G[1], G[2])]); if (c >= 0) return c;
    if (brus(x, y, 30, 55) > 0.45) { c = strossel(x + 5, y + 3, 10, 9, 56, 0.42, [blomma(VI[0], PAL.gul[1], G[2]), blomma(PAL.gul[0], PAL.gul[2], G[2]), blomma(PAL.lila[0], PAL.gul[0], G[2]), blomma(PAL.rod[0], VI[0], G[2])]); if (c >= 0) return c; }
    const n = brus(x, y, 20, 58) + (h(x, y, 59) - 0.5) * 0.14; return n > 0.66 ? 0xbce46c : n < 0.34 ? g01 : G[0];
  },
  savann(x, y) {
    const T = [0xf6e4a8, 0xe6c87e, 0xd4ae66, 0xb88848, 0x96683a];
    let c = strossel(x, y, 14, 12, 71, 0.36, [tuva(0xf8e8a0, 0xc89c4c, 0xa4783c), tuva2(0xf8e8a0, 0xc89c4c, 0xa4783c), strang(0xf2dc90, 0xb88848)]); if (c >= 0) return c;
    c = strossel(x, y, 30, 25, 75, 0.45, [{ r: ['.aab.', 'abbbc', '.ccc.'], f: { a: 0xe8b890, b: 0xc89468, c: 0xa06c48 } }, { r: ['c...', '.cc.', '..c.', '...c'], f: { c: T[3] } }, { r: ['..cc', 'cc..', '.c..'], f: { c: T[3] } }, sten2]); if (c >= 0) return c;
    const n = brus(x, y, 24, 77) + (h(x, y, 78) - 0.5) * 0.15; return n > 0.68 ? 0xeed494 : n < 0.34 ? T[2] : T[1];
  },
  skog(x, y) {
    let c = strossel(x, y, 12, 10, 81, 0.42, [tuva(G[2], 0x5c983e, G[4]), tuva2(G[2], G[2], G[4]), { r: ['.l.l.', 'l.m.l', '.lml.', '..m..'], f: { l: 0x62a044, m: G[4] } }]); if (c >= 0) return c;
    c = strossel(x + 4, y, 17, 15, 85, 0.5, [{ r: ['ab', 'bc'], f: { a: 0xe0a848, b: 0xc07c34, c: 0x8c5428 } }, { r: ['.a', 'bb'], f: { a: 0xc8643c, b: 0x9c4830 } }, { r: ['tt..', '..tt'], f: { t: PAL.jord[2] } }, { r: ['.rr.', 'rvrr', '.vv.', '.vd.'], f: { r: PAL.rod[1], v: VI[1], d: VI[2] } }]); if (c >= 0) return c;
    const n = brus(x, y, 22, 87) + (h(x, y, 88) - 0.5) * 0.16; return n > 0.66 ? 0x5a9640 : n < 0.36 ? 0x407a34 : G[3];
  },
  is(x, y) {
    const n = brus(x, y, 24, 101), n2 = brus(x + 90, y * 1.7, 13, 102);
    if (n > 0.7) {   // blank is med ljusa sprickor
      if (n < 0.725) return 0xffffff; const d = (x + y) % 11; if (d < 2 && brus(x, y, 9, 104) > 0.5) return 0xf4fcff; return n > 0.86 ? 0xa8d8ec : 0xc0e6f4;
    }
    const c = strossel(x, y, 23, 19, 105, 0.4, [{ r: ['.w.', 'www', '.w.'], f: { w: 0xffffff } }, { r: ['bbb.', '.bbb'], f: { b: 0xd4e4ec } }, { r: ['w'], f: { w: 0xffffff } }]); if (c >= 0) return c;
    const k = n2 + (h(x, y, 106) - 0.5) * 0.05; return k > 0.64 ? 0xffffff : k < 0.3 ? 0xdce8ee : k < 0.36 ? 0xe8f0f2 : 0xf8f8f4;
  },
  damm(x, y) {
    const c = strossel(x, y, 27, 21, 111, 0.24, [{ r: ['.llm.', 'llmmd', 'lm.dd', '.ddd.'], f: { l: G[0], m: G[2], d: G[3] } }, { r: ['.llmr.', 'llmrwr', 'lmmdr.', '.ddd..'], f: { l: G[0], m: G[2], d: G[3], r: 0xf4a0b4, w: VI[0] } }]); if (c >= 0) return c;
    const v = strossel(x + ((y >> 3) & 1) * 7, y, 14, 7, 115, 0.5, [{ r: ['.aaa.', 'b...b'], f: { a: V[1], b: 0x4eaadc } }, { r: ['aaaa'], f: { a: 0x54b0de } }, { r: ['.aa', 'b..'], f: { a: V[0], b: V[1] } }]); if (v >= 0) return v;
    const n = brus(x, y, 26, 117); return n > 0.62 ? 0x48a2d6 : n < 0.36 ? 0x348cc4 : V[2];
  },
  djungel(x, y) {
    const c = strossel(x, y, 13, 11, 121, 0.55, [{ r: ['l...l', '.l.l.', 'llmll', '..m..'], f: { l: 0x74b848, m: 0x2c5a2a } }, { r: ['..l..', '.lml.', 'lmdml', '.d.d.'], f: { l: G[2], m: 0x4c9038, d: 0x285426 } }, tuva2(0x74b848, 0x529a3c, 0x285426)]); if (c >= 0) return c;
    const b = strossel(x + 6, y + 5, 31, 27, 125, 0.4, [blomma(PAL.rod[1], PAL.gul[1], 0x285426), blomma(PAL.lila[0], PAL.gul[0], 0x285426), blomma(PAL.gul[1], PAL.rod[1], 0x285426)]); if (b >= 0) return b;
    const n = brus(x, y, 18, 127) + (h(x, y, 128) - 0.5) * 0.18; return n > 0.66 ? 0x4a8c3a : n < 0.38 ? 0x32682e : 0x3e7a34;
  },
};
// kanternas slingor: hur långt en bildpunkt «lånar» sin marktyp från grannrutan
const SLING = { gang: 1.2, damm: 1.6 };
export const kantX = (x, y) => (brus(x, y, 5, 201) - 0.5) * 5, kantY = (x, y) => (brus(x, y, 5, 202) - 0.5) * 5;

// Målar rutan (tx, ty) i en 16×16-ImageData. typ(x, y) = rutans marktyp (utanför parken: 'gras').
export function malaRuta(data, tx, ty, typ, staket) {
  const x0 = tx * 16, y0 = ty * 16, eg = typ(tx, ty);
  let blandat = false; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (typ(tx + i, ty + j) !== eg) blandat = true;
  const at = blandat ? (x, y) => { const a = typ(x >> 4, y >> 4), f = SLING[a] ? 0.55 : 1; return typ(Math.floor((x + kantX(x, y) * f) / 16), Math.floor((y + kantY(x, y) * f) / 16)); } : () => eg;
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
    const x = x0 + i, y = y0 + j, t = at(x, y); let c = YTA[t](x, y);
    if (blandat) {
      const u = at(x, y - 1) !== t, n = at(x, y + 1) !== t, v = at(x - 1, y) !== t, o = at(x + 1, y) !== t, kant = u || n || v || o;
      const nara = kant || at(x, y - 2) !== t || at(x, y + 2) !== t || at(x - 2, y) !== t || at(x + 2, y) !== t;
      if (t === 'gang') {   // kantstenar runt gången
        if (kant) c = u || v ? S[3] : PAL.jord[2];
        else if (nara) { const k = (Math.floor((x + y) / 4) + (x - y > 0 ? 0 : 0)) % 2, f = (x + y) % 4; c = f === 3 ? S[3] : k ? PAL.sten[0] : 0xe8dcc0; if (at(x, y + 2) !== t || at(x + 2, y) !== t) c = mix(c, PAL.sten[2], 0.35); }
        else if (at(x, y - 3) !== t || at(x - 3, y) !== t) c = mix(c, S[2], 0.6);
      } else if (t === 'damm') {   // strand, skum, grunt och djupt
        const d3 = nara || at(x, y - 4) !== t || at(x - 4, y) !== t || at(x + 3, y) !== t || at(x, y + 3) !== t, d6 = d3 || at(x, y - 7) !== t || at(x - 6, y) !== t || at(x + 5, y) !== t || at(x, y + 5) !== t;
        if (kant) c = u || v ? 0x9c8450 : 0xc8b074; else if (nara) c = u || at(x, y - 2) !== t ? 0xd8c48c : 0xe8f8f8; else if (d3) c = mix(c, V[0], 0.55); else if (d6) c = mix(c, V[1], 0.4);
      } else if (t === 'gras') {   // gräset hänger ut över kanten: en mörkare rad med ljusa strån
        if (kant) { const g = n ? at(x, y + 1) : ''; c = n || o ? G[3] : G[2]; if (g === 'damm' && h(x, y, 7) < 0.35) c = G[0]; }
        else if (nara && h(x, y, 8) < 0.4) c = G[2];
      } else if (kant) c = { ang: G[1], savann: 0xc09450, skog: G[4], is: 0xc4dce6, djungel: 0x2a5628 }[t];
      else if (nara && h(x, y, 9) < 0.45) c = mix(c, { ang: G[1], savann: 0xc09450, skog: G[4], is: 0xd0e4ec, djungel: 0x2a5628 }[t], 0.6);
    }
    if (staket) {   // staketets skugga på marken
      const m = staket, vag = m & 10, lod = m & 5;
      if (vag && j >= 13 && j <= 14 && ((m & 8) || i > 6) && ((m & 2) || i < 12)) c = mix(c, 0x1e1a14, 0.24);
      if (lod && i >= 10 && i <= 11 && ((m & 1) || j > 8) && ((m & 4) || j < 14)) c = mix(c, 0x1e1a14, 0.2);
    }
    const p = (j * 16 + i) * 4; data[p] = (c >> 16) & 255; data[p + 1] = (c >> 8) & 255; data[p + 2] = c & 255; data[p + 3] = 255;
  }
}

// en rak gång (startskärmens parad) som en egen remsa: w × 20, med kantsten uppe och nere
export function vagRemsa(P) {
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) {
    const d = Math.min(y, P.h - 1 - y); let c = YTA.gang(x, y + 40);
    if (d === 0) c = y ? PAL.jord[2] : S[3]; else if (d < 3) { const f = x % 5; c = f === 4 ? S[3] : (Math.floor(x / 5) % 2 ? PAL.sten[0] : 0xe8dcc0); if (d === 2 && f !== 4) c = mix(c, PAL.sten[1], 0.5); } else if (y === 3) c = mix(c, S[2], 0.6);
    P.px(x, y, c);
  }
}
// skogen utanför parken: trädkronor tätt ihop, en bit på 64×64 som går att upprepa åt alla håll
export function skogstak(P) {
  const R = [0x6aa84a, 0x4c8a36, 0x3a7230, 0x2c5a2a, 0x224a26];
  P.rect(0, 0, 64, 64, R[4]);
  const kr = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) kr.push([i * 16 + (j % 2) * 8 + Math.floor(h(i, j, 301) * 4), j * 12.8 + h(i, j, 302) * 3, 8 + h(i, j, 303) * 2]);
  kr.sort((a, b) => a[1] - b[1]);
  for (const [cx, cy, r] of kr) for (const ox of [-64, 0, 64]) for (const oy of [-64, 0, 64]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const X = Math.round(cx + ox + x), Y = Math.round(cy + oy + y); if (X < 0 || Y < 0 || X > 63 || Y > 63) continue;
    const ang = Math.atan2(y, x), rr = r * (0.92 + 0.1 * Math.sin(ang * 7 + cx)), d = Math.hypot(x, y * 1.1) / rr; if (d > 1) continue;
    const l = (-x * 0.5 - y * 0.75) / r + (h(X >> 1, Y >> 1, 305) - 0.5) * 0.5; P.px(X, Y, d > 0.9 ? R[4] : l > 0.55 ? R[0] : l > 0.12 ? R[1] : l > -0.35 ? R[2] : R[3]);
  }
}

// Staketet: en ruta i inhägnadens ytterkant. mask = grannar som också är staket: 1 N, 2 Ö, 4 S, 8 V. 16 × 24, foten på de 16 nedersta.
export const STAKET_H = 24;
export function staket(P, mask) {
  const T = PAL.tra, fot = P.h - 4, L = 0xf4cc90;
  const lod = mask & 5, vag = mask & 10;
  if (lod) {   // sett snett uppifrån: två stockar som löper i djupled
    const y0 = mask & 1 ? 0 : fot - 11, y1 = mask & 4 ? P.h : fot - 1;
    for (let y = y0; y < y1; y++) { P.px(6, y, T[0]); P.px(7, y, T[1]); P.px(8, y, y % 8 === 3 ? T[3] : T[1]); P.px(9, y, T[2]); if (y % 8 === 7) { P.px(6, y, T[2]); P.px(7, y, T[3]); P.px(8, y, T[3]); P.px(9, y, T[3]); } }
  }
  if (vag) {   // två runda stockar
    const x0 = mask & 8 ? 0 : 7, x1 = mask & 2 ? 16 : 9;
    for (const y of [fot - 9, fot - 4]) for (let x = x0; x < x1; x++) { P.px(x, y, h(x, y, 9) < 0.12 ? T[1] : T[0]); P.px(x, y + 1, h(x, y, 10) < 0.15 ? T[3] : T[1]); P.px(x, y + 2, T[3]); }
  }
  // stolpen: rund med snedkapad ljus topp
  for (let y = fot - 12; y <= fot; y++) { P.px(6, y, T[0]); P.px(7, y, T[1]); P.px(8, y, h(3, y, 4) < 0.2 ? T[2] : T[1]); P.px(9, y, T[3]); }
  P.rect(6, fot - 13, 4, 2, L); P.px(9, fot - 12, T[0]); P.px(7, fot - 12, T[1]); P.px(6, fot, T[2]); P.px(9, fot, T[4]);
  if (vag) { P.px(7, fot - 8, T[4]); P.px(7, fot - 3, T[4]); }
}
