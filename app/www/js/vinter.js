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

// ---------- grafiken: snöflingan (julgranen ligger i art/natur.js) ----------
lagg('ikon', 'sno', { w: 16, h: 16, rita(P) {
  // sexuddig flinga: varje arm har två grenar, ljus uppe till vänster och isblå nere till höger
  const K = ['.......w.......', '.....w.w.w.....', '......www......', '.w.....w.....b.', '..w.w..w..w.b..', 'w..ww..w..wb..b', '.wwwwwwwwwwbbb.', '...ww.wiw.bb...', '.wwwwwwwbbbbbb.', 'w..ww..b..bb..b', '..w.w..b..b.b..', '.w.....b.....b.', '......bbb......', '.....b.b.b.....', '.......b.......'];
  K.forEach((r, j) => { for (let i = 0; i < 15; i++) if (r[i] !== '.') P.px(i + 0, j, r[i] === 'w' ? 0xffffff : r[i] === 'i' ? 0x6cb8e8 : 0xb8e0f4); });
} });
