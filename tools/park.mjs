// Den färdiga parken för butiksbilder och händelsebilder (tools/storebilder.mjs, tools/event-bilder.mjs).
// parken: gångar, nio inhägnader med djur och dekor, kiosker, Ljudtornet och Kläckeriet
// vinter = true (händelsebilderna): isbjörnar i stället för pingviner, en julgran och karusellen
// full = true (produktsidetestet): varje hägn fylls med fler djur av samma art
export async function byggPark(sida, vinter = false, full = false) {
  return sida.evaluate(async ([vinter, full]) => {
    const sim = await import('/js/sim.js'), { save, persist } = await import('/js/state.js');
    save.tut = { skip: 1 }; save.lvl = 16; save.kr = 9e6; save.sessions = 1;
    save.vantar = [];
    for (let y = 25; y >= 3; y--) sim.laggGang(19, y);
    for (let x = 2; x <= 37; x++) { sim.laggGang(x, 12); sim.laggGang(x, 20); }
    const inh = [
      [3, 4, 7, 8, 'savann', ['lejon', 'lejon', 'lejon'], ['termitstack', 'trad', 'sten']],
      [11, 4, 7, 8, 'skog', ['panda', 'panda'], ['bambu', 'bambu', 'gran', 'stock']],
      [21, 4, 7, 8, 'is', vinter ? ['isbjorn', 'isbjorn'] : ['pingvin', 'pingvin', 'pingvin', 'pingvin'], ['isflak', 'isflak', 'sten']],
      [29, 4, 8, 8, 'djungel', ['tiger', 'tiger'], ['palm', 'palm', 'bambu', 'buske']],
      [3, 14, 7, 6, 'ang', ['kanin', 'kanin', 'kanin', 'kanin'], ['trad', 'blommor', 'buske']],
      [11, 14, 7, 6, 'damm', ['flamingo', 'flamingo', 'flamingo'], ['sten', 'buske']],
      [21, 14, 8, 6, 'savann', ['giraff', 'giraff'], ['trad', 'termitstack']],
      [30, 14, 7, 6, 'skog', ['rodpanda', 'rodpanda'], ['gran', 'stock']],
    ];
    const ut = [];
    for (const [x, y, w, h, mark, djur, dekor] of inh) {
      const e = sim.byggInh(x, y, w, h, mark); if (!e) { ut.push('ingen inh ' + mark + ' ' + x); continue; }
      for (const a of djur) if (!sim.sattDjur(e, a)) ut.push('kunde inte sätta ' + a);
      if (full && ['pingvin', 'flamingo', 'kanin', 'lejon', 'giraff'].includes(djur[0])) for (let k = 0; k < 2; k++) if (!sim.kanSatta(e, djur[0])) sim.sattDjur(e, djur[0]);
      dekor.forEach((d, i) => { for (let k = 0; k < 12; k++) { const dx = x + 1 + ((i * 3 + k * 2) % (w - 2)), dy = y + 1 + ((i + k) % (h - 2)); if (sim.byggObj(d, dx, dy)) break; } });
    }
    const obj = [['ljudtorn', 16, 21], ['klackeri', 21, 21], ['glasskiosk', 25, 21], ['korvkiosk', 28, 21], ['dryckkiosk', 31, 21],
      ['fontan', 12, 21], ['souvenir', 8, 21], ['toalett', 34, 21], ['bank', 18, 13], ['bank', 20, 13], ['soptunna', 18, 11],
      ['soptunna', 20, 19], ['blommor', 17, 25], ['blommor', 21, 25], ['lampa', 18, 21], ['staty', 20, 22], ['popcornkiosk', 4, 21]];
    for (const [typ, x, y] of obj) if (!sim.byggObj(typ, x, y)) ut.push('kunde inte bygga ' + typ);
    if (vinter) { const v = await import('/js/vinter.js'); v.vinter().gran = true; }
    if (vinter) for (const [typ, lista] of [['julgran', [[18, 22], [20, 23], [17, 23], [22, 23]]], ['karusell', [[23, 22], [24, 22], [12, 22], [8, 22], [26, 23], [30, 22]]]]) {
      if (!lista.some(([x, y]) => sim.byggObj(typ, x, y))) ut.push('kunde inte bygga ' + typ);
    }
    for (let i = 0; i < 4 * 300; i++) sim.tick(0.25);
    save.kr = 48250; save.skrap = [];
    // en nivå 16-spelare har hittat de flesta vanliga arterna
    for (const a of ['kanin', 'get', 'anka', 'flamingo', 'alpacka', 'surikat', 'zebra', 'skoldpadda', 'kanguru', 'rodpanda', 'uggla', 'pingvin', 'giraff', 'varg', 'sal', 'krokodil', 'lemur', 'lejon', 'elefant', 'panda', 'tiger']) save.kand[a] ||= 1;
    persist();
    return ut.join(', ') || 'ok';
  }, [vinter, full]);
}
