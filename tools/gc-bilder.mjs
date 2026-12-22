// Game Center-prestationernas bilder (s9, Pixel Zoo 1.1): 512×512 PNG utan genomskinlighet, ritade av spelets egen grafik
// (djuren i js/art/djur-*.js och ikonerna i js/art/ikoner.js) på ett runt märke i Drömgården-stilen. Allt ritas på 32×32
// bildpunkter och förstoras ×16 utan utjämning. Kopierat från Dino Zoo Tycoon 1.1 (tools/gc-bilder.mjs).
//   node tools/gc-bilder.mjs  → app/store/gamecenter/<id>.png + alla.png (översikt)
// Laddas upp till varje språk med node app/tools/asc-gamecenter.mjs skapa / bilder.
import { stang } from './stang.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';

const PORT = 8989;
const UT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app', 'store', 'gamecenter');
const LISTA = false;

// motiv per prestation: dino = djurets id, icon = ikonens namn; ton = inre färgen, ram = brons/silver/guld efter poängen
export const MOTIV = {
  arter_5: { dino: 'kanin', ton: 'gras', ram: 'brons' },
  arter_10: { dino: 'pingvin', ton: 'sand', ram: 'silver' },
  arter_20: { dino: 'uggla', ton: 'orange', ram: 'silver' },
  arter_alla: { dino: 'papegoja', ton: 'bla', ram: 'guld' },
  niva_5: { icon: 'stjarna', ton: 'gras', ram: 'brons' },
  niva_10: { icon: 'stjarna', ton: 'bla', ram: 'silver' },
  niva_15: { icon: 'pokal', ton: 'lila', ram: 'silver' },
  niva_20: { icon: 'pokal', ton: 'rod', ram: 'guld' },
  samling: { icon: 'bok', ton: 'sand', ram: 'silver' },
  betyg_5: { icon: 'stjarna', ton: 'orange', ram: 'guld' },
  klack: { icon: 'agg', ton: 'gras', ram: 'brons' },
  besok_1000: { icon: 'biljett', ton: 'bla', ram: 'silver' },
};

// 32×32 RGB-bildpunkter → PNG (RGB utan alfa, färgtyp 2), förstorad ×skala med närmaste granne
function pngRgb(rgb, n, skala) {
  const W = n * skala, rad = Buffer.alloc(1 + W * 3), rader = [];
  for (let y = 0; y < W; y++) {
    const sy = Math.floor(y / skala);
    rad[0] = 0;
    for (let x = 0; x < W; x++) { const i = (sy * n + Math.floor(x / skala)) * 3; rad[1 + x * 3] = rgb[i]; rad[2 + x * 3] = rgb[i + 1]; rad[3 + x * 3] = rgb[i + 2]; }
    rader.push(Buffer.from(rad));
  }
  const crcT = Array.from({ length: 256 }, (_, k) => { let c = k; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (typ, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(typ), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(W, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(Buffer.concat(rader), { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const srv = await startServer(PORT);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const fel = [];
  page.on('pageerror', (e) => fel.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') fel.push(m.text()); });
  await page.route(`http://127.0.0.1:${PORT}/__gc.html`, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><body style="margin:0;background:#2a1c1e"></body>' }));
  await page.goto(`http://127.0.0.1:${PORT}/__gc.html`);
  if (LISTA) {
    const l = await page.evaluate(async () => {
      const ui = await import('/js/art/ui.js');
      return ui.ICON_NAMES.map((n) => { const c = ui.icon(n); return `${n} ${c.width}×${c.height}`; });
    });
    console.log(l.join('\n'));
  } else {
    fs.mkdirSync(UT, { recursive: true });
    const bilder = await page.evaluate(async (MOTIV) => {
      const gfx = await import('/js/gfx.js');
      await gfx.laddaGrafik();
      const N = 32, SKALA = 16;
      // varm palett (Drömgården): ramp ljus → mörk; konturen är en mörkare ton av grannfärgen, aldrig svart
      const TON = {
        gras: ['#b8e07a', '#86c04e', '#5e9a3a'], lila: ['#c8a0e8', '#a070d0', '#7448a8'], bla: ['#a8d8f0', '#6aa8dc', '#4878b8'],
        rod: ['#f8a088', '#e0604c', '#b03c34'], orange: ['#ffd090', '#f6a04a', '#d07430'], is: ['#e8fbff', '#b8e4f4', '#84b8dc'],
        sand: ['#fff0c8', '#f0d090', '#d0a860'],
      };
      const RAM = { brons: ['#f8c890', '#d08a4c', '#9a5a30'], silver: ['#fff8ec', '#c8c0c8', '#8c8494'], guld: ['#fff0a0', '#f6c840', '#c08a20'] };
      const KANT = '#2a1c1e';
      const ut = {};
      for (const [id, m] of Object.entries(MOTIV)) {
        const c = document.createElement('canvas'); c.width = N; c.height = N;
        const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
        const px = (x, y, f) => { g.fillStyle = f; g.fillRect(x, y, 1, 1); };
        const ram = RAM[m.ram], ton = TON[m.ton];
        // platt bakgrund (gräddvitt, ingen genomskinlighet – som Hollowmeres bilder; Game Center klipper till en cirkel)
        g.fillStyle = '#fff8ec'; g.fillRect(0, 0, N, N);
        const cx = 15.5, cy = 15.5;
        // runt märke: kontur, ram (ljus uppe till vänster), inre fält med tre platta toner
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), s = (dx + dy) / (r || 1);   // s < 0 = mot ljuset
          if (r > 15.6) continue;
          if (r > 14.6) { px(x, y, KANT); continue; }
          if (r > 12.4) { px(x, y, s < -0.45 ? ram[0] : s < 0.55 ? ram[1] : ram[2]); continue; }
          if (r > 11.6) { px(x, y, ram[2]); continue; }   // inre kant av ramen
          px(x, y, s < -0.55 && r > 7 ? ton[0] : s > 0.5 && r > 8 ? ton[2] : ton[1]);
        }
        // motivet i spelets egen storlek (1 bildpunkt = 1 ruta), centrerat, med markskugga
        const s0 = m.dino ? gfx.spr('djur', m.dino, 0) : gfx.spr('ikon', m.icon);
        const bild = s0.c;
        const bx = Math.round((N - bild.width) / 2), by = Math.round((N - bild.height) / 2) + (m.dino ? 1 : 0);
        if (m.dino) {   // djuren står på en markskugga
          g.fillStyle = 'rgba(42,28,30,0.28)';
          const sw = Math.max(4, Math.round(bild.width * 0.6));
          g.fillRect(Math.round(cx - sw / 2), by + bild.height - 2, sw, 1);
        }
        if (!m.dino) {   // ikonerna har ingen egen skugga
          g.fillStyle = 'rgba(42,28,30,0.28)';
          const sw = Math.max(4, Math.round(bild.width * 0.7));
          g.fillRect(Math.round(cx - sw / 2), by + bild.height, sw, 1);
        }
        if (m.dino) {
          // porträttet är avskuret i rutans kant: visa det genom märkets fönster (inre fältet), inte över ramen
          const t = document.createElement('canvas'); t.width = N; t.height = N;
          const tg = t.getContext('2d'); tg.drawImage(bild, bx, by);
          const d = tg.getImageData(0, 0, N, N);
          for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - cx, y - cy) > 11.6) d.data[(y * N + x) * 4 + 3] = 0;
          tg.putImageData(d, 0, 0);
          g.drawImage(t, 0, 0);
        } else g.drawImage(bild, bx, by);
        // förstora ×16 utan utjämning
        const s = document.createElement('canvas'); s.width = N * SKALA; s.height = N * SKALA;
        const sg = s.getContext('2d'); sg.imageSmoothingEnabled = false;
        sg.drawImage(c, 0, 0, s.width, s.height);
        const rgba = g.getImageData(0, 0, N, N).data, rgb = [];
        for (let i = 0; i < N * N; i++) rgb.push(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]);
        ut[id] = { png: s.toDataURL('image/png'), rgb, motiv: `${bild.width}×${bild.height}` };
      }
      return ut;
    }, MOTIV);
    for (const [id, b] of Object.entries(bilder)) {
      fs.writeFileSync(path.join(UT, `${id}.png`), pngRgb(b.rgb, 32, 16));
      console.log(`✓ ${id}.png (motiv ${b.motiv})`);
    }
    // översikt för ögat
    const html = `<body style="margin:0;background:#fff8ec;display:flex;flex-wrap:wrap;gap:12px;padding:12px">${Object.entries(bilder).map(([id, b]) => `<figure style="margin:0;text-align:center;font:14px sans-serif"><img src="${b.png}" width="256" height="256" style="image-rendering:pixelated"><figcaption>${id}</figcaption></figure>`).join('')}</body>`;
    await page.setViewportSize({ width: 1400, height: 600 });
    await page.setContent(html);
    await page.screenshot({ path: path.join(UT, 'alla.png'), fullPage: true });
    console.log('✓ alla.png (översikt)');
  }
  if (fel.length) console.log('KONSOLFEL:\n' + fel.join('\n'));
} finally { await stang(browser, srv); }
