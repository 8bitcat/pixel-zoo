// Game Center för Pixel Zoo via App Store Connect API (1.1, rapportens s9). Kopierat från Dino Zoo Tycoon 1.1. Mönster: Hollowmere
// (app/tools/asc-gamecenter.mjs), med Frostlines koll och fart (ett anrop i taget, 60 s paus vid 429).
// Nyckeln (94H7H2CY53, App Manager) läses bara för att signera anropen – skrivs aldrig ut.
//   node app/tools/asc-gamecenter.mjs forutsattning     GAME_CENTER på App ID:t (slås på om den saknas) + profilernas entitlements
//   node app/tools/asc-gamecenter.mjs skapa             slå på Game Center och skapa/uppdatera topplistor, prestationer, texter
//                                                       på 15 språk OCH prestationsbilden på varje språk i samma veva
//   node app/tools/asc-gamecenter.mjs bilder [--om]     prestationsbilderna på alla språk (klara hoppas över, --om byter alla)
//   node app/tools/asc-gamecenter.mjs koll              allt i ASC; varje språkversion utan färdig bild står som «UTAN BILD»
//   node app/tools/asc-gamecenter.mjs allt              forutsattning + skapa + koll
//   node app/tools/asc-gamecenter.mjs koppla [version]  Game Center på appversionen (standard: den redigerbara, t.ex. 1.1)
//                                                       + topplistor/prestationer med i inskicket. Kör när 1.1 finns i ASC.
// Bilderna (512×512 PNG) ritas av node tools/gc-bilder.mjs till app/store/gamecenter/<id>.png.
// Fälla (APPLE-FEL.md C, Hollowmere 1.2): varje språkversion av en prestation måste ha en egen bild, annars 409 vid inskick.
// Id:na här och i js/gamecenter.js måste vara samma. Ett vendorIdentifier kan aldrig återanvändas efter att det
// tagits bort hos Apple – byt aldrig namn på dem.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6847596953', BUNDLE = 'io.eightbitcat.pixelzoo';
const BILDMAPP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'store', 'gamecenter');
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n - 60, exp: n + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
const vila = (ms) => new Promise((r) => setTimeout(r, ms));
// Nyckeln delas av ~30 appar: högst ett anrop var 3:e sekund, 60 s paus vid 429, och tornets gemensamma paus
// (D:/GamesProjects/_lock/asc-paus.json, {till: ms}) gäller även mitt i en körning.
let senast = 0;
async function call(method, p, body, forsok = 0) {
  for (;;) {
    let till = 0; try { till = JSON.parse(fs.readFileSync('D:/GamesProjects/_lock/asc-paus.json', 'utf8')).till || 0; } catch { /* ingen paus */ }
    if (Date.now() >= till) break;
    console.log(`  (ASC-paus från tornet till ${new Date(till).toLocaleTimeString('sv-SE')} – väntar)`);
    await vila(Math.min(till - Date.now() + 1000, 60000));
  }
  const v = senast + 3000 - Date.now(); if (v > 0) await vila(v);
  senast = Date.now();
  let r;
  try {
    r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  } catch (e) {
    // nätet hackar (maskinen är hårt lastad): försök igen några gånger
    if (forsok >= 5) throw e;
    console.log(`  (nätfel ${e.message} – väntar 20 s)`); await vila(20000); return call(method, p, body, forsok + 1);
  }
  if ((r.status === 429 || r.status >= 500) && forsok < 40) {
    console.log(`  (${r.status} – väntar 60 s, försök ${forsok + 2})`);
    await vila(60000); return call(method, p, body, forsok + 1);
  }
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const rel = (type, id) => ({ data: { type, id } });
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); return true; } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; return false; } };

// spelets språk → App Store Connects språk
const LOC = { en: 'en-US', sv: 'sv', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it', pt: 'pt-BR', nl: 'nl-NL', nb: 'no', da: 'da', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', cs: 'cs' };
const SPRAK = Object.keys(LOC);

// ---------- prestationerna: [titel, beskrivning] (samma text före och efter); id = ACH i js/gamecenter.js ----------
const ARTER = {
  en: (n) => [`${n.en} Species`, `Bring ${n.tal} different animal species to your zoo.`],
  sv: (n) => [`${n.sv} arter`, `Få ${n.tal} olika djurarter till ditt zoo.`],
  de: (n) => [`${n.de} Arten`, `Hole ${n.tal} verschiedene Tierarten in deinen Zoo.`],
  fr: (n) => [`${n.fr} espèces`, `Accueille ${n.tal} espèces animales dans ton zoo.`],
  es: (n) => [`${n.es} especies`, `Trae ${n.tal} especies de animales a tu zoo.`],
  it: (n) => [`${n.it} specie`, `Porta ${n.tal} specie animali nel tuo zoo.`],
  pt: (n) => [`${n.pt} espécies`, `Traga ${n.tal} espécies de animais para o seu zoo.`],
  nl: (n) => [`${n.nl} soorten`, `Haal ${n.tal} diersoorten naar je dierentuin.`],
  nb: (n) => [`${n.nb} arter`, `Få ${n.tal} ulike dyrearter til dyrehagen din.`],
  da: (n) => [`${n.da} arter`, `Få ${n.tal} forskellige dyrearter til din zoo.`],
  fi: (n) => [`${n.fi} lajia`, `Tuo ${n.tal} eri eläinlajia eläintarhaasi.`],
  pl: (n) => [`${n.pl} gatunków`, `Sprowadź do zoo ${n.tal} gatunków zwierząt.`],
  tr: (n) => [`${n.tr} Tür`, `Hayvanat bahçene ${n.tal} farklı hayvan türü getir.`],
  id: (n) => [`${n.id} Spesies`, `Datangkan ${n.tal} spesies hewan ke kebun binatangmu.`],
  cs: (n) => [`${n.cs} druhů`, `Přiveď do své zoo ${n.tal} různých druhů zvířat.`],
};
const ORD = {
  5: { tal: 5, en: 'Five', sv: 'Fem', de: 'Fünf', fr: 'Cinq', es: 'Cinco', it: 'Cinque', pt: 'Cinco', nl: 'Vijf', nb: 'Fem', da: 'Fem', fi: 'Viisi', pl: 'Pięć', tr: 'Beş', id: 'Lima', cs: 'Pět' },
  10: { tal: 10, en: 'Ten', sv: 'Tio', de: 'Zehn', fr: 'Dix', es: 'Diez', it: 'Dieci', pt: 'Dez', nl: 'Tien', nb: 'Ti', da: 'Ti', fi: 'Kymmenen', pl: 'Dziesięć', tr: 'On', id: 'Sepuluh', cs: 'Deset' },
  20: { tal: 20, en: 'Twenty', sv: 'Tjugo', de: 'Zwanzig', fr: 'Vingt', es: 'Veinte', it: 'Venti', pt: 'Vinte', nl: 'Twintig', nb: 'Tjue', da: 'Tyve', fi: 'Kaksikymmentä', pl: 'Dwadzieścia', tr: 'Yirmi', id: 'Dua Puluh', cs: 'Dvacet' },
};
const arterP = (n) => Object.fromEntries(Object.entries(ARTER).map(([l, f]) => [l, f(ORD[n])]));
const NIVA = {
  en: (n) => [`Level ${n}`, n === 20 ? 'Reach level 20, the highest level.' : `Reach level ${n} with your zoo.`],
  sv: (n) => [`Nivå ${n}`, n === 20 ? 'Nå nivå 20, den högsta nivån.' : `Nå nivå ${n} med ditt zoo.`],
  de: (n) => [`Stufe ${n}`, n === 20 ? 'Erreiche Stufe 20, die höchste Stufe.' : `Erreiche mit deinem Zoo Stufe ${n}.`],
  fr: (n) => [`Niveau ${n}`, n === 20 ? 'Atteins le niveau 20, le plus haut.' : `Atteins le niveau ${n} avec ton zoo.`],
  es: (n) => [`Nivel ${n}`, n === 20 ? 'Llega al nivel 20, el más alto.' : `Llega al nivel ${n} con tu zoo.`],
  it: (n) => [`Livello ${n}`, n === 20 ? 'Raggiungi il livello 20, il più alto.' : `Porta il tuo zoo al livello ${n}.`],
  pt: (n) => [`Nível ${n}`, n === 20 ? 'Chegue ao nível 20, o mais alto.' : `Leve seu zoo ao nível ${n}.`],
  nl: (n) => [`Niveau ${n}`, n === 20 ? 'Bereik niveau 20, het hoogste niveau.' : `Bereik niveau ${n} met je dierentuin.`],
  nb: (n) => [`Nivå ${n}`, n === 20 ? 'Nå nivå 20, det høyeste nivået.' : `Nå nivå ${n} med dyrehagen din.`],
  da: (n) => [`Niveau ${n}`, n === 20 ? 'Nå niveau 20, det højeste niveau.' : `Nå niveau ${n} med din zoo.`],
  fi: (n) => [`Taso ${n}`, n === 20 ? 'Saavuta taso 20, korkein taso.' : `Nosta eläintarhasi tasolle ${n}.`],
  pl: (n) => [`Poziom ${n}`, n === 20 ? 'Osiągnij poziom 20, najwyższy.' : `Osiągnij poziom ${n} ze swoim zoo.`],
  tr: (n) => [`Seviye ${n}`, n === 20 ? 'En yüksek seviye olan 20. seviyeye ulaş.' : `Hayvanat bahçenle ${n}. seviyeye ulaş.`],
  id: (n) => [`Level ${n}`, n === 20 ? 'Capai level 20, level tertinggi.' : `Capai level ${n} dengan kebun binatangmu.`],
  cs: (n) => [`Úroveň ${n}`, n === 20 ? 'Dosáhni úrovně 20, té nejvyšší.' : `Dosáhni se svou zoo úrovně ${n}.`],
};
const nivaP = (n) => Object.fromEntries(Object.entries(NIVA).map(([l, f]) => [l, f(n)]));

export const PRESTATIONER = [
  { id: 'pixelzoo.ach.arter_5', ref: 'Fem arter', poang: 10, text: arterP(5) },
  { id: 'pixelzoo.ach.arter_10', ref: 'Tio arter', poang: 20, text: arterP(10) },
  { id: 'pixelzoo.ach.arter_20', ref: 'Tjugo arter', poang: 40, text: arterP(20) },
  { id: 'pixelzoo.ach.arter_alla', ref: 'Alla arter', poang: 100, text: {
    en: ['Every Species', 'Discover every animal species in the game.'], sv: ['Alla arter', 'Upptäck alla djurarter i spelet.'],
    de: ['Alle Arten', 'Entdecke alle Tierarten im Spiel.'], fr: ['Toutes les espèces', 'Découvre toutes les espèces du jeu.'],
    es: ['Todas las especies', 'Descubre todas las especies del juego.'], it: ['Tutte le specie', 'Scopri tutte le specie animali del gioco.'],
    pt: ['Todas as espécies', 'Descubra todas as espécies do jogo.'], nl: ['Alle soorten', 'Ontdek alle diersoorten in het spel.'],
    nb: ['Alle arter', 'Oppdag alle dyreartene i spillet.'], da: ['Alle arter', 'Opdag alle dyrearter i spillet.'],
    fi: ['Kaikki lajit', 'Löydä pelin kaikki eläinlajit.'], pl: ['Wszystkie gatunki', 'Odkryj wszystkie gatunki zwierząt w grze.'],
    tr: ['Tüm Türler', 'Oyundaki tüm hayvan türlerini keşfet.'], id: ['Semua Spesies', 'Temukan semua spesies hewan dalam game.'],
    cs: ['Všechny druhy', 'Objev všechny druhy zvířat ve hře.'] } },
  { id: 'pixelzoo.ach.niva_5', ref: 'Nivå 5', poang: 10, text: nivaP(5) },
  { id: 'pixelzoo.ach.niva_10', ref: 'Nivå 10', poang: 30, text: nivaP(10) },
  { id: 'pixelzoo.ach.niva_15', ref: 'Nivå 15', poang: 50, text: nivaP(15) },
  { id: 'pixelzoo.ach.niva_20', ref: 'Nivå 20', poang: 100, text: nivaP(20) },
  { id: 'pixelzoo.ach.samling', ref: 'En hel familj', poang: 30, text: {
    en: ['Full Family', 'Collect every species in one animal family.'], sv: ['En hel familj', 'Samla alla arter i en djurfamilj.'],
    de: ['Ganze Familie', 'Sammle alle Arten einer Tierfamilie.'], fr: ['Famille complète', "Rassemble toutes les espèces d'une famille."],
    es: ['Familia completa', 'Reúne todas las especies de una familia.'], it: ['Famiglia completa', 'Raccogli tutte le specie di una famiglia.'],
    pt: ['Família completa', 'Reúna todas as espécies de uma família.'], nl: ['Hele familie', 'Verzamel alle soorten van één dierenfamilie.'],
    nb: ['En hel familie', 'Samle alle artene i én dyrefamilie.'], da: ['En hel familie', 'Saml alle arter i én dyrefamilie.'],
    fi: ['Koko perhe', 'Kerää kaikki yhden eläinperheen lajit.'], pl: ['Cała rodzina', 'Zbierz wszystkie gatunki z jednej rodziny.'],
    tr: ['Tam Aile', 'Bir hayvan ailesindeki tüm türleri topla.'], id: ['Keluarga Lengkap', 'Kumpulkan semua spesies dalam satu keluarga hewan.'],
    cs: ['Celá rodina', 'Sesbírej všechny druhy jedné zvířecí rodiny.'] } },
  { id: 'pixelzoo.ach.betyg_5', ref: 'Fem stjärnor', poang: 50, text: {
    en: ['Five Stars', 'Get a five-star rating for your zoo.'], sv: ['Fem stjärnor', 'Få fem stjärnor i betyg för ditt zoo.'],
    de: ['Fünf Sterne', 'Hol dir fünf Sterne für deinen Zoo.'], fr: ['Cinq étoiles', 'Obtiens cinq étoiles pour ton zoo.'],
    es: ['Cinco estrellas', 'Consigue cinco estrellas para tu zoo.'], it: ['Cinque stelle', 'Ottieni cinque stelle per il tuo zoo.'],
    pt: ['Cinco estrelas', 'Ganhe cinco estrelas para o seu zoo.'], nl: ['Vijf sterren', 'Krijg vijf sterren voor je dierentuin.'],
    nb: ['Fem stjerner', 'Få fem stjerner for dyrehagen din.'], da: ['Fem stjerner', 'Få fem stjerner til din zoo.'],
    fi: ['Viisi tähteä', 'Saa eläintarhallesi viisi tähteä.'], pl: ['Pięć gwiazdek', 'Zdobądź pięć gwiazdek dla swojego zoo.'],
    tr: ['Beş Yıldız', 'Hayvanat bahçen için beş yıldız al.'], id: ['Bintang Lima', 'Dapatkan nilai bintang lima untuk kebun binatangmu.'],
    cs: ['Pět hvězd', 'Získej pro svou zoo pět hvězd.'] } },
  { id: 'pixelzoo.ach.klack', ref: 'Första kläckningen', poang: 10, text: {
    en: ['First Hatch', 'Hatch your first egg in the Hatchery.'], sv: ['Första kläckningen', 'Kläck ditt första ägg i Kläckeriet.'],
    de: ['Erster Schlupf', 'Lass dein erstes Ei in der Brüterei schlüpfen.'], fr: ['Première éclosion', "Fais éclore ton premier œuf à l'écloserie."],
    es: ['Primera eclosión', 'Haz eclosionar tu primer huevo en la incubadora.'], it: ['Prima schiusa', "Fai schiudere il tuo primo uovo nell'incubatoio."],
    pt: ['Primeira eclosão', 'Choque seu primeiro ovo na chocadeira.'], nl: ['Eerste ei uitgebroed', 'Broed je eerste ei uit in de broedplaats.'],
    nb: ['Første klekking', 'Klekk ditt første egg i klekkeriet.'], da: ['Første udklækning', 'Udklæk dit første æg i rugeriet.'],
    fi: ['Ensimmäinen kuoriutuminen', 'Kuoriuta ensimmäinen munasi hautomossa.'], pl: ['Pierwsze wyklucie', 'Wykluj swoje pierwsze jajo w wylęgarni.'],
    tr: ['İlk Kuluçka', 'Kuluçkahanede ilk yumurtanı çatlat.'], id: ['Penetasan Pertama', 'Tetaskan telur pertamamu di Penetasan.'],
    cs: ['První líhnutí', 'Vylíhni své první vejce v líhni.'] } },
  { id: 'pixelzoo.ach.besok_1000', ref: 'Tusen besökare', poang: 30, text: {
    en: ['A Thousand Visitors', 'Welcome 1,000 visitors to your zoo.'], sv: ['Tusen besökare', 'Välkomna 1 000 besökare till ditt zoo.'],
    de: ['Tausend Besucher', 'Begrüße 1.000 Besucher in deinem Zoo.'], fr: ['Mille visiteurs', 'Accueille 1 000 visiteurs dans ton zoo.'],
    es: ['Mil visitantes', 'Recibe a 1.000 visitantes en tu zoo.'], it: ['Mille visitatori', 'Accogli 1.000 visitatori nel tuo zoo.'],
    pt: ['Mil visitantes', 'Receba 1.000 visitantes no seu zoo.'], nl: ['Duizend bezoekers', 'Verwelkom 1.000 bezoekers in je dierentuin.'],
    nb: ['Tusen besøkende', 'Ønsk 1 000 besøkende velkommen til dyrehagen.'], da: ['Tusind gæster', 'Byd 1.000 gæster velkommen i din zoo.'],
    fi: ['Tuhat kävijää', 'Toivota 1 000 kävijää tervetulleeksi.'], pl: ['Tysiąc gości', 'Przyjmij w swoim zoo 1000 gości.'],
    tr: ['Bin Ziyaretçi', 'Hayvanat bahçende 1.000 ziyaretçi ağırla.'], id: ['Seribu Pengunjung', 'Sambut 1.000 pengunjung di kebun binatangmu.'],
    cs: ['Tisíc návštěvníků', 'Přivítej ve své zoo 1 000 návštěvníků.'] } },
];

// ---------- topplistorna: [namn, ändelse (många), ändelse (en)]; null = ingen ändelse; id = LB i js/gamecenter.js ----------
export const TOPPLISTOR = [
  { id: 'pixelzoo.lb.betyg', ref: 'Parkens betyg', format: 'DECIMAL_POINT_1_PLACE', text: {
    en: ['Park Rating', ' stars', ' star'], sv: ['Parkens betyg', ' stjärnor', ' stjärna'], de: ['Parkbewertung', ' Sterne', ' Stern'],
    fr: ['Note du parc', ' étoiles', ' étoile'], es: ['Valoración del parque', ' estrellas', ' estrella'], it: ['Voto del parco', ' stelle', ' stella'],
    pt: ['Nota do parque', ' estrelas', ' estrela'], nl: ['Parkbeoordeling', ' sterren', ' ster'], nb: ['Parkens vurdering', ' stjerner', ' stjerne'],
    da: ['Parkens bedømmelse', ' stjerner', ' stjerne'], fi: ['Puiston arvosana', ' tähteä', ' tähti'], pl: ['Ocena parku', ' gwiazdek', ' gwiazdka'],
    tr: ['Park Puanı', ' yıldız', ' yıldız'], id: ['Nilai Taman', ' bintang', ' bintang'], cs: ['Hodnocení parku', ' hvězd', ' hvězda'] } },
  { id: 'pixelzoo.lb.arter', ref: 'Arter', text: {
    en: ['Species Discovered', ' species', ' species'], sv: ['Upptäckta arter', ' arter', ' art'], de: ['Entdeckte Arten', ' Arten', ' Art'],
    fr: ['Espèces découvertes', ' espèces', ' espèce'], es: ['Especies descubiertas', ' especies', ' especie'], it: ['Specie scoperte', ' specie', ' specie'],
    pt: ['Espécies descobertas', ' espécies', ' espécie'], nl: ['Ontdekte soorten', ' soorten', ' soort'], nb: ['Oppdagede arter', ' arter', ' art'],
    da: ['Opdagede arter', ' arter', ' art'], fi: ['Löydetyt lajit', ' lajia', ' laji'], pl: ['Odkryte gatunki', ' gatunków', ' gatunek'],
    tr: ['Keşfedilen Türler', ' tür', ' tür'], id: ['Spesies Ditemukan', ' spesies', ' spesies'], cs: ['Objevené druhy', ' druhů', ' druh'] } },
  { id: 'pixelzoo.lb.besok', ref: 'Besökare totalt', text: {
    en: ['Total Visitors', ' visitors', ' visitor'], sv: ['Besökare totalt', ' besökare', ' besökare'], de: ['Besucher insgesamt', ' Besucher', ' Besucher'],
    fr: ['Visiteurs au total', ' visiteurs', ' visiteur'], es: ['Visitantes totales', ' visitantes', ' visitante'], it: ['Visitatori totali', ' visitatori', ' visitatore'],
    pt: ['Total de visitantes', ' visitantes', ' visitante'], nl: ['Totaal bezoekers', ' bezoekers', ' bezoeker'], nb: ['Besøkende totalt', ' besøkende', ' besøkende'],
    da: ['Gæster i alt', ' gæster', ' gæst'], fi: ['Kävijöitä yhteensä', ' kävijää', ' kävijä'], pl: ['Wszyscy goście', ' gości', ' gość'],
    tr: ['Toplam Ziyaretçi', ' ziyaretçi', ' ziyaretçi'], id: ['Total Pengunjung', ' pengunjung', ' pengunjung'], cs: ['Návštěvníci celkem', ' návštěvníků', ' návštěvník'] } },
];

// kontroller: alla 15 språk, inga emojier, titel högst 30 tecken, högst 100 poäng var och 1000 totalt, bilden finns
const bildAvP = (p) => path.join(BILDMAPP, p.id.split('.').pop() + '.png');
{
  let summa = 0;
  for (const p of [...PRESTATIONER, ...TOPPLISTOR]) {
    for (const l of SPRAK) if (!p.text[l]) throw new Error(`${p.id}: saknar ${l}`);
    if (/\p{Extended_Pictographic}/u.test(JSON.stringify(p.text))) throw new Error(`${p.id}: emojier`);
    for (const [l, [t, b]] of Object.entries(p.text)) {
      if ([...t].length > 30) throw new Error(`${p.id} ${l}: titeln är ${[...t].length} tecken`);
      if (p.poang && [...b].length > 200) throw new Error(`${p.id} ${l}: beskrivningen är för lång`);
    }
    if (p.poang) { if (p.poang > 100) throw new Error(`${p.id}: över 100 poäng`); summa += p.poang; }
  }
  if (summa > 1000) throw new Error(`prestationerna har ${summa} poäng (högst 1000)`);
}
const texterPa = (p) => SPRAK.map((k) => [LOC[k], p.text[k]]);
const KLAR = ['COMPLETE', 'UPLOAD_COMPLETE'];

async function detalj() {
  try { return (await get(`/v1/apps/${APP}/gameCenterDetail`)).data; } catch (e) { if (e.status === 404) return null; throw e; }
}
async function bildPa(l) {
  try { return (await get(`/v1/gameCenterAchievementLocalizations/${l.id}/gameCenterAchievementImage`)).data || null; } catch (e) { if (e.status === 404) return null; throw e; }
}

// språkversionerna med bilden inbakad (l.bild): ett anrop per prestation i stället för ett per språk
async function lokMedBild(aid) {
  const j = await get(`/v1/gameCenterAchievements/${aid}/localizations?limit=50&include=gameCenterAchievementImage`);
  const bild = new Map((j.included || []).map((x) => [x.id, x]));
  return j.data.map((l) => ({ ...l, bild: bild.get(l.relationships?.gameCenterAchievementImage?.data?.id) || null }));
}

// laddar upp bilden till en språkversion (en klar bild byts bara med --om, och bara om filen är en annan)
async function laddaBild(l, fil, om, kanHa = true) {
  const g = !kanHa ? null : l.bild !== undefined ? l.bild : await bildPa(l);
  if (g && KLAR.includes(g.attributes?.assetDeliveryState?.state) && (!om || g.attributes.fileSize === fs.statSync(fil).size)) return 'finns redan';
  if (g) await call('DELETE', `/v1/gameCenterAchievementImages/${g.id}`);
  const buf = fs.readFileSync(fil);
  const res = (await call('POST', '/v1/gameCenterAchievementImages', { data: { type: 'gameCenterAchievementImages', attributes: { fileName: path.basename(fil), fileSize: buf.length }, relationships: { gameCenterAchievementLocalization: rel('gameCenterAchievementLocalizations', l.id) } } })).data;
  for (const op of res.attributes.uploadOperations || []) {
    const h = Object.fromEntries((op.requestHeaders || []).map((x) => [x.name, x.value]));
    const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!r.ok) throw new Error(`uppladdning ${r.status}`);
  }
  await call('PATCH', `/v1/gameCenterAchievementImages/${res.id}`, { data: { type: 'gameCenterAchievementImages', id: res.id, attributes: { uploaded: true } } });
  return `bild ${path.basename(fil)}`;
}

const OM = process.argv.includes('--om');
const [, , cmd = 'koll', a1] = process.argv.filter((x) => x !== '--om');

async function forutsattning() {
  const bid = (await get(`/v1/bundleIds?filter[identifier]=${BUNDLE}&limit=5`)).data.find((b) => b.attributes.identifier === BUNDLE);
  if (!bid) throw new Error(`inget App ID ${BUNDLE}`);
  const caps = await alla(`/v1/bundleIds/${bid.id}/bundleIdCapabilities`);
  console.log('förmågor på App ID:', caps.map((c) => c.attributes.capabilityType).join(', '));
  if (!caps.some((c) => c.attributes.capabilityType === 'GAME_CENTER')) {
    await steg('GAME_CENTER på App ID:t', async () => {
      await call('POST', '/v1/bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: 'GAME_CENTER' }, relationships: { bundleId: rel('bundleIds', bid.id) } } });
      return 'påslagen (gamla profiler blir ogiltiga – ios-linux/asc-xtool.mjs signering gör en ny vid nästa bygge)';
    });
  } else console.log('✓ GAME_CENTER finns på App ID:t');
  for (const p of await alla(`/v1/bundleIds/${bid.id}/profiles?limit=50`)) {
    if (p.attributes.profileType !== 'IOS_APP_STORE') continue;
    const inn = Buffer.from(p.attributes.profileContent || '', 'base64').toString('latin1');
    console.log(`  profil ${p.attributes.name} ${p.attributes.profileState}: game-center ${inn.includes('com.apple.developer.game-center') ? 'JA' : 'NEJ'}, aps ${inn.includes('aps-environment') ? 'JA' : 'NEJ'}`);
  }
}

async function skapa() {
  for (const p of PRESTATIONER) if (!fs.existsSync(bildAvP(p))) throw new Error(`bilden saknas: ${bildAvP(p)} – kör node tools/gc-bilder.mjs`);
  let d = await detalj();
  if (!d) {
    await steg('Game Center på appen', async () => {
      d = (await call('POST', '/v1/gameCenterDetails', { data: { type: 'gameCenterDetails', relationships: { app: rel('apps', APP) } } })).data;
      return d.id;
    });
  } else console.log(`✓ Game Center är på för appen (gameCenterDetail ${d.id})`);
  if (!d) throw new Error('inget gameCenterDetail');
  const harLb = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterLeaderboards?limit=200`);
  for (const t of TOPPLISTOR) {
    let lb = harLb.find((x) => x.attributes.vendorIdentifier === t.id), ny = false;
    const attrs = { referenceName: t.ref, defaultFormatter: t.format || 'INTEGER', submissionType: 'BEST_SCORE', scoreSortType: 'DESC' };
    await steg(`topplista ${t.id}`, async () => {
      if (lb) return `finns (${lb.id})`;
      lb = (await call('POST', '/v1/gameCenterLeaderboards', { data: { type: 'gameCenterLeaderboards', attributes: { ...attrs, vendorIdentifier: t.id }, relationships: { gameCenterDetail: rel('gameCenterDetails', d.id) } } })).data;
      ny = true;
      return `skapad ${lb.id}`;
    });
    if (!lb) continue;
    const lok = ny ? [] : await alla(`/v1/gameCenterLeaderboards/${lb.id}/localizations?limit=50`);
    for (const [locale, [name, suf, suf1]] of texterPa(t)) {
      const f = lok.find((x) => x.attributes.locale === locale);
      const at = { name };
      if (suf != null) { at.formatterSuffix = suf; at.formatterSuffixSingular = suf1; }
      if (f && Object.entries(at).every(([k, v]) => f.attributes[k] === v)) { console.log(`  ✓ ${t.id} ${locale} oförändrad`); continue; }
      await steg(`  ${t.id} ${locale}`, async () => {
        if (f) { await call('PATCH', `/v1/gameCenterLeaderboardLocalizations/${f.id}`, { data: { type: 'gameCenterLeaderboardLocalizations', id: f.id, attributes: at } }); return 'uppdaterad'; }
        await call('POST', '/v1/gameCenterLeaderboardLocalizations', { data: { type: 'gameCenterLeaderboardLocalizations', attributes: { locale, ...at }, relationships: { gameCenterLeaderboard: rel('gameCenterLeaderboards', lb.id) } } });
        return `ny «${name}»`;
      });
    }
  }
  const harA = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievements?limit=200`);
  for (const p of PRESTATIONER) {
    let a = harA.find((x) => x.attributes.vendorIdentifier === p.id), ny = false;
    const fil = bildAvP(p);
    await steg(`prestation ${p.id} (${p.poang} p)`, async () => {
      if (a) {
        if (a.attributes.points !== p.poang || a.attributes.referenceName !== p.ref) {
          await call('PATCH', `/v1/gameCenterAchievements/${a.id}`, { data: { type: 'gameCenterAchievements', id: a.id, attributes: { referenceName: p.ref, points: p.poang } } });
          return `finns (${a.id}), uppdaterad`;
        }
        return `finns (${a.id})`;
      }
      a = (await call('POST', '/v1/gameCenterAchievements', { data: { type: 'gameCenterAchievements', attributes: { referenceName: p.ref, vendorIdentifier: p.id, points: p.poang, showBeforeEarned: true, repeatable: false }, relationships: { gameCenterDetail: rel('gameCenterDetails', d.id) } } })).data;
      ny = true;
      return `skapad ${a.id}`;
    });
    if (!a) continue;
    const lok = ny ? [] : await alla(`/v1/gameCenterAchievements/${a.id}/localizations?limit=50`);
    // text och bild i samma veva för varje språk (APPLE-FEL.md C: ett språk utan bild ger 409 vid inskick)
    for (const [locale, [name, besk]] of texterPa(p)) {
      let f = lok.find((x) => x.attributes.locale === locale), nyL = false;
      const at = { name, beforeEarnedDescription: besk, afterEarnedDescription: besk };
      const ok = await steg(`  ${p.id} ${locale}`, async () => {
        if (f) {
          if (Object.entries(at).every(([k, v]) => f.attributes[k] === v)) return 'text oförändrad';
          await call('PATCH', `/v1/gameCenterAchievementLocalizations/${f.id}`, { data: { type: 'gameCenterAchievementLocalizations', id: f.id, attributes: at } });
          return 'text uppdaterad';
        }
        f = (await call('POST', '/v1/gameCenterAchievementLocalizations', { data: { type: 'gameCenterAchievementLocalizations', attributes: { locale, ...at }, relationships: { gameCenterAchievement: rel('gameCenterAchievements', a.id) } } })).data;
        nyL = true;
        return `ny «${name}»`;
      });
      if (ok && f) await steg(`    bild ${locale}`, () => laddaBild(f, fil, OM, !nyL));
    }
  }
}

async function bilder() {
  const d = await detalj();
  if (!d) throw new Error('Game Center är inte påslaget – kör skapa först');
  const harA = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievements?limit=200`);
  for (const p of PRESTATIONER) {
    const a = harA.find((x) => x.attributes.vendorIdentifier === p.id);
    const fil = bildAvP(p);
    if (!a || !fs.existsSync(fil)) { console.log(`✗ ${p.id}: ${a ? 'bild saknas ' + fil : 'prestationen finns inte'}`); process.exitCode = 1; continue; }
    for (const l of await lokMedBild(a.id)) await steg(`  ${p.id} ${l.attributes.locale}`, () => laddaBild(l, fil, OM));
  }
}

// node app/tools/asc-gamecenter.mjs bild <vendorId> <locale>: en enda bild (saknad eller fastnad i AWAITING_UPLOAD), få anrop
async function enBild() {
  const loc = process.argv.filter((x) => x !== '--om')[4], d = await detalj();
  const p = PRESTATIONER.find((x) => x.id === a1), a = (await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievements?limit=200`)).find((x) => x.attributes.vendorIdentifier === a1);
  const l = a && (await alla(`/v1/gameCenterAchievements/${a.id}/localizations?limit=50`)).find((x) => x.attributes.locale === loc);
  if (!p || !l) throw new Error('okänd prestation eller språk');
  await steg(`${a1} ${loc}`, () => laddaBild(l, bildAvP(p), true));
}

async function koll() {
  const d = await detalj();
  if (!d) { console.log('✗ Game Center är inte påslaget för appen (kör skapa)'); return; }
  console.log(`✓ Game Center på för appen (gameCenterDetail ${d.id})`);
  for (const v of await alla(`/v1/apps/${APP}/appStoreVersions?filter[platform]=IOS&limit=10`)) {
    let g = null; try { g = (await get(`/v1/appStoreVersions/${v.id}/gameCenterAppVersion`)).data; } catch (e) { if (e.status !== 404) throw e; }
    console.log(`  appversion ${v.attributes.versionString} ${v.attributes.appStoreState}: Game Center ${g ? (g.attributes?.enabled === false ? 'av' : 'på') : 'inte kopplat'}`);
  }
  const lbs = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterLeaderboards?limit=200`);
  console.log(`Topplistor: ${lbs.length} i ASC, ${TOPPLISTOR.length} i skriptet`);
  for (const x of lbs) {
    const lok = await alla(`/v1/gameCenterLeaderboards/${x.id}/localizations?limit=50`);
    console.log(`  ${x.attributes.vendorIdentifier} ${x.id} «${x.attributes.referenceName}» ${lok.length} språk: ${lok.map((l) => l.attributes.locale).sort().join(' ')}`);
  }
  for (const t of TOPPLISTOR) if (!lbs.some((x) => x.attributes.vendorIdentifier === t.id)) console.log(`  ${t.id} SAKNAS i ASC`);
  const achs = await alla(`/v1/gameCenterDetails/${d.id}/gameCenterAchievements?limit=200`);
  console.log(`Prestationer: ${achs.length} i ASC, ${PRESTATIONER.length} i skriptet`);
  let utan = 0, saknasSprak = 0;
  for (const x of achs) {
    const lok = await lokMedBild(x.id);
    const rader = [];
    for (const l of lok) {
      const b = l.bild, st = b?.attributes?.assetDeliveryState?.state;
      if (!b || !KLAR.includes(st)) { utan++; rader.push(`${l.attributes.locale} UTAN BILD${b ? ` (${st})` : ''}`); }
    }
    const fattas = SPRAK.map((k) => LOC[k]).filter((loc) => !lok.some((l) => l.attributes.locale === loc));
    saknasSprak += fattas.length;
    console.log(`  ${x.attributes.vendorIdentifier} ${x.id} ${x.attributes.points} p: ${lok.length} språk, ${lok.length - rader.length} med bild${fattas.length ? `, saknar språk ${fattas.join(' ')}` : ''}`);
    for (const r of rader) console.log(`    ${r}`);
  }
  for (const p of PRESTATIONER) if (!achs.some((x) => x.attributes.vendorIdentifier === p.id)) console.log(`  ${p.id} SAKNAS i ASC`);
  console.log(utan || saknasSprak ? `✗ ${utan} språkversioner UTAN BILD, ${saknasSprak} språk saknas` : '✓ alla språkversioner har bild');
  if (utan || saknasSprak) process.exitCode = 1;
}

async function koppla() {
  // Game Center på appversionen; nya topplistor och prestationer följer med versionen in till App Review
  const vs = await alla(`/v1/apps/${APP}/appStoreVersions?filter[platform]=IOS&limit=10`);
  const v = a1 ? vs.find((x) => x.attributes.versionString === a1)
    : vs.find((x) => ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'].includes(x.attributes.appStoreState));
  if (!v) throw new Error(`ingen ${a1 ? 'appversion ' + a1 : 'redigerbar appversion'} (${vs.map((x) => `${x.attributes.versionString} ${x.attributes.appStoreState}`).join(', ')}) – skapa 1.1 först (node app/tools/asc-ny-version.mjs)`);
  const ver = v.attributes.versionString;
  let gv = null;
  try { gv = (await get(`/v1/appStoreVersions/${v.id}/gameCenterAppVersion`)).data; } catch (e) { if (e.status !== 404) throw e; }
  if (!gv) {
    await steg(`Game Center på version ${ver}`, async () => {
      gv = (await call('POST', '/v1/gameCenterAppVersions', { data: { type: 'gameCenterAppVersions', relationships: { appStoreVersion: rel('appStoreVersions', v.id) } } })).data;
      return gv.id;
    });
  } else console.log(`✓ Game Center finns redan på version ${ver} (${gv.id})`);
  const d = await detalj();
  if (!d) throw new Error('Game Center är inte påslaget – kör skapa först');
  for (const [typ, lista, relTyp] of [['gameCenterLeaderboards', TOPPLISTOR, 'gameCenterLeaderboard'], ['gameCenterAchievements', PRESTATIONER, 'gameCenterAchievement']]) {
    const finns = await alla(`/v1/gameCenterDetails/${d.id}/${typ}?limit=200`);
    const slapptyp = relTyp + 'Releases';
    const slappta = new Set();
    try { for (const r of await alla(`/v1/gameCenterDetails/${d.id}/${typ === 'gameCenterLeaderboards' ? 'leaderboardReleases' : 'achievementReleases'}?limit=200&include=${relTyp}`)) slappta.add(r.relationships?.[relTyp]?.data?.id); } catch { /* inga än */ }
    for (const x of lista) {
      const o = finns.find((f) => f.attributes.vendorIdentifier === x.id);
      if (!o) { console.log(`✗ ${x.id} finns inte – kör skapa`); process.exitCode = 1; continue; }
      if (slappta.has(o.id)) { console.log(`✓ ${x.id} redan med`); continue; }
      if (typ === 'gameCenterAchievements') {
        // en prestation utan bild på alla 15 språk ger 409 på hela inskicket
        const lok = await alla(`/v1/gameCenterAchievements/${o.id}/localizations?limit=50`);
        let klar = lok.length >= SPRAK.length;
        for (const l of klar ? lok : []) { const b = await bildPa(l); if (!b || !KLAR.includes(b.attributes?.assetDeliveryState?.state)) { klar = false; break; } }
        if (!klar) { console.log(`✗ ${x.id}: språk eller bild saknas – kör skapa/bilder först`); process.exitCode = 1; continue; }
      }
      await steg(`${x.id} med i inskicket`, async () => {
        await call('POST', `/v1/${slapptyp}`, { data: { type: slapptyp, relationships: { gameCenterDetail: rel('gameCenterDetails', d.id), [relTyp]: rel(typ, o.id) } } });
        return 'ok';
      });
    }
  }
}

const kor = { forutsattning, skapa, bilder, bild: enBild, koll, koppla, allt: async () => { await forutsattning(); await skapa(); await koll(); } }[cmd];
if (!kor) { console.log('kommandon: forutsattning | skapa | bilder [--om] | koll | allt | koppla [version]'); process.exit(1); }
kor().catch((e) => { console.error('FEL', e.message); process.exit(1); });
