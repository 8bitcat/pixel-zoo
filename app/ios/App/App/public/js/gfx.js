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
    ladda('djur-a', 'DJUR_A', 'djur'), ladda('djur-b', 'DJUR_B', 'djur'), ladda('djur-c', 'DJUR_C', 'djur'),
    ladda('djur-a', 'AGG_A', 'agg'), ladda('djur-b', 'AGG_B', 'agg'), ladda('djur-c', 'AGG_C', 'agg'),
    ladda('byggen', 'BYGGEN', 'bygg'), ladda('folk', 'FOLK', 'folk'), ladda('ikoner', 'IKON', 'ikon'), ladda('ikoner', 'APPIKON', 'app'),
    ladda('mark', 'MARKBITAR', 'mark'),
  ]);
}
export const finns = (grupp, id) => !!KALLOR[grupp]?.[id];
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
