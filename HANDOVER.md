# Pixel Zoo – överlämning (22 dec 2026 – dekorpaketet inskickat ensamt, väntar på Apple)

Pixel Zoo är en djurpark i pixelstil. Spelaren bygger gångar och inhägnader och lockar djur med ljudrop från
Ljudtornet. Fåglar och kräldjur kläcks i Kläckeriet. App: io.eightbitcat.pixelzoo, ASC-id 6847596953.
Repot är D:\GamesProjects\pixel-zoo (junction till C:\GamesProjects\pixel-zoo) och på GitHub 8bitcat/pixel-zoo
(Pages: 8bitcat.github.io/pixel-zoo).

## Läget

- **App Store:** 1.0 är ute. **1.1 bygge 1 är inskickad** (reviewSubmission 6e717387, AFTER_APPROVAL) med Game Center
  (12 prestationer, 3 topplistor) och In-App Event «Vinterzoo 2026» (19–31 dec). Bygget är VALID, IN_BETA_TESTING och
  Carl står som INSTALLED i TestFlight.
- **Självuppdateringar (OTA):** löpande numrerade, senast **1.0.29 «Dekorpaketet»**. Nästa blir 1.0.30. Manifestet
  version.json gäller alla byggen; en ändring som kräver nytt bygge ska få en egen manifestfil (version-1.1.json o.s.v.).
- **Rapporten:** Carls 37 valda förslag är byggda (framsteg 37/37). En rad per del står i BESLUT.md. Rapporten:
  https://kingensdator.taildec823.ts.net/rapport/pixel-zoo/
- **App Store Connect:** 15 språk, texter och skärmbilder (iPhone 6,9", 6,5" och iPad 13"). Kina är av.
- **Servern** pixelzoo.8bitcat.io: vänner, dagens besökare, push, `/konfig` och `/asn`. `node server/test.mjs` är godkänt.

## Att göra

1. **Apples besked om 1.1:** `node app/tools/asc-app.mjs inskick`. Vid avslag: läs mejlet och APPLE-FEL.md och rätta.
2. **PPO-testet «Parken full av djur först»** (50 %, variant «Full park först») är inskickat för sig (074bdd8a). När det är
   godkänt: `node app/tools/asc-ppo.mjs starta`.
3. **Dekorpaketet** (IAP `dekorpaket`, $1.99) är **inskickat ensamt 22 dec** (reviewSubmission 5fce0acb, WAITING_FOR_REVIEW).
   Koden kom med OTA 1.0.29; 1.1-binären byggdes före den, så granskaren måste starta om appen en gång – det står i
   köpets Review Notes. Kolla beskedet: `node app/tools/asc-app.mjs inskick`. Godkänt: inget mer att göra, spelet visar
   paketet så fort App Store ger priset. Avvisat: läs mejlet; troligast «hittar inte köpet» → bygg 1.2 med koden inbyggd
   och skicka köpet med versionen (`asc-app.mjs skicka` tar med det). Ett köp i granskning hindrar inte självuppdatering.
4. **p9 Zoopasset** väntar på dag 7-data (runt 30 dec), se BESLUT.md.
5. **Apple Search Ads** bara med Carls ja (ny kostnad).
6. Efter varje nytt bygge: `node app/tools/asc-testflight.mjs --bundle io.eightbitcat.pixelzoo` tills bygget står som
   IN_BETA_TESTING och Carl som ACCEPTED/INSTALLED.

## Verktyg

| Vad | Kommando |
|---|---|
| Självuppdatering | `timeout 110 node tools/slapp.mjs <ver> "<titel>"`, sedan push med 8bitcats token (nedan) och `curl https://8bitcat.github.io/pixel-zoo/version.json?x=$RANDOM` |
| Klart-notis | `node D:/GamesProjects/kontrolltorn/app/tools/klart.mjs --app 'Pixel Zoo' --typ fix --session <namn> --text '…'` |
| Provkörning | `node tools/prov.mjs --steg` (ska ge «efter Skicka: null, meny nytt, väntar get») och `--matning`, `--ladda`, `--dekor`, `--spela` |
| Bygge (via byggkön) | `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg …`, sedan `MSYS_NO_PATHCONV=1 node jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/pixel-zoo/ios-linux/bygg.sh pixelzoo <version> --bygge N` |
| ASC: läget och inskick | `node app/tools/asc-app.mjs koll\|info\|version\|bilder [--om] [--sprak …]\|granskning\|pris\|asn\|bygge\|skicka\|inskick` |
| Köpen | `node app/tools/asc-iap.mjs lista\|allt\|bild <fil>` |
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

## När sessionen väcks

- **1.1 godkänd:** kolla att Game Center och Vinterzoo-händelsen syns i App Store. Starta PPO om den också är godkänd.
- **1.1 avvisad:** läs Apples besked (`asc-app.mjs inskick`) och APPLE-FEL.md, rätta och skicka in igen.
- **PPO 074bdd8a godkänd:** `node app/tools/asc-ppo.mjs starta`.
- **Dekorpaketet (5fce0acb):** se punkt 3 under Att göra.
- **Runt 30 dec:** läs dag 7-siffrorna och ta beslut om p9 Zoopasset.
- Öppna frågor: inga till Carl. Apple Search Ads kräver hans ja om det blir aktuellt.

## Bevis

En rad per del (30–37) med commit, OTA-version och inskicks-id står i BESLUT.md. Taggarna v1.0.25–v1.0.29 finns i repot.
Rapporten och framstegen (37/37) finns i tornet: https://kingensdator.taildec823.ts.net/rapport/pixel-zoo/

Ingen egen bakgrundsprocess, vakt eller loop körs, och inget köjobb väntar i den här sessionen. Byggjobbet för 1.1 står som FAILED i kön (vakten, se ovan), men bygget är VALID och inskickat.
