// Djurbokens samlingar (s2): de sex ropfamiljerna och äggdjuren. Alla arter i en samling ger en guldstaty
// (gratis dekor, guld_<grupp>) och +5 % på alla intäkter per klar samling.
import { save } from './state.js';
import { ARTER, FAMILJ, FAMILJER } from './data.js';

export const GRUPPER = [...FAMILJER, 'agg'];
export const gruppAv = (a) => (a.via === 'agg' ? 'agg' : a.fam);
export const gruppArter = (g) => ARTER.filter((a) => gruppAv(a) === g);
export const gruppNamn = (g) => (g === 'agg' ? 'Äggdjuren' : FAMILJ[g].namn);
export const gruppIkon = (g) => (g === 'agg' ? 'flamingo' : FAMILJ[g].ikon);
export const antalKand = (g) => gruppArter(g).filter((a) => save.kand[a.id]).length;
// save.samlat: samlingar som var klara innan en ny art kom (state.js). Guldstatyn och bonusen tas aldrig tillbaka.
export const samlad = (g) => !!save.samlat?.[g] || antalKand(g) === gruppArter(g).length;
export const BONUS = 0.05;
export const samlarBonus = () => 1 + BONUS * GRUPPER.filter(samlad).length;
