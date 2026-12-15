// Marken i Pixel Zoo (Drömgården-stilen): parkgräs, grusgång, inhägnadernas sex marktyper och trästaketet.
// Marken har ingen kontur (rutorna sitter ihop sömlöst). Varje marktyp har 4 varianter som slumpas per ruta.
// Allt ritas i en 16×16-ruta; renderaren lägger rutorna i en stor markbild och ritar kanterna mellan typerna.
const A = window.ARK, PAL = A.PAL;

// tuvor: små klumpar om 2–3 bildpunkter i en ljusare och en mörkare ton
function tuvor(P, seed, ljus, mork, n = 5) {
  for (let i = 0; i < n; i++) {
    const x = 1 + Math.floor(A.hash(seed, i, 1) * 13), y = 1 + Math.floor(A.hash(seed, i, 2) * 13);
    const c = A.hash(seed, i, 3) < 0.5 ? ljus : mork;
    P.px(x, y, c); P.px(x + 1, y, c); if (A.hash(seed, i, 4) < 0.5) P.px(x, y - 1, c);
  }
}
function prickar(P, seed, farger, n = 2) {
  for (let i = 0; i < n; i++) {
    if (A.hash(seed, i, 7) < 0.4) continue;
    const x = 2 + Math.floor(A.hash(seed, i, 8) * 12), y = 2 + Math.floor(A.hash(seed, i, 9) * 12);
    P.px(x, y, farger[Math.floor(A.hash(seed, i, 10) * farger.length)]);
  }
}

export const MARKTYP = {
  // parkens vanliga gräs (mellangrönt, glesa tuvor, några blomprickar)
  gras(P, v) { P.rect(0, 0, 16, 16, PAL.gras[1]); tuvor(P, 11 + v, PAL.gras[0], PAL.gras[2], 5); prickar(P, 31 + v, [PAL.vitt[0], PAL.gul[1], PAL.rod[0]], 2); },
  // grusgången: ljusa jordtoner med småsten
  gang(P, v) {
    P.rect(0, 0, 16, 16, PAL.sand[1]);
    for (let i = 0; i < 9; i++) { const x = Math.floor(A.hash(v, i, 21) * 15), y = Math.floor(A.hash(v, i, 22) * 15); P.px(x, y, A.hash(v, i, 23) < 0.5 ? PAL.sand[0] : PAL.sand[2]); }
    for (let i = 0; i < 2; i++) { const x = 1 + Math.floor(A.hash(v, i, 24) * 13), y = 1 + Math.floor(A.hash(v, i, 25) * 13); P.px(x, y, PAL.sten[1]); P.px(x + 1, y, PAL.sten[2]); }
  },
  // ängen: frodigare och gulare gräs med fler blommor
  ang(P, v) { P.rect(0, 0, 16, 16, PAL.gras[0]); tuvor(P, 51 + v, 0xc8e878, PAL.gras[1], 6); prickar(P, 61 + v, [PAL.vitt[0], PAL.gul[0], PAL.lila[0], PAL.rod[0]], 4); },
  // savannen: torrt gult gräs och rödbrun jord
  savann(P, v) {
    P.rect(0, 0, 16, 16, 0xe2c27e);
    for (let i = 0; i < 6; i++) { const x = 1 + Math.floor(A.hash(v, i, 71) * 13), y = 2 + Math.floor(A.hash(v, i, 72) * 12); P.px(x, y, 0xc8a062); P.px(x + 1, y - 1, 0xd8b070); P.px(x - 1, y - 1, 0xf2dca0); }
    if (A.hash(v, 9, 73) < 0.6) { const x = 3 + Math.floor(A.hash(v, 9, 74) * 9), y = 3 + Math.floor(A.hash(v, 9, 75) * 9); P.rect(x, y, 3, 2, 0xc89060); P.px(x + 1, y, 0xd8a878); }
  },
  // skogen: mörk mossa och nedfallna löv
  skog(P, v) { P.rect(0, 0, 16, 16, PAL.gras[3]); tuvor(P, 81 + v, PAL.gras[2], PAL.gras[4], 6); prickar(P, 91 + v, [PAL.jord[1], PAL.jord[2], 0xd8a030], 4); },
  // isen: snö med blå skuggor och glitter
  is(P, v) {
    P.rect(0, 0, 16, 16, PAL.vitt[0]);
    for (let i = 0; i < 5; i++) { const x = 1 + Math.floor(A.hash(v, i, 101) * 12), y = 1 + Math.floor(A.hash(v, i, 102) * 13); P.rect(x, y, 3, 1, 0xd8e8f0); P.px(x + 1, y + 1, 0xc0d8e8); }
    if (A.hash(v, 3, 103) < 0.7) { const x = 2 + Math.floor(A.hash(v, 3, 104) * 12), y = 2 + Math.floor(A.hash(v, 3, 105) * 12); P.px(x, y, 0xffffff); P.px(x - 1, y, 0xe8f4ff); P.px(x + 1, y, 0xe8f4ff); P.px(x, y - 1, 0xe8f4ff); P.px(x, y + 1, 0xe8f4ff); }
  },
  // dammen: vatten med korta ljusa vågstreck och ibland en näckros
  damm(P, v) {
    P.rect(0, 0, 16, 16, PAL.vatten[2]);
    for (let i = 0; i < 3; i++) { const x = 1 + Math.floor(A.hash(v, i, 111) * 11), y = 2 + Math.floor(A.hash(v, i, 112) * 12); P.rect(x, y, 3, 1, PAL.vatten[1]); P.px(x + 1, y - 1, PAL.vatten[0]); }
    if (A.hash(v, 5, 113) < 0.35) { const x = 4 + Math.floor(A.hash(v, 5, 114) * 7), y = 4 + Math.floor(A.hash(v, 5, 115) * 7); P.ellips(x, y, 2, 1, PAL.gras[2]); P.px(x - 1, y - 1, PAL.gras[0]); P.px(x + 1, y, PAL.rod[0]); }
  },
  // djungeln: mörkgrön och ormbunkar
  djungel(P, v) {
    P.rect(0, 0, 16, 16, 0x3e7a34);
    for (let i = 0; i < 4; i++) { const x = 2 + Math.floor(A.hash(v, i, 121) * 11), y = 3 + Math.floor(A.hash(v, i, 122) * 11); P.px(x, y, PAL.gras[1]); P.px(x - 1, y - 1, PAL.gras[2]); P.px(x + 1, y - 1, PAL.gras[2]); P.px(x - 2, y - 2, PAL.gras[2]); P.px(x + 2, y - 2, PAL.gras[2]); P.px(x, y - 2, PAL.gras[0]); }
    prickar(P, 131 + v, [PAL.rod[1], PAL.gul[1], PAL.lila[1]], 2);
  },
};
// kantfärgen mot vanligt gräs (en mörk linje innanför rutan där grannen är annan mark)
export const KANT = { gang: PAL.jord[2], ang: PAL.gras[2], savann: 0xb89058, skog: PAL.gras[4], is: 0xb8d0e0, damm: PAL.vatten[4], djungel: 0x2e5a28 };
// strandkant för dammen (olivbrun + skum)
export const STRAND = [0x8a8a48, PAL.vitt[1]];

// Staketet: en ruta i inhägnadens ytterkant. mask = grannar som också är staket i samma inhägnad: 1 N, 2 Ö, 4 S, 8 V.
// Motivet är 16 brett och 22 högt: fotavtrycket är de 16 nedersta raderna, stolparna sticker upp 6.
export function staket(P, mask, stil = 'tra') {
  const ramp = stil === 'sten' ? PAL.sten : PAL.tra;
  const H = 22, fot = H - 4;             // stolparnas fot
  const stolpe = (x) => { P.rect(x, fot - 10, 3, 11, ramp[1]); P.rect(x, fot - 10, 1, 11, ramp[0]); P.rect(x + 2, fot - 10, 1, 11, ramp[3]); P.rect(x, fot - 11, 3, 1, ramp[0]); };
  const regel = (x0, x1, y) => { P.rect(x0, y, x1 - x0, 2, ramp[1]); P.rect(x0, y, x1 - x0, 1, ramp[0]); P.rect(x0, y + 2, x1 - x0, 1, ramp[3]); };
  const vagrat = (mask & 2) || (mask & 8);
  const lodrat = (mask & 1) || (mask & 4);
  if (vagrat) {
    const x0 = mask & 8 ? 0 : 7, x1 = mask & 2 ? 16 : 9;
    regel(x0, x1, fot - 8); regel(x0, x1, fot - 4);
  }
  if (lodrat) {
    // sett ovanifrån-snett: en smal regel som löper uppåt i rutan
    const y0 = mask & 1 ? 0 : fot - 10, y1 = mask & 4 ? H : fot;
    P.rect(7, y0, 2, y1 - y0, ramp[2]); P.rect(7, y0, 1, y1 - y0, ramp[1]);
  }
  stolpe(6);
}
