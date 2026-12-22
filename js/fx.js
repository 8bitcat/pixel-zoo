// fx.js – korta animationer ovanpå parken: ljudvågor från tornet, djur som går in genom grinden och hoppar upp
// till rutan «väntar». Allt ritas i skärmpixlar med parkens skala (cam.z), så bildpunkterna är lika stora som i
// parken. En effekt med vanta: true står still medan en ruta är öppen, så spelaren ser den när parken syns igen.
import { ui, C, text } from './ui.js';
import { spr, egen, blit, gangRuta } from './gfx.js';
import { save } from './state.js';
import { rt, T, GRIND } from './sim.js';
import { BYGG, ZONER } from './data.js';
import { vinterAktiv } from './vinter.js';

export const fx = [];
export function nyFx(o) {
  const f = { t: 0, ...o };
  if (f.typ === 'damm') f.moln = moln(f);
  fx.push(f);
}

// dammoln: små puffar längs husets nederkant (eller längs staketet när en inhägnad rivs)
function moln(f) {
  const ut = [], r = (n) => Math.random() * n;
  const lagg = (x, y) => ut.push({ x: x + r(6) - 3, y: y + r(4) - 2, d: r(0.15), s: f.liten ? 2 + r(1) : 3 + r(2) });
  if (f.kant) {
    for (let i = 0; i < f.w; i++) { lagg((f.x + i) * T + 8, f.y * T + 10); lagg((f.x + i) * T + 8, (f.y + f.h - 1) * T + 10); }
    for (let j = 1; j < f.h - 1; j++) { lagg(f.x * T + 8, (f.y + j) * T + 10); lagg((f.x + f.w - 1) * T + 8, (f.y + j) * T + 10); }
  } else {
    const n = f.liten ? 2 : 3 + f.w * 2;
    for (let i = 0; i < n; i++) lagg(f.x * T + ((i + 0.5) / n) * f.w * T, (f.y + f.h) * T - 3 - r(f.h * 4));
  }
  return ut;
}
const DAMM = 0.6, RIV = 0.5, MYNT = 0.75;
// mynt som är på väg till räknaren: räknaren visar save.kr minus dem, så den räknar upp när de landar
export const iLuften = () => { let n = 0; for (const f of fx) if (f.typ === 'mynt') n += f.kr; return n; };
// en pixlad rund puff i världskoordinater
function puff(g, x, y, rad, farg) {
  const rund = (cx, cy, r, c) => { g.fillStyle = c; for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); if (w) g.fillRect(cx - w, cy + dy, w * 2, 1); } };
  const X = Math.round(x), Y = Math.round(y);
  rund(X, Y, rad, farg);
  if (rad > 2) { rund(X, Y + 1, rad - 1, 'rgba(120,72,56,.18)'); rund(X - 1, Y - 1, rad - 2, 'rgba(255,250,236,.45)'); }
}

const VAG = 1.8, GA = 1.8, FLYG = 0.6, PLUS = 0.8;
const tornet = () => save.obj.find((o) => o.typ === 'ljudtorn');

// en pixlad ring (en båge ovanför mitten) i världskoordinater
function ring(g, cam, wx, wy, r, farg) {
  const z = cam.z, n = Math.max(12, Math.round(r * 2.2));
  g.fillStyle = farg;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (1.1 + (0.8 * i) / n);       // övre bågen, lite bredare än en halvcirkel
    const px = Math.round(wx + Math.cos(a) * r), py = Math.round(wy + Math.sin(a) * r * 0.8);
    g.fillRect(Math.round((px - cam.x) * z), Math.round((py - cam.y) * z), z * 2, z * 2);
  }
}

// zonerna: en vimpel i zonens färg vid hörnet av varje hägn i en aktiv zon (fladdrar lite)
function vimplar(g, cam) {
  if (!rt.zon?.av?.size) return;
  g.save(); g.setTransform(cam.z, 0, 0, cam.z, -cam.x * cam.z, -cam.y * cam.z);
  for (const [e, z] of rt.zon.av) {
    const x = e.x * T + 3, y = e.y * T - 2, f = ZONER[z].farg, v = Math.floor(rt.fxT * 3 + e.x) % 2;
    const s = egen('vimpel:' + z + v, 13, 18, (P) => { const L = parseInt(f[0].slice(1), 16), D = parseInt(f[1].slice(1), 16); P.rect(1, 2, 2, 15, 0xa46a3a); P.rect(1, 2, 1, 15, 0xe0ac70); P.rect(1, 1, 2, 1, 0xf6d050); for (let i = 0; i < 9; i++) { const k = (i + v * 3) % 6 < 3 ? 0 : 1; for (let j = 0; j < 7; j++) if (i < 7 || (j !== 3 && !(i === 8 && (j === 2 || j === 4)))) P.px(3 + i, 2 + j + (i > 2 ? k : 0), j < 3 ? L : D); } }, true);
    blit(g, s, x - 2, y - 16);
  }
  g.restore();
}
// Vinterzoo: snöflingor som faller och vajar, i parkens bildpunktsstorlek (räknas ur tiden, inget tillstånd)
function snofall(g, cam) {
  const z = cam.z, W = g.canvas.width, H = g.canvas.height, tid = rt.fxT;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 45; i++) {
    const h1 = ((i * 9301 + 49297) % 233280) / 233280, h2 = ((i * 4253 + 7) % 977) / 977, v = 10 + h2 * 14;
    const y = ((h2 * H + tid * v * z) % (H + 20)) - 10, x = ((h1 * W + Math.sin(tid * 0.8 + i) * 6 * z - cam.x * z * 0.2) % W + W) % W;
    g.fillStyle = i % 4 ? '#fff8ec' : '#d8e8f0';
    const s = i % 5 ? z : z * 2;
    g.fillRect(Math.round(x), Math.round(y), s, s);
  }
  g.restore();
}
// lager 'park' ritas före HUD:en, 'hud' efter (djuret som hoppar upp till knappen)
export function ritaFx(g, cam, dt, lager, paus, L) {
  if (lager === 'park') {
    rt.fxT += dt;
    while (rt.fxNy.length) nyFx(rt.fxNy.shift());
    // nya «+mynt» från grind, kiosker och skräp: ett mynt flyger till räknaren (högst 10 i luften, sedan slås de ihop)
    for (const m of rt.flygare) {
      if (m.sedd) continue;
      m.sedd = true;
      const luft = fx.filter((f) => f.typ === 'mynt');
      if (luft.length >= 10) luft[luft.length - 1].kr += m.kr; else nyFx({ typ: 'mynt', wx: m.x, wy: m.y, kr: m.kr, d: 0.25 });
    }
  }
  if (lager === 'park') vimplar(g, cam);
  if (lager === 'park' && vinterAktiv()) snofall(g, cam);
  if (!fx.length) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const varld = () => { g.setTransform(cam.z, 0, 0, cam.z, -cam.x * cam.z, -cam.y * cam.z); g.imageSmoothingEnabled = false; };
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i];
    if (f.vanta && paus) continue;
    if (lager === 'park') f.t += dt;
    if (f.typ === 'mynt') {
      if (f.t > f.d + MYNT) { fx.splice(i, 1); rt.myntStuds = rt.fxT; continue; }
      if (lager !== 'hud' || f.t < f.d) continue;
      const k = L.mynt || [ui.W - 90, 4, 64, 22];
      const u = (f.t - f.d) / MYNT, e = u * u;
      const sx = (f.wx - cam.x) * cam.z, sy = (f.wy - cam.y) * cam.z, tx = (k[0] + 11) * ui.S, ty = (k[1] + 11) * ui.S + (ui.OY || 0);
      const x = sx + (tx - sx) * e, y = sy + (ty - sy) * e - Math.sin(u * Math.PI) * 18 * ui.S;
      g.setTransform(ui.S, 0, 0, ui.S, 0, ui.OY || 0); g.imageSmoothingEnabled = false;
      const ik = spr('ikon', 'mynt'); g.drawImage(ik.c, Math.round(x / ui.S - 8), Math.round((y - (ui.OY || 0)) / ui.S - 8));
      g.setTransform(1, 0, 0, 1, 0, 0);
    } else if (f.typ === 'damm') {
      if (f.t > DAMM + 0.15) { fx.splice(i, 1); continue; }
      if (lager !== 'park') continue;
      varld();
      for (const p of f.moln) {
        const u = (f.t - p.d) / DAMM;
        if (u <= 0 || u >= 1) continue;
        const rad = Math.round(p.s * (0.5 + u * 0.8)), y = p.y - u * 6;
        g.globalAlpha = Math.min(1, 2 * (1 - u));
        puff(g, p.x, y, rad + 1, '#c8ad88'); puff(g, p.x - 1, y - 1, rad, '#fff8ec');
      }
      g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0);
    } else if (f.typ === 'riv') {
      // det rivna faller ihop: skakar och sjunker ner i marken medan dammet yr
      if (f.t > RIV) { fx.splice(i, 1); continue; }
      if (lager !== 'park') continue;
      varld();
      const b = BYGG[f.o.typ], s = spr('bygg', f.o.typ, 0), u = f.t / RIV, bot = (f.o.y + b.th) * T;
      const h = Math.max(1, Math.round(s.h * (1 - u * u))), skak = Math.round(Math.sin(f.t * 60) * 1.5);
      g.drawImage(s.c, 0, s.h - h, s.w, h, f.o.x * T + ((b.tw * T - s.w) >> 1) + skak, bot - h, s.w, h);
      g.setTransform(1, 0, 0, 1, 0, 0);
    } else if (f.typ === 'vag') {
      const o = tornet();
      if (!o || f.t > VAG) { fx.splice(i, 1); continue; }
      if (lager !== 'park') continue;
      const b = BYGG.ljudtorn, wx = o.x * T + (b.tw * T) / 2, wy = o.y * T + b.th * T - 66;
      for (let k = 0; k < 3; k++) {
        const u = (f.t - k * 0.3) / 1.2;
        if (u <= 0 || u >= 1) continue;
        g.globalAlpha = Math.min(1, 1.6 * (1 - u));
        ring(g, cam, wx, wy, 8 + u * 48, k % 2 ? '#fff8ec' : '#7a4ab0');
      }
      g.globalAlpha = 1;
    } else if (f.typ === 'in') {
      // djuret går upp från grinden, hoppar sedan i en båge till knappen «N djur väntar»
      if (f.t > GA + FLYG + PLUS) { fx.splice(i, 1); continue; }
      const z = cam.z, s = spr('djur', f.art, gangRuta(f.t * 10));
      const gx = (GRIND.x + 1) * T + T / 2, gy = (GRIND.y + 1) * T + 4;
      const uG = Math.min(1, f.t / GA), wx = gx, wy = gy - uG * T * 4;
      const sx0 = (wx - cam.x) * z, sy0 = (wy - cam.y) * z;
      const k = L.vantar || L.satt0 || [ui.safeL + 3, 49, 60, 22];
      const tx = (k[0] + 12) * ui.S, ty = (k[1] + k[3] / 2) * ui.S + (ui.OY || 0);
      if (f.t < GA) {
        if (lager !== 'park') continue;
        // markskugga och djuret, nedre mitt på (sx0, sy0)
        g.fillStyle = 'rgba(42,28,30,.25)'; g.fillRect(Math.round(sx0 - (s.w / 2 - 2) * z), Math.round(sy0), (s.w - 4) * z, 2 * z);
        g.imageSmoothingEnabled = false;
        g.drawImage(s.c, Math.round(sx0 - (s.w / 2) * z), Math.round(sy0 - s.h * z), s.w * z, s.h * z);
      } else if (f.t < GA + FLYG) {
        if (lager !== 'hud') continue;
        const u = (f.t - GA) / FLYG, e = u * u * (3 - 2 * u);
        const x = sx0 + (tx - sx0) * e, y = sy0 + (ty - sy0) * e - Math.sin(u * Math.PI) * 40 * z, sk = 1 + u * 0.5;
        g.imageSmoothingEnabled = false;
        g.drawImage(s.c, Math.round(x - (s.w / 2) * z * sk), Math.round(y - s.h * z * sk), s.w * z * sk, s.h * z * sk);
      } else {
        if (lager !== 'hud') continue;
        // «+1» stiger från knappen
        const u = (f.t - GA - FLYG) / PLUS;
        g.globalAlpha = 1 - u;
        g.setTransform(ui.S, 0, 0, ui.S, 0, ui.OY || 0);
        text(g, '+1', k[0] + k[2] + 8, (ty - (ui.OY || 0)) / ui.S - 4 - u * 10, { font: 'med', align: 'center', color: C.gold, outline: C.ink });
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
      }
    }
  }
  g.restore();
}
