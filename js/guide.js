// Guiden första gången (grundregel 1 och 1c): sex korta steg där spelaren själv trycker på de riktiga knapparna.
// Pekar ett steg på en knapp tonas resten av skärmen ned, knappen lyser och bara den (och «Hoppa över») går att
// trycka på. Ingen «Nästa» på knappstegen. Guiden går att hoppa över och att öppna igen från Inställningar.
//   1 gang   «Tryck på Gång»                             (knappen Gång i byggraden)
//   2 dra    «Dra en gång från entrén»                   (pil på entrén, kartan är fri)
//   3 inh    «Tryck på Inhägnad och välj Äng»            (knappen Inhägnad, sedan Äng i paletten)
//   4 rita   «Dra en rektangel bredvid gången»           (kartan är fri)
//   5 satt   «Två kaniner väntar – sätt in dem»          (knappen «djur väntar», sedan inhägnaden)
//   6 rop    «Däggdjur lockas med ljud: tryck på Lockrop» (knappen Lockrop)
import { ui, C, text, nine, button, para, paraH, pil } from './ui.js';
import { spr, blit } from './gfx.js';
import { t } from './i18n.js';
import { save, persist } from './state.js';

const STEG = ['gang', 'dra', 'inh', 'rita', 'satt', 'rop'];
const TEXT = {
  gang: 'Välkommen till ditt zoo! Börja med en gång. Tryck på Gång.',
  dra: 'Dra med fingret från entrén och upp i parken. Besökarna går bara på gångar.',
  inh: 'Nu en inhägnad. Tryck på Inhägnad och välj Äng.',
  inh2: 'Välj Äng – kaninerna vill ha gräs.',
  rita: 'Dra en rektangel bredvid gången, minst 4 × 4 rutor. Staketet kommer av sig självt.',
  satt: 'Två kaniner väntar! Tryck på knappen och sedan på inhägnaden.',
  satt2: 'Tryck på inhägnaden för att släppa in kaninerna.',
  rop: 'Däggdjur kommer inte ur ägg – de lockas hit med ljud. Tryck på Lockrop.',
};
// vad som klarar varje steg (guideDone-signalerna från spelet)
const KLARAR = { gang: ['bygg:gang'], dra: ['gang'], inh: ['mark'], rita: ['inh'], satt: ['satt'], rop: ['meny:ljudtorn'] };

export const guide = {
  aktiv() { const T = save.tut || {}; if (T.skip) return null; return STEG.find((s) => !T[s]) || null; },
  // en händelse från spelet: klarar den det aktuella steget?
  signal(h) {
    const s = guide.aktiv(); if (!s) return;
    if (KLARAR[s].includes(h)) guide.klar(s);
  },
  klar(s) {
    const T = (save.tut ||= {}); if (T[s]) return; T[s] = 1; persist();
    try { window.stats8?.h('guide_' + s); } catch { /* ok */ }
    if (!guide.aktiv()) { try { window.stats8?.h('intro_klar'); } catch { /* ok */ } }
  },
  hoppa() { save.tut = { ...(save.tut || {}), skip: 1 }; persist(); try { window.stats8?.h('guide_hoppad'); } catch { /* ok */ } },
  omstart() { save.tut = {}; persist(); },
  // ritas ovanpå HUD:en men under rutorna som guiden själv inte pekar in i
  rita(g, L, G, mal) {
    const s = guide.aktiv();
    if (!s) return;
    const oppen = G.menus.oppen;
    // vilken text och vilket mål (en knapp → nedtonat, eller en plats på kartan → fritt)
    let key = s, knapp = null, plats = null;
    if (s === 'gang') knapp = L.rad_gang;
    else if (s === 'dra') { if (mal.verktyg !== 'gang') { key = 'gang'; knapp = L.rad_gang; } else plats = mal.grind; }
    else if (s === 'inh') { if (oppen === 'bygg:inh') { key = 'inh2'; knapp = L.palett0; } else if (!oppen) knapp = L.rad_inh; else return; }
    else if (s === 'rita') { if (mal.verktyg !== 'inh') { key = 'inh'; knapp = oppen === 'bygg:inh' ? L.palett0 : L.rad_inh; } else plats = null; }
    else if (s === 'satt') {
      if (!save.vantar.length) { guide.klar('satt'); return; }
      if (mal.verktyg === 'satt') { key = 'satt2'; plats = mal.inh; }
      else if (oppen === 'vantar') { key = 'satt2'; knapp = L.vantar0; }
      else if (!oppen) knapp = L.vantar;
      else return;
    } else if (s === 'rop') { if (oppen) return; knapp = L.ljudtorn; }
    if (oppen && oppen !== 'bygg:inh' && oppen !== 'vantar') return;
    if (knapp === undefined || (knapp === null && (s === 'gang' || s === 'rop'))) return;
    // nedtoning med ett hål runt knappen; fyra spärrar runt hålet så att bara knappen går att trycka på
    if (knapp) {
      const [x, y, w, h] = knapp, p = 3, hx = x - p, hy = y - p, hw = w + 2 * p, hh = h + 2 * p;
      g.fillStyle = 'rgba(42,28,30,0.55)';
      const top = -Math.ceil((ui.OY || 0) / ui.S) - 2, bot = ui.H + 80;
      g.fillRect(0, top, ui.W, hy - top); g.fillRect(0, hy + hh, ui.W, bot - hy - hh); g.fillRect(0, hy, hx, hh); g.fillRect(hx + hw, hy, ui.W - hx - hw, hh);
      ui.block(0, 0, ui.W, hy); ui.block(0, hy + hh, ui.W, ui.H - hy - hh); ui.block(0, hy, hx, hh); ui.block(hx + hw, hy, ui.W - hx - hw, hh);
      // knappen lyser
      const a = 0.5 + 0.5 * Math.abs(Math.sin(ui.t * 4));
      g.fillStyle = `rgba(246,208,80,${a})`;
      g.fillRect(hx, hy, hw, 2); g.fillRect(hx, hy + hh - 2, hw, 2); g.fillRect(hx, hy, 2, hh); g.fillRect(hx + hw - 2, hy, 2, hh);
    }
    // bubblan: med skötaren, ovanför eller under målet
    const ty = knapp ? knapp[1] : plats ? plats[1] : ui.H / 2;
    const w = Math.min(ui.W - 16, 250), str = t(TEXT[key]), ph = Math.max(34, paraH(str, w - 40, 'med') + 26), x = Math.round((ui.W - w) / 2);
    const y = ty > ui.H * 0.5 ? Math.max(48, Math.round(ty - ph - 34)) : Math.min(ui.H - ph - 40, Math.round(ty + (knapp ? knapp[3] : 8) + 24));
    nine(g, 'bubbla', x, y, w, ph);
    ui.block(x, y, w, ph);
    const sk = spr('folk', 'skotare', 0);
    blit(g, sk, x + 6, y + 5);
    para(g, str, x + 26, y + 5, w - 34, { color: C.ink });
    button(g, x + w - 96, y + ph - 18, 90, 15, t('Hoppa över guiden'), () => guide.hoppa(), { color: 'gradde', font: 'small' });
    text(g, `${STEG.indexOf(s) + 1}/${STEG.length}`, x + 26, y + ph - 13, { font: 'small', color: C.grey });
    // pilen
    if (knapp) pil(g, knapp[0] + knapp[2] / 2, knapp[1] - 3);
    else if (plats) pil(g, plats[0], plats[1] - 6);
  },
};
