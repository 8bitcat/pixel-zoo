// Rutorna ovanpå parken: byggpaletten, inhägnaden, Ljudtornet (lockropen), Kläckeriet, Djurboken, väntande djur,
// uppdragen, nivåbanan, dagens gåva, butiken, menyn, inställningar, vänner, Fler spel och belöningsrutorna.
// Allt ritas i zooets eget formspråk (pergament, träband, lövknappar) och nås med högst två tryck.
import { ui, C, text, tw, button, iconButton, nine, panel, bar, icon, fit, para, paraH, dim, fmtTid, prick, lineH } from './ui.js';
import { spr, egen, blit, A, gangRuta } from './gfx.js';
import { save, persist, resetSave } from './state.js';
import { rt, kapacitet, trivsel, klackeri, klackPl, klack, laggAgg, nyttDjur, anstall, sagUpp, LON, skotareBehov, inkomstPerMin, riv, kanSatta, geXp } from './sim.js';
import { ZONER, zonFor } from './data.js';
import { ART, ARTER, RAR, MARK, MARKER, BYGG, MENY_BYGG, FAMILJ, FAMILJER, xpFor, MAXLVL, upplast, biljett, UPPDRAG, PRIS } from './data.js';
import { hoppGratis, tagHopp, nivaKort, uppdragGava } from './balans.js';
import { t, tal, kort, LANG, LANGS, setLang, DEC } from './i18n.js';
import { styr } from './styr.js';
import { play, setMuted, isMuted, setMusicOff, isMusicOff, tonSpela } from './sound.js';
import { CARDS, gv, giftReady, claim, streakNow, nyttAgg } from './gavor.js';
import { PRODUCTS, ORDER, owns, butiksOrdning } from './kop.js';
import { buy, restore, priceText, canBuy } from './shop.js';
// Dekorpaketet (p8) syns först när App Store har svarat med priset (köpet godkänt), eller när det redan är köpt
const dekorSyns = () => owns('dekorpaket') || !!priceText('dekorpaket');
import { vinterAktiv, vinter, VUPP, vuppN, vuppKlar, dagarKvar, isbjornLvl } from './vinter.js';
import { GRUPPER, gruppArter, gruppNamn, antalKand, samlad, BONUS } from './samling.js';
import { ladda, ladMax, nastaLaddning, prova, skicka, odds, familjOppen, familjLvl, inlart, facit, TONER, LANGD, aggPris, kopAgg, nyArtOm, nastaAgg, saknadeAgg, dagensSpar } from './rop.js';
import { valjVerktyg, verktyg, centrera, malText, L } from './game.js';
import { notisOn, setNotis, notisAvailable, askOnce, declineAsk } from './notify.js';
import { V, nameText, addFriend, removeFriend, loadFriends } from './vanner.js';
import { laddaFler, flerLista, fler } from './more.js';
import { VERSION, APP_STORE_ID } from './config.js';

let G = null;
// vad kort kostar i pengar, med App Stores eget pris (tomt tills det har svarat)
const kortPris = () => { const p = priceText('ropspaket'); return p ? t('10 kort i butiken: {0}', p) : ''; };
const artPris = (a) => Math.round(RAR[a.rar].pris * styr.artPris);   // G4: faktorn från servern
const M = { oppen: null, arg: null, stack: [], t: 0, msg: null, msgT: 0 };
// en ruta som lagts ovanpå en annan (nytt djur över Ljudtornet/Kläckeriet) stängs tillbaka till den undre
const close = () => {
  const under = M.stack.pop();
  if (under) { M.oppen = under.oppen; M.arg = under.arg; return; }
  M.oppen = null; M.arg = null; G.guideDone?.('stang');
};
// en matbit i 2×: grönt blad (växtätare), köttbit eller fisk, med kontur
const MATBIT = {
  vaxt: ['.........dd.', '.....lllldd.', '...lllllgd..', '..llllgldg..', '.lllglldggg.', '.llglddgggg.', '.lglldggggd.', '.gllddggggd.', '.gddggggdd..', 'ddggggddd...', 'd.dddd......'],
  kott: ['.........ww.', '........wwww', '...lllr..www', '..llrrrrww..', '.lrrRRrrrw..', '.lrRppRrrd..', '.rrRppRrrd..', '.rrrRRrrdd..', '..rrrrrdd...', '...ddddd....'],
  fisk: ['....bbbb....', '..lbbbbbb..b', '.lllbbbbbbbb', 'lwilbBbbbbbb', 'lillbBbbbbB.', '.sllbbbbbbBB', '..sssssss..B', '....ssss....'],
};
const MATFARG = { vaxt: { l: 0xb4e060, g: 0x74b444, d: 0x3c7c34 }, kott: { w: 0xfff2e0, l: 0xf4907c, r: 0xd4504c, R: 0xf0b0a0, p: 0xfff2e0, d: 0x943048 }, fisk: { b: 0x5490d8, B: 0x3464a8, l: 0x9cccf8, w: 0xffffff, i: 0x2a1c1e, s: 0xdcecf4 } };
function matbit(g, mat, x, y) {
  const k = MATBIT[mat] ? mat : 'vaxt', R = MATBIT[k], s = egen('mat:' + k, 14, 13, (P) => { R.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = MATFARG[k][r[i]]; if (c != null) P.px(i + 1, j + 1, c); } }); }, true);
  blit(g, s, x, y - 1);
}
const SHOW_VILA = 15 * 60000;
const HAVSSHOW = ['pingvin', 'sal', 'sjolejon', 'delfin'];   // matningsshowen: en gång per kvart och hägn
const stangAlla = () => { M.stack.length = 0; close(); };
const OVANPA = new Set(['ljudtorn', 'klackeri']);   // rutor där resultatet (nytt djur) visas direkt ovanpå
const say = (s) => { M.msg = s; M.msgT = 2.6; };
const PW = (max = 340) => Math.min(ui.W - ui.safeL - ui.safeR - 16, max);
const PH = (max = 210) => Math.min(ui.H - 20, max);
const center = (w, h) => [Math.round(ui.safeL + (ui.W - ui.safeL - ui.safeR - w) / 2), Math.round((ui.H - h) / 2 + 4)];
const openUrl = (u) => { try { window.open(u, '_blank'); } catch { /* ok */ } };
const RarBand = (g, r, x, y, w) => { const R = RAR[r]; g.fillStyle = R.farg; g.fillRect(x, y, w, 9); g.fillStyle = R.ljus; g.fillRect(x, y, w, 1); text(g, t(R.namn), x + w / 2, y + 2, { font: 'small', align: 'center', color: C.cream, outline: C.ink }); };
// ett djur i en ruta (klippt, centrerat, fötterna mot nederkanten), skala heltal. z = 'auto' väljer den största
// heltalsskalan som ryms (högst max), så att djuren syns ordentligt utan att pixlarna blir olika stora
function djurRuta(g, art, x, y, w, h, z = 1, f = 0, dold = false, max = 3) {
  const s = spr('djur', art, f);
  if (z === 'auto') z = Math.max(1, Math.min(max, Math.floor((w - 4) / s.w), Math.floor((h - 3) / s.h)));
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const sx = Math.round(x + w / 2 - (s.w * z) / 2), sy = Math.round(y + h - 2 - s.h * z);
  if (dold) g.filter = 'brightness(0.15) sepia(1) hue-rotate(300deg)';
  if (z === 1) blit(g, s, sx, sy); else g.drawImage(s.c, sx, sy, s.w * z, s.h * z);
  g.restore();
}
// en byggnad i en ruta i 1× (aldrig halvskalad): klipps till rutan; höga motiv visar överdelen
function byggRuta(g, id, x, y, w, h) {
  const s = spr('bygg', id, 0);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  blit(g, s, Math.round(x + w / 2 - s.w / 2), s.h <= h ? y + h - s.h : y);
  g.restore();
}
const dagNr = () => Math.floor((Date.now() - Date.UTC(2026, 11, 1)) / 864e5);
// ett namn på högst två rader: ord bryts vid mellanslag, ett långt sammansatt ord vid en känd efterled (kiosk, bod …)
const EFTERLED = ['kiosk', 'rabatt', 'bod', 'tunna', 'båge', 'stack', 'träd', 'flak', 'torn', 'eri', 'et'];
function tvaRader(s, w) {
  if (tw(s, 'small') <= w) return [s];
  const ord = s.split(' ');
  if (ord.length > 1) {
    let a = ord[0], i = 1;
    while (i < ord.length && tw(a + ' ' + ord[i], 'small') <= w) a += ' ' + ord[i++];
    return [fit(a, w, 'small'), fit(ord.slice(i).join(' '), w, 'small')];
  }
  const low = s.toLowerCase();
  for (const e of EFTERLED) if (low.endsWith(e) && s.length - e.length >= 3 && tw(s.slice(0, -e.length) + '-', 'small') <= w) return [s.slice(0, -e.length) + '-', s.slice(-e.length)];
  let k = s.length - 3; while (k > 2 && tw(s.slice(0, k) + '-', 'small') > w) k--;   // minst tre bokstäver på andra raden
  return [s.slice(0, k) + '-', fit(s.slice(k), w, 'small')];
}
// en lista som fortsätter visar en liten pil nedtill (och upptill när man scrollat ner)
function merMarke(g, s) {
  const cx = Math.round(s.x + s.w / 2), b = Math.round(Math.abs(Math.sin(ui.t * 3)) * 2);
  const pilen = (y, ner) => { g.fillStyle = C.ink; for (let i = 0; i < 5; i++) g.fillRect(cx - 5 + i, ner ? y + i : y + 4 - i, 11 - 2 * i, 1); g.fillStyle = C.gold; for (let i = 0; i < 3; i++) g.fillRect(cx - 3 + i, ner ? y + i : y + 4 - i, 7 - 2 * i, 1); };
  if (s.y < s.max - 2) { g.fillStyle = 'rgba(255,248,236,.85)'; g.fillRect(s.x, s.y0 + s.h - 8, s.w, 8); pilen(s.y0 + s.h - 7 + b, true); }
  if (s.y > 2) pilen(s.y0 + 1 - b, false);
}
// Ljudtornets svar: grön = rätt ton på rätt plats, gul = tonen finns på en annan plats, grå = finns inte
const SVAR = { g: '#4c8a36', y: '#d8a030', '-': '#8a8278' };
const PIX = { g: ['....#', '...#.', '#.#..', '.#...'], y: ['.#...', '#.#.#', '...#.'], '-': ['#.#', '.#.', '#.#'] };
function merke(g, x, y, fb) {
  const m = PIX[fb] || PIX['-'];
  g.fillStyle = C.cream;
  m.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') g.fillRect(x + i, y + j, 1, 1); });
}
// pil bakåt (ta bort en ton): inte samma röda X som Stäng
function bakpil(g, x, y) {
  g.fillStyle = C.ink;
  g.fillRect(x + 3, y + 2, 8, 2);
  for (let i = 0; i < 3; i++) g.fillRect(x + i, y + 2 - i, 1, 2 + 2 * i);
}

// ---------- dagens uppdrag ----------
export function uppdragIdag() {
  const dk = new Date().toDateString();
  if (save.dag.k !== dk) { save.dag = { k: dk }; }
  if (!save.uppdrag || save.uppdrag.dag !== dk) {
    let h = 0; for (const c of dk) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const val = UPPDRAG.map((u, i) => [u, (h >> (i * 3)) % 97]).sort((a, b) => a[1] - b[1]).slice(0, 3);
    const steg = Math.min(2, Math.floor(save.lvl / 5));
    save.uppdrag = { dag: dk, lista: val.map(([u], i) => ({ typ: u.typ, mal: u.mal[Math.min(2, steg + (i === 2 ? 1 : 0))], kr: u.kr[Math.min(2, steg + (i === 2 ? 1 : 0))], tagen: false })) };
    persist();
  }
  return save.uppdrag.lista;
}
export function uppdragN(u) {
  if (u.typ === 'glad') return save.inh.filter((e) => e.djur.length && trivsel(e).v >= 0.7).length;
  return save.dag[u.typ] || 0;
}
export const uppdragKlart = () => uppdragIdag().some((u) => !u.tagen && uppdragN(u) >= u.mal);

// ---------- ritning per ruta ----------
// nivårutans knapp till det nya: ny mark → rita en inhägnad, ny byggnad → placera den, ny art → Ljudtornet/Kläckeriet
function nivaVidare(u) {
  const m = u.find((q) => q.typ === 'mark'), b = u.find((q) => q.typ === 'bygg' && !BYGG[q.id].unik), a = u.find((q) => q.typ === 'art'), k = u.find((q) => q.typ === 'klack');
  if (m) return { s: t('Bygg {0}', t(MARK[m.id].namn)), gor: () => valjVerktyg('inh', { mark: m.id }) };
  if (b) return { s: t('Bygg {0}', t(BYGG[b.id].namn)), gor: () => valjVerktyg('obj', { obj: b.id }) };
  if (a) return ART[a.id].via === 'agg' ? { s: t('Kläckeriet'), gor: () => G.menus.visa('klackeri') } : { s: t('Ljudtornet'), gor: () => G.menus.visa('ljudtorn') };
  if (k) return { s: t('Kläckeriet'), gor: () => G.menus.visa('klackeri') };
  return null;
}
// konfetti de första tre sekunderna: små fyrkanter i parkens färger som faller och vajar (räknas fram ur tiden, inget tillstånd)
const KONF = ['#e8604c', '#f6d050', '#86c04a', '#5a90dc', '#f09838', '#c88ae0'];
function konfetti(g, e) {
  if (e > 3) return;
  for (let i = 0; i < 46; i++) {
    const h1 = ((i * 9301 + 49297) % 233280) / 233280, h2 = ((i * 4253 + 1) % 977) / 977;
    const x = Math.round(h1 * ui.W + Math.sin(e * 4 + i) * 4), y = Math.round(-10 - h2 * 60 + e * (70 + h2 * 60));
    if (y > ui.H) continue;
    g.fillStyle = KONF[i % KONF.length]; g.fillRect(x, y, 2, (i + Math.floor(e * 8)) % 3 ? 2 : 1);
  }
}
// ett ägg som kläcks, ritat i 2× med fötterna (äggets botten) på y. t = sekunder sedan trycket.
function aggKlacks(g, art, cx, y, t0) {
  const s = spr('agg', art, 1), w = s.w * 2, h = s.h * 2, x = Math.round(cx - w / 2);
  const skak = t0 < 0.75 ? Math.round(Math.sin(t0 * 40) * (t0 < 0.25 ? 1 : 2)) : 0;
  const steg = t0 < 0.25 ? 1 : t0 < 0.5 ? 2 : 3;
  if (t0 < 0.75) {
    g.drawImage(s.c, x + skak, y - h, w, h);
    // en sicksackspricka som växer över ägget för varje steg (2×2-bildpunkter)
    const bx = s.w, my = Math.round(s.h * 0.45), n = Math.round(bx * steg / 3);
    for (let i = 1; i < n && i < bx - 1; i++) {
      const py = my + (i % 2 ? -1 : 0);
      g.fillStyle = '#2a1c1e'; g.fillRect(x + skak + i * 2, y - h + py * 2, 2, 2);
      g.fillStyle = '#fff8ec'; g.fillRect(x + skak + i * 2, y - h + py * 2 + 2, 2, 2);
    }
    return;
  }
  // toppen lyfter och faller åt sidan, botten står kvar, djuret hoppar upp
  const u = Math.min(1, (t0 - 0.75) / 0.4), lyft = Math.round(u * 12), sida = Math.round(u * 14);
  const delY = Math.round(h * 0.45);
  g.save(); g.beginPath(); g.rect(x - 8, y - h - 16, w + 32, delY + 16); g.clip(); g.drawImage(s.c, x + sida, y - h - lyft, w, h); g.restore();
  const d = spr('djur', art, gangRuta(t0 * 10)), hopp = Math.round(Math.sin(Math.min(1, u * 1.2) * Math.PI) * 10);
  blit(g, d, Math.round(cx - d.w / 2), y - d.h - Math.round(u * 4) - hopp);
  g.save(); g.beginPath(); g.rect(x - 2, y - h + delY, w + 4, h - delY); g.clip(); g.drawImage(s.c, x, y - h, w, h); g.restore();
}
const DRAW = {
  // byggpaletten (nederkant): kategori kiosk/tjanst/dekor, eller marktyperna (inh)
  bygg(g) {
    const kat = M.arg;
    // guldstatyerna syns först när samlingen är klar
    const lista = kat === 'inh' ? MARKER : (MENY_BYGG[kat] || []).filter((id) => (!BYGG[id].belo || samlad(BYGG[id].belo)) && (!BYGG[id].vinst || save.vinter?.gran) && (!BYGG[id].kop || dekorSyns()));
    const w = PW(240), cw = w >= 172 ? 48 : 42, ch = 60, per = Math.max(1, Math.floor((w - 10 + 3) / (cw + 3)));
    const rows = Math.ceil(lista.length / per), vis = Math.min(rows, 2);
    const h = vis * (ch + 3) + 22, x = Math.round((ui.W - w) / 2), y = ui.H - 44 - h;
    const p = panel(g, x, y, w, h, t(kat === 'inh' ? 'Inhägnad' : kat === 'kiosk' ? 'Kiosker' : kat === 'tjanst' ? 'Service' : 'Dekor'), close);
    const vh = vis * (ch + 3);
    const sc = ui.scroll('bygg' + kat, p.x, p.y, p.w, vh, rows * (ch + 3));
    const ox = p.x + Math.floor((p.w - (per * (cw + 3) - 3)) / 2);
    ui.clip(g, p.x - 2, p.y, p.w + 4, vh);
    lista.forEach((id, i) => {
      const cx = ox + (i % per) * (cw + 3), cy = p.y + Math.floor(i / per) * (ch + 3) - Math.round(sc.y);
      if (cy > p.y + vh || cy + ch < p.y) return;
      const las = kat === 'inh' ? MARK[id].lvl > save.lvl : BYGG[id].lvl > save.lvl;
      const unik = kat !== 'inh' && BYGG[id].unik && save.obj.some((o) => o.typ === id);
      const kopLas = kat !== 'inh' && !las && BYGG[id].kop && !owns(BYGG[id].kop);
      if (i === 0) L.palett0 = [cx, cy, cw, ch];
      nine(g, las ? 'lapp' : 'bubbla', cx, cy, cw, ch);
      if (kat === 'inh') {
        icon(g, MARK[id].ikon, cx + cw / 2 - 8, cy + 8);
        tvaRader(t(MARK[id].namn), cw - 4).forEach((r, j) => text(g, r, cx + cw / 2, cy + 29 + j * 8, { font: 'small', align: 'center' }));
        text(g, t('{0}/ruta', PRIS.mark + PRIS.staket), cx + cw / 2, cy + 48, { font: 'small', align: 'center', color: C.brown });
      } else {
        byggRuta(g, id, cx + 2, cy + 2, cw - 4, 32);
        tvaRader(t(BYGG[id].namn), cw - 4).forEach((r, j) => text(g, r, cx + cw / 2, cy + 35 + j * 8, { font: 'small', align: 'center' }));
        if (!unik) text(g, tal(BYGG[id].pris), cx + cw / 2, cy + 51, { font: 'small', align: 'center', color: save.kr >= BYGG[id].pris ? C.brown : C.red });
      }
      if (kopLas) { icon(g, 'butik', cx + cw - 15, cy + 1); }
      if (las || unik) { g.fillStyle = 'rgba(255,244,220,.6)'; g.fillRect(cx + 1, cy + 1, cw - 2, ch - 2); }
      if (las) { icon(g, 'las', cx + cw / 2 - 8, cy + 10); text(g, t('Nivå {0}', kat === 'inh' ? MARK[id].lvl : BYGG[id].lvl), cx + cw / 2, cy + 51, { font: 'small', align: 'center', color: C.red }); }
      if (unik) { icon(g, 'bock', cx + cw / 2 - 8, cy + 10); text(g, t('Byggd'), cx + cw / 2, cy + 51, { font: 'small', align: 'center', color: C.green2 }); }
      ui.hit(cx, cy, cw, ch, () => {
        if (las) { play('fel'); say(t('Låses upp på nivå {0}', kat === 'inh' ? MARK[id].lvl : BYGG[id].lvl)); return; }
        if (unik) { play('fel'); say(t('Det finns redan ett')); return; }
        if (kopLas) { say(t('Finns i Dekorpaketet')); G.menus.visa('butik', 'dekor'); return; }
        if (kat === 'inh') valjVerktyg('inh', { mark: id }); else valjVerktyg('obj', { obj: id });
        G.guideDone?.(kat === 'inh' ? 'mark' : 'obj:' + id);
        close();
      });
    });
    ui.unclip(g);
    merMarke(g, sc);
  },

  inh(g) {
    const e = M.arg;
    if (!save.inh.includes(e)) return close();
    const w = PW(240), a = e.art ? ART[e.art] : null, tv = trivsel(e);
    const h = a ? 236 : 170, [x, y] = center(w, h);   // knappraden överst delas med Matningsshow när det finns djur
    const p = panel(g, x, y, w, h, a ? t(a.namn) : t('Tom inhägnad'), close);
    // djuret överst
    nine(g, 'bubbla', p.x, p.y, p.w, 52);
    if (a) {
      djurRuta(g, e.art, p.x + 2, p.y + 2, 70, 48, 'auto', Math.floor(ui.t * 1.5) % 2, false, 2);
      RarBand(g, a.rar, p.x + 76, p.y + 4, p.w - 80);
      text(g, t('{0} av {1} djur', e.djur.length, kapacitet(e)), p.x + 76, p.y + 17, { font: 'small', color: C.ink });
      text(g, t('Trivsel'), p.x + 76, p.y + 29, { font: 'small', color: C.brown });
      bar(g, p.x + 76, p.y + 39, p.w - 80, tv.v, 7, tv.v >= 0.7 ? C.green : tv.v >= 0.4 ? C.gold : C.red);
    } else {
      icon(g, MARK[e.mark].ikon, p.x + 6, p.y + 6);
      text(g, t(MARK[e.mark].namn), p.x + 26, p.y + 9);
      text(g, t('{0} × {1} rutor', e.w - 2, e.h - 2), p.x + 26, p.y + 22, { font: 'small', color: C.brown });
    }
    let yy = p.y + 57;
    if (a) {
      const rader = [
        ['Mark', tv.mark, tv.mark >= 1 ? t('Rätt mark') : t('Vill ha {0}', t(MARK[a.mark].namn))],
        ['Utrymme', tv.rum, tv.rum >= 1 ? t('Gott om plats') : t('För trångt')],
        ['Flock', tv.flock, e.djur.length < a.flock[0] ? t('Vill vara minst {0}', a.flock[0]) : e.djur.length > a.flock[1] ? t('För många') : t('Bra flock')],
        ['Dekor', tv.dekor, tv.dekor >= 1 ? t('Trivs med dekoren') : t('Vill ha {0}', PASSA(e.mark))],
        ['Mat', tv.mat, tv.mat >= 1 ? t('Skötarna hinner med') : t('Anställ fler skötare')],
      ];
      rader.forEach(([n, v, s2], i) => {
        const ry = yy + i * 13;
        text(g, fit(t(n), 44, 'small'), p.x, ry + 1, { font: 'small', color: C.ink });
        bar(g, p.x + 46, ry, 26, v, 6, v >= 0.99 ? C.green : v >= 0.5 ? C.gold : C.red);
        text(g, fit(s2, p.w - 76, 'small'), p.x + 76, ry + 1, { font: 'small', color: C.brown });
      });
      yy += 68;
      if (e.djur.length >= 2) {
        const krav = RAR[a.rar].avel * 60;
        text(g, a.via === 'agg' ? t('Nästa ägg') : t('Nästa unge'), p.x, yy, { font: 'small', color: C.ink });
        if (tv.v >= 0.7 && (a.via === 'agg' || e.djur.length < kapacitet(e))) { bar(g, p.x + 46, yy - 1, p.w - 90, (e.avel || 0) / krav, 6, C.sky); text(g, fmtTid(krav - (e.avel || 0)), p.x + p.w, yy, { font: 'small', align: 'right', color: C.brown }); }
        else text(g, fit(tv.v < 0.7 ? t('Djuren måste trivas (70 %)') : t('Inhägnaden är full'), p.w - 46, 'small'), p.x + 46, yy, { font: 'small', color: C.red });
      } else text(g, fit(t('Två djur kan få {0}', a.via === 'agg' ? t('ägg') : t('ungar')), p.w, 'small'), p.x, yy, { font: 'small', color: C.brown });
      // zonen: aktiv (+½ stjärna) eller ett tips om grannar
      const z = zonFor(e.art);
      if (z) {
        const akt = rt.zon?.av?.get(e) === z;
        para(g, akt ? t('{0}: en halv stjärna extra i betyget', t(ZONER[z].namn)) : t('{0}: ett annat djur härifrån intill ger en halv stjärna extra', t(ZONER[z].namn)), p.x, yy + 13, p.w, { font: 'small', color: akt ? C.green2 : C.brown, lh: 9 });
      }
    } else {
      para(g, t('Sätt in ett djur som trivs på {0}. Varje art vill ha sin egen mark.', t(MARK[e.mark].namn)), p.x, yy, p.w, { font: 'small', color: C.ink });
      const passar = ARTER.filter((q) => q.mark === e.mark && q.lvl <= save.lvl);
      passar.slice(0, Math.floor(p.w / 30)).forEach((q, i) => djurRuta(g, q.id, p.x + i * 30, yy + 26, 28, 26, 1, 0, !save.kand[q.id]));
    }
    // knappar: två rader
    const by = p.y + p.h - 46, vantar = save.vantar.findIndex((d) => !kanSatta(e, d.art)), bw = (p.w - 4) >> 1;
    const show = a && e.djur.length, sw = show ? bw : p.w;
    button(g, p.x, by, sw, 22, fit(t('Sätt in djur'), sw - 22, 'small'), () => { if (vantar < 0) { say(save.vantar.length ? t('Inget väntande djur passar här') : t('Inga djur väntar. Spela ett lockrop!')); play('fel'); return; } valjVerktyg('satt', { satt: vantar }); close(); }, { color: vantar >= 0 ? 'gul' : 'gradde', icon: 'djur', font: 'small' });
    if (show) {
      // matningsshowen: en gång per kvart och hägn
      const kvar = (e.show || 0) + SHOW_VILA - Date.now();
      button(g, p.x + bw + 4, by, bw, 22, fit(kvar > 0 ? fmtTid(kvar / 1000) : t(e.art === 'pingvin' ? 'Pingvinshow' : 'Matningsshow'), bw - 6, 'small'), () => {
        if (kvar > 0) { say(t('Djuren är mätta. Ny show om {0}.', fmtTid(kvar / 1000))); play('fel'); return; }
        M.show = { e, n: 0, traff: 0, t0: ui.t, res: [], slut: false, mums: -9 }; M.oppen = 'show'; M.arg = e;
      }, { color: kvar > 0 ? 'gradde' : 'orange', font: 'small' });
      L.showKnapp = [p.x + bw + 4, by, bw, 22];
    }
    const kanKopa = a && save.kand[e.art];
    button(g, p.x, by + 24, bw, 22, fit(kanKopa ? t('Köp • {0}', kort(artPris(a))) : t('Djurboken'), bw - 6, 'small'), () => {
      if (!kanKopa) { M.oppen = 'djurbok'; M.arg = null; return; }
      if (save.kr < artPris(a)) { say(t('Inte tillräckligt med mynt')); play('fel'); return; }
      if (kanSatta(e, e.art)) { say(t('Inhägnaden är full')); play('fel'); return; }
      save.kr -= artPris(a); save.kand[e.art]++; save.vantar.push({ art: e.art, fodd: Date.now() }); valjVerktyg('satt', { satt: save.vantar.length - 1 }); play('kop'); close();
    }, { color: 'gron', font: 'small' });
    button(g, p.x + bw + 4, by + 24, bw, 22, t('Riv'), () => { if (M.rivArm !== e) { M.rivArm = e; say(t('Tryck en gång till för att riva.')); return; } M.rivArm = null; riv(e.x, e.y); G.andrat(); close(); }, { color: 'rod', icon: 'riva', font: 'small' });
  },

  obj(g) {
    const o = M.arg, b = BYGG[o.typ];
    const w = PW(220), h = 150, [x, y] = center(w, h), p = panel(g, x, y, w, h, t(b.namn), close);
    const s = spr('bygg', o.typ, 0);
    byggRuta(g, o.typ, p.x, p.y, 52, 60);
    const info = b.typ === 'kiosk' ? t('Säljer till besökare som går förbi på gången. {0} mynt per köp.', b.kr)
      : o.typ === 'soptunna' ? t('Besökarna slänger skräpet här i stället för på gången.')
        : o.typ === 'bank' ? t('Trötta besökare vilar här och blir gladare.')
          : o.typ === 'toalett' ? t('Besökare som behöver gå på toaletten letar efter den här.')
            : o.vild ? t('Ett vilt träd. Riv det för att få plats.') : t('Besökarna blir gladare av fin dekor nära gången.');
    para(g, info, p.x + 56, p.y + 2, p.w - 56, { font: 'small' });
    if (b.typ === 'kiosk') para(g, G.nåbar(o) ? t('Står vid en gång.') : t('Lägg en gång intill!'), p.x, p.y + 66, p.w, { font: 'small', color: G.nåbar(o) ? C.green2 : C.red });
    button(g, p.x + p.w - 96, p.y + p.h - 22, 96, 22, fit(o.vild ? t('Riv') : t('Riv • +{0}', Math.floor(b.pris / 2)), 70, 'small'), () => { riv(o.x, o.y); G.andrat(); close(); }, { color: 'rod', icon: 'riva', font: 'small' });
  },

  grind(g) {
    const w = PW(250), h = 126, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Entré'), close);
    const rader = [
      [t('Inträde'), tal(biljett(save.lvl) * (owns('guldbiljett') ? 2 : 1)) + (owns('guldbiljett') ? ' ×2' : '')],
      [t('Besökare i parken'), tal(rt.besok.length)],
      [t('Besökare i dag'), tal(save.dag.besok || 0)],
      [t('Inkomst per minut'), tal(inkomstPerMin())],
      [t('Betyg'), (rt.betyg + '').replace('.', DEC) + ' / 5'],
    ];
    rader.forEach(([a, b2], i) => { text(g, a, p.x + 2, p.y + 2 + i * 13, { font: 'small' }); text(g, b2, p.x + p.w - 2, p.y + 2 + i * 13, { font: 'small', align: 'right', color: C.brown }); });
    if (!rt.grindKopplad) para(g, t('Lägg en gång från entrén, annars kommer inga besökare in.'), p.x, p.y + 70, p.w, { font: 'small', color: C.red });
  },

  // ---------- Ljudtornet ----------
  ljudtorn(g) {
    const w = PW(240), h = Math.min(ui.H - 16, 330), [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Ljudtornet'), close);
    if (!save.obj.some((o) => o.typ === 'ljudtorn')) {
      para(g, t('Däggdjur kommer inte ur ägg. De lockas hit med ljud! Bygg Ljudtornet nära en gång och spela lockrop för att locka nya djur till parken.'), p.x, p.y + 4, p.w, { align: 'center' });
      const s = spr('bygg', 'ljudtorn', 0); blit(g, s, p.x + p.w / 2 - s.w / 2, p.y + p.h - 34 - s.h);
      button(g, p.x, p.y + p.h - 26, p.w, 24, t('Bygg Ljudtornet • {0}', tal(BYGG.ljudtorn.pris)), () => { valjVerktyg('obj', { obj: 'ljudtorn' }); close(); }, { color: 'lila', icon: 'torn', font: 'small' });
      L.byggTorn = [p.x, p.y + p.h - 26, p.w, 24];
      return;
    }
    ladda();
    const R = M.rop ||= { fam: FAMILJER.find(familjOppen) || 'sma', toner: [], forsok: [], spelar: 0 };
    if (inlart(R.fam) && R.toner.length < LANGD && !R.forsok.length) R.toner = facit(R.fam);
    // familjerna
    const fw = Math.floor((p.w + 2) / FAMILJER.length) - 2, spar = dagensSpar();
    FAMILJER.forEach((f, i) => {
      const fx = p.x + i * (fw + 2), open = familjOppen(f);
      button(g, fx, p.y, fw, 26, '', () => { if (!open) { play('fel'); say(t('{0} låses upp på nivå {1}', t(FAMILJ[f].namn), familjLvl(f))); return; } R.fam = f; R.toner = []; R.forsok = []; G.guideDone?.('fam:' + f); }, { color: R.fam === f ? 'gul' : 'gradde' });
      L['fam_' + f] = [fx, p.y, fw, 26];
      if (open) djurRuta(g, FAMILJ[f].ikon, fx + 2, p.y + 2, fw - 4, 21, 1); else icon(g, 'las', fx + fw / 2 - 8, p.y + 4);
      if (inlart(f)) icon(g, 'bock', fx + fw - 12, p.y - 5);
      if (f === spar && open) { icon(g, 'stjarna', fx - 4, p.y - 6); }
    });
    // dagens djurspår: namnet till höger och en egen rad när den familjen är vald
    text(g, t(FAMILJ[R.fam].namn), p.x, p.y + 31, { color: C.ink });
    if (spar && R.fam !== spar) text(g, fit(t('Dagens spår: {0}', t(FAMILJ[spar].namn)), p.w - tw(t(FAMILJ[R.fam].namn)) - 8, 'small'), p.x + p.w, p.y + 32, { font: 'small', align: 'right', color: C.green2 });
    const rad2 = R.fam === spar ? t('Dagens djurspår! Dubbel chans på Sällsynt.') : t(FAMILJ[R.fam].text);
    text(g, fit(rad2 + (inlart(R.fam) ? ' • ' + t('Inlärt!') : ''), p.w, 'small'), p.x, p.y + 43, { font: 'small', color: R.fam === spar || inlart(R.fam) ? C.green2 : C.brown });
    const FARG = ['#e8604c', '#f09838', '#f6d050', '#86c04a', '#5a90dc'];
    // ett försök: hela rutan i svarets färg (grön ✓ rätt plats, gul ~ annan plats, grå ✗ finns inte), tonens färg som list överst
    const ton = (gx, gy, n, fb, s) => {
      g.fillStyle = C.brown2; g.fillRect(gx, gy, s, s);
      if (fb) {
        g.fillStyle = SVAR[fb] || SVAR['-']; g.fillRect(gx + 1, gy + 1, s - 2, s - 2);
        g.fillStyle = FARG[n]; g.fillRect(gx + 1, gy + s - 3, s - 2, 2);
        text(g, String(n + 1), gx + 4, gy + 2, { font: 'small', align: 'center', color: C.cream });
        merke(g, gx + s - 7, gy + 2, fb);
        return;
      }
      g.fillStyle = n == null ? C.paper2 : FARG[n]; g.fillRect(gx + 1, gy + 1, s - 2, s - 2);
      if (n != null) { g.fillStyle = 'rgba(255,248,236,.4)'; g.fillRect(gx + 2, gy + 2, s - 4, 1); text(g, String(n + 1), gx + s / 2, gy + (s >> 1) - 3, { font: 'small', align: 'center', color: C.ink }); }
    };
    // vänster: försöken, höger: ropet och chansen
    const fy = p.y + 55;
    text(g, t('Försök'), p.x, fy, { font: 'small', color: C.brown });
    for (let r = 0; r < 4; r++) { const f = R.forsok[r]; for (let i = 0; i < LANGD; i++) ton(p.x + i * 15, fy + 10 + r * 18, f ? f.toner[i] : null, f ? f.fb[i] : null, 14); }
    const q = R.toner.length === LANGD ? prova(R.fam, R.toner).filter((z) => z === 'g').length : 0;
    const ox = p.x + 66, ow = p.x + p.w - ox;
    text(g, fit(t('Chans med {0} rätt', q), ow, 'small'), ox, fy, { font: 'small', color: C.brown });
    odds(R.fam, q).forEach((o, i) => {
      const oy = fy + 10 + i * 11;
      g.fillStyle = RAR[o.rar].farg; g.fillRect(ox, oy, 6, 7);
      const isb = o.arter.length === 1 && o.arter[0].id === 'isbjorn' && isbjornLvl();
      text(g, fit(isb ? t('Isbjörn') : t(RAR[o.rar].namn), ow - 40, 'small'), ox + 9, oy, { font: 'small', color: isb ? C.blue : C.ink });
      text(g, (o.p * 100).toFixed(o.p < 0.1 ? 1 : 0).replace('.', DEC) + ' %', ox + ow, oy, { font: 'small', align: 'right', color: C.brown });
    });
    // ditt rop
    const ny = fy + 86;
    { const rr = tw(t('Ditt rop'), 'small') <= 38 ? [t('Ditt rop')] : tvaRader(t('Ditt rop'), 38); rr.forEach((r, i) => text(g, r, p.x, ny + (rr.length > 1 ? -4 + i * 8 : 0), { font: 'small', color: C.brown })); }
    for (let i = 0; i < LANGD; i++) ton(p.x + 40 + i * 23, ny - 6, R.toner[i] ?? null, null, 20);
    if (R.spelar > 0) { const k = Math.floor((1.6 - R.spelar) / 0.4); if (k >= 0 && k < LANGD) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(p.x + 40 + k * 23, ny - 6, 20, 20); } }
    button(g, p.x + p.w - 24, ny - 6, 24, 20, '', () => { R.toner.pop(); }, { color: 'gradde' });
    bakpil(g, p.x + p.w - 17, ny + 1);
    // tangenterna
    const ky = ny + 20, kw = Math.floor((p.w - 4 * 3) / 5);
    for (let i = 0; i < TONER; i++) button(g, p.x + i * (kw + 3), ky, kw, 28, String(i + 1), () => { if (R.toner.length >= LANGD) R.toner = []; R.toner.push(i); tonSpela(i, R.fam); if (R.toner.length === LANGD) G.guideDone?.('toner'); }, { color: ['rod', 'orange', 'gul', 'gron', 'bla'][i], font: 'big', sound: false });
    L.tangent0 = [p.x, ky, kw, 28]; L.tonrad = [p.x, ky, TONER * (kw + 3) - 3, 28];
    const fullt = R.toner.length === LANGD;
    const r = save.rop, by = p.y + p.h - 24, bw = (p.w - 4) >> 1;
    // förklaringen i luckan mellan tangenterna och Prova: vad man gör och vad färgerna betyder
    const ey = ky + 34, eh = by - 30 - ey;
    const s1 = inlart(R.fam) ? t('Inlärt! Ropet är redan rätt. Skicka det.') : t('Gissa familjens rop med fyra toner. Prova visar svaret:');
    const h1 = paraH(s1, p.w, 'small');
    if (eh >= h1 + (inlart(R.fam) ? 0 : 12)) {
      para(g, s1, p.x, ey, p.w, { font: 'small', color: inlart(R.fam) ? C.green2 : C.ink });
      if (!inlart(R.fam)) {
        const ord = [['g', t('Rätt plats')], ['y', t('Annan plats')], ['-', t('Finns inte')]];
        const trang = ord.some(([, s2]) => tw(s2, 'small') > Math.floor(p.w / 3) - 13) && eh >= h1 + 24;   // ryms de inte på en rad blir det två
        const ly0 = ey + h1 + 3, cw = Math.floor(p.w / (trang ? 2 : 3));
        ord.forEach(([fb, s2], i) => {
          const lx = p.x + (trang ? i % 2 : i) * cw, ly = ly0 + (trang ? (i >> 1) * 12 : 0);
          g.fillStyle = C.brown2; g.fillRect(lx, ly, 9, 9); g.fillStyle = SVAR[fb]; g.fillRect(lx + 1, ly + 1, 7, 7);
          merke(g, lx + 2, ly + 2, fb);
          text(g, fit(s2, cw - 13, 'small'), lx + 12, ly + 1, { font: 'small', color: C.brown });
        });
      }
    }
    button(g, p.x, by - 26, bw, 22, t('Prova'), () => {
      if (R.forsok.length >= 4) { say(t('Fyra försök per rop. Skicka ropet!')); play('fel'); return; }
      const fb = prova(R.fam, R.toner);
      R.forsok.push({ toner: R.toner.slice(), fb }); R.spelar = 1.6;
      R.toner.forEach((n, i) => setTimeout(() => tonSpela(n, R.fam), i * 400));
      G.guideDone?.('prova');
    }, { color: 'gradde', icon: 'not', font: 'small', disabled: !fullt || inlart(R.fam) });
    text(g, fit(t('Laddning {0}', `${r.laddning}/${ladMax()}`) + (r.laddning < ladMax() ? ' • ' + fmtTid(nastaLaddning() / 1000) : ''), bw, 'small'), p.x + bw + 4 + bw / 2, by - 19, { font: 'small', align: 'center', color: C.lila });
    const sk = (med) => {
      if (!fullt) { say(t('Välj fyra toner först')); play('fel'); return; }
      const res = skicka(R.fam, R.toner, med);
      if (!res) { say(med === 'laddning' ? t('Ljudtornet laddar. Vänta eller använd ett lockropskort.') : t('Inga kort kvar')); play('fel'); return; }
      play('rop'); R.toner = inlart(R.fam) ? facit(R.fam) : []; R.forsok = [];
      if (med === 'laddning' && save.rop.laddning <= 0) G.st8?.('rop_tomt');   // tornet tomt (p1)
      if (G.guideSista?.()) close();          // guidens rop: tornet stängs så att det nya djuret syns direkt
      G.guideDone?.('skicka');
      nyttDjur(res.art, 'rop');
    };
    const extra = (r.kort ? 1 : 0) + (r.guld ? 1 : 0), sw = p.w - extra * 46;
    // tomt torn (p3): «Ladda nu» – ett lockropskort ger en laddning, utan kort öppnas butiken med Lockropspaketet och Allt först
    if (r.laddning <= 0 && !hoppGratis() && kortPris() && eh >= h1 + (inlart(R.fam) ? 10 : 24)) text(g, fit(kortPris(), p.w, 'small'), p.x + p.w, by - 38, { font: 'small', align: 'right', color: C.brown });
    if (r.laddning <= 0) button(g, p.x, by, sw, 24, fit(t('Ladda nu') + (hoppGratis() ? ' • ' + t('Gratis') : ''), sw - 22, 'small'), () => {
      if (hoppGratis()) { tagHopp(); r.laddning = 1; persist(); play('belonning'); G.st8?.('hopp_gratis'); return; }
      if (r.kort > 0) { r.kort--; r.laddning = 1; persist(); play('belonning'); say(t('Ett lockropskort laddade tornet')); G.st8?.('ladda_kort'); return; }
      window.balans8?.valutaSlut(); G.st8?.('ladda_nu'); G.menus.visa('butik', 'rop_tomt');
    }, { color: 'gul', icon: 'torn', font: 'small' });
    else button(g, p.x, by, sw, 24, t('Skicka ropet'), () => sk('laddning'), { color: 'lila', icon: 'torn', font: 'small' });
    L.skicka = [p.x, by, sw, 24];
    let ex = p.x + sw + 2;
    if (r.kort) { button(g, ex, by, 44, 24, '×' + r.kort, () => sk('kort'), { color: 'gul', icon: 'kort', font: 'small' }); ex += 46; }
    if (r.guld) button(g, ex, by, 44, 24, '×' + r.guld, () => sk('guld'), { color: 'orange', icon: 'guldbiljett', font: 'small' });
    if (R.spelar > 0) R.spelar -= 1 / 60;
  },

  // ett nytt djur kom (rop, ägg, köp)
  nytt(g) {
    const { art, ny, kalla } = M.arg, a = ART[art];
    dim(g, 0.55);
    const w = PW(250), h = 170, [x, y] = center(w, h);
    // strålar i sällsynthetens färg
    g.save(); g.translate(x + w / 2, y + 62); g.rotate(ui.t * 0.4); g.fillStyle = RAR[a.rar].ljus; g.globalAlpha = 0.35;
    for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.fillRect(-4, 0, 8, 120); }
    g.restore(); g.globalAlpha = 1;
    const p = panel(g, x, y, w, h, ny ? t('Ny art!') : kalla === 'agg' ? t('Ägget kläcktes!') : t('Ett djur kom!'), null);
    RarBand(g, a.rar, p.x + 20, p.y, p.w - 40);
    djurRuta(g, art, p.x, p.y + 10 - (Math.floor(ui.t * 4) % 2), p.w, 78, 'auto', 2 + (Math.floor(ui.t * 4) % 2), false, 3);
    text(g, t(a.namn), p.x + p.w / 2, p.y + 92, { font: 'big', align: 'center' });
    text(g, fit(t('Vill ha {0} • {1} rutor var • flock {2}–{3}', t(MARK[a.mark].namn), a.rum, a.flock[0], a.flock[1]), p.w, 'small'), p.x + p.w / 2, p.y + 108, { font: 'small', align: 'center', color: C.brown });
    const bw = (p.w - 4) >> 1, by = p.y + p.h - 22;
    button(g, p.x, by, bw, 22, t('Senare'), () => { close(); G.efterNytt?.(ny); }, { color: 'gradde', font: 'small' });
    L.senare = [p.x, by, bw, 22];
    button(g, p.x + bw + 4, by, bw, 22, t('Sätt in'), () => { const i = save.vantar.findIndex((d) => d.art === art); stangAlla(); valjVerktyg('satt', { satt: i >= 0 ? i : 0 }); G.efterNytt?.(ny); }, { color: 'gul', icon: 'djur', font: 'small' });
  },

  // ---------- Kläckeriet ----------
  klackeri(g) {
    // platserna i rader om de inte får plats bredvid varandra (nivå 15+ har fem)
    const n = klackPl(), tre = Math.floor((PW(330) - 24) / 3), cw = n > 2 && tre >= 46 && tre < 54 ? tre : 54, perRad = Math.max(1, Math.min(n, Math.floor((PW(330) - 10 + 4) / (cw + 4)))), rader = Math.ceil(n / perRad);
    const RH = 88, w = PW(330), h = PH(212 + (rader - 1) * RH), [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Kläckeriet'), close);
    const k = klackeri();
    if (!k) {
      para(g, t('Fåglar och kräldjur kommer ur ägg. Bygg Kläckeriet för att ruva ägg från dina par och köpa vildägg.'), p.x, p.y + 4, p.w, { align: 'center' });
      const las = BYGG.klackeri.lvl > save.lvl;
      button(g, p.x + p.w / 2 - 75, p.y + p.h - 26, 150, 24, las ? t('Låses upp på nivå {0}', BYGG.klackeri.lvl) : t('Bygg Kläckeriet • {0}', tal(BYGG.klackeri.pris)), () => { valjVerktyg('obj', { obj: 'klackeri' }); close(); }, { color: 'gron', icon: 'agg', font: 'small', disabled: las });
      return;
    }
    for (let i = 0; i < n; i++) {
      const cx = p.x + (i % perRad) * (cw + 4), cy = p.y + Math.floor(i / perRad) * RH;
      nine(g, 'bubbla', cx, cy, cw, RH - 4);
      const e = k.platser[i];
      if (!e) { text(g, t('Tom'), cx + cw / 2, cy + 30, { font: 'small', align: 'center', color: C.grey }); continue; }
      const kvar = (e.klar - Date.now()) / 1000, klar = kvar <= 0;
      // kläckningen: ägget skakar, spricker i tre steg, toppen lyfter och djuret hoppar ut – sedan kommer rutan Ny art
      const an = M.klAnim && M.klAnim.e === e ? ui.t - M.klAnim.t0 : -1;
      if (an >= 0) {
        RarBand(g, ART[e.art].rar, cx + 3, cy + 40, cw - 6);
        aggKlacks(g, e.art, cx + cw / 2, cy + 38, an);
        if (an >= 1.3 && !M.klAnim.klar) { M.klAnim.klar = true; const a = klack(k.platser.indexOf(e)); M.klAnim = null; if (a) { play('agg_klackt'); G.guideDone?.('klack'); G.st8?.('klack'); } persist(); }
        ui.block(cx, cy, cw, RH - 4);
        continue;
      }
      const s = spr('agg', e.art, klar ? 1 : 0), skak = klar ? Math.round(Math.sin(ui.t * 20) * 1) : 0;
      g.drawImage(s.c, Math.round(cx + cw / 2 - s.w + skak), cy + 36 - s.h * 2, s.w * 2, s.h * 2);
      RarBand(g, ART[e.art].rar, cx + 3, cy + 40, cw - 6);
      const borja = () => { M.klAnim = { e, t0: ui.t }; play('agg_spricker'); };
      if (klar) { button(g, cx + 3, cy + 54, cw - 6, 26, t('Kläck!'), borja, { color: 'gul', font: 'small' }); if (i === 0) L.klack0 = [cx + 3, cy + 54, cw - 6, 26]; }
      else {
        bar(g, cx + 4, cy + 51, cw - 8, 1 - kvar / Math.max(1, (e.klar - (e.start || 0)) / 1000), 4, C.sky);
        text(g, fmtTid(kvar), cx + cw / 2, cy + 57, { font: 'small', align: 'center', color: C.brown });
        // «Kläck nu» för ett lockropskort; utan kort leder knappen till butiken
        button(g, cx + 3, cy + 66, cw - 6, 16, fit(hoppGratis() ? t('Gratis') : t('Kläck nu'), cw - 10, 'small'), () => {
          if (hoppGratis()) { tagHopp(); e.klar = Date.now(); G.st8?.('hopp_gratis'); persist(); borja(); return; }
          if (!save.rop.kort) { window.balans8?.valutaSlut(); say(t('Inga kort kvar')); play('fel'); G.menus.visa('butik', 'klack_nu'); return; }
          save.rop.kort--; e.klar = Date.now(); G.st8?.('klack_nu'); persist(); borja();
        }, { color: 'gul', font: 'small' });
        if (i === 0) L.klackNu = [cx + 3, cy + 66, cw - 6, 16];
      }
    }
    const dy = (rader - 1) * RH;
    if (save.korg.length) text(g, t('{0} ägg väntar på en plats', save.korg.length), p.x, p.y + 87 + dy, { font: 'small', color: C.brown });
    else if (k.platser.some((e) => e.klar > Date.now())) text(g, fit(hoppGratis() ? t('Kläck nu') + ': ' + t('Gratis') : t('Kläck nu kostar 1 lockropskort. Du har {0}.', save.rop.kort), p.w, 'small'), p.x, p.y + 87 + dy, { font: 'small', color: C.brown });
    // vildägg
    const oy = p.y + 96 + dy, kol = p.w >= 234 ? 3 : 2, kw = p.w >= 234 ? 78 : Math.floor(p.w / 2);
    text(g, t('Vildägg • chans'), p.x, oy, { font: 'small', color: C.brown });
    if (nyArtOm()) text(g, fit(t('Ny art inom {0} ägg', nyArtOm()), p.w, 'small'), p.x + p.w, p.y + p.h - 34, { font: 'small', align: 'right', color: C.green2 });
    odds(null, 0).forEach((o, i) => { const ox = p.x + (i % kol) * kw, yy = oy + 10 + Math.floor(i / kol) * 9; g.fillStyle = RAR[o.rar].farg; g.fillRect(ox, yy, 6, 7); text(g, `${t(RAR[o.rar].namn)} ${(o.p * 100).toFixed(o.p < 0.1 ? 1 : 0).replace('.', DEC)} %`, ox + 9, yy, { font: 'small' }); });
    if (!hoppGratis() && kortPris() && k.platser.some((e) => e.klar > Date.now())) text(g, fit(kortPris(), p.w, 'small'), p.x, oy + 13 + Math.ceil(odds(null, 0).length / kol) * 11, { font: 'small', color: C.brown });
    button(g, p.x + p.w - 120, p.y + p.h - 24, 120, 24, t('Köp vildägg • {0}', tal(aggPris())), () => {
      if (save.kr < aggPris()) { say(t('Inte tillräckligt med mynt')); play('fel'); return; }
      const a = kopAgg(); if (a) { laggAgg(a, 'kop'); play('kop'); }
    }, { color: 'gron', icon: 'agg', font: 'small' });
  },

  // ---------- Djurboken ----------
  djurbok(g) {
    const w = PW(300), h = Math.min(ui.H - 16, 360), [x, y] = center(w, h);
    const sel = M.bokSel;
    if (sel) {
      const a = ART[sel], kand = !!save.kand[sel];
      const p = panel(g, x, y, w, h, kand ? t(a.namn) : '???', () => { M.bokSel = null; });
      nine(g, 'bubbla', p.x, p.y, p.w, 78);
      djurRuta(g, sel, p.x + 2, p.y + 2, p.w - 4, 74, 'auto', kand ? 2 + (Math.floor(ui.t * 4) % 2) : 0, !kand, 3);
      RarBand(g, a.rar, p.x + 8, p.y + 82, p.w - 16);
      const rad = (i, k, v) => { text(g, k, p.x + 2, p.y + 96 + i * 12, { font: 'small', color: C.brown }); text(g, fit(v, p.w - 80, 'small'), p.x + p.w - 2, p.y + 96 + i * 12, { font: 'small', align: 'right' }); };
      rad(0, t('Mark'), t(MARK[a.mark].namn));
      rad(1, t('Utrymme'), t('{0} rutor', a.rum));
      rad(2, t('Flock'), `${a.flock[0]}–${a.flock[1]}`);
      rad(3, t('Kommer'), a.via === 'agg' ? t('ur ägg') : t('med lockrop'));
      rad(4, a.via === 'agg' ? t('Ägg') : t('Rop'), a.via === 'agg' ? t('Kläckeriet') : t(FAMILJ[a.fam].namn));
      rad(5, t('Nivå'), String(a.lvl));
      if (kand) text(g, t('{0} har kommit', save.kand[sel]), p.x + p.w / 2, p.y + 170, { font: 'small', align: 'center', color: C.grey });
      const bw = (p.w - 4) >> 1;
      button(g, p.x, p.y + p.h - 22, bw, 22, t('Tillbaka'), () => { M.bokSel = null; }, { color: 'gradde', font: 'small' });
      if (kand) button(g, p.x + bw + 4, p.y + p.h - 22, bw, 22, fit(t('Köp • {0}', kort(artPris(a))), bw - 6, 'small'), () => {
        if (save.kr < artPris(a)) { say(t('Inte tillräckligt med mynt')); play('fel'); return; }
        save.kr -= artPris(a); save.kand[sel]++; save.vantar.push({ art: sel, fodd: Date.now() }); play('kop'); say(t('{0} väntar på en inhägnad', t(a.namn)));
      }, { color: 'gron', font: 'small' });
      return;
    }
    const p = panel(g, x, y, w, h, t('Djurboken'), close);
    const cw = 40, chh = 46, per = Math.max(1, Math.floor((p.w + 3) / (cw + 3))), ox = p.x + Math.floor((p.w - (per * (cw + 3) - 3)) / 2);
    text(g, t('{0} av {1} arter', Object.keys(save.kand).length, ARTER.length), p.x, p.y, { font: 'small', color: C.brown });
    const top = p.y + 11, vh = p.h - 11, HH = 50;
    // en del per samling: guldstatyn man samlar mot, hur många arter man har, och arterna
    let yy = 0;
    const sek = GRUPPER.map((gr) => { const arter = gruppArter(gr), o = { gr, arter, y: yy }; yy += HH + Math.ceil(arter.length / per) * (chh + 3) + 6; return o; });
    const sc = ui.scroll('djurbok', p.x, top, p.w, vh, yy);
    ui.clip(g, p.x, top, p.w, vh);
    for (const sk of sek) {
      const sy = top + sk.y - Math.round(sc.y), klar = samlad(sk.gr), n = antalKand(sk.gr);
      if (sy < top + vh && sy + HH > top) {
        nine(g, klar ? 'bubbla' : 'lapp', p.x, sy, p.w, HH - 4);
        const st = spr('bygg', 'guld_' + sk.gr, 0);
        if (!klar) g.globalAlpha = 0.4;
        blit(g, st, p.x + 2, sy + HH - 5 - st.h);
        g.globalAlpha = 1;
        text(g, fit(t(gruppNamn(sk.gr)), p.w - 80, 'med'), p.x + 36, sy + 5, { font: 'med', color: C.ink });
        text(g, n + '/' + sk.arter.length, p.x + p.w - 6, sy + 5, { font: 'small', align: 'right', color: klar ? C.green2 : C.brown });
        bar(g, p.x + 36, sy + 17, p.w - 42, n / sk.arter.length, 4, klar ? C.green2 : C.gold);
        const s2 = klar ? t('Klart! Guldstatyn finns under Dekor • +{0} % intäkter', BONUS * 100) : t('Alla arter ger en guldstaty och +{0} % intäkter', BONUS * 100);
        para(g, s2, p.x + 36, sy + 25, p.w - 42, { font: 'small', color: klar ? C.green2 : C.brown, lh: 9 });
      }
      sk.arter.forEach((a, i) => {
        const cx = ox + (i % per) * (cw + 3), cy = sy + HH + Math.floor(i / per) * (chh + 3);
        if (cy > top + vh || cy + chh < top) return;
        const kand = !!save.kand[a.id];
        nine(g, 'bubbla', cx, cy, cw, chh);
        djurRuta(g, a.id, cx + 2, cy + 2, cw - 4, 30, 'auto', 0, !kand, 2);
        g.fillStyle = RAR[a.rar].farg; g.fillRect(cx + 3, cy + 33, cw - 6, 2);
        text(g, fit(kand ? t(a.namn) : '???', cw - 4, 'small'), cx + cw / 2, cy + 37, { font: 'small', align: 'center', color: kand ? C.ink : C.grey });
        if (a.lvl > save.lvl) icon(g, 'las', cx + cw - 15, cy + 1);
        ui.hit(cx, cy, cw, chh, () => { M.bokSel = a.id; });
      });
    }
    ui.unclip(g);
    merMarke(g, sc);
  },

  // Matningsshowen: markören glider fram och tillbaka, tryck Mata! när den är i det gröna. Fem omgångar, och zonen
  // krymper. Besökare samlas för varje träff. Belöning: mynt per träff och gladare djur en stund (trivsel +15 % i 10 min).
  show(g) {
    const S = M.show, e = S?.e;
    if (!S || !save.inh.includes(e) || !e.art) return close();
    const a = ART[e.art], w = PW(250), h = 300, [x, y] = center(w, h), p = panel(g, x, y, w, h, t(e.art === 'pingvin' ? 'Pingvinshow' : 'Matningsshow'), close);
    // scenen: djuret i 3× som hoppar när det äter, maten som flyger, publiken
    nine(g, 'bubbla', p.x, p.y, p.w, 120);
    const sedan = ui.t - S.mums, ater = sedan < 0.6;
    djurRuta(g, e.art, p.x + 2, p.y + 2, p.w - 4, 92, 3, ater ? 4 : 2 + (Math.floor(ui.t * 4) % 2), false, 3);
    if (ater) {
      const u = sedan / 0.6;
      if (u < 0.4) matbit(g, a.mat, Math.round(p.x + 10 + (p.w / 2 - 18) * (u / 0.4)), Math.round(p.y + 96 - Math.sin((u / 0.4) * Math.PI) * 50));
      else { g.globalAlpha = 1 - (u - 0.4) / 0.6; blit(g, spr('ikon', 'hjarta'), p.x + p.w / 2 - 8, p.y + 20 - Math.round(u * 14)); g.globalAlpha = 1; }
    }
    const folk = Math.min(10, 1 + S.traff * 2);
    for (let i = 0; i < folk; i++) { const f = spr('folk', 'vuxen_' + (i % 6), 4); blit(g, f, p.x + 6 + ((i * 23) % (p.w - 20)), p.y + 120 - f.h + (i % 2) * 3); }
    // markören
    const by = p.y + 128, bw2 = p.w, zon = Math.max(0.1, 0.26 - S.n * 0.035), mitt = 0.5 + Math.sin(S.n * 2.1) * 0.25;
    const pos = (q) => { const v = ((q - S.t0) * (0.75 + S.n * 0.12)) % 2; return v < 1 ? v : 2 - v; };
    const nu = S.slut ? S.stopp : pos(ui.t);
    nine(g, 'lapp', p.x, by, bw2, 20);
    g.fillStyle = '#86c04a'; g.fillRect(Math.round(p.x + 3 + (mitt - zon / 2) * (bw2 - 6)), by + 3, Math.round(zon * (bw2 - 6)), 14);
    g.fillStyle = '#a8d65a'; g.fillRect(Math.round(p.x + 3 + (mitt - zon / 2) * (bw2 - 6)), by + 3, Math.round(zon * (bw2 - 6)), 2);
    const mx = Math.round(p.x + 3 + nu * (bw2 - 6));
    g.fillStyle = C.ink; g.fillRect(mx - 1, by + 1, 3, 18); g.fillStyle = C.cream; g.fillRect(mx, by + 2, 1, 16);
    // omgångarna
    for (let i = 0; i < 5; i++) { const r = S.res[i], cx = p.x + p.w / 2 - 34 + i * 15; g.fillStyle = C.brown2; g.fillRect(cx, by + 25, 11, 11); g.fillStyle = r === undefined ? C.paper2 : r ? '#86c04a' : '#b0a898'; g.fillRect(cx + 1, by + 26, 9, 9); if (r !== undefined) merke(g, cx + 2, by + 27, r ? 'g' : '-'); }
    if (!S.slut) {
      para(g, t('Tryck Mata! när strecket är i det gröna.'), p.x, by + 42, p.w, { font: 'small', align: 'center', color: C.ink });
      button(g, p.x, p.y + p.h - 34, p.w, 32, t('Mata!'), () => {
        const v = pos(ui.t), ok = Math.abs(v - mitt) <= zon / 2;
        S.res.push(ok); S.n++; S.t0 = ui.t - Math.random();
        if (ok) { S.traff++; S.mums = ui.t; play('djur_' + e.art, { reserv: 'belonning' }); } else play('fel');
        if (S.n >= 5) {
          S.slut = true; S.stopp = v;
          S.kr = Math.round((S.traff * (10 + save.lvl * 4) + (S.traff === 5 ? 25 + save.lvl * 5 : 0)) * (HAVSSHOW.includes(e.art) ? 1.5 : 1));   // havsdjuren drar mer publik
          save.kr += S.kr; e.show = Date.now(); if (S.traff >= 3) e.matad = Date.now();
          save.stat.show = (save.stat.show || 0) + 1; persist(); G.st8Once('show_forsta'); if (S.kr) play('kop');
        }
      }, { color: 'orange', font: 'big' });
      L.mata = [p.x, p.y + p.h - 34, p.w, 32];
    } else {
      text(g, S.traff === 5 ? t('Perfekt show!') : S.traff >= 3 ? t('Bra show!') : t('Publiken vill se mer!'), p.x + p.w / 2, by + 44, { font: 'big', align: 'center', color: C.ink });
      text(g, t('{0} av 5 i takt • +{1} mynt', S.traff, S.kr), p.x + p.w / 2, by + 62, { font: 'small', align: 'center', color: C.brown });
      if (S.traff >= 3) text(g, t('Djuren är extra glada en stund'), p.x + p.w / 2, by + 74, { font: 'small', align: 'center', color: C.green2 });
      button(g, p.x, p.y + p.h - 26, p.w, 24, t('Klar'), () => { M.show = null; close(); }, { color: 'gron', font: 'small' });
      L.showKlar = [p.x, p.y + p.h - 26, p.w, 24];
    }
  },
  // Vinterzoo (december): tre uppdrag med mynt, och alla tre ger Julgranen; isbjörnsveckan
  vinter(g) {
    const v = vinter(), w = PW(260), rh = 40, h = 3 * (rh + 3) + 140, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Vinterzoo'), close);
    text(g, fit(t('{0} dagar kvar', dagarKvar()), p.w, 'small'), p.x, p.y, { font: 'small', color: C.brown });
    VUPP.forEach((u, i) => {
      const yy = p.y + 12 + i * (rh + 3), n = Math.min(u.mal, vuppN(i)), klar = n >= u.mal, tagen = v.tagen[i];
      nine(g, tagen ? 'lapp' : 'bubbla', p.x, yy, p.w, rh);
      icon(g, tagen ? 'bock' : 'sno', p.x + 3, yy + 4);
      text(g, fit(t(u.namn, u.mal), p.w - 24), p.x + 22, yy + 7);
      bar(g, p.x + 4, yy + 25, p.w - 112, n / u.mal, 6, klar ? C.green : C.gold);
      text(g, `${n}/${u.mal}`, p.x + p.w - 72, yy + 25, { font: 'small', align: 'right', color: C.brown });
      if (tagen) text(g, t('Klart'), p.x + p.w - 34, yy + 24, { font: 'small', align: 'center', color: C.green2 });
      else button(g, p.x + p.w - 68, yy + rh - 23, 64, 20, '+' + tal(u.kr), () => {
        v.tagen[i] = true; save.kr += u.kr; play('belonning');
        if (v.tagen.every(Boolean) && !v.gran) { v.gran = true; say(t('Julgranen är din! Den finns under Dekor.')); }
        persist();
      }, { color: klar ? 'gul' : 'gradde', icon: 'mynt', font: 'small', disabled: !klar });
      if (i === 0) L.vupp0 = [p.x, yy, p.w, rh];
    });
    // priset: julgranen
    const py = p.y + 12 + 3 * (rh + 3) + 2;
    nine(g, v.gran ? 'bubbla' : 'lapp', p.x, py, p.w, 40);
    const jg = spr('bygg', 'julgran', 0);
    g.save(); g.beginPath(); g.rect(p.x + 3, py + 2, 18, 36); g.clip(); blit(g, jg, p.x + 4, py + 38 - jg.h); g.restore();
    para(g, v.gran ? t('Julgranen är din! Den finns under Dekor.') : t('Alla tre uppdragen ger Julgranen'), p.x + 24, py + 6, p.w - 28, { font: 'small', color: v.gran ? C.green2 : C.ink });
    // isbjörnsveckan
    para(g, t('Isbjörnsvecka: Isbjörnen kan svara på Björnarnas rop från nivå 6, med tre gånger så stor chans.'), p.x, py + 46, p.w, { font: 'small', color: C.brown });
    button(g, p.x, p.y + p.h - 22, p.w, 22, t('Till Ljudtornet'), () => { close(); G.menus.visa('ljudtorn'); }, { color: 'lila', icon: 'torn', font: 'small' });
  },
  // en samling i Djurboken blev klar: guldstatyn och bonusen
  samlad(g) {
    const gr = M.arg, w = PW(240), h = 176, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('{0} klart!', t(gruppNamn(gr))), close);
    konfetti(g, ui.t - (M.oppnadT || 0));
    const st = spr('bygg', 'guld_' + gr, 0), hopp = Math.round(Math.abs(Math.sin(ui.t * 3)) * 3);
    g.drawImage(st.c, Math.round(p.x + p.w / 2 - st.w), p.y + 4 - hopp, st.w * 2, st.h * 2);
    para(g, t('Du har alla arter i {0}. Guldstatyn är din, och parken tjänar {1} % mer.', t(gruppNamn(gr)), BONUS * 100), p.x, p.y + 82, p.w, { font: 'small', align: 'center' });
    const bw = (p.w - 4) >> 1, by = p.y + p.h - 22;
    button(g, p.x, by, bw, 22, t('Senare'), close, { color: 'gradde', font: 'small' });
    button(g, p.x + bw + 4, by, bw, 22, t('Placera'), () => { stangAlla(); valjVerktyg('obj', { obj: 'guld_' + gr }); }, { color: 'gul', font: 'small' });
    L.placera = [p.x + bw + 4, by, bw, 22];
  },
  vantar(g) {
    const arter = [...new Set(save.vantar.map((d) => d.art))];
    if (!arter.length) return close();
    const w = PW(260), per = Math.max(1, Math.floor((w - 10 + 2) / 50)), rows = Math.ceil(arter.length / per);
    const h = Math.min(ui.H - 16, 60 + rows * 56), [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Väntande djur'), close);
    para(g, t('Välj ett djur och tryck på en inhägnad med rätt mark.'), p.x, p.y, p.w, { font: 'small' });
    arter.forEach((a, i) => {
      const cx = p.x + (i % per) * 50, cy = p.y + 26 + Math.floor(i / per) * 56, n = save.vantar.filter((d) => d.art === a).length;
      button(g, cx, cy, 48, 52, '', () => { valjVerktyg('satt', { satt: save.vantar.findIndex((d) => d.art === a) }); close(); }, { color: 'gradde' });
      if (i === 0) L.vantar0 = [cx, cy, 48, 52];
      djurRuta(g, a, cx + 2, cy + 2, 44, 32, 'auto', 0, false, 2);
      text(g, fit(t(ART[a].namn), 44, 'small'), cx + 24, cy + 36, { font: 'small', align: 'center' });
      if (n > 1) text(g, '×' + n, cx + 44, cy + 3, { font: 'small', align: 'right', color: C.brown });
    });
  },

  uppdrag(g) {
    const w = PW(260), rh = 44, h = 3 * (rh + 3) + 40, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Dagens uppdrag'), close);
    uppdragIdag().forEach((u, i) => {
      const yy = p.y + i * (rh + 3), def = UPPDRAG.find((q) => q.typ === u.typ), n = Math.min(u.mal, uppdragN(u)), klar = n >= u.mal;
      nine(g, u.tagen ? 'lapp' : 'bubbla', p.x, yy, p.w, rh);
      icon(g, u.tagen ? 'bock' : 'uppdrag', p.x + 3, yy + 4);
      text(g, fit(t(def.namn, u.mal), p.w - 24), p.x + 22, yy + 7);
      bar(g, p.x + 4, yy + 32, p.w - 80, n / u.mal, 7, klar ? C.green : C.gold);
      text(g, `${n}/${u.mal}`, p.x + p.w - 77, yy + 23, { font: 'small', align: 'right', color: C.brown });
      if (u.tagen) text(g, t('Klart'), p.x + p.w - 34, yy + 26, { font: 'small', align: 'center', color: C.green2 });
      else button(g, p.x + p.w - 68, yy + rh - 25, 64, 21, '+' + tal(u.kr), () => { u.tagen = true; save.kr += u.kr; geXp(5); const kg = uppdragGava(); persist(); play('belonning'); if (kg) say(t('+1 lockropskort')); G.happy('uppdrag'); }, { color: klar ? 'gul' : 'gradde', icon: 'mynt', font: 'small', disabled: !klar });
    });
    text(g, fit(save.uppdrag.kort ? t('Nya uppdrag i morgon') : t('Alla tre klara: +1 lockropskort'), p.w, 'small'), p.x + p.w / 2, p.y + p.h - 8, { font: 'small', align: 'center', color: save.uppdrag.kort ? C.grey : C.lila });
  },

  nivaer(g) {
    const w = PW(300), h = Math.min(ui.H - 16, 340), [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Nivåbanan'), close);
    text(g, fit(t('Nivå {0} • {1} / {2} xp', save.lvl, tal(save.xp), tal(save.lvl >= MAXLVL ? save.xp : xpFor(save.lvl + 1))), p.w, 'small'), p.x, p.y, { font: 'small', color: C.brown });
    const top = p.y + 12, vh = p.h - 12, rh = 30;
    const sc = ui.scroll('nivaer', p.x, top, p.w, vh, MAXLVL * rh);
    if (!M.nivaScrollad) { sc.y = Math.max(0, Math.min(sc.max || 1e9, (save.lvl - 2) * rh)); M.nivaScrollad = true; }
    ui.clip(g, p.x, top, p.w, vh);
    const plats = Math.floor((p.w - 34 - 18) / 26);
    for (let n = 1; n <= MAXLVL; n++) {
      const yy = top + (n - 1) * rh - Math.round(sc.y);
      if (yy > top + vh || yy + 28 < top) continue;
      const nu = n === save.lvl, klar = n < save.lvl;
      nine(g, nu ? 'lapp' : 'bubbla', p.x, yy, p.w, 28);
      nine(g, klar ? 'k_gron' : nu ? 'k_gul' : 'k_gradde', p.x + 3, yy + 3, 24, 22);
      text(g, String(n), p.x + 15, yy + 9, { align: 'center' });
      const u = n === 1 ? ARTER.filter((a) => a.lvl === 1).map((a) => ({ typ: 'art', id: a.id })) : upplast(n);
      let ux = p.x + 31;
      for (const it of u.slice(0, plats)) {
        if (it.typ === 'art') djurRuta(g, it.id, ux, yy + 2, 25, 24, 1, 0, !save.kand[it.id] && n > save.lvl);
        else if (it.typ === 'bygg') byggRuta(g, it.id, ux, yy + 2, 25, 24);
        else icon(g, it.typ === 'mark' ? MARK[it.id].ikon : 'agg', ux + 4, yy + 6);
        ux += 26;
      }
      if (u.length > plats) text(g, '+' + (u.length - plats), ux, yy + 11, { font: 'small', color: C.brown });
      if (!u.length) text(g, t('Fler besökare'), ux, yy + 11, { font: 'small', color: C.grey });
      if (n > save.lvl) { g.fillStyle = 'rgba(255,244,220,.35)'; g.fillRect(p.x + 1, yy + 1, p.w - 2, 26); icon(g, 'las', p.x + p.w - 18, yy + 6); }
    }
    ui.unclip(g);
    merMarke(g, sc);
  },

  // ---------- dagens gåva ----------
  gava(g) {
    const w = PW(240), h = 196, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Dagens gåva'), close);
    const klar = giftReady(), cw = Math.floor((p.w - 9) / 4), dag = gv.ix % 7, ny = saknadeAgg();
    CARDS.forEach((c, i) => {
      const r = i < 4 ? 0 : 1, kol = i < 4 ? i : i - 4, rx = r ? p.x + Math.floor((p.w - (3 * cw + 6)) / 2) : p.x;
      const cx = rx + kol * (cw + 3), cy = p.y + r * 58, idag = i === dag;
      nine(g, idag && klar ? 'k_gul' : 'bubbla', cx, cy, cw, 55);
      text(g, t('Dag {0}', i + 1), cx + cw / 2, cy + 4, { font: 'small', align: 'center', color: C.brown });
      icon(g, c.mystery ? 'gava' : c.guld ? 'guldbiljett' : c.kort ? 'kort' : 'mynt', cx + cw / 2 - 8, cy + 14);
      text(g, c.mystery ? '?' : kort(c.coins), cx + cw / 2, cy + 33, { font: 'small', align: 'center' });
      if (c.kort || c.guld) text(g, c.guld ? '+' + t('guld') : '+' + c.kort, cx + cw / 2, cy + 43, { font: 'small', align: 'center', color: C.lila });
      if (i >= dag && nyttAgg(i) && ny.length) blit(g, spr('agg', ny.shift().id, 0), cx + cw - 12, cy + 13);
      if (i < dag) { g.fillStyle = 'rgba(255,244,220,.5)'; g.fillRect(cx + 1, cy + 1, cw - 2, 53); icon(g, 'bock', cx + cw / 2 - 8, cy + 20); }
    });
    const st = streakNow();
    text(g, fit(t('Svit: {0} dagar i rad', klar ? st : gv.streak), p.w, 'small'), p.x, p.y + 120, { font: 'small', color: C.brown });
    button(g, p.x, p.y + p.h - 24, p.w, 24, klar ? t('Ta emot') : t('Kom tillbaka i morgon'), () => {
      const r = claim(); if (!r) return;
      if (r.agg) laggAgg(ARTER.filter((a) => a.via === 'agg' && a.lvl <= save.lvl)[0].id, 'gava');
      const na = r.nyttAgg && nastaAgg(); if (na) laggAgg(na.id, 'gava');
      play('belonning'); G.st8?.('gava_tagen');
      say(t('+{0} mynt', tal(r.coins)) + (r.kort ? ' • ' + t('+{0} lockropskort', r.kort) : '') + (r.guld ? ' • ' + t('+1 guldkort') : '') + (r.agg || na ? ' • ' + t('+1 ägg') : ''));
      G.happy('gava');
    }, { color: klar ? 'gul' : 'gradde', icon: 'gava', disabled: !klar });
  },

  // ---------- butiken ----------
  butik(g) {
    const w = PW(260), h = Math.min(ui.H - 16, 340), [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Butik'), close);
    // varje kort så högt som texten kräver (smala skärmar och långa språk bryter fler rader)
    const erb = !!G.startAktiv?.(), list = butiksOrdning(erb, M.arg === 'rop_tomt' || M.arg === 'klack_nu').filter((k) => k !== 'dekorpaket' || dekorSyns()), vh = p.h - 48, dw = p.w - 28, kbw = 50;
    const besk = (k) => t(PRODUCTS[k].kortText || PRODUCTS[k].desc);
    // namn och köpknapp på första raden, beskrivningen under i hela bredden: alla sex ryms utan att man scrollar
    const hojd = list.map((k) => 25 + paraH(besk(k), dw, 'small', 9) + 3);
    const top = hojd.map((_, i) => hojd.slice(0, i).reduce((a, b) => a + b + 3, 0));
    const sc = ui.scroll('butik', p.x, p.y, p.w, vh, top[list.length - 1] + hojd[list.length - 1]);
    ui.clip(g, p.x, p.y, p.w, vh);
    list.forEach((k, i) => {
      const pr = PRODUCTS[k], rh = hojd[i], yy = p.y + top[i] - Math.round(sc.y), agd = pr.once && owns(k);
      if (yy > p.y + vh || yy + rh < p.y) return;
      const erbjuds = k === 'starter' && erb && !agd;
      nine(g, k === 'allt' || erbjuds ? 'lapp' : 'bubbla', p.x, yy, p.w, rh);
      icon(g, pr.icon, p.x + 4, yy + 3);
      // produktens eget märke efter namnet
      const mk = agd ? null : pr.badge ? t(pr.badge) : null;
      const bw2 = mk ? tw(mk, 'small') + 6 : 0, nx = p.x + 24, nmax = p.w - 28 - kbw - 4 - (mk ? bw2 + 3 : 0);
      const nm = fit(t(pr.name), nmax);
      text(g, nm, nx, yy + 6);
      if (mk) {
        const bx = nx + tw(nm) + 3, by2 = yy + 6;
        g.fillStyle = k === 'allt' ? C.red : C.lila; g.fillRect(bx, by2, bw2, 9); text(g, mk, bx + 3, by2 + 1, { font: 'small', color: C.cream });
      }
      para(g, besk(k), nx, yy + 22, dw, { font: 'small', color: C.brown, lh: 9 });
      if (agd) text(g, t('Upplåst'), p.x + p.w - kbw / 2 - 4, yy + 8, { align: 'center', color: C.green2, font: 'small' });
      else button(g, p.x + p.w - kbw - 4, yy + 3, kbw, 18, fit(priceText(k) || (canBuy() ? '…' : t('I appen')), kbw - 4, 'small'), async () => {
        const r = await buy(k);
        if (r === 'ok') { play('kop'); say(t('Tack! {0} är ditt.', t(pr.name))); G.efterKop?.(k); }
        else if (r === 'web') say(t('Köp finns i appen'));
        else if (r === 'pending') say(t('Köpet väntar på godkännande'));
        else if (r === 'error') say(t('Köpet gick inte igenom'));
      }, { color: k === 'allt' ? 'orange' : 'gron', font: 'small' });
      L['kop_' + k] = [p.x + p.w - kbw - 4, yy + 3, kbw, 18];
    });
    ui.unclip(g);
    merMarke(g, sc);
    para(g, t('Engångsköp och påfyllningar – inga prenumerationer.'), p.x, p.y + p.h - 44, p.w, { font: 'small', color: C.grey, align: 'center' });
    button(g, p.x, p.y + p.h - 20, p.w, 20, t('Återställ köp'), async () => { const r = await restore(); say(r === 'web' ? t('Köp finns i appen') : r === 'error' ? t('Kunde inte återställa') : t('Köpen är återställda')); }, { color: 'gradde', font: 'small' });
  },

  // ---------- menyn (paus) ----------
  meny(g) {
    const knappar = [
      [t('Fortsätt'), 'spela', () => close(), 'gron'],
      [t('Inställningar'), 'kugghjul', () => { M.oppen = 'installningar'; }, 'gradde'],
      [t('Vänner'), 'vanner', () => { M.oppen = 'vanner'; loadFriends(dagNr()).catch(() => {}); }, 'gradde'],
      [t('Fler spel'), 'flerspel', () => { M.oppen = 'fler'; }, 'gradde'],
      [t('Tipsa en vän'), 'dela', () => G.dela(), 'gradde'],
      [t('Till start'), 'hem', () => { close(); G.goto('start'); }, 'tra'],
    ];
    // Game Center finns bara i appen från 1.1 (pluginet), annars syns knappen inte
    if (G.gc?.native) knappar.splice(5, 0, ['Game Center', 'pokal', async () => { const r = await G.gc.show(); if (r === 'login') say(t('Logga in i Game Center under Inställningar på telefonen')); }, 'gradde']);
    const w = PW(220), h = 24 + Math.ceil(knappar.length / 2) * 30, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Meny'), close);
    knappar.forEach(([l, ik, f, c], i) => button(g, p.x + (i % 2) * ((p.w + 4) >> 1), p.y + Math.floor(i / 2) * 30, (p.w - 4) >> 1, 26, fit(l, ((p.w - 4) >> 1) - 22, 'small'), f, { color: c, icon: ik, font: 'small' }));
    G.pausad = true;
  },

  installningar(g) {
    const w = PW(300), h = PH(200), [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Inställningar'), () => { M.oppen = 'meny'; });
    const bw = (p.w - 4) >> 1, rad = (i) => p.y + Math.floor(i / 2) * 28, kol = (i) => p.x + (i % 2) * (bw + 4);
    const items = [
      [isMusicOff() ? t('Musik: av') : t('Musik: på'), 'not', () => setMusicOff(!isMusicOff())],
      [isMuted() ? t('Ljud: av') : t('Ljud: på'), isMuted() ? 'ljudav' : 'hogtalare', () => setMuted(!isMuted())],
      [notisOn() ? t('Notiser: på') : t('Notiser: av'), 'klocka', () => { if (!notisAvailable()) { say(t('Notiser finns i appen')); return; } setNotis(!notisOn()); }],
      [LANGS.find((l) => l[0] === LANG)?.[1] || LANG, 'bok', () => { M.oppen = 'sprak'; }],
      [t('Visa guiden igen'), 'info', () => { G.guideOm(); close(); }],
      [t('Återställ köp'), 'butik', async () => { const r = await restore(); say(r === 'web' ? t('Köp finns i appen') : t('Köpen är återställda')); }],
      [t('Betygsätt'), 'stjarna', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`)],
      [t('Integritet'), 'info', () => openUrl('https://8bitcat.github.io/pixel-zoo/privacy.html')],
    ];
    items.forEach(([l, ik, f], i) => button(g, kol(i), rad(i), bw, 24, fit(l, bw - 24, 'small'), f, { color: 'gradde', icon: ik, font: 'small' }));
    button(g, p.x, p.y + p.h - 22, 110, 22, t('Börja om'), () => { M.oppen = 'borjaom'; }, { color: 'rod', font: 'small' });
    text(g, `v${VERSION}`, p.x + p.w, p.y + p.h - 12, { font: 'small', align: 'right', color: C.grey });
  },
  sprak(g) {
    const w = PW(300), h = PH(200), [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Språk'), () => { M.oppen = 'installningar'; });
    const bw = Math.floor((p.w - 8) / 3);
    LANGS.forEach(([id, namn], i) => button(g, p.x + (i % 3) * (bw + 4), p.y + Math.floor(i / 3) * 26, bw, 22, fit(namn, bw - 6, 'small'), () => setLang(id), { color: id === LANG ? 'gul' : 'gradde', font: 'small' }));
  },
  borjaom(g) {
    dim(g);
    const w = PW(230), h = 120, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Börja om?'), () => { M.oppen = 'installningar'; });
    para(g, t('Parken, djuren och mynten försvinner. Köp och din svit finns kvar.'), p.x, p.y + 2, p.w, { align: 'center' });
    const bw = (p.w - 4) >> 1;
    button(g, p.x, p.y + p.h - 24, bw, 22, t('Nej'), () => { M.oppen = 'installningar'; }, { color: 'gradde' });
    button(g, p.x + bw + 4, p.y + p.h - 24, bw, 22, t('Börja om'), () => { resetSave(); location.reload(); }, { color: 'rod' });
  },

  // ---------- vänner ----------
  vanner(g) {
    const w = PW(320), h = PH(M.kodIn !== undefined ? 262 : 200), [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Vänner'), () => { M.oppen = 'meny'; });
    if (M.kodIn !== undefined) return DRAW.vankod(g, p);
    nine(g, 'mork', p.x, p.y, p.w, 28);
    text(g, V.namn ? nameText(V.namn) : t('Du'), p.x + 6, p.y + 5, { color: C.cream });
    text(g, V.kod ? t('Din vänkod: {0}', V.kod) : t('Ingen kontakt med servern'), p.x + 6, p.y + 17, { font: 'small', color: C.leaf });
    const list = V.lista || [], top = p.y + 32, lh = 28, vis = Math.floor((p.h - 32 - 28) / lh);
    if (!list.length) para(g, t('Lägg till en vän med vänkoden. Ni kan besöka varandras zoo, gilla dem och få mynt, och får en notis när vännen spelar.'), p.x + 4, top + 4, p.w - 8, { align: 'center', font: 'small', color: C.brown });
    list.slice(0, vis).forEach((f, i) => {
      const yy = top + i * lh, bw = 56;
      nine(g, 'bubbla', p.x, yy, p.w, lh - 2);
      if (f.inne) { g.fillStyle = C.green; g.fillRect(p.x + 4, yy + 6, 4, 4); }
      text(g, fit(nameText(f.namn), p.w - bw - 36), p.x + 11, yy + 4);
      const d = f.dagens;
      text(g, fit(d ? t('Nivå {0} • {1} besökare', d.h, tal(d.t)) : t('Inte inne i dag'), p.w - bw - 36, 'small'), p.x + 11, yy + 16, { font: 'small', color: C.brown });
      button(g, p.x + p.w - 22 - bw, yy + 3, bw, lh - 8, t('Besök'), () => G.besok?.(f.kod), { color: 'gul', font: 'small' });
      if (!i) L.besok0 = [p.x + p.w - 22 - bw, yy + 3, bw, lh - 8];
      ui.hit(p.x + p.w - 18, yy, 18, lh - 2, async () => { if (M.armad !== f.kod) { M.armad = f.kod; say(t('Tryck en gång till för att ta bort vännen.')); return; } M.armad = null; await removeFriend(f.kod); loadFriends(dagNr()); });
      icon(g, 'stang', p.x + p.w - 18, yy + 5);
    });
    const bw = (p.w - 4) >> 1, by = p.y + p.h - 24;
    button(g, p.x, by, bw, 22, t('Lägg till'), () => { M.kodIn = ''; }, { color: 'gron', icon: 'plus', font: 'small' });
    button(g, p.x + bw + 4, by, bw, 22, t('Bjud in'), () => G.dela(V.kod), { color: 'gradde', icon: 'dela', font: 'small' });
  },
  vankod(g, p) {
    text(g, t('Skriv din väns kod'), p.x + p.w / 2, p.y, { align: 'center' });
    nine(g, 'bubbla', p.x + p.w / 2 - 50, p.y + 11, 100, 18);
    text(g, (M.kodIn + '______').slice(0, 6).split('').join(' '), p.x + p.w / 2, p.y + 16, { align: 'center', color: C.brown });
    // sex tangenter i bredd, minst 22 punkter höga (44 pt på telefonen)
    const tecken = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', per = 6, kw = Math.floor((p.w + 2) / per), kh = Math.max(22, Math.min(26, Math.floor((p.h - 34 - 26) / Math.ceil(tecken.length / per)) - 2));
    [...tecken].forEach((c, i) => button(g, p.x + (i % per) * kw, p.y + 34 + Math.floor(i / per) * (kh + 2), kw - 2, kh, c, () => { if (M.kodIn.length < 6) M.kodIn += c; }, { color: 'gradde', font: 'med' }));
    L.tangentA = [p.x, p.y + 34, kw - 2, kh];
    const by = p.y + p.h - 22, bw = Math.floor((p.w - 8) / 3);
    button(g, p.x, by, bw, 22, t('Tillbaka'), () => { M.kodIn = undefined; }, { color: 'gradde', font: 'small' });
    button(g, p.x + bw + 4, by, bw, 22, '⌫', () => { M.kodIn = M.kodIn.slice(0, -1); }, { color: 'gradde', font: 'small' });
    button(g, p.x + 2 * (bw + 4), by, bw, 22, t('Lägg till'), async () => {
      if (M.kodIn.length !== 6) return;
      const r = await addFriend(M.kodIn);
      if (r.ok) { M.kodIn = undefined; say(t('{0} är din vän nu!', nameText(r.van?.namn))); loadFriends(dagNr()); }
      else say(r.fel === 'okand_kod' ? t('Den koden finns inte.') : r.fel === 'egen_kod' ? t('Det där är din egen kod.') : r.fel === 'for_manga' ? t('Vänlistan är full.') : t('Ingen kontakt med servern just nu.'));
    }, { color: 'gron', font: 'small', disabled: M.kodIn.length !== 6 });
  },

  fler(g) {
    laddaFler();
    const list = flerLista();
    const w = PW(300), rowH = 28, vis = Math.max(1, Math.min(list.length, Math.floor((ui.H - 60) / rowH))), h = 30 + vis * rowH, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Fler spel'), () => { M.oppen = 'meny'; });
    const sc = ui.scroll('fler', p.x, p.y, p.w, vis * rowH, list.length * rowH);
    ui.clip(g, p.x, p.y, p.w, vis * rowH);
    list.forEach((m, i) => {
      const yy = p.y + i * rowH - Math.round(sc.y);
      if (yy < p.y - rowH || yy > p.y + vis * rowH) return;
      const im = fler.ikoner[m.id];
      if (im) { const s = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.drawImage(im, p.x + 2, yy + 2, 24, 24); g.imageSmoothingEnabled = s; } else { g.fillStyle = C.paper2; g.fillRect(p.x + 2, yy + 2, 24, 24); }
      text(g, fit(m.namn, p.w - 52), p.x + 31, yy + 9);
      icon(g, 'spela', p.x + p.w - 18, yy + 6);
      g.fillStyle = C.paper3; g.fillRect(p.x + 30, yy + rowH - 1, p.w - 32, 1);
      ui.hit(p.x, yy, p.w, rowH, () => { G.st8Once?.('flerspel_tryck'); openUrl(m.url); });
    });
    ui.unclip(g);
    merMarke(g, sc);
  },

  personal(g) {
    const w = PW(260), h = 136, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Personal'), close);
    const rad = (i, typ, namn, info) => {
      const yy = p.y + i * 50;
      nine(g, 'bubbla', p.x, yy, p.w, 47);
      blit(g, spr('folk', typ, 0), p.x + 3, yy + 12);
      text(g, fit(t(namn) + ' × ' + (save.personal[typ] || 0), p.w - 24), p.x + 20, yy + 4);
      para(g, info, p.x + 20, yy + 16, p.w - 20 - 70, { font: 'small', color: C.brown, lh: 9 });
      text(g, fit(t('{0} mynt/min var', LON[typ]), p.w - 92, 'small'), p.x + 20, yy + 36, { font: 'small', color: C.grey });
      button(g, p.x + p.w - 68, yy + 20, 31, 22, '-', () => sagUpp(typ), { color: 'gradde', font: 'big', disabled: (save.personal[typ] || 0) <= (typ === 'skotare' ? 1 : 0) });
      button(g, p.x + p.w - 34, yy + 20, 31, 22, '+', () => { anstall(typ); G.guideDone?.('personal'); }, { color: 'gron', font: 'big' });
    };
    rad(0, 'skotare', 'Djurskötare', t('Matar djuren. Behövs: {0}', skotareBehov()));
    rad(1, 'stadare', 'Städare', t('Plockar skräp. Skräp nu: {0}', save.skrap.length));
  },

  // borta-inkomsten, nivå upp, notisfrågan, startpaketet
  borta(g) {
    dim(g);
    const { kr, min } = M.arg, w = PW(240), h = 120, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Välkommen tillbaka!'), null);
    para(g, t('Besökarna kom medan du var borta ({0} min).', min), p.x, p.y + 2, p.w, { align: 'center', font: 'small' });
    icon(g, 'mynt', p.x + p.w / 2 - 30, p.y + 26); text(g, '+' + tal(kr), p.x + p.w / 2 - 10, p.y + 30, { font: 'big' });
    button(g, p.x + p.w / 2 - 50, p.y + p.h - 24, 100, 24, t('Hämta'), () => { save.kr += kr; persist(); play('mynt'); close(); G.efterBorta?.(); }, { color: 'gul', icon: 'mynt' });
  },
  // nivå upp: konfetti, skylten studsar in, det nya poppar fram ett i taget och en knapp leder direkt till det nya
  niva(g) {
    dim(g, 0.5);
    const e = ui.t - (M.oppnadT || 0);
    konfetti(g, e);
    const n = M.arg, u = upplast(n).slice(0, 8), rader = Math.max(1, Math.ceil(u.length / 4)), w = PW(200), h = 86 + rader * 56, [x, y0] = center(w, h);
    const studs = e < 0.45 ? Math.round(-60 * (1 - e / 0.45) ** 2 + Math.sin((e / 0.45) * Math.PI) * 6) : 0, y = y0 + studs;
    const p = panel(g, x, y, w, h, t('Nivå {0}!', n), null);
    para(g, u.length ? t('Nytt i parken:') : t('Fler besökare hittar till ditt zoo.'), p.x, p.y, p.w, { align: 'center' });
    u.forEach((it, i) => {
      const ei = e - 0.45 - i * 0.18; if (ei < 0) return;
      const hopp = ei < 0.12 ? -3 : 0;
      const iRad = Math.min(4, u.length - Math.floor(i / 4) * 4), cx = Math.round(p.x + p.w / 2 - (iRad * 42) / 2 + (i % 4) * 42), cy = p.y + 14 + Math.floor(i / 4) * 56 + hopp;
      if (ei < 0.02) play('click');
      nine(g, 'bubbla', cx, cy, 40, 52);
      if (it.typ === 'art') djurRuta(g, it.id, cx + 1, cy + 2, 38, 34, 'auto', 0, false, 2);
      else if (it.typ === 'bygg') byggRuta(g, it.id, cx + 1, cy + 2, 38, 34);
      else icon(g, it.typ === 'mark' ? MARK[it.id].ikon : 'agg', cx + 12, cy + 10);
      text(g, fit(malText([it]), 38, 'small'), cx + 20, cy + 40, { font: 'small', align: 'center' });
    });
    const vidare = nivaVidare(u), by = p.y + p.h - 24;
    text(g, fit(nivaKort(n) === 1 ? t('+1 lockropskort') : t('+{0} lockropskort', nivaKort(n)), p.w, 'small'), p.x + p.w / 2, by - 11, { font: 'small', align: 'center', color: C.lila });
    if (vidare) {
      const bw = (p.w - 4) >> 1;
      button(g, p.x, by, bw, 24, t('Härligt!'), () => { close(); G.efterNiva?.(n); }, { color: 'gradde', font: 'small' });
      button(g, p.x + bw + 4, by, bw, 24, fit(vidare.s, bw - 8, 'small'), () => { close(); vidare.gor(); G.efterNiva?.(n); }, { color: 'gul', font: 'small' });
      L.nivaVidare = [p.x + bw + 4, by, bw, 24];
    } else button(g, p.x + p.w / 2 - 50, by, 100, 24, t('Härligt!'), () => { close(); G.efterNiva?.(n); }, { color: 'gul' });
  },
  notis(g) {
    dim(g);
    const w = PW(260), h = 128, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Påminnelser?'), null);
    para(g, t('Vill du få en påminnelse när ett ägg kläcks, när Ljudtornet är laddat och när dagens gåva väntar?'), p.x, p.y + 2, p.w, { align: 'center' });
    const bw = (p.w - 4) >> 1;
    button(g, p.x, p.y + p.h - 24, bw, 22, t('Inte nu'), () => { declineAsk(); close(); }, { color: 'gradde', font: 'small' });
    button(g, p.x + bw + 4, p.y + p.h - 24, bw, 22, t('Ja, gärna'), () => { askOnce(); close(); }, { color: 'gron', icon: 'klocka', font: 'small' });
  },
  erbjudande(g) {
    dim(g);
    const pr = PRODUCTS.starter, w = PW(260), h = 140, [x, y] = center(w, h), p = panel(g, x, y, w, h, t('Startpaketet'), close);
    icon(g, 'gava', p.x + p.w / 2 - 8, p.y + 2);
    para(g, t(pr.desc), p.x, p.y + 22, p.w, { align: 'center' });
    text(g, fit(t('Finns kvar i butiken. Ingen brådska.'), p.w, 'small'), p.x + p.w / 2, p.y + 58, { font: 'small', align: 'center', color: C.brown });
    button(g, p.x + p.w / 2 - 60, p.y + p.h - 24, 120, 24, priceText('starter') || t('I appen'), async () => { const r = await buy('starter'); if (r === 'ok') { play('kop'); close(); G.efterKop?.('starter'); } else if (r === 'web') say(t('Köp finns i appen')); }, { color: 'orange' });
  },
};
const PASSA = (mark) => { const P2 = { ang: 'Lövträd', damm: 'Klippa', savann: 'Termitstack', skog: 'Gran', is: 'Isflak', djungel: 'Palm' }; return t(P2[mark] || 'Buske'); };

export function makeMenus(g0) {
  G = g0;
  return {
    get oppen() { return M.oppen === 'bygg' ? 'bygg:' + M.arg : M.oppen; },
    get open() { return !!M.oppen; },
    visa(namn, arg = null) {
      if (namn === 'bygg' && M.oppen === 'bygg' && M.arg === arg) { close(); return; }
      // butiken: varifrån den öppnades (p1) – källan som arg, annars rutan som var öppen, annars knappen i parken
      if (namn === 'butik') {
        const kalla = String((typeof arg === 'string' && arg) || M.oppen || (G.scen === 'start' ? 'start' : 'hud')).replace(/[^a-z0-9_]/g, '').slice(0, 20);
        G.st8Once?.('butik_oppnad'); G.st8?.('butik_oppnad:' + kalla); arg = kalla;
      }
      if (namn === 'nytt' && OVANPA.has(M.oppen)) M.stack.push({ oppen: M.oppen, arg: M.arg });
      else M.stack.length = 0;
      M.oppnadT = ui.t;
      M.oppen = namn; M.arg = arg; M.bokSel = M.bokSel || null; M.nivaScrollad = false; M.kodIn = undefined;
      if (namn !== 'bygg' && verktyg.typ !== 'titta' && namn !== 'nytt' && namn !== 'niva') valjVerktyg('titta');
      if (namn === 'erbjudande') G.st8Once?.('erbjudande_visat');
      play(namn === 'bygg' ? 'click' : 'oppna');
      G.guideDone?.('meny:' + namn);
    },
    stang(namn) { if (!namn) stangAlla(); else if (M.oppen === namn) close(); },
    draw(g, dt) {
      M.t += dt; ui.t += 0;
      // den undre rutan ritas först (utan att gå att trycka på), resultatet ovanpå
      const under = M.stack[M.stack.length - 1];
      if (under && DRAW[under.oppen]) {
        const [o, a] = [M.oppen, M.arg]; M.oppen = under.oppen; M.arg = under.arg;
        dim(g, 0.35); DRAW[under.oppen](g); M.oppen = o; M.arg = a;
        ui.block();
      }
      if (M.oppen && DRAW[M.oppen]) { if (M.oppen !== 'bygg' && M.oppen !== 'inh' && M.oppen !== 'obj' && M.oppen !== 'grind') dim(g, 0.35); DRAW[M.oppen](g); }
      if (M.msgT > 0) {
        M.msgT -= dt;
        const s = M.msg, w = Math.min(ui.W - 20, tw(s, 'med') + 20);
        nine(g, 'mork', (ui.W - w) / 2, ui.H - 64, w, 18);
        text(g, s, ui.W / 2, ui.H - 59, { align: 'center', color: C.cream });
      }
    },
    say,
    M,
  };
}
export { M as _M };
