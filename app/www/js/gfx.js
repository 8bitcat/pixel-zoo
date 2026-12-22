// Grafikregistret: alla motiv ritas i kod (js/art/*.js, Drömgården-stilen) första gången de behövs och cachas som
// canvas i bildpunkter (1 bildpunkt = 1 pixel i cachen). Renderaren förstorar dem med heltalsskala utan utjämning.
//   spr('djur', 'kanin', 3) → { c, w, h } eller null
// Saknas ett motiv ritas en enkel reserv, så att spelet alltid går att köra.
import './kit.js';
const A = window.ARK;

const KALLOR = {};   // grupp → { id → motiv }
const CACHE = new Map();
const ladda = async (fil, namn, grupp) => {
  try { const m = await import(`./art/${fil}.js`); const o = m[namn]; if (o) Object.assign((KALLOR[grupp] ||= {}), o); } catch (e) { console.warn('grafik saknas:', fil, e?.message || e); }
};
export async function laddaGrafik() {
  await Promise.all([
    ladda('djur1', 'DJUR_1', 'djur'), ladda('djur2', 'DJUR_2', 'djur'), ladda('djur2', 'AGG', 'agg'),
    ladda('byggen', 'BYGGEN', 'bygg'), ladda('natur', 'NATUR', 'bygg'), ladda('folk', 'FOLK', 'folk'), ladda('ikoner', 'IKON', 'ikon'), ladda('ikoner', 'APPIKON', 'app'),
  ]);
  guldStatyer();
}
// guldstatyerna (Djurbokens belöningar): samlingens djur i guld på en stensockel. Djuret ritas med sin egen kod och
// färgerna byts mot guldrampen efter ljushet, så statyn alltid liknar djuret.
const GULD = [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020, 0x74482c];
const STATYDJUR = { sma: 'kanin', hov: 'get', bjorn: 'rodpanda', rov: 'varg', apa: 'lemur', hav: 'sal', agg: 'flamingo' };
function guldStatyer() {
  const B = (KALLOR.bygg ||= {}), S = A.PAL.sten;
  for (const [g, art] of Object.entries(STATYDJUR)) {
    B['guld_' + g] = { tw: 2, th: 1, w: 36, h: 42, rita(P) {
      const G = P.h - 2;
      // sockel: marmor i två steg med guldlist och skylt, ljus från vänster
      P.rect(4, G - 2, 28, 3, S[1]); P.rect(4, G - 2, 28, 1, S[0]); P.rect(28, G - 1, 4, 2, S[2]); P.rect(4, G, 28, 1, S[3]);
      P.rect(6, G - 8, 24, 6, S[1]); P.rect(6, G - 8, 3, 6, S[0]); P.rect(25, G - 8, 5, 6, S[2]); P.rect(6, G - 3, 24, 1, S[3]);
      P.rect(5, G - 10, 26, 2, S[0]); P.rect(5, G - 9, 26, 1, GULD[1]); P.rect(25, G - 9, 6, 1, GULD[2]); P.px(10, G - 6, S[2]); P.px(11, G - 5, S[2]); P.px(23, G - 6, S[3]);
      P.rect(13, G - 7, 10, 4, GULD[2]); P.rect(13, G - 7, 10, 1, GULD[0]); P.rect(13, G - 4, 10, 1, GULD[3]); P.rect(15, G - 6, 6, 1, GULD[4]);
      // djuret i guld
      const d = KALLOR.djur?.[art];
      if (!d) return;
      const D = A.Pix(d.w, d.h);
      try { d.rita(D, 0); } catch { return; }
      const ox = Math.round((36 - d.w) / 2), oy = G - 10 - d.h + 1;
      for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) {
        const c = D.get(x, y);
        if (c < 0) continue;
        const l = (((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.55 + (c & 255) * 0.15) / 255;
        P.px(ox + x, oy + y, GULD[l > 0.82 ? 0 : l > 0.62 ? 1 : l > 0.42 ? 2 : l > 0.25 ? 3 : 4]);
      }
    } };
  }
}
export const finns = (grupp, id) => !!KALLOR[grupp]?.[id];
// ett motiv som ritas i kod utanför art/-filerna (händelser): lagg('bygg', 'julgran', { w, h, rita })
export function lagg(grupp, id, d) { (KALLOR[grupp] ||= {})[id] = d; }
export const motiv = (grupp, id) => KALLOR[grupp]?.[id] || null;

function rita(d, f) {
  const P = A.Pix(d.w, d.h);
  try { d.rita(P, f); } catch (e) { console.warn('kunde inte rita', e); }
  if (!d.ingenKontur) P.kontur();
  return P.canvas();
}
function reserv(grupp, id) {
  const w = grupp === 'ikon' ? 16 : 14, h = grupp === 'ikon' ? 16 : 14, P = A.Pix(w, h);
  const c = A.PAL.lila[1 + (A.hash(id.length, id.charCodeAt(0)) * 2 | 0)];
  P.rect(2, 2, w - 4, h - 4, c); P.rect(3, 3, w - 8, 2, A.PAL.lila[0]); P.kontur();
  return { c: P.canvas(), w, h, reserv: true };
}
export function spr(grupp, id, f = 0) {
  const k = grupp + ':' + id + ':' + f;
  let s = CACHE.get(k);
  if (s) return s;
  const d = KALLOR[grupp]?.[id];
  if (!d) { s = reserv(grupp, id); CACHE.set(k, s); return s; }
  const n = d.ram || 1;
  s = { c: rita(d, ((f % n) + n) % n), w: d.w, h: d.h, d };
  CACHE.set(k, s);
  return s;
}
// djurets gångruta ur ett steg som växer med tiden: 2 steg, 6 benen passerar, 3 steg, 7 passerar
export const GANG = [2, 6, 3, 7];
export const gangRuta = (n) => GANG[((Math.floor(n) % 4) + 4) % 4];
export const ramar = (grupp, id) => KALLOR[grupp]?.[id]?.ram || 1;

// ett eget motiv som ritas en gång (UI-bitar, mark): egen(nyckel, w, h, (P) => …, kontur?)
export function egen(nyckel, w, h, fn, kontur = false) {
  let s = CACHE.get('egen:' + nyckel);
  if (s) return s;
  const P = A.Pix(w, h);
  fn(P);
  if (kontur) P.kontur();
  s = { c: P.canvas(), w, h };
  CACHE.set('egen:' + nyckel, s);
  return s;
}
// rita ett motiv i ctx (koordinater i bildpunkter i ctx:s transform). flip = spegla åt vänster
export function blit(ctx, s, x, y, flip = false) {
  if (!s) return;
  x = Math.round(x); y = Math.round(y);
  if (flip) { ctx.save(); ctx.translate(x + s.w, y); ctx.scale(-1, 1); ctx.drawImage(s.c, 0, 0); ctx.restore(); }
  else ctx.drawImage(s.c, x, y);
}
export { A };
