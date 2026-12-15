// Styrning utan nytt bygge (grundregel G4): spelet läser {SERVER}/konfig vid start och använder svaret till nästa
// start också (sparas i localStorage), så att inget väntar på nätet. Varje installation får en fast A/B-variant
// (a eller b) som skickas till stats8 en gång ('ab:a' / 'ab:b'); konfigens "ab": { "b": { … } } ger variant b andra värden.
//   aggPris    faktor på vildäggets pris (1 = som i spelet)
//   artPris    faktor på priset för en art man redan känner (Djurboken)
//   startpaket false stänger av startpaketets erbjudande
//   handelse   { namn, start, slut } – plats för månadshändelsen (bonus 11), ingenting i 1.0 använder den än
import { SERVER } from './config.js';

const NYCKEL = 'pixelzoo.konfig', AB = 'pixelzoo.ab';
const STD = { aggPris: 1, artPris: 1, startpaket: true, handelse: null };
const las = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const skriv = (k, v) => { try { localStorage.setItem(k, v); } catch { /* privat läge */ } };

export const variant = (() => { let v = las(AB); if (v !== 'a' && v !== 'b') { v = Math.random() < 0.5 ? 'a' : 'b'; skriv(AB, v); } return v; })();
const tal = (x, min, max, d) => (Number.isFinite(+x) ? Math.min(max, Math.max(min, +x)) : d);
function tolka(k) {
  const b = { ...(k || {}), ...((k && k.ab && k.ab[variant]) || {}) };
  return { aggPris: tal(b.aggPris, 0.25, 4, 1), artPris: tal(b.artPris, 0.25, 4, 1), startpaket: b.startpaket !== false, handelse: b.handelse || null };
}
export const styr = (() => { try { return tolka(JSON.parse(las(NYCKEL) || 'null')); } catch { return { ...STD }; } })();

export function startStyr() {
  try { const f = 'stats8:ab-skickad'; if (!las(f)) { window.stats8?.h('ab:' + variant); skriv(f, '1'); } } catch { /* ingen statistik */ }
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const tid = setTimeout(() => ctl?.abort(), 5000);
  fetch(SERVER + '/konfig', { signal: ctl?.signal, cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((k) => {
    if (!k || typeof k !== 'object') return;
    skriv(NYCKEL, JSON.stringify(k));
    Object.assign(styr, tolka(k));   // gäller direkt; priserna läses varje gång de visas
  }).catch(() => { /* utan nät: förra konfigen eller standardvärdena */ }).finally(() => clearTimeout(tid));
}
