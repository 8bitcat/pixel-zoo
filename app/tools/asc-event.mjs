// Händelser i App Store (In-App Events) för Frostline Angler via API (kopierad från Hollowmeres verktyg 2026-12-14, E5 i
// «Expandera Frostline Angler»). Händelsen syns på produktsidan och i sökresultaten på alla 15 språk.
// Nyckeln (94H7H2CY53, App Manager) läses bara för att signera anropen – skrivs aldrig ut.
//   node app/tools/asc-event.mjs lage                              händelserna och deras läge
//   node app/tools/asc-event.mjs skapa fjorden --start <ISO-tid>   skapa/uppdatera händelsen, texterna och tiderna
//                                                                  (start = dagen 1.1 är ute; slut = start + 14 dagar)
//   node app/tools/asc-event.mjs bilder fjorden app/store/event/fjorden   eventkortet (kort.jpg 1920×1080) och sidan (sida.jpg 1080×1920)
//   node app/tools/asc-event.mjs skicka fjorden                    skicka händelsen till App Review (efter att 1.1 är godkänd)
// Bilderna görs med tools/pix/event_bilder.py (ingen text i bilden, samma på alla språk).
// I spelet pågår «Fjorden öppnar» i sju dagar från första starten av 1.1 (js/handelse.js), så händelsen i App Store får
// gälla två veckor från släppet: alla som laddar ner eller uppdaterar då hinner få hela veckan.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6846837547';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n, exp: n + 1200, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body) {
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; } };

// appens språk i App Store Connect
const LOC = { sv: 'sv', en: 'en-US', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it', pt: 'pt-BR', nl: 'nl-NL', nb: 'no', da: 'da', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', cs: 'cs' };
const argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : null; };
const START = opt('start');
const plus = (iso, d) => new Date(new Date(iso).getTime() + d * 864e5).toISOString().replace('.000', '');
// text per språk: [namn ≤30, kort ≤50, lång ≤120] – Apple tillåter inga emojier. Namnet = spelets egen text (t('Fjorden öppnar')).
export const EVENTS = {
  fjorden: {
    ref: 'Fjorden öppnar (1.1)', badge: 'MAJOR_UPDATE', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: START, start: START, slut: START ? plus(START, 14) : null,
    text: {
      sv: ['Fjorden öppnar', 'Ny värld: 20 havsarter under isen', 'Sju dagar med gåvor och fiskeutmaningar när Ishavsfjorden öppnar. Bygg Sigges sjöbod och fyr.'],
      en: ['The Fjord Opens', 'A new world: 20 sea species under the ice', "Seven days of gifts and fishing challenges as the Arctic Fjord opens. Build Sigge's boathouse and lighthouse."],
      de: ['Der Fjord ist offen', 'Neue Welt: 20 Meeresarten unter dem Eis', 'Sieben Tage mit Geschenken und Angel-Aufgaben im Eismeerfjord. Bau Sigges Bootshaus und Leuchtturm aus.'],
      fr: ["Le fjord s'ouvre", 'Un nouveau monde : 20 espèces marines', "Sept jours de cadeaux et de défis de pêche dans le fjord arctique. Construis le hangar et le phare de Sigge."],
      es: ['Se abre el fiordo', 'Un mundo nuevo: 20 especies marinas bajo el hielo', 'Siete días de regalos y retos de pesca en el Fiordo Ártico. Construye el cobertizo y el faro de Sigge.'],
      it: ['Si apre il fiordo', 'Un nuovo mondo: 20 specie marine sotto il ghiaccio', 'Sette giorni di regali e sfide di pesca nel Fiordo Artico. Costruisci la rimessa e il faro di Sigge.'],
      pt: ['O fiorde se abre', 'Um novo mundo: 20 espécies do mar sob o gelo', 'Sete dias de presentes e desafios de pesca no Fiorde Ártico. Construa o rancho e o farol do Sigge.'],
      nl: ['De fjord gaat open', 'Een nieuwe wereld: 20 zeesoorten onder het ijs', 'Zeven dagen met cadeaus en visuitdagingen in de IJszeefjord. Bouw het botenhuis en de vuurtoren van Sigge.'],
      nb: ['Fjorden åpner', 'Ny verden: 20 havarter under isen', 'Sju dager med gaver og fiskeutfordringer når Ishavsfjorden åpner. Bygg Sigges sjøbu og fyr.'],
      da: ['Fjorden åbner', 'Ny verden: 20 havarter under isen', 'Syv dage med gaver og fiskeudfordringer, når Ishavsfjorden åbner. Byg Sigges bådehus og fyr.'],
      fi: ['Vuono aukeaa', 'Uusi maailma: 20 merilajia jään alla', 'Seitsemän päivää lahjoja ja kalastushaasteita Jäämeren vuonolla. Rakenna Siggen venevaja ja majakka.'],
      pl: ['Fiord się otwiera', 'Nowy świat: 20 gatunków morskich pod lodem', 'Siedem dni prezentów i wyzwań wędkarskich w Fiordzie Arktycznym. Zbuduj szopę i latarnię Siggego.'],
      tr: ['Fiyort Açılıyor', 'Yeni dünya: buz altında 20 deniz türü', "Buz Denizi Fiyordu açılırken yedi gün hediye ve balık avı görevi. Sigge'nin kayıkhanesini ve fenerini kur."],
      id: ['Fjord Terbuka', 'Dunia baru: 20 spesies laut di bawah es', 'Tujuh hari hadiah dan tantangan memancing saat Fjord Arktik dibuka. Bangun rumah perahu dan mercusuar Sigge.'],
      cs: ['Fjord se otevírá', 'Nový svět: 20 mořských druhů pod ledem', 'Sedm dní dárků a rybářských výzev v Arktickém fjordu. Postav Siggovu loděnici a maják.'],
    },
  },
};
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [a, b, c]] of Object.entries(E.text)) {
  if ([...a].length > 30 || [...b].length > 50 || [...c].length > 120) throw new Error(`${id} ${l}: för lång text (${[...a].length}/${[...b].length}/${[...c].length})`);
}
// inga emojier (Apple) och högst 31 dagar
for (const [id, E] of Object.entries(EVENTS)) {
  if (/\p{Extended_Pictographic}/u.test(JSON.stringify(E.text))) throw new Error(`${id}: emojier i texten`);
  if (E.start && (new Date(E.slut) - new Date(E.start)) / 864e5 > 31) throw new Error(`${id}: längre än 31 dagar`);
}
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [n, k, lang]] of Object.entries(E.text)) {
  if ([...n].length > 30 || [...k].length > 50 || [...lang].length > 120) throw new Error(`${id} ${l}: ${[...n].length}/30 ${[...k].length}/50 ${[...lang].length}/120`);
}

const finns = async () => alla(`/v1/apps/${APP}/appEvents?limit=50`);
const [cmd, a1, a2] = argv;
if (cmd === 'lage') {
  for (const e of await finns()) {
    console.log(e.id, e.attributes.referenceName, e.attributes.eventState, e.attributes.badge);
    // bildernas läge per språk (COMPLETE = klar hos Apple)
    const lage = {};
    for (const l of await alla(`/v1/appEvents/${e.id}/localizations?limit=50`)) {
      for (const s of await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`)) {
        const k = `${s.attributes.appEventAssetType} ${s.attributes.assetDeliveryState?.state}`;
        (lage[k] ||= []).push(l.attributes.locale);
      }
    }
    for (const [k, v] of Object.entries(lage)) console.log(`  ${k}: ${v.length} (${v.join(' ')})`);
  }
}
if (cmd === 'skapa') {
  // bara länderna där appen finns (Kina m.fl. är otillgängliga och ska inte få händelsen heller)
  const tillg = (await get(`/v1/apps/${APP}/appAvailabilityV2`)).data;
  const terr = (await alla(`/v2/appAvailabilities/${tillg.id}/territoryAvailabilities?limit=200&include=territory`))
    .filter((t) => t.attributes.available).map((t) => t.relationships?.territory?.data?.id).filter(Boolean);
  if (terr.length < 10) throw new Error(`för få länder (${terr.length}) – kolla tillgängligheten`);
  console.log(`länder: ${terr.length}${terr.includes('CHN') ? ' (MED Kina)' : ' (utan Kina)'}`);
  const har = await finns();
  if (a1 && !EVENTS[a1]) throw new Error(`okänd händelse: ${a1}`);
  if (!START) throw new Error('ange --start <ISO-tid>, t.ex. --start 2027-01-12T08:00:00Z (dagen 1.1 är ute)');
  for (const [id, E] of Object.entries(EVENTS).filter(([id]) => !a1 || id === a1)) {
    let ev = har.find((x) => x.attributes.referenceName === E.ref);
    const attrs = { referenceName: E.ref, badge: E.badge, primaryLocale: 'en-US', priority: E.priority, purpose: E.purpose, purchaseRequirement: 'NO_COST_ASSOCIATED',
      territorySchedules: [{ territories: terr, publishStart: E.publish, eventStart: E.start, eventEnd: E.slut }] };
    await steg(`händelse ${id}`, async () => {
      if (ev) { await call('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: attrs } }); return `uppdaterad ${ev.id}`; }
      ev = (await call('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: attrs, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      return `skapad ${ev.id}`;
    });
    if (!ev) continue;
    const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
    for (const [l, [name, shortDescription, longDescription]] of Object.entries(E.text)) {
      const locale = LOC[l], f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${id} ${locale}`, async () => {
        if (f) { await call('PATCH', `/v1/appEventLocalizations/${f.id}`, { data: { type: 'appEventLocalizations', id: f.id, attributes: { name, shortDescription, longDescription } } }); return 'uppdaterad'; }
        await call('POST', '/v1/appEventLocalizations', { data: { type: 'appEventLocalizations', attributes: { locale, name, shortDescription, longDescription }, relationships: { appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
        return 'ny';
      });
    }
  }
}
if (cmd === 'bilder') {
  const E = EVENTS[a1], mapp = a2;
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte – kör skapa först');
  const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
  for (const l of lok) {
    for (const [typ, fil] of [['EVENT_CARD', 'kort.jpg'], ['EVENT_DETAILS_PAGE', 'sida.jpg']]) {
      const loc = l.attributes.locale, egen = path.join(mapp, loc, fil), fall = path.join(mapp, fil);
      const f = fs.existsSync(egen) ? egen : fall;
      await steg(`  ${a1} ${loc} ${typ}`, async () => {
        const gamla = await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`);
        for (const g of gamla.filter((x) => x.attributes.appEventAssetType === typ)) await call('DELETE', `/v1/appEventScreenshots/${g.id}`);
        const buf = fs.readFileSync(f);
        const res = (await call('POST', '/v1/appEventScreenshots', { data: { type: 'appEventScreenshots', attributes: { fileName: path.basename(f), fileSize: buf.length, appEventAssetType: typ }, relationships: { appEventLocalization: { data: { type: 'appEventLocalizations', id: l.id } } } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const h = Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value]));
          const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/appEventScreenshots/${res.id}`, { data: { type: 'appEventScreenshots', id: res.id, attributes: { uploaded: true } } });
        return path.relative(mapp, f);
      });
    }
  }
}
if (cmd === 'skicka') {
  const E = EVENTS[a1];
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte');
  await steg(`${a1} → App Review`, async () => {
    const sub = await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.data.id } }, appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
    await call('PATCH', `/v1/reviewSubmissions/${sub.data.id}`, { data: { type: 'reviewSubmissions', id: sub.data.id, attributes: { submitted: true } } });
    return `inskickad (${sub.data.id})`;
  });
}
