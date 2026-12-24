// Lockropen (Ljudtornet) och vildäggen (Kläckeriet): hur nya arter kommer till parken.
// Varje djurfamilj svarar på sitt eget rop: fyra toner ur fem. Mönstret är hemligt och slumpas en gång per park.
// Spelaren provar ett rop (gratis, fyra försök per laddning) och ser vilka toner som satt rätt (grönt), fanns
// någon annanstans (gult) eller inte alls (grått). Ropet skickas med en laddning eller ett lockropskort, och ju fler
// rätt toner, desto större chans till en sällsynt art. När en familjs rop har suttit helt rätt en gång är det inlärt.
// Oddsen visas alltid före (G7). Ett guldkort tar bort Vanlig och Ovanlig.
import { save, persist } from './state.js';
import { ARTER, ART, RAR, VIKT, FAMILJER } from './data.js';
import { owns } from './kop.js';
import { styr } from './styr.js';
import { isbjornLvl } from './vinter.js';

export const TONER = 5, LANGD = 4;
export const ladTid = () => (owns('allt') ? 10 : 20) * 60000;
export const ladMax = () => (owns('allt') ? 6 : 3);
const rnd = Math.random;

function monster() {
  if (!save.rop.monster) {
    save.rop.monster = {};
    for (const f of FAMILJER) save.rop.monster[f] = Array.from({ length: LANGD }, () => Math.floor(rnd() * TONER));
    persist();
  }
  return save.rop.monster;
}
// laddningarna fylls på med tiden
export function ladda(now = Date.now()) {
  const r = save.rop;
  if (r.laddning >= ladMax()) { r.t = now; return; }
  if (!r.t) r.t = now;
  const n = Math.floor((now - r.t) / ladTid());
  if (n > 0) { r.laddning = Math.min(ladMax(), r.laddning + n); r.t += n * ladTid(); if (r.laddning >= ladMax()) r.t = now; }
}
export const nastaLaddning = (now = Date.now()) => (save.rop.laddning >= ladMax() ? 0 : Math.max(0, save.rop.t + ladTid() - now));

export const familjArter = (fam) => ARTER.filter((a) => a.via === 'rop' && a.fam === fam);
export const familjOppen = (fam) => familjArter(fam).some((a) => a.lvl <= save.lvl);
export const familjLvl = (fam) => Math.min(...familjArter(fam).map((a) => a.lvl));
export const inlart = (fam) => !!save.rop.lart[fam];

// Dagens djurspår: en öppen familj per dag lockar extra (dubbel vikt på Sällsynt och sällsyntare). Samma för alla
// spelare samma dag, och helst en familj som har en sällsynt art upplåst. Notisen nästa morgon säger vilken.
export function dagensSpar(now = Date.now(), lvl = save.lvl) {
  const oppna = FAMILJER.filter((f) => familjArter(f).some((a) => a.lvl <= lvl));
  const rara = oppna.filter((f) => familjArter(f).some((a) => a.lvl <= lvl && a.rar >= 2));
  const lista = rara.length ? rara : oppna;
  if (!lista.length) return null;
  const d = new Date(now), dn = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  return lista[(dn * 7) % lista.length];
}

// prova ett rop → ['g' | 'y' | '-'] per ton (Wordle-regler med dubbletter)
export function prova(fam, toner) {
  const m = monster()[fam], ut = Array(LANGD).fill('-'), kvar = {};
  toner.forEach((t, i) => { if (t === m[i]) ut[i] = 'g'; else kvar[m[i]] = (kvar[m[i]] || 0) + 1; });
  toner.forEach((t, i) => { if (ut[i] !== 'g' && kvar[t]) { ut[i] = 'y'; kvar[t]--; } });
  return ut;
}
export const facit = (fam) => monster()[fam].slice();

// oddsen för ett rop (q = rätt toner 0–4) eller ett vildägg (fam = null, chansen till sällsynta växer var femte nivå) → [{ rar, p, arter }]
export function odds(fam, q = 0, guld = false) {
  // Isbjörnsveckan (Vinterzoo): Isbjörnen kan komma tidigare och har tre gånger så stor vikt
  const ib = isbjornLvl(), lv = (a) => (ib && a.id === 'isbjorn' ? Math.min(a.lvl, ib) : a.lvl);
  const pool = (fam ? familjArter(fam) : ARTER.filter((a) => a.via === 'agg')).filter((a) => lv(a) <= save.lvl);
  const ut = [];
  for (let r = 0; r < RAR.length; r++) {
    if (guld && r < 2) continue;
    const arter = pool.filter((a) => a.rar === r);
    if (!arter.length) continue;
    const w = VIKT[r] * (1 + (fam ? q : Math.floor(save.lvl / 5)) * 0.45 * r) * (fam && r >= 2 && fam === dagensSpar() ? 2 : 1);
    // Isbjörnen får en egen rad med tre gånger vikten; resten av nivån står kvar som vanligt
    if (ib && arter.some((a) => a.id === 'isbjorn')) {
      const ovr = arter.filter((a) => a.id !== 'isbjorn');
      if (ovr.length) ut.push({ rar: r, w: w * (ovr.length / arter.length), arter: ovr });
      ut.push({ rar: r, w: (w / arter.length) * 3, arter: arter.filter((a) => a.id === 'isbjorn') });
    } else ut.push({ rar: r, w, arter });
  }
  // guldkort utan sällsynta arter i familjen: bästa som finns
  if (guld && !ut.length) return odds(fam, q, false).slice(-1).map((o) => ({ ...o, p: 1 }));
  const sum = ut.reduce((s, o) => s + o.w, 0);
  return ut.map((o) => ({ ...o, p: o.w / sum }));
}
function dra(od) {
  let s = rnd();
  for (const o of od) { s -= o.p; if (s <= 0) return o.arter[Math.floor(rnd() * o.arter.length)]; }
  const o = od[od.length - 1]; return o.arter[Math.floor(rnd() * o.arter.length)];
}
// skicka ropet: kostar en laddning (eller kort/guldkort) → arten som kom, eller null
export function skicka(fam, toner, med = 'laddning') {
  ladda();
  const r = save.rop;
  if (med === 'laddning') { if (r.laddning <= 0) return null; if (r.laddning >= ladMax()) r.t = Date.now(); r.laddning--; }
  else if (med === 'kort') { if (r.kort <= 0) return null; r.kort--; }
  else if (med === 'guld') { if (r.guld <= 0) return null; r.guld--; }
  const fb = prova(fam, toner), q = fb.filter((x) => x === 'g').length;
  if (q === LANGD) r.lart[fam] = true;
  const a = dra(odds(fam, q, med === 'guld'));
  r.n = (r.n || 0) + 1;
  save.dag.rop = (save.dag.rop || 0) + 1;
  if (fam === dagensSpar()) save.dag.spar = (save.dag.spar || 0) + 1;
  persist();
  return { art: a.id, q };
}
// vildägg i kläckeriet: pris och odds
export const aggPris = () => Math.round((300 + save.lvl * 120) * styr.aggPris);
// Ny art-garantin: efter AGG_GARANTI - 1 vildägg i rad utan en ny art är nästa ägg alltid en art man saknar (den vanligaste först).
export const AGG_GARANTI = 9;
const pagaende = () => new Set([...(save.obj.find((o) => o.typ === 'klackeri')?.platser || []), ...save.korg].map((e) => e.art));
const okandaAgg = () => { const pa = pagaende(); return ARTER.filter((a) => a.via === 'agg' && a.lvl <= save.lvl && !save.kand[a.id] && !pa.has(a.id)).sort((a, b) => a.rar - b.rar); };
export const nyArtOm = () => (okandaAgg().length ? Math.max(1, AGG_GARANTI - (save.aggTom || 0)) : 0);   // 0 = inget nytt att få just nu
// gåvans ägg: nästa art man saknar, även om den låses upp på en senare nivå (null = man har alla)
export const saknadeAgg = () => { const pa = pagaende(); return ARTER.filter((a) => a.via === 'agg' && !save.kand[a.id] && !pa.has(a.id)).sort((a, b) => a.lvl - b.lvl); };
export const nastaAgg = () => saknadeAgg()[0] || null;
export function kopAgg() {
  if (save.kr < aggPris()) return null;
  save.kr -= aggPris();
  const nya = okandaAgg(); let a = dra(odds(null, 0));
  if (nya.length && !nya.includes(a) && nyArtOm() <= 1) a = nya[0];
  save.aggTom = !nya.length || nya.includes(a) ? 0 : (save.aggTom || 0) + 1;
  persist();
  return a.id;
}
export const raritet = (art) => RAR[ART[art].rar];
