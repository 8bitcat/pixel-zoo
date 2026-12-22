// Renderaren: parken i bildpunkter. Marken ritas en gång till en stor bild (W×16 × H×16) och ritas om när något
// ändras; allt som står på marken (staket, byggnader, träd, djur, besökare, personal) sorteras efter fotpunkten och
// ritas med markskugga under. Kameran förstorar med heltal och utan utjämning.
import { spr, egen, blit, A, ramar, motiv } from './gfx.js';
import { malaRuta, vagRemsa, skogstak, staket, STAKET_H } from './art/mark.js';
import { save } from './state.js';
import { rt, W, H, T, occAt, idx, inne, tagDelar } from './sim.js';
import { BYGG, ART } from './data.js';
import { text } from './ui.js';
import { vinterAktiv } from './vinter.js';

const PAL = A.PAL;
let markC = null, markG = null, markTyper = null, markVinter = null;

function markTyp(x, y) {
  const c = occAt(x, y);
  if (c?.t === 'inne' || c?.t === 'staket') return c.e.mark;
  if (c?.t === 'obj' && c.under?.e) return c.under.e.mark;
  return save.mark[idx(x, y)] || 'gras';
}
// staketets grannar i samma inhägnad: 1 N, 2 Ö, 4 S, 8 V
function staketMask(e, x, y) {
  const s = (nx, ny) => { const c = occAt(nx, ny); return c?.t === 'staket' && c.e === e; };
  return (s(x, y - 1) ? 1 : 0) | (s(x + 1, y) ? 2 : 0) | (s(x, y + 1) ? 4 : 0) | (s(x - 1, y) ? 8 : 0);
}
// Marken målas ruta för ruta. Bara rutor som ändrats (och deras grannar) målas om, så att det går fort att dra en gång.
function ritaMark() {
  const vin = vinterAktiv();
  let allt = false;
  if (!markC) { markC = document.createElement('canvas'); markC.width = W * T; markC.height = H * T; markG = markC.getContext('2d'); allt = true; }
  if (vin !== markVinter) { allt = true; markVinter = vin; }
  const typer = new Array(W * H), mask = new Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { typer[idx(x, y)] = markTyp(x, y); const c = occAt(x, y); mask[idx(x, y)] = c?.t === 'staket' ? staketMask(c.e, x, y) : 0; }
  const typ = (x, y) => typer[idx(Math.max(0, Math.min(W - 1, x)), Math.max(0, Math.min(H - 1, y)))];
  const gam = markTyper, ny = (x, y) => { for (let j = Math.max(0, y - 1); j <= Math.min(H - 1, y + 1); j++) for (let i = Math.max(0, x - 1); i <= Math.min(W - 1, x + 1); i++) if (gam.typer[idx(i, j)] !== typer[idx(i, j)]) return true; return gam.mask[idx(x, y)] !== mask[idx(x, y)]; };
  const im = markG.createImageData(T, T);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!allt && gam && !ny(x, y)) continue;
    malaRuta(im.data, x, y, typ, mask[idx(x, y)]);
    markG.putImageData(im, x * T, y * T);
    if (vin) sno(markG, x, y, typ(x, y));
  }
  markTyper = { typer, mask };
  rt.markAndrad = false;
}
// Vinterzoo: mjuka snöfläckar på gräs, äng och skog (fasta, ur rutans hash)
function sno(g, x, y, typ) {
  if (typ !== 'gras' && typ !== 'ang' && typ !== 'skog') return;
  for (let k = 0; k < 2; k++) {
    if (A.hash(x, y, 20 + k) > 0.42) continue;
    const w = 4 + Math.floor(A.hash(x, y, 50 + k) * 5), px = x * T + Math.floor(A.hash(x, y, 30 + k) * (15 - w)), py = y * T + 2 + Math.floor(A.hash(x, y, 40 + k) * 11);
    g.fillStyle = '#b8cc9c'; g.fillRect(px, py + 2, w + 1, 1);
    g.fillStyle = '#dce8ee'; g.fillRect(px, py + 1, w, 1);
    g.fillStyle = '#fffdf6'; g.fillRect(px, py, w, 1); g.fillRect(px + 1, py - 1, Math.max(2, w - 3), 1);
  }
}

function staketSpr(e, x, y) {
  const m = staketMask(e, x, y);
  return egen('staket:' + m, 16, STAKET_H, (P) => staket(P, m), true);
}
const skugga = (g, cx, cy, rx, ry = 2) => { g.fillStyle = 'rgba(30,26,20,.26)'; g.beginPath(); g.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 7); g.fill(); };
const SKUGGA_OBJ = { trad: 9, gran: 8, palm: 6, buske: 7, blommor: 0, sten: 6, stock: 6, isflak: 6, bambu: 5, termitstack: 5, soptunna: 4, bank: 6, lampa: 3, staty: 6, blomsterbage: 6 };

// folkets ruta: riktning 0 ner, 1 upp, 2 höger, 3 vänster (speglad); steg → ruta 0–3
const SKRAP = [
  (P) => { P.rect(2, 3, 5, 4, 0xf4e8d8); P.rect(2, 3, 3, 1, 0xffffff); P.px(3, 2, 0xffffff); P.px(7, 5, 0xd8c4b0); P.rect(3, 6, 4, 1, 0xc4ac98); P.px(4, 4, 0xc4ac98); P.px(5, 5, 0xc4ac98); },
  (P) => { P.rect(2, 3, 6, 3, 0xe05048); P.rect(2, 3, 5, 1, 0xff9c84); P.rect(2, 4, 1, 1, 0xfff2e0); P.rect(7, 3, 1, 3, 0xfff2e0); P.rect(3, 6, 4, 1, 0x983040); P.px(8, 2, 0x70b8e8); P.px(8, 1, 0x70b8e8); },
  (P) => { P.px(4, 1, 0x7c5020); P.rect(4, 2, 2, 3, 0xf8d454); P.rect(2, 4, 2, 2, 0xfff0a0); P.px(1, 6, 0xf8d454); P.rect(6, 4, 2, 2, 0xe0a830); P.px(8, 6, 0xe0a830); P.rect(4, 5, 1, 2, 0xf8d454); },
];
function folkRuta(p) { const r = p.dir === 3 ? 2 : p.dir; const f = p.steg > 0 && !(p.paus > 0) ? [1, 2, 3, 0][Math.floor(p.steg * 6) % 4] : 0; return r * 4 + f; }

// en vågrät gång (startskärmens parad), 20 bildpunkter hög, i 1×
export function ritaVag(g, x0, y, w, off = 0) {
  const r = egen('vagremsa', 120, 20, vagRemsa), o = ((Math.floor(off) % 120) + 120) % 120;
  for (let x = x0 - o; x < x0 + w; x += 120) g.drawImage(r.c, x, y);
}
// skogen utanför parken: bara de bitar som syns
function ritaSkog(g, cam) {
  const s = egen('skogstak', 64, 64, skogstak), n = 64, PW = W * T, PH = H * T;
  for (let y = Math.floor(cam.y / n) * n; y < cam.y + cam.vh; y += n) for (let x = Math.floor(cam.x / n) * n; x < cam.x + cam.vw; x += n) {
    if (x >= 0 && y >= 0 && x + n <= PW && y + n <= PH) continue;
    g.drawImage(s.c, x, y);
  }
}
// buskar längs parkens kant, så att skogen inte slutar i en rak linje
function ritaKant(g, cam) {
  const PW = W * T, PH = H * T, b = (v) => egen('kantbuske:' + v, 22, 15, (P) => { const R = [0x6aa84a, 0x4c8a36, 0x3a7230, 0x2c5a2a]; for (const [cx, cy, r] of [[6, 9, 5], [15, 9, 5.4], [10.5 + v, 6.4, 5.2]]) for (let y = 0; y < 15; y++) for (let x = 0; x < 22; x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy > r * r || y > 12) continue; const l = (-dx * 0.5 - dy * 0.8) / r + (A.hash(x >> 1, y >> 1, v) - 0.5) * 0.5; P.px(x, y, l > 0.5 ? R[0] : l > 0.05 ? R[1] : l > -0.45 ? R[2] : R[3]); } }, true);
  const syns = (x, y) => x > cam.x - 24 && x < cam.x + cam.vw + 4 && y > cam.y - 20 && y < cam.y + cam.vh + 4;
  for (let x = -8, i = 0; x < PW; x += 15, i++) { const y = -9 + Math.floor(A.hash(i, 1, 60) * 4), v = i % 3; if (syns(x, y)) blit(g, b(v), x, y); }
  for (let y = 0, i = 0; y < PH; y += 10, i++) for (const sida of [0, 1]) { const x = (sida ? PW - 12 : -11) + Math.floor(A.hash(i, sida, 61) * 4); if (syns(x, y)) blit(g, b(i % 3), x, y); }
}
// kanten nertill ritas ovanpå allt, med plats för entrén
function ritaKantNere(g, cam) {
  const PW = W * T, PH = H * T; if (cam.y + cam.vh < PH - 12) return;
  for (let x = -8, i = 0; x < PW; x += 15, i++) { if (x > 17.2 * T - 8 && x < 21 * T + 2) continue; const s = CACHE_KANT(i % 3); if (s && x > cam.x - 24 && x < cam.x + cam.vw + 4) blit(g, s, x, PH - 8 + Math.floor(A.hash(i, 2, 60) * 3)); }
}
const CACHE_KANT = (v) => egen('kantbuske:' + v, 22, 15, () => {}, true);
// solglitter i dammarna: korta ljusa streck som tänds och släcks
function ritaGlitter(g, x0, y0, x1, y1) {
  if (!markTyper) return;
  for (let y = y0; y < Math.min(H, y1); y++) for (let x = x0; x < Math.min(W, x1); x++) {
    if (markTyper.typer[idx(x, y)] !== 'damm' || (y && markTyper.typer[idx(x, y - 1)] !== 'damm')) continue;
    const f = (rt.tid * 0.7 + A.hash(x, y, 70) * 5) % 5; if (f > 1) continue;
    const px = x * T + 2 + Math.floor(A.hash(x, y, 71) * 10), py = y * T + 3 + Math.floor(A.hash(x, y, 72) * 10), w = f < 0.25 || f > 0.75 ? 1 : 3;
    g.fillStyle = '#e8f8fc'; g.fillRect(px - (w >> 1), py, w, 1); if (w > 1) { g.fillRect(px, py - 1, 1, 1); g.fillRect(px, py + 1, 1, 1); }
  }
}
export function ritaVarld(g, cam, Z, extra) {
  if (rt.markAndrad || !markC) ritaMark();
  g.imageSmoothingEnabled = false;
  g.setTransform(Z, 0, 0, Z, -cam.x * Z, -cam.y * Z);
  // utanför parken: tät skog
  ritaSkog(g, cam);
  g.drawImage(markC, 0, 0);
  ritaKant(g, cam);
  // skräp
  for (const k of save.skrap) { const x = (k % W) * T, y = ((k / W) | 0) * T; const s = egen('skrap:' + (k % 3), 10, 9, SKRAP[k % 3], true); blit(g, s, x + 3 + (k % 5), y + 6 + (k % 4)); }
  extra?.underObj?.(g);
  // allt som står på marken
  const lista = [];
  const x0 = Math.max(0, Math.floor(cam.x / T) - 2), y0 = Math.max(0, Math.floor(cam.y / T) - 2), x1 = Math.min(W, Math.ceil((cam.x + cam.vw) / T) + 2), y1 = Math.min(H, Math.ceil((cam.y + cam.vh) / T) + 3);
  ritaGlitter(g, x0, y0, x1, y1);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const c = occAt(x, y);
    if (c?.t !== 'staket') continue;
    // en ny inhägnad: stolparna kommer en i taget från hörnet och sjunker ner på plats
    const t0 = rt.popInh.get(c.e);
    let dy = 0;
    if (t0 !== undefined) {
      const u = (rt.fxT - t0 - ((x - c.e.x) + (y - c.e.y)) * 0.035) / 0.18;
      if (u < 0) continue;
      if (u < 1) dy = -Math.round((1 - u) * 6);
      else if (rt.fxT - t0 > (c.e.w + c.e.h) * 0.035 + 0.3) rt.popInh.delete(c.e);
    }
    lista.push({ k: y * T + 12, f: () => blit(g, staketSpr(c.e, x, y), x * T, y * T + T - STAKET_H + dy) });
  }
  for (const o of save.obj) {
    const b = BYGG[o.typ];
    if (o.x + b.tw < x0 || o.x > x1 || o.y > y1 || o.y + b.th < y0 - 3) continue;
    const n = ramar('bygg', o.typ), s = spr('bygg', o.typ, n > 1 ? Math.floor(rt.tid * (motiv('bygg', o.typ)?.fps || 2) + Math.abs(o.id)) % n : 0);
    const bot = (o.y + b.th) * T;
    // ett nytt hus poppar upp från marken med en liten studs
    const t0 = rt.popObj.get(o), u = t0 === undefined ? 1 : (rt.fxT - t0) / 0.45;
    if (u >= 1 && t0 !== undefined) rt.popObj.delete(o);
    const e = u >= 1 ? 1 : u < 0.6 ? (u / 0.6) * 1.15 : 1.15 - ((u - 0.6) / 0.4) * 0.15;
    lista.push({ k: bot - 1, f: () => {
      const r = SKUGGA_OBJ[o.typ]; if (r) skugga(g, o.x * T + b.tw * 8, bot - 3, Math.max(1, Math.round(r * b.tw * Math.min(1, e))));
      const bx = o.x * T + ((b.tw * T - s.w) >> 1);
      if (e === 1) blit(g, s, bx, bot - s.h);
      else { const h = Math.max(1, Math.round(s.h * e)), w = Math.round(s.w * (1 + (1 - Math.min(1, e)) * 0.25)); g.drawImage(s.c, bx - ((w - s.w) >> 1), bot - h, w, h); }
    } });
  }
  for (const a of rt.djur) {
    if (a.x < cam.x - 40 || a.x > cam.x + cam.vw + 40 || a.y < cam.y - 40 || a.y > cam.y + cam.vh + 50) continue;
    const s = spr('djur', a.art, a.anim);
    // en unge är 2/3 så stor och växer till full storlek på 20 minuter; hjärtan stiger och bleknar första minuten
    const alder = a.d.unge ? Date.now() - a.d.fodd : 1e12, sk = alder < 1200e3 ? 0.67 + 0.33 * (alder / 1200e3) : 1;
    lista.push({ k: a.y, f: () => {
      const w = Math.round(s.w * sk), h = Math.round(s.h * sk), x = Math.round(a.x - (w >> 1)), y = Math.round(a.y - h + 2 - (a.hopp || 0));
      skugga(g, a.x, a.y - 1, Math.max(2, Math.round(w * 0.36)));
      if (sk === 1) blit(g, s, a.x - (s.w >> 1), a.y - s.h + 2 - (a.hopp || 0), a.flip);
      else if (a.flip) { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(s.c, 0, 0, w, h); g.restore(); }
      else g.drawImage(s.c, x, y, w, h);
      if (alder < 60000) {
        const u = ((alder / 1000) % 2.5) / 2.5, hj = spr('ikon', 'hjarta');
        g.globalAlpha = Math.min(1, 2 * (1 - u)); blit(g, hj, a.x - 8, y - 14 - Math.round(u * 10)); g.globalAlpha = 1;
      }
    } });
  }
  const folk = (p, id) => { const s = spr('folk', id, folkRuta(p)), bob = 0; lista.push({ k: p.y, f: () => { skugga(g, p.x, p.y - 1, 4); blit(g, s, p.x - (s.w >> 1), p.y - s.h + 2 - bob, p.dir === 3); } }); };
  for (const v of rt.besok) { if (v.x < cam.x - 20 || v.x > cam.x + cam.vw + 20 || v.y < cam.y - 30 || v.y > cam.y + cam.vh + 30) continue; folk(v, v.typ); }
  for (const p of rt.personal) folk(p, p.typ);
  // zootåget
  const hjul = rt.tag?.gar ? Math.floor(rt.tid * 8) % 2 : 0;
  for (const d of tagDelar()) { const s = spr('bygg', d.typ, hjul); lista.push({ k: d.y, f: () => { skugga(g, d.x, d.y - 1, 6); blit(g, s, Math.round(d.x - s.w / 2), Math.round(d.y - s.h + 3), d.flip); } }); }
  lista.sort((a, b) => a.k - b.k);
  for (const o of lista) o.f();
  ritaKantNere(g, cam);
  // bubblor och mynt ovanpå allt
  for (const v of rt.besok) if (v.bubbla) {
    const bx = Math.round(v.x) - 10, by = Math.round(v.y) - 46;
    const b = egen('bubbla', 20, 21, (P) => { P.rect(1, 1, 18, 17, PAL.vitt[0]); P.rect(1, 16, 18, 2, PAL.vitt[1]); P.rect(8, 18, 3, 1, PAL.vitt[1]); P.px(9, 19, PAL.vitt[1]); P.px(1, 1, -1); P.px(18, 1, -1); P.px(1, 17, -1); P.px(18, 17, -1); }, true);
    blit(g, b, bx, by); blit(g, spr('ikon', v.bubbla), bx + 2, by + 1);
  }
  for (const f of rt.flygare) text(g, '+' + f.kr, f.x, f.y - f.t * 16, { font: 'small', align: 'center', color: '#fff0a0', outline: '#56321e' });
  extra?.overObj?.(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
}
export const markAndrad = () => { rt.markAndrad = true; };
