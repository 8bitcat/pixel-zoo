// DAGENS GÅVA och sviten (dagar i rad). Sju kort, ett per kalenderdag man öppnar spelet. En missad dag tar
// inte bort något: kortserien fortsätter där man var. Sviten är förlåtande: ett frysskydd räddar en missad dag
// (man får ett nytt var sjunde dag i rad, högst två), och 3, 7, 14 och 30 dagar firas med extra mynt. Dagen räknas på telefonens lokala datum.
// Läget sparas för sig (pixelzoo.gavor), så att «Börja om» inte tar bort sviten.
import { save, persist } from './state.js';
const KEY = 'pixelzoo.gavor';
// coins = mynt; dag 5 är en mysterielåda, dag 7 det största
// kort: kort = lockropskort, guld = guldkort (minst Sällsynt), agg = ett vildägg i kläckeriet
export const CARDS = [
  { coins: 300 }, { coins: 400 }, { coins: 200, kort: 1 }, { coins: 600 }, { mystery: true }, { coins: 800 }, { coins: 1500, guld: 1, big: true },
];
// från och med andra veckan ligger det också ett ägg med en art man saknar i korten dag 3, 6 och 7 (alltså dag 10, 13 och 14)
export const nyttAgg = (ix) => gv.weeks >= 1 && (ix === 2 || ix === 5 || ix === 6);
export const MILESTONES = [{ n: 3, coins: 500 }, { n: 7, coins: 1500 }, { n: 14, coins: 3000 }, { n: 30, coins: 8000 }];
function read() { try { return { ix: 0, last: '', streak: 0, freeze: 1, best: 0, weeks: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ix: 0, last: '', streak: 0, freeze: 1, best: 0, weeks: 0 }; } }
export const gv = read();
function persistG() { try { localStorage.setItem(KEY, JSON.stringify(gv)); } catch { /* ingen lagring */ } }

export const dayKey = (ms = Date.now()) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const daysBetween = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 864e5);

export const giftReady = (now = Date.now()) => gv.last !== dayKey(now);
// sviten som gäller i dag (innan dagens kort tas): bruten först efter fler missade dagar än frysskydden räcker till
export function streakNow(now = Date.now()) {
  if (!gv.last) return 0;
  const gap = daysBetween(gv.last, dayKey(now));
  if (gap <= 1) return gv.streak;
  return gap - 1 <= gv.freeze ? gv.streak : 0;
}
export const freezes = () => gv.freeze;
export const nextMilestone = (n = streakNow()) => MILESTONES.find((m) => m.n > n) || null;

// tar emot dagens kort → { card, ix, tips, grow, rare, streak, usedFreeze, milestone } eller null om redan taget
export function claim(now = Date.now()) {
  if (!giftReady(now)) return null;
  const today = dayKey(now), gap = gv.last ? daysBetween(gv.last, today) : 1;
  let usedFreeze = 0;
  if (gap <= 1) gv.streak += 1;
  else if (gap - 1 <= gv.freeze) { usedFreeze = gap - 1; gv.freeze -= usedFreeze; gv.streak += 1; }
  else gv.streak = 1;
  gv.last = today; gv.best = Math.max(gv.best, gv.streak);
  if (gv.streak % 7 === 0) gv.freeze = Math.min(2, gv.freeze + 1);
  const ix = gv.ix % 7, card = CARDS[ix];
  const out = { card, ix, coins: card.coins || 0, streak: gv.streak, usedFreeze, milestone: null, nyttAgg: nyttAgg(ix) };
  if (card.mystery) {
    let h = 0; for (const c of today) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const m = h % 3;
    if (m === 0) out.coins = 1500; else if (m === 1) out.kort = 2; else out.agg = 1;
  }
  out.kort = (out.kort || 0) + (card.kort || 0); out.guld = card.guld || 0;
  if (ix === 6) gv.weeks += 1;
  gv.ix = (gv.ix + 1) % 7;
  const ms = MILESTONES.find((m) => m.n === gv.streak);
  if (ms) { out.milestone = ms; out.coins += ms.coins || 0; }
  save.kr += out.coins; save.rop.kort += out.kort || 0; save.rop.guld += out.guld || 0;
  persistG(); persist();
  return out;
}
export const _gavor = { gv, persistG };
