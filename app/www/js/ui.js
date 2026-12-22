// Gränssnittet, ritat i canvas i bildpunkter (heltalsskala, samma bildpunkt som parken). Utseendet är zooets eget:
// pergamentskyltar med träram, träband, gröna lövknappar och orange biljettknappar med en «läpp» som trycks ned.
// Allt ritas i kod (Drömgården-stilen); typsnitten är pixeltypsnitt med alla tecken för de 15 språken.
// Omedelbart läge: varje bildruta ritas allt om och knapparna registrerar sina träffytor.
import { spr, egen, blit, A } from './gfx.js';
import { play } from './sound.js';

const PAL = A.PAL, hex = A.css;
export const C = {
  ink: '#2a1c1e', paper: '#fff4dc', paper2: '#f2e0b8', paper3: '#e0c890', brown: '#7c4a2a', brown2: '#56321e',
  wood: '#c98e52', wood2: '#a46a3a', green: '#86c04a', green2: '#4c8a36', leaf: '#a8d65a', gold: '#f6d050', gold2: '#d8a030',
  red: '#c23e3a', red2: '#e8604c', blue: '#3d6cb8', sky: '#a8e4f0', cream: '#fff8ec', grey: '#8a8278', grey2: '#b0a898', lila: '#7a4ca8',
};

// ---------- typsnitt ----------
const F = { fonts: {} };
const img = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
export async function laddaTypsnitt() {
  try {
    const m = await (await fetch('assets/fonts.json', { cache: 'no-cache' })).json();
    await Promise.all(Object.entries(m.fonts).map(async ([k, v]) => { F.fonts[k] = { ...v, img: await img('assets/' + v.file), tint: new Map() }; }));
  } catch (e) { console.warn('typsnitt:', e); }
}
const FONT = { small: 'font_small', med: 'font_med', big: 'font_big' };
const fontOf = (font) => F.fonts[FONT[font || 'med']] || null;
function tinted(f, color) {
  let c = f.tint.get(color);
  if (c) return c;
  c = document.createElement('canvas'); c.width = f.img.width; c.height = f.img.height;
  const x = c.getContext('2d');
  x.drawImage(f.img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  f.tint.set(color, c);
  return c;
}
const fix = (s) => (s.includes('•') ? s.replaceAll('•', '•') : s);
const sysFont = (f) => `bold ${f.cap + 2}px -apple-system, 'Segoe UI', sans-serif`;
const sysCache = new Map(); let sysCtx = null;
function sysW(ch, f) {
  const k = f.cap + ch; let w = sysCache.get(k);
  if (w === undefined) { try { sysCtx ||= document.createElement('canvas').getContext('2d'); sysCtx.font = sysFont(f); w = Math.max(2, Math.ceil(sysCtx.measureText(ch).width)); } catch { w = f.space; } sysCache.set(k, w); }
  return w;
}
export function tw(s, font = 'med') {
  const f = fontOf(font); s = fix(String(s));
  if (!f) return s.length * (font === 'big' ? 9 : font === 'small' ? 4 : 6);
  let w = 0;
  for (const ch of s) { const g = f.glyphs[ch]; w += (ch === ' ' ? f.space : g ? g[1] : sysW(ch, f)) + 1; }
  return Math.max(0, w - 1);
}
// text(ctx, s, x, y, { font, color, align, shadow, outline }) – y = versalhöjdens överkant
export function text(ctx, s, x, y, o = {}) {
  s = fix(String(s));
  const font = o.font || 'med', f = fontOf(font), w = tw(s, font);
  const x0 = Math.round(o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x), y0 = Math.round(y);
  if (!f || !f.img) { ctx.fillStyle = o.color || C.ink; ctx.font = (font === 'big' ? 12 : font === 'small' ? 6 : 8) + 'px monospace'; ctx.textBaseline = 'top'; ctx.fillText(s, x0, y0); return w; }
  const top = y0 - (f.base - f.cap);
  const pass = (color, dx, dy) => {
    const im = tinted(f, color); let xx = x0 + dx;
    for (const ch of s) {
      const g = f.glyphs[ch];
      if (ch === ' ') { xx += f.space + 1; continue; }
      if (!g) { ctx.fillStyle = color; ctx.font = sysFont(f); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillText(ch, xx, y0 + dy + f.cap); xx += sysW(ch, f) + 1; continue; }
      ctx.drawImage(im, g[0], 0, g[1], f.h, xx, top + dy, g[1], f.h); xx += g[1] + 1;
    }
  };
  if (o.outline) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 2], [-1, 2], [1, 2]]) pass(o.outline, dx, dy);
  else if (o.shadow) pass(o.shadow, 0, 1);
  pass(o.color || C.ink, 0, 0);
  return w;
}
export const capH = (font = 'med') => fontOf(font)?.cap || (font === 'big' ? 11 : font === 'small' ? 5 : 7);
export const lineH = (font = 'med') => fontOf(font)?.lh || (font === 'big' ? 15 : font === 'small' ? 8 : 10);
export function wrap(s, maxW, font = 'med') {
  const out = [];
  for (const part of String(s).split('\n')) {
    let line = '';
    for (const w of part.split(/\s+/)) { const cand = line ? line + ' ' + w : w; if (tw(cand, font) <= maxW || !line) line = cand; else { out.push(line); line = w; } }
    out.push(line);
  }
  return out;
}
export function fit(s, maxW, font = 'med') {
  s = String(s);
  if (tw(s, font) <= maxW) return s;
  while (s.length > 1 && tw(s + '…', font) > maxW) s = s.slice(0, -1);
  return s + '…';
}
export function para(ctx, s, x, y, maxW, o = {}) {
  const font = o.font || 'med', lines = wrap(s, maxW, font), lh = o.lh || lineH(font);
  lines.forEach((l, i) => text(ctx, l, o.align === 'center' ? x + maxW / 2 : x, y + i * lh, o));
  return lines.length * lh;
}
export const paraH = (s, maxW, font = 'med', lh = 0) => wrap(s, maxW, font).length * (lh || lineH(font));

// ---------- 9-delade bitar, ritade i kod ----------
// hörnen är rundade i två steg, ljuset kommer uppifrån vänster och varje bit har en mörk ton nederst
const INK2 = 0x3a2420, M = A.mix;
const horn = (P, x, y, w, h, n = 2) => { for (let j = 0; j < n; j++) for (let i = 0; i < n - j; i++) for (const [a, b] of [[x + i, y + j], [x + w - 1 - i, y + j], [x + i, y + h - 1 - j], [x + w - 1 - i, y + h - 1 - j]]) P.px(a, b, -1); };
// en fylld, rundad platta: kant, ljus överkant och mörk underkant
function platta(P, x, y, w, h, [l, m, s], kant, n = 2) {
  P.rect(x, y, w, h, kant); horn(P, x, y, w, h, n);
  for (let j = 1; j < h - 1; j++) { const d = j < n ? n - j : j > h - 1 - n ? n - (h - 1 - j) : 1; const u = Math.max(1, d); P.rect(x + u, y + j, w - 2 * u, 1, j === 1 ? l : j === h - 2 ? s : m); if (j > 1 && j < h - 2) { P.px(x + u, y + j, M(l, m, 0.35)); P.px(x + w - 1 - u, y + j, M(m, s, 0.6)); } }
}
const PAPP = PAL.papper;
// pergamentet i en träram: mörk kant, ljust trä, skuggan ramen kastar på papperet och guldnitar i hörnen
function ritaPergament(P, w, h) {
  platta(P, 0, 0, w, h, [0xf0c088, 0xc48a50, 0x7c4c2c], INK2, 2);
  P.rect(2, 2, w - 4, h - 5, 0x80502e);
  P.rect(3, 3, w - 6, h - 7, PAPP[0]); P.rect(3, 3, w - 6, 1, M(PAPP[2], PAPP[3], 0.4)); P.rect(3, 3, 1, h - 7, PAPP[1]); P.rect(3, h - 5, w - 6, 1, PAPP[1]);
  for (const [x, y] of [[2, 2], [w - 4, 2], [2, h - 5], [w - 4, h - 5]]) { P.rect(x, y, 2, 2, 0xe0a838); P.px(x, y, 0xfff0a8); P.px(x + 1, y + 1, 0x8c5820); }
}
const NINE = {
  pergament: { w: 24, h: 24, s: 6, rita: (P) => ritaPergament(P, 24, 24) },
  // papperslappen: tunn kant och en skugga i nederkanten, så att den ligger på pergamentet
  lapp: { w: 16, h: 16, s: 5, rita: (P) => { platta(P, 0, 0, 16, 16, [0xfffaf0, PAPP[1], PAPP[3]], M(PAPP[4], 0x7c5030, 0.45), 2); P.rect(2, 13, 12, 1, PAPP[2]); } },
  bubbla: { w: 16, h: 16, s: 5, rita: (P) => { platta(P, 0, 0, 16, 16, [0xffffff, 0xfff8ec, 0xd8c4b0], INK2, 3); P.rect(3, 13, 10, 1, 0xf0e0cc); } },
  // träskylten: två brädor med ådring, fogar och guldspikar
  tra: { w: 24, h: 16, s: 5, rita: (P) => {
    platta(P, 0, 0, 24, 16, [0xf0bc80, 0xb87c48, 0x6c4028], INK2, 2);
    for (let y = 2; y < 14; y++) for (let x = 2; x < 22; x++) if (A.hash(x >> 2, y, 77) < 0.22) P.px(x, y, A.hash(x >> 2, y, 78) < 0.5 ? 0xcc9058 : 0xa06a3c);
    P.rect(1, 7, 22, 1, 0x7c4c2c); P.rect(1, 8, 22, 1, 0xd8a068); P.rect(1, 13, 22, 1, 0x8c5834);
    for (const [x, y] of [[2, 3], [20, 3], [2, 11], [20, 11]]) { P.px(x, y, 0xffe890); P.px(x + 1, y, 0xb07c28); }
  } },
  hud: { w: 16, h: 16, s: 5, rita: (P) => { platta(P, 0, 0, 16, 16, [0xf0c088, 0xb87c48, 0x7c4c2c], INK2, 2); P.rect(2, 2, 12, 11, PAPP[0]); P.rect(2, 2, 12, 1, PAPP[2]); P.rect(2, 3, 1, 10, PAPP[1]); P.rect(2, 12, 12, 1, PAPP[1]); } },
  mork: { w: 12, h: 12, s: 4, rita: (P) => { platta(P, 0, 0, 12, 12, [0x34201c, 0x5c3a2a, 0x7c5238], 0x2a1c1e, 2); } },
};
// knapparna: rundad platta med ljus båge upptill och en tjock läpp som försvinner när man trycker
const KNAPP = {
  gron: [0xc8ec78, 0x84c448, 0x549a3c, 0x346c30], orange: [0xffd488, 0xf49c3c, 0xcc6c2c, 0x8c4420], gul: [0xfff4a8, 0xf8cc48, 0xd09430, 0x8c5c20],
  gradde: [0xffffff, 0xfcecc8, 0xd8b888, 0x94704c], tra: [0xf0bc80, 0xb87c48, 0x8c5834, 0x56341f], rod: [0xffa48c, 0xe45848, 0xb03840, 0x742434],
  bla: [0xa8d0fc, 0x5490e0, 0x386cb8, 0x284880], lila: [0xdcb0f4, 0xa470d0, 0x7a4ca8, 0x4c2c78],
};
for (const [k, [l, b, s, m]] of Object.entries(KNAPP)) {
  const kant = M(m, 0x2a1c1e, 0.5);
  const knapp = (nere) => (P) => {
    const top = nere ? 2 : 0;
    if (!nere) { platta(P, 0, 2, 16, 14, [s, s, m], kant, 2); P.rect(1, 13, 14, 1, M(s, m, 0.35)); }
    platta(P, 0, top, 16, nere ? 14 : 13, [l, b, M(b, s, 0.55)], kant, 2);
    if (!nere) { P.rect(1, 12, 14, 1, s); P.rect(1, 13, 14, 1, M(s, m, 0.4)); P.rect(2, 14, 12, 1, m); }
    P.rect(2, top + 2, 12, 1, M(l, b, 0.55)); P.px(2, top + 1, 0xffffff); P.px(3, top + 1, M(l, 0xffffff, 0.5));
  };
  NINE['k_' + k] = { w: 16, h: 16, s: 5, rita: knapp(false) };
  NINE['k_' + k + '_n'] = { w: 16, h: 16, s: 5, rita: knapp(true) };
}

export function nine(ctx, name, x, y, w, h) {
  const d = NINE[name] || NINE.pergament;
  const s = egen('nine:' + name, d.w, d.h, d.rita), im = s.c, iw = d.w, ih = d.h;
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const sx = Math.min(d.s, w >> 1), sy = Math.min(d.s, h >> 1), mw = iw - 2 * sx, mh = ih - 2 * sy, cw = Math.max(0, w - 2 * sx), ch = Math.max(0, h - 2 * sy);
  ctx.drawImage(im, 0, 0, sx, sy, x, y, sx, sy);
  ctx.drawImage(im, iw - sx, 0, sx, sy, x + w - sx, y, sx, sy);
  ctx.drawImage(im, 0, ih - sy, sx, sy, x, y + h - sy, sx, sy);
  ctx.drawImage(im, iw - sx, ih - sy, sx, sy, x + w - sx, y + h - sy, sx, sy);
  if (cw) { ctx.drawImage(im, sx, 0, mw, sy, x + sx, y, cw, sy); ctx.drawImage(im, sx, ih - sy, mw, sy, x + sx, y + h - sy, cw, sy); }
  if (ch) { ctx.drawImage(im, 0, sy, sx, mh, x, y + sy, sx, ch); ctx.drawImage(im, iw - sx, sy, sx, mh, x + w - sx, y + sy, sx, ch); }
  if (cw && ch) ctx.drawImage(im, sx, sy, mw, mh, x + sx, y + sy, cw, ch);
}
export const icon = (ctx, name, x, y) => blit(ctx, spr('ikon', name), x, y);

// ---------- träffytor ----------
let regions = [], down = null, scrolls = new Map(), clipStack = [];
export const ui = {
  W: 400, H: 200, S: 4, safeL: 0, safeR: 0, t: 0,
  begin() { regions = []; clipStack = []; },
  hit(x, y, w, h, f, opt = {}) {
    const cl = clipStack[clipStack.length - 1];
    if (cl) { const x0 = Math.max(x, cl[0]), y0 = Math.max(y, cl[1]), x1 = Math.min(x + w, cl[0] + cl[2]), y1 = Math.min(y + h, cl[1] + cl[3]); if (x1 <= x0 || y1 <= y0) return; x = x0; y = y0; w = x1 - x0; h = y1 - y0; }
    regions.push({ x, y, w, h, f, opt });
  },
  block(x = 0, y = 0, w = ui.W, h = ui.H, f = null) { regions.push({ x, y, w, h, f: f || (() => {}), opt: { sound: false, block: true } }); },
  find(px, py) { for (let i = regions.length - 1; i >= 0; i--) { const r = regions[i]; if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return r; } return null; },
  pointerDown(px, py) { down = ui.find(px, py); return down; },
  pointerUp() { down = null; },
  tap(px, py) {
    const r = ui.find(px, py);
    if (!r) return false;
    if (r.opt.sound !== false && !r.opt.block) play(r.opt.sound || 'click');
    r.f(px, py);
    return true;
  },
  scroll(id, x, y, w, h, contentH) {
    let s = scrolls.get(id); if (!s) { s = { y: 0, x, y0: y, w, h, max: 0 }; scrolls.set(id, s); }
    Object.assign(s, { x, y0: y, w, h, max: Math.max(0, contentH - h), live: true });
    s.y = Math.max(0, Math.min(s.max, s.y));
    return s;
  },
  scrollAt(px, py) { for (const s of scrolls.values()) if (s.max > 0 && s.live && px >= s.x && px < s.x + s.w && py >= s.y0 && py < s.y0 + s.h) return s; return null; },
  markScrolls() { for (const s of scrolls.values()) s.live = false; },
  resetScroll(id) { const s = scrolls.get(id); if (s) s.y = 0; },
  clip(ctx, x, y, w, h) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); clipStack.push([x, y, w, h]); },
  unclip(ctx) { ctx.restore(); clipStack.pop(); },
};
const isDownAt = (x, y, w, h) => !!(down && down.x <= x + 1 && down.y <= y + 1 && down.x + down.w >= x + w - 1 && down.y + down.h >= y + h - 1 && down.w <= w + 8 && down.h <= h + 8);

// ---------- knappar ----------
const TXT = { gron: C.ink, orange: C.ink, gul: C.ink, gradde: C.ink, tra: C.paper, rod: C.paper, bla: C.paper, lila: C.paper };
// button(ctx, x, y, w, h, label, onTap, { color, icon, font, disabled, sub, sound, dot, aktiv })
export function button(ctx, x, y, w, h, label, onTap, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const color = o.color || 'gron', pressed = (isDownAt(x, y, w, h) || o.aktiv) && !o.disabled;
  nine(ctx, 'k_' + color + (pressed ? '_n' : ''), x, y, w, h);
  const dy = pressed ? 2 : 0, font = o.font || (h >= 24 ? 'big' : 'med');
  const ic = o.icon ? 16 + (label ? 3 : 0) : 0, lw = label ? tw(label, font) : 0;
  let cx = x + ((w - ic - lw) >> 1);
  const midY = y + ((h - 3) >> 1) + dy - (o.sub ? 4 : 0);
  if (o.icon) { icon(ctx, o.icon, cx, midY - 8); cx += ic; }
  if (label) text(ctx, label, cx, midY - (capH(font) >> 1), { font, color: o.disabled ? C.grey : TXT[color] });
  if (o.sub) text(ctx, o.sub, x + (w >> 1), y + h - 12 + dy, { font: 'small', align: 'center', color: TXT[color] });
  if (o.disabled) { ctx.fillStyle = 'rgba(255,244,220,0.45)'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); }
  if (o.dot) prick(ctx, x + w - 5, y - 2);
  const pad = Math.max(0, Math.min(4, Math.ceil((26 - h) / 2)));
  if (onTap) ui.hit(x, y - pad, w, h + 2 * pad, () => { if (o.disabled) { play('fel'); o.onDisabled?.(); return; } onTap(); }, { sound: o.disabled ? false : (o.sound || 'click') });
}
// fyrkantig ikonknapp (HUD:ens knappar) med etikett under
export function iconButton(ctx, x, y, name, onTap, o = {}) {
  const sz = o.size || 24;
  button(ctx, x, y, sz, sz, '', onTap, { color: o.color || 'gradde', icon: name, dot: o.dot, aktiv: o.aktiv, sound: o.sound, disabled: o.disabled });
  if (o.label) { const b = tw(o.label, 'small') / 2 + 2; text(ctx, o.label, Math.max(b, Math.min(ui.W - b, x + sz / 2)), y + sz + 2, { font: 'small', align: 'center', color: C.paper, outline: C.ink }); }   // aldrig utanför skärmen
  if (o.badge !== undefined && o.badge !== null) {
    const s = String(o.badge), bw = Math.max(9, tw(s, 'small') + 5);
    ctx.fillStyle = C.ink; ctx.fillRect(x + sz - bw + 3, y + sz - 9, bw, 9); ctx.fillStyle = o.badgeColor || C.red; ctx.fillRect(x + sz - bw + 4, y + sz - 8, bw - 2, 7);
    text(ctx, s, x + sz - bw / 2 + 3, y + sz - 7, { font: 'small', align: 'center', color: o.badgeInk || C.cream });
  }
}
export function prick(ctx, x, y) {   // rött märke, rund knopp
  const s = egen('ui:prick', 9, 9, (P) => { for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const d = Math.hypot(i - 4, j - 4); if (d < 4.4) P.px(i, j, d > 3.4 ? 0x5c1c28 : i + j < 6 ? 0xff8c74 : i + j > 10 ? 0xb43040 : 0xe84c44); } P.px(3, 2, 0xfff0e0); P.px(2, 3, 0xffc8b8); });
  blit(ctx, s, x - 2, y - 2 - Math.round(Math.abs(Math.sin(ui.t * 4))));
}
// panel med träskylt och stängknapp → inre rektangel
export function panel(ctx, x, y, w, h, title, onClose) {
  x = Math.round(x); y = Math.round(y);
  nine(ctx, 'pergament', x, y, w, h);
  ui.block(x, y, w, h);
  let top = y + 8;
  if (title) {
    const tw0 = Math.min(w - 40, tw(title, 'big') + 24);
    nine(ctx, 'tra', x + ((w - tw0) >> 1), y - 9, tw0, 22);
    text(ctx, title, x + (w >> 1), y - 3, { font: 'big', align: 'center', color: C.paper, shadow: C.brown2 });
    top = y + 18;
  }
  if (onClose) button(ctx, x + w - 21, y - 8, 22, 20, '', onClose, { color: 'rod', icon: 'stang', sound: 'close' });
  return { x: x + 8, y: top, w: w - 16, h: y + h - top - 8 };
}
// stapel: v 0..1, färg
export function bar(ctx, x, y, w, v, h = 6, farg = C.green) {
  x = Math.round(x); y = Math.round(y);
  const f = Math.round((w - 2) * Math.max(0, Math.min(1, v)));
  ctx.fillStyle = C.brown2; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
  ctx.fillStyle = '#c8a878'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.fillStyle = '#e4cca0'; ctx.fillRect(x + 1, y + 2, w - 2, h - 3);
  if (f > 0) {
    ctx.fillStyle = farg; ctx.fillRect(x + 1, y + 1, f, h - 2);
    ctx.fillStyle = 'rgba(255,255,240,.5)'; ctx.fillRect(x + 1, y + 1, f, 1); ctx.fillStyle = 'rgba(60,24,40,.25)'; ctx.fillRect(x + 1, y + h - 2, f, 1);
    if (f < w - 2) ctx.fillRect(x + f, y + 1, 1, h - 2);
  }
}
export const dim = (ctx, a = 0.45) => { ctx.fillStyle = `rgba(42,28,30,${a})`; ctx.fillRect(0, -120, ui.W + 2, ui.H + 240); };   // även bakom klockan och hemlinjen
export const fmtTid = (s) => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`; };
// pil som pekar nedåt mot (x, y) (guiden)
export function pil(ctx, x, y) {
  const s = egen('ui:pil', 17, 19, (P) => { for (let j = 0; j < 17; j++) { const r = j < 8 ? 3 : 16 - j - 1; for (let i = -r; i <= r; i++) P.px(8 + i, j + 1, i < -r + 2 || j === 0 ? 0xfff4a8 : i > r - 2 ? 0xd08c28 : 0xf8cc48); } P.kontur(); });
  blit(ctx, s, Math.round(x) - 8, Math.round(y - Math.abs(Math.sin(ui.t * 5)) * 4) - 18);
}
export { hex };
