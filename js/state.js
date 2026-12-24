// Sparningen (localStorage 'pixelzoo.save'): parken (mark, inhägnader, byggnader), mynt, nivå, djuren som väntar,
// ägg, lockropen, personalen, dagens uppdrag och guiden. Köp, notiser, sviten och betygsfrågan sparas för sig, så att
// «Börja om» aldrig tar bort dem.
import { xpFor, xpFor0, satXp20, MAXLVL } from './data.js';
const KEY = 'pixelzoo.save';
export const fresh = () => ({
  v: 1,
  kr: 2500,           // mynt
  xp: 0, lvl: 1, xpv: 3, artv: 2,
  nid: 1,
  mark: null,         // W×H: 'gras' | 'gang'
  inh: [],            // inhägnader { id, x, y, w, h, mark, art, djur: [{ art, fodd }], avel }
  obj: [],            // byggnader och dekor { id, typ, x, y, vild?, platser? }
  skrap: [],          // rutor med skräp (index)
  kand: {},           // art → hur många som kommit (upptäckta arter)
  vantar: [],         // djur som väntar på en inhägnad { art, fodd }
  korg: [],           // ägg som väntar på en plats i kläckeriet { art }
  rop: { laddning: 2, t: 0, kort: 0, guld: 0, lart: {}, monster: null, n: 0 },
  personal: { skotare: 1, stadare: 0 },
  inkomster: [],      // inkomst per minut, de senaste 10 minuterna (borta-inkomsten)
  stat: { besok: 0, salt: 0, skrap: 0 },
  statN: { glad: 0.65 },
  dag: { k: '' },     // dagens räknare för uppdragen
  uppdrag: null,      // { dag, lista: [{ typ, mal, kr, n0, klar, tagen }] }
  betyg: 3,
  sessions: 0, days: [], firstAt: 0, sist: 0,
  tut: {}, offered: {}, sent: {}, nytt: {},
});
// sparfiler från före balansen: samma nivå och lika långt kvar till nästa, räknat på den nya xp-kurvan
function nyXp(s) {
  if (s.xpv >= 2) return s;
  satXp20(true);
  const l = Math.min(MAXLVL, Math.max(1, s.lvl || 1)), x = s.xp || 0;
  if (l >= MAXLVL) s.xp = Math.max(x, xpFor(MAXLVL));
  else { const a = xpFor0(l), b = xpFor0(l + 1); s.xp = xpFor(l) + Math.min(0.999, Math.max(0, (x - a) / (b - a))) * (xpFor(l + 1) - xpFor(l)); }
  s.xpv = 2; return s;
}
// Kasuaren (1.0.35) är en ny art i Äggdjuren: den som redan hade alla nio behåller guldstatyn och bonusen
const AGG_1 = ['anka', 'flamingo', 'skoldpadda', 'uggla', 'pingvin', 'krokodil', 'papegoja', 'guldpafagel', 'komodo'];
function behallSamling(s) {
  if (s.artv === 2) return s;
  if (AGG_1.every((a) => s.kand?.[a])) s.samlat = { ...s.samlat, agg: 1 };
  s.artv = 2; return s;
}
function read() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.v === 1 ? { ...fresh(), ...behallSamling(nyXp(s)) } : fresh(); } catch { return fresh(); } }
export const save = read();
satXp20(save.xpv === 2);
export const isNew = (() => { try { return !localStorage.getItem(KEY); } catch { return true; } })();
// under ett besök hos en vän ligger vännens park i save (mark, inh, obj …); då sparas vår egen park från reserven
export const vakt = { hemma: null };
export function persist() { try { save.sist = Date.now(); localStorage.setItem(KEY, JSON.stringify(vakt.hemma ? { ...save, ...vakt.hemma } : save)); } catch { /* full eller privat */ } }
export function resetSave() {
  const f = fresh(); for (const k of ['sent', 'sessions', 'days', 'firstAt', 'tut']) f[k] = save[k];
  for (const k of Object.keys(save)) delete save[k]; Object.assign(save, f); satXp20(false); persist();
}
