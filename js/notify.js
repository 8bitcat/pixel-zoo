// Notiserna (grundreglerna: notiser som får folk att komma tillbaka + push från vår egen server).
// - Lokala notiser schemaläggs när appen går i bakgrunden: saxarna har fångat fullt («tre fiskar väntar på isen»),
//   norrskenet tänds i kväll, den rökta fisken är klar, en räddningsnotis på kvällen om streaken håller på att gå ut,
//   «kom tillbaka» nästa dag vid den tid spelaren brukar spela och efter tre och sju dagar.
//   Texterna roteras (12 varianter) så att samma inte kommer två gånger i rad.
// - Pushkoden skickas till frostline.8bitcat.io (server/), som skickar vänpush («X drog just upp en 4,2 kg gädda»)
//   och en kom-tillbaka-push till den som inte öppnat spelet på 6 dagar.
// Regler: högst 2 lokala per dag, inga 21–08, lov frågas efter andra landade fisken (inte vid start) med spelets egen
// ruta före Apples, och efter 14 dagar utan appen kommer inget mer lokalt.
// Läget sparas för sig (frostline.notis), så att «Börja om» inte frågar om lov igen.
import { t } from './i18n.js';
import { streakNow, giftReady } from './gavor.js';
import { save } from './state.js';
import { fullAt, waiting, nextAurora, linesOut } from './game.js';
import { hello } from './vanner.js';

const KEY = 'frostline.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const H = 3600000, DAY = 24 * H;
const IDS = { tomorrow: 501, streak: 502, back3: 503, back7: 504, full: 505, aurora: 506, smoke: 507 };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };

function read() { try { return { asked: false, token: '', hours: [], rot: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hours: [], rot: 0 }; } }
const N = read();
function persistN() { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ingen lagring */ } }
export const pushToken = () => (N.on === false ? '' : N.token);

// roterande texter för «kom tillbaka i morgon»
const DAILY_TEXTS = [
  'Isen håller i dag. Dina saxar väntar på Norrsjön.',
  'Abborrarna nappar i dag. Dags att pimpla?',
  'Inga har nyrökt fisk i kiosken. Kom förbi!',
  'Morfars stuga väntar på dig vid sjön.',
  'En ny art kanske simmar under isen i dag.',
  'Dagens fångstuppdrag är klara att ta.',
  'Snön har lagt sig. Perfekt dag för isfiske.',
  'Borra ett nytt hål – vem vet vad som nappar?',
  'Fiskjournalen har tomma sidor kvar.',
  'Kaminen är tänd i stugan. Fem lugna minuter på isen?',
  'Gäddorna rör sig i vassen i dag.',
  'Kylan biter, men fisken nappar.',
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
  if (!todayTaken && n >= 2 && new Date(now).getHours() < 19) out.push({ id: IDS.streak, prio: 1, t: at(0, 19, 30), body: t('Din streak på {0} dagar går ut i kväll. Ett tryck på dagens gåva räddar den!', n), open: 'gava' });
  // saxarna: när isboxen är full
  const fa = linesOut() ? fullAt(now) : null;
  if (fa && fa > now + 30 * 60000) out.push({ id: IDS.full, prio: 0, t: fa, body: t('Saxarna har fått napp – {0} fiskar väntar på isen.', waiting(fa).n), open: 'saxar' });
  // norrskenet: kvarten innan det tänds
  const na = nextAurora(now);
  if (na) out.push({ id: IDS.aurora, prio: 0, t: na.ms - 15 * 60000, body: t('Norrskenet tänds i kväll kl 19. Silvergäddan är vaken.'), open: 'norrsken' });
  // rökeriet
  if (save.smoker && save.smoker.klar > now) out.push({ id: IDS.smoke, prio: 2, t: save.smoker.klar + 60000, body: t('Den rökta fisken är klar i kiosken.'), open: 'rok' });
  out.push({ id: IDS.tomorrow, prio: 2, t: at(1, usualHour()), body: pick(0), open: 'dagens' });
  if (todayTaken && n >= 2) out.push({ id: IDS.streak, prio: 1, t: at(1, 19, 30), body: t('Din streak på {0} dagar går ut i kväll. Ett tryck på dagens gåva räddar den!', n), open: 'gava' });
  out.push({ id: IDS.back3, prio: 3, t: at(3, 17), body: pick(1), open: 'dagens' });
  out.push({ id: IDS.back7, prio: 3, t: at(7, 17, 30), body: t('Inga undrar var du är. Morfars stuga och en gåva väntar.'), open: 'gava' });
  for (const x of out) { x.t = allowed(x.t); x.title = 'Frostline Angler'; }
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
    if (list.length) await ln.schedule({ notifications: list.map((x) => ({ id: x.id, title: x.title, body: x.body, extra: { open: x.open || 'dagens' }, schedule: { at: new Date(x.t), allowWhileIdle: true } })) });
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
  const open = (extra) => { st8('notis_oppnad'); const o = extra?.open || (extra?.typ === 'van' ? 'vanner' : 'dagens'); G.deepLink?.(o); };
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
