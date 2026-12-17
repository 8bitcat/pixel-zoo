# Beslut (Carl frågas inte – rekommenderat val, en rad per beslut)

- 2026-12-15 13:20 Namnet «Pixel Zoo: Wild Park» (idéns namn + undertitel, eftersom bara «Pixel Zoo» är för kort för sökningen och «Zoo Tycoon» är ett varumärke). Reserverat: io.eightbitcat.pixelzoo, Apple ID 6847596953, App ID 35CRL4XX65, App Privacy satt, DSA false.
- 2026-12-15 13:20 Idéns «alla djur kan inte komma via ägg» tolkas som: däggdjur lockas med ljud (lockrop i Ljudtornet), bara fåglar och kräldjur kommer ur ägg. Det skiljer spelet från Dino Zoo-sessionens äggkläckning.
- 2026-12-15 13:20 Grafikstil: pixel (parkbyggare uppifrån, många små djur och besökare läses bäst i pixel) → Drömgården-stilen, allt ritat i kod med kit.js. Inga bildfiler utom typsnitten.
- 2026-12-15 13:20 Appskalet (köp, gåvor, notiser, push, vänner, stats8, betyg, Fler spel, självuppdatering, hemmabygge, ASC-verktyg, 15 språk) kopieras från Frostline Angler (HEAD a30563f). Spelet, menyernas utseende och all grafik är nya.
- 2026-12-15 13:20 Typsnitten (font_small/med/big, med alla tecken för de 15 språken) återanvänds från Frostline Angler. De är neutrala pixeltypsnitt; panelerna, knapparna och ikonerna runt dem ritas nya i Drömgården-stilen.
- 2026-12-15 13:20 Game Center tas inte med i 1.0 (bonuspunkt 12 gäller efter 1.0); det sänker risken i första bygget.
- Lejonet är Sällsynt (rar 2), inte Episk: alla 15 butikstexter säger «sällsynta giraffer och lejon», och det billigaste var att låta spelet följa texten.
- Åldersfrågan «Loot boxes» = ja: Lockropspaketet säljer kort som ger slumpade djur. Oddsen visas i Ljudtornet och kläckeriet (G7).

## Avbockning före inskick 1.0 (15 dec)

**Grundreglerna**
- 0 Språk: 15 språk i spelet (333/333 nycklar, `node tools/i18n-nycklar.mjs` = 0) och 15 språk i App Store-texterna.
- 1 Egna menyer: alla rutor är ritade i spelets egen pixelstil (menus.js). Inga systemdialoger.
- 1b Drömgården-stilen: 1 bildpunkt = 2×2 punkter på telefonen, heltalsskala överallt, inga halvskalade ikoner. iPad och dator har större heltalsskala, men den är densamma över hela skärmen.
- 1c Guide: 6 steg som går vidare först när spelaren gör saken. Den kan hoppas över och startas om från inställningarna. Provad med `prov.mjs --steg`, gang → … → rop → klar.
- 2 Korta vägar: byggraden nere, sidospalten till höger och ett tryck för att stänga.
- 3 Ljud: tills vidare lånade AI-ljud ur 8bitcats tidigare jobb, med syntljud som reserv. GPU-jobbet job-000139 (lokal ACE-Step och Stable Audio) gör musiken och djurlätena, och de kommer med självuppdatering (1.0.1) när det har körts.
- 4 Lokala notiser: dagliga texter och påminnelse om belöning (notify.js). Spelaren tillfrågas efter det andra djuret.
- 5 Servernotiser: pixelzoo.8bitcat.io skickar «djuren undrar var du är» och «din väns zoo har …». Servertestet är godkänt, och Apple godtar JWT:n.
- 6 Progression: nivåskylten visar nästa upplåsning, och det finns uppdrag, nivåer 1–20 och Djurboken (28 arter).
- 7 Köp i 1.0: sex köp som skickas i samma reviewSubmission.
- 8 Betygsfråga: bara i glada stunder (ny art, nivå 4+), tidigast dag 3, högst var 120:e dag. Länken till omdöme ligger i inställningarna.
- 9 «Fler spel» via flerspel8, med delning och appens riktiga länk.
- 10 stats8 och App Privacy: Product Interaction + Device ID (Analytics) och Device ID + Gameplay Content (App Functionality). Inget är kopplat till användaren.
- G1 Köpet skickas som `kop:<produkt>:<pris>:d<dag>`. `butik_oppnad` och `erbjudande_visat` skickas också.
- G2 Startpaket för $1.99. Det visas en gång efter första lockropet, från session 3, och gäller i 72 timmar.
- G3 Prisstege: $0.99 (Myntpung) upp till $19.99 (Myntvalvet), märkena «Bäst värde» och «Populärast», och «Allt» som jämförelse.
- G4 Självuppdatering (Capgo, version.json) och styrning via `/konfig` (äggpris, artpris, startpaket). Varje installation får en fast A/B-variant som skickas till stats8.
- G5 Ingen reklam.
- G6 App Store Server Notifications V2 går till pixelzoo.8bitcat.io/asn och loggas i tabellen kop.
- G7 Oddsen visas i Ljudtornet och kläckeriet innan spelaren skickar eller köper. Åldersfrågan om slumplådor är besvarad med ja. Appen ligger inte i Kids-kategorin.

**APPLE-FEL**
- ITMS-90725/90683/90189/90163/90502 kontrolleras av inskickskoll.py i bygget. bygg.sh sätter Push och IAP på App ID:t.
- iPad: UIDeviceFamily 1,2 och iPad 13"-bilder på 15 språk (2064×2752).
- 2.3.10: inga andra plattformars enheter, varumärken eller fraser.
- 2.1(a): spelet startar utan nät, och inget väntar på nätet vid start (konfigen hämtas i bakgrunden med 5 s gräns).
- 2.3.3: skärmbilderna visar riktigt spel (parken, Ljudtornet, ny art, Djurboken och kläckeriet), inte en titelbild.
- 3.1.1: köpen skickas med versionen, och oddsen visas.
- Kina är av, ingen ATT och inga framhävda köp.
- Ikon och startbild är Pixel Zoos egna (pandan bakom staketet), inte förlagans.
- 2026-12-16 Ljudet på iPhone (status 0 från Capacitors filserver) går ut som OTA 1.0.1 i stället för ett nytt bygge: 1.0 ligger i granskning och dras inte tillbaka, och appen hämtar 1.0.1 själv efter godkännandet. AI-ljudet (job-000139) blir 1.0.2.
- 2026-12-17 Apprapport enligt rapport.md (UX, Spelmoment, Animationer, Utbyggnad, Försäljning): https://kingensdator.taildec823.ts.net/rapport/pixel-zoo/ (källa D:\GamesProjects\kontrolltorn\app\rapporter\pixel-zoo\). 37 förslag, 33 går som självuppdatering. Störst: guiden lämnar en kanin utanför och förklarar aldrig Ljudtornet, första ropet ger alltid en kanin till, och resultatet av rop och kläckning syns först när rutan stängs. Ingen kod ändrad; Carl väljer förslag med rutorna i tornet. Ingen artefakt (rapport.md 17 dec).
- 2026-12-17 Del 1+9 (Carls val ur rapporten): guiden sätter in båda kaninerna, bygger Ljudtornet (pekar på en ledig ruta vid gången nära entrén, väntar om myntet inte räcker), väljer Hovdjur, fyra toner och Skicka. Guidens rop ger alltid en ny art (Get), och tornet stängs efter guidens rop så «Ny art!» syns direkt. Spelare som redan skickat ett rop hoppar över de nya stegen. Släpps som OTA 1.0.2 (AI-ljudet får nästa lediga nummer).
- 2026-12-17 Del 2+13: Ljudtornets svar visas som hela rutor (grön ✓ rätt plats, gul ~ annan plats, grå ✗ finns inte) med tonens färg som list, en rad förklarar spelet med en färgnyckel, ⌫ är en pil bakåt. «Ett djur kom!/Ny art!» läggs direkt ovanpå Ljudtornet och Kläckeriet (rutstapel i menus.js); Senare går tillbaka till tornet, Sätt in stänger allt. OTA 1.0.3.
- 2026-12-17 Del 3+15+33: startskärmen har text under de fem ikonerna (den femte heter Meny och öppnar menyn, «Inställningar» ryms inte på 39 px), paraden går på en egen gång, och Startpaketet öppnas aldrig av sig självt vid start. Det visas en gång efter en ny art eller ny nivå i parken (G2: från session 3, 72 h), och Butik har ett gult märke med tiden kvar både på start och i parken. OTA 1.0.4.
- 2026-12-17 Del 4: parken visar varför betyget är under 4,5 (saknad glass-/dryckkiosk, toalett, soptunna, djur som inte trivs, skräp, bänk) med en knapp som rättar det (Bygg väljer byggnaden, Visa öppnar hägnet). Byggraden har text under ikonerna, högerspalten säger Rop och Mål, mynten och «+» öppnar butiken, och + / – zoomar. Byggverktygen säger att två fingrar flyttar kartan. OTA 1.0.5.
- 2026-12-17 Del 5+21+34: djuren i Ny art/Ett djur kom! och Djurbokens detalj ritas i största heltalsskalan som ryms (högst 3×, går med små hopp), i hägnet, väntelistan och bokens rutnät högst 2×. Ett ägg som inte är klart har «Kläck nu» för 1 lockropskort (raden under säger hur många man har); utan kort öppnas butiken. Rutan kommer ovanpå Kläckeriet direkt (del 13). OTA 1.0.6.
- 2026-12-17 Del 6: butiken visar ett aktivt Startpaket först (med «67 h kvar» under köpknappen), sedan Lockropspaketet, Allt, Guldbiljetten, Startpaketet (utan märke), mynten sist och det köpta längst ner. Köpknappen sitter på namnraden och korta texter (kortText i kop.js) går i hela bredden, så alla sex ryms utan att scrolla vid 390. Inga priser ändrade. OTA 1.0.7.
- 2026-12-17 Del 7: vänkoden har sex tangenter i bredd (26 punkter höga, alltså 52 pt), paletten skriver namnen på två rader (långa sammansatta ord bryts vid efterleden, t.ex. Popcorn-/kiosk), byggda unika saker säger «Byggd ✓» på det grå, och listor som fortsätter (palett, Djurboken, nivåerna, butiken, Fler spel) har en liten pil nedtill. OTA 1.0.8.
- 2026-12-17 Del 8+10: felet när man ritar en inhägnad («Inhägnaden måste vara minst 4 × 4 rutor», för lite mynt) står i rött i verktygsraden ovanför byggraden i 2,5 s, och den avklippta mörka rutan visas inte längre för det. Första gången 3 skräp ligger säger raden under nivåskylten «Tryck på skräpet (+2), eller bygg en soptunna» med Bygg; tipset försvinner när man plockat skräp eller har en soptunna. «Nästa: X (nivå N)» blir «Nivå N: X» när den inte ryms bredvid den bredare myntrutan. OTA 1.0.9.
- 2026-12-17 Del 11+16: nivå upp firas – konfetti i tre sekunder, skylten studsar in och det nya poppar fram ett i taget med ett klick. Rutan har en knapp som leder till det nya: ny mark → «Bygg Savann» (ritverktyget), ny byggnad → placera den, ny art → Ljudtornet eller Kläckeriet. OTA 1.0.10.
- 2026-12-17 Del 12 (a1): ägget skakar, spricker i tre steg, toppen lyfter och djuret hoppar ut i Kläckeriet innan Ny art visas; äggen ritas i 2×. OTA 1.0.11.
- 2026-12-17 Del 14 (a3): ett lyckat lockrop syns i parken när rutorna stängs – ljudvågor från tornet, och det nya djuret går in genom grinden och hoppar upp till «N djur väntar» (+1). Ny effektmodul js/fx.js. OTA 1.0.12.
- 2026-12-17 Del 17 (a6): hus poppar upp ur marken med en studs och ett dammoln, staketet växer stolpe för stolpe från hörnet, och det som rivs skakar och sjunker ihop i damm (även gång och hela inhägnader). OTA 1.0.13.
- 2026-12-17 Del 18 (a7): ett insatt djur kommer från gången bredvid hägnet, hoppar över staketet och springer till sin plats i stället för att dyka upp mitt i hägnet. OTA 1.0.14.
- 2026-12-17 Del 19 (a8): ungar ritas i 2/3 storlek och växer till full storlek på 20 minuter; hjärtat stiger och bleknar under första minuten. OTA 1.0.15.
- 2026-12-17 Del 20 (a9): mynt från grind, kiosker och skräp flyger i en båge till myntrutan; räknaren räknar upp först när de landar och studsar. Högst 10 mynt i luften. OTA 1.0.16.
- 2026-12-17 Del 22 (s1): Dagens djurspår – en öppen familj per dag (samma för alla, helst en med sällsynt art) ger dubbel vikt på Sällsynt och uppåt. Stjärna på familjen i Ljudtornet, «Dagens spår: X», och morgondagens notis säger vilken familj och öppnar Ljudtornet. save.dag.spar räknar rop på spåret. OTA 1.0.17.
- 2026-12-17 Del 23 (s2): Djurboken visar sju samlingar (sex ropfamiljer + äggdjuren) med guldstatyn man samlar mot och n/m. En hel samling ger en gratis guldstaty (guld_<grupp>, ritas ur djurets egen kod i guld) under Dekor och +5 % på alla intäkter per samling; popupen «X klart!» med Placera. OTA 1.0.18.
- 2026-12-17 Del 24 (s3): Vinterzoo hela december (styr.handelse kan flytta eller stänga av): snöfall och snöfläckar i parken, knappen Vinter i högerspalten, rutan med tre vinteruppdrag (250 besökare, 6 lockrop, 6 nya djur) med mynt, och alla tre ger Julgranen (egen dekor). Isbjörnsveckan: Isbjörnen kan komma med Björnarnas rop från nivå 6 med tre gånger vikten. Rutan visas en gång per år efter guiden. OTA 1.0.19.
- 2026-12-17 Del 25 (s4): Matningsshow i hägnet (knapp bredvid Sätt in djur, en gång per kvart och hägn): strecket glider fram och tillbaka, Mata! i det gröna, fem omgångar med krympande zon, maten flyger till djuret som äter, publiken växer. Mynt per träff (bonus vid 5/5) och vid 3+ träffar trivsel +15 % i 10 min. OTA 1.0.20.
- 2026-12-17 Del 26 (s5): Zoner – Savannen, Arktis och Djungeln. Hägn med olika arter från samma zon och högst 3 rutor emellan ger en halv stjärna extra i betyget per aktiv zon, vimplar i zonens färg vid hägnen, och hägnrutan visar läget eller tipset. OTA 1.0.21.
- 2026-12-17 Del 27 (s6): Havet – två nya arter i Havsfamiljen: Sjölejon (Ovanlig, nivå 9) och Delfin (Episk, nivå 15), båda på Damm och ritade i kod (js/art/djur-d.js). Akvariet (3×2, nivå 9, 2 500) under Kiosk ger besökarna ett minne. Matningsshowen heter Pingvinshow hos pingvinerna, och havsdjuren ger 1,5 gånger mynten. OTA 1.0.22.
- 2026-12-17 Del 28 (s7): Besök en väns zoo. Parken laddas upp som en liten ögonblicksbild (högst var 2:a minut, bara när den ändrats) till vår server (/park). Vänner → Besök visar vännens park med djur och besökare som går runt. Man kan panorera och zooma, och inget man gör där ger mynt eller xp. «Gilla zoot» en gång per vän och dag ger +100 mynt till båda; vännen får sina när spelet startar. Vår egen park sparas från en reserv under besöket (state.vakt), så ingenting skrivs över. Server: /park, /besok, /gilla och gillad i /hej, servertestet godkänt. OTA 1.0.23.
- 2026-12-17 Del 29 (s8): Attraktioner under Kiosk – Karusell (nivå 10, 3 000, 3×3, hästar som snurrar), Klapphage (nivå 14, 4 500, 4×3, getter och ett lamm) och Zootåget (nivå 18, 7 000, en station; ett lok med två vagnar kör runt på gångarna). Varje besökare åker en gång per attraktion, betalar 10/8/14 och blir gladare. Rättade samtidigt ett gammalt fel: nya besökare fastnade i entrén tills de blev hungriga eller törstiga (de fick inte gå från den nedre grindrutan till den övre). OTA 1.0.24.
- 2026-12-17 Del 31 (p1): Mätningen av butiken. stats8 får nu `butik_oppnad:<källa>` varje gång butiken öppnas (mynt = myntraden, start = startskärmen, hud = Butik-knappen i parken, klack_nu = «Kläck nu» utan kort, rop_tomt = Ljudtornet), `rop_tomt` när sista laddningen går åt och `klack` för varje kläckt ägg. `butik_oppnad` (första gången), `erbjudande_visat` och `kop:<produkt>:<pris>:d<dag>` fanns redan. OTA 1.0.26.
- 2026-12-17 Del 33 (p4) och del 34 (p6) var redan byggda: Startpaketet efter en ny art eller nivå med märke på Butik (OTA 1.0.4) och «Kläck nu» för ett lockropskort (OTA 1.0.6).
- 2026-12-17 Del 32 (p3): «Ladda nu» i Ljudtornet när laddningarna är slut, i stället för den gråa «Skicka ropet». Med lockropskort ger ett kort en laddning («Ett lockropskort laddade tornet»). Utan kort öppnas butiken med Lockropspaketet och Allt först (samma ordning från «Kläck nu» utan kort). Händelserna ladda_kort, ladda_nu och butik_oppnad:rop_tomt. Inga priser ändrade. OTA 1.0.27.
