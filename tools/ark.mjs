// Skärmbild av provarket: node tools/ark.mjs djur-a [z]  → shots/ark-djur-a.png
// Flera moduler: node tools/ark.mjs djur-a,djur-b
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const m = process.argv[2] || 'djur-a', z = process.argv[3] || 4;
const port = 8990 + Math.floor(Math.random() * 400);
const srv = await startServer(port);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
const fel = [];
p.on('console', (msg) => { if (msg.type() === 'error') fel.push(msg.text()); });
p.on('pageerror', (e) => fel.push(String(e)));
await p.goto(`http://127.0.0.1:${port}/tools/ark.html?m=${m}&z=${z}`);
await p.waitForFunction(() => window.__klar, null, { timeout: 20000 }).catch(() => fel.push('ritades aldrig klart'));
const ut = `shots/ark-${m.replace(/,/g, '+')}.png`;
await p.locator('#c').screenshot({ path: ut });
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel', '→', ut);
await b.close(); srv.close();
