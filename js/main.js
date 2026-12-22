// Pixel Zoo – start. En canvas i enhetens egna pixlar. UI:t ritas i UI-pixlar med HELTALSSKALA (ui.S) och parken med
// heltalszoom (cam.z enhetspixlar per bildpunkt), aldrig bråkskala, aldrig suddigt.
// Scenerna: start (startskärmen med parken bakom) och spel (parken). Ovanpå ligger rutorna i menus.js och guiden.
import { ui, C, text, tw, nine, button, iconButton, fit, laddaTypsnitt, dim } from './ui.js';
import { laddaGrafik, spr, blit, gangRuta } from './gfx.js';
import { unlockAudio, play, loop, music } from './sound.js';
import { t, LANG } from './i18n.js';
import { save, persist, isNew } from './state.js';
import { rt, tick, visningTick, startSim, inkomstPerMin, GRIND, T, inne, idx, kanObj, kapacitet } from './sim.js';
import { ritaVarld, ritaVag } from './render.js';
import { cam, verktyg, bindGame, centrera, klamp, zooma, tillUi, pekNed, pekFlytt, pekUpp, tryck, ritaSpel, L, valjVerktyg } from './game.js';
import { makeMenus, uppdragKlart, uppdragIdag } from './menus.js';
import { guide } from './guide.js';
import { ART, BYGG } from './data.js';
import { VERSION, STATS_APP, APP_STORE_ID } from './config.js';
import { startaAppuppdatering } from './appupdate.js';
import { happyMoment } from './rate.js';
import { startShop } from './shop.js';
import { styr, startStyr } from './styr.js';
import { owns } from './kop.js';
import { startNotify, canAsk } from './notify.js';
import { hello, sendDaily, V, vidGillad } from './vanner.js';
import { B, besok, hem, gilla, laddaUpp, ritaBesokHud, GILLA_KR } from './besok.js';
import { ritaFx } from './fx.js';
import { giftReady } from './gavor.js';
import { fx, nyFx } from './fx.js';
import { gruppAv, samlad } from './samling.js';
import { vinterAktiv, vinter } from './vinter.js';
import { startGameCenter } from './gamecenter.js';

startaAppuppdatering();   // tidigt: Capgo vill ha notifyAppReady inom 15 s

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
let dpr = 1;
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)';
document.body.appendChild(probe);
let lastSafe = '';
function safe() {
  const cs = getComputedStyle(probe);
  let top = parseFloat(cs.paddingTop) || 0, bot = parseFloat(cs.paddingBottom) || 0;
  const l = parseFloat(cs.paddingLeft) || 0, r = parseFloat(cs.paddingRight) || 0;
  // WKWebView ger ibland 0 de första bildrutorna: på en hög, smal iPhone i appen antas kameraön och hemstrecket
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && !top && window.innerHeight / window.innerWidth > 1.9) { top = 50; bot = 30; }
  try { const q = new URLSearchParams(location.search); if (q.has('safe')) { top = 59; bot = 34; } } catch { /* ok */ }
  return [top, bot, l, r];
}
function resize() {
  dpr = window.devicePixelRatio || 1;
  const cw = Math.round(window.innerWidth * dpr), ch = Math.round(window.innerHeight * dpr);
  canvas.width = cw; canvas.height = ch;
  canvas.style.width = window.innerWidth + 'px'; canvas.style.height = window.innerHeight + 'px';
  const [st, sb, sl, sr] = safe();
  lastSafe = [st, sb, sl, sr].join('/');
  // stilregeln: 1 bildpunkt = 2×2 skärmpunkter överallt (UI och park), en ruta = 32 punkter
  let S = Math.max(1, Math.round(dpr * 2));
  while (S > 1 && cw / S < 180) S--;
  // stora skärmar (iPad, dator): större heltalsskala så att gränssnittet inte blir pyttelitet, samma skala överallt
  while (cw / (S + 1) >= 280 && Math.min(cw, ch) / S > 300) S++;
  ui.S = S;
  ui.OY = Math.round(st * dpr);
  ui.W = Math.floor(cw / S);
  ui.H = Math.floor((ch - ui.OY - Math.round(sb * dpr)) / S);
  ui.safeL = Math.ceil((sl * dpr) / S); ui.safeR = Math.ceil((sr * dpr) / S);
  ui.devW = cw; ui.devH = ch;
  if (!cam.satt || cam.S !== S) { cam.z = S; cam.S = S; cam.satt = true; }
  klamp();
}
setInterval(() => { if (safe().join('/') !== lastSafe) resize(); }, 500);

const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
const MODAL_TVINGAD = new Set(['nytt', 'niva', 'borta', 'notis', 'borjaom']);
const LOS = new Set(['bygg', 'inh', 'obj', 'grind']);   // rutor som stängs när man trycker på parken
const ko = [];            // rutor som väntar på sin tur (nytt djur, nivå upp …)
const G = {
  scen: 'spel', menus: null, flash: null,
  st8,
  st8Once(h) { const f = (save.sent ||= {}); if (f[h]) return; f[h] = 1; persist(); st8(h); },
  toast(s) { G.flash = { s, life: 2.4 }; },
  goto(n) {
    G.scen = n;
    if (n === 'start') { valjVerktyg('titta'); music('meny'); } else music('park');
    // Vinterzoo: rutan visas en gång per år, när guiden är klar
    if (n === 'spel' && vinterAktiv() && !G.guideAktiv?.() && !vinter().sett) { vinter().sett = true; persist(); G.visaSnart('vinter'); }
  },
  // ett nytt djur visas direkt ovanpå Ljudtornet och Kläckeriet (menus.js lägger rutan ovanpå), annat väntar på sin tur
  visaSnart(namn, arg) { const o = G.menus.oppen; if (!o || o.startsWith('bygg') || LOS.has(o) || (namn === 'nytt' && (o === 'ljudtorn' || o === 'klackeri'))) G.menus.visa(namn, arg); else ko.push([namn, arg]); },
  // spelets signaler
  gangLagd() { if (rt.grindKopplad) guide.signal('gang'); },
  andrat() { persist(); },
  inhByggd(e) { guide.signal('inh'); G.st8Once('forsta_inhagnad'); persist(); },
  objByggt(o) {
    guide.signal('obj:' + o.typ); persist();
    if (o.typ === 'ljudtorn') { G.st8Once('ljudtorn_byggt'); valjVerktyg('titta'); G.menus.visa('ljudtorn'); }
    else if (o.typ === 'klackeri') { G.st8Once('klackeri_byggt'); valjVerktyg('titta'); G.menus.visa('klackeri'); }
    else if (BYGG[o.typ].unik) valjVerktyg('titta');
  },
  djurSatt(e, art) { guide.signal('satt'); save.dag.satt = (save.dag.satt || 0) + 1; persist(); },
  uppdragKlart,
  guideDone(h) { guide.signal(h); },
  guideSista: () => guide.sistaSteg(),
  guideAktiv: () => guide.aktiv(),
  guideOm() { guide.omstart(); G.goto('spel'); centrera(GRIND.x + 1, GRIND.y - 4); },
  happy(why) { happyMoment(why, save.days.length); },
  nåbar(o) {
    const b = BYGG[o.typ];
    for (let y = o.y - 1; y <= o.y + b.th; y++) for (let x = o.x - 1; x <= o.x + b.tw; x++) {
      const kant = x === o.x - 1 || x === o.x + b.tw || y === o.y - 1 || y === o.y + b.th;
      if (kant && inne(x, y) && save.mark[idx(x, y)] === 'gang') return true;
    }
    return false;
  },
  // efter ett nytt djur: notisfrågan (andra djuret) eller betygsfrågan
  efterNytt(ny) {
    if ((save.stat.djur || 0) >= 2 && canAsk()) { G.visaSnart('notis'); return; }
    if (ny) G.kollaStart();
  },
  efterNiva(n) { if (n >= 4) happyMoment('niva', save.days.length); G.kollaStart(); },
  efterKop(k) { G.toast(t('Tack!')); persist(); },
  efterBorta() {},
  // Startpaketet (G2): en gång, efter en framgång i parken (ny art eller ny nivå), tidigast tredje sessionen, i 72
  // timmar. Aldrig på startskärmen; under tiden har Butik ett märke med hur länge det gäller.
  kollaStart() {
    if (G.scen !== 'spel' || !styr.startpaket || owns('starter') || owns('allt') || save.offered.starter || save.sessions < 3 || !(save.stat.rop > 0)) return;
    save.offered.starter = Date.now(); persist();
    G.visaSnart('erbjudande');
  },
  startAktiv: () => !owns('starter') && !!save.offered.starter && Date.now() < save.offered.starter + 72 * 3600e3,
  startKvar() {
    if (!G.startAktiv()) return null;
    const m = Math.max(1, Math.ceil((save.offered.starter + 72 * 3600e3 - Date.now()) / 60000));
    return m >= 60 ? Math.floor(m / 60) + ' h' : m + ' min';   // h och min förstås på alla spelets språk
  },
  async dela(kod) {
    const s = kod ? t('Bygg ett zoo med mig i Pixel Zoo! Min vänkod: {0}', kod) : t('Jag bygger ett eget zoo i Pixel Zoo – kom och titta! Nivå {0}, {1} arter.', save.lvl, Object.keys(save.kand).length);
    window.__pz.delat = `${s} https://apps.apple.com/app/id${APP_STORE_ID}`;
    const r = window.flerspel8 ? await window.flerspel8.dela({ id: APP_STORE_ID, text: s, titel: 'Pixel Zoo' }) : 'avbruten';
    if (r === 'kopierad') G.toast(t('Kopierat!'));
    G.st8Once(kod ? 'van_inbjudan' : 'delat');
  },
  deepLink(o) {
    G.goto('spel');
    if (o === 'gava') G.menus.visa('gava');
    else if (o === 'vanner') G.menus.visa('vanner');
    else if (o === 'agg') G.menus.visa('klackeri');
    else if (o === 'rop') G.menus.visa('ljudtorn');
    else if (o === 'vinter' && vinterAktiv()) G.menus.visa('vinter');   // In-App Event «Vinterzoo» (p7)
  },
  // besök en väns zoo: vännens park ersätter vår egen tills man trycker Hem
  async besok(kod) {
    if (G.scen === 'besok') return;
    const r = await besok(kod);
    if (!r.ok) { if (r.fel !== 'upptagen') G.toast(r.fel === 'ingen_park' ? t('Vännen har inte sparat sitt zoo än.') : t('Ingen kontakt med servern just nu.')); return; }
    besokCam = { x: cam.x, y: cam.y, z: cam.z, fore: G.scen };
    G.menus.stang(); G.scen = 'besok'; valjVerktyg('titta');
    centrera(GRIND.x + 1, GRIND.y - 8);
    G.st8Once('forsta_besok');
  },
  besokHem() {
    if (G.scen !== 'besok') return;
    hem(); G.scen = 'spel';
    if (besokCam) { cam.x = besokCam.x; cam.y = besokCam.y; cam.z = besokCam.z; klamp(); besokCam = null; }
  },
  async besokGilla() {
    const r = await gilla();
    if (r.ok && r.ny) { play('belonning'); G.toast(t('Du gillade zoot! +{0} mynt', GILLA_KR)); }
    else if (!r.ok && r.fel) G.toast(t('Ingen kontakt med servern just nu.'));
  },
};
let besokCam = null;
// vänner har gillat vårt zoo: mynten kommer när servern berättar det (vid start och när appen kommer fram)
vidGillad((n) => { save.kr += n * GILLA_KR; persist(); play('belonning'); G.toast(t('Vänner gillade ditt zoo! +{0} mynt', n * GILLA_KR)); });
window.__pz = Object.assign(window.__pz || {}, { G, save, ui, rt, cam, guide, verktyg, L, fx });
G.menus = makeMenus(G);
bindGame(G);

// spelets händelser från simuleringen
rt.hand.ljud = (n) => play(n);
rt.hand.toast = (s) => { if (verktyg.typ === 'inh' && verktyg.fel === t(s)) return; G.toast(t(s)); };   // ritfelet står redan i verktygsraden
rt.hand.onArt = (art, kalla, ny) => {
  save.stat.djur = (save.stat.djur || 0) + 1;
  if (kalla === 'rop') { save.stat.rop = (save.stat.rop || 0) + 1; if (save.stat.rop === 1) st8('forsta_vinst'); }
  if (ny) { G.st8Once('art_' + art); const n = Object.keys(save.kand).length; if (n === 5 || n === 10 || n === 20) G.st8Once('arter_' + n); }
  play('djur_kommer', { delay: 0.2 });
  // i parken: ljudvågor från tornet (lockrop) och djuret går in genom grinden till «väntar», när rutorna är stängda
  if (kalla === 'rop') nyFx({ typ: 'vag', vanta: true });
  nyFx({ typ: 'in', art, vanta: true });
  G.visaSnart('nytt', { art, ny, kalla });
  // sista arten i en samling: guldstatyn och bonusen
  if (ny) { const gr = gruppAv(ART[art]); if (samlad(gr)) { G.visaSnart('samlad', gr); G.st8Once('samlad_' + gr); } }
  if (ny && ART[art].rar >= 2) happyMoment('art', save.days.length);
};
rt.hand.onAgg = (art, kalla) => { play('agg_spricker'); G.toast(kalla === 'avel' ? t('Ett ägg! Det ligger i Kläckeriet.') : t('Ägget ligger i Kläckeriet.')); save.dag.agg = (save.dag.agg || 0) + 1; };
rt.hand.onKlack = () => {};
rt.hand.onNiva = (n) => { play('nivaupp'); G.st8Once('niva_' + n); G.visaSnart('niva', n); };
rt.hand.onUnge = (e) => { G.toast(t('En unge föddes hos {0}!', t(ART[e.art].namn))); play('djur_' + e.art, { reserv: 'belonning' }); };
rt.hand.onSale = () => {};

resize();
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 200));

// ---------- startskärmen ----------
let startT = 0;
function ritaStart(g, dt) {
  startT += dt; rt.popObj?.clear(); rt.popInh?.clear();   // byggeffekterna hör till spelet: här står allt på plats
  cam.x += dt * 6; if (cam.x > 40 * T - cam.vw + 30) cam.x = -30;
  ritaVarld(g, { ...cam, x: Math.round(cam.x * cam.z) / cam.z, y: Math.round(cam.y * cam.z) / cam.z }, cam.z, {});   // hela skärmpixlar: annars syns skarvar
  g.setTransform(ui.S, 0, 0, ui.S, 0, ui.OY);
  dim(g, 0.25);
  const cx = ui.W >> 1;
  // loggan
  const lo = spr('app', 'logga', 0), z = 1;
  const ly = Math.round(ui.H * 0.16 + Math.sin(startT * 1.4) * 2);
  g.drawImage(lo.c, Math.round(cx - (lo.w * z) / 2), ly, lo.w * z, lo.h * z);
  // paraden går på en egen gång under loggan, inte genom parkens inhägnader
  const by = ly + lo.h * z + 30;
  ritaVag(g, 0, by + 4, ui.W, -startT * 18);
  const arter = ['kanin', 'zebra', 'pingvin', 'lejon', 'elefant', 'flamingo'];
  arter.forEach((a, i) => {
    const s = spr('djur', a, gangRuta(startT * 8 + i)), x = Math.round(((startT * 18 + (i * (ui.W + 80)) / arter.length) % (ui.W + 80)) - 40);
    g.fillStyle = 'rgba(42,28,30,.25)'; g.fillRect(x + 2, by + 17, s.w - 4, 2);
    blit(g, s, x, by - s.h + 18);
  });
  // knappar: Spela och fem ikoner med text under; Butik har ett märke med Startpaketets tid medan det gäller
  const bw = 150, bx = cx - bw / 2, y0 = by + 34;
  button(g, bx, y0, bw, 32, t('Spela'), () => { G.goto('spel'); }, { color: 'gron', icon: 'spela', font: 'big' });
  const ik = [
    ['gava', t('Gåva'), () => { G.goto('spel'); G.menus.visa('gava'); }, giftReady()],
    ['butik', t('Butik'), () => G.menus.visa('butik', 'start'), false],
    ['vanner', t('Vänner'), () => G.menus.visa('vanner'), false],
    ['flerspel', t('Fler spel'), () => G.menus.visa('fler'), false],
    ['kugghjul', t('Meny'), () => G.menus.visa('meny'), false],
  ];
  const cw = Math.min(40, Math.floor((ui.W - ui.safeL - ui.safeR - 4) / ik.length)), x0 = cx - (ik.length * cw) / 2;
  ik.forEach(([n, lab, f, dot], i) => {
    const bx2 = Math.round(x0 + i * cw + (cw - 24) / 2);
    iconButton(g, bx2, y0 + 42, n, f, { dot, label: fit(lab, cw - 2, 'small'), color: n === 'butik' ? 'orange' : 'gradde', badge: n === 'butik' ? G.startKvar() : null, badgeColor: C.gold, badgeInk: C.ink });
    L['start_' + n] = [bx2, y0 + 42, 24, 24];
  });
  text(g, `v${VERSION}`, ui.W - ui.safeR - 4, ui.H - 10, { font: 'small', align: 'right', color: C.cream, outline: C.ink });
}

// en ledig plats för Ljudtornet intill en gång, så nära entrén som möjligt (guiden pekar dit). Rutan som pekas på är
// den man trycker på: tornet hamnar med den rutan som nedre mitt (game.js tryck).
let tpCache = null, tpT = 0;
function tornPlats() {
  if (performance.now() - tpT < 1000 && tpCache !== undefined) return tpCache;
  tpT = performance.now();
  const b = BYGG.ljudtorn; let bast = null, bd = 1e9;
  for (let ty = 1; ty < 28; ty++) for (let tx = 1; tx < 40; tx++) {
    const ox = tx - (b.tw >> 1), oy = ty - (b.th - 1);
    if (kanObj('ljudtorn', ox, oy)) continue;
    if (!G.nåbar({ typ: 'ljudtorn', x: ox, y: oy })) continue;
    const d = Math.hypot(tx - GRIND.x - 1, ty - GRIND.y);
    if (d < bd) { bd = d; bast = [tx, ty]; }
  }
  tpCache = bast; return bast;
}
G.tornPlats = tornPlats;

// ---------- rita ----------
let last = performance.now(), sorlT = 0, dagT = 0;
const sett = new Set();
function frame(now) {
  try { ritaRuta(now); } catch (e) { const m = String(e?.stack || e); if (!sett.has(m)) { sett.add(m); console.error(m); } try { ctx.restore(); } catch { /* ok */ } }
  requestAnimationFrame(frame);
}
function ritaRuta(now) {
  const dt = window.__pz.frys ? 0 : Math.min(0.1, (now - last) / 1000); last = now;   // frys: testerna stoppar klockan för stillbilder
  ui.t += dt;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#4c8a36'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  ui.ctx = ctx; ui.begin(); ui.markScrolls();
  const paus = G.menus.oppen === 'meny';
  if (!paus) { if (G.scen === 'besok') visningTick(dt); else tick(dt); }
  if (window.__pz.bild) { klamp(); ritaVarld(ctx, cam, cam.z, {}); ritaFx(ctx, cam, dt, 'park', false, L); }   // bara parken (händelse- och butiksbilder)
  else if (G.scen === 'start') { ritaStart(ctx, dt); G.menus.draw(ctx, dt); } else if (G.scen === 'besok') {
    klamp();
    ritaVarld(ctx, cam, cam.z, {});
    ritaFx(ctx, cam, dt, 'park', paus, L);
    ctx.setTransform(ui.S, 0, 0, ui.S, 0, ui.OY || 0);
    ritaBesokHud(ctx, { hemKnapp: () => G.besokHem(), gillaKnapp: () => G.besokGilla() });
    G.menus.draw(ctx, dt);
  } else {
    ritaSpel(ctx, dt);
    const [gx, gy] = tillUi(GRIND.x + 1, GRIND.y);
    // guidens mål: inhägnaden där kaninerna bor (annars den första tomma) och en plats för Ljudtornet
    const e0 = save.inh.find((e) => e.art === 'kanin' && e.djur.length < kapacitet(e)) || save.inh.find((e) => !e.djur.length) || save.inh[0];
    G.menus.draw(ctx, dt);
    const tp = guide.aktiv() === 'torn' ? tornPlats() : null;
    guide.rita(ctx, L, G, { verktyg: verktyg.typ, grind: [gx, gy], inh: e0 ? tillUi(e0.x + (e0.w >> 1), e0.y + (e0.h >> 1)) : [ui.W / 2, ui.H / 2], torn: tp ? tillUi(tp[0], tp[1]) : null });
  }
  if (!G.menus.oppen && ko.length && G.scen !== 'besok') { const [n, a] = ko.shift(); G.menus.visa(n, a); }
  if (G.flash) {
    G.flash.life -= dt;
    if (G.flash.life <= 0) G.flash = null;
    else { const w0 = Math.min(ui.W - 16, tw(G.flash.s) + 16); nine(ctx, 'mork', (ui.W - w0) >> 1, ui.H - 80, w0, 17); text(ctx, fit(G.flash.s, w0 - 8), ui.W >> 1, ui.H - 75, { align: 'center', color: C.cream }); }
  }
  // parkens sorl och dagens räkning till vännerna
  sorlT -= dt; if (sorlT <= 0) { sorlT = 1; loop('zoo', G.scen === 'spel' ? Math.min(1, rt.besok.length / 30) : 0.3); }
  dagT -= dt; if (dagT <= 0) { dagT = 120; const d = Math.floor((Date.now() - Date.UTC(2026, 11, 1)) / 864e5); if ((save.dag.besok || 0) >= 5) sendDaily(d, save.dag.besok, save.lvl, Math.round(rt.betyg)).catch(() => {}); if (G.scen === 'spel') laddaUpp().catch(() => {}); }
}

// ---------- inmatning ----------
// ett finger: knappar, panorera (titta) eller bygga (gång, inhägnad, riv). Två fingrar: panorera och nypa.
const pts = new Map();
let nyp = null;
const toUi = (e) => [Math.floor((e.clientX * dpr) / ui.S), Math.floor((e.clientY * dpr - ui.OY) / ui.S)];
const bygger = () => ['gang', 'inh', 'riv'].includes(verktyg.typ);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerdown', (e) => {
  unlockAudio();
  canvas.setPointerCapture?.(e.pointerId);
  const [x, y] = toUi(e);
  const p = { x, y, sx: x, sy: y, lx: x, ly: y };
  pts.set(e.pointerId, p);
  if (pts.size === 2) {
    // andra fingret: avbryt pågående byggdrag och börja nypa
    for (const q of pts.values()) { if (q.bygg) { verktyg.drag = null; q.bygg = false; } q.ui = false; q.pan = true; }
    const [a, b] = [...pts.values()];
    nyp = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, acc: 0 };
    return;
  }
  if (pts.size > 2) return;
  const r = ui.pointerDown(x, y);
  p.ui = !!r;
  p.scroll = ui.scrollAt(x, y);
  if (p.scroll) p.sy0 = p.scroll.y;
  if (r) return;
  const o = G.menus.oppen;
  if (o && !LOS.has(o.split(':')[0])) { p.ui = true; p.utanfor = !MODAL_TVINGAD.has(o); return; }
  if (G.scen === 'besok') { p.pan = true; return; }
  if (G.scen !== 'spel') { p.ui = true; return; }
  if (e.button === 2 || e.button === 1) { p.pan = true; return; }
  if (verktyg.typ === 'obj') { const [tx, ty] = tillRutaUi(x, y); verktyg.hover = [tx, ty]; }
  if (bygger() && pekNed(x, y)) { p.bygg = true; if (o) G.menus.stang(); return; }
  p.pan = true;
});
const tillRutaUi = (px, py) => { const wx = cam.x + (px * ui.S) / cam.z, wy = cam.y + (py * ui.S + ui.OY) / cam.z; return [Math.floor(wx / T), Math.floor(wy / T)]; };
canvas.addEventListener('pointermove', (e) => {
  const [x, y] = toUi(e);
  if (!pts.size && verktyg.typ === 'obj' && e.pointerType === 'mouse') { verktyg.hover = tillRutaUi(x, y); return; }
  const p = pts.get(e.pointerId); if (!p) return;
  p.x = x; p.y = y;
  if (nyp && pts.size === 2) {
    const [a, b] = [...pts.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    cam.x -= ((mx - nyp.mx) * ui.S) / cam.z; cam.y -= ((my - nyp.my) * ui.S) / cam.z; klamp();
    nyp.acc += d - nyp.d; nyp.d = d; nyp.mx = mx; nyp.my = my;
    if (Math.abs(nyp.acc) > 40) { zooma(Math.sign(nyp.acc), mx, my); nyp.acc = 0; }
    return;
  }
  if (p.scroll) { if (Math.abs(y - p.sy) > 3) p.scrolled = true; if (p.scrolled) p.scroll.y = Math.max(0, Math.min(p.scroll.max, p.sy0 - (y - p.sy))); return; }
  if (p.bygg) { pekFlytt(x, y); return; }
  if (p.pan) {
    cam.x -= ((x - p.lx) * ui.S) / cam.z; cam.y -= ((y - p.ly) * ui.S) / cam.z; klamp();
    if (verktyg.typ === 'obj') verktyg.hover = tillRutaUi(x, y);
  }
  p.lx = x; p.ly = y;
});
function up(e) {
  const p = pts.get(e.pointerId); if (!p) return;
  pts.delete(e.pointerId);
  if (pts.size < 2) nyp = pts.size ? { ...nyp, d: 0 } : null;
  if (nyp && pts.size === 1) nyp = null;
  const [x, y] = toUi(e);
  const moved = Math.abs(x - p.sx) + Math.abs(y - p.sy) > 6;
  if (p.scroll && p.scrolled) { ui.pointerDown(-1, -1); return; }
  if (p.bygg) { pekUpp(); ui.pointerDown(-1, -1); return; }
  if (p.ui) {
    if (!moved) { if (p.utanfor) G.menus.stang(); else ui.tap(p.sx, p.sy); }
    ui.pointerDown(-1, -1); return;
  }
  ui.pointerDown(-1, -1);
  if (p.pan && !moved && pts.size === 0 && G.scen === 'spel') {
    const o = G.menus.oppen;
    if (o && LOS.has(o.split(':')[0])) G.menus.stang();
    tryck(x, y);
  }
}
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', (e) => { const p = pts.get(e.pointerId); pts.delete(e.pointerId); if (p?.bygg) verktyg.drag = null; nyp = null; ui.pointerDown(-1, -1); });
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const [x, y] = toUi(e), s = ui.scrollAt(x, y);
  if (s) { s.y = Math.max(0, Math.min(s.max, s.y + e.deltaY * 0.3)); return; }
  if (G.scen === 'spel' || G.scen === 'besok') zooma(e.deltaY < 0 ? 1 : -1, x, y);
}, { passive: false });
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (G.scen === 'besok' && !G.menus.oppen) G.besokHem(); else if (G.menus.oppen) G.menus.stang(); else if (verktyg.typ !== 'titta') valjVerktyg('titta'); else G.menus.visa('meny'); }
});

// ---------- appen kommer fram / går undan ----------
function sessionTick() {
  const now = Date.now();
  if (!save.sistSedd || now - save.sistSedd > 30 * 60000) { save.sessions = (save.sessions | 0) + 1; if (save.sessions === 3) G.st8Once('session_3'); }
  // inkomsten medan man var borta (hälften av vanlig takt, högst 8 timmar), när man varit borta minst 5 minuter
  const borta = save.sistSedd ? (now - save.sistSedd) / 60000 : 0;
  if (borta >= 5 && inkomstPerMin() > 0) {
    const min = Math.min(480, Math.floor(borta)), kr = Math.round(inkomstPerMin() * min * 0.5);
    if (kr > 0) G.visaSnart('borta', { kr, min });
  }
  save.sistSedd = now; persist();
  uppdragIdag();
  hello().catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { save.sistSedd = Date.now(); persist(); } else sessionTick(); });
window.addEventListener('pagehide', () => { save.sistSedd = Date.now(); persist(); });
setInterval(() => { save.sistSedd = Date.now(); persist(); }, 15000);
// speldagar (betygsfrågan kräver några)
{ const d = new Date(), k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; if (!save.days.includes(k)) { save.days.push(k); if (save.days.length > 90) save.days.shift(); persist(); } }
if (!save.firstAt) { save.firstAt = Date.now(); persist(); }

// ---------- start ----------
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); } catch { /* ingen statistik */ }
startStyr();
startNotify(G);
startGameCenter(G);
// ?open=vinter (In-App Event i App Store) och andra djuplänkar från webben
try { const o = new URLSearchParams(location.search).get('open'); if (o) setTimeout(() => G.deepLink(o), 800); } catch { /* ingen URL */ }
startShop((k) => { if (k) G.efterKop(k); });

Promise.all([laddaTypsnitt(), laddaGrafik()]).then(() => {
  const forsta = isNew || !save.mark;
  startSim();
  if (forsta) {
    // första starten: två kaniner från zooföreningen väntar, och guiden börjar direkt i parken
    save.vantar = [{ art: 'kanin', fodd: Date.now() }, { art: 'kanin', fodd: Date.now() }];
    save.kand.kanin = 2; persist();
  }
  centrera(GRIND.x + 1, GRIND.y - 5);
  G.goto(forsta || guide.aktiv() ? 'spel' : 'start');
  sessionTick();
  requestAnimationFrame((n) => { last = n; frame(n); });
  window.__pz.ready = true;
});
