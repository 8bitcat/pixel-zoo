# Grafikkontraktet för Pixel Zoo (ritas i kod, Drömgården-stilen)

> **Omritningen 22 dec 2026 gäller före texten nedan där de skiljer sig:**
> - Volymer ritas med formmotorn `js/art/form.js` (`Form`, `ramp`): ett ljus uppifrån vänster, 5 toner per material.
> - Djuren ligger i `djur1.js` och `djur2.js` (ram 8: 0 står, 1 blinkar, 2/6/3/7 går, 4 äter, 5 sover) med hjälp av
>   `djurkit.js`. Naturen (träd, buskar, is) ligger i `natur.js`, marken i `mark.js`, husen i `byggen.js`.
> - Ett motiv får vara bredare än `tw × 16`; renderaren centrerar det över fotavtrycket.
> - Folket är 18 × 25, fötterna på rad 23.
> - Provarket är `node tools/ark.mjs <modul> [skala] [id,id]` (utan webbläsare). Skärmbilder av hela spelet:
>   `node tools/omritning.mjs efter [scen,…]` (`MATT=375x667`, `SPRAK=de`).

Läs först `D:\GamesProjects\grafikstilar\dromgarden\README.md` och titta på bilderna i
`D:\GamesProjects\grafikstilar\dromgarden\bilder\` (särskilt `4-djur.png`, `6-byggnader.png`, `3-figurer.png`, `8-ui.png`).
Allt ritas med `window.ARK` från `js/kit.js` (palett `ARK.PAL`, `ARK.Pix`, `ARK.mix`, `ARK.mul`, `ARK.hash`).
Inga bildfiler, inga bildmodeller, inget köpt. Alla figurer och namn är egna – inga kända figurer eller märken.

## Formatet (gäller varje fil i `js/art/`)

En ES-modul som exporterar ett eller flera objekt med motiv:

```js
// js/art/djur-a.js
const A = window.ARK, PAL = A.PAL;
export const DJUR_A = {
  kanin: { w: 12, h: 11, ram: 6, rita(P, f) { /* rita ruta f i P (A.Pix(w, h)) */ } },
};
```

- `w`, `h` = storlek i bildpunkter. `ram` = antal rutor (standard 1). `rita(P, f)` ritar ruta `f` (0 … ram−1) i en tom
  `A.Pix(w, h)`. Renderaren kör sedan `P.kontur()` (sel-out) och gör en canvas. Rita alltså INTE konturen själv, och
  lämna **minst 1 bildpunkt tom kant runt motivet** (annars får kontur inte plats). Vill ett motiv ha egen kontur:
  sätt `ingenKontur: true`.
- Ljus uppifrån vänster, 3–5 toner per material ur paletten, platta ytor, 1–3 små detaljer (ögonglimt, rosa kind,
  reflex). Varmt: ingen svart, ingen kallgrå. Vitt = `#fff8ec`-rampen.
- **Markskuggan ritas av renderaren** (en ellips under fötterna). Rita den inte själv.
- 1 bildpunkt = 1 bildpunkt. Rita aldrig halva eller förstorade pixlar inne i ett motiv.
- Provarket: `node tools/ark.mjs <modul>` (t.ex. `djur-a`) → `shots/ark-<modul>.png` (×4 på gräs). Titta på bilden med
  Read, jämför med Drömgårdens bilder och rätta tills det håller samma kvalitet. Inga konsolfel.

## Djuren (`js/art/djur-a.js` → `DJUR_A`, `djur-b.js` → `DJUR_B`, `djur-c.js` → `DJUR_C`)

- Sett från sidan, i 3/4 uppifrån som korna och fåren i Drömgården, **vänt åt höger** (renderaren speglar åt vänster).
- Fötterna står på raden `h − 2` (sista raden `h − 1` är tom för konturen). Motivet centrerat i bredd.
- `ram: 6`: **0** står, **1** står (blinkar/svans/öra rör sig), **2** går A, **3** går B (benen växlar, kroppen
  guppar 1 bildpunkt), **4** äter (huvudet ned mot marken), **5** sover (ligger ned, ögonen stängda).
  Fåglar/fiskätare får gärna flaxa i 1; kräldjur kan krypa i 2–3.
- Arter som lägger ägg får också ett ägg i ett eget objekt `AGG_A`/`AGG_B`/`AGG_C`: `{ <art>: { w: 10, h: 12, ram: 2,
  rita } }`, ruta 0 helt, ruta 1 med en spricka. Äggets färg och prickar ska passa arten.

## Byggnader och dekor (`js/art/byggen.js` → `BYGGEN`)

- Varje motiv har dessutom `tw`, `th` = fotavtryck i rutor (1 ruta = 16 bildpunkter). `w` = `tw × 16` exakt.
  `h` ≥ `th × 16` (det som sticker upp ovanför fotavtrycket får vara högre). Renderaren ritar motivet så att dess
  nederkant ligger på fotavtryckets nederkant.
- Uppifrån-snett som husen i Drömgården: tak och framsida syns. Mark ritas INTE (motivet är genomskinligt runt om).
- `ram: 2` för motiv med liv (rök, vatten i fontänen, blinkande lampa, ljudvågor ur Ljudtornet), annars 1.

## Folk och ikoner (`js/art/folk.js` → `FOLK`, `js/art/ikoner.js` → `IKON`)

- Folk: `w: 14, h: 24`, `ram: 12` = riktning × 4 + ruta: riktning 0 ner (mot kameran), 1 upp (ryggen), 2 höger
  (renderaren speglar åt vänster). Rutorna: 0 står, 1 går A, 2 står, 3 går B. Fötterna på rad `h − 2`.
  Stort huvud (ca 1/3), 2 punkters ögon med glimt, rosa kind – som bonden i Drömgården men mindre.
- Ikoner: `w: 16, h: 16` (ram 1), ritas ×2 som i Drömgården `8-ui.png`, med sel-out. Läsbara på håll.
