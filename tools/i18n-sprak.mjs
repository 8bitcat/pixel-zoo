// Kollar språkfilerna js/i18n/<id>.js (de fr es … – svenska och engelska kollas av i18n-koll.mjs) och
// butikstexterna app/appstore-<id>.md.
//   node tools/i18n-sprak.mjs            alla språk
//   node tools/i18n-sprak.mjs de fr      bara de här
// Fel (exit 1): saknad nyckel, platshållare som inte stämmer, fel antal fiskar/dagar/namnord, tecken som
// pixeltypsnittet saknar, butikstext över Apples gränser. Varning: text mycket längre än engelskan.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { EN } from '../js/i18n-en.js';
import { LANGS } from '../js/i18n.js';
import { FISKAR } from '../js/fiskar.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fonts = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/manifest-c.json'), 'utf8')).fonts;
const glyphs = (f) => new Set([' ', '\n', ...(Array.isArray(f.glyphs) ? f.glyphs.map((g) => g.ch ?? g.c ?? g) : Object.keys(f.glyphs))]);
const SETS = Object.values(fonts).map(glyphs);
const GL = new Set([...SETS[0]].filter((ch) => SETS.every((s) => s.has(ch))));
const missing = (s) => [...String(s).replace(/\{\d\}/g, '')].filter((ch) => !GL.has(ch));
const ph = (s) => (String(s).match(/\{\d\}/g) || []).sort().join('');
const LIM = { Name: 30, Subtitle: 30, 'Promotional Text': 170, Description: 4000, Keywords: 100 };

const ids = process.argv.slice(2).length ? process.argv.slice(2) : LANGS.map((l) => l[0]).filter((id) => id !== 'sv' && id !== 'en');
let fel = 0;
const err = (id, s) => { fel++; console.log(`  FEL ${id}: ${s}`); };
for (const id of ids) {
  const f = path.join(ROOT, 'js/i18n', id + '.js');
  console.log(`\n${id}`);
  if (!fs.existsSync(f)) { err(id, 'js/i18n/' + id + '.js saknas'); continue; }
  const P = (await import(pathToFileURL(f).href)).default || {};
  const T = P.t || {};
  const bad = new Set();
  let longer = 0;
  for (const k of Object.keys(EN)) {
    const v = T[k];
    if (typeof v !== 'string' || !v.trim()) { err(id, `saknar ${JSON.stringify(k)}`); continue; }
    if (ph(v) !== ph(EN[k])) err(id, `platshållare ${JSON.stringify(k)} → ${JSON.stringify(v)}`);
    missing(v).forEach((ch) => bad.add(ch));
    const e = EN[k].replace(/\{\d\}/g, 'xx').length, l = v.replace(/\{\d\}/g, 'xx').length;
    if (e <= 24 && l > Math.max(e * 1.5, e + 6)) { longer++; if (longer <= 12) console.log(`  lång: ${JSON.stringify(EN[k])} → ${JSON.stringify(v)}`); }
  }
  const extra = Object.keys(T).filter((k) => !(k in EN));
  if (extra.length) console.log(`  överflödiga nycklar: ${extra.length} (${extra.slice(0, 3).map((k) => JSON.stringify(k)).join(', ')}…)`);
  if (longer > 12) console.log(`  … och ${longer - 12} till långa`);
  for (const fi of FISKAR) {
    const v = P.fisk?.[fi.id];
    if (typeof v !== 'string' || !v.trim()) err(id, `fisk ${fi.id} saknas`); else missing(v).forEach((ch) => bad.add(ch));
  }
  if (!Array.isArray(P.dagar) || P.dagar.length !== 7) err(id, 'dagar ska vara 7 ord');
  if (P.namn?.adj?.length !== 16 || P.namn?.djur?.length !== 7) err(id, 'namn ska ha adj 16 och djur 7');
  [...(P.dagar || []), ...(P.namn?.adj || []), ...(P.namn?.djur || [])].forEach((v) => missing(v).forEach((ch) => bad.add(ch)));
  if (typeof P.dec !== 'string' || typeof P.tus !== 'string') err(id, 'dec och tus saknas');
  if (bad.size) err(id, `typsnittet saknar ${[...bad].map((ch) => `«${ch}» U+${ch.codePointAt(0).toString(16).toUpperCase()}`).join(' ')}`);
  const md = path.join(ROOT, 'app', `appstore-${id}.md`);
  if (!fs.existsSync(md)) { err(id, `app/appstore-${id}.md saknas`); continue; }
  const txt = fs.readFileSync(md, 'utf8');
  for (const [h, max] of Object.entries(LIM)) {
    const m = txt.match(new RegExp('\\*\\*' + h + '\\*\\*\\s*```\\n([\\s\\S]*?)\\n```'));
    if (!m) { err(id, `butik: ${h} saknas`); continue; }
    const n = [...m[1]].length;
    if (n > max) err(id, `butik: ${h} ${n} tecken (högst ${max})`);
    if (h === 'Keywords' && /, /.test(m[1])) err(id, 'butik: Keywords ska vara kommaseparerade utan mellanslag');
  }
}
console.log(fel ? `\n${fel} fel` : '\nAllt på plats.');
process.exit(fel ? 1 : 0);
