// Samlar alla svenska textnycklar som når t() och visar vad som saknas per språk.
//   node tools/i18n-nycklar.mjs            → sammanfattning per språk (exit 1 om något saknas)
//   node tools/i18n-nycklar.mjs --json     → skriver tools/i18n/nycklar.json (alla nycklar)
//   node tools/i18n-nycklar.mjs --saknas de → skriver de saknade nycklarna för ett språk som JSON-lista
// Nycklarna kommer från: t('…')-anrop i js/*.js, datatabellerna (arter, mark, byggen, familjer, sällsynthet,
// uppdrag, köp), guidens TEXT, notisernas DAILY_TEXTS, simuleringens felmeddelanden och menyernas listor.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const unq = (s) => s.replace(/\\(['"\\])/g, '$1').replace(/\\n/g, '\n');
const keys = new Set(), bokstavliga = new Set();
const add = (k) => { if (typeof k === 'string' && /[A-Za-zÅÄÖåäö]/.test(k)) keys.add(k); };
const addL = (k) => { add(k); bokstavliga.add(k); };

const filer = fs.readdirSync(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js') && !f.startsWith('i18n') && !['kit.js', 'stats8.js', 'balans8.js', 'flerspel8.js'].includes(f));
for (const f of filer) {
  const src = rd('js/' + f);
  for (const m of src.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)) addL(unq(m[1]));
  for (const m of src.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) addL(unq(m[1]));
  // t(villkor ? 'a' : 'b') och t(x === 'y' ? 'A' : …): strängarna i ett t()-anrop med ? och :
  for (const m of src.matchAll(/\bt\(([^()]*\?[^()]*)\)/g)) for (const q of m[1].matchAll(/'([^'\\]*[A-Za-zÅÄÖåäö][^'\\]*)'/g)) if (!/^[a-z_0-9]+$/.test(q[1])) addL(q[1]);
}
// datatabellerna
const data = await import(pathToFileURL(path.join(ROOT, 'js/data.js')).href);
for (const a of data.ARTER) add(a.namn);
for (const m of Object.values(data.MARK)) add(m.namn);
for (const b of Object.values(data.BYGG)) add(b.namn);
for (const f of Object.values(data.FAMILJ)) { add(f.namn); add(f.text); }
for (const r of data.RAR) add(r.namn);
for (const u of data.UPPDRAG) add(u.namn);
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const kop = await import(pathToFileURL(path.join(ROOT, 'js/kop.js')).href);
for (const p of Object.values(kop.PRODUCTS)) { add(p.name); add(p.desc); add(p.badge); }
// block med 'nyckel': 'text' eller listor med strängar
const block = (f, start) => { const src = rd(f); const a = src.indexOf(start); if (a < 0) return ''; let d = 0, i = src.indexOf('{', a) >= 0 && src.indexOf('[', a) >= 0 ? Math.min(...[src.indexOf('{', a), src.indexOf('[', a)].filter((x) => x >= 0)) : Math.max(src.indexOf('{', a), src.indexOf('[', a)); const st = i; for (; i < src.length; i++) { const c = src[i]; if (c === '{' || c === '[') d++; else if (c === '}' || c === ']') { d--; if (!d) break; } } return src.slice(st, i + 1); };
for (const m of block('js/guide.js', 'const TEXT = ').matchAll(/:\s*'((?:[^'\\]|\\.)*)'/g)) add(unq(m[1]));
for (const m of block('js/notify.js', 'DAILY_TEXTS').matchAll(/'((?:[^'\\]|\\.)*)'/g)) add(unq(m[1]));
{
  const src = rd('js/sim.js');
  for (const m of src.matchAll(/(?:toast|return)\s*\(?\s*'([A-ZÅÄÖ](?:[^'\\]|\\.)*)'/g)) add(unq(m[1]));
}
{
  const src = rd('js/menus.js');
  for (const m of src.matchAll(/\['([A-ZÅÄÖ][a-zåäö]+)', tv\./g)) add(m[1]);
  for (const m of block('js/menus.js', 'const P2 = ').matchAll(/'((?:[^'\\]|\\.)*)'/g)) add(unq(m[1]));
  for (const m of src.matchAll(/rad\(\d, '\w+', '([^']+)'/g)) add(m[1]);
}
// bort med sådant som inte är text (id, färger)
for (const k of [...keys]) if ((/^[a-z_0-9]+$/.test(k) && !bokstavliga.has(k)) || /^#/.test(k) || /^rgba?\(/.test(k)) keys.delete(k);

const lista = [...keys].sort((a, b) => a.localeCompare(b, 'sv'));
const arg = process.argv.slice(2);
if (arg[0] === '--json') {
  fs.mkdirSync(path.join(ROOT, 'tools/i18n'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'tools/i18n/nycklar.json'), JSON.stringify(lista, null, 1));
  console.log(lista.length + ' nycklar → tools/i18n/nycklar.json');
  process.exit(0);
}
const SPRAK = ['en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'nb', 'da', 'fi', 'pl', 'tr', 'id', 'cs'];
async function tabell(id) {
  if (id === 'en') { try { return (await import(pathToFileURL(path.join(ROOT, 'js/i18n-en.js')).href + '?x=' + Date.now())).EN; } catch { return {}; } }
  try { return (await import(pathToFileURL(path.join(ROOT, `js/i18n/${id}.js`)).href + '?x=' + Date.now())).default?.t || {}; } catch { return {}; }
}
if (arg[0] === '--saknas') {
  const T = await tabell(arg[1]);
  console.log(JSON.stringify(lista.filter((k) => !T[k]), null, 1));
  process.exit(0);
}
let fel = 0;
const ph = (s) => (String(s).match(/\{\d\}/g) || []).sort().join('');
for (const id of SPRAK) {
  const T = await tabell(id);
  const sak = lista.filter((k) => !T[k]), plats = lista.filter((k) => T[k] && ph(k) !== ph(T[k]));
  if (sak.length || plats.length) fel++;
  console.log(`${id}: ${lista.length - sak.length}/${lista.length}` + (sak.length ? ` – saknas ${sak.length}` : '') + (plats.length ? ` – fel platshållare: ${plats.slice(0, 3).join(' | ')}` : ''));
}
console.log(lista.length + ' nycklar');
process.exit(fel ? 1 : 0);
