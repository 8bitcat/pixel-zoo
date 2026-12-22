// Butiksbilderna: node tools/storebilder.mjs [--sprak en,sv] [--bara iphone69,iphone65,ipad] [--iap]
// Bygger en färdig park (samma kod som spelet, via modulerna), tar sex bilder per enhet och språk och sparar dem i
// app/store/skarmbilder/<spelspråk>/<enhet>-N.png i exakt Apples mått. --iap tar också granskningsbilden för köpen
// (butiken, 1242×2208 JPEG) i app/store/iap/granskning.jpg. Ladda upp: node app/tools/asc-app.mjs bilder
import { stang } from './stang.mjs';
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { byggPark } from './park.mjs';

const arg = process.argv.slice(2);
const opt = (n, d) => { const i = arg.indexOf('--' + n); return i >= 0 ? arg[i + 1] : d; };
const SPRAK = opt('sprak', 'en,sv').split(',');
const ENHET = {
  iphone69: { vp: { width: 440, height: 956 }, dpr: 3, safe: true },    // 1320×2868
  iphone65: { vp: { width: 414, height: 896 }, dpr: 3, safe: true },    // 1242×2688
  ipad: { vp: { width: 1032, height: 1376 }, dpr: 2, safe: false },     // 2064×2752
};
const BARA = opt('bara', Object.keys(ENHET).join(',')).split(',');
// --ppo: produktsidetestets variant (rapportens p7) – först hela parken full av djur, sedan samma bilder; i app/store/ppo/<språk>/
const PPO = arg.includes('--ppo');
const PORT = 9100 + Math.floor(Math.random() * 800);   // ledig port även om en tidigare körning hänger kvar
const ROT = path.resolve('app/store');
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });

for (const lang of SPRAK) {
  for (const enhet of BARA) {
    const E = ENHET[enhet];
    const ctx = await br.newContext({ viewport: E.vp, deviceScaleFactor: E.dpr, hasTouch: true });
    const sida = await ctx.newPage();
    const fel = [];
    sida.on('pageerror', (e) => fel.push(e.message));
    // datumet låst till oktober: butiksbilderna visas hela året, utan vinterhändelsens snö
    await sida.addInitScript(() => { const D = Date, dt = D.UTC(2026, 9, 10, 11) - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + dt); } static now() { return D.now() + dt; } }; });
    await sida.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${E.safe ? '&safe' : ''}`);
    await sida.waitForFunction(() => window.__pz?.ready, null, { timeout: 30000 });
    const r = await byggPark(sida, false, PPO);
    if (r !== 'ok') console.log(`  (${lang} ${enhet}: ${r})`);
    await sida.evaluate(() => window.__pz.G.goto('spel'));
    await sida.waitForTimeout(4500);   // byggdammet lägger sig
    const mapp = path.join(ROT, PPO ? 'ppo' : 'skarmbilder', lang); fs.mkdirSync(mapp, { recursive: true });
    // kameran: världspunkt (wx, wy) i mitten, zoom z = S × f
    const kamera = (wx, wy, f = 1) => sida.evaluate(([wx, wy, f]) => {
      const { cam, ui, G } = window.__pz; G.menus.M.oppen = null; G.flash = null;
      cam.z = f ? Math.round(ui.S * f) : window.__pz.zFast; cam.x = wx - ui.devW / 2 / cam.z; cam.y = wy - ui.devH / 2 / cam.z;
    }, [wx, wy, f]);
    const meny = (m, a) => sida.evaluate(([m, a]) => window.__pz.G.menus.visa(m, a), [m, a]);
    let n = 0;
    const bild = async () => { await sida.waitForTimeout(700); n++; await sida.screenshot({ path: path.join(mapp, `${enhet}-${n}.png`) }); };
    if (PPO) { await sida.evaluate((z) => { window.__pz.zFast = z; }, enhet === 'ipad' ? 6 : 6); await kamera(enhet === 'ipad' ? 19 * 16 : 22 * 16, 13.5 * 16, 0); await bild(); }   // hela parken, full av djur
    await kamera(19 * 16, 12 * 16); await bild();                       // mitten: lejon, pandor, gången
    await kamera(29 * 16, 10 * 16); await bild();                       // is, djungel och giraffer
    await kamera(19 * 16, 16 * 16); await meny('ljudtorn'); await bild();
    await meny('nytt', { art: 'snoleopard', ny: true, kalla: 'rop' }); await bild();
    await kamera(19 * 16, 18 * 16); await meny('djurbok'); await bild();
    if (!PPO) { await kamera(24 * 16, 20 * 16); await meny('klackeri'); await bild(); }
    console.log(`${lang} ${enhet}: ${n} bilder${fel.length ? ' – FEL: ' + fel.slice(0, 3).join(' | ') : ''}`);
    ctx.close().catch(() => {});   // utan att vänta: stängningen hänger
  }
}

// granskningsbilden för köpen: butiken på engelska, 1242×2208
if (arg.includes('--iap')) {
  const ctx = await br.newContext({ viewport: { width: 414, height: 736 }, deviceScaleFactor: 3, hasTouch: true });
  const sida = await ctx.newPage();
  await sida.goto(`http://127.0.0.1:${PORT}/?lang=en&testkop=1`);
  await sida.waitForFunction(() => window.__pz?.ready, null, { timeout: 30000 });
  await byggPark(sida);
  await sida.evaluate(() => { window.__pz.G.goto('spel'); window.__pz.G.flash = null; window.__pz.G.menus.visa('butik'); });
  await sida.waitForTimeout(900);
  fs.mkdirSync(path.join(ROT, 'iap'), { recursive: true });
  await sida.screenshot({ path: path.join(ROT, 'iap', 'granskning.jpg'), type: 'jpeg', quality: 92 });
  console.log('granskningsbild: app/store/iap/granskning.jpg');
}
await stang(br, srv);
