# Ljud i Pixel Zoo: Wild Park

Allt ljud här är gjort med vår lokala AI på Carls dator: Stable Audio Open 1.0 för effekterna och ACE-Step v1 3.5B för
musiken. Inget är köpt, nedladdat eller molngenererat.

## Läget 2026-12-15: lånade reservljud

Filerna nedan är **tillfälligt lånade** ur våra andra spel, så att Pixel Zoo har AI-gjort ljud direkt. De byts när
Pixel Zoos egna ljud är klara. Varje källa är bevisat AI-gjord: spelet har `ai-ljud\ut-<spel>\val.json` (eller en egen
`audio/README.md`), och prompten står i `ai-ljud\gen_<spel>_sfx.py` / `gen_<spel>_musik.py`. Valen gjordes på filnamn,
prompt och längd, utan lyssning.

Mapparna följer `js/sound.js`: effekter i `sfx/<namn>.m4a`, musik i `music/<namn>.m4a` (AAC).

### Effekter (`sfx/`)

| Fil | Lånad från (spel, originalfil) | Prompten i korthet |
|---|---|---|
| klick | Puttering Pines `audio/sfx/klick.m4a` | single soft tap on a small wooden sign, dry woody click |
| oppna | Puttering Pines `audio/sfx/oppna.m4a` | small wooden trapdoor flipped open, soft woody clack, pine needles |
| stang | Puttering Pines `audio/sfx/stang.m4a` | small wooden lid set down softly on moss, muffled woody thud |
| mynt | School Tycoon `audio/sfx/mynt.m4a` | a few coins dropped onto a wooden desk, bright clinks |
| bygg | Frostline Angler `audio/sfx/bygg.m4a` | building a small wooden cabin, soft hammer knocks and a saw stroke |
| riv | School Tycoon `audio/sfx/riv.m4a` | short demolition, wooden boards falling, soft crash, cartoonish |
| belonning | Greenhouse Grid Logic `audio/sfx/gava.m4a` | short warm reward fanfare on kalimba and glockenspiel |
| nivaupp | Cafe Tycoon `audio/sfx/niva.m4a` | short happy level up fanfare, piano and glockenspiel, major chord |
| fel | Greenhouse Grid Logic `audio/sfx/fel.m4a` | soft muted wooden bonk, dull friendly knock |
| agg_spricker | Santa Surfer `audio/sfx/crumble.m4a` | crunchy cookie snapping and crumbling (närmaste träff för ett ägg som spricker) |
| agg_klackt | Puttering Pines `audio/sfx/mossa_glad.m4a` | one tiny cartoon creature making a cheerful short squeaky chirp |
| djur_kommer | Greenhouse Grid Logic `audio/sfx/rum.m4a` | soft warm fanfare, rising kalimba notes with happy songbirds chirping |
| rop | Kitebell Tower `audio/sfx/klocka.m4a` | one deep resonant bronze bell strike, long warm tail (Ljudtornet) |
| skrap | Pebblepond Curl `audio/sfx/svep.m4a` | brisk broom sweeping, rhythmic short scrubbing strokes |
| kop | Kitebell Tower `audio/sfx/kop.m4a` | small brass shop bell ringing twice and coins into a wooden bowl |

### Musik (`music/`)

| Fil | Lånad från (spel, originalfil) | Prompten i korthet |
|---|---|---|
| musik_meny | Puttering Pines `audio/music/meny.m4a` (`gen_pines_musik.py` meny, tagning 1) | warm cozy title theme, wooden flute melody, fingerpicked guitar, glockenspiel, hand percussion, G major, 92 bpm (53 s slinga) |
| musik_park | Puttering Pines `audio/music/bana.m4a` (`gen_pines_musik.py` bana, tagning 1) | calm relaxed recorder melody over strummed acoustic guitar, upright bass, light shaker, D major, 100 bpm (63 s slinga) |

### Saknas än

Inga lånade djurröster eller parkslinga: inget färdigt AI-ljud i våra spel passade (Tipsy Tug har en get, `get.m4a`, men
den är inte inlånad). Dessa kommer först med Pixel Zoos egna ljud: `djur_get`, `djur_anka`, `djur_lejon`,
`djur_elefant`, `djur_varg`, `djur_apa`, `djur_pingvin`, `djur_sal`, `djur_papegoja`, `djur_uggla`, `djur_kanin`,
`djur_zebra` och slingan `zoo_dag`. Tills dess får spelet syntljud eller tystnad för dem.

Storlek nu: ungefär 1,9 MB (musiken 1,7 MB).

## Pixel Zoos egna ljud (på väg)

Skripten ligger i `D:\GamesProjects\ai-ljud\`:

- `gen_pz_sfx.py`: 28 ljud × 3 tagningar med Stable Audio. Det är de 15 ovan, 12 djurröster (`djur_<art>`) och
  slingan `zoo_dag` (24 s).
- `gen_pz_musik.py`: `musik_meny` och `musik_park`, 2 tagningar var med ACE-Step.
- `pz_kedja.sh`: kör allt i tur och ordning på grafikkortet. Sist kör den `pz_valj.py auto`, som väljer bästa tagningen
  på mått och kodar till `sfx/` och `music/` här med samma namn. Då skrivs de lånade filerna över, och tabellen nedan
  fylls i. `pz_valj.py kontroll` mäter de färdiga filerna.
- Jobbet ligger i grafikkortets kö som **job-000139** (`gpu:52`, «Pixelzoo-ljud»). Det startades fristående med
  `pz_start.cmd job-000139` och väntar själv på sin tur. Loggen finns i `ai-ljud\ut-pz-kedja.log`.

Köra om (till exempel om jobbet avbrutits): färdiga tagningar hoppas över.

1. Ställ ett nytt jobb i kön: `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko gpu ...`
2. Starta `ai-ljud\pz_start.cmd <jobb>`.
3. Bara valet och kodningen, utan grafikkort: `venv-ace\Scripts\python.exe pz_valj.py auto` i `D:\GamesProjects\ai-ljud`.

<!-- pz_valj:start -->
Inga egna ljud kodade än (`pz_valj.py auto` fyller i den här tabellen).
<!-- pz_valj:slut -->
