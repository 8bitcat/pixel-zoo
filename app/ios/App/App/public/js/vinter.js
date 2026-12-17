// Vinterzoo (s3): december-händelsen. Snö i parken, isbjörnsvecka (Isbjörnen kan komma med Björnarnas rop från nivå 6,
// med tre gånger så stor chans) och tre vinteruppdrag. Alla tre ger Julgranen, en egen dekor.
// Händelsen går hela december utan server. Konfigen kan styra den: styr.handelse = { namn: 'vinter', start, slut }
// (ISO-datum) flyttar den, och { namn: 'ingen' } stänger av den.
import { save, persist } from './state.js';
import { styr } from './styr.js';
import { lagg, A } from './gfx.js';

export function vinterAktiv(now = Date.now()) {
  const h = styr.handelse;
  if (h && h.namn === 'ingen') return false;
  if (h && h.namn === 'vinter' && h.start && h.slut) return now >= Date.parse(h.start) && now < Date.parse(h.slut);
  return new Date(now).getMonth() === 11;
}
export function vinterSlut(now = Date.now()) {
  const h = styr.handelse;
  if (h && h.namn === 'vinter' && h.slut) return Date.parse(h.slut);
  const d = new Date(now); return new Date(d.getFullYear() + 1, 0, 1).getTime();
}
export const dagarKvar = (now = Date.now()) => Math.max(1, Math.ceil((vinterSlut(now) - now) / 864e5));

export const VUPP = [
  { typ: 'besok', namn: 'Ta emot {0} besökare', mal: 250, kr: 500 },
  { typ: 'rop', namn: 'Spela {0} lockrop', mal: 6, kr: 400 },
  { typ: 'djur', namn: 'Få {0} nya djur till parken', mal: 6, kr: 400 },
];
// läget för årets händelse; räknarna börjar från spelets totaler när händelsen ses första gången
export function vinter() {
  const ar = new Date(vinterSlut() - 864e5).getFullYear();
  if (!save.vinter || save.vinter.ar !== ar) {
    const st = save.stat || {};
    save.vinter = { ar, bas: { besok: st.besok || 0, rop: st.rop || 0, djur: st.djur || 0 }, tagen: [false, false, false], gran: !!save.vinter?.gran, sett: false };
    persist();
  }
  return save.vinter;
}
export const vuppN = (i) => Math.max(0, ((save.stat || {})[VUPP[i].typ] || 0) - vinter().bas[VUPP[i].typ]);
export const vuppKlar = (i) => vuppN(i) >= VUPP[i].mal;
export const vinterAttTa = () => vinterAktiv() && VUPP.some((u, i) => vuppKlar(i) && !vinter().tagen[i]);
// Isbjörnsveckan: Isbjörnen i Björnarnas rop från nivå 6, tre gånger så stor vikt
export const isbjornLvl = () => (vinterAktiv() ? 6 : null);

// ---------- grafiken: julgranen och snöflingan ----------
const P0 = A.PAL;
lagg('bygg', 'julgran', { w: 16, h: 32, rita(P) {
  const G = P.h - 2, L = [0x6aa84a, 0x4c8a36, 0x386c2e, 0x285a2a], V = P0.vitt;
  P.rect(7, G - 4, 2, 4, P0.tra[2]); P.px(7, G - 4, P0.tra[1]);
  // tre våningar, ljus från vänster, snö på kanterna
  const vaning = (top, bot, hw) => {
    for (let y = top; y <= bot; y++) {
      const w = Math.round(1 + ((y - top) / (bot - top)) * hw);
      for (let x = 8 - w; x < 8 + w; x++) P.px(x, y, x < 8 - w / 2 ? L[0] : x < 8 ? L[1] : x < 8 + w / 2 ? L[2] : L[3]);
    }
    for (let x = 8 - hw; x < 8 + hw; x += 2) P.px(x, bot, V[x < 8 ? 0 : 1]);
  };
  vaning(7, 14, 4); vaning(11, 20, 5.5); vaning(16, G - 5, 7);
  // kulor och stjärna
  for (const [x, y, c] of [[6, 12, P0.rod[1]], [10, 13, P0.gul[1]], [5, 18, P0.bla[1]], [9, 17, P0.rod[1]], [11, 19, P0.gul[1]], [4, 24, P0.gul[1]], [8, 23, P0.bla[1]], [12, 25, P0.rod[1]], [6, 26, P0.rod[1]]]) { P.px(x, y, c); }
  P.px(8, 3, P0.gul[0]); P.rect(7, 4, 3, 1, P0.gul[1]); P.px(8, 5, P0.gul[1]); P.px(8, 6, P0.gul[2]); P.px(6, 4, P0.gul[2]); P.px(10, 4, P0.gul[2]);
} });
lagg('ikon', 'sno', { w: 16, h: 16, rita(P) {
  const V = P0.vitt, B = P0.bla;
  for (let i = -6; i <= 6; i++) { P.px(8 + i, 8, i ? V[0] : B[0]); P.px(8, 8 + i, V[0]); }
  for (let i = -4; i <= 4; i++) { P.px(8 + i, 8 + i, V[1]); P.px(8 + i, 8 - i, V[1]); }
  for (const [x, y] of [[2, 7], [2, 9], [14, 7], [14, 9], [7, 2], [9, 2], [7, 14], [9, 14]]) P.px(x, y, B[0]);
} });
