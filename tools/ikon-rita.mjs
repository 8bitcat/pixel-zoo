// Ritar appikonen och startbilden ur koden (js/art/ikoner.js: APPIKON.appikon 64×64 och APPIKON.logga 120×40):
//   node tools/ikon-rita.mjs
// → assets/logo/icon_1024.png (×16, RGB utan alfa) och app/ios/App/App/Assets.xcassets/Splash.imageset/*.png
// (2732×2732: gräsgrönt med loggan ×8 i mitten). Kör sedan node app/tools/ikon.mjs som kopierar ikonen in i appen.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8988;
const srv = await startServer(PORT);
const br = await chromium.launch();
const sida = await br.newPage();
await sida.goto(`http://127.0.0.1:${PORT}/privacy.html`);
const ut = await sida.evaluate(async () => {
  const gfx = await import('/js/gfx.js');
  await gfx.laddaGrafik();
  const ik = gfx.spr('app', 'appikon', 0), lo = gfx.spr('app', 'logga', 0);
  const c1 = document.createElement('canvas'); c1.width = c1.height = 1024;
  const g1 = c1.getContext('2d'); g1.imageSmoothingEnabled = false;
  g1.drawImage(ik.c, 0, 0, ik.w, ik.h, 0, 0, 1024, 1024);
  const c2 = document.createElement('canvas'); c2.width = c2.height = 2732;
  const g2 = c2.getContext('2d'); g2.imageSmoothingEnabled = false;
  g2.fillStyle = '#86c04a'; g2.fillRect(0, 0, 2732, 2732);
  // gles gräsprickar i 8×8-rutor (samma pixelstorlek som loggan)
  for (let y = 0; y < 2732; y += 8) for (let x = 0; x < 2732; x += 8) { const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; const r = h - Math.floor(h); if (r < 0.025) { g2.fillStyle = r < 0.012 ? '#a8d65a' : '#6aa640'; g2.fillRect(x, y, 8, 8); } }
  const z = 8, lw = lo.w * z, lh = lo.h * z;
  g2.drawImage(lo.c, 0, 0, lo.w, lo.h, Math.round((2732 - lw) / 2 / 8) * 8, Math.round((2732 - lh) / 2 / 8) * 8, lw, lh);
  return { ikon: c1.toDataURL('image/png'), splash: c2.toDataURL('image/png'), reserv: ik.reserv || lo.reserv || false };
});
await Promise.race([br.close(), new Promise((ok) => setTimeout(ok, 1200))]); srv.close();
if (ut.reserv) { console.error('appikonen eller loggan saknas i js/art/ikoner.js (reservbild)'); process.exit(1); }
const skriv = (fil, data) => { fs.mkdirSync(path.dirname(fil), { recursive: true }); fs.writeFileSync(fil, Buffer.from(data.split(',')[1], 'base64')); };
const ikon = path.join(ROOT, 'assets/logo/icon_1024.png');
skriv(ikon, ut.ikon);
const SPL = path.join(ROOT, 'app/ios/App/App/Assets.xcassets/Splash.imageset');
for (const f of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) skriv(path.join(SPL, f), ut.splash);
// RGB utan alfa (Apple vill inte ha alfa i appikonen)
const py = `from PIL import Image\nimport sys\nfor f in sys.argv[1:]:\n    Image.open(f).convert('RGB').save(f, optimize=True)`;
execFileSync('python', ['-c', py, ikon, ...['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png'].map((f) => path.join(SPL, f))]);
console.log('✓ assets/logo/icon_1024.png och startbilderna (RGB)');
process.exit(0);
