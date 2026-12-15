// Butiksbilderna: node tools/storebilder.mjs [--sprak en,sv] [--bara iphone69,iphone65,ipad] [--iap]
// Bygger en färdig park (samma kod som spelet, via modulerna), tar sex bilder per enhet och språk och sparar dem i
// app/store/skarmbilder/<spelspråk>/<enhet>-N.png i exakt Apples mått. --iap tar också granskningsbilden för köpen
// (butiken, 1242×2208 JPEG) i app/store/iap/granskning.jpg. Ladda upp: node app/tools/asc-app.mjs bilder
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const arg = process.argv.slice(2);
const opt = (n, d) => { const i = arg.indexOf('--' + n); return i >= 0 ? arg[i + 1] : d; };
const SPRAK = opt('sprak', 'en,sv').split(',');
const ENHET = {
  iphone69: { vp: { width: 440, height: 956 }, dpr: 3, safe: true },    // 1320×2868
  iphone65: { vp: { width: 414, height: 896 }, dpr: 3, safe: true },    // 1242×2688
  ipad: { vp: { width: 1032, height: 1376 }, dpr: 2, safe: false },     // 2064×2752
};
const BARA = opt('bara', Object.keys(ENHET).join(',')).split(',');
const PORT = 9100 + Math.floor(Math.random() * 800);   // ledig port även om en tidigare körning hänger kvar
const ROT = path.resolve('app/store');
const srv = await startServer(PORT);
const br = await chromium.launch();

// parken: gångar, nio inhägnader med djur och dekor, kiosker, Ljudtornet och Kläckeriet
async function byggPark(sida) {
  return sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save, persist } = await import('/js/state.js');
    save.tut = { skip: 1 }; save.lvl = 16; save.kr = 9e6; save.sessions = 1;
    save.vantar = [];
    for (let y = 25; y >= 3; y--) sim.laggGang(19, y);
    for (let x = 2; x <= 37; x++) { sim.laggGang(x, 12); sim.laggGang(x, 20); }
    const inh = [
      [3, 4, 7, 8, 'savann', ['lejon', 'lejon', 'lejon'], ['termitstack', 'trad', 'sten']],
      [11, 4, 7, 8, 'skog', ['panda', 'panda'], ['bambu', 'bambu', 'gran', 'stock']],
      [21, 4, 7, 8, 'is', ['pingvin', 'pingvin', 'pingvin', 'pingvin'], ['isflak', 'isflak', 'sten']],
      [29, 4, 8, 8, 'djungel', ['tiger', 'tiger'], ['palm', 'palm', 'bambu', 'buske']],
      [3, 14, 7, 6, 'ang', ['kanin', 'kanin', 'kanin', 'kanin'], ['trad', 'blommor', 'buske']],
      [11, 14, 7, 6, 'damm', ['flamingo', 'flamingo', 'flamingo'], ['sten', 'buske']],
      [21, 14, 8, 6, 'savann', ['giraff', 'giraff'], ['trad', 'termitstack']],
      [30, 14, 7, 6, 'skog', ['rodpanda', 'rodpanda'], ['gran', 'stock']],
    ];
    const ut = [];
    for (const [x, y, w, h, mark, djur, dekor] of inh) {
      const e = sim.byggInh(x, y, w, h, mark); if (!e) { ut.push('ingen inh ' + mark + ' ' + x); continue; }
      for (const a of djur) if (!sim.sattDjur(e, a)) ut.push('kunde inte sätta ' + a);
      dekor.forEach((d, i) => { for (let k = 0; k < 12; k++) { const dx = x + 1 + ((i * 3 + k * 2) % (w - 2)), dy = y + 1 + ((i + k) % (h - 2)); if (sim.byggObj(d, dx, dy)) break; } });
    }
    const obj = [['ljudtorn', 16, 21], ['klackeri', 21, 21], ['glasskiosk', 25, 21], ['korvkiosk', 28, 21], ['dryckkiosk', 31, 21],
      ['fontan', 12, 21], ['souvenir', 8, 21], ['toalett', 34, 21], ['bank', 18, 13], ['bank', 20, 13], ['soptunna', 18, 11],
      ['soptunna', 20, 19], ['blommor', 17, 25], ['blommor', 21, 25], ['lampa', 18, 21], ['staty', 20, 22], ['popcornkiosk', 4, 21]];
    for (const [typ, x, y] of obj) if (!sim.byggObj(typ, x, y)) ut.push('kunde inte bygga ' + typ);
    for (let i = 0; i < 4 * 300; i++) sim.tick(0.25);
    save.kr = 48250; save.skrap = [];
    // en nivå 16-spelare har hittat de flesta vanliga arterna
    for (const a of ['kanin', 'get', 'anka', 'flamingo', 'alpacka', 'surikat', 'zebra', 'skoldpadda', 'kanguru', 'rodpanda', 'uggla', 'pingvin', 'giraff', 'varg', 'sal', 'krokodil', 'lemur', 'lejon', 'elefant', 'panda', 'tiger']) save.kand[a] ||= 1;
    persist();
    return ut.join(', ') || 'ok';
  });
}

for (const lang of SPRAK) {
  for (const enhet of BARA) {
    const E = ENHET[enhet];
    const ctx = await br.newContext({ viewport: E.vp, deviceScaleFactor: E.dpr, hasTouch: true });
    const sida = await ctx.newPage();
    const fel = [];
    sida.on('pageerror', (e) => fel.push(e.message));
    await sida.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${E.safe ? '&safe' : ''}`);
    await sida.waitForFunction(() => window.__pz?.ready, null, { timeout: 30000 });
    const r = await byggPark(sida);
    if (r !== 'ok') console.log(`  (${lang} ${enhet}: ${r})`);
    await sida.evaluate(() => window.__pz.G.goto('spel'));
    await sida.waitForTimeout(600);
    const mapp = path.join(ROT, 'skarmbilder', lang); fs.mkdirSync(mapp, { recursive: true });
    // kameran: världspunkt (wx, wy) i mitten, zoom z = S × f
    const kamera = (wx, wy, f = 1) => sida.evaluate(([wx, wy, f]) => {
      const { cam, ui, G } = window.__pz; G.menus.M.oppen = null; G.flash = null;
      cam.z = Math.round(ui.S * f); cam.x = wx - ui.devW / 2 / cam.z; cam.y = wy - ui.devH / 2 / cam.z;
    }, [wx, wy, f]);
    const meny = (m, a) => sida.evaluate(([m, a]) => window.__pz.G.menus.visa(m, a), [m, a]);
    let n = 0;
    const bild = async () => { await sida.waitForTimeout(700); n++; await sida.screenshot({ path: path.join(mapp, `${enhet}-${n}.png`) }); };
    await kamera(19 * 16, 12 * 16); await bild();                       // mitten: lejon, pandor, gången
    await kamera(29 * 16, 10 * 16); await bild();                       // is, djungel och giraffer
    await kamera(19 * 16, 16 * 16); await meny('ljudtorn'); await bild();
    await meny('nytt', { art: 'snoleopard', ny: true, kalla: 'rop' }); await bild();
    await kamera(19 * 16, 18 * 16); await meny('djurbok'); await bild();
    await kamera(24 * 16, 20 * 16); await meny('klackeri'); await bild();
    console.log(`${lang} ${enhet}: ${n} bilder${fel.length ? ' – FEL: ' + fel.slice(0, 3).join(' | ') : ''}`);
    await ctx.close();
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
  await ctx.close();
}
await br.close(); srv.close();
