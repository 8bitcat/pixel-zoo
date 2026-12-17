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
// pergament: ljust papper, 1 bildpunkt mörkbrun kant, ljus överkant, mörk underkant, små hörnprydnader
function ritaPergament(P, w, h, papper = PAL.papper) {
  P.rect(1, 1, w - 2, h - 2, papper[0]);
  P.rect(1, h - 3, w - 2, 2, papper[2]); P.rect(1, h - 4, w - 2, 1, papper[1]);
  P.rect(2, 1, w - 4, 1, PAL.vitt[0]);
  P.ram(0, 0, w, h, PAL.tra[4]);
  P.px(0, 0, -1); P.px(w - 1, 0, -1); P.px(0, h - 1, -1); P.px(w - 1, h - 1, -1);
  P.px(1, 1, PAL.tra[4]); P.px(w - 2, 1, PAL.tra[4]); P.px(1, h - 2, PAL.tra[4]); P.px(w - 2, h - 2, PAL.tra[4]);
  for (const [x, y] of [[3, 3], [w - 4, 3], [3, h - 6], [w - 4, h - 6]]) P.px(x, y, papper[3]);
}
const NINE = {
  pergament: { w: 24, h: 24, s: 6, rita: (P) => ritaPergament(P, 24, 24) },
  lapp: { w: 16, h: 16, s: 5, rita: (P) => { P.rect(1, 1, 14, 14, PAL.papper[1]); P.rect(1, 13, 14, 2, PAL.papper[2]); P.rect(2, 1, 12, 1, PAL.papper[0]); P.ram(0, 0, 16, 16, PAL.papper[4]); P.px(0, 0, -1); P.px(15, 0, -1); P.px(0, 15, -1); P.px(15, 15, -1); } },
  bubbla: { w: 16, h: 16, s: 5, rita: (P) => { P.rect(1, 1, 14, 14, PAL.vitt[0]); P.rect(1, 13, 14, 2, PAL.vitt[1]); P.ram(0, 0, 16, 16, PAL.tra[4]); P.px(0, 0, -1); P.px(15, 0, -1); P.px(0, 15, -1); P.px(15, 15, -1); P.px(1, 1, PAL.tra[4]); P.px(14, 1, PAL.tra[4]); P.px(1, 14, PAL.tra[4]); P.px(14, 14, PAL.tra[4]); } },
  // trä: plankor med fogar, ljus överkant, mörk underkant
  tra: { w: 24, h: 16, s: 5, rita: (P) => {
    P.rect(1, 1, 22, 14, PAL.tra[1]); P.rect(1, 1, 22, 1, PAL.tra[0]); P.rect(1, 13, 22, 2, PAL.tra[3]);
    P.rect(1, 7, 22, 1, PAL.tra[2]); for (const x of [7, 16]) { P.rect(x, 2, 1, 5, PAL.tra[2]); } P.rect(11, 8, 1, 5, PAL.tra[2]);
    P.ram(0, 0, 24, 16, PAL.tra[4]); P.px(0, 0, -1); P.px(23, 0, -1); P.px(0, 15, -1); P.px(23, 15, -1);
    P.px(2, 2, PAL.gul[1]); P.px(21, 2, PAL.gul[1]); P.px(2, 12, PAL.gul[2]); P.px(21, 12, PAL.gul[2]);
  } },
  hud: { w: 16, h: 16, s: 5, rita: (P) => { ritaPergament(P, 16, 16); } },
  mork: { w: 12, h: 12, s: 4, rita: (P) => { P.rect(1, 1, 10, 10, PAL.tra[4]); P.rect(1, 1, 10, 1, PAL.tra[3]); P.ram(0, 0, 12, 12, 0x2a1c1e); P.px(0, 0, -1); P.px(11, 0, -1); P.px(0, 11, -1); P.px(11, 11, -1); } },
};
// knappar: rundad platta med läpp (mörkare underkant) som försvinner när man trycker
const KNAPP = {
  gron: [PAL.gras[0], PAL.gras[1], PAL.gras[3], PAL.gras[4]],
  orange: [0xffc070, 0xf09838, 0xc06a28, 0x8c4a1e],
  gul: [PAL.gul[0], PAL.gul[1], PAL.gul[2], PAL.gul[3]],
  gradde: [PAL.vitt[0], PAL.papper[1], PAL.papper[3], PAL.papper[4]],
  tra: [PAL.tra[0], PAL.tra[1], PAL.tra[3], PAL.tra[4]],
  rod: [PAL.rod[0], PAL.rod[1], PAL.rod[2], PAL.rod[3]],
  bla: [PAL.bla[0], PAL.bla[1], PAL.bla[2], PAL.bla[3]],
  lila: [PAL.lila[0], PAL.lila[1], PAL.lila[2], PAL.lila[3]],
};
for (const [k, [l, b, s, m]] of Object.entries(KNAPP)) {
  const knapp = (nere) => (P) => {
    const top = nere ? 2 : 0, bot = 16;
    P.rect(1, top + 1, 14, bot - top - 2, b);
    if (!nere) P.rect(1, 12, 14, 3, s);              // läppen
    P.rect(2, top + 1, 12, 1, l); P.rect(1, top + 2, 1, nere ? 10 : 8, l);
    P.ram(0, top, 16, bot - top, mix40(m));
    P.px(0, top, -1); P.px(15, top, -1); P.px(0, 15, -1); P.px(15, 15, -1);
  };
  NINE['k_' + k] = { w: 16, h: 16, s: 5, rita: knapp(false) };
  NINE['k_' + k + '_n'] = { w: 16, h: 16, s: 5, rita: knapp(true) };
}
function mix40(c) { return A.mix(A.mul(c, 0.7), 0x2a1c1e, 0.4); }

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
  if (o.label) text(ctx, o.label, x + sz / 2, y + sz + 2, { font: 'small', align: 'center', color: C.paper, outline: C.ink });
  if (o.badge !== undefined && o.badge !== null) {
    const s = String(o.badge), bw = Math.max(9, tw(s, 'small') + 5);
    ctx.fillStyle = C.ink; ctx.fillRect(x + sz - bw + 3, y + sz - 9, bw, 9); ctx.fillStyle = o.badgeColor || C.red; ctx.fillRect(x + sz - bw + 4, y + sz - 8, bw - 2, 7);
    text(ctx, s, x + sz - bw / 2 + 3, y + sz - 7, { font: 'small', align: 'center', color: o.badgeInk || C.cream });
  }
}
export function prick(ctx, x, y) {
  const p = Math.round(Math.abs(Math.sin(ui.t * 4)) * 1);
  ctx.fillStyle = C.ink; ctx.fillRect(x - 1, y - 1 - p, 7, 7);
  ctx.fillStyle = C.red2; ctx.fillRect(x, y - p, 5, 5);
  ctx.fillStyle = '#ff9a84'; ctx.fillRect(x + 1, y + 1 - p, 1, 1);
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
  ctx.fillStyle = C.brown2; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C.paper3; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  const f = Math.round((w - 2) * Math.max(0, Math.min(1, v)));
  if (f > 0) { ctx.fillStyle = farg; ctx.fillRect(x + 1, y + 1, f, h - 2); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 1, y + 1, f, 1); }
}
export const dim = (ctx, a = 0.45) => { ctx.fillStyle = `rgba(42,28,30,${a})`; ctx.fillRect(0, 0, ui.W, ui.H); };
export const fmtTid = (s) => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`; };
// pil som pekar nedåt mot (x, y) (guiden)
export function pil(ctx, x, y) {
  x = Math.round(x); y = Math.round(y - Math.abs(Math.sin(ui.t * 5)) * 4);
  ctx.fillStyle = C.ink;
  for (let i = 0; i < 7; i++) ctx.fillRect(x - i - 1, y - i - 1, 2 * i + 3, 1);
  ctx.fillRect(x - 3, y - 16, 7, 9);
  ctx.fillStyle = C.gold;
  for (let i = 0; i < 5; i++) ctx.fillRect(x - i, y - i - 2, 2 * i + 1, 1);
  ctx.fillRect(x - 2, y - 15, 5, 8);
}
export { hex };
