// Spelskärmen: kameran, tryck och nyp, byggverktygen och HUD:en (nivå, stjärnor, «Nästa mål», mynt, knapparna).
// Verktyg: titta (dra = panorera, tryck = info), gang (dra = lägg gång), inh (välj mark, dra en rektangel),
// obj (välj byggnad, tryck = placera), riv (tryck/dra = riv), satt (välj djur, tryck på en inhägnad).
// Med ett byggverktyg panorerar man med två fingrar (eller höger musknapp).
import { ui, C, text, tw, button, iconButton, nine, bar, icon, fit, prick, pil, para, paraH, lineH } from './ui.js';
import { spr, blit } from './gfx.js';
import { ritaVarld } from './render.js';
import { save, persist } from './state.js';
import { rt, W, H, T, occAt, idx, inne, laggGang, kanGang, kanInh, byggInh, inhPris, kanObj, byggObj, riv, sattDjur, kanSatta, inhAt, xpDel, klackeri, kapacitet, trivsel, GRIND } from './sim.js';
import { BYGG, MARK, MARKER, MENY_BYGG, ART, ARTER, RAR, PRIS, xpFor, MAXLVL, upplast } from './data.js';
import { t, tal, kort } from './i18n.js';
import { play } from './sound.js';
import { giftReady } from './gavor.js';
import { ladda } from './rop.js';
import { ritaFx, iLuften } from './fx.js';
import { vinterAktiv, vinterAttTa } from './vinter.js';

export const cam = { x: 0, y: 0, z: 4, vw: 100, vh: 100 };
export const verktyg = { typ: 'titta', mark: 'ang', obj: null, satt: null, drag: null, sista: null };
let G = null;
export function bindGame(g) { G = g; }

// ---------- kamera ----------
export function centrera(tx, ty) { cam.x = Math.round(tx * T - cam.vw / 2); cam.y = Math.round(ty * T - cam.vh / 2); klamp(); }
export function klamp() {
  cam.vw = (ui.devW || ui.W * ui.S) / cam.z; cam.vh = (ui.devH || ui.H * ui.S) / cam.z;
  const mx = W * T - cam.vw, my = H * T - cam.vh + 40;
  cam.x = Math.round(mx < -40 ? mx / 2 : Math.max(-40, Math.min(mx + 40, cam.x)));
  cam.y = Math.round(my < -40 ? my / 2 : Math.max(-50, Math.min(my, cam.y)));
}
export function zooma(dz, px, py) {
  const zmin = Math.max(1, Math.ceil(ui.S / 2)), zmax = ui.S * 2, nz = Math.max(zmin, Math.min(zmax, cam.z + dz));
  if (nz === cam.z) return;
  const oy = ui.OY || 0, wx = cam.x + (px * ui.S) / cam.z, wy = cam.y + (py * ui.S + oy) / cam.z;
  cam.z = nz;
  cam.x = wx - (px * ui.S) / cam.z; cam.y = wy - (py * ui.S + oy) / cam.z; klamp();
}
// UI-punkt → ruta
export const tillRuta = (px, py) => { const wx = cam.x + (px * ui.S) / cam.z, wy = cam.y + (py * ui.S + (ui.OY || 0)) / cam.z; return [Math.floor(wx / T), Math.floor(wy / T), wx, wy]; };
// ruta → UI-punkt (mitten av rutan)
export const tillUi = (tx, ty) => [((tx * T + 8 - cam.x) * cam.z) / ui.S, ((ty * T + 8 - cam.y) * cam.z - (ui.OY || 0)) / ui.S];

// ---------- verktygen ----------
export function valjVerktyg(typ, o = {}) {
  verktyg.typ = typ; verktyg.drag = null; verktyg.sista = null;
  if (o.obj) verktyg.obj = o.obj;
  if (o.mark) verktyg.mark = o.mark;
  if (o.satt !== undefined) verktyg.satt = o.satt;
  G?.menus?.stang?.('bygg');
}
const BRESENHAM = (x0, y0, x1, y1, f) => { const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx - dy; for (;;) { f(x0, y0); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } else { e += dx; y0 += sy; } } };

export function pekNed(px, py) {
  const [tx, ty] = tillRuta(px, py);
  const v = verktyg;
  if (v.typ === 'gang') { v.drag = { x0: tx, y0: ty }; v.sista = [tx, ty]; if (laggGang(tx, ty)) { play('bygg', { tyst: true }); G.gangLagd(); } return true; }
  if (v.typ === 'inh') { v.drag = { x0: tx, y0: ty, x1: tx, y1: ty }; return true; }
  if (v.typ === 'riv') { v.drag = {}; if (riv(tx, ty)) G.andrat(); v.sista = [tx, ty]; return true; }
  return false;
}
export function pekFlytt(px, py) {
  const [tx, ty] = tillRuta(px, py), v = verktyg;
  if (v.typ === 'gang' && v.drag) { const [lx, ly] = v.sista; if (lx !== tx || ly !== ty) { let n = 0; BRESENHAM(lx, ly, tx, ty, (x, y) => { if (laggGang(x, y)) n++; }); if (n) { play('bygg', { tyst: true }); G.gangLagd(); } v.sista = [tx, ty]; } return true; }
  if (v.typ === 'inh' && v.drag) { v.drag.x1 = tx; v.drag.y1 = ty; return true; }
  if (v.typ === 'riv' && v.drag) { const [lx, ly] = v.sista || [tx, ty]; if (lx !== tx || ly !== ty) { BRESENHAM(lx, ly, tx, ty, (x, y) => { if (inne(x, y) && save.mark[idx(x, y)] === 'gang' && riv(x, y)) G.andrat(); }); v.sista = [tx, ty]; } return true; }
  return false;
}
export function pekUpp() {
  const v = verktyg;
  if (v.typ === 'inh' && v.drag) {
    const d = v.drag, x = Math.min(d.x0, d.x1), y = Math.min(d.y0, d.y1), w = Math.abs(d.x1 - d.x0) + 1, h = Math.abs(d.y1 - d.y0) + 1;
    v.drag = null;
    if (w * h > 1) { const e = byggInh(x, y, w, h, v.mark); if (e) { play('bygg'); G.inhByggd(e); } }
    return true;
  }
  if (v.drag) { v.drag = null; return true; }
  return false;
}
// tryck på kartan (utan dragning)
export function tryck(px, py) {
  const [tx, ty, wx, wy] = tillRuta(px, py), v = verktyg;
  if (v.typ === 'obj' && v.obj) { const o = byggObj(v.obj, tx - (BYGG[v.obj].tw >> 1), ty - (BYGG[v.obj].th - 1)); if (o) G.objByggt(o); return; }
  if (v.typ === 'satt' && v.satt != null) {
    const e = inhAt(tx, ty);
    if (!e) { G.toast(t('Tryck på en inhägnad')); play('fel'); return; }
    const d = save.vantar[v.satt];
    if (!d) { valjVerktyg('titta'); return; }
    const fel = kanSatta(e, d.art);
    if (fel) { G.toast(t(fel, ART[e.art]?.namn ? t(ART[e.art].namn) : '')); play('fel'); return; }
    sattDjur(e, d.art, d.fodd); save.vantar.splice(v.satt, 1); play('djur_kommer'); G.djurSatt(e, d.art);
    if (!save.vantar.length) valjVerktyg('titta'); else { const i = save.vantar.findIndex((q) => q.art === d.art); v.satt = i >= 0 ? i : 0; }
    return;
  }
  if (v.typ !== 'titta') return;
  // skräp
  const k = idx(tx, ty);
  if (inne(tx, ty) && save.skrap.includes(k)) { save.skrap.splice(save.skrap.indexOf(k), 1); save.kr += 2; save.dag.skrap = (save.dag.skrap || 0) + 1; save.stat.skrap = (save.stat.skrap || 0) + 1; rt.flygare.push({ x: tx * T + 8, y: ty * T, kr: 2, t: 0 }); play('skrap'); return; }
  // djur (närmaste inom 10 bildpunkter)
  let bast = null, bd = 14;
  for (const a of rt.djur) { const d = Math.hypot(a.x - wx, a.y - 6 - wy); if (d < bd) { bd = d; bast = a; } }
  if (bast) { G.menus.visa('inh', bast.e); play('djur_' + bast.art, { reserv: 'oppna' }); return; }
  const c = occAt(tx, ty);
  if (c?.t === 'obj') {
    const o = c.o;
    if (o.typ === 'ljudtorn') return G.menus.visa('ljudtorn');
    if (o.typ === 'klackeri') return G.menus.visa('klackeri');
    if (o.typ === 'grind') return G.menus.visa('grind');
    if (c.under?.e) return G.menus.visa('inh', c.under.e);
    return G.menus.visa('obj', o);
  }
  if (c?.e) return G.menus.visa('inh', c.e);
}

// ---------- spöket (det som är på väg att byggas) ----------
function ritaSpoke(g) {
  const v = verktyg;
  const ruta = (x, y, ok) => { g.fillStyle = ok ? 'rgba(168,214,90,.45)' : 'rgba(232,96,76,.45)'; g.fillRect(x * T, y * T, T, T); };
  if (v.typ === 'inh' && v.drag) {
    const d = v.drag, x = Math.min(d.x0, d.x1), y = Math.min(d.y0, d.y1), w = Math.abs(d.x1 - d.x0) + 1, h = Math.abs(d.y1 - d.y0) + 1;
    const fel = kanInh(x, y, w, h), ok = !fel && save.kr >= inhPris(w, h, v.mark);
    g.fillStyle = ok ? 'rgba(168,214,90,.35)' : 'rgba(232,96,76,.35)'; g.fillRect(x * T, y * T, w * T, h * T);
    g.fillStyle = ok ? '#4c8a36' : '#c23e3a'; g.fillRect(x * T, y * T, w * T, 1); g.fillRect(x * T, (y + h) * T - 1, w * T, 1); g.fillRect(x * T, y * T, 1, h * T); g.fillRect((x + w) * T - 1, y * T, 1, h * T);
    const s = `${w}×${h} • ${tal(inhPris(w, h, v.mark))}`;
    text(g, s, (x + w / 2) * T, y * T - 9, { font: 'small', align: 'center', color: C.cream, outline: C.ink });
    // felet visas i verktygsraden ovanför byggraden (ritaByggrad), där högerspalten inte klipper det, och står kvar en stund efter släppet
    const f = fel && w * h > 1 ? t(fel) : !fel && save.kr < inhPris(w, h, v.mark) ? t('Inte tillräckligt med mynt') : null;
    if (f) { v.fel = f; v.felTid = performance.now(); } else v.fel = null;
  }
  if (v.typ === 'satt') {
    const d = save.vantar[v.satt];
    if (d) for (const e of save.inh) { const ok = !kanSatta(e, d.art); g.fillStyle = ok ? 'rgba(168,214,90,.30)' : 'rgba(232,96,76,.18)'; g.fillRect(e.x * T, e.y * T, e.w * T, e.h * T); }
  }
  if (v.typ === 'obj' && v.obj && v.hover) {
    const b = BYGG[v.obj], x = v.hover[0] - (b.tw >> 1), y = v.hover[1] - (b.th - 1), ok = !kanObj(v.obj, x, y) && save.kr >= b.pris;
    for (let j = 0; j < b.th; j++) for (let i = 0; i < b.tw; i++) ruta(x + i, y + j, ok);
  }
}

// ---------- HUD ----------
function nastaMal() {
  // nästa upplåsning: första nivån över den nuvarande som låser upp något
  for (let n = save.lvl + 1; n <= MAXLVL; n++) { const u = upplast(n); if (u.length) return { n, u }; }
  return null;
}
export function malText(u) {
  const f = u[0];
  if (f.typ === 'art') return t(ART[f.id].namn);
  if (f.typ === 'mark') return t(MARK[f.id].namn);
  if (f.typ === 'bygg') return t(BYGG[f.id].namn);
  return t('Plats i kläckeriet');
}
export function stjarnor(g, x, y, v, d = 11) {
  for (let i = 0; i < 5; i++) {
    const s = spr('ikon', 'stjarna'), sx = x + i * d;
    if (v >= i + 1) blit(g, s, sx, y);
    else if (v >= i + 0.5) { g.save(); g.beginPath(); g.rect(sx, y, 8, 16); g.clip(); blit(g, s, sx, y); g.restore(); g.globalAlpha = 0.3; g.save(); g.beginPath(); g.rect(sx + 8, y, 8, 16); g.clip(); blit(g, s, sx, y); g.restore(); g.globalAlpha = 1; }
    else { g.globalAlpha = 0.3; blit(g, s, sx, y); g.globalAlpha = 1; }
  }
}
export const L = {};       // knapparnas lägen (guiden pekar på dem)
// den viktigaste orsaken till att betyget är under 4,5 stjärnor, och vad knappen gör åt den
function betygOrsak() {
  // första gången skräp ligger: ett tips som försvinner när man plockat skräp eller har en soptunna (oavsett betyg)
  const tips = (save.tips ||= {});
  if (!tips.skrap && (save.stat.skrap > 0 || save.obj.some((o) => o.typ === 'soptunna'))) tips.skrap = 1;
  if (!tips.skrap && save.skrap.length >= 3) return { s: t('Tryck på skräpet (+2), eller bygg en soptunna'), knapp: t('Bygg'), gor: () => { valjVerktyg('obj', { obj: 'soptunna' }); } };
  if (!rt.grindKopplad || rt.betyg >= 4.5 || !save.inh.some((e) => e.djur.length)) return null;
  const har = (f) => save.obj.some((o) => f(o) && G.nåbar(o));
  const bygg = (id, s) => BYGG[id].lvl > save.lvl ? null : { s: s || t('Besökarna saknar {0}', t(BYGG[id].namn)), knapp: t('Bygg'), gor: () => { valjVerktyg('obj', { obj: id }); } };
  const e = save.inh.find((q) => q.djur.length && trivsel(q).v < 0.7);
  return (!har((o) => BYGG[o.typ].behov === 'mat') && bygg('glasskiosk'))
    || (!har((o) => BYGG[o.typ].behov === 'torst') && bygg('dryckkiosk'))
    || (!har((o) => o.typ === 'toalett') && bygg('toalett'))
    || (save.skrap.length >= 8 && !save.obj.some((o) => o.typ === 'soptunna') && bygg('soptunna', t('Skräp på gångarna')))
    || (e && { s: t('{0} trivs inte', t(ART[e.art].namn)), knapp: t('Visa'), gor: () => { centrera(e.x + (e.w >> 1), e.y + (e.h >> 1)); G.menus.visa('inh', e); } })
    || (save.skrap.length >= 15 && { s: t('Skräp på gångarna'), knapp: t('Städa'), gor: () => G.menus.visa('personal') })
    || (rt.besok.length >= 15 && !save.obj.some((o) => o.typ === 'bank') && bygg('bank'))
    || null;
}
export function ritaHud(g) {
  const x0 = ui.safeL + 3, x1 = ui.W - ui.safeR - 3;
  // högst upp till höger: meny och mynt
  iconButton(g, x1 - 24, 3, 'kugghjul', () => G.menus.visa('meny')); L.meny = [x1 - 24, 3, 24, 24];
  // mynten: hela rutan och «+» öppnar butiken
  // räknaren räknar upp när de flygande mynten landar, och studsar
  const visa = save.kr - iLuften(), ms = kort(visa), mw = Math.max(64, tw(kort(save.kr)) + 44), mx = x1 - 27 - mw;
  const su = rt.myntStuds === undefined ? 1 : (rt.fxT - rt.myntStuds) / 0.2, sy = su < 1 ? -Math.round(Math.sin(su * Math.PI) * 3) : 0;
  nine(g, 'pergament', mx, 4, mw, 22);
  icon(g, 'mynt', mx + 3, 7 + sy);
  text(g, ms, mx + 21, 11 + sy, { color: visa < 0 ? C.red : C.ink });
  ui.block(mx, 4, mw, 22, () => G.menus.visa('butik', 'mynt'));
  button(g, mx + mw - 17, 7, 14, 16, '+', () => G.menus.visa('butik', 'mynt'), { color: 'gron', font: 'med' });
  L.mynt = [mx, 4, mw, 22];
  // nivåskylten (resten av raden)
  const pw = mx - 3 - x0;
  nine(g, 'pergament', x0, 3, pw, 42);
  ui.block(x0, 3, pw, 42, () => G.menus.visa('nivaer'));
  nine(g, 'tra', x0 + 3, 6, 20, 19);
  text(g, String(save.lvl), x0 + 13, 10, { font: save.lvl >= 10 ? 'med' : 'big', align: 'center', color: C.paper, shadow: C.brown2 });
  stjarnor(g, x0 + 26, 4, rt.betyg, Math.min(11, Math.floor((pw - 30) / 5)));
  bar(g, x0 + 26, 20, pw - 31, xpDel(), 5, C.gold);
  const nm = nastaMal();
  // «Nästa: Flamingo (nivå 2)», eller kortare «Nivå 2: Flamingo» när det inte ryms bredvid myntrutan
  const lang = nm ? t('Nästa: {0} (nivå {1})', malText(nm.u), nm.n) : t('Alla nivåer klara!');
  const nt = nm && tw(lang, 'small') > pw - 8 ? t('Nivå {0}', nm.n) + ': ' + malText(nm.u) : lang;
  text(g, fit(nt, pw - 8, 'small'), x0 + 4, 31, { font: 'small', color: C.ink });
  L.nivaer = [x0, 3, pw, 42];
  // högerspalten: Lockrop, Ägg, Djur, Uppdrag, Gåva, Butik
  ladda();
  const k = klackeri(), klara = (k?.platser || []).filter((p) => p.klar <= Date.now()).length;
  const kol = [
    ['ljudtorn', 'torn', t('Rop'), save.rop.laddning + save.rop.kort + save.rop.guld || null, save.rop.laddning > 0],
    ['klackeri', 'agg', t('Ägg'), klara || null, klara > 0],
    ['djurbok', 'bok', t('Djur'), null, false],
    ['uppdrag', 'uppdrag', t('Mål'), null, G.uppdragKlart()],
    ['gava', 'gava', t('Gåva'), null, giftReady()],
    ['butik', 'butik', t('Butik'), G.startKvar(), false],
  ];
  if (vinterAktiv()) kol.splice(4, 0, ['vinter', 'sno', t('Vinter'), null, vinterAttTa()]);
  const steg = Math.min(36, Math.floor((ui.H - 50 - 44 - 44) / kol.length));   // plats kvar för zoomknapparna
  kol.forEach(([m, ik, lab, badge, dot], i) => {
    const y = 49 + i * steg;
    iconButton(g, x1 - 24, y, ik, () => G.menus.visa(m), { label: lab, badge, dot, color: m === 'ljudtorn' ? 'lila' : m === 'butik' ? 'orange' : m === 'vinter' ? 'bla' : 'gradde', badgeColor: m === 'ljudtorn' ? C.lila : m === 'butik' ? C.gold : C.red, badgeInk: m === 'butik' ? C.ink : undefined });
    L[m] = [x1 - 24, y, 24, 24];
  });
  // zoom: plus och minus under högerspalten (nyp fungerar också)
  const zy = 49 + kol.length * steg + 4, zl = ui.H - 44 - zy;
  if (zl >= 40) {
    button(g, x1 - 22, zy, 20, 18, '+', () => zooma(1, ui.W / 2, ui.H / 2), { color: 'gradde', font: 'big' });
    button(g, x1 - 22, zy + 21, 20, 18, '–', () => zooma(-1, ui.W / 2, ui.H / 2), { color: 'gradde', font: 'big' });
    L.zoom = [x1 - 22, zy, 20, 39];
  }
  // väntande djur
  let ry = 49;
  if (save.vantar.length && verktyg.typ !== 'satt') {
    const s = t('{0} djur väntar', save.vantar.length), w = Math.min(x1 - 30 - x0, tw(s) + 30);
    button(g, x0, 49, w, 22, fit(s, w - 26), () => G.menus.visa('vantar'), { color: 'gul', icon: 'djur', dot: true });
    L.vantar = [x0, 49, w, 22]; ry += 25;
  } else L.vantar = null;
  // varför betyget sjunker, med en knapp som rättar det
  const o = verktyg.typ === 'titta' && !G.guideAktiv?.() ? betygOrsak() : null;
  if (o) {
    // texten får två rader om den inte ryms på en
    const bw = Math.max(28, tw(o.knapp, 'small') + 10), w = Math.min(x1 - 30 - x0, tw(o.s, 'small') + bw + 22), tx = x0 + 15, sw = w - bw - 21;
    const h = paraH(o.s, sw, 'small') > lineH('small') ? 26 : 20;
    nine(g, 'lapp', x0, ry, w, h);
    const st = spr('ikon', 'stjarna'); g.save(); g.beginPath(); g.rect(x0 + 3, ry + (h >> 1) - 8, 10, 16); g.clip(); blit(g, st, x0 + 1, ry + (h >> 1) - 8); g.restore();
    para(g, o.s, tx, ry + (h === 20 ? 7 : 5), sw, { font: 'small', color: C.ink, lh: 9 });
    button(g, x0 + w - bw - 2, ry + (h >> 1) - 8, bw, 16, o.knapp, o.gor, { color: 'gul', font: 'small' });
    L.orsak = [x0, ry, w, h];
  } else L.orsak = null;
  // byggraden
  ritaByggrad(g, x0, x1);
}
const RAD = [
  ['gang', 'gang', 'Gång'], ['inh', 'inhagnad', 'Hägn'], ['kiosk', 'kiosk', 'Kiosk'], ['tjanst', 'soptunna', 'Service'], ['dekor', 'dekor', 'Dekor'], ['personal', 'personal', 'Personal'], ['riv', 'riva', 'Riv'],
];
// texterna under ikonraden: centrerade, men knuffade isär så att två långa ord bredvid varandra får luft
function ritaRadtext(g, rad, y, x0, x1) {
  // ryms inte orden (polska, finska) kortas det längsta tills det finns 3 bildpunkters luft emellan
  const hel = rad.map(([s]) => s); rad = rad.map((r) => [...r]);
  for (let k = 0; k < 60 && rad.reduce((s, r) => s + tw(r[0], 'small'), 0) + 3 * (rad.length - 1) > x1 - x0; k++) { let m = 0; rad.forEach((r, i) => { if (tw(r[0], 'small') > tw(rad[m][0], 'small')) m = i; }); rad[m][0] = fit(hel[m], tw(rad[m][0], 'small') - 1, 'small'); }
  const b = rad.map(([s]) => tw(s, 'small')), x = rad.map(([, c], i) => c - b[i] / 2), LUFT = Math.max(2, Math.min(4, (x1 - x0 - b.reduce((s, v) => s + v, 0)) / (b.length - 1)));
  for (let varv = 0; varv < 60; varv++) {
    for (let i = 1; i < x.length; i++) { const d = x[i - 1] + b[i - 1] + LUFT - x[i]; if (d > 0) { x[i - 1] -= d / 2; x[i] += d / 2; } }
    x[0] = Math.max(x0, x[0]); const n = x.length - 1; x[n] = Math.min(x1 - b[n], x[n]);
  }
  rad.forEach(([s], i) => text(g, s, Math.round(x[i]), y, { font: 'small', color: C.paper, outline: C.ink }));
}
function ritaByggrad(g, x0, x1) {
  const v = verktyg, by = ui.H - 37;     // ikonerna har text under sig
  const n = RAD.length, bw = 24, gap = Math.max(1, Math.min(4, Math.floor((ui.W - 14 - n * bw) / (n - 1)))), tot = n * bw + (n - 1) * gap;
  const bx0 = Math.round((ui.W - tot) / 2);
  nine(g, 'tra', bx0 - 5, by - 4, tot + 10, 40);
  ui.block(bx0 - 5, by - 4, tot + 10, 40);
  RAD.forEach(([id, ik, lab], i) => {
    const x = bx0 + i * (bw + gap);
    const aktiv = (id === 'gang' && v.typ === 'gang') || (id === 'inh' && v.typ === 'inh') || (id === 'riv' && v.typ === 'riv') || (v.typ === 'obj' && MENY_BYGG[id]?.includes(v.obj)) || G.menus.oppen === 'bygg:' + id;
    iconButton(g, x, by, ik, () => {
      if (aktiv) { valjVerktyg('titta'); return; }
      if (id === 'gang' || id === 'riv') valjVerktyg(id);
      else if (id === 'personal') G.menus.visa('personal');
      else G.menus.visa('bygg', id);
      G.guideDone?.('bygg:' + id);
    }, { size: bw, aktiv, color: id === 'riv' ? 'rod' : 'gradde', });
    L['rad_' + id] = [x, by, bw, bw];
  });
  ritaRadtext(g, RAD.map(([, , lab], i) => [fit(t(lab), bw + gap + 8, 'small'), bx0 + i * (bw + gap) + bw / 2]), by + bw + 2, Math.max(2, bx0 - 3), Math.min(ui.W - 2, bx0 + tot + 3));
  // verktygets rad: vad man gör nu + Klar
  if (v.typ !== 'titta') {
    let s = '';
    const mening = (x, y) => x + (/[.!?。]$/.test(x) ? ' ' : '. ') + y;
    if (v.typ === 'gang') s = mening(t('Dra med fingret för att lägga gång • {0} per ruta', PRIS.gang), t('Två fingrar flyttar kartan.'));
    else if (v.typ === 'inh') s = mening(t('Dra en rektangel för en inhägnad med {0}', t(MARK[v.mark].namn)), t('Två fingrar flyttar kartan.'));
    const felNu = v.typ === 'inh' && v.fel && performance.now() - (v.felTid || 0) < 2500;
    if (felNu) s = v.fel;
    else if (v.typ === 'obj') s = t('Tryck där {0} ska stå • {1}', t(BYGG[v.obj].namn), tal(BYGG[v.obj].pris));
    else if (v.typ === 'riv') s = t('Tryck på det som ska rivas • halva priset tillbaka');
    else if (v.typ === 'satt') { const d = save.vantar[v.satt]; s = d ? t('Tryck på en inhägnad för {0}', t(ART[d.art].namn)) : ''; }
    const kw = 40, w = Math.min(ui.W - 10 - kw - 3, tw(s, 'small') + 12), hx = Math.round((ui.W - w - kw - 3) / 2), y = by - 22;
    const rader = paraH(s, w - 8, 'small'), hh = Math.max(16, rader + 7), yy = by - 6 - hh;
    nine(g, 'lapp', hx, yy, w, hh);
    para(g, s, hx + 4, yy + 4, w - 8, { font: 'small', align: 'center', color: felNu ? C.red : C.ink });
    button(g, hx + w + 3, yy + hh - 18, kw, 18, t('Klar'), () => valjVerktyg('titta'), { color: 'gron', font: 'small' });
    L.klar = [hx + w + 3, yy + hh - 18, kw, 18];
    L.satt0 = null;
    if (v.typ === 'satt') {
      // välj vilket väntande djur
      const arter = [...new Set(save.vantar.map((d) => d.art))];
      arter.slice(0, 8).forEach((a, i) => { const x = x0 + i * 28, yy = by - 6 - 30 - 30; if (!i) L.satt0 = [x, yy, 26, 26]; button(g, x, yy, 26, 26, '', () => { verktyg.satt = save.vantar.findIndex((d) => d.art === a); }, { color: save.vantar[v.satt]?.art === a ? 'gul' : 'gradde' }); const s2 = spr('djur', a, 0); g.save(); g.beginPath(); g.rect(x + 2, yy + 2, 22, 21); g.clip(); blit(g, s2, x + 13 - (s2.w >> 1), yy + 23 - s2.h); g.restore(); });
    }
  }
}

export function ritaSpel(g, dt) {
  klamp();
  ritaVarld(g, cam, cam.z, { overObj: ritaSpoke });
  const paus = !!G.menus.oppen;
  ritaFx(g, cam, dt, 'park', paus, L);
  g.setTransform(ui.S, 0, 0, ui.S, 0, ui.OY || 0);
  ritaHud(g);
  ritaFx(g, cam, dt, 'hud', paus, L);
}
