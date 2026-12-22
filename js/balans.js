// Balansen (balansrundan 22 dec 2026): bortavaron, kläcktiderna, nivågåvan och övergången för gamla sparfiler.
// Siffrorna är mätta med C:\GamesProjects\balansagenten (node agent.mjs pixel-zoo --kopia pixel-zoo-balans).
import { save } from './state.js';
import { RAR, ART } from './data.js';
import { owns } from './kop.js';

export const BORTA_MAX = 480;      // minuter
// Bortavaron: roten ur tiden. Tio minuter borta ger två minuters inkomst, en timme fem och en hel natt fjorton.
// save.gammal = köpte Guldbiljetten eller Allt före ändringen och behåller de gamla villkoren (hälften av takten).
export function bortaKr(perMin, min) {
  const m = Math.min(BORTA_MAX, Math.floor(min));
  return Math.round(perMin * (save.gammal ? m * 0.5 : Math.sqrt(m) * 0.62));
}
// hur länge ett ägg ruvas, i millisekunder. Allt halverar tiden.
export const klackMs = (art) => { const r = RAR[ART[art].rar]; return (save.gammal ? r.klack0 : r.klack) * 60000 * (owns('allt') ? 0.5 : 1); };
// varje ny nivå ger ett lockropskort, och var femte nivå ger tre
export const nivaKort = (n) => (n % 5 === 0 ? 3 : 1);
export function nivaGava(n) { save.rop.kort += nivaKort(n); return { kort: nivaKort(n) }; }
// alla tre uppdragen för dagen hämtade: ett lockropskort (en gång per dag)
export function uppdragGava() {
  const u = save.uppdrag; if (!u || u.kort || !u.lista.every((q) => q.tagen)) return 0;
  u.kort = 1; save.rop.kort += 1; return 1;
}
// det första hoppet över en väntan (Kläck nu eller Ladda nu) är gratis
export const hoppGratis = () => !save.hoppat;
export const tagHopp = () => { save.hoppat = 1; };
// den som redan äger Guldbiljetten eller Allt när den här versionen startar första gången behåller de gamla villkoren
export function overgang(nySpelare) { if (save.gammal === undefined) save.gammal = !nySpelare && (owns('guldbiljett') || owns('allt')) ? 1 : 0; }
