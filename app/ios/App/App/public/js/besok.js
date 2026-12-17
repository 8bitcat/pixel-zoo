// Besök en väns zoo (s7). Vår park laddas upp som en liten ögonblicksbild (mark som körlängder, byggnader och hägn
// med antal djur). Hos en vän lånar spelet save: vännens park läggs in, vår egen ligger i state.vakt.hemma (persist sparar
// den i stället) och läggs tillbaka med «Hem». Man kan titta, panorera och zooma, och gilla en gång per vän och dag:
// båda får mynt (vännen när hen öppnar spelet nästa gång).
import { save, persist, vakt } from './state.js';
import { rt, W, H, byggOcc, byggDjur, byggPersonal, satVisning } from './sim.js';
import { ART, BYGG, MARK } from './data.js';
import { sparaPark, besokPark, gillaPark, nameText } from './vanner.js';
import { ui, C, text, nine, button, fit } from './ui.js';
import { t } from './i18n.js';
import { stjarnor } from './game.js';

export const GILLA_KR = 100;
export const B = { pa: false, kod: '', namn: '', lvl: 1, betyg: 0, gillat: false, vantar: false, hem: null };

// ---------- ögonblicksbilden ----------
export function packa() {
  if (!save.mark || save.mark.length !== W * H) return null;
  const m = save.mark, md = [], runs = [];
  for (let i = 0; i < m.length;) {
    let j = i; while (j < m.length && m[j] === m[i]) j++;
    let k = md.indexOf(m[i]); if (k < 0) { k = md.length; md.push(m[i]); }
    runs.push(k, j - i); i = j;
  }
  const inh = save.inh.map((e) => [e.x, e.y, e.w, e.h, e.mark, e.art || '', e.djur.length]);
  let obj = save.obj.map((o) => (o.vild ? [o.typ, o.x, o.y, 1] : [o.typ, o.x, o.y]));
  const ut = () => JSON.stringify({ v: 1, lvl: save.lvl, betyg: save.betyg || 0, per: [save.personal.skotare || 0, save.personal.stadare || 0], md, m: runs, inh, obj });
  let s = ut();
  if (s.length > 30000) { obj = obj.filter((o) => !o[3]); s = ut(); }     // vilda träd först
  return s.length <= 36000 ? s : null;
}
let sist = '';
export async function laddaUpp() {
  if (vakt.hemma) return;
  if (/^(127\.|localhost)/.test(location.hostname) && !window.__pz?.parkTest) return;   // röktesterna laddar inte upp
  const s = packa(); if (!s) return;
  if (s === sist) return;
  const r = await sparaPark(s);
  if (r.ok) sist = s;
}

// ---------- vännens park ----------
function packaUpp(p) {
  if (!p || p.v !== 1 || !Array.isArray(p.md) || !Array.isArray(p.m)) return null;
  const mark = [];
  for (let i = 0; i + 1 < p.m.length && mark.length <= W * H; i += 2) {
    const v = p.md[p.m[i]] === 'gang' ? 'gang' : 'gras';
    for (let n = 0; n < Math.min(W * H, p.m[i + 1] | 0); n++) mark.push(v);
  }
  if (mark.length !== W * H) return null;
  const ok = (x, y, w, h) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x + w <= W && y + h <= H;
  let id = -1;
  const inh = (Array.isArray(p.inh) ? p.inh : []).filter((e) => Array.isArray(e) && ok(e[0], e[1], e[2], e[3]) && e[2] >= 4 && e[3] >= 4).map(([x, y, w, h, mk, art, n]) => {
    const a = ART[art] ? art : null, k = a ? Math.max(0, Math.min(12, n | 0)) : 0;
    return { id: id--, x, y, w, h, mark: MARK[mk] ? mk : 'ang', art: a, djur: Array.from({ length: k }, () => ({ art: a, fodd: 0 })), avel: 0 };
  });
  const obj = (Array.isArray(p.obj) ? p.obj : []).filter((o) => Array.isArray(o) && BYGG[o[0]] && ok(o[1], o[2], BYGG[o[0]].tw, BYGG[o[0]].th))
    .map(([typ, x, y, vild]) => ({ id: id--, typ, x, y, ...(vild ? { vild: 1 } : {}) }));
  const per = Array.isArray(p.per) ? p.per : [];
  return { mark, inh, obj, skrap: [], personal: { skotare: Math.min(20, per[0] | 0), stadare: Math.min(20, per[1] | 0) } };
}

// hämtar parken och går dit → { ok } eller { ok: false, fel }
export async function besok(kod) {
  if (B.pa || B.vantar) return { ok: false, fel: 'upptagen' };
  B.vantar = true;
  const r = await besokPark(kod);
  B.vantar = false;
  if (!r.ok) return r;
  const park = packaUpp(r.park);
  if (!park) return { ok: false, fel: 'park' };
  vakt.hemma = { mark: save.mark, inh: save.inh, obj: save.obj, skrap: save.skrap, personal: save.personal };
  B.hem = { besok: rt.besok, personal: rt.personal, djur: rt.djur, zon: rt.zon };
  Object.assign(save, park);
  byggOcc(); byggDjur(); byggPersonal(); satVisning(true);
  rt.markAndrad = true; rt.kantAndrad = true;
  Object.assign(B, { pa: true, kod, namn: nameText(r.namn), lvl: Math.max(1, r.park.lvl | 0), betyg: Math.max(0, Math.min(5, +r.park.betyg || 0)), gillat: !!r.gillat });
  try { window.stats8?.h('van_besok'); } catch { /* ok */ }
  return { ok: true };
}
export function hem() {
  if (!vakt.hemma) return;
  Object.assign(save, vakt.hemma); vakt.hemma = null;
  satVisning(false);
  byggOcc();
  Object.assign(rt, B.hem); B.hem = null;
  rt.markAndrad = true; rt.kantAndrad = true;
  B.pa = false;
  persist();
}
// gilla: mynt till oss direkt när servern säger att det är en ny gillning i dag
export async function gilla() {
  if (B.gillat || B.vantar) return { ok: false };
  B.vantar = true;
  const r = await gillaPark(B.kod);
  B.vantar = false;
  if (r.ok) { B.gillat = true; if (r.ny) { save.kr += GILLA_KR; persist(); try { window.stats8?.h('van_gilla'); } catch { /* ok */ } } }
  return r;
}

// ---------- skärmen hos vännen ----------
export function ritaBesokHud(g, { hemKnapp, gillaKnapp }) {
  const x0 = ui.safeL + 3, x1 = ui.W - ui.safeR - 3, w = x1 - x0;
  // överst: vännens namn, nivå och stjärnor, och Hem
  nine(g, 'pergament', x0, 3, w - 58, 36);
  text(g, fit(B.namn, w - 66), x0 + 5, 7, { color: C.ink });
  text(g, t('Nivå {0}', B.lvl), x0 + 5, 22, { font: 'small', color: C.brown });
  stjarnor(g, x0 + 44, 18, B.betyg, 9);
  button(g, x1 - 54, 5, 54, 32, t('Hem'), hemKnapp, { color: 'gradde', icon: 'hem', font: 'small' });
  // nederst: Gilla (en gång per dag)
  const bw = Math.min(170, w - 20), bx = (ui.W - bw) >> 1, by = ui.H - 50;
  if (B.gillat) {
    nine(g, 'mork', bx, by, bw, 30);
    text(g, t('Du har gillat zoot i dag'), ui.W >> 1, by + 11, { align: 'center', color: C.cream });
  } else {
    button(g, bx, by, bw, 30, t('Gilla zoot'), gillaKnapp, { color: 'gron', icon: 'hjarta', font: 'med', disabled: B.vantar });
    text(g, t('+{0} mynt till er båda', GILLA_KR), ui.W >> 1, by + 33, { font: 'small', align: 'center', color: C.cream, outline: C.ink });
  }
}
