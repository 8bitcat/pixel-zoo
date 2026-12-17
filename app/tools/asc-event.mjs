// Händelser i App Store (In-App Events) för Pixel Zoo via API – kopierad från santa-surfer/app/tools/asc-event.mjs
// (rapportens p7: händelsen «Vinterzoo»). Syns på produktsidan,
// i sökresultaten och kan lyftas av Apple på fliken Spel. Nyckeln (94H7H2CY53) läses bara för att signera – skrivs aldrig ut.
//   node app/tools/asc-event.mjs lage                  händelserna och deras läge
//   node app/tools/asc-event.mjs skapa [id]            skapa/uppdatera händelsen, texterna och tiderna
//   node app/tools/asc-event.mjs bilder <id> <mapp>    kort.jpg (1920×1080) och sida.jpg (1080×1920), tas med tools/event-bilder.mjs
//   node app/tools/asc-event.mjs lagg <id>             lägg händelsen i inskicksutkastet (följer med asc-app.mjs skicka)
//   node app/tools/asc-event.mjs skicka <id>           skicka händelsen till App Review för sig
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6847596953';   // Pixel Zoo: Wild Park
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

const LOC = { sv: 'sv', en: 'en-US', da: 'da', de: 'de-DE', es: 'es-ES', fi: 'fi', fr: 'fr-FR', it: 'it', nb: 'no', nl: 'nl-NL', pl: 'pl', pt: 'pt-BR', cs: 'cs', tr: 'tr', id: 'id' };
export const EVENTS = {
  // Vinterzoo = spelets december-händelse i js/vinter.js (hela december): snö i parken, isbjörnen från nivå 6 med tre
  // gånger chansen och tre vinteruppdrag som ger Julgranen. Appen har inget URL-schema som öppnar något, så länken går till
  // webbspelet där ?open=vinter öppnar rutan Vinterzoo (js/main.js, 1.0.28).
  vinter: {
    ref: 'Vinterzoo 2026', lank: 'https://8bitcat.github.io/pixel-zoo/?open=vinter', badge: 'SPECIAL_EVENT', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: '2026-12-18T12:00:00Z', start: '2026-12-19T08:00:00Z', slut: '2026-12-31T22:59:00Z',
    text: {
      en: ['Winter Zoo', 'Snow, polar bears and a Christmas tree', 'Snow falls on your park all December. Polar bears come early, and three winter tasks give you a Christmas tree.'],
      sv: ['Vinterzoo', 'Snö, isbjörnar och en egen julgran', 'Snön faller över parken hela december. Isbjörnen kommer tidigare, och tre vinteruppdrag ger dig en egen julgran.'],
      de: ['Winterzoo', 'Schnee, Eisbären und ein Weihnachtsbaum', 'Im Dezember schneit es im Park. Eisbären kommen früher, und drei Winteraufgaben bringen dir einen Weihnachtsbaum.'],
      fr: ["Zoo d'hiver", 'Neige, ours polaires et sapin de Noël', "La neige tombe sur ton parc en décembre. Les ours polaires arrivent tôt, et trois missions d'hiver t'offrent un sapin."],
      es: ['Zoo de invierno', 'Nieve, osos polares y un árbol de Navidad', 'Nieva en tu parque todo diciembre. Los osos polares llegan antes y tres misiones te dan un árbol de Navidad.'],
      it: ["Zoo d'inverno", 'Neve, orsi polari e un albero di Natale', 'Nevica sul tuo parco a dicembre. Gli orsi polari arrivano prima e tre missioni invernali ti regalano un albero.'],
      pt: ['Zoo de inverno', 'Neve, ursos-polares e árvore de Natal', 'Neva no seu parque em dezembro. Os ursos-polares chegam antes e três missões dão uma árvore de Natal.'],
      nl: ['Winterdierentuin', 'Sneeuw, ijsberen en een kerstboom', 'De hele december sneeuwt het in je park. IJsberen komen eerder en drie winteropdrachten geven je een kerstboom.'],
      nb: ['Vinterdyrehage', 'Snø, isbjørner og et eget juletre', 'Snøen faller over parken hele desember. Isbjørnen kommer tidligere, og tre vinteroppdrag gir deg et eget juletre.'],
      da: ['Vinterzoo', 'Sne, isbjørne og dit eget juletræ', 'Sneen falder over parken hele december. Isbjørnen kommer tidligere, og tre vinteropgaver giver dig et juletræ.'],
      fi: ['Talvieläintarha', 'Lunta, jääkarhuja ja oma joulukuusi', 'Puistoon sataa lunta koko joulukuun. Jääkarhu saapuu aiemmin, ja kolme talvitehtävää antaa oman joulukuusen.'],
      pl: ['Zimowe zoo', 'Śnieg, niedźwiedzie polarne i choinka', 'W grudniu w parku pada śnieg. Niedźwiedź polarny przychodzi wcześniej, a trzy zimowe zadania dają choinkę.'],
      tr: ['Kış Hayvanat Bahçesi', 'Kar, kutup ayıları ve bir Noel ağacı', 'Aralık boyunca parka kar yağar. Kutup ayısı erken gelir ve üç kış görevi sana bir Noel ağacı kazandırır.'],
      id: ['Zoo Musim Dingin', 'Salju, beruang kutub, dan pohon Natal', 'Salju turun di tamanmu sepanjang Desember. Beruang kutub datang lebih awal, dan tiga misi memberi pohon Natal.'],
      cs: ['Zimní zoo', 'Sníh, lední medvědi a vlastní stromeček', 'Celý prosinec v parku sněží. Lední medvěd přijde dřív a tři zimní úkoly ti dají vlastní vánoční stromeček.'],
    },
  },
};
// inga emojier (Apple) och högst 31 dagar
for (const [id, E] of Object.entries(EVENTS)) {
  if (/\p{Extended_Pictographic}/u.test(JSON.stringify(E.text))) throw new Error(`${id}: emojier i texten`);
  if ((new Date(E.slut) - new Date(E.start)) / 864e5 > 31) throw new Error(`${id}: längre än 31 dagar`);
}
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [n, k, lang]] of Object.entries(E.text)) {
  if ([...n].length > 30 || [...k].length > 50 || [...lang].length > 120) throw new Error(`${id} ${l}: ${[...n].length}/30 ${[...k].length}/50 ${[...lang].length}/120`);
}

const finns = async () => alla(`/v1/apps/${APP}/appEvents?limit=50`);
const [, , cmd, a1, a2] = process.argv;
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
  for (const [id, E] of Object.entries(EVENTS).filter(([id]) => !a1 || id === a1)) {
    let ev = har.find((x) => x.attributes.referenceName === E.ref);
    const attrs = { referenceName: E.ref, ...(E.lank ? { deepLink: E.lank } : {}), badge: E.badge, primaryLocale: 'en-US', priority: E.priority, purpose: E.purpose, purchaseRequirement: 'NO_COST_ASSOCIATED',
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
if (cmd === 'lagg') {
  // händelsen i inskicksutkastet (READY_FOR_REVIEW) utan att skicka – asc-app.mjs skicka återanvänder utkastet
  const E = EVENTS[a1];
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte');
  await steg(`${a1} i utkastet`, async () => {
    const utkast = (await alla(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&limit=50`)).find((r) => r.attributes.state === 'READY_FOR_REVIEW');
    const sub = utkast ? { data: utkast } : await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
    const it = await alla(`/v1/reviewSubmissions/${sub.data.id}/items?limit=50`);
    if (it.some((i) => i.relationships?.appEvent?.data?.id === ev.id)) return `finns redan (${sub.data.id.slice(0, 8)})`;
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.data.id } }, appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
    return `lagd i ${sub.data.id.slice(0, 8)}`;
  });
}
if (cmd === 'skicka') {
  const E = EVENTS[a1];
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte');
  await steg(`${a1} → App Review`, async () => {
    // återanvänd ett osänt utkast (Apple låter inte tomma utkast avbrytas), annars ett nytt
    const utkast = (await alla(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&limit=50`)).find((r) => r.attributes.state === 'READY_FOR_REVIEW');
    const sub = utkast ? { data: utkast } : await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.data.id } }, appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
    await call('PATCH', `/v1/reviewSubmissions/${sub.data.id}`, { data: { type: 'reviewSubmissions', id: sub.data.id, attributes: { submitted: true } } });
    return `inskickad (${sub.data.id})`;
  });
}
