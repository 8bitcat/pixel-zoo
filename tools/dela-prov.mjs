// Prov för «Dela + Fler spel» (tornet 2026-12-15): delningen ska ge den riktiga App Store-länken och «Fler spel» ska
// visa listan från appar.8bitcat.io (och appens egen reservlista utan nät).
//   node tools/dela-prov.mjs   → shots/fler-online.png, shots/fler-offline.png; exit 1 vid fel
import { stang } from './stang.mjs';
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8987, LANK = 'https://apps.apple.com/app/id6847596953';
const srv = await startServer(PORT);
const b = await chromium.launch();
const fel = [];
const ok = (villkor, text) => { console.log(`${villkor ? '✓' : '✗'} ${text}`); if (!villkor) fel.push(text); };

async function sida(offline) {
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'sv-SE' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fel.push('pageerror: ' + e.message));
  await p.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204 }));
  if (offline) { await p.route('**/appar.8bitcat.io/**', (r) => r.abort()); await p.route('**/*.mzstatic.com/**', (r) => r.abort()); }
  // delningsrutan fångas: vad skulle iOS ha fått?
  await p.addInitScript(() => { navigator.share = async (d) => { window.__delat = d; }; });
  await p.goto(`http://localhost:${PORT}/index.html?utannat&lang=sv`);
  await p.waitForFunction(() => window.__fa?.lake && window.__fa?.ready, null, { timeout: 15000 });
  await p.evaluate(() => { window.__fa.guide.skip?.(); localStorage.clear(); });
  return p;
}

// 1. delningen
let p = await sida(false);
const delat = await p.evaluate(async () => { await window.__fa.G.shareInvite(); return window.__delat; });
ok(delat?.url === LANK, `inbjudan delar App Store-länken (${delat?.url})`);
ok(!/8bitcat\.(io|github)/.test(JSON.stringify(delat)), 'ingen 8bitcat-webbsida i det delade');
const delat2 = await p.evaluate(async () => { window.__delat = null; await window.__fa.G.share('Prov'); return window.__delat; });
ok(delat2?.url === LANK && delat2?.text === 'Prov', 'dela med text: texten + länken som url');

// 2. Fler spel med nät
await p.evaluate(() => window.__fa.G.menus.show('more'));
await p.evaluate(async () => { const m = await import('./js/more.js'); for (let i = 0; i < 100 && !m.fler.lista; i++) await new Promise((r) => setTimeout(r, 100)); });
const on = await p.evaluate(() => import('./js/more.js').then((m) => ({ n: m.fler.lista?.length || 0, ikon: m.fler.lista?.[0]?.ikon || '', url: m.fler.lista?.[0]?.url || '', sjalv: m.fler.lista?.some((a) => a.bundle === 'io.eightbitcat.pixelzoo') })));
ok(on.n > 0 && /mzstatic/.test(on.ikon), `listan från servern: ${on.n} spel med Apples ikoner`);
ok(/^https:\/\/apps\.apple\.com\//.test(on.url) && /ct=pixelzoo-flerspel/.test(on.url), 'länkarna går till App Store med kampanjkoden');
ok(!on.sjalv, 'Pixel Zoo själv finns inte i listan');
await p.waitForTimeout(2500);
await p.screenshot({ path: path.join(ROOT, 'shots/fler-online.png') });
await p.context().close();

// 3. Fler spel utan nät: reservlistan
p = await sida(true);
await p.evaluate(() => window.__fa.G.menus.show('more'));
await p.evaluate(async () => { const m = await import('./js/more.js'); for (let i = 0; i < 100 && !m.fler.lista; i++) await new Promise((r) => setTimeout(r, 100)); });
const off = await p.evaluate(() => import('./js/more.js').then((m) => ({ n: m.fler.lista?.length || 0, ikon: m.fler.lista?.[0]?.ikon || '' })));
ok(off.n > 0 && /img\/more\//.test(off.ikon), `utan nät: reservlistan (${off.n} spel, egna ikoner)`);
await p.waitForTimeout(1500);
await p.screenshot({ path: path.join(ROOT, 'shots/fler-offline.png') });
await p.context().close();

console.log(fel.length ? `${fel.length} fel` : 'inga fel');
await stang(b, srv);
process.exit(fel.length ? 1 : 0);
