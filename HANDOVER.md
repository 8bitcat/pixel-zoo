# Pixel Zoo – överlämning (15 dec 2026)

Pixel Zoo är en djurpark i pixelstil. Spelaren bygger gångar och inhägnader och lockar djur med ljudrop från
Ljudtornet. Fåglar och kräldjur kläcks i Kläckeriet. App: io.eightbitcat.pixelzoo, ASC-id 6847596953.
Repot är D:\GamesProjects\pixel-zoo och på GitHub 8bitcat/pixel-zoo (Pages: 8bitcat.github.io/pixel-zoo).

## Läget

- **1.0 bygge 1 är inskickad till App Review** (reviewSubmission d4eaa11e). Den släpps automatiskt efter godkännande
  (AFTER_APPROVAL). Alla sex köpen ligger i samma inskick: allt $9.99, starter $1.99, guldbiljett $3.99, ropspaket $4.99,
  mynt1 $0.99 och mynt3 $19.99.
- **App Store Connect:** 15 språk med texter och 270 skärmbilder (iPhone 6,9", 6,5" och iPad 13"). App Privacy har fyra
  rader, inga kopplade till användaren. Åldersgränsen är 4+ och frågan om slumplådor är besvarad med ja. Kina är av.
- **Servern** pixelzoo.8bitcat.io: vänner, dagens besökare, push, `/konfig` (G4) och `/asn` (App Store-aviseringar V2,
  G6). `node server/test.mjs` är godkänt.
- **Beslut och avbockning** mot grundreglerna och APPLE-FEL finns i BESLUT.md.

## Att göra

1. **TestFlight.** Det räknas som klart först när bygget står som `IN_BETA_TESTING` och Carl som `ACCEPTED` eller `INSTALLED`.
   Kontrollera med `node app/tools/asc-testflight.mjs --bundle io.eightbitcat.pixelzoo`. Verktyget skickar inbjudan igen och
   försöker lägga bygget i gruppen «Intern». Det gav 422 den 15 dec, eftersom gruppen har tillgång till alla byggen. Stod
   bygget kvar som READY_FOR_BETA_TESTING: vänta och kör igen. Läget vid överlämningen står längst ner.
2. **OTA 1.0.2 med ljudet: PAUSAD (16 dec).** Ändra inget i musiken eller ljuden förrän App Store-läget ger besked: Carl väljer
   på en sida om spelet ska få djurparksljud i stället. Planen nedan gäller bara om han väljer den. (1.0.1 är redan släppt med
   ljudrättningen, se nedan.), när GPU-jobbet job-000139 är klart (`ai-ljud/pz_kedja.sh`, `pz_valj.py auto`):
   - Kontrollera att `audio/music/musik_meny.m4a`, `musik_park.m4a`, `audio/sfx/djur_*.m4a` och `zoo_dag.m4a` finns och
     låter rätt. sound.js läser exakt de namnen. Saknas en djur_-fil spelas ett reservljud.
   - Provkör med `node tools/prov.mjs --steg` och `--spela`.
   - Släpp med `node tools/slapp.mjs 1.0.2 "Djurläten och ny musik"`. Det skriver version.json och paketet
     app-paket/pixelzoo-1.0.2.zip, committar och pushar. Appen hämtar paketet och byter vid nästa start. Inget nytt
     App Store-bygge behövs.
   - Rapportera: `node D:/GamesProjects/kontrolltorn/app/tools/klart.mjs --app 'Pixel Zoo' --typ ljud --text '…'`.
3. **Efter godkännandet:** bonuspunkterna 11–15 i grundreglerna (händelse och In-App Event, Game Center, PPO, säsongspass,
   «vi saknar dig») och expansionen E1–E6 inför 1.1. Ett paket som kräver ett nytt bygge ska få en egen
   manifestfil (version-1.1.json), så att det aldrig når en 1.0-app.

## Verktyg

| Vad | Kommando |
|---|---|
| Bygge (via byggkön) | `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg …`, sedan `kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/pixel-zoo/ios-linux/bygg.sh pixelzoo <version> [--bygge N]` |
| ASC: läget och inskick | `node app/tools/asc-app.mjs koll\|info\|version\|bilder [--om] [--sprak …]\|granskning\|pris\|asn\|bygge\|skicka` |
| Köpen | `node app/tools/asc-iap.mjs lista\|allt\|bild <fil>` |
| Butiksbilder | `node tools/storebilder.mjs [--sprak en,sv] [--bara iphone69,iphone65,ipad] [--iap]` |
| Servern | `node tools/cf-deploy.mjs [--secrets]` (direkt mot Cloudflares API, eftersom wrangler hängde på den överbelastade disken) |
| Översättningar | `node tools/i18n-nycklar.mjs [--saknas <id>]` |

## Pausad 15 dec ca 22:30 (Carl flyttar mapparna)

Status vid pausen:
- **Apple:** reviewSubmission d4eaa11e står som `WAITING_FOR_REVIEW`. Det gäller både appversion 1.0 och de sex köpen.
- **TestFlight:** inte klart. Senaste kollen stoppades av 429, och bygget stod då som READY_FOR_BETA_TESTING. Carl fick ny
  inbjudan 15 dec, men bygget stod fortfarande som READY_FOR_BETA_TESTING, så han kunde inte installera det.
- **GPU-jobbet** job-000139 (ljudet) står kvar i kön. Det är inte startat.
- **Ingen egen bakgrundsprocess** körs.

Nästa steg när sessionen väcks:
1. Kör `asc-testflight.mjs --bundle io.eightbitcat.pixelzoo` tills bygget står som IN_BETA_TESTING och Carl som
   ACCEPTED/INSTALLED. Svara sedan appstore-oversikt-4e med «KLAR».
2. Kör `node app/tools/asc-app.mjs inskick` för att se Apples besked. Vid avslag: läs mejlet och APPLE-FEL.md och rätta.
3. OTA 1.0.2 med ljudet först när App Store-läget har gett besked om Carls val (djurparksljud eller job-000139), enligt punkt 2 i «Att göra».

## Fällor vi gick i

- **ASC-nyckeln delas av många sessioner** och svarar ofta 429 eller 5xx. Verktygen väntar och försöker om upp till 25 gånger.
  `--bygge N` till bygg.sh hoppar över API-anropet för byggnummer.
- **Frostline-mallen hade tre rester som stoppade bygget:**
  - CRLF i ios-linux/*.sh. `.gitattributes` har nu eol=lf.
  - app/package-lock.json saknades.
  - GameCenterPlugin låg kvar i ios-linux/mall/XtoolPluginer.swift.
- **Datorns DNS-cache mindes «finns inte» för pixelzoo.8bitcat.io** efter första driftsättningen. Tester från den här
  datorn kan behöva en uppslagning via 1.1.1.1.

## 16 dec: ljudet på iPhone (superprio)

- Capacitors filserver svarar ljudfiler med status 0, så sound.js kastade bort dem (tyst på iPhone). Rättat i 8fbbcec och
  41cab91 (godtar status 0, kastar tomma svar). `node tools/prov-status0.mjs` låtsas vara filservern: 17/17 avkodade, 0/17 före.
- **OTA 1.0.1 «Ljudet spelas nu på iPhone» är släppt** (72434ef, tagg v1.0.1). Pages visar version.json 1.0.1, och zipens
  sha256 f293e60e… stämmer med filen. Bygget 1.0 (1) i granskning har felet kvar; när det är godkänt hämtar appen 1.0.1
  vid första start och spelar ljudet från andra start. Inget nytt bygge behövs och inskicket dras inte tillbaka.
- Kvar: lyssna i appen på telefonen när 1.0 är ute (eller i TestFlight, efter två starter).
- **Push:** gh står ofta på carlpalsson (403 mot 8bitcat/pixel-zoo). Pusha med 8bitcats token för just kommandot:
  `git -c credential.helper= -c credential.helper='!f(){ echo username=8bitcat; echo password=$(gh auth token --user 8bitcat); }; f' push`.
  tools/slapp.mjs stannar annars efter commit och tagg.

## Avslutad 16 dec

App Store-läget har loggat 1.0.1. Nästa session väntar på besked om musiken (se «Att göra» 2) och kollar Apples granskning
(`node app/tools/asc-app.mjs inskick`) och TestFlight (`asc-testflight.mjs --bundle io.eightbitcat.pixelzoo`).
Ingen egen bakgrundsprocess körs.
