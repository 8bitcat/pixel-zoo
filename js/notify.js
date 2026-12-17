// Notiserna (grundreglerna: notiser som får folk att komma tillbaka + push från vår egen server).
// - Lokala notiser schemaläggs när appen går i bakgrunden: ägget i kläckeriet har kläckts, Ljudtornets lockrop är
//   fulladdade, kassan vid grinden är full (borta-inkomstens tak), en räddningsnotis på kvällen om sviten håller på
//   att gå ut, «kom tillbaka» nästa dag vid den tid spelaren brukar spela och efter tre och sju dagar.
//   Texterna roteras (12 varianter) så att samma inte kommer två gånger i rad.
// - Pushkoden skickas till pixelzoo.8bitcat.io (server/), som skickar vänpush och en kom-tillbaka-push till den som
//   inte öppnat spelet på 6 dagar.
// Regler: högst 2 lokala per dag, inga 21–08, lov frågas efter första framgången (inte vid start) med spelets egen
// ruta före Apples, och efter 14 dagar utan appen kommer inget mer lokalt.
// Läget sparas för sig (pixelzoo.notis), så att «Börja om» inte frågar om lov igen.
import { t } from './i18n.js';
import { streakNow, giftReady } from './gavor.js';
import { save } from './state.js';
import { klackeri } from './sim.js';
import { ladMax, ladTid, dagensSpar } from './rop.js';
import { FAMILJ } from './data.js';
import { hello } from './vanner.js';

const KEY = 'pixelzoo.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const H = 3600000, DAY = 24 * H;
const IDS = { tomorrow: 501, streak: 502, back3: 503, back7: 504, agg: 505, rop: 506, kassa: 507 };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };

function read() { try { return { asked: false, token: '', hours: [], rot: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hours: [], rot: 0 }; } }
const N = read();
function persistN() { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ingen lagring */ } }
export const pushToken = () => (N.on === false ? '' : N.token);

// roterande texter för «kom tillbaka i morgon»
const DAILY_TEXTS = [
  'Djuren undrar var du är. Besökarna står redan vid grinden!',
  'Dagens gåva väntar i zooet.',
  'Ljudtornet är laddat. Vem svarar på ditt lockrop i dag?',
  'Pingvinerna vill ha nya grannar. Bygg en inhägnad till?',
  'Kioskerna har sålt slut på glass. Dags att titta till parken?',
  'Ett sällsynt djur kanske hörs i skogen i dag.',
  'Dagens uppdrag är klara att ta i zooet.',
  'Solen skiner över parken. Perfekt zoodag!',
  'Djurboken har tomma sidor kvar.',
  'Besökarna frågar efter fler djur. Spela ett lockrop!',
  'Det har kommit skräp på gångarna. Dags för en runda?',
  'Fem lugna minuter i ditt eget zoo?',
];
function allowed(ms) {
  const d = new Date(ms);
  if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0);
  return d.getTime();
}
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };
// tiden spelaren brukar spela (medianen av de senaste starterna), annars nu
function usualHour() {
  const hs = N.hours.slice().sort((a, b) => a - b);
  const h = hs.length ? hs[hs.length >> 1] : new Date().getHours();
  return Math.min(20, Math.max(9, h));
}

// alla notiser som borde ligga i kö just nu: [{ id, t, body }]
export function plan(now = Date.now()) {
  const out = [], n = streakNow(now), todayTaken = !giftReady(now);
  const pick = (k) => t(DAILY_TEXTS[(N.rot + k) % DAILY_TEXTS.length]);
  // i dag: streaken går ut i kväll (bara om dagens gåva inte är tagen och streaken är värd att rädda)
  if (!todayTaken && n >= 2 && new Date(now).getHours() < 19) out.push({ id: IDS.streak, prio: 1, t: at(0, 19, 30), body: t('Din svit på {0} dagar går ut i kväll. Ett tryck på dagens gåva räddar den!', n), open: 'gava' });
  // kläckeriet: det första ägget som blir klart
  const k = klackeri(), agg = (k?.platser || []).map((p) => p.klar).filter((x) => x > now + 10 * 60000).sort((x, y) => x - y)[0];
  if (agg) out.push({ id: IDS.agg, prio: 0, t: agg, body: t('Ett ägg har kläckts i Kläckeriet! Kom och se vem det blev.'), open: 'klackeri' });
  // Ljudtornet: när lockropen är fulladdade
  const r = save.rop;
  if (r && r.laddning < ladMax()) { const full = (r.t || now) + (ladMax() - r.laddning) * ladTid(); if (full > now + 30 * 60000) out.push({ id: IDS.rop, prio: 1, t: full, body: t('Ljudtornet är fulladdat. Spela ett lockrop och se vem som svarar!'), open: 'ljudtorn' }); }
  // kassan vid grinden når taket efter två timmar
  if ((save.inh || []).some((e) => e.djur.length)) out.push({ id: IDS.kassa, prio: 2, t: now + 2.2 * H, body: t('Kassan vid grinden är full. Hämta mynten innan besökarna går hem!'), open: 'spel' });
  // i morgon: vilken familj som är dagens djurspår (lockar spelaren tillbaka dag 2 med något konkret)
  const sp = dagensSpar(at(1, 12));
  out.push(sp ? { id: IDS.tomorrow, prio: 2, t: at(1, usualHour()), body: t('Dagens djurspår: {0}. Dubbel chans på sällsynta djur i Ljudtornet!', t(FAMILJ[sp].namn)), open: 'ljudtorn' } : { id: IDS.tomorrow, prio: 2, t: at(1, usualHour()), body: pick(0), open: 'spel' });
  if (todayTaken && n >= 2) out.push({ id: IDS.streak, prio: 1, t: at(1, 19, 30), body: t('Din svit på {0} dagar går ut i kväll. Ett tryck på dagens gåva räddar den!', n), open: 'gava' });
  out.push({ id: IDS.back3, prio: 3, t: at(3, 17), body: pick(sp ? 0 : 1), open: 'spel' });
  out.push({ id: IDS.back7, prio: 3, t: at(7, 17, 30), body: t('Djuren saknar dig. En gåva väntar i zooet.'), open: 'gava' });
  for (const x of out) { x.t = allowed(x.t); x.title = 'Pixel Zoo'; }
  const perDay = new Map(), keep = [];
  for (const x of out.sort((a, b) => a.prio - b.prio)) { const d = new Date(x.t).toDateString(), c = perDay.get(d) || 0; if (c < 2) { perDay.set(d, c + 1); keep.push(x); } }
  return keep.filter((x) => x.t > now && x.t < now + 14 * DAY).sort((a, b) => a.t - b.t);
}

async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function schedule() {
  const ln = LN(); if (!ln || N.on === false || !(await granted())) return;
  try {
    await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }).catch(() => {});
    const list = plan();
    N.rot = (N.rot + 2) % DAILY_TEXTS.length; persistN();
    if (list.length) await ln.schedule({ notifications: list.map((x) => ({ id: x.id, title: x.title, body: x.body, extra: { open: x.open || 'spel' }, schedule: { at: new Date(x.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
async function clearLocal() { const ln = LN(); if (!ln) return; try { await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }); } catch { /* ok */ } }

async function registerPush() {
  const pn = PN(); if (!pn) return;
  try {
    const p = await pn.checkPermissions();
    if (p?.receive === 'prompt') await pn.requestPermissions();
    if ((await pn.checkPermissions())?.receive === 'granted') await pn.register();
  } catch { /* ok */ }
}

// efter spelets egen ruta: iOS-rutan en gång (lokala notiser), sedan push
export async function askOnce() {
  const ln = LN(); if (!ln || N.asked) return;
  N.asked = true; persistN();
  try {
    if ((await ln.checkPermissions())?.display === 'prompt') {
      const r = await ln.requestPermissions();
      st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej');
    }
  } catch { /* ok */ }
  registerPush();
}
export const canAsk = () => !!LN() && !N.asked;
// «Inte nu» i spelets ruta: frågan ställs inte igen (kan slås på i inställningarna)
export function declineAsk() { N.asked = true; persistN(); st8('notis_nej'); }
export const notisOn = () => N.asked && N.on !== false;
export const notisAvailable = () => !!LN();
export function setNotis(on) {
  N.on = !!on; persistN();
  if (on && !N.asked) askOnce(); else if (on) registerPush();
  if (!on) clearLocal();
  hello();
}

// vid start: lyssna på tryck (djuplänk: notisen öppnar dagens skur eller gåvan), pushkoden till servern,
// schemalägg när appen göms
export function startNotify(G) {
  const h = new Date().getHours(); N.hours.push(h); if (N.hours.length > 14) N.hours.shift(); persistN();
  const ln = LN(), pn = PN();
  const open = (extra) => { st8('notis_oppnad'); const o = extra?.open || (extra?.typ === 'van' ? 'vanner' : 'spel'); G.deepLink?.(o); };
  if (ln) ln.addListener?.('localNotificationActionPerformed', (e) => open(e?.notification?.extra));
  if (pn) {
    pn.addListener?.('registration', (tok) => { if (tok?.value) { N.token = tok.value; persistN(); hello(); } });
    pn.addListener?.('pushNotificationActionPerformed', (e) => open(e?.notification?.data));
    if (N.asked && N.on !== false) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else { clearLocal(); hello(); } });
  clearLocal();
  hello();
}
export const _notis = { N, plan, DAILY_TEXTS };
