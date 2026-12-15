// Frostline Angler – spelarnamnen. Ingen skriver sitt eget namn: servern hittar på ett namnnummer av vänkoden
// ({a: adjektiv 0–15, v: djur 0–6, n: 10–99}) och både servern (pushtexterna) och klienten (vänlistan) gör texten med
// ordlistorna här, t.ex. «Glada Abborren 42» / «Happy Perch 42». Filen har inga beroenden – den kopieras till klienten.
export const ADJ = {
  sv: ['Glada', 'Frusna', 'Sömniga', 'Flitiga', 'Modiga', 'Kloka', 'Busiga', 'Snälla', 'Pigga', 'Lugna', 'Nyfikna', 'Stolta', 'Mysiga', 'Kvicka', 'Tysta', 'Lyckliga'],
  en: ['Happy', 'Frosty', 'Sleepy', 'Busy', 'Brave', 'Wise', 'Cheeky', 'Kind', 'Perky', 'Calm', 'Curious', 'Proud', 'Cosy', 'Quick', 'Quiet', 'Lucky'],
};
export const VAXT = {
  sv: ['Abborren', 'Gäddan', 'Sälen', 'Lodjuret', 'Ugglan', 'Räven', 'Älgen'],
  en: ['Perch', 'Pike', 'Seal', 'Lynx', 'Owl', 'Fox', 'Moose'],
};

// namnnumret för en vänkod (FNV-1a över koden) – samma kod ger alltid samma namn
export function namnAvKod(kod) {
  let h = 2166136261;
  for (const c of String(kod)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return { a: h % 16, v: (h >>> 8) % 7, n: 10 + (h >>> 16) % 90 };
}

// texten för ett namnnummer på språket lang ('sv' | 'en')
export function namnText(namn, lang) {
  const l = lang === 'sv' ? 'sv' : 'en';
  const n = namn || {};
  return `${ADJ[l][n.a] || ADJ[l][0]} ${VAXT[l][n.v] || VAXT[l][0]} ${n.n || 10}`;
}
