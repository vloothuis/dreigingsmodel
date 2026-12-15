# Ontwerp: losse webapp voor het dreigingsmodel

Eén HTML-bestand waarmee je een dreigingsmodel maakt, opent en opslaat. Er is
geen server nodig.

## Begrippen

- **Model**: alle gegevens samen, zoals scenario's, stromen, bedreigingen,
  maatregelen en restrisico's.
- **Modelbestand**: het model als JSON-bestand op de computer of een gedeelde
  schijf. Dit is de enige echte versie.
- **Herstelkopie**: een kopie in de browser van werk dat nog niet in het
  bestand staat.
- **File System Access API**: de manier waarop Chrome en Edge een pagina laten
  schrijven in een bestand dat de gebruiker zelf aanwijst.

## Doel en grenzen

1. Werken zonder installatie, ook zonder internet.
2. Een model delen door een bestand te delen.
3. Nooit ongemerkt werk verliezen of dat van een ander overschrijven.

Niet in deze versie: tegelijk bewerken, aanmelden, rechten en vastleggen wie iets
besloot.

## Onderdelen

| Bestand | Inhoud |
| --- | --- |
| `src/` | Bron: opmaak, schermen, model, opslag, uitleg en voorbeeld |
| `bouw.py` | Maakt van `src/` één bestand |
| `dreigingsmodel.html` | De app. Bevat geen registerinhoud. |
| `test/` | Tests |
| `index.html` | Stuurt bezoekers van de website door naar de app |

De app bevat een verzonnen voorbeeld met zeven bouwwijzen. Een
leeg model bevat alleen de gesloten lijst met gevolgen (G01–G08).

## Modelbestand

De naam eindigt op `.dreigingsmodel.json`, of op `.dreigingsmodel.pdf` (zie hieronder).

```json
{"formaat": "dreigingsmodel", "versie": 2, "naam": "…", "model": {}}
```

- `model` heeft ID's zoals T03 en M01.
- De tekst is ingesprongen en heeft een vaste volgorde van velden. Zo zijn twee
  versies goed te vergelijken, bijvoorbeeld in Git.
- Een bestand met een hogere `versie` opent niet. De app zegt waarom.

### Versies en migraties

- **Wat `versie` betekent.** Het nummer hoort bij het formaat van het datamodel: welke
  soorten, velden en sleutels er zijn. Het is geen versie van de app. Een nieuwe app
  met hetzelfde formaat houdt hetzelfde nummer.
- **De regel.** Wijzig je het formaat, verhoog dan `VERSIE` in `src/bestand.js`. Voeg
  een stap toe aan `MIGRATIES` voor de oude versie. Stap N zet een bestand van versie N
  om naar N+1 en geeft meldingen terug. Een test faalt als er een stap ontbreekt.
- **Openen.** Een ouder bestand zet de app om, stap voor stap tot de huidige versie.
  Dat gebeurt voor de controle bij het openen. Geeft een stap een melding, dan toont
  de app die vooraf. De gebruiker kiest: openen of annuleren. Het bestand zelf
  verandert pas bij Opslaan. Een nieuwer bestand opent niet.
- **Opslaan.** Een bestand krijgt altijd de huidige versie.
- **Zichtbaar.** Het scherm Uitleg noemt de versie. De PDF noemt hem op de eerste
  bladzijde en in de documentgegevens (`/Subject` en `/Datamodelversie`). De bijlage
  heeft het veld `versie`.
- **Versie 2.** Pakketten zijn vervangen door samengestelde maatregelen. Zie hieronder.

### PDF als modelbestand

Bij Opslaan als kiest de gebruiker PDF of JSON. Een PDF is voor iedereen te lezen
en in de app weer te bewerken.

- **Leesbaar deel.** Kaart per variant, tabel met transacties en bedreigingen, een tabel
  met wat er overblijft per maatregel en bedreiging, en daarna elk ingevuld veld van elk
  onderdeel.
- **Gegevens.** Dezelfde JSON-tekst als hierboven, als bijlage in de PDF
  (`EmbeddedFile`, naam `model.dreigingsmodel.json`). De bijlage is leidend.
  De app leest nooit iets terug uit de leesbare tekst.
- **Maken.** Eigen code in `src/pdf.js`, zonder bibliotheek. De PDF bevat geen
  script, geen links en geen formulieren. Lettertype is Helvetica. Tekens die daar
  niet in zitten, worden in de leesbare tekst vervangen. In de bijlage blijven ze goed.
- **Openen.** De app zoekt in het bestand naar een bijlage die met een dreigingsmodel
  begint, met of zonder Flate-compressie. Daarna volgt dezelfde controle als bij
  JSON. Staat een bijlage er door een latere wijziging twee keer in, dan telt de
  laatste. Zitten er verschillende modellen in, dan opent de PDF niet.
- **Gewijzigd buiten de app.** De app zet een controlegetal in het bestand. Klopt dat
  niet, dan vraagt de app eerst of je het model wilt openen. Opslaan maakt dan een
  nieuw bestand, zodat opmerkingen van anderen blijven staan. Dit getal ontdekt
  toeval en gewone bewerkingen, geen opzet: iedereen kan het namaken.
- **Controle voor het schrijven.** De app leest elke PDF eerst zelf terug. Is het model
  niet precies gelijk, dan schrijft de app niets en stelt JSON voor.
- **Andere programma's.** Opmerkingen in een PDF-lezer veranderen het model niet.
  Een programma dat de PDF opnieuw maakt, zoals "afdrukken naar PDF", laat de
  bijlage vaak weg. De app zegt dan dat er geen model in zit.
- **Beperking.** De PDF heeft bladwijzers, taal en titel, maar geen labels voor
  schermlezers.

### Controle bij het openen

De app vertrouwt een bestand niet. Hij bouwt een nieuw model op en neemt alleen
over wat past:

- **Bekend.** Alleen bekende soorten, velden en relaties. Ook `vb` (voorbeeld),
  `po` (volgorde van partijen op de kaart), `bs`
  (beschikbaarheid) en `rest` (restrisico's) horen bij het bestand.
- **ID's.** Elke ID past bij zijn soort, met alleen letters, cijfers en streepjes,
  en bestaat één keer in het hele model. Dat geldt ook voor ID's in verwijzingen.
- **Keuzes.** Elke keuze staat in de bekende lijst.
- **Stromen.** Een stroom heeft precies één begin en één eind. Dat zijn twee
  verschillende systemen die bestaan. Anders valt de stroom weg.
- **Relaties.** Beide kanten bestaan en hebben de juiste soort. Een relatie komt
  niet dubbel voor. Een systeem hoort bij hooguit één partij.
- **Samengestelde maatregelen.** Een maatregel kan niet, ook niet via andere, uit
  zichzelf bestaan. De app haalt de koppeling weg die de kring sluit, en meldt dat.
- **Verwijzingen in een bedreiging** (plek, variant, scenario, grens) mogen naar
  iets wijzen dat niet bestaat. Ze blijven staan en Controle toont ze.

Past iets niet, dan toont de app vooraf een lijst met wat wegvalt. De gebruiker
kiest: openen of annuleren. Het bestand zelf verandert pas bij Opslaan. De
volgorde van items blijft gelijk, want die bepaalt de volgnummers op de kaart.
Herstelkopieën gaan door dezelfde controle.

Openen, nieuw, voorbeeld en herstellen beginnen met een lege lijst voor
"Ongedaan maken". Anders kan de inhoud van het ene bestand in het andere komen.

## Openen en opslaan

| Actie | Chrome en Edge | Firefox en Safari |
| --- | --- | --- |
| Openen | Bestand kiezen | Bestand kiezen |
| Opslaan (Ctrl/Cmd+S) | In hetzelfde bestand | Download van een nieuw bestand |
| Opslaan als | Nieuw bestand kiezen | Download van een nieuw bestand |
| Waarschuwing bij een wijziging door een ander | Ja | Nee |

**Wijziging door een ander.** De app onthoudt de inhoud die hij het laatst las
of schreef. Vlak voor het opslaan leest hij het bestand opnieuw. Is de inhoud
anders, dan schrijft hij niet. De gebruiker kiest: opslaan als nieuw bestand,
het andere bestand openen, of toch overschrijven. Tussen lezen en schrijven zit
een kort moment waarin een ander nog kan opslaan. Dat is niet uit te sluiten.

**Schrijven.** De browser schrijft eerst een tijdelijk bestand en vervangt daarna
het echte. Er loopt maar één opslag tegelijk. Wat je tijdens het opslaan
wijzigt, telt als niet opgeslagen. Mislukt het opslaan, dan blijft het model
"Niet opgeslagen" en blijft de herstelkopie staan.

**Opslaan als.** Kies je een bestand dat al bestaat, dan maakt Chrome het meteen
leeg, nog voor de app iets kan controleren. De app waarschuwt daarom vooraf en
stelt een nieuwe naam voor.

**Open formulier.** Opslaan verwerkt eerst het veld waarin je typt. Staat er een
formulier met wijzigingen open, dan slaat de app niet op en vraagt hij om het
formulier te bewaren of te annuleren.

**Downloaden.** De app ziet niet of een download gelukt is. De status is dan
"Gedownload", en de herstelkopie blijft staan tot je die wist.

**Status.** Bovenaan staat de naam met "Opgeslagen", "Gedownload" of "Niet
opgeslagen". De app vergelijkt daarvoor het model met de laatst geschreven
tekst, dus ook na "Ongedaan maken" klopt de status. Bij het sluiten met open
werk of een open formulier waarschuwt de browser.

Er is geen "Open laatste bestand". Daarvoor moet de toegang tot het bestand in
de browser blijven staan, en bij `file://` kan elke andere lokale pagina daarbij.

## Herstelkopie

- Na elke wijziging schrijft de app het model naar local storage, met naam en
  tijd. Na opslaan verdwijnt die kopie.
- Elk geopend tabblad heeft een eigen kopie. Het startscherm laat een kopie die in
  een ander tabblad open is niet herstellen of wissen.
- Het startscherm toont gevonden kopieën met "Herstel" en "Wis".
- Een herstelde kopie hoort niet meer bij een bestand. Opslaan vraagt waarheen.
  De app noemt het bestand waar de kopie bij hoorde, zodat je kunt vergelijken.
- De kopie bevat geen tekst uit een formulier dat nog open staat.
- Lukt bewaren niet, bijvoorbeeld omdat de ruimte vol is, dan staat er
  bovenaan: "Geen herstelkopie. Sla nu op." Er is ruimte voor ongeveer 5 miljoen
  tekens, samen met alle andere lokale pagina's.
- "Wis herstelkopieën" verwijdert alle kopieën die niet in gebruik zijn.

## Schermen

Verder in de app:

- een startscherm: nieuw model, openen, voorbeeld, herstellen;
- een menu Bestand, de naam en de status;
- volgnummers bij elke stroom op de kaart en in de lijsten;
- bij elk veld een korte hulptekst en een (i)-knop met uitleg en een voorbeeld;
- het scherm Raster: bedreigingen per uitwisseling, en per partij of
  persoon over alle uitwisselingen heen;
- een **persoon** als soort naast systeem en stroom, met een poppetje op de kaart.
  Een persoon hoort bij een partij en gebruikt een systeem. B ziet de persoon
  niet zelf, alleen wat het systeem van de andere partij over de persoon zegt;
- een scherm Uitleg met de werkwijze en de begrippen.

Er komen geen scores of rangorde.


### Bedreigingen: het eerste scherm

Een expert begint bij wat er mis kan gaan. De app opent daarom met het scherm
Bedreigingen. Alle schermen zijn altijd zichtbaar; er is geen eenvoudige en
uitgebreide weergave meer.

- **Links** staat de lijst met bedreigingen, met zoeken en een filter op transactie.
  Onder elke bedreiging staan de transacties en het aantal maatregelen. Bovenaan staat
  **Nieuwe bedreiging**.
- **Rechts** staat de gekozen bedreiging als formulier, met alle velden. De volgorde:
  de tekst, de transacties, de maatregelen en dan de andere velden.
- **Transacties:** een vinkje per transactietype. Een transactietype is alle stromen
  met dezelfde code, over alle uitwisselingen heen; zonder code telt de titel.
  Aanvinken zet de bedreiging op alle stromen van dat type, in alle patronen.
  Scenario, variant en grens volgen daaruit. Speelt de bedreiging maar bij een deel,
  dan staat er "deels". De precieze plekken per patroon staan ingeklapt eronder.
  **Nieuwe transactie** opent het formulier voor een stroom. Na bewaren staat de
  bedreiging er meteen op.
- **Maatregelen:** elke gekoppelde maatregel staat er met zijn tekst, functie en
  wanneer hij niet werkt. **Wijzig** opent de maatregel met alle velden.
  **Haal weg** koppelt los. Een bestaande maatregel koppel je met de keuzelijst; een
  nieuwe maak je met **Nieuwe maatregel**.
- Een maatregel of transactie die je zo maakt of wijzigt, is meteen bewaard. De
  koppeling met de bedreiging is pas bewaard als je de bedreiging bewaart.
- Hebben twee bedreigingen dezelfde tekst, dan noemt het formulier de velden waarin
  ze verschillen.
- Het model bewaart nog `focus`: transacties die "nu aan de beurt" zijn. Ze staan
  bovenaan in het filter en in de lijst voor een spreadsheet. Het is een afspraak
  over de agenda, geen oordeel over hoe erg iets is.
- Het vroegere scherm Bedreigingen (per uitwisseling en per partij) heet nu Raster.

### Transacties en Maatregelen: twee andere ingangen

Naast Bedreigingen zijn er de schermen Transacties en Maatregelen, met dezelfde opbouw:
links een lijst, rechts de details.

- **Transacties:** rechts staan de stromen van het type, met **Wijzig** per stroom.
  Daaronder de bedreigingen bij dit type, elk met zijn maatregelen en hun effect.
  **Koppel** zet een bestaande bedreiging op alle stromen van het type. **Haal weg**
  haalt haar van alle stromen. **Nieuwe bedreiging** opent het scherm Bedreigingen met
  dit type al aangevinkt. Een transactietype is geen eigen onderdeel van het model.
  Daarom gaat een wijziging hier meteen in, en is ze ongedaan te maken.
- **Maatregelen:** rechts staat het formulier van de maatregel. Bij **Dekt
  bedreigingen** staat per bedreiging het effect. Je koppelt een bestaande bedreiging,
  of maakt een nieuwe. Daaronder staat **Bestaat uit**, met de maatregelen waar deze
  in zit (**Onderdeel van**).

### Volgorde bij invoer: transactie, bedreiging, maatregel

De expertgroep werkt in deze volgorde. De app opent daarom met Transacties.

1. **Transactie:** **Nieuwe transactie** vraagt alleen code en naam. Van, naar,
   variant en scenario mogen leeg blijven. Zo'n transactie staat nog niet op de kaart;
   het scherm Controle toont dat. Een stroom met maar één kant (alleen van of alleen
   naar) mag niet.
2. **Bedreigingen per transactie:** in het scherm Transacties koppel je een bestaande
   bedreiging of maak je een nieuwe. Het formulier opent in hetzelfde scherm; na
   bewaren ben je terug bij de transactie.
3. **Maatregelen per bedreiging:** in het formulier van de bedreiging, zoals hiervoor.
4. **Maatregelen per transactie:** een maatregel krijgt het veld **Bij welke
   transacties?** (`el`, stromen). Een vinkje zet alle stromen van het type. Het
   scherm Transacties toont de maatregelen bij de transactie, met eerst de
   maatregelen van de bedreigingen daar.
5. **Scenario's horen bij transacties.** Het formulier van een bedreiging toont geen
   scenario, variant of grens. Die volgen uit de stromen die de bedreiging raakt.
   De lijst met transacties in dat formulier is ingeklapt als er al een gekozen is,
   zodat de maatregelen direct onder de tekst staan.
6. **Scenario's achteraf:** krijgt een stroom later een variant en scenario, dan
   krijgen de bedreigingen op die stroom die variant en dat scenario ook.

### Woorden: bronhouder en raadpleger

Schermteksten zeggen "de bronhouder" en "de raadpleger", niet "B" en "A". De
bronhouder is de zorgaanbieder die de gegevens bewaart. De raadpleger vraagt ze op.
De teksten in het register zelf verandert de app niet.

### Effect van een maatregel op een bedreiging

- Een maatregel heeft een **functie**: voorkomen, detecteren, beperken of herstellen.
  Eén maatregel kan bij de ene bedreiging iets voorkomen en bij de andere alleen
  iets detecteren. Daarom heeft elke koppeling een eigen **effect**, met dezelfde
  keuzes. Leeg betekent: zoals de functie van de maatregel.
- Het model bewaart dit als `eff`, met de sleutel `maatregel/bedreiging`, zoals
  `bs` en `rest`. Een effect zonder koppeling bewaart de app niet.
- De bowtie en de Controle gebruiken het effect, niet de functie.
- Het effect is een soort, geen score. Er komt geen sterkte of percentage.

### Samengestelde maatregelen in plaats van pakketten

Pakketten verdwijnen. Een maatregel kan nu bestaan uit andere maatregelen. Die kunnen
zelf ook weer uit maatregelen bestaan.

- **Bestaat uit** (`bevat`, paar `[geheel, onderdeel]`): een veld van de maatregel.
  Een maatregel zonder onderdelen is direct inzetbaar. Een maatregel met onderdelen
  heet samengesteld. Een maatregel kan niet, ook niet via andere, uit zichzelf
  bestaan. De app weigert zo'n kring bij bewaren en bij openen.
- **Dekking:** een samengestelde maatregel dekt wat hij zelf dekt, plus wat zijn
  onderdelen dekken. Het effect op een bedreiging komt van de onderdelen.
- **Geen varianten, geen keuze.** Een samengestelde maatregel is alleen een groep.
  Vergelijken per variant en "gekozen" vervallen, net als het scherm Pakketten.
- **Formulier.** Bij een maatregel staat **Bestaat uit**: onderdelen met een knop Weg,
  een keuzelijst en **Nieuwe maatregel**. De keuzelijst toont geen maatregel die al
  boven deze staat. Daaronder staat waar de maatregel via onderdelen ook tegen helpt,
  en waar hij **Onderdeel van** is.
- **Bowtie.** Bovenaan kies je **Alle maatregelen** of één maatregel die de bedreiging
  dekt; samengestelde staan eerst. Kies je er een, dan zijn de maatregelen die er niet
  in zitten gestippeld, en vul je eronder in wat er overblijft.
- **Formulier van een bedreiging.** Onderaan staat per maatregel die de bedreiging dekt
  wat er overblijft, met het besluit en een knop naar de bowtie.
- **Controle.** Nieuw: een samengestelde maatregel waarin een onderdeel ontbreekt waar
  een ander van afhangt (`dep`). En: wat overblijft moet opnieuw bekeken worden, omdat
  de dekking veranderde of de maatregel de bedreiging niet meer dekt.
- **Wat blijft over** staat per maatregel en bedreiging, voor elke maatregel die de
  bedreiging dekt: direct of via onderdelen. Sleutel in `rest`:
  `maatregel/bedreiging`. `sig` is de lijst van maatregelen die de bedreiging dekken
  binnen die maatregel; verandert die, dan vraagt de app of de tekst nog klopt.
- **Oude bestanden** (versie 1) zet de app bij openen om. Elk pakket wordt een
  samengestelde maatregel met ID `M` + pakket-ID, zoals `MP01`. De variant, de keuze
  en de reden komen in de beschrijving. Restrisico's gaan mee. De app meldt de
  omzetting. Dit is stap 1 in `MIGRATIES`. Nieuwe bestanden krijgen versie 2; een oude
  app opent die niet.

### Lijst voor een spreadsheet

De expertgroep werkt samen in één spreadsheet. De app maakt geen verbinding: de
redacteur kopieert en plakt.

- **Kopiëren:** één rij per transactietype, bedreiging en maatregel. Kolommen:
  Transactie, Nr bedreiging, Wat overkomt B?, Nr maatregel, Wat helpt ertegen?
  Een type of bedreiging zonder vervolg krijgt ook een rij, zodat het gat zichtbaar is.
- **Overnemen:** de redacteur plakt de hele lijst, met de kopregel. Een rij met een nummer hoort bij dat onderdeel.
  Zonder nummer zoekt de app dezelfde tekst; anders wordt het een nieuw onderdeel.
- De app maakt er een kopie van het model mee en toont die in het scherm Actualiseren.
  Er verandert dus niets zonder keuze van de redacteur.
- Een rij die ontbreekt, verwijdert niets. De app meldt rijen en kolommen die niet
  passen, met het rijnummer.

### Invoer vanuit een partij of persoon

- Een bedreiging krijgt het veld **Wie kan dit doen?** (`door`): nul of meer
  partijen of personen. Het beschrijft wie zich misdraagt, niet hoe een aanvaller
  binnenkwam. De tekst van de bedreiging blijft vanuit B.
- In het scherm Per partij of persoon staat **Nieuwe bedreiging**. De gekozen
  persoon is dan al ingevuld.
- Het veld Plek toont alle transacties per uitwisseling, met een vinkje. Variant,
  scenario en grens volgen vanzelf.
- Een stroom krijgt een **transactiecode** (`code`), zoals ITI-67 of GF-LOC-4. De
  code staat op de kaart en in de lijsten.

### Kleur

Kleur zegt niets over goed of fout. Of er een maatregel is, zie je aan de vorm
(open of gevuld) en aan de tekst. Rood is er alleen voor een invoerfout.

### Actualiseren met een ander model

De gebruiker vergelijkt het open model met een ander bestand, of met het startmodel,
en kiest per verschil wat er gebeurt. Het open model verandert pas bij **Neem over**.
Dat is één stap, en die is ongedaan te maken. Het andere bestand verandert nooit.

1. **Koppelen.** Welk onderdeel hoort bij welk?
   - Zijn de modellen verwant, dan zijn gelijke nummers hetzelfde onderdeel. Verwant is:
     minstens de helft van de gedeelde nummers heeft een titel die lijkt. Anders zijn gelijke
     nummers toeval. De gebruiker kan deze keuze omzetten.
   - Lijkt in verwante modellen de titel helemaal niet, en is ook geen langere tekst gelijk,
     dan blijven de twee apart. Dat gebeurt als twee mensen allebei een T25 maakten. De app
     toont dan een knop om ze toch te koppelen.
   - Daarna koppelt de app onderdelen met precies dezelfde titel, als die titel in beide
     modellen maar één keer voorkomt. Bij een stroom moeten ook begin en eind kloppen.
   - Per onderdeel kan de gebruiker de koppeling losmaken of zelf leggen.
2. **Nummers.** Is het nummer van een nieuw onderdeel al bezet, dan krijgt het een vrij
   nummer. Alle verwijzingen gaan mee.
3. **Verschillen.**
   - *Gewijzigd*: per veld kiezen tussen jouw waarde en de andere, of bij een lijst beide.
     Jouw waarde is de standaardkeuze. Is jouw veld leeg, dan is dat de andere waarde.
   - *Nieuw*: gaat standaard mee, behalve een nieuw gevolg (gesloten lijst).
   - *Alleen in jouw model*: blijft standaard staan. De app weet niet of jij het toevoegde of
     de ander het verwijderde. Alleen zichtbaar bij verwante modellen.
4. **Koppelingen.** Een koppeling met een nieuw onderdeel gaat met dat onderdeel mee. Een
   stroom gaat alleen mee als begin en eind er zijn. Er ontstaat geen verwijzing naar iets
   dat niet meegaat.
5. **Plek** van een bedreiging is één keuze: systemen, stromen, variant, scenario en grens samen.
6. **Controle.** Het resultaat gaat door dezelfde controle als een bestand.

Een andere volgorde van bestaande stromen neemt de app niet over, maar meldt die wel.

### GitHub Pages

De app staat ook op GitHub Pages. Het is hetzelfde bestand. GitHub ziet wie de pagina
opvraagt, maar niet wat er in een model staat. De app schrijft niet naar GitHub: aanmelden
met OAuth kan niet vanuit alleen een webpagina, want GitHub vraagt een geheim en laat een
webpagina de code niet inwisselen.

### Startmodel

`src/startmodel.dreigingsmodel.json` beschrijft lokalisatie en de
communicatiepatronen voor primair gebruik uit de conceptgids Generieke Functies
(`authorization-adrs.md` en `localization.md`, versie van 10 december 2026). De
bedreigingen zijn daaruit afgeleid en herschreven vanuit B. Het is een concept; de
expertgroep moet het nog beoordelen. Er is geen koppeling met de gids: wijzigt die,
dan wijzigt het startmodel niet mee.

## Meewerken met een agent

Een agent, zoals Claude, kan op twee manieren meewerken. Beide werken zonder server
en zonder verbinding naar buiten.

### Gekoppeld bestand volgen

In Chrome en Edge onthoudt de app het bestand dat je opende of opsloeg. De agent
wijzigt dat bestand op schijf. De app ziet de wijziging en neemt die over.

- **Kijken.** Zolang het tabblad zichtbaar is, kijkt de app elke 3 seconden naar de
  datum en grootte van het bestand. Alleen als die anders zijn, leest hij de inhoud.
  Is de inhoud gelijk aan wat de app het laatst las of schreef, dan gebeurt er niets.
  Een verborgen tabblad kijkt niet; bij terugkomen kijkt het meteen.
- **Controle.** De nieuwe inhoud gaat door `lees()`, met migraties en de volledige
  controle. Lukt dat niet, bijvoorbeeld omdat het bestand half geschreven is, dan
  probeert de app het de volgende keer opnieuw. Na drie mislukte pogingen op rij
  meldt hij de fout één keer. Hij schrijft nooit terug naar aanleiding van een
  wijziging van buiten.
- **Geen eigen wijzigingen.** Heb je niets gewijzigd sinds het laatste lezen of
  opslaan, dan vervangt de app het model. Dat is één stap die je ongedaan kunt
  maken. Scherm en keuze blijven staan als ze nog bestaan. Een melding zegt dat het
  bestand buiten de app is gewijzigd.
- **Wel eigen wijzigingen.** Dan opent de app Actualiseren met het bestand als
  ander model. Jij kiest per verschil. Kies je **Neem over**, dan geldt het bestand
  als gelezen. Opslaan waarschuwt dan niet meer voor die wijziging. Kies je
  Annuleer, dan vraagt de app niet opnieuw naar dezelfde inhoud. Opslaan waarschuwt
  dan wel, net als bij een wijziging door een ander.
- **Niet alles past.** Valt bij de controle iets weg, dan vervangt de app het model
  niet stil. Hij toont eerst wat wegvalt en opent daarna Actualiseren. Is het
  model in het bestand gelijk aan het open model, dan onthoudt de app alleen de
  nieuwe inhoud.
- **PDF.** Heeft een ander programma een PDF gewijzigd, dan neemt de app die niet
  over. Hij meldt dat één keer. Open het bestand opnieuw om het te zien.
- **Wachten.** Staat er een formulier open met wijzigingen, dan wacht de app tot je
  het bewaart of annuleert. De app wacht ook zolang Actualiseren of een venster
  open staat, en tijdens het opslaan.
- **Uitzetten.** Onder Bestand staat "Wijzigingen in het bestand volgen". Dat staat
  aan zodra er een gekoppeld bestand is.
- Firefox en Safari kennen geen gekoppeld bestand. Daar werkt alleen de console.

### Automatisch opslaan

In Chrome en Edge slaat de app zelf op in het gekoppelde bestand.

- **Wanneer.** 2 seconden nadat de laatste wijziging is bewaard. Een open formulier
  met wijzigingen telt niet: de app wacht tot je het bewaart of annuleert. Tijdens
  Actualiseren slaat de app ook niet op.
- **Hoe.** Precies zoals Opslaan: eerst het bestand opnieuw lezen. Is het buiten de
  app gewijzigd, dan schrijft de app niet. Dan volgt dezelfde weg als bij
  "Gekoppeld bestand volgen": Actualiseren met het bestand als ander model.
- **Fout.** Mislukt het schrijven, dan meldt de app dat één keer. Het model blijft
  "Niet opgeslagen" en de herstelkopie blijft staan. De volgende wijziging probeert
  het opnieuw.
- **Toestemming.** Na Openen mag de browser alleen lezen. De app kan niet zelf om
  schrijfrecht vragen; dat kan alleen na een klik of toets. Tot je één keer zelf
  opslaat, meldt de app dat één keer.
- **Na Annuleer in Actualiseren** schrijft de app niet automatisch over de
  wijziging van buiten heen. Sla zelf op; de app waarschuwt dan zoals altijd.
- **Uitzetten.** Onder Bestand staat "Automatisch opslaan". Het staat aan zodra er
  een gekoppeld bestand is. De status bovenaan zegt "Automatisch opgeslagen".
- Firefox en Safari kennen geen gekoppeld bestand. Daar blijft de herstelkopie de
  vangnet; downloaden gebeurt alleen als jij dat vraagt.

### Console voor een agent

De app heeft een klein object `window.dreigingsmodel`. Een agent die de browser
bestuurt, zoals Claude in Chrome, gebruikt het om mee te kijken en in te voeren.

| Functie | Doet |
| --- | --- |
| `versie` | Datamodel versie. |
| `model()` | Een kopie van het model als modeltekst (JSON). |
| `waar()` | Scherm, gekozen bedreiging, maatregel en transactie, en het open formulier. |
| `ga(scherm, id)` | Gaat naar een scherm en kiest daar een onderdeel. |
| `zet(soort, velden)` | Maakt of wijzigt een onderdeel. |
| `weg(soort, id)` | Verwijdert een onderdeel, met dezelfde regels als de knop. |
| `controle()` | De punten van het scherm Controle als lijst. |

- `zet` en `weg` gaan door dezelfde controle als het formulier. Elke aanroep is één
  stap die je ongedaan kunt maken. Een fout komt terug als `{fout}`, met dezelfde
  tekst als in het formulier.
- `zet` zonder `id` maakt een nieuw onderdeel met het volgende nummer. Met een `id`
  dat bestaat, wijzigt `zet` alleen de velden die je noemt. De velden heten zoals in
  het formulier, ook koppelingen zoals `dekt`, `bevat` en `el`.
- `zet` neemt alleen waarden aan die het formulier ook kan geven: tekst, een waarde
  uit de keuzelijst, of een nummer dat in de keuzelijst staat. Daarna gaat het hele
  model door `lees()`, net als bij Actualiseren. Past het niet, dan verandert er
  niets.
- Gevolgen zijn een gesloten lijst. De console wijzigt en verwijdert ze niet.
  Beschikbaarheid, effect per bedreiging en restrisico zet de console niet.
- De console schrijft zelf niets naar schijf. Staat automatisch opslaan aan, dan
  slaat de app een wijziging via de console op zoals elke andere wijziging.
- Staat er een formulier open met wijzigingen, dan weigeren `zet`, `weg` en `ga`.
  Een open formulier zonder wijzigingen sluit de console eerst.

## Dreigingsmodel

Het gaat om de gebruiker en om bronhouders die in het model staan. Grenzen:
tussen een aangeleverd bestand en de app, tussen de app en andere pagina's in
dezelfde browser, en tussen gebruikers die een bestand delen.

| # | STRIDE | Dreiging | Maatregel |
| --- | --- | --- | --- |
| L1 | T, E | Een modelbestand bevat HTML of script. De app voert het uit en kan dan het open bestand wijzigen. | Controle bij het openen. Elke tekst gaat door `esc`. Een Content Security Policy (een regel die de browser afdwingt) staat alleen het eigen script toe, op basis van zijn hash. Opmaak in de pagina zelf blijft toegestaan, want de kaart gebruikt die. |
| L2 | I | De app of een bestand stuurt inhoud naar buiten. | De policy verbiedt verbindingen, formulierdoelen en externe beelden en lettertypen. Naar een andere pagina gaan verbiedt hij niet; daarvoor is eerst een script nodig, zie L1. De app maakt geen links van tekst uit een bestand. |
| L3 | I | Het bestand komt bij iemand terecht voor wie het niet bedoeld is. | De app kan dit niet tegenhouden en versleutelt niet. Bij "Opslaan als" staat dat het bestand leesbaar is voor iedereen die het heeft. Deel het via een plek met toegangsbeheer. |
| L4 | I | Inhoud blijft achter in de browser op een gedeelde computer. | De kopie verdwijnt na opslaan in een bestand. Knop "Wis herstelkopieën". |
| L5 | I | Een andere lokale pagina leest de herstelkopie. In Chrome delen alle pagina's die je als lokaal bestand opent dezelfde opslag. | De app bewaart geen toegang tot bestanden in de browser. Zie verder L4. Het scherm Uitleg noemt dit restrisico. |
| L6 | T | Twee mensen bewerken hetzelfde bestand; het werk van één verdwijnt. | Vergelijking met de laatst bekende inhoud voor elke keer opslaan. Niet in Firefox en Safari; daar ontstaat steeds een nieuw bestand. |
| L7 | T, D | Het opslaan mislukt halverwege of de browser stopt. | Vervangen pas als alles geschreven is. De herstelkopie verdwijnt pas daarna. Waarschuwing bij sluiten, en vooraf bij Opslaan als. |
| L8 | T | Een bestand is deels ongeldig en verliest bij opslaan ongemerkt gegevens. | Lijst vooraf met wat wegvalt; opslaan is een eigen handeling. |
| L9 | D | Een groot of vreemd bestand laat de browser vastlopen. | Grenzen op de grootte van het bestand, het aantal items, het aantal systemen en stromen per variant en de lengte van tekst. De grenzen staan in `GRENS` in `src/bestand.js`: 5 MB, 2000 items per soort, 200 stromen en 100 systemen per variant, 30 partijen en 20.000 tekens per veld. Op die grens tekent de kaart binnen een seconde. |
| L10 | R | Niet te zien wie een restrisico accepteerde. | Geen maatregel. Het scherm Uitleg zegt dit. Leg besluiten apart vast. |
| L11 | T | Iemand deelt een aangepaste versie van de app. | De app hoort van een vertrouwde plek te komen. `bouw.py` geeft steeds hetzelfde bestand, zodat je de hash kunt vergelijken. |
| L12 | I | Inhoud van een echt model zit in de app of de openbare repo. | Het voorbeeld is verzonnen en het startmodel komt uit een openbare gids. `.gitignore` sluit modelbestanden uit. Staat er lokaal een register, dan zoekt een test in de app naar teksten daaruit. |
| L14 | I | Iemand deelt de PDF en weet niet dat het hele model erin zit, ook wat later uit beeld is gehaald. | De eerste bladzijde en het venster Opslaan als zeggen dit. De bijlage bevat alleen het huidige model, geen geschiedenis. |
| L15 | T | De leesbare tekst en de bijlage verschillen, doordat iemand de PDF bewerkte. Een lezer besluit op iets anders dan in het model staat. | De eerste bladzijde zegt dat de bijlage leidend is. Beide ontstaan steeds samen bij opslaan. De app kan bewerken niet ontdekken; daarvoor is een handtekening nodig. Restrisico. |
| L16 | D | Een bijlage is klein ingepakt en wordt enorm bij het uitpakken. | Uitpakken stopt bij 7,5 MB per bijlage; daarna geldt de grens van 5 MB voor een model. De app pakt alleen bijlagen uit, samen hooguit 10 MB en hooguit 20 stuks. PDF-bestanden tot 25 MB. |
| L17 | T, E | Tekst uit het model breekt uit de PDF-structuur en voegt een script of link toe. | Elke tekst gaat als hexadecimale reeks de PDF in. Namen en structuur zijn vast. |
| L18 | T | Iemand neemt ongemerkt een verkeerde of kwaadaardige wijziging over, bijvoorbeeld een gewijzigde maatregel. | Bij een verschil blijft de eigen waarde staan tot de gebruiker kiest. De verschillen zijn per woord gemarkeerd. De knop noemt de aantallen. Overnemen is ongedaan te maken. De app weet niet van wie een bestand komt. |
| L19 | T | Twee verschillende onderdelen met hetzelfde nummer lopen in elkaar over. | De regels bij Koppelen. Elke koppeling is zichtbaar en los te maken. |
| L20 | T | Samenvoegen laat losse verwijzingen of een onleesbaar model achter. | Controle vooraf. Past het resultaat niet, dan verandert er niets. |
| L21 | D | Twee grote modellen laten de browser vastlopen. | Dezelfde grenzen als bij openen. Een lange lijst verschijnt in delen. Woorden vergelijken stopt bij 400 woorden. |
| L22 | I | Andere pagina's op hetzelfde `github.io`-adres kunnen de herstelkopie lezen. | Dezelfde eigenaar beheert die pagina's. Voor gevoelige modellen: download de app en open die lokaal, of wis de herstelkopie. Het scherm Uitleg noemt dit. |
| L23 | T, E | Een tekst die begint met `=`, `+`, `-` of `@` wordt in de spreadsheet een formule, en haalt daar bijvoorbeeld gegevens op. | De app zet er bij kopiëren een apostrof voor en haalt die bij overnemen weer weg. |
| L24 | I | De lijst met bedreigingen komt via het klembord bij meer mensen terecht. | Kopiëren is een eigen handeling. Het venster zegt dat iedereen met toegang tot de spreadsheet de inhoud kan lezen. Alleen de kolommen hierboven gaan mee. |
| L25 | T | Een expert wijzigt in de spreadsheet een nummer of tekst, en een andere bedreiging verandert mee. | Alles loopt via het scherm Actualiseren, waar de eigen tekst blijft staan tot de redacteur kiest. Twee verschillende nieuwe teksten bij één nummer meldt de app. |
| L26 | D | Een grote of vreemde lijst laat de browser vastlopen of maakt het model onleesbaar. | Hooguit 5 MB en 5000 rijen. Het resultaat gaat door dezelfde controle als een bestand. |
| L27 | T | Een expert vinkt een transactie aan en ziet niet dat de bedreiging daarmee bij elk patroon gaat spelen. | Het formulier zegt dat aanvinken alle patronen geldt, en toont "deels" als het niet overal speelt. De precieze plekken staan eronder. Niets is bewaard tot de expert op Bewaar drukt. |
| L29 | T | Een expert koppelt in het scherm Transacties een bedreiging, en die gaat ongemerkt bij alle patronen spelen. | Het scherm zegt dat koppelen alle stromen en patronen geldt, toont "deels" en meldt elke wijziging met Ongedaan. |
| L30 | I, T | Een bestand bevat een effect met een onbekende waarde of bij iets dat niet bestaat. | De controle bij openen laat zulke effecten weg en meldt dat. |
| L31 | T | Een transactie zonder kaart lijkt af, terwijl er nog geen variant of scenario bij hoort. Bedreigingen erop tellen dan in geen enkele variant mee. | Het scherm Transacties zegt "Nog niet op de kaart". Het scherm Controle noemt zulke stromen. |
| L32 | T | Een stroom krijgt later een variant, en de bedreigingen erop blijven buiten die variant. | Bij bewaren van de stroom krijgen de bedreigingen op die stroom de nieuwe variant en het scenario erbij. |
| L33 | T, D | Een maatregel bestaat via andere uit zichzelf. Dekking rekenen loopt dan eindeloos door. | Bewaren weigert een kring. Openen haalt kringen weg en meldt dat. Rekenen onthoudt wat al bezocht is. |
| L34 | T | Bij het omzetten van een oud bestand gaat de keuze per variant verloren, en niemand ziet dat. | De omzetting zet variant, keuze en reden in de beschrijving, en meldt de omzetting bij openen. |
| L35 | T | De app leest een half geschreven bestand. | `lees()` controleert alles. Een mislukte poging telt niet; de app probeert later opnieuw en schrijft nooit terug. |
| L36 | T, R | Een wijziging van buiten overschrijft werk dat de gebruiker nog niet opsloeg. | Bij eigen wijzigingen gaat het via Actualiseren. Een open formulier blokkeert het overnemen. Overnemen is één stap die je ongedaan kunt maken. |
| L37 | R | De gebruiker ziet niet dat een agent iets wijzigde. | Een melding bij elke overname. Actualiseren toont elk verschil. Elke console-aanroep is een eigen stap in Ongedaan maken. |
| L38 | E, T | Een andere pagina of een script roept de console aan. | Een andere herkomst kan niet bij `window`. Elk `file://`-bestand heeft in Chrome een eigen herkomst. Een script dat al in de pagina draait, kon het model al wijzigen; de console geeft het niet meer macht. Op `github.io` kan een pagina van dezelfde eigenaar de app in een venster openen en de console gebruiken; zie L22. Invoer gaat door dezelfde controle en `esc` als het formulier (L1), en alleen met waarden die het formulier ook kan geven. Gevolgen wijzigt de console niet. |
| L39 | D | Kijken naar een groot bestand vertraagt de app. | Eerst alleen datum en grootte. Geen kijken als het tabblad verborgen is. |
| L40 | T | Automatisch opslaan schrijft een vergissing meteen naar het gedeelde bestand. | Ongedaan maken werkt daarna nog, en opslaan schrijft dan de herstelde versie. Uitzetten kan. Staat het bestand in versiebeheer, dan blijft een oudere versie terug te halen. |
| L41 | T | Automatisch opslaan en een agent schrijven tegelijk. Eén wijziging gaat verloren. | Voor elk schrijven leest de app het bestand opnieuw en schrijft niet als het anders is. Er blijft een kort moment tussen lezen en schrijven, zoals bij gewoon Opslaan. |
| L28 | T | Een expert wijzigt via een bedreiging een maatregel, en die verandert ook bij andere bedreigingen. | Het maatregelformulier toont bij Dekt bedreigingen alle bedreigingen waar hij bij hoort. Bewaren meldt de wijziging en is ongedaan te maken. |

## Testen

- Model: openen en weer opslaan geeft dezelfde tekst; kapotte en kwaadaardige
  bestanden; een hogere versie; een kring in Bestaat uit.
- Versies: een bestand van versie 1 gaat door alle migraties; elke oude versie heeft
  een stap; de PDF noemt de versie.
- Samengestelde maatregelen: dekking via onderdelen, een kring weigeren bij bewaren,
  wat overblijft per maatregel, de melding als de dekking verandert, de keuze in de
  bowtie.
- Opslag, met echte bestandsverwijzingen uit de privé-opslag van de browser op
  localhost (die werkt niet bij `file://`): opslaan, opslaan tijdens een wijziging, wijziging door een ander, mislukt schrijven, herstellen, wissen,
  volle opslag.
- Meewerken met een agent, met een nagemaakt bestand: volgen (niets, overnemen,
  Actualiseren, kapot bestand, open formulier, uitzetten), automatisch opslaan
  (opslaan, wachten, wijziging van buiten, fout, uitzetten) en de console.
- Alle schermen, ook met een leeg model.
- Policy: een ingevoegd script draait niet.
- Downloaden en openen zonder File System Access API.
- Snelheid op de grens.

Firefox en Safari zijn niet getest. De tests draaien in Chromium; daar is de manier
van werken zonder File System Access API nagebootst.
