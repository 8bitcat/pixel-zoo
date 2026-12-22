// Prov (Dino Zoos rapport 2, r2p8): «Fler spel» visar Dino Zoo Tycoon först, både med listan från servern och med
// reservlistan utan nät.   node tools/flerspel-prov.mjs
import { stang } from './stang.mjs';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9700 + Math.floor(Math.random() * 90);
const srv = await startServer(PORT); const b = await chromium.launch();
const fel = [], errs = [];
async function kor(medNat) {
  const p = await b.newPage({ viewport: { width: 844, height: 390 } });
  p.on('pageerror', (e) => errs.push(e.message));
  const app = (bundle, namn, id) => ({ id, bundle, namn, ikon: '', url: 'https://apps.apple.com/app/id' + id });
  if (medNat) await p.route('https://appar.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ appar: [app('io.eightbitcat.pixelcity', 'Pixelcity', '6818844405'), app('io.eightbitcat.dinotycoon', 'Dino Zoo Tycoon', '6846571814'), app('io.eightbitcat.cafetycoon', 'Cafe Tycoon', '1')] }) }));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|appar\.8bitcat)/, (r) => r.abort());
  if (!medNat) await p.route('https://appar.8bitcat.io/**', (r) => r.abort());
  await p.goto(`http://127.0.0.1:${PORT}/index.html`);
  await p.waitForTimeout(1500);
  const forsta = await p.evaluate(async () => { const m = await import('/js/more.js'); m.laddaFler(); for (let i = 0; i < 40 && !m.fler.lista; i++) await new Promise((r) => setTimeout(r, 100)); return m.flerLista()[0]?.namn; });
  await p.close();
  return forsta;
}
const a = await kor(true), c = await kor(false);
if (a !== 'Dino Zoo Tycoon') fel.push('med nät först: ' + a);
if (c !== 'Dino Zoo Tycoon') fel.push('utan nät först: ' + c);
console.log(errs.length ? 'SIDFEL ' + [...new Set(errs)].join(' | ') : 'inga sidfel');
console.log(fel.length ? '✗ ' + fel.join(' · ') : '✓ Dino Zoo står först i Fler spel');
await stang(b, srv, fel.length || errs.length ? 1 : 0);
