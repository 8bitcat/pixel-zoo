// Köpen i appen: vilka produkter som finns och vad som är köpt (prisstegen i PLAN.md, G3).
// Det köpta sparas för sig (pixelzoo.kop), inte i sparfilen, så att «Börja om» aldrig tar bort ett köp.
// Inget köp låser något för gott: varje art går att få genom att spela, och köpen förkortar bara väntan.
import { save, persist } from './state.js';
export const KOP_KEY = 'pixelzoo.kop';

// usd = reservpriset som visas tills StoreKit har svarat (StoreKit visar spelarens egen valuta)
export const PRODUCTS = {
  allt: { once: true, usd: '9.99 USD', name: 'Allt', desc: 'Startpaketet, Guldbiljetten, Ljudtorn 2 (dubbelt så många lockrop) och en extra plats i kläckeriet', kortText: 'Startpaketet, Guldbiljetten, dubbla lockrop och en plats till i kläckeriet', icon: 'pokal', gives: ['starter', 'guldbiljett'], badge: 'Bäst värde' },
  starter: { once: true, usd: '1.99 USD', coins: 8000, kort: 3, guld: 1, name: 'Startpaketet', desc: '8 000 mynt, 3 lockropskort och ett guldkort (minst Sällsynt)', kortText: '8 000 mynt, 3 lockropskort, 1 guldkort', icon: 'gava', badge: 'Populärast' },
  guldbiljett: { once: true, usd: '3.99 USD', name: 'Guldbiljetten', desc: 'Dubbelt inträde från varje besökare, för alltid', kortText: 'Dubbelt inträde, för alltid', icon: 'guldbiljett' },
  ropspaket: { usd: '4.99 USD', kort: 10, guld: 1, name: 'Lockropspaketet', desc: '10 lockropskort och ett guldkort (minst Sällsynt). Oddsen visas i Ljudtornet.', kortText: '10 lockropskort och 1 guldkort. Oddsen står i Ljudtornet.', icon: 'kort' },
  dekorpaket: { once: true, usd: '1.99 USD', name: 'Dekorpaketet', desc: 'Sex dekorer som bara finns här: ljusslinga, karusellhäst, ballongbåge, isskulptur, solros och vindsnurra', kortText: 'Sex unika dekorer till parken', icon: 'dekor' },
  mynt1: { usd: '0.99 USD', coins: 3000, name: 'Myntpung', desc: '3 000 mynt', icon: 'mynt' },
  mynt3: { usd: '19.99 USD', coins: 90000, name: 'Myntvalvet', desc: '90 000 mynt', icon: 'mynt' },
};
export const ORDER = ['allt', 'starter', 'guldbiljett', 'ropspaket', 'dekorpaket', 'mynt1', 'mynt3'];
// butikens ordning: ett aktivt erbjudande först, sedan det spelaren oftast vill ha, mynten sist och det köpta längst ner
// brist = butiken öppnades från ett tomt Ljudtorn eller «Kläck nu» utan kort (p3): Lockropspaketet och Allt först
export function butiksOrdning(erbjudande, brist = false) {
  const bas = brist ? ['ropspaket', 'allt', ...(erbjudande ? ['starter', 'guldbiljett'] : ['guldbiljett', 'starter']), 'dekorpaket', 'mynt1', 'mynt3']
    : erbjudande ? ['starter', 'ropspaket', 'allt', 'guldbiljett', 'dekorpaket', 'mynt1', 'mynt3'] : ['ropspaket', 'allt', 'guldbiljett', 'starter', 'dekorpaket', 'mynt1', 'mynt3'];
  const agt = (k) => PRODUCTS[k].once && owns(k);
  return [...bas.filter((k) => !agt(k)), ...bas.filter(agt)];
}

function read() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = read();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ingen lagring */ } }
// «Allt» ger Startpaketet och Guldbiljetten också
export const owns = (k) => !!kop.own[k] || (k !== 'allt' && !!kop.own.allt && PRODUCTS.allt.gives.includes(k));

// ger köpet; → true om något nytt gavs
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (p.once) kop.own[k] = true;
  const ge = (q) => { if (q.coins) save.kr += q.coins; if (q.kort) save.rop.kort += q.kort; if (q.guld) save.rop.guld += q.guld; };
  ge(p);
  if (k === 'allt' && !kop.own.starter) ge(PRODUCTS.starter);
  persist(); persistKop();
  return true;
}
