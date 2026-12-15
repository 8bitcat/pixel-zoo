// Guiden första gången (grundregeln: 3–6 korta steg som pekar på de riktiga knapparna, går att hoppa över och att
// öppna igen från inställningarna). Inga i kiosken pratar i en bubbla och en pil pekar på knappen.
//   1 fiska   «Tryck på FISKA»                     (FISKA-knappen)
//   2 rulla   «Håll fingret för att rulla in»      (under första fisket, vid RULLA IN)
//   3 sax     «Borra ett hål och sätt ut en sax»   (första tomma platsen på isen)
//   4 journal «Arterna hamnar i journalen»         (journalen i HUD:en)
//   5 kiosk   «Sälj i kiosken»                     (kiosken på stranden)
import { ui, C, text, nine, button, para, paraH } from './ui.js';
import { draw } from './assets.js';
import { t } from './i18n.js';
import { save, persist } from './state.js';

const STEPS = ['fiska', 'rulla', 'sax', 'journal', 'kiosk'];
const TEXT = {
  fiska: 'Välkommen till morfars sjö! Tryck på FISKA för att sänka linan i ditt hål.',
  sax: 'Snyggt! Tryck på plusset för att borra ett hål och sätta ut en sax. Den fiskar medan du är borta.',
  journal: 'Varje ny art hamnar i journalen. Där ser du vilka som saknas i varje zon.',
  kiosk: 'Sälj fångsten i kiosken på stranden och köp bättre borr och bete.',
};
let time = 0;
export const guide = {
  current() { const T = save.tut || {}; if (T.skip) return null; return STEPS.find((s) => !T[s]) || null; },
  done(step) { const T = (save.tut ||= {}); if (T[step]) return; T[step] = 1; if (step === 'fiska') T.rulla = T.rulla || 0; persist(); if (!guide.current()) window.stats8?.h?.('intro_klar'); },
  skip() { save.tut = { ...(save.tut || {}), skip: 1 }; persist(); try { window.stats8?.h('guide_hoppad'); } catch { /* ok */ } },
  restart() { save.tut = {}; persist(); },
  // bubblan och pilen ovanpå sjön (bara när ingen ruta är öppen och man inte fiskar)
  draw(ctx, L, S, G) {
    time += 1 / 60;
    const step = guide.current();
    if (!step || step === 'rulla' || G.menus.open || S.fishing) return;
    if (step === 'journal' || step === 'kiosk') { if (!save.tut.sax) return; }
    let target;
    if (step === 'fiska') target = [40 + ((ui.W - 82) >> 1), L.BOT + 6];
    else if (step === 'sax') { const k = (save.holes[save.zone] || []).findIndex((q) => !q); if (k < 0) { guide.done('sax'); return; } target = [L.slots[k], L.holeY - 22]; }
    else if (step === 'journal') target = [109, L.top + 24];
    else target = [ui.W - 34, L.HZ - 48];
    const w = Math.min(ui.W - 12, 220), s = t(TEXT[step]), ph = paraH(s, w - 58) + 30, x = (ui.W - w) >> 1;
    const y = step === 'fiska' ? L.WATER + 30 : step === 'sax' ? L.WATER + 18 : L.WATER + 30;
    nine(ctx, 'bubble', x, y, w, ph);
    ui.block(x, y, w, ph);
    draw(ctx, step === 'kiosk' ? 'inga_happy' : step === 'sax' ? 'inga_wow' : 'inga_neutral', x + 5, y + 5) || (ctx.fillStyle = C.terra, ctx.fillRect(x + 6, y + 6, 36, 36));
    para(ctx, s, x + 48, y + 7, w - 56, { color: C.ink });
    button(ctx, x + w - 92, y + ph - 22, 86, 16, t('Hoppa över guiden'), () => guide.skip(), { color: 'cream', font: 'small' });
    arrow(ctx, target[0], target[1] - 2 - Math.round(Math.abs(Math.sin(time * 5)) * 4));
  },
  fightHint(ctx, L, bx, by, bw) {
    if (guide.current() !== 'rulla') return;
    const w = Math.min(ui.W - 12, 210), s = t('Håll fingret på skärmen för att rulla in. Släpp när nålen går mot det röda!'), ph = paraH(s, w - 16) + 12, x = (ui.W - w) >> 1, y = L.EDGE + 24;
    nine(ctx, 'bubble', x, y, w, ph);
    para(ctx, s, x + 8, y + 6, w - 16, { color: C.ink, align: 'center' });
    arrow(ctx, bx + bw / 2, by - 2 - Math.round(Math.abs(Math.sin(time * 5)) * 4));
  },
};
// en pil som pekar nedåt mot (x, y)
export function arrow(ctx, x, y) {
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = '#2a1c1e';
  for (let i = 0; i < 7; i++) ctx.fillRect(x - i - 1, y - i - 1, 2 * i + 3, 1);
  ctx.fillRect(x - 3, y - 16, 7, 9);
  ctx.fillStyle = '#f6d050';
  for (let i = 0; i < 5; i++) ctx.fillRect(x - i, y - i - 2, 2 * i + 1, 1);
  ctx.fillRect(x - 2, y - 15, 5, 8);
}
