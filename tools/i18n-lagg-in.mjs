// Lägger in översättningar i js/i18n/<id>.js: node tools/i18n-lagg-in.mjs <id> <fil.json>
// fil.json = {"t": {svensk nyckel: text}, "fisk": {id: namn}}. Nycklar som redan finns lämnas orörda.
// Nya t-rader läggs sist i t-blocket och nya fiskar sist i fisk-blocket, med filens radslut.
import fs from 'fs';
const [id, jf] = process.argv.slice(2);
const fil = new URL(`../js/i18n/${id}.js`, import.meta.url);
let s = fs.readFileSync(fil, 'utf8');
const nl = s.includes('\r\n') ? '\r\n' : '\n';
const ny = JSON.parse(fs.readFileSync(jf, 'utf8'));
const mod = (await import(fil.href + '?x=' + Date.now())).default;
function lagg(block, rader) {
  if (!rader.length) return;
  const start = s.indexOf(`\n  ${block}: {`);
  if (start < 0) throw new Error(`${id}: hittar inte ${block}`);
  const slut = s.indexOf(`${nl}  },`, start);
  let fore = s.slice(0, slut);
  if (!/,\s*$/.test(fore)) fore = fore.replace(/\s*$/, ',');
  s = fore + nl + rader.join(',' + nl) + ',' + s.slice(slut);
}
const tRader = Object.entries(ny.t || {}).filter(([k]) => !(k in mod.t)).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
const fRader = Object.entries(ny.fisk || {}).filter(([k]) => !(k in mod.fisk)).map(([k, v]) => `    ${k}: ${JSON.stringify(v)}`);
lagg('t', tRader); lagg('fisk', fRader);
fs.writeFileSync(fil, s);
await import(fil.href + '?y=' + Date.now());
console.log(`${id}: ${tRader.length} texter och ${fRader.length} fiskar inlagda`);
