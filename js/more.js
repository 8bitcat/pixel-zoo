// «Fler spel från 8bitcat»: alla våra andra appar som är ute i App Store (ikonerna ligger i img/more/, så rutan
// fungerar utan nät). Länken har kampanjkod, så att App Store Connect visar hur många som kom härifrån.
// Listan uppdateras med tools/flerspel.py när en ny app går live (kan gå ut som självuppdatering).
export const MORE = [
  // Dino Zoo Tycoon står först: det andra djurparksspelet (Dino Zoos rapport 2, r2p8, 21 dec; Dino Zoo visar Pixel Zoo först)
  { id: '6846571814', en: 'Dino Zoo Tycoon', sv: 'Dino Zoo Tycoon' },
  { id: '6818844405', en: 'Pixelcity', sv: 'Pixelcity' },
  { id: '6839119728', en: 'Smartphone Empire', sv: 'Smartphone Empire' },
  { id: '6844266864', en: 'Add & Conquer', sv: 'Add & Conquer' },
  { id: '6843474604', en: 'Moon Dust Inc', sv: 'Moon Dust Inc' },
  { id: '6845551031', en: 'Survive the Sea', sv: 'Survive the Sea' },
  { id: '6843512242', en: 'Last Fire: Survive the Night', sv: 'Last Fire: Survive the Night' },
  { id: '6840295031', en: 'Imperium: Laws & Nations', sv: 'Imperium: Laws & Nations' },
  { id: '6845627013', en: 'Kurvkungen', sv: 'Kurvkungen' },
  { id: '6843678986', en: '2011 Jupiter Incident Lite', sv: '2011 Jupiter Incident Lite' },
  { id: '6841989640', en: 'Momiji: Learn Japanese', sv: 'Momiji: Lär dig japanska' },
  { id: '6840662887', en: 'Strength Stretching', sv: 'Strength Stretching' },
  { id: '6821125548', en: 'Pixelskolan', sv: 'Pixelskolan', only: 'sv' },
  { id: '6842198520', en: 'Elprisprognos', sv: 'Elprisprognos', only: 'sv' },
];
export const moreUrl = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=pixelzoo-flerspel&mt=8`;

// 1.1 (tornet 2026-12-15, «Dela + Fler spel»): listan hämtas från https://appar.8bitcat.io/flerspel med flerspel8.js
// (direkt från App Store, bara spel som är ute, utan appen själv). MORE ovan används bara som reserv utan nät.
import { LANG } from './i18n.js';
const BUNDLE = 'io.eightbitcat.pixelzoo';
const FORST = (a) => a.bundle === 'io.eightbitcat.dinotycoon' || a.id === '6846571814';
const reserv = () => MORE.filter((m) => !m.only || m.only === LANG)
  .map((m) => ({ id: m.id, bundle: '', namn: m[LANG] || m.en, ikon: `img/more/${m.id}.jpg`, url: moreUrl(m.id) }));
export const fler = { lista: null, laddar: false, ikoner: {} };
function ikon(a) {
  if (fler.ikoner[a.id] !== undefined) return;
  fler.ikoner[a.id] = null;
  const im = new Image();
  im.onload = () => { fler.ikoner[a.id] = im; };
  // Apples ikon (mzstatic); utan nät appens egen kopia om den finns
  im.onerror = () => { if (im.src.indexOf('img/more/') < 0) im.src = `img/more/${a.id}.jpg`; };
  im.src = a.ikon || `img/more/${a.id}.jpg`;
}
export function laddaFler() {
  if (fler.laddar || fler.lista) return;
  fler.laddar = true;
  const f = window.flerspel8;
  const p = f ? f.hamta({ app: 'pixel-zoo', bundle: BUNDLE, reserv: reserv() }) : Promise.resolve(reserv());
  p.then((l) => { fler.lista = (l && l.length ? l : reserv()).filter((a) => a.bundle !== BUNDLE).sort((a, b) => FORST(b) - FORST(a)); })
    .catch(() => { fler.lista = reserv(); })
    .finally(() => { fler.laddar = false; fler.lista.forEach(ikon); });
}
export const flerLista = () => fler.lista || reserv();
