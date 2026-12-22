// Före- och efterbilder av varje skärm (omritningen 22 dec): node tools/omritning.mjs efter [scen,scen]
//   ROT=<mapp> servera en annan kodversion · MATT=430x932 · SPRAK=de · UT=<mapp>
// Slump och datum är låsta, så att före och efter visar samma park. Sidorna körs parallellt (~30 s för allt).
// Kör aldrig «fore» mot den nya koden: då försvinner bilderna av den gamla grafiken.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { chromium } from 'playwright';
import { stang } from './stang.mjs';
const [lage = 'efter', val = ''] = process.argv.slice(2);
const ROT = path.resolve(process.env.ROT || '.'), UT = process.env.UT || 'tools/out/omritning', LANG = process.env.SPRAK || 'sv';
if (lage === 'fore' && !process.env.ROT) { console.error('fore kräver ROT=<mapp med den gamla koden>'); process.exit(1); }
const [VW, VH] = (process.env.MATT || '390x844').split('x').map(Number);
fs.mkdirSync(UT, { recursive: true });
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.m4a': 'audio/mp4' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROT, p); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const PORT = srv.address().port;

// [namn, { kam: [ruta x, ruta y, zoomfaktor], meny, arg, vinter, fore: kod som körs i sidan }]
const M = (m, arg, kod) => ({ kam: [19, 14, 1], meny: m, arg, kod });
const S = {
  start: { start: 1 },
  'park-mitten': { kam: [19, 11, 1] }, 'park-savann': { kam: [7, 9, 1] }, 'park-is': { kam: [27, 9, 1] }, 'park-djungel': { kam: [33, 9, 1] },
  'park-ang': { kam: [7, 17, 1] }, 'park-damm': { kam: [15, 17, 1] }, 'park-giraff': { kam: [26, 17, 1] },
  'park-entre': { kam: [20, 24, 1] }, 'park-kiosker': { kam: [29, 22, 1] }, 'park-torn': { kam: [14, 22, 1] }, 'park-hela': { kam: [19, 14, 0.5] },
  'djur-a': { kam: [8, 5, 1], noje: 1 }, 'djur-b': { kam: [29, 5, 1], noje: 1 }, 'djur-c': { kam: [8, 15, 1], noje: 1 }, 'djur-d': { kam: [24, 15, 1], noje: 1 }, 'djur-e': { kam: [33, 16, 1], noje: 1 }, 'djur-f': { kam: [10, 24, 1], noje: 1 }, 'djur-g': { kam: [31, 24, 1], noje: 1 },
  'hus-a': { kam: [13, 8, 1], noje: 2 }, 'hus-b': { kam: [26, 8, 1], noje: 2 }, 'hus-c': { kam: [13, 18, 1], noje: 2 }, 'hus-d': { kam: [26, 18, 1], noje: 2 }, 'park-vinter': { kam: [19, 21, 1], vinter: 1 },
  bygg: { kam: [19, 14, 1], kod: "p.G.menus.visa('bygg','kiosk')" }, 'bygg-dekor': { kam: [19, 14, 1], kod: "p.G.menus.visa('bygg','dekor')" }, 'bygg-inh': { kam: [19, 14, 1], kod: "p.G.menus.visa('bygg','inh')" }, 'bygg-tjanst': { kam: [19, 14, 1], kod: "p.G.menus.visa('bygg','tjanst')" },
  inh: M('inh', null, "p.G.menus.visa('inh', p.save.inh[0])"), obj: M('obj', null, "p.G.menus.visa('obj', p.save.obj.find(o=>o.typ==='glasskiosk'))"),
  grind: M('grind'), ljudtorn: M('ljudtorn'), klackeri: M('klackeri'), djurbok: M('djurbok'), nytt: M('nytt', { art: 'snoleopard', ny: true, kalla: 'rop' }), 'nytt-lejon': M('nytt', { art: 'lejon', ny: true, kalla: 'rop' }),
  show: M('show', null, "p.G.menus.visa('show', p.save.inh.find(e=>e.art==='pingvin'))"), vantar: M('vantar', null, "p.save.vantar=[{art:'zebra',fodd:0},{art:'lemur',fodd:0}];p.G.menus.visa('vantar')"),
  uppdrag: M('uppdrag'), nivaer: M('nivaer'), gava: M('gava'), butik: M('butik'), meny: M('meny'), installningar: M('installningar'), vanner: M('vanner'), fler: M('fler'), personal: M('personal'), niva: M('niva', 8), vinter: { ...M('vinter'), vinter: 1 },
  guide1: { guide: 1 },
};
const lista = val ? val.split(',') : Object.keys(S);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const fel = [];
const { byggPark } = await import('./park.mjs');
// en sida per grupp: parken byggs en gång och scenerna tas efter varandra; grupperna körs parallellt
async function grupp(namnen) {
  const s0 = S[namnen[0]];
  const ctx = await br.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 3, hasTouch: true });
  const sida = await ctx.newPage(); let nu = namnen[0];
  sida.on('pageerror', (e) => fel.push(nu + ': ' + e.message));
  sida.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/404|Failed to load/.test(m.text())) fel.push(nu + ': ' + m.text()); });
  await sida.addInitScript((vinter) => {
    let n = 12345; Math.random = () => { n = (n * 1103515245 + 12345) & 0x7fffffff; return n / 0x7fffffff; };
    const D = Date, dt = (vinter ? D.UTC(2026, 11, 20, 11) : D.UTC(2026, 9, 10, 11)) - D.now();
    window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + dt); } static now() { return D.now() + dt; } };
  }, !!s0.vinter);
  await sida.route(/8bitcat\.io|github\.io/, (r) => r.abort());
  await sida.goto(`http://127.0.0.1:${PORT}/?safe&lang=${LANG}&testkop=1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sida.waitForFunction(() => window.__pz?.ready, null, { timeout: 60000 });
  await sida.evaluate(() => { window.__pz.frys = true; });
  if (s0.noje) { const r = await sida.evaluate(s0.noje === 2 ? park3 : park2); if (r) fel.push('park2: ' + r); }
  else if (!s0.guide) { const r = await byggPark(sida, !!s0.vinter, false); if (r !== 'ok' && !s0.vinter) fel.push(nu + ': ' + r); }
  await sida.evaluate((s) => { if (!s.guide) window.__pz.G.goto(s.start ? 'start' : 'spel'); window.__pz.frys = false; }, s0);
  await sida.waitForTimeout(1500);   // byggdammet lägger sig
  for (nu of namnen) {
    const s = S[nu];
    await sida.evaluate((s) => {
      const p = window.__pz; p.G.menus.stang();
      if (!s.start) p.G.goto('spel');
      p.G.flash = null;
      if (s.kam) { p.cam.z = Math.max(1, Math.round(p.ui.S * s.kam[2])); p.cam.x = s.kam[0] * 16 - p.ui.devW / 2 / p.cam.z; p.cam.y = s.kam[1] * 16 - p.ui.devH / 2 / p.cam.z; }
      if (s.kod) new Function('p', s.kod)(p); else if (s.meny) p.G.menus.visa(s.meny, s.arg);
      p.frys = false;
    }, s);
    await sida.waitForTimeout(nu === 'niva' ? 1300 : 350);
    await sida.evaluate(() => { window.__pz.G.flash = null; window.__pz.frys = true; });
    await sida.waitForTimeout(60);
    await sida.screenshot({ path: path.join(UT, `${nu}-${lage}.png`) });
  }
  // sidan stängs med webbläsaren (stang): ctx.close() hänger lika länge som br.close()
}
// en andra park: de djur som inte är med i den första
async function park2() {
  const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), ut = [];
  save.tut = { skip: 1 }; save.lvl = 20; save.kr = 9e6; save.sessions = 1; save.vantar = [];
  for (let y = 25; y >= 1; y--) sim.laggGang(19, y);
  for (let x = 1; x <= 38; x++) { sim.laggGang(x, 9); sim.laggGang(x, 20); }
  for (const [x, y, w, h, mark, djur] of [
    [1, 1, 7, 7, 'savann', ['elefant', 'elefant']], [8, 1, 10, 7, 'savann', ['komodo', 'komodo', 'komodo']], [20, 1, 8, 7, 'is', ['isbjorn', 'isbjorn']], [28, 1, 9, 7, 'is', ['snoleopard', 'snoleopard']],
    [1, 11, 6, 8, 'ang', ['get', 'get', 'get']], [7, 11, 6, 8, 'ang', ['alpacka', 'alpacka', 'alpacka']], [13, 11, 6, 8, 'savann', ['zebra', 'zebra']], [20, 11, 6, 8, 'damm', ['delfin']], [26, 11, 6, 8, 'damm', ['krokodil', 'krokodil']], [32, 11, 7, 8, 'djungel', ['gorilla', 'gorilla']],
    [1, 21, 5, 6, 'djungel', ['lemur', 'lemur', 'lemur']], [6, 21, 5, 6, 'djungel', ['papegoja', 'papegoja', 'papegoja']], [11, 21, 6, 6, 'skog', ['varg', 'varg']], [22, 21, 6, 6, 'djungel', ['okapi']], [28, 21, 5, 6, 'ang', ['guldpafagel', 'guldpafagel']], [33, 21, 6, 6, 'savann', ['kanguru', 'kanguru']],
  ]) { const e = sim.byggInh(x, y, w, h, mark); if (!e) { ut.push('inh ' + x + ',' + y); continue; } for (const a of djur) sim.sattDjur(e, a); }
  for (let i = 0; i < 200; i++) sim.tick(0.25);
  save.kr = 48250; save.skrap = []; return ut.join(', ');
}
// attraktionerna, husen och all dekor på rad
async function park3() {
  const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), { BYGG } = await import('/js/data.js');
  save.tut = { skip: 1 }; save.lvl = 20; save.kr = 9e6; save.sessions = 1; save.vantar = [];
  for (let y = 25; y >= 1; y--) sim.laggGang(19, y);
  for (const y of [6, 11, 16, 21]) for (let x = 6; x <= 33; x++) sim.laggGang(x, y);
  let x = 7, y = 5;
  for (const [id, b] of Object.entries(BYGG)) { if (id === 'grind') continue; if (x + b.tw > 32) { x = 7; y += 5; } if (x <= 19 && x + b.tw > 19) x = 20; if (sim.byggObj(id, x, y - b.th + 1)) x += b.tw; }
  for (let i = 0; i < 300; i++) sim.tick(0.25);
  save.kr = 48250; save.skrap = []; return '';
}
const G = {};
for (const n of lista) { const s = S[n]; if (!s) { fel.push('okänd scen ' + n); continue; } const k = s.guide ? 'g' : s.noje ? 'n' + s.noje : s.vinter ? 'v' : s.meny || s.kod ? 'm' : 'p'; (G[k] ||= []).push(n); }
const delar = [];
for (const [k, l] of Object.entries(G)) { const n = k === 'm' ? 9 : 8; for (let i = 0; i < l.length; i += n) delar.push(l.slice(i, i + n)); }
// högst fyra sidor åt gången: datorn delas med andra sessioner
const ko = [...delar]; await Promise.all(Array.from({ length: Math.min(+(process.env.SAMTIDIGT || 4), ko.length) }, async () => { for (let d; (d = ko.shift());) await grupp(d).catch((e) => fel.push(d[0] + ': ' + e.message.slice(0, 200))); }));
console.log(`${lista.length} scener → ${UT}`, fel.length ? 'FEL:\n' + [...new Set(fel)].slice(0, 20).join('\n') : 'inga fel');
await stang(br, srv);
