// Prov: låtsas att filservern svarar ljudfiler som Capacitor på iPhone (status 0, ok = false, men filen finns).
// Räknar hur många ljudfiler som avkodas. Före rättningen 8fbbcec blev det 0.  node tools/prov-status0.mjs
import { stang } from './stang.mjs';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 8987;
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const sida = await (await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true })).newPage();
await sida.addInitScript(() => {
  window.__ljud = { hamtat: 0, avkodat: 0 };
  const f0 = window.fetch.bind(window);
  window.fetch = async (u, o) => {
    const r = await f0(u, o);
    if (!r.ok || !/\.(m4a|mp3|wav|ogg)(\?|$)/.test(String(u))) return r;   // saknade filer (404) får vara som de är
    window.__ljud.hamtat++;
    const ab = await r.arrayBuffer();
    return { ok: false, status: 0, arrayBuffer: async () => ab };   // som WebViewAssetHandler
  };
  const AC = window.AudioContext || window.webkitAudioContext;
  const d0 = AC.prototype.decodeAudioData;
  AC.prototype.decodeAudioData = function (ab, ...rest) {
    const p = d0.call(this, ab, ...rest);
    p.then(() => window.__ljud.avkodat++, () => {});
    return p;
  };
});
await sida.goto(`http://127.0.0.1:${PORT}/?safe`);
await sida.waitForFunction(() => window.__pz?.ready, null, { timeout: 15000 });
await sida.mouse.click(195, 422);   // första trycket låser upp ljudet
await sida.waitForTimeout(8000);
const l = await sida.evaluate(() => window.__ljud);
console.log(`ljudfiler hämtade med status 0: ${l.hamtat}, avkodade: ${l.avkodat}`);
await stang(br, srv);
const ok = l.hamtat > 0 && l.avkodat === l.hamtat;
console.log(ok ? '✓ status 0 godtas' : '✗ ljudfiler kastas bort');
process.exit(ok ? 0 : 1);
