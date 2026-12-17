// Lägger in nya texter på alla språk på en gång: node tools/i18n-ny.mjs <fil.json>
// fil.json = { "Svensk nyckel": { "en": "…", "de": "…", "fr": "…", … }, … }  (alla 14 språk utom svenska)
// Engelskan går till js/i18n-en.js, resten via tools/i18n-lagg-in.mjs. Nycklar som redan finns lämnas orörda.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ny = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const SPRAK = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'nb', 'da', 'fi', 'pl', 'tr', 'id', 'cs'];
const saknas = [];
for (const [k, v] of Object.entries(ny)) for (const s of ['en', ...SPRAK]) if (!v[s]) saknas.push(`${s}: ${k}`);
if (saknas.length) { console.error('Saknas:\n' + saknas.join('\n')); process.exit(1); }
// engelskan
const enF = path.join(ROOT, 'js', 'i18n-en.js');
let en = fs.readFileSync(enF, 'utf8');
const nl = en.includes('\r\n') ? '\r\n' : '\n';
const { EN } = await import('file://' + enF.replace(/\\/g, '/') + '?x=' + Date.now());
const rader = Object.entries(ny).filter(([k]) => !(k in EN)).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v.en)}`);
if (rader.length) {
  const slut = en.lastIndexOf('};');
  let fore = en.slice(0, slut).replace(/\s*$/, '');
  if (!fore.endsWith(',') && !fore.endsWith('{')) fore += ',';
  en = fore + nl + rader.join(',' + nl) + ',' + nl + en.slice(slut);
  fs.writeFileSync(enF, en);
}
console.log(`en: ${rader.length} texter inlagda`);
for (const s of SPRAK) {
  const tmp = path.join(os.tmpdir(), `pz-i18n-${s}.json`);
  fs.writeFileSync(tmp, JSON.stringify({ t: Object.fromEntries(Object.entries(ny).map(([k, v]) => [k, v[s]])) }));
  execFileSync(process.execPath, [path.join(ROOT, 'tools', 'i18n-lagg-in.mjs'), s, tmp], { stdio: 'inherit' });
}
