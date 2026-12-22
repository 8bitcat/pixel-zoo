// Pixel Zoo köp i App Store Connect via App Store Connect API (nyckeln "Codemagic", App Manager) – kopierad från
// santa-surfer/app/tools/asc-iap.mjs. Priser i USD med USA som basland (Apple räknar om övriga länder), priserna
// ur betalplanen i KONCEPT.md. Alla länder utom Kina. Spelets sida: js/kop.js (PRODUCTS) + js/menus.js (butiken).
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut. Verktyget skickar aldrig in något
// (köpen följer med 1.0 i samma reviewSubmission: node app/tools/asc-app.mjs skicka).
//   node app/tools/asc-iap.mjs lista            vad som finns: produkter, språk, pris, länder, bild
//   node app/tools/asc-iap.mjs allt             skapa det som saknas: produkter, språk, pris, länder, bild, Review Notes
//   node app/tools/asc-iap.mjs bild <fil> [del av produkt-id]   byt/lägg granskningsbild (JPEG 1242×2208)
//   node app/tools/asc-iap.mjs not "<text>" [del av produkt-id]   Review Notes på alla (eller ett) köp (ersätter)
//   node app/tools/asc-iap.mjs skicka <del av produkt-id> [--torr]   skicka ett READY_TO_SUBMIT-köp ensamt till granskning
//   node app/tools/asc-iap.mjs versioner        köpens versioner och läge
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const HAR = path.dirname(fileURLToPath(import.meta.url)), STORE = path.join(HAR, '..', 'store');
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6847596953';   // Pixel Zoo
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const BILD = path.join(STORE, 'iap', 'granskning.jpg');   // butiken i spelet, 1242×2208 (node tools/tur.mjs --en --size iap --only butik)
const REVIEW = 'Open the shop with the Shop button (the last round button in the right-hand column of the park screen). All in One (non-consumable) gives the Starter Pack and the Golden Ticket, plus Sound Tower 2: six stored calls instead of three, recharging twice as fast, one extra hatchery slot and eggs that hatch twice as fast. Starter Pack (non-consumable) gives 8,000 coins, 3 call cards and one gold card (at least Rare); from the third session it is also offered once for 72 hours. Golden Ticket (non-consumable) doubles the entrance fee from every visitor. Call Pack (consumable) gives 10 call cards and one gold card (at least Rare). A call card lets the player send one extra call from the Sound Tower. The odds for every rarity are shown in the Sound Tower before sending, and the shop card points there. Coin Purse (consumable) gives 3,000 coins, Coin Vault (consumable) gives 90,000 coins. Non-consumables can be restored with Restore purchases at the bottom of the shop. Every animal, building and level can be reached without buying anything; calls recharge by themselves over time. No ads, no account needed.';
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
// 429 (för många anrop): vänta och försök igen
async function call(method, p, body) {
  for (let n = 0; ; n++) {
    const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const txt = await r.text();
    if (r.status === 429 && n < 8) { const w = 60 + 30 * n; console.log(`(429, väntar ${w} s)`); await new Promise((res) => setTimeout(res, w * 1000)); continue; }
    let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
    if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
    return j;
  }
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (pr) => pr.catch((e) => { if (e.status === 404) return null; throw e; });

// ---------- köpen (1.0, betalplanen i KONCEPT.md; innehållet som i js/kop.js PRODUCTS). Namn ≤ 30, beskrivning ≤ 45 tecken. ----------
const PFX = 'io.eightbitcat.pixelzoo.';
const PRODUKTER = [
  { sku: PFX + 'allt', typ: 'NON_CONSUMABLE', usd: 9.99, loc: {
    'en-US': ['All in One', 'Starter Pack, Golden Ticket and Sound Tower 2'], sv: ['Allt', 'Startpaket, Guldbiljett och Ljudtorn 2'],
    'de-DE': ['Alles in einem', 'Starterpaket, Goldticket und Klangturm 2'], 'fr-FR': ['Tout en un', 'Pack de départ, Ticket doré, Tour 2'], 'es-ES': ['Todo en uno', 'Pack inicial, Billete dorado y Torre 2'] } },
  { sku: PFX + 'starter', typ: 'NON_CONSUMABLE', usd: 1.99, loc: {
    'en-US': ['Starter Pack', '8,000 coins, 3 call cards and a gold card'], sv: ['Startpaketet', '8 000 mynt, 3 lockropskort och ett guldkort'],
    'de-DE': ['Starterpaket', '8.000 Münzen, 3 Rufkarten und eine Goldkarte'], 'fr-FR': ['Pack de départ', '8 000 pièces, 3 cartes d’appel, 1 carte or'], 'es-ES': ['Pack inicial', '8.000 monedas, 3 cartas y una carta dorada'] } },
  { sku: PFX + 'guldbiljett', typ: 'NON_CONSUMABLE', usd: 3.99, loc: {
    'en-US': ['Golden Ticket', 'Double entrance fee from every visitor'], sv: ['Guldbiljetten', 'Dubbelt inträde från varje besökare'],
    'de-DE': ['Goldticket', 'Doppelter Eintritt von jedem Besucher'], 'fr-FR': ['Ticket doré', 'Entrée doublée pour chaque visiteur'], 'es-ES': ['Billete dorado', 'Entrada doble de cada visitante'] } },
  { sku: PFX + 'ropspaket', typ: 'CONSUMABLE', usd: 4.99, loc: {
    'en-US': ['Call Pack', '10 call cards and a gold card'], sv: ['Lockropspaketet', '10 lockropskort och ett guldkort'],
    'de-DE': ['Rufpaket', '10 Rufkarten und eine Goldkarte'], 'fr-FR': ['Pack d’appels', '10 cartes d’appel et une carte or'], 'es-ES': ['Pack de reclamos', '10 cartas de reclamo y una dorada'] } },
  // Dekorpaketet (rapportens p8, 17 dec): sex dekorer som bara finns här
  { sku: PFX + 'dekorpaket', typ: 'NON_CONSUMABLE', usd: 1.99, loc: {
    'en-US': ['Decor Pack', 'Six unique decorations for your park'], sv: ['Dekorpaketet', 'Sex unika dekorer till parken'],
    'de-DE': ['Dekopaket', 'Sechs einzigartige Dekos für deinen Park'], 'fr-FR': ['Pack déco', 'Six décos uniques pour ton parc'], 'es-ES': ['Pack de decoración', 'Seis decoraciones únicas para tu parque'] } },
  { sku: PFX + 'mynt1', typ: 'CONSUMABLE', usd: 0.99, loc: {
    'en-US': ['Coin Purse', '3,000 coins for your park'], sv: ['Myntpung', '3 000 mynt till parken'],
    'de-DE': ['Münzbeutel', '3.000 Münzen für deinen Park'], 'fr-FR': ['Bourse', '3 000 pièces pour ton parc'], 'es-ES': ['Monedero', '3.000 monedas para tu parque'] } },
  { sku: PFX + 'mynt3', typ: 'CONSUMABLE', usd: 19.99, loc: {
    'en-US': ['Coin Vault', '90,000 coins for your park'], sv: ['Myntvalvet', '90 000 mynt till parken'],
    'de-DE': ['Münztresor', '90.000 Münzen für deinen Park'], 'fr-FR': ['Coffre à pièces', '90 000 pièces pour ton parc'], 'es-ES': ['Cámara de monedas', '90.000 monedas para tu parque'] } },
];
for (const P of PRODUKTER) {
  P.namn = P.loc['en-US'][0];   // referensnamnet i App Store Connect
  for (const [l, [n, d]] of Object.entries(P.loc)) if (!n || !d || n.length > 30 || d.length > 45) throw new Error(`fel längd (${P.sku} ${l}): "${n}" ${n?.length}/30, "${d}" ${d?.length}/45`);
}

const befintliga = () => alla(`/v1/apps/${APP}/inAppPurchasesV2?limit=200`);
async function status(iap) {
  const id = iap.id;
  const loc = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
  const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
  const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
  const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
  let pris = '–', lander = '–';
  if (sched?.data) {
    const mp = await call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/manualPrices?include=inAppPurchasePricePoint,territory&limit=5`);
    const bas = await tyst404(call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/baseTerritory`));
    const pp = (mp.included || []).find((x) => x.type === 'inAppPurchasePricePoints');
    pris = `${pp?.attributes?.customerPrice ?? 'satt'} (${bas?.data?.id || '?'})`;
  }
  if (avail?.data) {
    const t = await alla(`/v1/inAppPurchaseAvailabilities/${avail.data.id}/availableTerritories?limit=200`);
    lander = t.length + (avail.data.attributes.availableInNewTerritories ? '+nya' : '') + (t.some((x) => x.id === 'CHN') ? ' MED KINA' : ' utan Kina');
  }
  return { sku: iap.attributes.productId, typ: iap.attributes.inAppPurchaseType, state: iap.attributes.state, sprak: loc.map((l) => l.attributes.locale).sort().join(' ') || '–', pris, lander, bild: bild?.data ? (bild.data.attributes.assetDeliveryState?.state || 'finns') : '–', note: iap.attributes.reviewNote ? 'ja' : '–', id };
}

// Laddar upp en granskningsbild (jpg/png) till ett köp och väntar på Apples besked (COMPLETE eller FAILED + fel).
async function laddaUppBild(id, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = await call('POST', '/v1/inAppPurchaseAppStoreReviewScreenshots', { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`, { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  for (let i = 0; i < 20; i++) {
    await new Promise((res) => setTimeout(res, 3000));
    const st = (await call('GET', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`)).data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') return `COMPLETE (${fileName})`;
    if (st?.state === 'FAILED') return `FAILED ${JSON.stringify(st.errors)} (${fileName})`;
  }
  return 'väntar fortfarande';
}

const cmd = process.argv[2] || 'lista';
if (cmd === 'lista') {
  const list = await befintliga();
  for (const iap of list) console.log(await status(iap));
  if (!list.length) console.log('(inga köp än)');
}
if (cmd === 'versioner') {
  for (const iap of await befintliga()) {
    const v = await alla(`/v2/inAppPurchases/${iap.id}/versions?limit=20`).catch((e) => [{ attributes: { state: 'FEL ' + e.status } }]);
    console.log(iap.attributes.productId, iap.attributes.state, v.map((x) => x.attributes.state).join(' | '));
  }
}
if (cmd === 'bild') {
  const fil = process.argv[3], filt = process.argv[4] || '';
  if (!fil || !fs.existsSync(fil)) throw new Error('ange bilden: node app/tools/asc-iap.mjs bild <fil.jpg> [del av produkt-id]');
  for (const iap of (await befintliga()).filter((x) => x.attributes.productId.includes(filt))) {
    const bild = await tyst404(call('GET', `/v2/inAppPurchases/${iap.id}/appStoreReviewScreenshot`));
    if (bild?.data) { await call('DELETE', `/v1/inAppPurchaseAppStoreReviewScreenshots/${bild.data.id}`); console.log(`- gammal bild borttagen (${bild.data.attributes.assetDeliveryState?.state})`); }
    console.log(iap.attributes.productId, await laddaUppBild(iap.id, fil));
  }
}
// Skickar köp som står READY_TO_SUBMIT till granskning ENSAMMA (utan appversion): en reviewSubmission med en
// reviewSubmissionItem per inAppPurchaseVersion. Går när appen redan har ett godkänt köp av samma typ och koden för
// köpet finns i den släppta versionen eller självuppdateringen (dekorpaketet 22 dec: koden kom med OTA 1.0.29).
//   node app/tools/asc-iap.mjs skicka <del av produkt-id> [--torr]
if (cmd === 'skicka') {
  const filt = process.argv[3], torr = process.argv.includes('--torr');
  if (!filt || filt.startsWith('--')) throw new Error('ange köpet: node app/tools/asc-iap.mjs skicka <del av produkt-id> [--torr]');
  const valda = (await befintliga()).filter((x) => x.attributes.productId.includes(filt) && x.attributes.state === 'READY_TO_SUBMIT');
  if (!valda.length) { console.log(`- inget köp som matchar «${filt}» står READY_TO_SUBMIT`); process.exit(0); }
  const rader = [];
  for (const iap of valda) {
    const s = await status(iap);
    console.log(s, '\n  Review Notes:', iap.attributes.reviewNote || '(saknas)');
    if (s.lander.includes('MED KINA')) throw new Error(`${s.sku} är tillgängligt i Kina – stäng av CHN först`);
    if (s.bild !== 'COMPLETE') throw new Error(`${s.sku} saknar färdig granskningsbild`);
    const iv = (await alla(`/v2/inAppPurchases/${iap.id}/versions?limit=20`)).find((x) => ['PREPARE_FOR_SUBMISSION', 'READY_TO_SUBMIT', 'REJECTED', 'DEVELOPER_REJECTED'].includes(x.attributes.state));
    if (!iv) throw new Error(`${s.sku}: ingen version att skicka`);
    rader.push({ iap, iv });
  }
  if (torr) { console.log(`(torrkörning) skulle skicka: ${rader.map((r) => r.iap.attributes.productId).join(', ')}`); process.exit(0); }
  const rs = (await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
  console.log(`✓ nytt inskick ${rs.id}`);
  for (const { iap, iv } of rader) {
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: rs.id } }, inAppPurchaseVersion: { data: { type: 'inAppPurchaseVersions', id: iv.id } } } } });
    console.log(`✓ köp i inskicket: ${iap.attributes.productId}`);
  }
  await call('PATCH', `/v1/reviewSubmissions/${rs.id}`, { data: { type: 'reviewSubmissions', id: rs.id, attributes: { submitted: true } } });
  console.log(`✓ inskickat till App Review: ${rs.id}`);
}
if (cmd === 'not') {
  const text = process.argv[3];
  if (!text) throw new Error('ange texten: node app/tools/asc-iap.mjs not "…" [del av produkt-id]');
  for (const iap of (await befintliga()).filter((x) => x.attributes.productId.includes(process.argv[4] || ''))) {
    await call('PATCH', `/v2/inAppPurchases/${iap.id}`, { data: { type: 'inAppPurchases', id: iap.id, attributes: { reviewNote: text } } });
    console.log(`✓ Review Notes: ${iap.attributes.productId}`);
  }
}
if (cmd === 'allt') {
  const list = await befintliga();
  const terr = (await alla('/v1/territories?limit=200')).filter((t) => t.id !== 'CHN');   // utom Kina (se APPSTORE-AUTOMATION.md)
  for (const P of PRODUKTER) {
    let iap = list.find((x) => x.attributes.productId === P.sku);
    if (!iap) {
      const attributes = { name: P.namn, productId: P.sku, inAppPurchaseType: P.typ, ...(REVIEW ? { reviewNote: REVIEW } : {}) };
      iap = (await call('POST', '/v2/inAppPurchases', { data: { type: 'inAppPurchases', attributes, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      console.log(`+ skapad: ${P.sku} (${iap.id}, ${P.typ})`);
    } else console.log(`✓ finns: ${P.sku} (${iap.id})`);
    const id = iap.id;
    // språken
    const har = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
    for (const [locale, [name, description]] of Object.entries(P.loc)) {
      const fin = har.find((x) => x.attributes.locale === locale);
      if (!fin) { await call('POST', '/v1/inAppPurchaseLocalizations', { data: { type: 'inAppPurchaseLocalizations', attributes: { locale, name, description }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } }); console.log(`  + ${locale}: ${name} – ${description}`); }
      else if (fin.attributes.name !== name || fin.attributes.description !== description) console.log(`  (${locale} finns redan: "${fin.attributes.name}" / "${fin.attributes.description}" – lämnas)`);
    }
    // priset: USA som basland, exakt Apple-prispunkt i USD
    const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
    if (!sched?.data) {
      const pts = await alla(`/v2/inAppPurchases/${id}/pricePoints?filter[territory]=USA&limit=200`);
      const pt = pts.find((p) => Math.abs(+p.attributes.customerPrice - P.usd) < 0.001);
      if (!pt) throw new Error(`ingen prispunkt $${P.usd} för ${P.sku}`);
      await call('POST', '/v1/inAppPurchasePriceSchedules', { data: { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, baseTerritory: { data: { type: 'territories', id: 'USA' } }, manualPrices: { data: [{ type: 'inAppPurchasePrices', id: '${p0}' }] } } }, included: [{ type: 'inAppPurchasePrices', id: '${p0}', attributes: { startDate: null }, relationships: { inAppPurchasePricePoint: { data: { type: 'inAppPurchasePricePoints', id: pt.id } } } }] });
      console.log(`  + pris $${P.usd} (basland USA)`);
    }
    // alla länder utom Kina, även nya
    const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
    if (!avail?.data) { await call('POST', '/v1/inAppPurchaseAvailabilities', { data: { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, availableTerritories: { data: terr.map((t) => ({ type: 'territories', id: t.id })) } } } }); console.log(`  + ${terr.length} länder (inte Kina)`); }
    // granskningsbilden, när den finns
    if (fs.existsSync(BILD)) {
      const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
      if (!bild?.data) console.log('  + granskningsbild:', await laddaUppBild(id, BILD));
    }
  }
  console.log('--- läget nu:');
  for (const iap of await befintliga()) console.log(await status(iap));
  if (!fs.existsSync(BILD)) console.log(`(ingen granskningsbild än: lägg ${path.relative(process.cwd(), BILD)} och kör allt igen, eller bild <fil>)`);
}
