// Game Center (s9): prestationer för arter och nivåer, och topplistor över parkens betyg, arterna och besökarna.
// Pluginet är vårt eget (ios-linux/mall/GameCenterPlugin.swift, jsName GameCenter, samma som Dino Zoo Tycoon och
// Imperium) och finns från bygge 1.1. Id:na skapas i App Store Connect med app/tools/asc-gamecenter.mjs och måste vara
// samma här. I 1.0-appen och på webben finns inget plugin: då gör modulen ingenting och knappen visas inte.
//   startGameCenter(G) sätter G.gc = { show(), native, signedIn } och startar en vakt som var 5:e sekund läser parken
//   och skickar det som blivit bättre. En prestation skickas en gång, en topplista bara när värdet blivit bättre.
import { save } from './state.js';
import { ARTER } from './data.js';
import { GRUPPER, samlad } from './samling.js';
import { rt } from './sim.js';

export const ACH = ['arter_5', 'arter_10', 'arter_20', 'arter_alla', 'niva_5', 'niva_10', 'niva_15', 'niva_20', 'samling', 'betyg_5', 'klack', 'besok_1000'];
export const LB = ['betyg', 'arter', 'besok'];
const PRE = 'pixelzoo.';
const KEY = 'pixelzoo.gc';

const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
// window.__gcTest: en låtsasplugin för prov i webbläsaren (samma metoder som GameCenterPlugin.swift)
const plug = () => { try { return (native() ? window.Capacitor?.Plugins?.GameCenter || null : null) || window.__gcTest || null; } catch { return null; } };
const fullAch = (id) => PRE + 'ach.' + id;
const fullLb = (id) => PRE + 'lb.' + id;

// mem.done: prestationer som Apple tagit emot · mem.best: bästa skickade per topplista
let mem;
try { mem = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { mem = {}; }
mem.done ||= []; mem.best ||= {};
const spara = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* fullt */ } };

let inne = false, upptagen = false;

// läget i parken: klara prestationer och topplistornas värden
export function lage() {
  const arter = Object.keys(save.kand || {}).length, lvl = save.lvl || 1;
  const klara = [];
  if (arter >= 5) klara.push('arter_5');
  if (arter >= 10) klara.push('arter_10');
  if (arter >= 20) klara.push('arter_20');
  if (arter >= ARTER.length) klara.push('arter_alla');
  for (const n of [5, 10, 15, 20]) if (lvl >= n) klara.push('niva_' + n);
  if (GRUPPER.some(samlad)) klara.push('samling');
  if ((rt.betyg || 0) >= 5) klara.push('betyg_5');
  if (ARTER.some((a) => a.via === 'agg' && save.kand?.[a.id])) klara.push('klack');
  if ((save.stat?.besok || 0) >= 1000) klara.push('besok_1000');
  return { klara, poang: { betyg: Math.round((rt.betyg || 0) * 10), arter, besok: save.stat?.besok || 0 } };
}

async function vakt() {
  const g = plug();
  if (!g || !inne || upptagen) return;
  upptagen = true;
  try {
    const { klara, poang } = lage();
    for (const k of klara) {
      const id = fullAch(k); if (mem.done.includes(id)) continue;
      const r = await g.reportAchievement({ id, percent: 100 }).catch(() => null);
      if (r?.ok) { mem.done.push(id); spara(); }
    }
    for (const [k, v] of Object.entries(poang)) {
      const id = fullLb(k); if (!(v > (mem.best[id] | 0))) continue;
      const r = await g.submitScore({ leaderboardId: id, score: Math.floor(v) }).catch(() => null);
      if (r?.ok) { mem.best[id] = Math.floor(v); spara(); }
    }
  } finally { upptagen = false; }
}

async function loggaIn() {
  const g = plug(); if (!g) return;
  try { inne = !!(await g.signIn())?.inloggad; } catch { inne = false; }
  if (inne) vakt();
}

// → 'ok' | 'login' (spelaren loggar in under Inställningar) | 'none' (inget Game Center, t.ex. 1.0-appen)
async function show() {
  const g = plug(); if (!g) return 'none';
  let r = null;
  try { r = await g.show(); } catch { r = null; }
  setTimeout(loggaIn, 4000);    // efter Apples inloggningsruta: läs läget igen och skicka det som väntar
  return r?.ok === false && r?.inloggad === false ? 'login' : 'ok';
}

export function startGameCenter(G) {
  const gc = { show, native: !!plug() };
  Object.defineProperty(gc, 'signedIn', { get: () => inne, enumerable: true });
  if (G) G.gc = gc;
  if (!plug()) return gc;
  setTimeout(loggaIn, 1500);
  setInterval(() => { vakt().catch(() => {}); }, 5000);
  try { document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (inne) vakt(); else loggaIn(); } }); } catch { /* inget dokument */ }
  return gc;
}
export const GC_IDS = { achievements: ACH.map(fullAch), leaderboards: LB.map(fullLb) };
