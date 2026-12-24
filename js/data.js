// Speldatan: marktyper, arter, lockropsfamiljer, byggnader och nivåbanan. Svenska namn är nycklar för t().
// Sällsynthet: 0 Vanlig, 1 Ovanlig, 2 Sällsynt, 3 Episk, 4 Legendarisk.
// via: 'rop' = lockas med ljud från Ljudtornet (däggdjur), 'agg' = kommer ur ägg i Kläckeriet (fåglar och kräldjur).

export const RAR = [
  { namn: 'Vanlig', farg: '#b0a898', ljus: '#d8d0c0', pris: 200, avel: 4, klack: 1, klack0: 1 },
  { namn: 'Ovanlig', farg: '#67a63e', ljus: '#a8d65a', pris: 600, avel: 7, klack: 10, klack0: 3 },
  { namn: 'Sällsynt', farg: '#3d6cb8', ljus: '#b8d8ff', pris: 1800, avel: 12, klack: 45, klack0: 8 },
  { namn: 'Episk', farg: '#7a4ca8', ljus: '#e0b8f0', pris: 5000, avel: 20, klack: 120, klack0: 20 },
  { namn: 'Legendarisk', farg: '#d8a030', ljus: '#fff0a0', pris: 15000, avel: 35, klack: 360, klack0: 45 },
];
// grundvikter för ett rop eller ett vildägg (procent före justering)
export const VIKT = [60, 28, 9, 2.5, 0.5];

export const MARK = {
  ang: { namn: 'Äng', lvl: 1, ikon: 'ang' },
  damm: { namn: 'Damm', lvl: 1, ikon: 'damm' },
  savann: { namn: 'Savann', lvl: 3, ikon: 'savann' },
  skog: { namn: 'Skog', lvl: 4, ikon: 'skog' },
  is: { namn: 'Is', lvl: 6, ikon: 'is' },
  djungel: { namn: 'Djungel', lvl: 8, ikon: 'djungel' },
};
export const MARKER = Object.keys(MARK);

// lockropsfamiljerna: vem som svarar på vilket rop
export const FAMILJ = {
  sma: { namn: 'Småfolket', text: 'Pip och prassel', ikon: 'kanin' },
  hov: { namn: 'Hovdjuren', text: 'Tramp och bröl', ikon: 'get' },
  bjorn: { namn: 'Björnarna', text: 'Djupt brummande', ikon: 'rodpanda' },
  rov: { namn: 'Rovdjuren', text: 'Morr och vrål', ikon: 'varg' },
  apa: { namn: 'Aporna', text: 'Rop i trädtopparna', ikon: 'lemur' },
  hav: { namn: 'Havsdjuren', text: 'Skall vid vattnet', ikon: 'sal' },
};
export const FAMILJER = Object.keys(FAMILJ);
// zoner (s5): hägn med olika arter från samma del av världen nära varandra (högst 3 rutor emellan) ger +½ stjärna per zon
export const ZONER = {
  savann: { namn: 'Savannen', arter: ['surikat', 'zebra', 'giraff', 'lejon', 'elefant'], farg: ['#f6d050', '#d8a030'] },
  arktis: { namn: 'Arktis', arter: ['pingvin', 'sal', 'isbjorn'], farg: ['#b8d8ff', '#5a90dc'] },
  djungel: { namn: 'Djungeln', arter: ['lemur', 'papegoja', 'gorilla', 'tiger', 'okapi', 'kasuar'], farg: ['#86c04a', '#4c8a36'] },
};
export const zonFor = (art) => Object.keys(ZONER).find((z) => ZONER[z].arter.includes(art)) || null;

// mat: vaxt, kott, fisk, allt • rum = rutor per djur • flock = [minst, gärna högst] • dragning = hur mycket besökarna vill se dem
export const ARTER = [
  { id: 'kanin', namn: 'Kanin', rar: 0, via: 'rop', fam: 'sma', mark: 'ang', lvl: 1, rum: 2, flock: [2, 8], drag: 3, mat: 'vaxt' },
  { id: 'get', namn: 'Get', rar: 0, via: 'rop', fam: 'hov', mark: 'ang', lvl: 1, rum: 3, flock: [2, 6], drag: 4, mat: 'vaxt' },
  { id: 'anka', namn: 'Gräsand', rar: 0, via: 'agg', mark: 'damm', lvl: 1, rum: 2, flock: [2, 8], drag: 3, mat: 'vaxt' },
  { id: 'flamingo', namn: 'Flamingo', rar: 0, via: 'agg', mark: 'damm', lvl: 2, rum: 3, flock: [3, 10], drag: 5, mat: 'fisk' },
  { id: 'alpacka', namn: 'Alpacka', rar: 0, via: 'rop', fam: 'hov', mark: 'ang', lvl: 2, rum: 4, flock: [2, 6], drag: 5, mat: 'vaxt' },
  { id: 'surikat', namn: 'Surikat', rar: 1, via: 'rop', fam: 'sma', mark: 'savann', lvl: 3, rum: 2, flock: [3, 10], drag: 7, mat: 'allt' },
  { id: 'zebra', namn: 'Zebra', rar: 1, via: 'rop', fam: 'hov', mark: 'savann', lvl: 3, rum: 6, flock: [2, 6], drag: 8, mat: 'vaxt' },
  { id: 'skoldpadda', namn: 'Sköldpadda', rar: 1, via: 'agg', mark: 'damm', lvl: 3, rum: 3, flock: [1, 4], drag: 6, mat: 'vaxt' },
  { id: 'kanguru', namn: 'Känguru', rar: 1, via: 'rop', fam: 'sma', mark: 'savann', lvl: 4, rum: 5, flock: [2, 6], drag: 8, mat: 'vaxt' },
  { id: 'rodpanda', namn: 'Röd panda', rar: 1, via: 'rop', fam: 'bjorn', mark: 'skog', lvl: 4, rum: 4, flock: [1, 3], drag: 9, mat: 'vaxt' },
  { id: 'uggla', namn: 'Uggla', rar: 1, via: 'agg', mark: 'skog', lvl: 5, rum: 2, flock: [1, 4], drag: 7, mat: 'kott' },
  { id: 'pingvin', namn: 'Pingvin', rar: 1, via: 'agg', mark: 'is', lvl: 6, rum: 2, flock: [4, 12], drag: 10, mat: 'fisk' },
  { id: 'giraff', namn: 'Giraff', rar: 2, via: 'rop', fam: 'hov', mark: 'savann', lvl: 6, rum: 8, flock: [2, 5], drag: 16, mat: 'vaxt' },
  { id: 'varg', namn: 'Varg', rar: 2, via: 'rop', fam: 'rov', mark: 'skog', lvl: 6, rum: 7, flock: [3, 7], drag: 15, mat: 'kott' },
  { id: 'sal', namn: 'Säl', rar: 2, via: 'rop', fam: 'hav', mark: 'is', lvl: 7, rum: 5, flock: [2, 6], drag: 15, mat: 'fisk' },
  { id: 'sjolejon', namn: 'Sjölejon', rar: 1, via: 'rop', fam: 'hav', mark: 'damm', lvl: 9, rum: 5, flock: [2, 6], drag: 12, mat: 'fisk' },
  { id: 'delfin', namn: 'Delfin', rar: 3, via: 'rop', fam: 'hav', mark: 'damm', lvl: 15, rum: 14, flock: [2, 4], drag: 34, mat: 'fisk' },
  { id: 'krokodil', namn: 'Krokodil', rar: 2, via: 'agg', mark: 'damm', lvl: 7, rum: 8, flock: [1, 3], drag: 16, mat: 'kott' },
  { id: 'lemur', namn: 'Lemur', rar: 2, via: 'rop', fam: 'apa', mark: 'djungel', lvl: 8, rum: 3, flock: [3, 8], drag: 14, mat: 'vaxt' },
  { id: 'papegoja', namn: 'Papegoja', rar: 2, via: 'agg', mark: 'djungel', lvl: 8, rum: 2, flock: [2, 6], drag: 14, mat: 'vaxt' },
  { id: 'lejon', namn: 'Lejon', rar: 2, via: 'rop', fam: 'rov', mark: 'savann', lvl: 10, rum: 10, flock: [2, 5], drag: 30, mat: 'kott' },
  { id: 'elefant', namn: 'Elefant', rar: 3, via: 'rop', fam: 'hov', mark: 'savann', lvl: 11, rum: 14, flock: [2, 4], drag: 34, mat: 'vaxt' },
  { id: 'isbjorn', namn: 'Isbjörn', rar: 3, via: 'rop', fam: 'bjorn', mark: 'is', lvl: 12, rum: 12, flock: [1, 2], drag: 32, mat: 'fisk' },
  { id: 'panda', namn: 'Jättepanda', rar: 3, via: 'rop', fam: 'bjorn', mark: 'skog', lvl: 12, rum: 9, flock: [1, 2], drag: 36, mat: 'vaxt' },
  { id: 'gorilla', namn: 'Gorilla', rar: 3, via: 'rop', fam: 'apa', mark: 'djungel', lvl: 13, rum: 10, flock: [2, 5], drag: 32, mat: 'vaxt' },
  { id: 'tiger', namn: 'Tiger', rar: 3, via: 'rop', fam: 'rov', mark: 'djungel', lvl: 14, rum: 12, flock: [1, 2], drag: 36, mat: 'kott' },
  { id: 'kasuar', namn: 'Kasuar', rar: 3, via: 'agg', mark: 'djungel', lvl: 17, rum: 8, flock: [1, 2], drag: 36, mat: 'vaxt' },
  { id: 'snoleopard', namn: 'Snöleopard', rar: 4, via: 'rop', fam: 'rov', mark: 'is', lvl: 16, rum: 12, flock: [1, 2], drag: 60, mat: 'kott' },
  { id: 'okapi', namn: 'Okapi', rar: 4, via: 'rop', fam: 'hov', mark: 'djungel', lvl: 17, rum: 10, flock: [1, 3], drag: 56, mat: 'vaxt' },
  { id: 'guldpafagel', namn: 'Guldpåfågel', rar: 4, via: 'agg', mark: 'ang', lvl: 18, rum: 4, flock: [1, 4], drag: 58, mat: 'vaxt' },
  { id: 'komodo', namn: 'Komodovaran', rar: 4, via: 'agg', mark: 'savann', lvl: 19, rum: 12, flock: [1, 2], drag: 62, mat: 'kott' },
];
export const ART = Object.fromEntries(ARTER.map((a) => [a.id, a]));

// Byggnader och dekor. tw×th = rutor. typ: kiosk (säljer), tjanst (bänk, toalett, soptunna), dekor, special.
// lvl = nivån då den låses upp. trivsel = hur mycket den lyfter besökare som går förbi (dekor).
export const BYGG = {
  grind: { namn: 'Entré', typ: 'special', tw: 3, th: 2, pris: 0, lvl: 99, rivbar: false },
  glasskiosk: { namn: 'Glasskiosk', typ: 'kiosk', tw: 2, th: 2, pris: 350, lvl: 1, behov: 'mat', vara: 'glass', kr: 6 },
  dryckkiosk: { namn: 'Dryckkiosk', typ: 'kiosk', tw: 2, th: 2, pris: 300, lvl: 1, behov: 'torst', vara: 'dryck', kr: 4 },
  korvkiosk: { namn: 'Korvkiosk', typ: 'kiosk', tw: 2, th: 2, pris: 500, lvl: 2, behov: 'mat', vara: 'korv', kr: 8 },
  popcornkiosk: { namn: 'Popcornkiosk', typ: 'kiosk', tw: 2, th: 2, pris: 650, lvl: 5, behov: 'mat', vara: 'popcorn', kr: 7 },
  souvenir: { namn: 'Souvenirbod', typ: 'kiosk', tw: 2, th: 2, pris: 1200, lvl: 7, behov: 'minne', vara: 'souvenir', kr: 15 },
  akvarium: { namn: 'Akvarium', typ: 'kiosk', tw: 3, th: 2, pris: 2500, lvl: 9, behov: 'minne', vara: 'souvenir', kr: 18 },
  // attraktionerna (s8): besökarna åker en gång var, betalar och blir gladare; tid = hur länge de stannar
  karusell: { namn: 'Karusell', typ: 'kiosk', tw: 3, th: 3, pris: 3000, lvl: 10, behov: 'kul', vara: 'glad', kr: 10, trivsel: 4, tid: 3 },
  klapphage: { namn: 'Klapphage', typ: 'kiosk', tw: 4, th: 3, pris: 4500, lvl: 14, behov: 'kul', vara: 'hjarta', kr: 8, trivsel: 5, tid: 4 },
  zootag: { namn: 'Zootåget', typ: 'kiosk', tw: 3, th: 2, pris: 7000, lvl: 18, behov: 'kul', vara: 'glad', kr: 14, trivsel: 3, tid: 3, unik: true },
  soptunna: { namn: 'Soptunna', typ: 'tjanst', tw: 1, th: 1, pris: 30, lvl: 1 },
  bank: { namn: 'Bänk', typ: 'tjanst', tw: 1, th: 1, pris: 40, lvl: 1 },
  toalett: { namn: 'Toalett', typ: 'tjanst', tw: 2, th: 2, pris: 450, lvl: 2 },
  lampa: { namn: 'Lykta', typ: 'dekor', tw: 1, th: 1, pris: 50, lvl: 3, trivsel: 1 },
  ljudtorn: { namn: 'Ljudtornet', typ: 'special', tw: 2, th: 2, pris: 800, lvl: 1, unik: true },
  klackeri: { namn: 'Kläckeriet', typ: 'special', tw: 3, th: 2, pris: 1200, lvl: 2, unik: true },
  trad: { namn: 'Lövträd', typ: 'dekor', tw: 1, th: 1, pris: 40, lvl: 1, trivsel: 2, inne: true },
  gran: { namn: 'Gran', typ: 'dekor', tw: 1, th: 1, pris: 40, lvl: 4, trivsel: 2, inne: true },
  palm: { namn: 'Palm', typ: 'dekor', tw: 1, th: 1, pris: 60, lvl: 8, trivsel: 2, inne: true },
  buske: { namn: 'Buske', typ: 'dekor', tw: 1, th: 1, pris: 20, lvl: 1, trivsel: 1, inne: true },
  blommor: { namn: 'Blomrabatt', typ: 'dekor', tw: 1, th: 1, pris: 25, lvl: 1, trivsel: 2 },
  sten: { namn: 'Klippa', typ: 'dekor', tw: 1, th: 1, pris: 30, lvl: 1, trivsel: 1, inne: true },
  stock: { namn: 'Stock', typ: 'dekor', tw: 1, th: 1, pris: 30, lvl: 2, trivsel: 1, inne: true },
  isflak: { namn: 'Isflak', typ: 'dekor', tw: 1, th: 1, pris: 50, lvl: 6, trivsel: 1, inne: true },
  bambu: { namn: 'Bambu', typ: 'dekor', tw: 1, th: 1, pris: 50, lvl: 4, trivsel: 1, inne: true },
  termitstack: { namn: 'Termitstack', typ: 'dekor', tw: 1, th: 1, pris: 50, lvl: 3, trivsel: 1, inne: true },
  fontan: { namn: 'Fontän', typ: 'dekor', tw: 2, th: 2, pris: 900, lvl: 5, trivsel: 8 },
  staty: { namn: 'Djurstaty', typ: 'dekor', tw: 1, th: 1, pris: 400, lvl: 6, trivsel: 5 },
  blomsterbage: { namn: 'Rosenbåge', typ: 'dekor', tw: 1, th: 1, pris: 250, lvl: 9, trivsel: 4 },
  // Dekorpaketet (köp, p8): kostar mynt som annan dekor men går att bygga först när paketet är köpt
  ljusslinga: { namn: 'Ljusslinga', typ: 'dekor', tw: 2, th: 1, pris: 300, lvl: 1, trivsel: 6, kop: 'dekorpaket' },
  karusellhast: { namn: 'Karusellhäst', typ: 'dekor', tw: 1, th: 1, pris: 300, lvl: 1, trivsel: 6, kop: 'dekorpaket' },
  ballongbage: { namn: 'Ballongbåge', typ: 'dekor', tw: 2, th: 1, pris: 300, lvl: 1, trivsel: 6, kop: 'dekorpaket' },
  isskulptur: { namn: 'Isskulptur', typ: 'dekor', tw: 1, th: 1, pris: 300, lvl: 1, trivsel: 6, kop: 'dekorpaket' },
  solros: { namn: 'Solros', typ: 'dekor', tw: 1, th: 1, pris: 300, lvl: 1, trivsel: 6, kop: 'dekorpaket' },
  vindsnurra: { namn: 'Vindsnurra', typ: 'dekor', tw: 1, th: 1, pris: 300, lvl: 1, trivsel: 6, kop: 'dekorpaket' },
  // guldstatyerna: belöningen för en hel samling i Djurboken (samling.js), gratis och en av varje
  guld_sma: { namn: 'Guldstaty', typ: 'dekor', tw: 2, th: 1, pris: 0, lvl: 1, trivsel: 8, unik: true, belo: 'sma' },
  guld_hov: { namn: 'Guldstaty', typ: 'dekor', tw: 2, th: 1, pris: 0, lvl: 1, trivsel: 8, unik: true, belo: 'hov' },
  guld_bjorn: { namn: 'Guldstaty', typ: 'dekor', tw: 2, th: 1, pris: 0, lvl: 1, trivsel: 8, unik: true, belo: 'bjorn' },
  guld_rov: { namn: 'Guldstaty', typ: 'dekor', tw: 2, th: 1, pris: 0, lvl: 1, trivsel: 8, unik: true, belo: 'rov' },
  guld_apa: { namn: 'Guldstaty', typ: 'dekor', tw: 2, th: 1, pris: 0, lvl: 1, trivsel: 8, unik: true, belo: 'apa' },
  guld_hav: { namn: 'Guldstaty', typ: 'dekor', tw: 2, th: 1, pris: 0, lvl: 1, trivsel: 8, unik: true, belo: 'hav' },
  julgran: { namn: 'Julgran', typ: 'dekor', tw: 1, th: 1, pris: 0, lvl: 1, trivsel: 6, unik: true, vinst: 'vinter' },
  guld_agg: { namn: 'Guldstaty', typ: 'dekor', tw: 2, th: 1, pris: 0, lvl: 1, trivsel: 8, unik: true, belo: 'agg' },
};
// vilken dekor som passar i vilken mark (djuren trivs bättre med den)
export const PASSAR = {
  ang: ['trad', 'buske', 'sten', 'stock', 'blommor'],
  damm: ['sten', 'stock', 'buske'],
  savann: ['termitstack', 'sten', 'trad'],
  skog: ['gran', 'trad', 'stock', 'bambu', 'buske'],
  is: ['isflak', 'sten', 'gran'],
  djungel: ['palm', 'bambu', 'stock', 'buske'],
};
export const MENY_BYGG = {
  kiosk: ['glasskiosk', 'dryckkiosk', 'korvkiosk', 'popcornkiosk', 'souvenir', 'akvarium', 'karusell', 'klapphage', 'zootag'],
  tjanst: ['soptunna', 'bank', 'toalett', 'lampa', 'ljudtorn', 'klackeri'],
  dekor: ['trad', 'buske', 'blommor', 'sten', 'stock', 'gran', 'bambu', 'termitstack', 'isflak', 'palm', 'fontan', 'staty', 'blomsterbage', 'ljusslinga', 'karusellhast', 'ballongbage', 'isskulptur', 'solros', 'vindsnurra', 'julgran', 'guld_sma', 'guld_hov', 'guld_bjorn', 'guld_rov', 'guld_apa', 'guld_hav', 'guld_agg'],
};

export const PRIS = { gang: 5, staket: 10, mark: 4, riv: 0.5 };

// Nivåbanan: xp som krävs för nivå n (n ≥ 2) och vad varje nivå låser upp (räknas fram ur arter, marker och byggen).
export const MAXLVL = 20;
// Kravet är en tabell sedan balansen 22 dec: nivå 2 och 3 som förut, sedan ungefär en nivå om dagen och nivå 20 efter tre veckor.
export const xpFor0 = (n) => Math.round(30 * Math.pow(n - 1, 1.75));      // kurvan till och med 1.0.31 (bara för gamla sparfiler)
const XP = [0, 0, 30, 101, 233, 480, 900, 1800, 3100, 4600, 6200, 7600, 9000, 10700, 12400, 14500, 17600, 20700, 25500, 34000, 45000];
// nivå 20 (kasuaren, 1.0.35): 56 000 för nya parker, 45 000 för dem som startade förut (save.xpv 2)
export const satXp20 = (gammal) => { XP[20] = gammal ? 45000 : 56000; };
export const xpFor = (n) => XP[Math.max(0, Math.min(MAXLVL, n))];
export function upplast(n) {
  const ut = [];
  for (const [k, m] of Object.entries(MARK)) if (m.lvl === n && n > 1) ut.push({ typ: 'mark', id: k });
  for (const a of ARTER) if (a.lvl === n) ut.push({ typ: 'art', id: a.id });
  for (const [k, b] of Object.entries(BYGG)) if (b.lvl === n && n > 1) ut.push({ typ: 'bygg', id: k });
  if (n === 5) ut.push({ typ: 'klack', id: 'plats' });
  if (n === 10) ut.push({ typ: 'klack', id: 'plats' });
  if (n === 15) ut.push({ typ: 'klack', id: 'plats' });
  return ut;
}
export const klackPlatser = (lvl, extra = 0) => 2 + (lvl >= 5) + (lvl >= 10) + (lvl >= 15) + extra;

// biljettpriset vid grinden
export const biljett = (lvl) => 8 + lvl * 2;

// Dagliga uppdrag (tre om dagen, ur den här listan): typ, mål, belöning
export const UPPDRAG = [
  { typ: 'besok', namn: 'Ta emot {0} besökare', mal: [30, 60, 120], kr: [150, 300, 600] },
  { typ: 'rop', namn: 'Spela {0} lockrop', mal: [1, 2, 3], kr: [120, 220, 350] },
  { typ: 'skrap', namn: 'Plocka {0} skräp', mal: [3, 6, 10], kr: [80, 160, 260] },
  { typ: 'salj', namn: 'Sälj {0} saker i kioskerna', mal: [20, 50, 100], kr: [150, 300, 600] },
  { typ: 'bygg', namn: 'Bygg {0} saker', mal: [3, 6, 10], kr: [100, 200, 320] },
  { typ: 'klack', namn: 'Kläck {0} ägg', mal: [1, 2, 3], kr: [150, 300, 450] },
  { typ: 'glad', namn: 'Ha {0} inhägnader med glada djur', mal: [2, 3, 5], kr: [150, 260, 420] },
];
