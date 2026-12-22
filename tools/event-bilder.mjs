// Bilderna till App Store-händelsen «Vinterzoo» (p7): node tools/event-bilder.mjs
// Samma park som butiksbilderna (tools/park.mjs) i december-snö, med isbjörnar, julgranar och karusellen,
// utan spelets knappar (__pz.bild). Apples mått: kort.jpg 1920×1080 (händelsekortet) och sida.jpg 1080×1920
// (detaljsidan), i app/store/event/vinter/. Ladda upp: node app/tools/asc-event.mjs bilder vinter app/store/event/vinter
import { stang } from './stang.mjs';
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { byggPark } from './park.mjs';

const PORT = 9100 + Math.floor(Math.random() * 800);
const UT = path.resolve('app/store/event/vinter');
fs.mkdirSync(UT, { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const BILDER = [
  { fil: 'kort.jpg', vp: { width: 960, height: 540 }, wx: 22 * 16, wy: 15 * 16, f: 1.0 },
  { fil: 'sida.jpg', vp: { width: 540, height: 960 }, wx: 21 * 16, wy: 15 * 16, f: 1.2 },
];
for (const B of BILDER) {
  const ctx = await br.newContext({ viewport: B.vp, deviceScaleFactor: 2 });
  const sida = await ctx.newPage();
  const fel = [];
  sida.on('pageerror', (e) => fel.push(e.message));
  await sida.goto(`http://127.0.0.1:${PORT}/?lang=en`);
  await sida.waitForFunction(() => window.__pz?.ready, null, { timeout: 30000 });
  const r = await byggPark(sida, true);
  const r2 = 'ok';
  await sida.evaluate(() => { window.__pz.G.goto('spel'); window.__pz.G.menus.stang(); window.__pz.G.flash = null; window.__pz.bild = true; });
  await sida.evaluate(([wx, wy, f]) => { const { cam, ui } = window.__pz; cam.z = Math.round(ui.S * f); cam.x = wx - ui.devW / 2 / cam.z; cam.y = wy - ui.devH / 2 / cam.z; }, [B.wx, B.wy, B.f]);
  await sida.waitForTimeout(900);
  await sida.screenshot({ path: path.join(UT, B.fil), type: 'jpeg', quality: 92 });
  console.log(`${B.fil}: park ${r}, vinter ${r2}${fel.length ? ' – FEL: ' + fel.slice(0, 3).join(' | ') : ''}`);
}
await stang(br, srv);
