// Renderaren: parken i bildpunkter. Marken ritas en gång till en stor bild (W×16 × H×16) och ritas om när något
// ändras; allt som står på marken (staket, byggnader, träd, djur, besökare, personal) sorteras efter fotpunkten och
// ritas med markskugga under. Kameran förstorar med heltal och utan utjämning.
import { spr, egen, blit, A, ramar, motiv } from './gfx.js';
import { MARKTYP, KANT, STRAND, staket } from './art/mark.js';
import { save } from './state.js';
import { rt, W, H, T, occAt, idx, inne, tagDelar } from './sim.js';
import { BYGG, ART } from './data.js';
import { text } from './ui.js';
import { vinterAktiv } from './vinter.js';

const PAL = A.PAL;
let markC = null, markG = null;

function rutaBild(typ, v) { return egen(`mark:${typ}:${v}`, 16, 16, (P) => (MARKTYP[typ] || MARKTYP.gras)(P, v)); }
function markTyp(x, y) {
  const c = occAt(x, y);
  if (c?.t === 'inne' || c?.t === 'staket') return c.e.mark;
  if (c?.t === 'obj' && c.under?.e) return c.under.e.mark;
  return save.mark[idx(x, y)] || 'gras';
}
function ritaMark() {
  if (!markC) { markC = document.createElement('canvas'); markC.width = W * T; markC.height = H * T; markG = markC.getContext('2d'); }
  const g = markG;
  g.imageSmoothingEnabled = false;
  const typer = new Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) typer[idx(x, y)] = markTyp(x, y);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const typ = typer[idx(x, y)], v = Math.floor(A.hash(x, y, 5) * 4);
    g.drawImage(rutaBild(typ, v).c, x * T, y * T);
  }
  // Vinterzoo: snöfläckar på gräs, äng och skog (fasta, ur rutans hash)
  if (vinterAktiv()) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const typ = typer[idx(x, y)];
    if (typ !== 'gras' && typ !== 'ang' && typ !== 'skog') continue;
    for (let k = 0; k < 2; k++) {
      if (A.hash(x, y, 20 + k) > 0.3) continue;
      const px = x * T + Math.floor(A.hash(x, y, 30 + k) * 13), py = y * T + Math.floor(A.hash(x, y, 40 + k) * 14), w = 2 + Math.floor(A.hash(x, y, 50 + k) * 3);
      g.fillStyle = '#d8e0e4'; g.fillRect(px, py + 1, w + 1, 1);
      g.fillStyle = '#fff8ec'; g.fillRect(px, py, w, 1); g.fillRect(px + 1, py - 1, Math.max(1, w - 2), 1);
    }
  }
  // kanter: en mörk rad innanför rutan där grannen är annan mark (gången mot gräset, marktyp mot marktyp)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const typ = typer[idx(x, y)];
    if (typ === 'gras') continue;
    const k = typ === 'damm' ? STRAND[0] : KANT[typ]; if (k === undefined) continue;
    g.fillStyle = A.css(k);
    const ann = (nx, ny) => inne(nx, ny) && typer[idx(nx, ny)] !== typ;
    if (ann(x, y - 1)) g.fillRect(x * T, y * T, T, 1);
    if (ann(x, y + 1)) g.fillRect(x * T, y * T + T - 1, T, 1);
    if (ann(x - 1, y)) g.fillRect(x * T, y * T, 1, T);
    if (ann(x + 1, y)) g.fillRect(x * T + T - 1, y * T, 1, T);
    if (typ === 'damm') {      // skum innanför strandkanten
      g.fillStyle = A.css(STRAND[1]);
      if (ann(x, y - 1)) g.fillRect(x * T + 1, y * T + 1, T - 2, 1);
      if (ann(x - 1, y)) g.fillRect(x * T + 1, y * T + 1, 1, T - 2);
    }
    if (typ === 'gang') {      // ljus överkant på gången
      g.fillStyle = A.css(PAL.sand[0]);
      if (ann(x, y - 1)) g.fillRect(x * T, y * T + 1, T, 1);
    }
  }
  rt.markAndrad = false;
}

function staketSpr(e, x, y) {
  const s = (nx, ny) => { const c = occAt(nx, ny); return c?.t === 'staket' && c.e === e; };
  const m = (s(x, y - 1) ? 1 : 0) | (s(x + 1, y) ? 2 : 0) | (s(x, y + 1) ? 4 : 0) | (s(x - 1, y) ? 8 : 0);
  return egen('staket:' + m, 16, 22, (P) => staket(P, m), true);
}
const skugga = (g, cx, cy, rx, ry = 2) => { g.fillStyle = 'rgba(30,26,20,.26)'; g.beginPath(); g.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 7); g.fill(); };
const SKUGGA_OBJ = { trad: 6, gran: 6, palm: 5, buske: 6, blommor: 0, sten: 6, stock: 6, isflak: 6, bambu: 5, termitstack: 5, soptunna: 4, bank: 6, lampa: 3, staty: 6, blomsterbage: 6 };

// folkets ruta: riktning 0 ner, 1 upp, 2 höger, 3 vänster (speglad); steg → ruta 0–3
function folkRuta(p) { const r = p.dir === 3 ? 2 : p.dir; const f = p.steg > 0 && !(p.paus > 0) ? [1, 2, 3, 0][Math.floor(p.steg * 6) % 4] : 0; return r * 4 + f; }

// en vågrät gång (startskärmens parad): gångens rutor med mörk kant uppe och nere och ljus överkant, i 1×
export function ritaVag(g, x0, y, w, off = 0) {
  const o = ((Math.floor(off) % T) + T) % T;
  for (let x = x0 - o, i = 0; x < x0 + w; x += T, i++) g.drawImage(rutaBild('gang', Math.floor(A.hash(i + Math.floor(off / T), 3, 5) * 4)).c, x, y);
  g.fillStyle = A.css(KANT.gang); g.fillRect(x0, y, w, 1); g.fillRect(x0, y + T - 1, w, 1);
  g.fillStyle = A.css(PAL.sand[0]); g.fillRect(x0, y + 1, w, 1);
}
export function ritaVarld(g, cam, Z, extra) {
  if (rt.markAndrad || !markC) ritaMark();
  g.imageSmoothingEnabled = false;
  g.setTransform(Z, 0, 0, Z, -cam.x * Z, -cam.y * Z);
  // utanför parken: tät skog
  g.fillStyle = '#386c2e'; g.fillRect(-400, -400, W * T + 800, H * T + 800);
  g.drawImage(markC, 0, 0);
  // skräp
  for (const k of save.skrap) { const x = (k % W) * T, y = ((k / W) | 0) * T; const s = egen('skrap:' + (k % 3), 8, 6, (P) => { P.rect(1, 2, 3, 2, PAL.vitt[1]); P.px(1, 2, PAL.vitt[0]); P.rect(4, 1, 2, 3, k % 3 === 0 ? PAL.rod[1] : k % 3 === 1 ? PAL.bla[1] : PAL.gul[1]); P.px(5, 1, PAL.vitt[0]); }, true); blit(g, s, x + 3 + (k % 5), y + 6 + (k % 4)); }
  extra?.underObj?.(g);
  // allt som står på marken
  const lista = [];
  const x0 = Math.max(0, Math.floor(cam.x / T) - 2), y0 = Math.max(0, Math.floor(cam.y / T) - 2), x1 = Math.min(W, Math.ceil((cam.x + cam.vw) / T) + 2), y1 = Math.min(H, Math.ceil((cam.y + cam.vh) / T) + 3);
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
    lista.push({ k: y * T + 12, f: () => blit(g, staketSpr(c.e, x, y), x * T, y * T - 6 + dy) });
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
      if (e === 1) blit(g, s, o.x * T, bot - s.h);
      else { const h = Math.max(1, Math.round(s.h * e)), w = Math.round(s.w * (1 + (1 - Math.min(1, e)) * 0.25)); g.drawImage(s.c, o.x * T - ((w - s.w) >> 1), bot - h, w, h); }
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
  const folk = (p, id) => { const s = spr('folk', id, folkRuta(p)), bob = 0; lista.push({ k: p.y, f: () => { skugga(g, p.x, p.y - 1, 4); blit(g, s, p.x - 7, p.y - s.h + 2 - bob, p.dir === 3); } }); };
  for (const v of rt.besok) { if (v.x < cam.x - 20 || v.x > cam.x + cam.vw + 20 || v.y < cam.y - 30 || v.y > cam.y + cam.vh + 30) continue; folk(v, v.typ); }
  for (const p of rt.personal) folk(p, p.typ);
  // zootåget
  const hjul = rt.tag?.gar ? Math.floor(rt.tid * 8) % 2 : 0;
  for (const d of tagDelar()) { const s = spr('bygg', d.typ, hjul); lista.push({ k: d.y, f: () => { skugga(g, d.x, d.y - 1, 6); blit(g, s, Math.round(d.x - s.w / 2), Math.round(d.y - s.h + 3), d.flip); } }); }
  lista.sort((a, b) => a.k - b.k);
  for (const o of lista) o.f();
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
