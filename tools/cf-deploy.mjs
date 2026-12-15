// Driftsätter servern direkt mot Cloudflares API, utan wrangler (wrangler fastnade 15 dec när den läste in sina
// tusentals filer på en överbelastad disk). Gör samma sak som wrangler deploy med server/wrangler.toml:
// Worker-skriptet (ES-moduler), vars, Durable Object HUB + migreringen v1, workers.dev och pixelzoo.8bitcat.io.
//   node tools/cf-deploy.mjs             ny kod
//   node tools/cf-deploy.mjs --secrets   också APNS_KEY (Apples .p8) och TEST_NYCKEL (för server/test.mjs)
// Nycklarna läses bara här och skrivs aldrig ut.
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';

const ROT = path.resolve('server');
const NAMN = 'pixelzoo', DOMAN = 'pixelzoo.8bitcat.io', ZON = '8bitcat.io';
const TOKEN = fs.readFileSync('C:/Users/palss/.secrets/cloudflare-workers.txt', 'utf8').trim();
const API = 'https://api.cloudflare.com/client/v4';
async function cf(method, p, body, typ = 'application/json') {
  const r = await fetch(API + p, { method, headers: { Authorization: `Bearer ${TOKEN}`, ...(typ && body && !(body instanceof FormData) ? { 'Content-Type': typ } : {}) }, body: body && typ === 'application/json' && !(body instanceof FormData) ? JSON.stringify(body) : body });
  const j = await r.json().catch(() => ({}));
  if (!j.success) { const e = new Error(`${method} ${p}: ${r.status} ${JSON.stringify(j.errors || j).slice(0, 400)}`); e.j = j; throw e; }
  return j.result;
}

const konto = (await cf('GET', '/accounts'))[0];
const ACC = konto.id;
console.log('konto ok');

const vars = { TEAM_ID: 'GYTVJ3CTBJ', TOPIC: 'io.eightbitcat.pixelzoo', APNS_KEY_ID: 'LSUKCX663J', NY_VARLD: '', KONFIG: '' };   // samma som [vars] i server/wrangler.toml
function form(medMigrering) {
  const meta = {
    main_module: 'index.js',
    compatibility_date: '2026-09-01',
    bindings: [...Object.entries(vars).map(([name, text]) => ({ type: 'plain_text', name, text })), { type: 'durable_object_namespace', name: 'HUB', class_name: 'Hub' }],
    keep_bindings: ['secret_text'],
    ...(medMigrering ? { migrations: { new_tag: 'v1', new_sqlite_classes: ['Hub'] } } : {}),
  };
  const f = new FormData();
  f.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' }));
  for (const fil of ['index.js', 'namn.js']) f.append(fil, new Blob([fs.readFileSync(path.join(ROT, 'src', fil))], { type: 'application/javascript+module' }), fil);
  return f;
}
// migreringen v1 bara första gången (finns skriptet redan med v1 vägrar Cloudflare en ny v1)
let finns = null;
try { finns = await cf('GET', `/accounts/${ACC}/workers/scripts/${NAMN}/settings`); } catch { /* nytt skript */ }
const res = await cf('PUT', `/accounts/${ACC}/workers/scripts/${NAMN}`, form(!finns), null);
console.log(`skript uppladdat (${finns ? 'uppdatering' : 'nytt, migrering v1'}): ${res.id || NAMN}, etag ${String(res.etag || '').slice(0, 8)}`);

await cf('POST', `/accounts/${ACC}/workers/scripts/${NAMN}/subdomain`, { enabled: true, previews_enabled: false }).then(() => console.log('workers.dev på'), (e) => console.log('workers.dev:', e.message.slice(0, 160)));

const zon = (await cf('GET', `/zones?name=${ZON}`))[0];
await cf('PUT', `/accounts/${ACC}/workers/domains`, { hostname: DOMAN, service: NAMN, environment: 'production', zone_id: zon.id })
  .then(() => console.log('domän', DOMAN, 'kopplad'), (e) => console.log('domän:', e.message.slice(0, 200)));

if (process.argv.includes('--secrets')) {
  const satt = (name, text) => cf('PUT', `/accounts/${ACC}/workers/scripts/${NAMN}/secrets`, { name, text, type: 'secret_text' }).then(() => console.log(name, 'satt'));
  await satt('APNS_KEY', fs.readFileSync('C:/Users/palss/Downloads/AuthKey_LSUKCX663J.p8', 'utf8').replace(/\r/g, ''));
  const TESTFIL = 'C:/Users/palss/.secrets/pixelzoo-test.txt';
  if (!fs.existsSync(TESTFIL) || !fs.readFileSync(TESTFIL, 'utf8').trim()) fs.writeFileSync(TESTFIL, crypto.randomBytes(24).toString('hex'));
  await satt('TEST_NYCKEL', fs.readFileSync(TESTFIL, 'utf8').trim());
}
console.log('---');
for (let i = 0; i < 12; i++) {
  const r = await fetch(`https://${DOMAN}/`).then((r) => r.text()).catch((e) => 'fel: ' + e.message);
  if (r.includes('"ok"')) { console.log(r.slice(0, 200)); break; }
  if (i === 11) console.log('svarar inte än:', r.slice(0, 120));
  await new Promise((s) => setTimeout(s, 5000));
}
