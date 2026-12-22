// Parkens simulering: rutnätet, gångarna, inhägnaderna, byggnaderna, djuren, besökarna, personalen och ekonomin.
// Allt sparas i `save` (state.js). Det som bara lever medan spelet är öppet (besökarnas positioner, djurens steg)
// ligger i `rt` och byggs om vid start.
import { t } from './i18n.js';
import { save, persist } from './state.js';
import { ART, ARTER, BYGG, RAR, PASSAR, PRIS, MARK, xpFor, MAXLVL, biljett, klackPlatser, zonFor } from './data.js';
import { owns } from './kop.js';
import { samlarBonus, samlad } from './samling.js';
import { klackMs } from './balans.js';

export const T = 16;                       // en ruta = 16 bildpunkter
export const W = 40, H = 28;
export const GRIND = { x: 18, y: 26 };       // entrén (3×2), mittenrutan (19, 26–27) är öppen
export const idx = (x, y) => y * W + x;
export const inne = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const rnd = Math.random;
let nextId = 1;
const nyId = () => { nextId = Math.max(nextId, save.nid || 1) + 1; save.nid = nextId; return nextId; };

// ---------- runtime ----------
export const rt = {
  occ: new Array(W * H).fill(null),   // { t: 'obj', o } | { t: 'inne', e } | { t: 'staket', e }
  besok: [], personal: [], djur: [], flygare: [], bubblor: [],
  tid: 0, markAndrad: true, kantAndrad: true,
  grindKopplad: false, dragning: 0, betyg: 3, inkomstMin: 0,
  hand: { onSale: null, onArt: null, onAgg: null, onNiva: null, onKlack: null, ljud: null, toast: null },
  // animationer (fx.js räknar fxT och tömmer fxNy): när ett hus byggdes, när en inhägnads staket restes
  fxT: 0, fxNy: [], popObj: new Map(), popInh: new Map(),
  zon: { aktiva: new Set(), av: new Map() },
};
const ljud = (n) => rt.hand.ljud?.(n);
const toast = (s) => rt.hand.toast?.(s);
// samlarbonusen (+5 % per klar samling i Djurboken); bråkdelarna sparas så att små kioskbelopp också får sin del
let bonusRest = 0;
function medBonus(kr) { bonusRest += kr * (samlarBonus() - 1); const x = Math.floor(bonusRest); bonusRest -= x; return kr + x; }

// ---------- marken ----------
export const markAt = (x, y) => (inne(x, y) ? save.mark[idx(x, y)] : 'gras');
export const arGang = (x, y) => inne(x, y) && (save.mark[idx(x, y)] === 'gang' || arGrind(x, y));
export const arGrind = (x, y) => x === GRIND.x + 1 && (y === GRIND.y || y === GRIND.y + 1);

export function nyPark() {
  save.mark = new Array(W * H).fill('gras');
  save.inh = []; save.obj = [];
  // grind och en första gångstump upp i parken
  save.obj.push({ id: nyId(), typ: 'grind', x: GRIND.x, y: GRIND.y });
  for (let y = GRIND.y - 1; y >= GRIND.y - 4; y--) save.mark[idx(GRIND.x + 1, y)] = 'gang';
  // lite träd längs kanterna (kan rivas)
  for (let i = 0; i < 46; i++) {
    const kant = Math.floor(rnd() * 4);
    let x = Math.floor(rnd() * W), y = Math.floor(rnd() * H);
    if (kant === 0) y = Math.floor(rnd() * 2); else if (kant === 1) y = H - 1 - Math.floor(rnd() * 2); else if (kant === 2) x = Math.floor(rnd() * 2); else x = W - 1 - Math.floor(rnd() * 2);
    if (Math.abs(x - GRIND.x - 1) < 4 && y > H - 4) continue;
    if (save.obj.some((o) => o.x === x && o.y === y)) continue;
    save.obj.push({ id: nyId(), typ: rnd() < 0.7 ? 'trad' : rnd() < 0.5 ? 'buske' : 'sten', x, y, vild: 1 });
  }
}

// ---------- beläggning ----------
export function byggOcc() {
  rt.occ.fill(null);
  for (const e of save.inh) {
    for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) {
      const kant = x === e.x || y === e.y || x === e.x + e.w - 1 || y === e.y + e.h - 1;
      rt.occ[idx(x, y)] = { t: kant ? 'staket' : 'inne', e };
    }
  }
  for (const o of save.obj) {
    const b = BYGG[o.typ];
    for (let y = o.y; y < o.y + b.th; y++) for (let x = o.x; x < o.x + b.tw; x++) if (inne(x, y)) rt.occ[idx(x, y)] = { t: 'obj', o, under: rt.occ[idx(x, y)] };
  }
  rt.markAndrad = true;
  rt.grindKopplad = arGang(GRIND.x + 1, GRIND.y - 1);
}
export const occAt = (x, y) => (inne(x, y) ? rt.occ[idx(x, y)] : { t: 'kant' });
export const inhAt = (x, y) => { const c = occAt(x, y); return c && (c.t === 'inne' || c.t === 'staket') ? c.e : c?.under?.e || null; };

// ---------- bygga ----------
export const lvl = () => save.lvl;
export const harRad = (kr) => save.kr >= kr;
function betala(kr) { if (save.kr < kr) { toast('Inte tillräckligt med mynt'); ljud('fel'); return false; } save.kr -= kr; return true; }
const raknaBygg = () => { save.dag.bygg = (save.dag.bygg || 0) + 1; };

export function kanGang(x, y) { return inne(x, y) && !occAt(x, y) && save.mark[idx(x, y)] !== 'gang'; }
export function laggGang(x, y) {
  if (!kanGang(x, y)) return false;
  if (!betala(PRIS.gang)) return false;
  save.mark[idx(x, y)] = 'gang'; rt.markAndrad = true; rt.kantAndrad = true;
  rt.grindKopplad = arGang(GRIND.x + 1, GRIND.y - 1);
  return true;
}
// en inhägnad: rektangel x,y,w,h (minst 4×4: staket runt om och minst 2×2 inne)
export function kanInh(x, y, w, h) {
  if (w < 4 || h < 4 || x < 0 || y < 0 || x + w > W || y + h > H) return 'Inhägnaden måste vara minst 4 × 4 rutor';
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    const c = occAt(i, j);
    if (save.mark[idx(i, j)] === 'gang') return 'Det går en gång där';
    if (c && !(c.t === 'obj' && c.o.vild)) return 'Platsen är upptagen';
  }
  return null;
}
export const inhPris = (w, h, mark) => (2 * (w + h) - 4) * PRIS.staket + (w - 2) * (h - 2) * PRIS.mark + (mark === 'is' || mark === 'djungel' ? (w - 2) * (h - 2) * 3 : 0);
export function byggInh(x, y, w, h, mark) {
  const fel = kanInh(x, y, w, h);
  if (fel) { toast(fel); ljud('fel'); return null; }
  if (!betala(inhPris(w, h, mark))) return null;
  // vilda träd i vägen försvinner
  save.obj = save.obj.filter((o) => !(o.vild && o.x >= x && o.y >= y && o.x < x + w && o.y < y + h));
  const e = { id: nyId(), x, y, w, h, mark, art: null, djur: [], avel: 0 };
  save.inh.push(e);
  rt.popInh.set(e, rt.fxT);
  byggOcc(); raknaBygg(); geXp(2); persist();
  return e;
}
export function kanObj(typ, x, y) {
  const b = BYGG[typ];
  if (!b) return 'Okänd byggnad';
  if (b.lvl > save.lvl) return t('Låses upp på nivå {0}', b.lvl);
  if (b.unik && save.obj.some((o) => o.typ === typ)) return 'Det finns redan ett';
  if (b.belo && !samlad(b.belo)) return 'Samla alla arter i familjen först';
  if (b.vinst && !save.vinter?.gran) return 'Klara vinteruppdragen först';
  if (b.kop && !owns(b.kop)) return 'Finns i Dekorpaketet';
  let iInh = null;
  for (let j = y; j < y + b.th; j++) for (let i = x; i < x + b.tw; i++) {
    if (!inne(i, j)) return 'Utanför parken';
    const c = occAt(i, j);
    if (save.mark[idx(i, j)] === 'gang') return 'Det går en gång där';
    if (c?.t === 'inne' && b.inne) { iInh = c.e; continue; }
    if (c) return 'Platsen är upptagen';
  }
  if (iInh && b.tw * b.th > 1) return 'Platsen är upptagen';
  return null;
}
export function byggObj(typ, x, y) {
  const fel = kanObj(typ, x, y);
  if (fel) { toast(fel); ljud('fel'); return null; }
  if (!betala(BYGG[typ].pris)) return null;
  const o = { id: nyId(), typ, x, y };
  if (typ === 'klackeri') o.platser = [];
  save.obj.push(o);
  rt.popObj.set(o, rt.fxT); rt.fxNy.push({ typ: 'damm', x, y, w: BYGG[typ].tw, h: BYGG[typ].th });
  byggOcc(); raknaBygg(); geXp(1); persist();
  ljud('bygg');
  return o;
}
// riva: gång, byggnad, dekor eller hel inhägnad (djuren går tillbaka till «Väntande djur»). Halva priset tillbaka.
export function riv(x, y) {
  const c = occAt(x, y);
  if (c?.t === 'obj') {
    const o = c.o, b = BYGG[o.typ];
    if (b.rivbar === false) { toast('Entrén kan inte rivas'); ljud('fel'); return false; }
    if (o.typ === 'klackeri' && (o.platser || []).length) { toast('Kläckeriet har ägg i sig'); ljud('fel'); return false; }
    save.obj = save.obj.filter((q) => q !== o);
    rt.fxNy.push({ typ: 'riv', o: { typ: o.typ, x: o.x, y: o.y } }, { typ: 'damm', x: o.x, y: o.y, w: b.tw, h: b.th });
    save.kr += o.vild ? 0 : Math.floor(b.pris * PRIS.riv);
    if (o.vild) save.kr -= 0;
    byggOcc(); persist(); ljud('riv'); return true;
  }
  if (c && (c.t === 'staket' || c.t === 'inne')) {
    const e = c.e;
    for (const d of e.djur) save.vantar.push({ art: d.art, fodd: d.fodd });
    save.inh = save.inh.filter((q) => q !== e);
    rt.fxNy.push({ typ: 'damm', x: e.x, y: e.y, w: e.w, h: e.h, kant: true });
    save.obj = save.obj.filter((o) => !(o.x >= e.x && o.y >= e.y && o.x < e.x + e.w && o.y < e.y + e.h));
    save.kr += Math.floor(inhPris(e.w, e.h, e.mark) * PRIS.riv);
    rt.djur = rt.djur.filter((d) => d.e !== e);
    byggOcc(); persist(); ljud('riv'); return true;
  }
  if (inne(x, y) && save.mark[idx(x, y)] === 'gang') {
    save.mark[idx(x, y)] = 'gras'; save.kr += Math.floor(PRIS.gang * PRIS.riv);
    rt.fxNy.push({ typ: 'damm', x, y, w: 1, h: 1, liten: true });
    rt.markAndrad = true; rt.kantAndrad = true; rt.grindKopplad = arGang(GRIND.x + 1, GRIND.y - 1);
    persist(); ljud('riv'); return true;
  }
  return false;
}

// ---------- djuren ----------
export const kapacitet = (e) => (e.art ? Math.max(1, Math.floor(((e.w - 2) * (e.h - 2)) / ART[e.art].rum)) : 0);
export function kanSatta(e, art) {
  if (e.art && e.art !== art) return t('Inhägnaden har redan {0}', t(ART[e.art].namn));
  if (e.djur.length >= Math.max(1, Math.floor(((e.w - 2) * (e.h - 2)) / ART[art].rum))) return 'Inhägnaden är full';
  return null;
}
export function sattDjur(e, art, fodd = Date.now()) {
  const fel = kanSatta(e, art);
  if (fel) { toast(fel); ljud('fel'); return false; }
  e.art = art;
  const d = { art, fodd };
  e.djur.push(d);
  spawnDjur(e, d);
  springIn(e, rt.djur[rt.djur.length - 1]);
  persist();
  return true;
}
function friaRutor(e) {
  const ut = [];
  for (let y = e.y + 1; y < e.y + e.h - 1; y++) for (let x = e.x + 1; x < e.x + e.w - 1; x++) if (occAt(x, y)?.t === 'inne') ut.push([x, y]);
  return ut;
}
function spawnDjur(e, d) {
  const fr = friaRutor(e), r = fr[Math.floor(rnd() * fr.length)] || [e.x + 1, e.y + 1];
  rt.djur.push({ e, d, art: d.art, x: r[0] * T + 8, y: r[1] * T + 12, tx: null, ty: null, vila: rnd() * 3, anim: 0, flip: rnd() < 0.5, t: rnd() * 10, sover: false, ater: 0 });
}
// ett insatt djur kommer från gången bredvid hägnet, hoppar över staketet och springer till sin plats
function springIn(e, a) {
  const gang = (x, y) => inne(x, y) && save.mark[idx(x, y)] === 'gang';
  let st = null;
  for (let i = 0; i < e.w && !st; i++) { const x = e.x + i; if (gang(x, e.y + e.h)) st = [x * T + 8, (e.y + e.h) * T + 12]; else if (gang(x, e.y - 1)) st = [x * T + 8, (e.y - 1) * T + 12]; }
  for (let j = 0; j < e.h && !st; j++) { const y = e.y + j; if (gang(e.x + e.w, y)) st = [(e.x + e.w) * T + 8, y * T + 12]; else if (gang(e.x - 1, y)) st = [(e.x - 1) * T + 8, y * T + 12]; }
  if (!st) st = [(e.x + (e.w >> 1)) * T + 8, (e.y + e.h) * T + 12];
  a.tx = a.x; a.ty = a.y; a.x = st[0]; a.y = st[1]; a.in = { x: st[0], y: st[1] }; a.vila = 0;
}
export function byggDjur() { rt.djur = []; for (const e of save.inh) for (const d of e.djur) spawnDjur(e, d); }

// trivsel för en inhägnad 0..1 och varför
export function trivsel(e) {
  if (!e.art || !e.djur.length) return { v: 0, mark: 0, rum: 0, flock: 0, dekor: 0, mat: 0 };
  const a = ART[e.art], n = e.djur.length;
  const mark = e.mark === a.mark ? 1 : 0.25;
  const yta = (e.w - 2) * (e.h - 2);
  const rum = Math.min(1, yta / (n * a.rum));
  const flock = n >= a.flock[0] && n <= a.flock[1] ? 1 : n < a.flock[0] ? 0.55 + 0.45 * (n / a.flock[0]) : 0.7;
  const passar = PASSAR[e.mark] || [];
  let dekorN = 0;
  for (const o of save.obj) if (o.x > e.x && o.y > e.y && o.x < e.x + e.w - 1 && o.y < e.y + e.h - 1 && passar.includes(o.typ)) dekorN++;
  const dekor = Math.min(1, dekorN / 2);
  const mat = matNiva();
  const show = Date.now() - (e.matad || 0) < 600e3 ? 0.15 : 0;   // matningsshowen: gladare djur i tio minuter
  const v = Math.max(0, Math.min(1, (mark * 0.4 + rum * 0.2 + flock * 0.15 + dekor * 0.1 + 0.15) * (0.4 + 0.6 * mat) + show));
  return { v, mark, rum, flock, dekor, mat, dekorN };
}
export const skotareBehov = () => Math.max(1, Math.ceil(save.inh.filter((e) => e.djur.length).length / 4));
export const matNiva = () => Math.min(1, (save.personal.skotare || 0) / skotareBehov());
// hur mycket besökarna vill se inhägnaden
export function dragning(e) { if (!e.art) return 0; const a = ART[e.art]; return e.djur.length * a.drag * (0.5 + 0.5 * trivsel(e).v); }

// zonerna: grupper av hägn med arter från samma zon som ligger nära varandra. En grupp med minst två olika arter är aktiv.
// → { aktiva: Set(zon), av: Map(hägn → zon) för hägn i en aktiv grupp }
export function raknaZoner() {
  const av = new Map(), aktiva = new Set();
  const lista = save.inh.filter((e) => e.art && e.djur.length && zonFor(e.art));
  const nara = (a, b) => Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w), a.y - (b.y + b.h), b.y - (a.y + a.h)) < 3;
  const sett = new Set();
  for (const e of lista) {
    if (sett.has(e)) continue;
    const z = zonFor(e.art), grupp = [e]; sett.add(e);
    for (let i = 0; i < grupp.length; i++) for (const f of lista) if (!sett.has(f) && zonFor(f.art) === z && nara(grupp[i], f)) { sett.add(f); grupp.push(f); }
    if (new Set(grupp.map((q) => q.art)).size >= 2) { aktiva.add(z); for (const q of grupp) av.set(q, z); }
  }
  return { aktiva, av };
}

// ---------- ägg, ungar och kläckeriet ----------
export const klackeri = () => save.obj.find((o) => o.typ === 'klackeri') || null;
export const klackPl = () => klackPlatser(save.lvl, owns('allt') ? 1 : 0);
export function laggAgg(art, kalla = 'avel') {
  const k = klackeri();
  if (k && k.platser.length < klackPl()) { k.platser.push({ art, start: Date.now(), klar: Date.now() + klackMs(art) }); }
  else save.korg.push({ art });
  rt.hand.onAgg?.(art, kalla);
  persist();
}
export function flyttaFranKorg() {
  const k = klackeri();
  if (!k) return;
  while (save.korg.length && k.platser.length < klackPl()) { const a = save.korg.shift(); k.platser.push({ art: a.art, start: Date.now(), klar: Date.now() + klackMs(a.art) }); }
}
// ett ägg som är klart: knacka på det → djuret till «Väntande djur»
export function klack(i) {
  const k = klackeri(); if (!k) return null;
  const p = k.platser[i]; if (!p || p.klar > Date.now()) return null;
  k.platser.splice(i, 1);
  nyttDjur(p.art, 'agg');
  save.dag.klack = (save.dag.klack || 0) + 1;
  flyttaFranKorg();
  persist();
  return p.art;
}
// ett nytt djur kommer till parken (rop, ägg, köp, unge)
export function nyttDjur(art, kalla) {
  const ny = !save.kand[art];
  save.kand[art] = (save.kand[art] || 0) + 1;
  save.vantar.push({ art, fodd: Date.now() });
  if (ny) geXp(10 * (ART[art].rar + 1));
  rt.hand.onArt?.(art, kalla, ny);
  persist();
}
export function avel(dt) {
  for (const e of save.inh) {
    if (!e.art || e.djur.length < 2) { e.avel = 0; continue; }
    const tv = trivsel(e).v;
    if (tv < 0.7) continue;
    const a = ART[e.art];
    if (a.via === 'rop' && e.djur.length >= kapacitet(e)) continue;
    e.avel = (e.avel || 0) + dt;
    if (e.avel >= RAR[a.rar].avel * 60) {
      e.avel = 0;
      if (a.via === 'agg') laggAgg(e.art, 'avel');
      else { const d = { art: e.art, fodd: Date.now(), unge: 1 }; e.djur.push(d); spawnDjur(e, d); save.kand[e.art] = (save.kand[e.art] || 0) + 1; rt.hand.onUnge?.(e); persist(); }
    }
  }
}

// ---------- xp och nivåer ----------
export function geXp(n) {
  save.xp += n;
  while (save.lvl < MAXLVL && save.xp >= xpFor(save.lvl + 1)) { save.lvl++; rt.hand.onNiva?.(save.lvl); }
}
export const xpDel = () => { if (save.lvl >= MAXLVL) return 1; const a = xpFor(save.lvl), b = xpFor(save.lvl + 1); return (save.xp - a) / (b - a); };

// ---------- vägletning på gångarna ----------
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
// BFS från (x,y) över gångar till närmaste ruta där mal(x,y) är sann → [[x,y], …] eller null
export function vag(x0, y0, mal, max = 900) {
  const prev = new Int32Array(W * H).fill(-2), q = [idx(x0, y0)];
  prev[q[0]] = -1;
  for (let h = 0; h < q.length && h < max; h++) {
    const i = q[h], x = i % W, y = (i / W) | 0;
    if (mal(x, y) && h > 0) { const ut = []; let k = i; while (k !== -1) { ut.push([k % W, (k / W) | 0]); k = prev[k]; } return ut.reverse(); }
    for (const [dx, dy] of DIR) { const nx = x + dx, ny = y + dy; if (!arGang(nx, ny)) continue; const j = idx(nx, ny); if (prev[j] !== -2) continue; prev[j] = i; q.push(j); }
  }
  return null;
}
// gångrutor intill ett objekt (kiosken nås därifrån)
const intill = (o, x, y) => { const b = BYGG[o.typ]; return x >= o.x - 1 && x <= o.x + b.tw && y >= o.y - 1 && y <= o.y + b.th && !(x >= o.x && x < o.x + b.tw && y >= o.y && y < o.y + b.th) && (x === o.x - 1 || x === o.x + b.tw ? y >= o.y && y < o.y + b.th : x >= o.x && x < o.x + b.tw); };
export function objVid(x, y, pred) { for (const o of save.obj) if (pred(o) && intill(o, x, y)) return o; return null; }
// inhägnader man ser från en gångruta (staket inom 1 ruta, även snett)
export function serInh(x, y) {
  const ut = new Set();
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = occAt(x + dx, y + dy); if (c?.t === 'staket' && c.e.djur.length) ut.add(c.e); }
  return ut;
}
// trivsel från dekor nära gången
function dekorVid(x, y) { let s = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const c = occAt(x + dx, y + dy); if (c?.t === 'obj' && BYGG[c.o.typ].trivsel && !c.o.vild) s += BYGG[c.o.typ].trivsel; } return s; }
const skrapVid = (x, y) => { let n = 0; for (const k of save.skrap) { const sx = k % W, sy = (k / W) | 0; if (Math.abs(sx - x) <= 2 && Math.abs(sy - y) <= 2) n++; } return n; };

// ---------- besökarna ----------
const VUXNA = 6, BARN = 4;
function nyBesokare() {
  const barn = rnd() < 0.3;
  const v = { typ: barn ? 'barn_' + Math.floor(rnd() * BARN) : 'vuxen_' + Math.floor(rnd() * VUXNA), x: (GRIND.x + 1) * T + 8, y: (GRIND.y + 1) * T + 14,
    tx: GRIND.x + 1, ty: GRIND.y + 1, fx: GRIND.x + 1, fy: GRIND.y + 1, p: 1, vag: null, mal: null, dir: 1, t: 0, steg: 0,
    hunger: rnd() * 0.3, torst: rnd() * 0.3, toa: rnd() * 0.2, trott: 0, glad: 0.65, sett: new Set(), pengar: 25 + rnd() * 40, skrapT: 0, tid: 0, langd: 150 + rnd() * 160,
    paus: 0, bubbla: null, bubT: 0, hem: false, id: rnd() };
  return v;
}
function bubbla(v, ikon, t = 2.2) { v.bubbla = ikon; v.bubT = t; }

function besokTick(v, dt) {
  v.tid += dt;
  v.hunger = Math.min(1, v.hunger + dt * 0.0045); v.torst = Math.min(1, v.torst + dt * 0.006); v.toa = Math.min(1, v.toa + dt * 0.0035); v.trott = Math.min(1, v.trott + dt * 0.003);
  if (v.bubT > 0) v.bubT -= dt; else v.bubbla = null;
  if (v.paus > 0) { v.paus -= dt; v.steg = 0; return; }
  // gå mot nästa ruta
  const mx = v.tx * T + 8, my = v.ty * T + 14, dx = mx - v.x, dy = my - v.y, d = Math.hypot(dx, dy), fart = 13 * (v.typ.startsWith('barn') ? 1.1 : 1);
  if (d > 0.5) { const s = Math.min(d, fart * dt); v.x += (dx / d) * s; v.y += (dy / d) * s; v.steg += dt; v.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy < 0 ? 1 : 0; return; }
  v.x = mx; v.y = my;
  framme(v);
}
// besökaren står på en ny ruta: titta, handla, välja väg
function framme(v) {
  const x = v.tx, y = v.ty;
  if (v.hem && x === GRIND.x + 1 && y === GRIND.y + 1) { v.borta = true; if (!visning) save.statN.glad = (save.statN.glad || 0) * 0.97 + v.glad * 0.03; return; }
  // djur att titta på
  for (const e of serInh(x, y)) {
    if (v.sett.has(e.id)) continue;
    v.sett.add(e.id);
    const tv = trivsel(e).v, a = ART[e.art];
    v.glad = Math.min(1, v.glad + 0.04 + 0.02 * a.rar + 0.05 * tv);
    v.paus = 1.2 + rnd();
    bubbla(v, tv > 0.6 ? 'hjarta' : 'djur');
    if (!visning) geXp(0.15 + a.drag / 40);
    return;
  }
  // dekor och skräp
  const dk = dekorVid(x, y), sk = skrapVid(x, y);
  v.glad = Math.max(0, Math.min(1, v.glad + dk * 0.0015 - sk * 0.01));
  if (sk >= 3 && rnd() < 0.2) bubbla(v, 'skrap');
  // skräp i handen
  if (v.skrapT > 0) {
    v.skrapT -= 1;
    const tunna = objVid(x, y, (o) => o.typ === 'soptunna');
    if (tunna) v.skrapT = 0;
    else if (v.skrapT <= 0 && !visning) { const k = idx(x, y); if (!arGrind(x, y) && save.skrap.length < 200) save.skrap.push(k); v.glad = Math.max(0, v.glad - 0.02); }
  }
  // behov som kan fyllas här
  const kiosk = objVid(x, y, (o) => BYGG[o.typ].typ === 'kiosk');
  if (kiosk) handla(v, kiosk);
  if (v.toa > 0.6 && objVid(x, y, (o) => o.typ === 'toalett')) { v.toa = 0; v.paus = 2; v.glad = Math.min(1, v.glad + 0.05); bubbla(v, 'glad', 1.2); }
  if (v.trott > 0.6 && objVid(x, y, (o) => o.typ === 'bank')) { v.trott = 0; v.paus = 4; v.glad = Math.min(1, v.glad + 0.04); }
  // missnöje
  if (v.hunger > 0.9 || v.torst > 0.95 || v.toa > 0.95) { v.glad = Math.max(0, v.glad - 0.02); if (rnd() < 0.2) bubbla(v, v.toa > 0.95 ? 'toalett' : v.torst > 0.9 ? 'dryck' : 'korv'); }
  if (!v.hem && (v.tid > v.langd || v.glad < 0.2 || v.pengar <= 0)) { v.hem = true; v.vag = null; v.mal = null; if (v.glad < 0.3) bubbla(v, 'ledsen', 3); }
  valjVag(v);
}
function handla(v, o) {
  const b = BYGG[o.typ];
  const vill = b.behov === 'mat' ? v.hunger > 0.4 : b.behov === 'torst' ? v.torst > 0.35 : b.behov === 'minne' ? v.tid > 90 && rnd() < 0.35 && !v.minne
    : b.behov === 'kul' ? v.tid > 25 && !(v.akt || []).includes(o.typ) && rnd() < 0.55 : false;
  if (!vill || v.pengar < b.kr) return;
  // en attraktion: en åktur var, gladare besökare och inget skräp
  if (b.behov === 'kul') {
    (v.akt ||= []).push(o.typ); v.pengar -= b.kr; v.paus = b.tid || 3; v.glad = Math.min(1, v.glad + 0.1); bubbla(v, b.vara, 2);
    if (visning) return;
    const kr = medBonus(b.kr); save.kr += kr; save.dag.salj = (save.dag.salj || 0) + 1; save.stat.salt = (save.stat.salt || 0) + 1; rt.inkomst += kr;
    rt.flygare.push({ x: (o.x + b.tw / 2) * T, y: o.y * T, kr, t: 0 }); rt.hand.onSale?.(o, kr);
    return;
  }
  if (visning) { v.pengar -= b.kr; if (b.behov === 'mat') v.hunger = 0; else if (b.behov === 'torst') v.torst = 0; else v.minne = 1; v.paus = 1.5; bubbla(v, b.vara === 'souvenir' ? 'hjarta' : b.vara, 1.6); return; }
  v.pengar -= b.kr; const kr = medBonus(b.kr); save.kr += kr; save.dag.salj = (save.dag.salj || 0) + 1; save.stat.salt = (save.stat.salt || 0) + 1; rt.inkomst += kr;
  if (b.behov === 'mat') v.hunger = 0; else if (b.behov === 'torst') v.torst = 0; else v.minne = 1;
  if (b.behov !== 'minne') v.skrapT = 3 + Math.floor(rnd() * 5);
  v.paus = 1.5; v.glad = Math.min(1, v.glad + 0.05);
  bubbla(v, b.vara === 'souvenir' ? 'hjarta' : b.vara, 1.6);
  rt.flygare.push({ x: (o.x + BYGG[o.typ].tw / 2) * T, y: o.y * T, kr, t: 0 });
  rt.hand.onSale?.(o, kr);
}
function valjVag(v) {
  const x = v.tx, y = v.ty;
  // följ en planerad väg
  if (v.vag && v.vag.length) { const [nx, ny] = v.vag.shift(); stega(v, nx, ny); return; }
  // behov → planera väg dit
  let mal = null;
  if (v.hem) mal = (cx, cy) => arGrind(cx, cy) && cy === GRIND.y + 1;
  else if (v.toa > 0.65) mal = (cx, cy) => !!objVid(cx, cy, (o) => o.typ === 'toalett');
  else if (v.torst > 0.6) mal = (cx, cy) => !!objVid(cx, cy, (o) => BYGG[o.typ].behov === 'torst');
  else if (v.hunger > 0.6) mal = (cx, cy) => !!objVid(cx, cy, (o) => BYGG[o.typ].behov === 'mat');
  else if (v.trott > 0.7) mal = (cx, cy) => !!objVid(cx, cy, (o) => o.typ === 'bank');
  if (mal && (v.malT || 0) <= 0) {
    const p = vag(x, y, mal);
    if (p) { p.shift(); v.vag = p; if (p.length) { const [nx, ny] = v.vag.shift(); stega(v, nx, ny); return; } }
    else v.malT = 8;               // finns inte: vänta lite innan nästa försök
  }
  if (v.malT > 0) v.malT -= 1;
  // vandra: inte bakåt om det går, gärna mot osedda djur
  const alt = [];
  for (const [dx, dy] of DIR) {
    const nx = x + dx, ny = y + dy;
    if (!arGang(nx, ny)) continue;
    if (arGrind(nx, ny) && !v.hem && !(arGrind(x, y) && ny < y)) continue;   // inte ut genom grinden, men in från den nedre rutan
    let w = nx === v.fx && ny === v.fy ? 0.05 : 1;
    for (const e of serInh(nx, ny)) if (!v.sett.has(e.id)) w += 3;
    alt.push([nx, ny, w]);
  }
  if (!alt.length) { if (arGang(v.fx, v.fy)) stega(v, v.fx, v.fy); else v.hem = true; return; }
  let s = alt.reduce((a, b) => a + b[2], 0) * rnd();
  for (const [nx, ny, w] of alt) { s -= w; if (s <= 0) { stega(v, nx, ny); return; } }
  stega(v, alt[0][0], alt[0][1]);
}
function stega(v, nx, ny) { v.fx = v.tx; v.fy = v.ty; v.tx = nx; v.ty = ny; }

// ---------- personalen ----------
// städarna går mot närmaste skräp och plockar det; skötarna går mellan inhägnaderna (syns, och matar)
function nyPersonal(typ) { return { typ, x: (GRIND.x + 1) * T + 8, y: (GRIND.y + 1) * T + 14, tx: GRIND.x + 1, ty: GRIND.y + 1, fx: GRIND.x + 1, fy: GRIND.y + 1, vag: null, dir: 1, steg: 0, paus: 0 }; }
function personalTick(p, dt) {
  if (p.paus > 0) { p.paus -= dt; p.steg = 0; return; }
  const mx = p.tx * T + 8, my = p.ty * T + 14, dx = mx - p.x, dy = my - p.y, d = Math.hypot(dx, dy);
  if (d > 0.5) { const s = Math.min(d, 15 * dt); p.x += (dx / d) * s; p.y += (dy / d) * s; p.steg += dt; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy < 0 ? 1 : 0; return; }
  p.x = mx; p.y = my;
  const x = p.tx, y = p.ty;
  if (p.typ === 'stadare') {
    const k = save.skrap.indexOf(idx(x, y));
    if (k >= 0) { save.skrap.splice(k, 1); p.paus = 1; return; }
    if (!p.vag?.length && save.skrap.length) { const v = vag(x, y, (cx, cy) => save.skrap.includes(idx(cx, cy)), 1200); if (v) { v.shift(); p.vag = v; } }
  } else if (!p.vag?.length && rnd() < 0.3) {
    const mal = save.inh.filter((e) => e.djur.length);
    if (mal.length) { const e = mal[Math.floor(rnd() * mal.length)]; const v = vag(x, y, (cx, cy) => [...serInh(cx, cy)].includes(e)); if (v) { v.shift(); p.vag = v; } }
  }
  if (p.vag?.length) { const [nx, ny] = p.vag.shift(); p.fx = x; p.fy = y; p.tx = nx; p.ty = ny; if (!p.vag.length && p.typ === 'skotare') p.paus = 3; return; }
  const alt = DIR.map(([dx2, dy2]) => [x + dx2, y + dy2]).filter(([nx, ny]) => arGang(nx, ny) && !(nx === p.fx && ny === p.fy));
  const [nx, ny] = alt.length ? alt[Math.floor(rnd() * alt.length)] : [p.fx, p.fy];
  if (arGang(nx, ny)) { p.fx = x; p.fy = y; p.tx = nx; p.ty = ny; } else p.paus = 1;
}
export function byggPersonal() {
  rt.personal = [];
  for (let i = 0; i < (save.personal.skotare || 0); i++) rt.personal.push(nyPersonal('skotare'));
  for (let i = 0; i < (save.personal.stadare || 0); i++) rt.personal.push(nyPersonal('stadare'));
  for (const p of rt.personal) { p.paus = rnd() * 6; }
}
export const LON = { skotare: 6, stadare: 4 };           // mynt per minut
export const anstall = (typ) => { save.personal[typ] = (save.personal[typ] || 0) + 1; rt.personal.push(nyPersonal(typ)); persist(); };
export const sagUpp = (typ) => { if ((save.personal[typ] || 0) <= 0) return; save.personal[typ]--; const i = rt.personal.findIndex((p) => p.typ === typ); if (i >= 0) rt.personal.splice(i, 1); persist(); };

// ---------- djurens rörelse ----------
function djurTick(a, dt) {
  a.t += dt;
  const e = a.e;
  if (a.vila > 0) { a.vila -= dt; a.anim = a.sover ? 5 : a.ater > 0 ? 4 : Math.floor(a.t * 1.5) % 2; if (a.ater > 0) a.ater -= dt; return; }
  if (a.tx === null) {
    const r = rnd();
    if (r < 0.15) { a.vila = 4 + rnd() * 6; a.sover = rnd() < 0.3; a.ater = 0; return; }
    if (r < 0.35) { a.vila = 3 + rnd() * 3; a.ater = a.vila; a.sover = false; return; }
    a.sover = false;
    const x0 = (e.x + 1) * T + 4, x1 = (e.x + e.w - 1) * T - 4, y0 = (e.y + 1) * T + 8, y1 = (e.y + e.h - 1) * T - 2;
    a.tx = Math.max(x0, Math.min(x1, a.x + (rnd() - 0.5) * 70)); a.ty = Math.max(y0, Math.min(y1, a.y + (rnd() - 0.5) * 50));
  }
  const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), fart = a.in ? 30 : 7 + (ART[a.art].rar === 0 ? 2 : 0);
  if (d < 0.8) { a.tx = null; a.vila = 0.8 + rnd() * 2.5; a.in = null; a.hopp = 0; return; }
  // på väg in: ett hopp över staketet under de första 22 bildpunkterna
  if (a.in) { const ds = Math.hypot(a.x - a.in.x, a.y - a.in.y); a.hopp = ds < 22 ? Math.round(Math.sin((ds / 22) * Math.PI) * 9) : 0; }
  const s = Math.min(d, fart * dt); a.x += (dx / d) * s; a.y += (dy / d) * s;
  if (Math.abs(dx) > 0.3) a.flip = dx < 0;
  a.anim = [2, 6, 3, 7][Math.floor(a.t * 9) % 4];
}

// ---------- huvudtakten ----------
let spawnAck = 0, lonAck = 0, statAck = 0;
export function tick(dt) {
  rt.tid += dt;
  // parkens dragning och betyg
  if ((statAck += dt) > 1) {
    statAck = 0;
    let drag = 0, tv = 0, n = 0;
    for (const e of save.inh) if (e.djur.length) { drag += dragning(e); tv += trivsel(e).v; n++; }
    rt.dragning = drag;
    const djurTv = n ? tv / n : 0, glad = save.statN.glad ?? 0.6;
    rt.zon = raknaZoner();
    rt.betyg = Math.max(0, Math.min(5, Math.round((djurTv * 0.5 + glad * 0.5) * 10) / 2 + 0.5 * rt.zon.aktiva.size));
    save.betyg = rt.betyg;
  }
  // nya besökare vid grinden
  // de tre första besökarna är nyfikna och kommer så fort gången är dragen, innan några djur finns
  const nyfikna = (save.stat.besok || 0) < 3 && rt.dragning <= 0 && save.mark.reduce((n, m) => n + (m === 'gang'), 0) > 6;
  if (rt.grindKopplad && (rt.dragning > 0 || nyfikna)) {
    const perMin = nyfikna ? 9 : Math.min(40, 3 + rt.dragning * 0.45 * (0.5 + rt.betyg / 5));
    const tak = Math.min(90, 12 + Math.round(rt.dragning * 0.9));
    spawnAck += dt * perMin / 60;
    while (spawnAck >= 1) {
      spawnAck -= 1;
      if (rt.besok.length >= tak) continue;
      const v = nyBesokare();
      rt.besok.push(v);
      const kr = medBonus(biljett(save.lvl) * (owns('guldbiljett') || owns('allt') ? 2 : 1));
      save.kr += kr; rt.inkomst += kr; save.stat.besok = (save.stat.besok || 0) + 1; save.dag.besok = (save.dag.besok || 0) + 1;
      geXp(1);
      rt.flygare.push({ x: (GRIND.x + 1.5) * T, y: GRIND.y * T - 6, kr, t: 0 });
    }
  }
  for (const v of rt.besok) besokTick(v, dt);
  rt.besok = rt.besok.filter((v) => !v.borta);
  for (const p of rt.personal) personalTick(p, dt);
  for (const a of rt.djur) djurTick(a, dt);
  tagTick(dt);
  for (const f of rt.flygare) f.t += dt;
  rt.flygare = rt.flygare.filter((f) => f.t < 1.2);
  // löner
  if ((lonAck += dt) >= 60) {
    lonAck -= 60;
    const lon = (save.personal.skotare || 0) * LON.skotare + (save.personal.stadare || 0) * LON.stadare;
    save.kr -= lon;
    save.inkomster.push(rt.inkomst - lon); if (save.inkomster.length > 10) save.inkomster.shift();
    rt.inkomst = 0;
  }
  avel(dt);
  flyttaFranKorg();
}
export const inkomstPerMin = () => (save.inkomster.length ? Math.max(0, save.inkomster.reduce((a, b) => a + b, 0) / save.inkomster.length) : 0);

// ---------- besök hos en vän ----------
// vännens park ligger i save medan man tittar: djuren rör sig och besökare går runt, men inget ger mynt, xp eller skräp
let visning = false, gastAck = 0;
export function satVisning(b) {
  visning = b; gastAck = 0; rt.besok = []; rt.flygare = []; rt.tag = null;
  if (!b) return;
  rt.zon = raknaZoner();
  // några besökare är redan inne när man kommer
  const gangar = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (save.mark[idx(x, y)] === 'gang') gangar.push([x, y]);
  const n = Math.min(gangar.length >> 1, 4 + save.inh.filter((e) => e.djur.length).length * 2);
  for (let i = 0; i < n; i++) { const [x, y] = gangar[Math.floor(rnd() * gangar.length)], v = nyBesokare(); v.x = x * T + 8; v.y = y * T + 14; v.tx = v.fx = x; v.ty = v.fy = y; v.tid = rnd() * 60; rt.besok.push(v); }
}
export function visningTick(dt) {
  rt.tid += dt;
  const tak = Math.min(40, 6 + save.inh.filter((e) => e.djur.length).length * 3);
  if (rt.grindKopplad && (gastAck += dt * 0.25) >= 1) { gastAck -= 1; if (rt.besok.length < tak) rt.besok.push(nyBesokare()); }
  for (const v of rt.besok) besokTick(v, dt);
  rt.besok = rt.besok.filter((v) => !v.borta);
  for (const p of rt.personal) personalTick(p, dt);
  for (const a of rt.djur) djurTick(a, dt);
  tagTick(dt);
}

// ---------- zootåget ----------
// när stationen finns kör ett lok med två vagnar runt på gångarna (aldrig ut genom grinden); vagnarna följer lokets spår
function tagTick(dt) {
  const st = save.obj.find((o) => o.typ === 'zootag');
  if (!st) { rt.tag = null; return; }
  const ok = (x, y) => arGang(x, y) && !arGrind(x, y);
  if (!rt.tag || rt.tag.st !== st) {
    const b = BYGG.zootag; let s = null;
    for (let y = st.y - 1; y <= st.y + b.th && !s; y++) for (let x = st.x - 1; x <= st.x + b.tw && !s; x++) if (intill(st, x, y) && ok(x, y)) s = [x, y];
    if (!s) { rt.tag = null; return; }
    rt.tag = { st, x: s[0] * T + 8, y: s[1] * T + 13, tx: s[0], ty: s[1], fx: s[0], fy: s[1], spar: [], flip: false, gar: false };
  }
  const g = rt.tag, mx = g.tx * T + 8, my = g.ty * T + 13, dx = mx - g.x, dy = my - g.y, d = Math.hypot(dx, dy);
  g.gar = d > 0.5;
  if (g.gar) {
    const s = Math.min(d, 22 * dt); g.x += (dx / d) * s; g.y += (dy / d) * s;
    g.spar.unshift([g.x, g.y]); if (g.spar.length > 120) g.spar.length = 120;
    return;
  }
  const x = g.tx, y = g.ty;
  const alt = DIR.map(([a, b]) => [x + a, y + b]).filter(([nx, ny]) => ok(nx, ny) && !(nx === g.fx && ny === g.fy));
  const [nx, ny] = alt.length ? alt[Math.floor(rnd() * alt.length)] : [g.fx, g.fy];
  if (ok(nx, ny)) { g.fx = x; g.fy = y; g.tx = nx; g.ty = ny; }
}
// loket och vagnarna: { x, y, flip, typ } med avstånd längs spåret
export function tagDelar() {
  const g = rt.tag; if (!g) return [];
  const ut = [], AV = [0, 16, 31];
  let i = 0, acc = 0, prev = [g.x, g.y];
  for (const [k, av] of AV.entries()) {
    while (acc < av && i < g.spar.length) { const p = g.spar[i]; acc += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; i++; }
    const p = k === 0 ? [g.x, g.y] : prev, fram = k === 0 ? (g.spar[3] || p) : (g.spar[Math.max(0, i - 4)] || p);
    const ddx = k === 0 ? p[0] - fram[0] : fram[0] - p[0];
    if (k === 0 && Math.abs(ddx) > 0.3) g.flip = ddx < 0;
    ut.push({ x: p[0], y: p[1], flip: Math.abs(ddx) > 0.3 ? ddx < 0 : g.flip, typ: k === 0 ? 'tag_lok' : 'tag_vagn' });
  }
  return ut;
}

// ---------- start ----------
export function startSim() {
  if (!save.mark || save.mark.length !== W * H) nyPark();
  nextId = save.nid || 1;
  byggOcc(); byggDjur(); byggPersonal();
  rt.inkomst = 0;
}
export { rt as RT };
export { ARTER, xpFor };
