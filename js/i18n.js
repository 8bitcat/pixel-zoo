// Spelets språk (15). Svenskan är nyckeln: t('Svensk text') slår upp översättningen. Engelskan ligger i
// i18n-en.js (EN), övriga språk i js/i18n/<id>.js:
//   export default {
//     t: { 'Svensk text': 'Översättning', … },        alla nycklar i i18n-en.js, {0} {1} orörda
//     fisk: { abborre: 'Barsch', … },                 alla 60 arter (js/fiskar.js), sägenfiskarna med eget namn
//     dagar: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],   veckodagarna kort, söndag först
//     namn: { adj: [16 ord], djur: [7 ord], ordning? },  vännernas namn (samma ordning som js/namn.js); ordning: 'djur' = djuret först
//     dec: ',', tus: '.',                             decimaltecken och tusentalsavgränsare
//   };
// Saknas en text visas engelskan. Språket väljs i inställningarna (sparas i 'frostline.lang'); utan val gäller
// enhetens språk, annars engelska. Byte av språk laddar om sidan, eftersom pixeltexterna cachas.
//   ?lang=de   tvingar ett språk (tester, skärmbilder)
import { EN } from './i18n-en.js';

export const LANGS = [
  ['en', 'English'], ['sv', 'Svenska'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano'],
  ['pt', 'Português'], ['nl', 'Nederlands'], ['nb', 'Norsk'], ['da', 'Dansk'], ['fi', 'Suomi'], ['pl', 'Polski'],
  ['tr', 'Türkçe'], ['id', 'Bahasa Indonesia'], ['cs', 'Čeština'],
];
const IDS = LANGS.map((l) => l[0]);
const LANG_KEY = 'frostline.lang';
function pick() {
  try { const q = new URLSearchParams(location.search).get('lang'); if (IDS.includes(q)) return q; } catch { /* ingen URL */ }
  try { const s = localStorage.getItem(LANG_KEY); if (IDS.includes(s)) return s; } catch { /* privat läge */ }
  const navs = (typeof navigator !== 'undefined' && (navigator.languages?.length ? navigator.languages : [navigator.language])) || [];
  for (const l of navs) {
    const b = String(l || '').toLowerCase().split('-')[0];
    const id = b === 'no' || b === 'nn' ? 'nb' : b === 'in' ? 'id' : b;
    if (IDS.includes(id)) return id;
  }
  return 'en';
}
export const LANG = typeof location === 'undefined' ? 'en' : pick();
let P = {};
if (LANG !== 'sv' && LANG !== 'en') {
  try { P = (await import(`./i18n/${LANG}.js`)).default || {}; } catch (e) { console.warn('språket saknas:', LANG, e?.message); }
}
const TX = P.t || {};
export function setLang(id) {
  try { localStorage.setItem(LANG_KEY, id); } catch { /* privat läge */ }
  location.reload();
}

// t('Text {0} och {1}', a, b)
export function t(s, ...vals) {
  let out = LANG === 'sv' ? s : (TX[s] || EN[s] || s);
  if (vals.length) out = out.replace(/\{(\d)\}/g, (_, i) => String(vals[+i] ?? ''));
  return out;
}

// artnamnet på spelarens språk (js/fiskar.js har svenska och engelska)
export const fishLang = (f) => (LANG === 'sv' ? f.sv : P.fisk?.[f.id] || f.en);
// veckodagen kort, d = Date.getDay()
const DAGAR = { sv: ['sö', 'må', 'ti', 'on', 'to', 'fr', 'lö'], en: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] };
export const dayShort = (d) => (DAGAR[LANG] || P.dagar || DAGAR.en)[d];
// siffror: decimaltecken och tusentalsavgränsare
export const DEC = LANG === 'en' ? '.' : LANG === 'sv' ? ',' : P.dec || ',';
export const TUS = LANG === 'en' ? ',' : LANG === 'sv' ? ' ' : P.tus || ' ';
// orden i fiskarnamnen (vänner) – null = använd js/namn.js (sv/en)
export const NAMN = P.namn || null;
