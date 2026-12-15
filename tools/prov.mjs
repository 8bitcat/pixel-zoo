// Röktest: node tools/prov.mjs [namn] [--bred] [--lang=xx] [--steg]
// Startar servern, öppnar spelet som en iPhone (390×844, dpr 3), samlar konsolfel och tar bilder i shots/.
// --steg spelar guiden: Gång, dra gång, Inhägnad, Äng, dra rektangel, sätt in kaninerna, Lockrop.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const arg = process.argv.slice(2);
const namn = arg.find((a) => !a.startsWith('--')) || 'prov';
const bred = arg.includes('--bred'), lang = (arg.find((a) => a.startsWith('--lang=')) || '').slice(7);
const PORT = 8986;
const srv = await startServer(PORT);
const br = await chromium.launch();
const vp = bred ? { width: 1280, height: 800 } : { width: 390, height: 844 };
const ctx = await br.newContext({ viewport: vp, deviceScaleFactor: bred ? 1 : 3, hasTouch: !bred, locale: lang || 'sv-SE' });
const sida = await ctx.newPage();
const fel = [];
sida.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fel.push(m.type() + ': ' + m.text()); });
sida.on('pageerror', (e) => fel.push('pageerror: ' + e.message));
await sida.goto(`http://127.0.0.1:${PORT}/?safe${bred ? '' : ''}`);
await sida.waitForFunction(() => window.__pz?.ready, null, { timeout: 15000 }).catch(() => fel.push('inte redo'));
await sida.waitForTimeout(800);
const bild = (n) => sida.screenshot({ path: `shots/${namn}-${n}.png` });
await bild('1');

// tryck i UI-koordinater
const tryck = async (x, y) => {
  const p = await sida.evaluate(([x, y]) => { const u = window.__pz.ui; return [(x * u.S) / devicePixelRatio, (y * u.S + u.OY) / devicePixelRatio]; }, [x, y]);
  await sida.mouse.click(p[0], p[1]);
  await sida.waitForTimeout(250);
};
const mitt = async (k) => { const r = await sida.evaluate((k) => { const L = window.__pz.L; return L?.[k]; }, k); if (!r) throw new Error('saknar knapp ' + k); return [r[0] + r[2] / 2, r[1] + r[3] / 2]; };
const ruta = async (tx, ty) => sida.evaluate(([tx, ty]) => { const { cam, ui } = window.__pz; const dx = (tx * 16 + 8 - cam.x) * cam.z, dy = (ty * 16 + 8 - cam.y) * cam.z; return [dx / devicePixelRatio, dy / devicePixelRatio]; }, [tx, ty]);
const dra = async (a, b) => {
  const p = await ruta(...a), q = await ruta(...b);
  await sida.mouse.move(p[0], p[1]); await sida.mouse.down();
  for (let i = 1; i <= 10; i++) await sida.mouse.move(p[0] + ((q[0] - p[0]) * i) / 10, p[1] + ((q[1] - p[1]) * i) / 10);
  await sida.mouse.up(); await sida.waitForTimeout(250);
};
const steg = () => sida.evaluate(() => window.__pz.guide.aktiv());

if (arg.includes('--steg')) {
  const logg = [];
  logg.push('start: ' + await steg());
  await tryck(...await mitt('rad_gang')); logg.push('efter Gång: ' + await steg());
  await dra([19, 25], [19, 15]); await dra([19, 18], [12, 18]); logg.push('efter dra: ' + await steg());
  await bild('2-gang');
  await tryck(...await mitt('rad_inh')); await bild('3-palett');
  await tryck(...await mitt('palett0')); logg.push('efter Äng: ' + await steg());
  await dra([20, 13], [25, 18]); logg.push('efter rektangel: ' + await steg());
  await bild('4-inh');
  await tryck(...await mitt('vantar')); await bild('5-vantar');
  await tryck(...await mitt('vantar0'));
  const p = await ruta(22, 15); await sida.mouse.click(p[0], p[1]); await sida.waitForTimeout(300);
  const p2 = await ruta(23, 16); await sida.mouse.click(p2[0], p2[1]); await sida.waitForTimeout(300);
  logg.push('efter sätt in: ' + await steg());
  await bild('6-djur');
  await tryck(...await mitt('ljudtorn')); logg.push('efter Lockrop: ' + await steg());
  await bild('7-ljudtorn');
  logg.push('mynt ' + await sida.evaluate(() => window.__pz.save.kr) + ', inh ' + await sida.evaluate(() => window.__pz.save.inh.length) + ', djur ' + await sida.evaluate(() => window.__pz.rt.djur.length));
  console.log(logg.join('\n'));
}
if (arg.includes('--menyer')) {
  for (const m of ['gava', 'butik', 'meny', 'installningar', 'sprak', 'djurbok', 'uppdrag', 'nivaer', 'klackeri', 'personal', 'vanner', 'fler', 'grind']) {
    await sida.evaluate((m) => window.__pz.G.menus.visa(m), m); await sida.waitForTimeout(350); await bild('m-' + m);
  }
  await sida.evaluate(() => window.__pz.G.menus.visa('nytt', { art: 'lejon', ny: true, kalla: 'rop' })); await sida.waitForTimeout(300); await bild('m-nytt');
  await sida.evaluate(() => window.__pz.G.menus.visa('niva', 3)); await sida.waitForTimeout(300); await bild('m-niva');
}
console.log(fel.length ? 'FEL:\n' + [...new Set(fel)].slice(0, 30).join('\n') : 'inga fel');
await br.close(); srv.close();
