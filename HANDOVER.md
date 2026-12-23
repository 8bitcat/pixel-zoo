# Pixel Zoo – överlämning (22 dec 2026, avslutad – väntar bara på Apple)

## Läget 23 dec: omritningen
- All grafik är omritad. Kontraktet för ritkoden står i `docs/ARK-KONTRAKT.md`, formmotorn i `js/art/form.js`.
- Före- och efterbilder: `node tools/omritning.mjs` (50 vyer). Butiksbilder: `tools/storebilder.mjs`. Game Center-bilder: `tools/gc-bilder.mjs`.
- Självuppdatering 1.0.33 är ute (grafiken 1.0.32 plus balansrundan). Version 1.2 (bygge 2) har samma innehåll, ny ikon och nya butiksbilder.
- 1.2 är inskickad till App Review 23 dec (inskick 5a229978) och går ut direkt efter godkännande.
- När 1.2 är godkänd: gör om bilderna i produktsidetestet (se BESLUT.md 23 dec) innan testet startas.
- Den gamla grafiken finns i git före 1.0.31.

**Nästa steg (23 dec, inget pågår):**
1. Vänta på Apples svar om 1.2 (5a229978) och Dekorpaketet (5fce0acb).
2. När 1.2 är godkänd: `node tools/storebilder.mjs --ppo`, sedan `asc-ppo skapa --om`, och först därefter startas produktsidetestet.
3. `C:\GamesProjects\_pz-fore` (kopia av gamla koden) kan tas bort när Carl har sagt ja.

Pixel Zoo är en djurpark i pixelstil. Spelaren bygger gångar och inhägnader och lockar djur med ljudrop från
Ljudtornet. Fåglar och kräldjur kläcks i Kläckeriet. App: io.eightbitcat.pixelzoo, ASC-id 6847596953.
Repot är D:\GamesProjects\pixel-zoo (junction till C:\GamesProjects\pixel-zoo) och på GitHub 8bitcat/pixel-zoo
(Pages: 8bitcat.github.io/pixel-zoo).

## Läget (22 dec 09:30)

- **App Store:** 1.0 och **1.1 är ute** (1.1 READY_FOR_DISTRIBUTION, med Game Center och In-App Event «Vinterzoo 2026»
  19–31 dec). Ingen appversion ligger i granskning, så självuppdateringar får släppas.
- **Dekorpaketet** (IAP `io.eightbitcat.pixelzoo.dekorpaket`, $1.99, 174 länder utan Kina) är **inskickat ensamt
  22 dec 09:11**: reviewSubmission **5fce0acb**, WAITING_FOR_REVIEW. Koden finns i självuppdateringen 1.0.29+, men
  1.1-binären byggdes före den. Köpets Review Notes ber därför granskaren starta om appen en gång innan Shop → Decor Pack.
- **PPO-testet «Parken full av djur först»** (074bdd8a) står som godkänt i inskicken men är **inte startat**.
- **Självuppdateringar (OTA):** senast **1.0.30 «Dino Zoo först i Fler spel»** (live på Pages). Nästa blir 1.0.31.
  version.json gäller alla byggen; en ändring som kräver nytt bygge får en egen manifestfil (version-1.2.json o.s.v.).
- **Rapporten:** alla 37 valda förslag är byggda (37/37): https://kingensdator.taildec823.ts.net/rapport/pixel-zoo/
- **App Store Connect:** 15 språk, texter och skärmbilder (iPhone 6,9", 6,5" och iPad 13"). Kina är av.
- **Servern** pixelzoo.8bitcat.io: vänner, dagens besökare, push, `/konfig` och `/asn`.

## Väntar på

- **Apple:** beskedet om dekorpaketet (5fce0acb). Inget annat väntar på Apple.
- Byggkön och grafikkortet: inget. Ingen vakt, loop eller bakgrundsprocess körs från den här sessionen.

## När sessionen väcks (nästa steg)

1. **Dekorpaketet godkänt:** inget mer att göra. Spelet visar paketet så fort App Store ger priset. Kolla gärna med
   `node app/tools/asc-iap.mjs lista` att det står APPROVED.
2. **Dekorpaketet avvisat:** läs beskedet (`node app/tools/asc-app.mjs inskick` och mejlet) och APPLE-FEL.md. Troligast
   är «hittar inte köpet»: gör då 1.2 med koden inbyggd (`asc-app.mjs nyversion`, bygg hemma med bygg.sh, `bygge`,
   `skicka`, som tar med köpet), följt av `asc-testflight.mjs --bundle io.eightbitcat.pixelzoo`.
3. **PPO 074bdd8a:** starta testet med `node app/tools/asc-ppo.mjs starta` (Carl tillfrågad 22 dec, inget svar än).
4. **Runt 30 dec:** läs dag 7-siffrorna och ta beslut om p9 Zoopasset (BESLUT.md).
5. Efter varje nytt bygge: `node app/tools/asc-testflight.mjs --bundle io.eightbitcat.pixelzoo` tills bygget står som
   IN_BETA_TESTING och Carl som ACCEPTED/INSTALLED.

## Öppna frågor

- Ska PPO-testet startas nu? (rekommenderat: ja, det är redan godkänt). Inga andra frågor till Carl. Inga Apple Ads.

## Verktyg

| Vad | Kommando |
|---|---|
| Självuppdatering | `timeout 110 node tools/slapp.mjs <ver> "<titel>"`, sedan push med 8bitcats token (nedan) och `curl https://8bitcat.github.io/pixel-zoo/version.json?x=$RANDOM` |
| Klart-notis | `node D:/GamesProjects/kontrolltorn/app/tools/klart.mjs --app 'Pixel Zoo' --typ fix --session <namn> --text '…'` |
| Provkörning | `node tools/prov.mjs --steg` (ska ge «efter Skicka: null, meny nytt, väntar get») och `--matning`, `--ladda`, `--dekor`, `--spela` |
| Bygge (via byggkön) | `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg …`, sedan `MSYS_NO_PATHCONV=1 node jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/pixel-zoo/ios-linux/bygg.sh pixelzoo <version> --bygge N` |
| ASC: läget och inskick | `node app/tools/asc-app.mjs koll\|info\|version\|bilder [--om] [--sprak …]\|granskning\|pris\|asn\|bygge\|skicka\|inskick` |
| Köpen | `node app/tools/asc-iap.mjs lista\|allt\|bild <fil>\|not "<text>" [köp]\|skicka <köp> [--torr]` (skicka = ett READY_TO_SUBMIT-köp ensamt till granskning) |
| Game Center | `node app/tools/asc-gamecenter.mjs … koppla <version>\|bild <vendorId> <locale>`; bilder med `node tools/gc-bilder.mjs` |
| In-App Event | `node app/tools/asc-event.mjs … lagg <id>` (lägger händelsen i versionens utkast); bilder med `node tools/event-bilder.mjs` |
| PPO | `node app/tools/asc-ppo.mjs skapa [--om]\|starta`; bilder med `node tools/storebilder.mjs --ppo` |
| Butiksbilder | `node tools/storebilder.mjs [--sprak en,sv] [--bara iphone69,iphone65,ipad] [--iap] [--ppo]` (parken byggs i `tools/park.mjs`) |
| Servern | `node tools/cf-deploy.mjs [--secrets]` |
| Översättningar | `node tools/i18n-ny.mjs <fil.json>` (en fil, inte JSON i kommandot) och `node tools/i18n-nycklar.mjs` (415 nycklar, 15 språk) |

## Fällor vi gick i

- **Push:** gh står ofta på carlpalsson (403 mot 8bitcat/pixel-zoo), och slapp.mjs stannar då efter commit och tagg.
  Pusha med 8bitcats token för just kommandot:
  `git -c credential.helper= -c credential.helper='!f(){ echo username=8bitcat; echo password=$(gh auth token --user 8bitcat); }; f' push` (och samma för taggen `origin vX.Y.Z`).
- **Git Bash skriver om /mnt/d-sökvägen** till bygg.sh. Sätt `MSYS_NO_PATHCONV=1` före `jobb.mjs kor`.
- **Byggköns vakt stoppar ett jobb efter 10 minuter utan utskrift.** Uppladdningens `tr` buffrade utskriften, så vakten
  dödade en uppladdning som redan hade lyckats. Rättat med `stdbuf -oL` i bygg.sh. En ny uppladdning av samma bygge ger
  90189 «Redundant Binary Upload», och då är det första bygget redan uppe. Planerad paus: `jobb.mjs puls <jobb> --vila <min>`.
- **PPO:** när en variants språk skapas kopierar Apple in produktsidans bilder. Kör `asc-ppo.mjs skapa --om` för att byta dem.
  Ett PPO-test skickas in för sig, aldrig tillsammans med en appversion.
- **`storebilder --iap`** skriver också om de engelska iphone65-bilderna. Återställ dem med `git checkout` efteråt.
- **ASC-nyckeln delas av många sessioner** och svarar ofta 429 eller 5xx. Verktygen väntar och försöker igen.
  Tornet kan pausa ASC-anropen («ASC-paus från tornet»).
- **Ljudet på iPhone:** Capacitors filserver svarar med status 0. sound.js godtar det sedan 1.0.1. 404 på djur_*.m4a
  och zoo_dag.m4a i provkörningen är väntat (reservljud spelas).
- **DNS-cachen** mindes «finns inte» för pixelzoo.8bitcat.io efter första driftsättningen. Slå upp via 1.1.1.1 vid behov.

## Bevis

En rad per del (30–37) med commit, OTA-version och inskicks-id står i BESLUT.md, och dekorpaketets inskick (5fce0acb,
commit dd11d42) har en egen rad den 22 dec. Taggarna v1.0.25–v1.0.30 finns i repot.
Rapporten och framstegen (37/37) finns i tornet: https://kingensdator.taildec823.ts.net/rapport/pixel-zoo/

Ingen egen bakgrundsprocess, vakt eller loop körs, och inget köjobb väntar i den här sessionen. Byggjobbet för 1.1 står som FAILED i kön (vakten, se ovan), men bygget är VALID och 1.1 är ute.
