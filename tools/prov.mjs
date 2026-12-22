// Röktest: node tools/prov.mjs [namn] [--bred] [--lang=xx] [--steg]
// Startar servern, öppnar spelet som en iPhone (390×844, dpr 3), samlar konsolfel och tar bilder i shots/.
// --steg spelar guiden: Gång, dra gång, Inhägnad, Äng, dra rektangel, sätt in kaninerna, Lockrop.
import { stang } from './stang.mjs';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const arg = process.argv.slice(2);
const namn = arg.find((a) => !a.startsWith('--')) || 'prov';
const bred = arg.includes('--bred'), lang = (arg.find((a) => a.startsWith('--lang=')) || '').slice(7);
const PORT = 9000 + Math.floor(Math.random() * 900);   // egen port, så att flera prov kan köras samtidigt
const srv = await startServer(PORT);
const br = await chromium.launch();
const vp = bred ? { width: 1280, height: 800 } : { width: 390, height: 844 };
const ctx = await br.newContext({ viewport: vp, deviceScaleFactor: bred ? 1 : 3, hasTouch: !bred, locale: lang || 'sv-SE' });
const sida = await ctx.newPage();
// --gc: en låtsasplugin för Game Center (samma metoder som GameCenterPlugin.swift) som loggar vad spelet skickar
if (arg.includes('--gc')) await sida.addInitScript(() => { window.__gcLogg = []; const ok = (x) => { window.__gcLogg.push(x); return Promise.resolve({ ok: true }); }; window.__gcTest = { signIn: () => Promise.resolve({ inloggad: true }), show: () => ok('show'), submitScore: (o) => ok('lb ' + o.leaderboardId + '=' + o.score), reportAchievement: (o) => ok('ach ' + o.id) }; });
const fel = [];
sida.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fel.push(m.type() + ': ' + m.text()); });
sida.on('pageerror', (e) => fel.push('pageerror: ' + e.message));
sida.on('response', (r) => { if (r.status() >= 400) fel.push('http ' + r.status() + ' ' + r.url()); });
await sida.goto(`http://127.0.0.1:${PORT}/?safe${arg.includes('--dekor') ? '&testkop=1' : ''}`);
await sida.waitForFunction(() => window.__pz?.ready, null, { timeout: 15000 }).catch(() => fel.push('inte redo'));
await sida.waitForTimeout(800);
const bild = (n) => sida.screenshot({ path: `shots/${namn}-${n}.png` });
await bild('1');

// tryck i UI-koordinater
const tryck = async (x, y) => {
  const p = await sida.evaluate(([x, y]) => { const u = window.__pz.ui; return [(x * u.S) / devicePixelRatio, (y * u.S + u.OY) / devicePixelRatio]; }, [x, y]);
  await sida.mouse.click(p[0], p[1]);
  await sida.waitForTimeout(250);
};
const mitt = async (k) => { const r = await sida.evaluate((k) => { const L = window.__pz.L; return L?.[k]; }, k); if (!r) throw new Error('saknar knapp ' + k); return [r[0] + r[2] / 2, r[1] + r[3] / 2]; };
const ruta = async (tx, ty) => sida.evaluate(([tx, ty]) => { const { cam, ui } = window.__pz; const dx = (tx * 16 + 8 - cam.x) * cam.z, dy = (ty * 16 + 8 - cam.y) * cam.z; return [dx / devicePixelRatio, dy / devicePixelRatio]; }, [tx, ty]);
const dra = async (a, b) => {
  const p = await ruta(...a), q = await ruta(...b);
  await sida.mouse.move(p[0], p[1]); await sida.mouse.down();
  for (let i = 1; i <= 10; i++) await sida.mouse.move(p[0] + ((q[0] - p[0]) * i) / 10, p[1] + ((q[1] - p[1]) * i) / 10);
  await sida.mouse.up(); await sida.waitForTimeout(250);
};
const steg = () => sida.evaluate(() => window.__pz.guide.aktiv());

if (arg.includes('--steg')) {
  const logg = [];
  logg.push('start: ' + await steg());
  await tryck(...await mitt('rad_gang')); logg.push('efter Gång: ' + await steg());
  await dra([19, 25], [19, 15]); await dra([19, 18], [12, 18]); logg.push('efter dra: ' + await steg());
  await bild('2-gang');
  await tryck(...await mitt('rad_inh')); await bild('3-palett');
  await tryck(...await mitt('palett0')); logg.push('efter Äng: ' + await steg());
  await dra([20, 13], [25, 18]); logg.push('efter rektangel: ' + await steg());
  await bild('4-inh');
  await tryck(...await mitt('vantar')); await bild('5-vantar');
  await tryck(...await mitt('vantar0'));
  const p = await ruta(22, 15); await sida.mouse.click(p[0], p[1]); await sida.waitForTimeout(300);
  logg.push('efter första kaninen: ' + await steg()); await bild('6a-satt3');
  if (await sida.evaluate(() => window.__pz.save.vantar.length)) {
    if (!(await sida.evaluate(() => window.__pz.L.vantar0))) await tryck(...await mitt('vantar'));
    await tryck(...await mitt('vantar0'));
  }
  const p2 = await ruta(21, 14); await sida.mouse.click(p2[0], p2[1]); await sida.waitForTimeout(300);
  logg.push('efter sätt in: ' + await steg());
  await bild('6-djur');
  await tryck(...await mitt('ljudtorn')); logg.push('efter Lockrop: ' + await steg());
  await bild('7-ljudtorn');
  // Ljudtornet: bygg-knappen, rutan guiden pekar på, familjen, fyra toner och Skicka
  if (await steg() === 'torn') {
    await tryck(...await mitt('byggTorn')); logg.push('efter Bygg tornet: ' + await steg() + ', verktyg ' + await sida.evaluate(() => window.__pz.verktyg.typ));
    await bild('8-tornplats');
    const tp = await sida.evaluate(() => window.__pz.G.tornPlats());
    const q = await ruta(tp[0], tp[1]); await sida.mouse.click(q[0], q[1]); await sida.waitForTimeout(400);
    logg.push('efter placering ' + tp + ': ' + await steg() + ', torn ' + await sida.evaluate(() => window.__pz.save.obj.filter((o) => o.typ === 'ljudtorn').length));
    await bild('9-oppna');
    if (!(await sida.evaluate(() => window.__pz.G.menus.oppen))) await tryck(...await mitt('ljudtorn'));
    await bild('10-fam');
    await tryck(...await mitt('fam_hov')); logg.push('efter Hovdjur: ' + await steg());
    const t0 = await mitt('tangent0'); const tw0 = await sida.evaluate(() => window.__pz.L.tangent0[2]);
    for (let i = 0; i < 4; i++) await tryck(t0[0] + i * (tw0 + 3), t0[1]);
    logg.push('efter toner: ' + await steg()); await bild('11-toner');
    await tryck(...await mitt('skicka')); await sida.waitForTimeout(600);
    logg.push('efter Skicka: ' + await steg() + ', meny ' + await sida.evaluate(() => window.__pz.G.menus.oppen) + ', väntar ' + await sida.evaluate(() => window.__pz.save.vantar.map((d) => d.art).join(',')));
    await bild('12-nyart');
  }
  logg.push('i hägnet ' + await sida.evaluate(() => window.__pz.save.inh.map((e) => e.djur.map((d) => d.art).join('+')).join(' | ')));
  logg.push('mynt ' + await sida.evaluate(() => window.__pz.save.kr) + ', inh ' + await sida.evaluate(() => window.__pz.save.inh.length) + ', djur ' + await sida.evaluate(() => window.__pz.rt.djur.length));
  console.log(logg.join('\n'));
}
if (arg.includes('--spela')) {
  const r = await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), rop = await import('/js/rop.js'), { save, persist } = await import('/js/state.js');
    const ut = [];
    save.tut = { skip: 1 };
    // gång från entrén upp och åt sidan
    for (let y = 25; y >= 12; y--) sim.laggGang(19, y);
    for (let x = 8; x <= 30; x++) sim.laggGang(x, 12);
    // äng för kaninerna, ljudtorn och glasskiosk vid gången
    const e = sim.byggInh(20, 14, 6, 6, 'ang'); ut.push('inh ' + !!e);
    for (const d of save.vantar.splice(0)) sim.sattDjur(e, d.art, d.fodd);
    ut.push('torn ' + !!sim.byggObj('ljudtorn', 16, 10));
    ut.push('kiosk ' + !!sim.byggObj('glasskiosk', 20, 10));
    ut.push('tunna ' + !!sim.byggObj('soptunna', 18, 13));
    ut.push('kr efter bygge ' + save.kr);
    // två lockrop med laddningen
    for (let i = 0; i < 2; i++) { const res = rop.skicka('sma', [0, 1, 2, 3], 'laddning'); ut.push('rop → ' + (res ? res.art + ' q' + res.q : 'null')); if (res) sim.nyttDjur(res.art, 'rop'); }
    ut.push('väntar ' + save.vantar.map((d) => d.art).join(','));
    // tio minuter
    let maxB = 0;
    for (let i = 0; i < 600 * 4; i++) { sim.tick(0.25); maxB = Math.max(maxB, sim.rt.besok.length); }
    ut.push('efter 10 min: kr ' + save.kr + ', nivå ' + save.lvl + ', xp ' + save.xp + ', besökare max ' + maxB + ', nu ' + sim.rt.besok.length + ', betyg ' + sim.rt.betyg + ', skräp ' + save.skrap.length + ', inkomst/min ' + Math.round(sim.inkomstPerMin()) + ', djur ' + sim.rt.djur.length + ', dag ' + JSON.stringify(save.dag));
    persist();
    return ut.join('\n');
  });
  console.log(r);
  await sida.waitForTimeout(500); await bild('spel');
}
if (arg.includes('--torn')) {
  // Ljudtornet: två försök (svaret i färgade rutor), skicka ropet → resultatet ovanpå tornet, Senare → tillbaka i tornet
  await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js');
    save.tut = { skip: 1 }; save.kr = 5000;
    for (let y = 25; y >= 12; y--) sim.laggGang(19, y);
    sim.byggObj('ljudtorn', 16, 10);
    window.__pz.G.menus.visa('ljudtorn');
  });
  await sida.waitForTimeout(300);
  await tryck(...await mitt('fam_sma'));
  const t0 = await mitt('tangent0'), tw0 = await sida.evaluate(() => window.__pz.L.tangent0[2]);
  const knapp = (i) => tryck(t0[0] + i * (tw0 + 3), t0[1]);
  for (const f of [[0, 1, 2, 3], [4, 3, 2, 1]]) {
    for (const i of f) await knapp(i);
    const pr = await sida.evaluate(() => { const L = window.__pz.L; return L.skicka; });
    await tryck(pr[0] + pr[2] / 4, pr[1] - 15); await sida.waitForTimeout(200);
  }
  console.log('rop ' + JSON.stringify(await sida.evaluate(() => window.__pz.G.menus.M.rop)));
  await knapp(0); await knapp(1); await bild('t1-svar');
  for (const i of [2, 3]) await knapp(i);
  await tryck(...await mitt('skicka')); await sida.waitForTimeout(500);
  console.log('efter Skicka: meny ' + await sida.evaluate(() => window.__pz.G.menus.oppen + ' stack ' + window.__pz.G.menus.M.stack.map((s) => s.oppen)));
  await bild('t2-resultat');
  const r = await mitt('senare');
  await tryck(r[0], r[1]); await sida.waitForTimeout(300);
  console.log('efter Senare: meny ' + await sida.evaluate(() => window.__pz.G.menus.oppen));
  await bild('t3-tillbaka');
  // Kläckeriet: ett färdigt ägg kläcks medan rutan är öppen → resultatet ovanpå
  await sida.evaluate(async () => {
    const sim = await import('/js/sim.js');
    window.__pz.G.menus.stang();
    const { save } = await import('/js/state.js'); save.lvl = Math.max(save.lvl, 5); save.kr += 5000;
    for (const [x, y] of [[20, 16], [21, 20], [14, 18], [22, 10]]) if (sim.byggObj('klackeri', x, y)) break;
    sim.laggAgg('flamingo', 'kop');
    const k = sim.klackeri(); k.platser[0].klar = Date.now() - 1;
    window.__pz.G.menus.visa('klackeri');
  });
  await sida.waitForTimeout(300); await bild('t4-klackeri');
  await sida.evaluate(async () => { const sim = await import('/js/sim.js'); sim.klack(0); });
  await sida.waitForTimeout(400);
  console.log('efter kläckning: meny ' + await sida.evaluate(() => window.__pz.G.menus.oppen + ' stack ' + window.__pz.G.menus.M.stack.map((s) => s.oppen)));
  await bild('t5-klackt');
}
if (arg.includes('--start')) {
  // startskärmen: tredje sessionen med ett första rop gjort → Startpaketet får INTE öppnas av sig självt; Butik har märket med tiden
  await sida.evaluate(async () => { const { save } = await import('/js/state.js'); save.sessions = 3; save.stat.rop = 1; window.__pz.G.goto('start'); });
  await sida.waitForTimeout(1500);
  console.log('meny på start: ' + await sida.evaluate(() => window.__pz.G.menus.oppen));
  await bild('s1-utan');
  await sida.evaluate(async () => { const { save } = await import('/js/state.js'); save.offered.starter = Date.now() - 3600e3; });
  await sida.waitForTimeout(600); await bild('s2-marke');
  // ny art i parken → erbjudandet en gång
  await sida.evaluate(async () => { const { save } = await import('/js/state.js'); save.offered.starter = 0; window.__pz.G.goto('spel'); window.__pz.G.efterNytt(true); });
  await sida.waitForTimeout(400);
  console.log('efter ny art: ' + await sida.evaluate(() => window.__pz.G.menus.oppen));
  await bild('s3-erbjudande');
}
if (arg.includes('--hud')) {
  // parkens knappar: en park utan kiosker → raden om betyget; Bygg väljer byggnaden; zoom; byggraden med text
  await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js');
    save.tut = { skip: 1 };
    for (let y = 25; y >= 12; y--) sim.laggGang(19, y);
    const e = sim.byggInh(20, 14, 6, 6, 'ang');
    for (const d of save.vantar.splice(0)) sim.sattDjur(e, d.art, d.fodd);
    for (let i = 0; i < 4 * 60 * 6; i++) sim.tick(0.25);
    window.__pz.G.menus.stang();
  });
  await sida.waitForTimeout(300); await sida.evaluate(() => window.__pz.G.menus.stang());
  await sida.waitForTimeout(500);
  console.log('betyg ' + await sida.evaluate(() => window.__pz.rt.betyg) + ', rad ' + JSON.stringify(await sida.evaluate(() => window.__pz.L.orsak)));
  await bild('h1-orsak');
  const z0 = await sida.evaluate(() => window.__pz.cam.z);
  const zr = await sida.evaluate(() => window.__pz.L.zoom); if (zr) await tryck(zr[0] + 10, zr[1] + 9);
  console.log('zoom ' + z0 + ' → ' + await sida.evaluate(() => window.__pz.cam.z));
  const o = await sida.evaluate(() => window.__pz.L.orsak); if (o) await tryck(o[0] + o[2] - 15, o[1] + 10);
  console.log('verktyg efter Bygg: ' + await sida.evaluate(() => window.__pz.verktyg.typ + ' ' + window.__pz.verktyg.obj));
  await bild('h2-bygg');
  await sida.evaluate(() => window.__pz.G.menus.visa('bygg', 'kiosk')); await sida.waitForTimeout(300); await bild('h3-palett');
}
if (arg.includes('--vag')) {
  // del 14: ett lyckat lockrop → när rutan stängs: ljudvågor från tornet och djuret går in genom grinden till «väntar»
  await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), { centrera } = await import('/js/game.js');
    save.tut = { skip: 1 }; save.kr = 5000;
    for (let y = 25; y >= 12; y--) sim.laggGang(19, y);
    sim.byggObj('ljudtorn', 17, 20);
    centrera(19, 20);
    save.vantar.push({ art: 'pingvin', fodd: Date.now() });
    window.__pz.rt.hand.onArt('pingvin', 'rop', true);
  });
  await sida.waitForTimeout(500);
  console.log('meny ' + await sida.evaluate(() => window.__pz.G.menus.oppen) + ', fx ' + await sida.evaluate(() => window.__pz.fx.map((f) => f.typ + ':' + f.t.toFixed(2))));
  await sida.evaluate(() => { window.__pz.frys = true; window.__pz.G.menus.stang(); });
  for (const [x, n] of [[0.3, 'a'], [0.8, 'b'], [1.5, 'c'], [2.1, 'd'], [2.6, 'e']]) { await sida.evaluate((x) => { for (const f of window.__pz.fx) f.t = x; }, x); await sida.waitForTimeout(150); await bild('v1' + n); }
  await sida.evaluate(() => { window.__pz.frys = false; }); await sida.waitForTimeout(3000);
  console.log('fx kvar ' + await sida.evaluate(() => window.__pz.fx.length));
}
if (arg.includes('--bygganim')) {
  // del 17: huset poppar upp med damm, staketet växer stolpe för stolpe, det rivna faller ihop i damm
  await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), { centrera } = await import('/js/game.js');
    save.tut = { skip: 1 }; save.kr = 20000; save.lvl = 6;
    for (let y = 25; y >= 12; y--) sim.laggGang(19, y);
    centrera(19, 18); window.__pz.G.menus.stang(); window.__pz.frys = true;
  });
  const satt = (x) => sida.evaluate((x) => { const { rt } = window.__pz; rt.fxT = x; }, x);
  await sida.evaluate(async () => { const sim = await import('/js/sim.js'); window.__pz.rt.fxT = 0; sim.byggObj('glasskiosk', 20, 16); sim.byggInh(13, 14, 5, 5, 'ang'); window.__pz.rt.fxT = 0; for (const f of window.__pz.fx) f.t = 0; });
  // fxNy töms i nästa ruta
  await sida.waitForTimeout(150);
  for (const [x, n] of [[0.1, 'a'], [0.25, 'b'], [0.4, 'c'], [0.7, 'd']]) { await satt(x); await sida.evaluate((x) => { for (const f of window.__pz.fx) f.t = x; }, x); await sida.waitForTimeout(150); await bild('b1' + n); }
  await satt(5); await sida.waitForTimeout(150);
  await sida.evaluate(async () => { const sim = await import('/js/sim.js'); sim.riv(20, 16); });
  await sida.waitForTimeout(150);
  for (const [x, n] of [[0.1, 'a'], [0.3, 'b'], [0.45, 'c']]) { await sida.evaluate((x) => { for (const f of window.__pz.fx) f.t = x; }, x); await sida.waitForTimeout(150); await bild('r1' + n); }
  await sida.evaluate(() => { window.__pz.frys = false; }); await sida.waitForTimeout(1200);
  console.log('fx kvar ' + await sida.evaluate(() => window.__pz.fx.length) + ', pop ' + await sida.evaluate(() => window.__pz.rt.popObj.size + '/' + window.__pz.rt.popInh.size));
}
if (arg.includes('--springin')) {
  // del 18: ett insatt djur kommer från gången, hoppar över staketet och springer in
  await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), { centrera } = await import('/js/game.js');
    save.tut = { skip: 1 }; save.kr = 20000;
    for (let y = 25; y >= 12; y--) sim.laggGang(19, y);
    const e = sim.byggInh(14, 14, 5, 5, 'ang'); centrera(17, 17); window.__pz.G.menus.stang();
    window.__pz.rt.fxT = 99;
    window.__pz.frys = true;
    sim.sattDjur(e, 'zebra');
    const a = window.__pz.rt.djur[window.__pz.rt.djur.length - 1]; window.__pz.testDjur = a;
  });
  for (const n of ['a', 'b', 'c', 'd', 'e']) {
    await sida.waitForTimeout(120); await bild('i1' + n);
    console.log(n + ' ' + await sida.evaluate(async () => { const a = window.__pz.testDjur; const r = [Math.round(a.x), Math.round(a.y), a.hopp || 0, !!a.in].join(','); const sim = await import('/js/sim.js'); for (let i = 0; i < 4; i++) sim.tick(0.05); return r; }));
  }
}
if (arg.includes('--unge')) {
  // del 19: en vuxen, en nyfödd unge (2/3 stor, hjärta) och en tio minuter gammal (växer)
  await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), { centrera } = await import('/js/game.js');
    save.tut = { skip: 1 }; save.kr = 20000;
    const e = sim.byggInh(14, 14, 5, 5, 'ang'); centrera(16, 16); window.__pz.G.menus.stang(); window.__pz.rt.fxT = 99;
    sim.sattDjur(e, 'zebra');
    for (const ald of [0, 600e3]) { const d = { art: 'zebra', fodd: Date.now() - ald, unge: 1 }; e.djur.push(d); }
    sim.byggDjur();
    const ds = window.__pz.rt.djur.filter((a) => a.e === e); ds.forEach((a, i) => { a.x = 15 * 16 + 8 + i * 22; a.y = 16 * 16 + 12; a.tx = null; a.vila = 999; a.flip = i === 1; });
  });
  await sida.waitForTimeout(400); await bild('u1');
  await sida.waitForTimeout(1200); await bild('u2');
}
if (arg.includes('--mynt')) {
  // del 20: mynt från kiosken och grinden flyger till räknaren, som räknar upp och studsar
  await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), { centrera } = await import('/js/game.js');
    save.tut = { skip: 1 }; save.kr = 1000;
    for (let y = 25; y >= 12; y--) sim.laggGang(19, y);
    sim.byggObj('glasskiosk', 20, 18); centrera(19, 20); window.__pz.G.menus.stang(); window.__pz.rt.fxT = 99;
  });
  await sida.waitForTimeout(800);
  await sida.evaluate(async () => {
    window.__pz.frys = true; const { rt } = window.__pz;
    rt.flygare.push({ x: 21 * 16, y: 18 * 16, kr: 6, t: 0 }, { x: 19.5 * 16, y: 26 * 16 - 6, kr: 12, t: 0 }); window.__pz.save.kr += 18;
  });
  await sida.waitForTimeout(150);
  for (const [x, n] of [[0.3, 'a'], [0.55, 'b'], [0.8, 'c'], [0.95, 'd']]) { await sida.evaluate((x) => { for (const f of window.__pz.fx) f.t = x; }, x); await sida.waitForTimeout(150); await bild('m1' + n); }
  await sida.evaluate((x) => { for (const f of window.__pz.fx) f.t = 5; }); await sida.waitForTimeout(150);
  await sida.evaluate(() => { window.__pz.rt.fxT = window.__pz.rt.myntStuds + 0.1; }); await sida.waitForTimeout(150); await bild('m1e');
  console.log('fx kvar ' + await sida.evaluate(() => window.__pz.fx.length) + ', kr ' + await sida.evaluate(() => window.__pz.save.kr));
}
if (arg.includes('--spar')) {
  // del 22: dagens djurspår i Ljudtornet, chansen med och utan spåret, och morgondagens notis
  const r = await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), rop = await import('/js/rop.js'), notis = await import('/js/notify.js');
    save.tut = { skip: 1 }; save.kr = 5000; save.lvl = 8;
    for (let y = 25; y >= 12; y--) sim.laggGang(19, y);
    sim.byggObj('ljudtorn', 16, 10);
    const sp = rop.dagensSpar(), annan = ['sma', 'hov', 'bjorn', 'rov', 'apa', 'hav'].find((f) => f !== sp && rop.familjOppen(f));
    window.__pz.G.menus.visa('ljudtorn'); window.__pz.G.menus.M.rop = { fam: annan, toner: [], forsok: [], spelar: 0 };
    const p = (f) => rop.odds(f, 0).map((o) => o.rar + ':' + (o.p * 100).toFixed(1)).join(' ');
    const imorgon = notis.plan().find((x) => x.id === 501);
    return { sp, annan, med: p(sp), imorgon: imorgon && imorgon.body + ' → ' + imorgon.open };
  });
  console.log(JSON.stringify(r));
  await sida.waitForTimeout(300); await bild('d1-annan');
  await sida.evaluate((sp) => { window.__pz.G.menus.M.rop.fam = sp; }, r.sp); await sida.waitForTimeout(300); await bild('d2-spar');
}
if (arg.includes('--samling')) {
  // del 23: Djurboken per samling, sista kaninfamiljens art → «Småfolket klart!», statyn i paletten och i parken, bonusen
  const r = await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), sam = await import('/js/samling.js'), { centrera } = await import('/js/game.js');
    save.tut = { skip: 1 }; save.kr = 5000; save.lvl = 6;
    for (let y = 25; y >= 12; y--) sim.laggGang(19, y);
    save.kand.kanin = 2; save.kand.surikat = 1; save.kand.get = 1; save.kand.zebra = 1;
    const fore = sam.samlarBonus();
    window.__pz.G.menus.stang(); window.__pz.G.menus.visa('djurbok');
    centrera(19, 18);
    return { fore, kanObj: sim.kanObj('guld_sma', 20, 16) };
  });
  console.log(JSON.stringify(r));
  await sida.waitForTimeout(400); await bild('g1-bok');
  await sida.evaluate(async () => { const sim = await import('/js/sim.js'); window.__pz.G.menus.stang(); sim.nyttDjur('kanguru', 'rop'); });
  await sida.waitForTimeout(500);
  await sida.evaluate(() => window.__pz.G.menus.stang()); await sida.waitForTimeout(600);
  console.log('meny ' + await sida.evaluate(() => window.__pz.G.menus.oppen));
  await sida.waitForTimeout(400); await bild('g2-klart');
  await tryck(...await mitt('placera')); await sida.waitForTimeout(200);
  const r2 = await sida.evaluate(async () => { const sim = await import('/js/sim.js'), sam = await import('/js/samling.js'); const o = sim.byggObj('guld_sma', 20, 16); window.__pz.G.menus.visa('bygg', 'dekor'); return { verktyg: window.__pz.verktyg.typ + ':' + window.__pz.verktyg.obj, byggd: !!o, bonus: sam.samlarBonus() }; });
  console.log(JSON.stringify(r2));
  await sida.waitForTimeout(800); await bild('g3-park');
  await sida.evaluate(() => { window.__pz.G.menus.M.scroll = 0; }); 
}
if (arg.includes('--vinter')) {
  // del 24: Vinterzoo (december): snö i parken, rutan med uppdragen och julgranen, isbjörnsveckan i Ljudtornet
  const r = await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), v = await import('/js/vinter.js'), rop = await import('/js/rop.js'), { centrera } = await import('/js/game.js');
    save.tut = { skip: 1 }; save.kr = 5000; save.lvl = 7;
    for (let y = 25; y >= 12; y--) sim.laggGang(19, y);
    sim.byggObj('ljudtorn', 16, 10); sim.byggObj('glasskiosk', 20, 16);
    window.__pz.rt.markAndrad = true; window.__pz.rt.fxT = 99;
    centrera(19, 18); window.__pz.G.menus.stang();
    const vi = v.vinter(); save.stat.besok = vi.bas.besok + 260; save.stat.rop = vi.bas.rop + 2;
    return { aktiv: v.vinterAktiv(), kvar: v.dagarKvar(), bjorn: rop.odds('bjorn', 0).map((o) => o.arter.map((a) => a.id).join('+') + ':' + (o.p * 100).toFixed(1)).join(' ') };
  });
  console.log(JSON.stringify(r));
  await sida.waitForTimeout(800); await bild('w1-park');
  await sida.evaluate(() => window.__pz.G.menus.visa('vinter')); await sida.waitForTimeout(300); await bild('w2-ruta');
  const r2 = await sida.evaluate(async () => { const { save } = await import('/js/state.js'), v = await import('/js/vinter.js'), sim = await import('/js/sim.js'); const vi = v.vinter(); vi.tagen = [true, true, true]; vi.gran = true; return sim.kanObj('julgran', 21, 20); });
  console.log('julgran: ' + r2);
  await sida.waitForTimeout(300); await bild('w3-gran');
  await sida.evaluate(async () => { const { save } = await import('/js/state.js'); window.__pz.G.menus.stang(); window.__pz.G.menus.visa('ljudtorn'); window.__pz.G.menus.M.rop = { fam: 'bjorn', toner: [], forsok: [], spelar: 0 }; });
  await sida.waitForTimeout(300); await bild('w4-torn');
}
if (arg.includes('--show')) {
  // del 25: matningsshowen – knappen i hägnet, under showen, resultatet
  await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js');
    save.tut = { skip: 1 }; save.kr = 5000; save.lvl = 4;
    const e = sim.byggInh(14, 14, 6, 6, 'savann'); sim.sattDjur(e, 'zebra'); sim.sattDjur(e, 'zebra');
    window.__pz.G.menus.stang(); window.__pz.G.menus.visa('inh', e); window.__pz.testE = e;
  });
  await sida.waitForTimeout(400); await bild('f1-hagn');
  await tryck(...await mitt('showKnapp')); await sida.waitForTimeout(300);
  console.log('meny ' + await sida.evaluate(() => window.__pz.G.menus.oppen));
  // två träffar (sätt t0 så att strecket står mitt i zonen), en miss
  const traffa = (ok) => sida.evaluate((ok) => { window.__pz.frys = true; const { ui, G } = window.__pz, S = G.menus.M.show; const mitt = 0.5 + Math.sin(S.n * 2.1) * 0.25, v = ok ? mitt : (mitt > 0.5 ? 0.05 : 0.95); S.t0 = ui.t - v / (0.75 + S.n * 0.12); }, ok);
  await traffa(true); await tryck(...await mitt('mata')); await sida.evaluate(() => { const { ui, G } = window.__pz; G.menus.M.show.mums = ui.t - 0.1; }); await sida.waitForTimeout(150); await bild('f2-traff'); await sida.evaluate(() => { const { ui, G } = window.__pz; G.menus.M.show.mums = ui.t - 0.35; }); await sida.waitForTimeout(150); await bild('f2b-hjarta');
  for (const ok of [true, false, true, true]) { await traffa(ok); await tryck(...await mitt('mata')); await sida.waitForTimeout(120); }
  await sida.evaluate(() => { window.__pz.frys = false; }); await sida.waitForTimeout(500); await bild('f3-slut');
  console.log(await sida.evaluate(() => { const S = window.__pz.G.menus.M.show; return 'träff ' + S.traff + ', kr ' + S.kr + ', matad ' + !!window.__pz.testE.matad; }));
  await tryck(...await mitt('showKlar')); await sida.evaluate(() => window.__pz.G.menus.visa('inh', window.__pz.testE)); await sida.waitForTimeout(300); await bild('f4-vila');
}
if (arg.includes('--zon')) {
  // del 26: zebra och giraff intill varandra → Savannen aktiv (vimplar, +½ stjärna); en ensam pingvin → tipset
  const r = await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), { centrera } = await import('/js/game.js');
    save.tut = { skip: 1 }; save.kr = 50000; save.lvl = 8;
    for (let y = 25; y >= 10; y--) sim.laggGang(19, y);
    const a = sim.byggInh(13, 12, 6, 5, 'savann'), b = sim.byggInh(13, 18, 6, 5, 'savann'), c = sim.byggInh(21, 12, 5, 5, 'is');
    sim.sattDjur(a, 'zebra'); sim.sattDjur(a, 'zebra'); sim.sattDjur(b, 'giraff'); sim.sattDjur(c, 'pingvin');
    for (let i = 0; i < 4; i++) sim.tick(0.5);
    centrera(18, 17); window.__pz.G.menus.stang(); window.__pz.rt.fxT = 99; window.__pz.testE = [a, c];
    const z = sim.raknaZoner(); return { aktiva: [...z.aktiva], n: z.av.size, betyg: sim.rt.betyg };
  });
  console.log(JSON.stringify(r));
  await sida.waitForTimeout(600); await bild('z1-park');
  await sida.evaluate(() => window.__pz.G.menus.visa('inh', window.__pz.testE[0])); await sida.waitForTimeout(300); await bild('z2-aktiv');
  await sida.evaluate(() => { window.__pz.G.menus.stang(); window.__pz.G.menus.visa('inh', window.__pz.testE[1]); }); await sida.waitForTimeout(300); await bild('z3-tips');
}
if (arg.includes('--havet')) {
  // del 27: sjölejon och delfin i hägn med damm, akvariet, havsfamiljens odds och pingvinshowen
  const r = await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), rop = await import('/js/rop.js'), { centrera } = await import('/js/game.js');
    save.tut = { skip: 1 }; save.kr = 90000; save.lvl = 16;
    for (let y = 25; y >= 8; y--) sim.laggGang(19, y);
    const a = sim.byggInh(12, 9, 7, 5, 'damm'), b = sim.byggInh(12, 15, 7, 6, 'damm');
    for (const x of ['sjolejon', 'sjolejon']) sim.sattDjur(a, x); for (const x of ['delfin', 'delfin']) sim.sattDjur(b, x);
    const ak = sim.byggObj('akvarium', 20, 13);
    centrera(19, 15); window.__pz.cam.z = 8; window.__pz.G.menus.stang(); window.__pz.rt.fxT = 99;
    return { ak: !!ak, hav: rop.odds('hav', 0).map((o) => o.arter.map((q) => q.id).join('+') + ':' + (o.p * 100).toFixed(0)).join(' ') };
  });
  console.log(JSON.stringify(r));
  await sida.waitForTimeout(1500); await bild('h1-park');
  await sida.evaluate(() => { window.__pz.G.menus.visa('djurbok'); }); await sida.waitForTimeout(300);
  await sida.evaluate(() => { window.__pz.G.menus.M.bokSel = 'delfin'; }); await sida.waitForTimeout(300); await bild('h2-delfin');
}
if (arg.includes('--besok')) {
  // del 28: en väns park (byggd här och packad) via /besok, Vänner → Besök, Gilla (+mynt) och Hem (vår park tillbaka)
  let uppladdad = null;
  await sida.route('**/park', async (r) => { uppladdad = JSON.parse(r.request().postData() || '{}').park?.length || 0; await r.fulfill({ json: { ok: true } }); });
  await sida.route('**/gilla', (r) => r.fulfill({ json: { ok: true, ny: true } }));
  const vanPark = await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), bs = await import('/js/besok.js');
    save.tut = { skip: 1 }; save.kr = 90000; save.lvl = 12;
    for (let y = 25; y >= 6; y--) sim.laggGang(19, y);
    for (let x = 8; x <= 30; x++) sim.laggGang(x, 14);
    const a = sim.byggInh(12, 8, 7, 6, 'savann'), b = sim.byggInh(21, 8, 7, 6, 'savann'), c = sim.byggInh(12, 15, 7, 6, 'damm'), d = sim.byggInh(21, 15, 6, 6, 'is');
    for (const x of ['zebra', 'zebra', 'zebra']) sim.sattDjur(a, x); sim.sattDjur(b, 'giraff'); sim.sattDjur(b, 'giraff');
    sim.sattDjur(c, 'sjolejon'); sim.sattDjur(c, 'sjolejon'); for (let i = 0; i < 4; i++) sim.sattDjur(d, 'pingvin');
    sim.byggObj('glasskiosk', 20, 12); sim.byggObj('bank', 18, 20);
    return bs.packa();
  });
  const hem = await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), bs = await import('/js/besok.js'), { V } = await import('/js/vanner.js');
    sim.nyPark(); sim.byggOcc(); save.kr = 1000; save.lvl = 3;
    sim.laggGang(19, 21); const e = sim.byggInh(14, 18, 5, 5, 'ang'); sim.sattDjur(e, 'kanin');
    sim.byggOcc(); sim.byggDjur();
    V.lista = [{ kod: 'ABC234', namn: { a: 3, v: 5, n: 42 }, inne: true, dagens: { h: 12, t: 310 } }, { kod: 'XYZ789', namn: { a: 1, v: 2, n: 7 }, inne: false, dagens: null }];
    window.__pz.parkTest = 1; await bs.laddaUpp();
    window.__pz.G.menus.visa('vanner');
    return { inh: save.inh.length, kr: save.kr };
  });
  await sida.route('**/besok', (r) => r.fulfill({ json: { ok: true, park: JSON.parse(vanPark), namn: { a: 3, v: 5, n: 42 }, gillat: false, t: Date.now() } }));
  await sida.waitForTimeout(400); await bild('b1-vanner');
  await tryck(...await mitt('besok0')); await sida.waitForTimeout(1500);
  const i1 = await sida.evaluate(() => ({ scen: window.__pz.G.scen, inh: window.__pz.save.inh.length, besok: window.__pz.rt.besok.length, lagrad: JSON.parse(localStorage.getItem('pixelzoo.save')).inh.length }));
  await bild('b2-besok');
  await sida.evaluate(() => window.__pz.G.besokGilla()); await sida.waitForTimeout(500);
  const i2 = await sida.evaluate(() => ({ kr: window.__pz.save.kr }));
  await bild('b3-gillat');
  await sida.evaluate(() => window.__pz.G.besokHem()); await sida.waitForTimeout(500);
  const i3 = await sida.evaluate(() => ({ scen: window.__pz.G.scen, inh: window.__pz.save.inh.length, lagrad: JSON.parse(localStorage.getItem('pixelzoo.save')).inh.length, kr: JSON.parse(localStorage.getItem('pixelzoo.save')).kr }));
  await bild('b4-hem');
  console.log(JSON.stringify({ vanPark: vanPark.length, uppladdad, hem, i1, i2, i3 }));
}
if (arg.includes('--noje')) {
  // del 29: karusell, klapphage och zootåget som kör på gångarna; besökarna åker och betalar
  const r = await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), { centrera } = await import('/js/game.js');
    save.tut = { skip: 1 }; save.kr = 90000; save.lvl = 20;
    for (let y = 25; y >= 8; y--) sim.laggGang(19, y);
    for (let x = 10; x <= 28; x++) { sim.laggGang(x, 8); sim.laggGang(x, 17); }
    for (let y = 8; y <= 17; y++) { sim.laggGang(10, y); sim.laggGang(28, y); }
    const k = sim.byggObj('karusell', 14, 14), h = sim.byggObj('klapphage', 21, 9), z = sim.byggObj('zootag', 20, 18);
    const e = sim.byggInh(11, 9, 6, 4, 'savann'); sim.sattDjur(e, 'zebra');
    for (let i = 0; i < 1500; i++) sim.tick(0.1);
    window.__pz.cam.z = 6; centrera(19, 13); window.__pz.G.menus.stang(); window.__pz.rt.fxT = 99;
    return { k: !!k, h: !!h, z: !!z, tag: !!sim.rt.tag, akt: sim.rt.besok.filter((v) => v.akt?.length).length, besok: sim.rt.besok.length, salt: save.stat.salt };
  });
  console.log(JSON.stringify(r));
  await sida.waitForTimeout(400); await bild('n1');
  await sida.waitForTimeout(700); await bild('n2');
  // närbild på tåget
  await sida.evaluate(async () => { const { rt, cam } = window.__pz, { centrera } = await import('/js/game.js'); cam.z = 12; centrera(rt.tag.x / 16, rt.tag.y / 16); centrera(rt.tag.x / 16, rt.tag.y / 16); window.__pz.frys = 1; });
  await sida.waitForTimeout(300);
  await sida.screenshot({ path: `shots/${namn}-n3.png`, clip: { x: 0, y: 200, width: 390, height: 450 } });
  await sida.evaluate(() => { window.__pz.frys = 0; window.__pz.G.menus.visa('bygg', 'kiosk'); }); await sida.waitForTimeout(400); await bild('n4-meny');
  await sida.mouse.move(195, 600); await sida.mouse.wheel(0, 900); await sida.waitForTimeout(400); await bild('n5-meny');
}
if (arg.includes('--gc')) {
  // del 30: Game Center – prestationerna och topplistorna som vakten skickar, och knappen i Meny
  await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js');
    save.tut = { skip: 1 }; save.lvl = 11; save.stat.besok = 1234;
    for (const a of ['kanin', 'get', 'zebra', 'pingvin', 'flamingo', 'lejon']) save.kand[a] = 1;
    sim.rt.betyg = 4.5;
  });
  await sida.waitForTimeout(7500);
  console.log(JSON.stringify(await sida.evaluate(() => window.__gcLogg)));
  await sida.evaluate(() => window.__pz.G.menus.visa('meny')); await sida.waitForTimeout(300); await bild('gc-meny');
}
if (arg.includes('--matning')) {
  // del 31: butikens källa, rop_tomt och klack går till stats8
  await sida.evaluate(async () => {
    window.__h = []; window.stats8.h = (n) => window.__h.push(n);
    const { save } = await import('/js/state.js');
    save.tut = { skip: 1 }; save.lvl = 6; save.rop.laddning = 1; save.rop.kort = 0; save.kr = 99999;
  });
  await tryck(...await mitt('mynt')); await sida.evaluate(() => window.__pz.G.menus.stang());
  // Ljudtornet: sista laddningen
  const torn = await sida.evaluate(async () => {
    const { save } = await import('/js/state.js');
    if (!save.obj.some((o) => o.typ === 'ljudtorn')) save.obj.push({ typ: 'ljudtorn', x: 30, y: 30, id: 9999 });
    window.__pz.G.menus.visa('ljudtorn'); return true;
  });
  await sida.waitForTimeout(300);
  for (let i = 0; i < 4; i++) await tryck(...await mitt('tangent0'));
  await tryck(...await mitt('skicka')); await sida.waitForTimeout(400);
  await sida.evaluate(() => window.__pz.G.menus.stang()); await sida.waitForTimeout(300);
  await sida.evaluate(() => window.__pz.G.menus.stang());
  await bild('matning-tomt');
  // Kläckeriet: ett klart ägg kläcks (klack), ett som väntar utan kort öppnar butiken (butik_oppnad:klack_nu)
  await sida.evaluate(async () => {
    const { save } = await import('/js/state.js');
    if (!save.obj.some((o) => o.typ === 'klackeri')) save.obj.push({ typ: 'klackeri', x: 34, y: 30, id: 9998, platser: [] });
    const k = save.obj.find((o) => o.typ === 'klackeri'); k.platser = [{ art: 'anka', klar: Date.now() - 1000 }];
    window.__pz.G.menus.visa('klackeri');
  });
  await sida.waitForTimeout(300); await tryck(...await mitt('klack0')); await sida.waitForTimeout(2200);
  await sida.evaluate(() => window.__pz.G.menus.stang());
  await sida.evaluate(async () => {
    const { save } = await import('/js/state.js');
    save.obj.find((o) => o.typ === 'klackeri').platser = [{ art: 'anka', klar: Date.now() + 600e3 }];
    window.__pz.G.menus.visa('klackeri');
  });
  await sida.waitForTimeout(300); await tryck(...await mitt('klackNu')); await sida.waitForTimeout(300);
  console.log(torn, JSON.stringify(await sida.evaluate(() => [window.__h, window.__pz.G.menus.oppen])));
}
if (arg.includes('--ladda')) {
  // del 32: tomt Ljudtorn → «Ladda nu»: med kort blir det en laddning, utan kort öppnas butiken med Lockropspaketet först
  await sida.evaluate(async () => {
    window.__h = []; window.stats8.h = (n) => window.__h.push(n);
    const { save } = await import('/js/state.js');
    save.tut = { skip: 1 }; save.lvl = 6; save.rop.laddning = 0; save.rop.t = Date.now(); save.rop.kort = 1; save.hoppat = 1;   // det gratis första hoppet är redan använt
    if (!save.obj.some((o) => o.typ === 'ljudtorn')) save.obj.push({ typ: 'ljudtorn', x: 30, y: 30, id: 9999 });
    window.__pz.G.menus.visa('ljudtorn');
  });
  await sida.waitForTimeout(300); await bild('ladda-kort');
  await tryck(...await mitt('skicka')); await sida.waitForTimeout(300);
  const efterKort = await sida.evaluate(async () => { const { save } = await import('/js/state.js'); return [save.rop.laddning, save.rop.kort]; });
  await bild('ladda-efter-kort');
  await sida.evaluate(async () => { const { save } = await import('/js/state.js'); save.rop.laddning = 0; });
  await sida.waitForTimeout(300); await bild('ladda-tomt');
  await tryck(...await mitt('skicka')); await sida.waitForTimeout(400); await bild('ladda-butik');
  console.log(JSON.stringify({ efterKort, h: await sida.evaluate(() => window.__h), oppen: await sida.evaluate(() => window.__pz.G.menus.oppen) }));
}
if (arg.includes('--dekor')) {
  // del 36: Dekorpaketet – paletten före köpet (butiksmärke), köpet, och de sex dekorerna byggda och på nära håll
  await sida.evaluate(async () => { const { save } = await import('/js/state.js'); save.tut = { skip: 1 }; save.lvl = 8; save.kr = 99999; window.__pz.G.menus.visa('bygg', 'dekor'); });
  await sida.waitForTimeout(300);
  await sida.evaluate(() => { const s = window.__pz.ui; }); await bild('dekor-palett');
  const r = await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'), shop = await import('/js/shop.js');
    const fore = sim.byggObj('solros', 22, 15);
    const k = await shop.buy('dekorpaket');
    const ut = [];
    for (const [typ, x, y] of [['ljusslinga', 21, 11], ['karusellhast', 24, 11], ['ballongbage', 19, 13], ['isskulptur', 26, 11], ['solros', 21, 13], ['vindsnurra', 23, 13]]) ut.push(typ + ':' + !!sim.byggObj(typ, x, y));
    window.__pz.G.menus.stang();
    const { cam, ui } = window.__pz; cam.z = Math.round(ui.S * 2); cam.x = 23.5 * 16 - ui.devW / 2 / cam.z; cam.y = 12.5 * 16 - ui.devH / 2 / cam.z;
    return { fore, k, ut };
  });
  await sida.waitForTimeout(2500); await bild('dekor-park');
  await sida.evaluate(() => window.__pz.G.menus.visa('butik')); await sida.waitForTimeout(400); await bild('dekor-butik');
  console.log(JSON.stringify(r));
}
if (arg.includes('--klack')) {
  // Kläckeriet med ett ägg som inte är klart: «Kläck nu» för ett kort → Ny art ovanpå i 3×; Djurboken och hägnet i 2×
  await sida.evaluate(async () => {
    const sim = await import('/js/sim.js'), { save } = await import('/js/state.js');
    save.tut = { skip: 1 }; save.lvl = 5; save.kr = 9000; save.rop.kort = 2;
    for (let y = 25; y >= 12; y--) sim.laggGang(19, y);
    for (const [x, y] of [[20, 16], [21, 20], [14, 18]]) if (sim.byggObj('klackeri', x, y)) break;
    sim.laggAgg('flamingo', 'kop'); sim.laggAgg('pingvin', 'kop');
    window.__pz.G.menus.stang(); window.__pz.G.menus.visa('klackeri');
  });
  await sida.waitForTimeout(400); await bild('k1-klackeri');
  await sida.evaluate(() => { window.__pz.frys = true; });
  await tryck(...await mitt('klackNu'));
  for (const [x, n] of [[0.1, 'a'], [0.4, 'b'], [0.65, 'c'], [0.9, 'd'], [1.1, 'e']]) { await sida.evaluate((x) => { const { ui, G } = window.__pz; G.menus.M.klAnim.t0 = ui.t - x; }, x); await sida.waitForTimeout(120); await bild('k1' + n); }
  await sida.evaluate(() => { window.__pz.frys = false; });
  await sida.waitForTimeout(1500);
  console.log('efter Kläck nu: ' + await sida.evaluate(() => window.__pz.G.menus.oppen + ', kort ' + window.__pz.save.rop.kort));
  await bild('k2-nyart');
  await sida.evaluate(() => { window.__pz.G.menus.stang(); window.__pz.G.menus.visa('djurbok'); }); await sida.waitForTimeout(300); await bild('k3-djurbok');
  await sida.evaluate(() => { window.__pz.G.menus.M.bokSel = 'flamingo'; }); await sida.waitForTimeout(300); await bild('k4-bokdetalj');
}
if (arg.includes('--butik')) {
  // butiken utan och med aktivt Startpaket
  await sida.evaluate(() => { window.__pz.save.tut = { skip: 1 }; window.__pz.G.menus.visa('butik'); }); await sida.waitForTimeout(300); await bild('b1-utan');
  await sida.evaluate(() => { window.__pz.save.offered.starter = Date.now() - 5 * 3600e3; }); await sida.waitForTimeout(300); await bild('b2-erbjudande');
}
if (arg.includes('--sma')) {
  // del 7: paletten (två rader, Byggd), vänkoden, listor som fortsätter
  await sida.evaluate(async () => { const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'); save.tut = { skip: 1 }; save.lvl = 6; save.kr = 9000; for (let y = 25; y >= 12; y--) sim.laggGang(19, y); sim.byggObj('ljudtorn', 16, 10); window.__pz.G.menus.stang(); });
  for (const k of ['tjanst', 'kiosk', 'dekor', 'inh']) { await sida.evaluate((k) => window.__pz.G.menus.visa('bygg', k), k); await sida.waitForTimeout(250); await bild('p-' + k); }
  await sida.evaluate(() => { window.__pz.G.menus.visa('vanner'); window.__pz.G.menus.M.kodIn = 'AB'; }); await sida.waitForTimeout(250); await bild('p-vankod');
  console.log('tangent ' + JSON.stringify(await sida.evaluate(() => window.__pz.L.tangentA)));
  await sida.evaluate(() => window.__pz.G.menus.visa('djurbok')); await sida.waitForTimeout(250); await bild('p-djurbok');
}
if (arg.includes('--ritfel')) {
  // del 8: för liten inhägnad → felet syns helt ovanför byggraden
  await sida.evaluate(async () => { const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'); save.tut = { skip: 1 }; for (let y = 25; y >= 12; y--) sim.laggGang(19, y); const { valjVerktyg } = await import('/js/game.js'); valjVerktyg('inh', { mark: 'ang' }); });
  await sida.waitForTimeout(200);
  await dra([21, 16], [22, 17]);
  console.log('fel: ' + await sida.evaluate(() => window.__pz.verktyg.fel));
  await bild('r1-fel');
}
if (arg.includes('--skrap')) {
  // del 10: första skräpet ger ett tips; tips försvinner efter första plockningen
  await sida.evaluate(async () => { const sim = await import('/js/sim.js'), { save } = await import('/js/state.js'); save.tut = { skip: 1 }; for (let y = 25; y >= 12; y--) sim.laggGang(19, y); save.skrap.push(sim.idx(19, 20), sim.idx(19, 21), sim.idx(19, 22)); });
  await sida.waitForTimeout(300);
  console.log('tips: ' + JSON.stringify(await sida.evaluate(() => window.__pz.L.orsak))); await bild('s1-tips');
  const q = await ruta(19, 20); await sida.mouse.click(q[0], q[1]); await sida.waitForTimeout(300);
  console.log('efter plock: ' + JSON.stringify(await sida.evaluate(() => [window.__pz.L.orsak, window.__pz.save.tips])));
}
if (arg.includes('--niva')) {
  // del 11+16: nivå upp med konfetti, studs och knapp till det nya
  await sida.evaluate(() => { window.__pz.save.tut = { skip: 1 }; window.__pz.save.lvl = 3; window.__pz.G.menus.visa('niva', 3); });
  await sida.waitForTimeout(150); await bild('n1-studs');
  await sida.waitForTimeout(1500); await bild('n2-klar');
  const r = await sida.evaluate(() => window.__pz.L.nivaVidare); console.log('vidare ' + JSON.stringify(r));
  if (r) await tryck(r[0] + r[2] / 2, r[1] + r[3] / 2);
  await sida.waitForTimeout(300);
  console.log('efter: ' + await sida.evaluate(() => (window.__pz.G.menus.oppen || '-') + ' ' + window.__pz.verktyg.typ + ' ' + window.__pz.verktyg.mark));
  await bild('n3-efter');
}
if (arg.includes('--menyer')) {
  for (const m of ['gava', 'butik', 'meny', 'installningar', 'sprak', 'djurbok', 'uppdrag', 'nivaer', 'klackeri', 'personal', 'vanner', 'fler', 'grind']) {
    await sida.evaluate((m) => window.__pz.G.menus.visa(m), m); await sida.waitForTimeout(350); await bild('m-' + m);
  }
  await sida.evaluate(() => window.__pz.G.menus.visa('nytt', { art: 'lejon', ny: true, kalla: 'rop' })); await sida.waitForTimeout(300); await bild('m-nytt');
  await sida.evaluate(() => window.__pz.G.menus.visa('niva', 3)); await sida.waitForTimeout(300); await bild('m-niva');
}
console.log(fel.length ? 'FEL:\n' + [...new Set(fel)].slice(0, 30).join('\n') : 'inga fel');
await stang(br, srv);
