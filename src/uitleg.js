/* Uitleg bij elk veld: [korte hulptekst, uitleg achter de (i)]. Daarna de teksten van het scherm Uitleg. */
const UITLEG={
 "bedreiging": {
  "t": [
   "Wat overkomt de geraakte partij? Laat weg hoe de aanvaller binnenkwam.",
   "**Waarvoor:** dit is de kern. Alle maatregelen en restrisico's hangen hieraan.\n\nSchrijf vanuit de partij die zelf niet gehackt is, meestal de bronhouder. Dat is de zorgaanbieder die de gegevens bewaart.\n\n**Voorbeeld:** De bronhouder verstrekt gegevens aan een raadpleger die geldig lijkt, maar waarvan een ander de sleutel gebruikt."
  ],
  "k": [
   "Hooguit zes woorden.",
   "**Waarvoor:** deze naam staat op de kaart en in de bowtie, waar weinig ruimte is. Zonder korte naam staat daar het begin van de hele zin.\n\n**Voorbeeld:** Onterecht bevragen."
  ],
  "c": [
   "Wat voor soort schade is het? Kies de vraag die het beste past.",
   "STRIDE is een vaste lijst van zes vragen. Zo vergeet je geen soort bedreiging.\n\n**Spoofing:** doet iemand zich voor als een ander?\n\n**Tampering:** kan iemand gegevens ongemerkt veranderen?\n\n**Repudiation:** kan iemand achteraf ontkennen wat er gebeurd is?\n\n**Information disclosure:** ziet iemand gegevens die niet voor die persoon bedoeld zijn?\n\n**Denial of service:** werkt de uitwisseling niet meer?\n\n**Elevation of privilege:** kan iemand meer dan waarvoor toestemming is?\n\nBekijk de vraag vanuit de geraakte partij."
  ],
  "o": [
   "Komt het door een vergissing, opzet of een storing?",
   "**Waarvoor:** een andere oorzaak vraagt vaak een andere maatregel.\n\nVerschilt alleen de oorzaak? Maak dan twee bedreigingen."
  ],
  "p": [
   "Waar ontstaat de bedreiging?",
   "**Extern:** buiten alle partijen.\n\n**Netwerk:** op de verbinding.\n\n**Intern bij een partij:** binnen de geraakte partij zelf.\n\n**Beheer van een voorziening:** bij een gedeelde voorziening, zoals een register of schakelpunt.\n\n**Betrokken partij:** een andere deelnemer, zoals een raadpleger, die geldig lijkt maar gecompromitteerd is."
  ],
  "el": [
   "Op welk systeem of welke stroom gebeurt dit? Meer dan één mag.",
   "**Waarvoor:** zo komt de bedreiging op de kaart te staan, en zie je welke plekken een bedreiging allemaal raakt.\n\nEen ID met een E is een systeem of persoon. Een ID met een F is een stroom.\n\nKan dezelfde partij of persoon dit in meer uitwisselingen doen? Koppel dan de plekken in al die uitwisselingen."
  ],
  "va": [
   "In welke varianten speelt dit?",
   "Een variant is één manier om de uitwisseling technisch te bouwen. Dezelfde bedreiging kan bij meer varianten horen.\n\nLeeg betekent: nog niet ingedeeld."
  ],
  "sc": [
   "In welke scenario's speelt dit?",
   "Een scenario beschrijft wat er in de zorg gebeurt, los van de techniek. Bijvoorbeeld: een arts raadpleegt het dossier bij een ander ziekenhuis."
  ],
  "gr": [
   "Over welke grens gaat het verkeer op deze plek?",
   "Een vertrouwensgrens is de plek waar gegevens van de ene naar de andere verantwoordelijke gaan. Daar moet je opnieuw controleren wie er aan de andere kant staat."
  ],
  "rw": [
   "Gaat het om één verbinding of partij, of om alle?",
   "**Waarvoor:** het laat zien hoe ver de schade bij de geraakte partij gaat.\n\nTel alleen wat de schade bij de geraakte partij vergroot. Meer gehackte systemen vergroten die schade meestal niet."
  ],
  "bp": [
   "Van hoeveel patiënten van de geraakte partij?",
   "Kies wat er kan gebeuren als het misgaat, niet hoe waarschijnlijk het is. Dit is een beschrijving, geen score."
  ],
  "bz": [
   "Hoeveel zorgaanbieders die zelf niet gehackt zijn?",
   "Tel de gehackte partij niet mee. Die is een gegeven."
  ],
  "h": [
   "Waarom dit bereik? Schrijf vanuit de geraakte partij, zonder geschatte getallen.",
   "**Waarvoor:** een ander moet kunnen nagaan hoe je aan het bereik komt.\n\n**Voorbeeld:** De bronhouder controleert alleen of de raadpleger bekend is. Daarom kan één raadpleger elke patiënt van de bronhouder opvragen."
  ],
  "dekt": [
   "Welke maatregelen helpen tegen deze bedreiging?",
   "Koppel een maatregel ook als hij maar een deel oplost. Wat er overblijft, leg je per maatregel vast in de bowtie."
  ],
  "terug": [
   "Welke verhalen laten zien hoe dit kan beginnen?",
   "Een pre-mortemverhaal doet alsof het al is misgegaan en vertelt hoe. Deze verhalen staan links in de bowtie."
  ],
  "leidt": [
   "Kies uit de vaste lijst.",
   "Een gevolg is een feit: wat is er gebeurd met de gegevens? Er staat geen oordeel bij over hoe erg het is. De lijst is vast, zodat bedreigingen vergelijkbaar blijven."
  ],
  "b": [
   "Leg uit waarom dit kan gebeuren, ook als elke partij zich aan de afspraken houdt.",
   "**Waarvoor:** iemand die er niet bij was, moet het kunnen volgen.\n\nSchrijf vanuit de geraakte partij. Wat ziet die wel, en wat niet?"
  ],
  "id": [
   "",
   "De ID is de vaste, korte code van dit onderdeel. Je ziet die terug op de kaart en in alle lijsten.\n\nWijzig je de ID, dan wijzigen alle verwijzingen in dit model mee. Verwijzingen buiten dit bestand niet."
  ]
 },
 "maatregel": {
  "t": [
   "Wat gebeurt er precies, en wie doet het?",
   "**Kernvraag:** wat kan de geraakte partij controleren of begrenzen dat de andere partij niet zelf kan invullen?\n\n**Voorbeeld:** De bronhouder controleert bij elk verzoek of er een behandelrelatie is."
  ],
  "f": [
   "Wat doet de maatregel: voorkomen, ontdekken, beperken of herstellen?",
   "**Waarvoor:** dit bepaalt de plek in de bowtie.\n\nEen maatregel die voorkomt, staat links: de bedreiging treedt niet op. Alle andere staan rechts: ze helpen als het toch gebeurt."
  ],
  "w": [
   "Welke partijen moeten iets doen? Meer dan één mag.",
   "**Waarvoor:** zo zie je wie het werk en de kosten krijgt. Moeten veel partijen iets doen, dan duurt invoeren langer."
  ],
  "kosten": [
   "Kosten van het invoeren, in grote stappen.",
   "Een grove indeling is genoeg. Het gaat om vergelijken, niet om een begroting."
  ],
  "beheer": [
   "Moet iemand dit later steeds opnieuw doen?",
   "**Voorbeeld:** certificaten vernieuwen of een lijst met raadplegers bijhouden. Werk dat terugkomt, wordt vaak vergeten als het nergens staat."
  ],
  "merk": [
   "Merkt een zorgverlener of patiënt hier iets van?",
   "Denk aan een extra scherm, langer wachten of opnieuw inloggen."
  ],
  "blok": [
   "Kan de maatregel iemand tegenhouden die wel toegang moet hebben?",
   "**Waarvoor:** in de zorg is onterecht blokkeren ook schade. Denk aan spoed."
  ],
  "dep": [
   "Welke maatregel moet er eerst zijn?",
   "Laat leeg als de maatregel op zichzelf werkt."
  ],
  "tv": [
   "Wat doe je als deze maatregel niet haalbaar is?",
   "**Waarvoor:** zo is er een tweede keus als invoeren niet lukt."
  ],
  "x": [
   "Wanneer werkt deze maatregel niet?",
   "**Waarvoor:** dit laat zien waar het restrisico vandaan komt. De tekst staat in de bowtie bij de maatregel.\n\n**Voorbeeld:** een maximum aantal verzoeken per raadpleger werkt niet als de aanvaller veel raadplegers tegelijk beheerst."
  ],
  "dekt": [
   "Tegen welke bedreigingen helpt dit?",
   "Koppel alleen bedreigingen waarbij je kunt uitleggen wat de maatregel verandert."
  ],
  "bevat": [
   "Uit welke maatregelen bestaat deze maatregel? Laat leeg als hij direct inzetbaar is.",
   "**Waarvoor:** zo groepeer je maatregelen die je samen invoert. Een maatregel met onderdelen heet samengesteld. Een onderdeel kan zelf ook weer onderdelen hebben.\n\nEen samengestelde maatregel helpt tegen alles waar hij zelf of zijn onderdelen tegen helpen. Het effect per bedreiging komt van de onderdelen.\n\nEen maatregel kan niet uit zichzelf bestaan, ook niet via andere maatregelen. De app weigert dat.\n\n**Voorbeeld:** Controle vooraf bestaat uit een controle van het adres en een controle van de ontvanger."
  ],
  "bs": [
   "Waar bestaat deze maatregel al?",
   "Kies per sector of stelsel wat nu zo is, niet wat gepland is. Plannen zet je in de toelichting.\n\nStaat een sector er niet bij? Maak die aan onder Alles, Contexten."
  ],
  "b": [
   "Hoe werkt de maatregel? Schrijf wat iemand nodig heeft om die te beoordelen.",
   ""
  ],
  "id": [
   "",
   "De ID is de vaste, korte code van dit onderdeel. Je ziet die terug op de kaart en in alle lijsten.\n\nWijzig je de ID, dan wijzigen alle verwijzingen in dit model mee. Verwijzingen buiten dit bestand niet."
  ]
 },
 "context": {
  "t": [
   "Naam van de sector of het stelsel.",
   "**Waarvoor:** een maatregel kan in de ene sector al bestaan en in de andere niet."
  ],
  "s": [
   "Is het een sector of een stelsel?",
   "Een **sector** is een deel van de zorg, zoals de huisartsenzorg. Een **stelsel** is een set afspraken en voorzieningen waar partijen aan meedoen."
  ],
  "b": [
   "Wat hoort hier wel en niet bij?",
   ""
  ],
  "id": [
   "",
   "De ID is de vaste, korte code van dit onderdeel. Je ziet die terug op de kaart en in alle lijsten.\n\nWijzig je de ID, dan wijzigen alle verwijzingen in dit model mee. Verwijzingen buiten dit bestand niet."
  ]
 },
 "gevolg": {
  "t": [
   "Een feitelijke toestand, zonder weging.",
   "**Goed:** gegevens zijn gezien door iemand die ze niet mocht zien.\n\n**Niet goed:** ernstig datalek. Dat is een oordeel."
  ],
  "e": [
   "Welke eigenschap van de gegevens is aangetast?",
   "**Vertrouwelijkheid:** alleen wie het mag, ziet de gegevens.\n\n**Integriteit:** de gegevens kloppen en zijn niet stiekem veranderd.\n\n**Beschikbaarheid:** de gegevens zijn er als je ze nodig hebt.\n\n**Verantwoording:** achteraf is na te gaan wie wat heeft gedaan."
  ],
  "leidt": [
   "Welke bedreigingen kunnen dit gevolg hebben?",
   "Deze koppeling bepaalt wat rechts in de bowtie staat."
  ],
  "b": [
   "Wanneer is dit gevolg van toepassing?",
   ""
  ],
  "id": [
   "",
   "De ID is de vaste, korte code van dit onderdeel. Je ziet die terug op de kaart en in alle lijsten.\n\nWijzig je de ID, dan wijzigen alle verwijzingen in dit model mee. Verwijzingen buiten dit bestand niet."
  ]
 },
 "scenario": {
  "t": [
   "Wat gebeurt er in de zorg? Eén korte zin.",
   "**Voorbeeld:** een arts raadpleegt gegevens bij een andere zorgaanbieder. Noem geen techniek; die staat bij de variant."
  ],
  "initiator": [
   "Wie zet de uitwisseling in gang? Een partij of een systeem.",
   "Beschrijf de rol, niet een bepaalde organisatie. Bijvoorbeeld: het systeem van de raadpleger, of de ontvanger van een notificatie.\n\nDe initiator hoeft niet de bedoelde partij te zijn. Bij een fout of een aanval is dat juist een ander."
  ],
  "trigger": [
   "Welke gebeurtenis start de uitwisseling?",
   "Bijvoorbeeld: een verwijzing, een opname, een vraag van de patiënt, of een ontvangen notificatie. Noem de gebeurtenis zoals de initiator die ziet."
  ],
  "grondslag": [
   "Waarom mag de raadpleger de gegevens zien?",
   "Beschrijf de reden in gewone woorden, zoals een behandelrelatie of toestemming. Verwijs niet naar wetsartikelen; juristen toetsen dat later."
  ],
  "gegevens": [
   "Welke gegevens, en van hoeveel patiënten?",
   "**Waarvoor:** dit bepaalt wat er kan uitlekken of fout kan gaan."
  ],
  "inter": [
   "Zit er iemand achter het scherm, of loopt het vanzelf?",
   "Een systeem dat zonder mens opvraagt, kan in korte tijd veel meer verzoeken doen."
  ],
  "b": [
   "Wat is er verder belangrijk om het scenario te begrijpen?",
   ""
  ],
  "varSc": [
   "Op welke manieren kan deze uitwisseling gebouwd worden?",
   "Elke variant heeft een eigen kaart."
  ],
  "id": [
   "",
   "De ID is de vaste, korte code van dit onderdeel. Je ziet die terug op de kaart en in alle lijsten.\n\nWijzig je de ID, dan wijzigen alle verwijzingen in dit model mee. Verwijzingen buiten dit bestand niet."
  ]
 },
 "variant": {
  "t": [
   "Hoe wordt de uitwisseling technisch gebouwd?",
   "**Voorbeeld:** rechtstreeks tussen twee systemen, of via een landelijk schakelpunt.\n\nElke variant heeft een eigen kaart. Teken twee manieren nooit door elkaar; maak dan twee varianten."
  ],
  "inVar": [
   "Welke systemen, stromen en grenzen horen bij deze variant?",
   "Alles wat je hier kiest, komt op de kaart. Je kunt ook op de kaart zelf iets toevoegen."
  ],
  "b": [
   "Hoe werkt deze bouwwijze? Een paar zinnen is genoeg.",
   ""
  ],
  "varSc": [
   "Voor welke scenario's is dit een bouwwijze?",
   ""
  ],
  "id": [
   "",
   "De ID is de vaste, korte code van dit onderdeel. Je ziet die terug op de kaart en in alle lijsten.\n\nWijzig je de ID, dan wijzigen alle verwijzingen in dit model mee. Verwijzingen buiten dit bestand niet."
  ]
 },
 "partij": {
  "t": [
   "Noem de rol, niet een bepaalde organisatie.",
   "**Voorbeeld:** De bronhouder, of beheerder van het register."
  ],
  "soort": [
   "Wat doet deze partij in de uitwisseling?",
   "**Bronhouder:** bewaart de gegevens. Dit is meestal de bronhouder, en staat rechts op de kaart.\n\n**Raadpleger:** vraagt de gegevens op.\n\n**Voorziening:** iets gemeenschappelijks, zoals een register.\n\nDe soort bepaalt de kleur op de kaart."
  ],
  "bijPa": [
   "Welke systemen beheert deze partij?",
   "Deze systemen staan op de kaart in het gebied van deze partij."
  ],
  "b": [
   "Waar is deze partij voor verantwoordelijk?",
   ""
  ],
  "id": [
   "",
   "De ID is de vaste, korte code van dit onderdeel. Je ziet die terug op de kaart en in alle lijsten.\n\nWijzig je de ID, dan wijzigen alle verwijzingen in dit model mee. Verwijzingen buiten dit bestand niet."
  ]
 },
 "element": {
  "t": [
   "Naam van het systeem of de persoon, of wat er door de stroom gaat.",
   "**Systeem:** noem de functie, zoals autorisatieserver.\n\n**Stroom:** noem wat er verstuurd wordt, zoals verzoek om gegevens.\n\n**Persoon:** noem de rol, zoals zorgverlener. Noem geen namen van echte mensen."
  ],
  "y": [
   "Is het een systeem, een opslag, een persoon of een stroom?",
   "**Waarvoor:** dit bepaalt hoe het op de kaart staat en welke STRIDE-vragen erbij horen.\n\nEen **datastroom** is een pijl tussen twee systemen. Een antwoord dat teruggaat, is een eigen stroom.\n\nEen **persoon** is een mens die een systeem gebruikt, zoals een zorgverlener. Een persoon staat met een poppetje op de kaart. Gebruikt dezelfde persoon meer uitwisselingen? Zet die persoon dan in al die varianten. Onder Bedreigingen, Per partij of persoon zie je alles bij elkaar."
  ],
  "rol": [
   "Wat doet dit in de uitwisseling?",
   "**Voorbeeld:** geeft toegangsbewijzen uit."
  ],
  "aantal": [
   "Hoeveel organisaties hebben zo'n systeem?",
   "Een ruwe schatting is genoeg. Het laat zien of een maatregel bij één of bij honderden partijen moet worden ingevoerd."
  ],
  "stap": [
   "Alleen voor stromen. Naam van de stap, zoals Toegang vragen.",
   "**Waarvoor:** op de kaart kun je één stap tegelijk bekijken. Stromen met dezelfde stapnaam horen bij elkaar. Schrijf de naam dus steeds hetzelfde."
  ],
  "inVar": [
   "In welke varianten komt dit voor?",
   "Een systeem kan in meer varianten voorkomen. De plaats van een stroom is overal hetzelfde; verschilt die, maak dan twee stromen."
  ],
  "inSc": [
   "Bij welke scenario's is dit nodig?",
   "Laat leeg als je het nog niet weet. De kaart gebruikt alleen de variant."
  ],
  "bijPa": [
   "Bij welke partij hoort dit systeem of deze persoon?",
   "**Waarvoor:** op de kaart staan systemen van dezelfde partij in hetzelfde gebied. Zo zie je waar gegevens van de ene naar de andere partij gaan."
  ],
  "van": [
   "Welk systeem verstuurt?",
   "De pijl op de kaart begint hier."
  ],
  "naar": [
   "Welk systeem ontvangt?",
   "De pijl op de kaart eindigt hier."
  ],
  "over": [
   "Over welke grens gaat deze stroom?",
   "Een vertrouwensgrens staat op de kaart als water tussen twee partijen. Daar verandert wie verantwoordelijk is."
  ],
  "b": [
   "Wat gebeurt hier? Hier staat ook waarom een STRIDE-vraag niet speelt.",
   ""
  ],
  "id": [
   "",
   "De ID is de vaste, korte code van dit onderdeel. Je ziet die terug op de kaart en in alle lijsten.\n\nWijzig je de ID, dan wijzigen alle verwijzingen in dit model mee. Verwijzingen buiten dit bestand niet."
  ]
 },
 "grens": {
  "t": [
   "Tussen welke partijen ligt de grens?",
   "Een vertrouwensgrens is de plek waar de verantwoordelijkheid wisselt. Aan de ene kant weet je wat er gebeurt, aan de andere kant niet.\n\n**Voorbeeld:** tussen raadpleger en bronhouder."
  ],
  "inVar": [
   "In welke varianten bestaat deze grens?",
   "De grens komt op de kaart als er een stroom overheen gaat."
  ],
  "over": [
   "Welke stromen gaan over deze grens?",
   "Elke stroom over een grens verdient extra aandacht: wat controleert de ontvanger?"
  ],
  "b": [
   "Wie is aan elke kant verantwoordelijk?",
   ""
  ],
  "id": [
   "",
   "De ID is de vaste, korte code van dit onderdeel. Je ziet die terug op de kaart en in alle lijsten.\n\nWijzig je de ID, dan wijzigen alle verwijzingen in dit model mee. Verwijzingen buiten dit bestand niet."
  ]
 },
 "premortem": {
  "t": [
   "Kort en concreet: wat ging er mis?",
   "Een pre-mortem doet alsof het al is misgegaan. Je vertelt terug hoe dat kwam. Zo vind je bedreigingen die je met een vaste lijst mist.\n\n**Voorbeeld:** een oud-medewerker kon nog inloggen en vroeg dossiers op."
  ],
  "p": [
   "Waar begon het?",
   "Dit is de plek waar de aanvaller binnenkwam of de fout ontstond. In de bowtie staan verhalen met dezelfde plek bij elkaar."
  ],
  "o": [
   "Kwam het door een vergissing, opzet of een storing?",
   "Kies wat het begin was. Een aanvaller die een vergissing gebruikt, is opzet."
  ],
  "bev": [
   "Alleen invullen als het verhaal bij geen enkele bedreiging past.",
   "**Waarvoor:** past een verhaal nergens, dan mist er iets in het model. Schrijf hier wat er ontbreekt."
  ],
  "terug": [
   "Bij welke bedreigingen hoort dit verhaal?",
   "De route naar binnen staat in het verhaal. De bedreiging zelf beschrijft alleen wat de geraakte partij overkomt."
  ],
  "b": [
   "Wat gebeurde er, wie had er last van en hoe kwam het uit?",
   "Vertel het als een kort verhaal, alsof het al gebeurd is.\n\nOok de route naar binnen hoort hier, zoals een gestolen sleutel of een fout van een leverancier. Laat die weg uit de bedreiging zelf."
  ],
  "id": [
   "",
   "De ID is de vaste, korte code van dit onderdeel. Je ziet die terug op de kaart en in alle lijsten.\n\nWijzig je de ID, dan wijzigen alle verwijzingen in dit model mee. Verwijzingen buiten dit bestand niet."
  ]
 },
 "rest": {
  "t": [
   "Beschrijf het vanuit de bronhouder.",
   "**Waarvoor:** geen maatregel lost alles op. Hier staat in gewone woorden wat er overblijft, zodat iemand er een besluit over kan nemen.\n\nKijk bij de maatregelen naar \"Wanneer werkt deze maatregel niet?\". Daar komt het restrisico vaak vandaan.\n\n**Voorbeeld:** De bronhouder verstrekt nog steeds gegevens als de behandelrelatie zelf onterecht is vastgelegd."
  ],
  "b": [
   "",
   "**Geaccepteerd:** we weten dit en leven ermee.\n\n**Extra maatregel nodig:** dit blijft een open punt. Pas de maatregel aan of voeg een onderdeel toe.\n\nEr is geen score. Het gaat om een besluit, niet om een cijfer."
  ],
  "n": [
   "",
   "**Waarvoor:** later moet iemand anders kunnen begrijpen waarom dit besluit is genomen, door wie en wanneer."
  ]
 }
};
const GIDS=[
 [
  "Waar is dit voor?",
  "Zorgverleners vragen gegevens op bij andere zorgaanbieders. Dit model legt vast wat daarbij mis kan gaan, wat je eraan kunt doen, en wat er dan nog overblijft.\n\nZo kan een groep mensen samen kiezen welke maatregelen nodig zijn, en later uitleggen waarom."
 ],
 [
  "Hoe werk je ermee?",
  "**1.** Maak een scenario en een variant. Een variant is één manier om de uitwisseling te bouwen.\n\n**2.** Teken op de kaart welke systemen en personen meedoen, en welke stromen er tussen lopen. Het nummer is de volgorde.\n\n**3.** Klik op een plek en beschrijf wat de bronhouder daar kan overkomen.\n\n**4.** Open een bedreiging. In de bowtie koppel je maatregelen, verhalen en gevolgen.\n\n**5.** Voer je maatregelen samen in? Maak dan een samengestelde maatregel die uit die maatregelen bestaat.\n\n**6.** Beschrijf in de bowtie per maatregel wat er overblijft, en leg het besluit vast."
 ],
 [
  "Wie zijn de raadpleger en de bronhouder?",
  "**De bronhouder** bewaart de gegevens van de patiënt. **De raadpleger** vraagt ze op.\n\nWe kijken steeds vanuit de partij die zelf niet gehackt is. Meestal is dat de bronhouder. De vraag is dus niet hoe de raadpleger gehackt werd, maar wat dat voor de bronhouder en de patiënten van de bronhouder betekent."
 ],
 [
  "Dezelfde partij in meerdere uitwisselingen",
  "Een zorgverlener die zich misdraagt, kan dat in elke uitwisseling doen. Zet die persoon op de kaart van elke variant, en koppel de bedreiging aan alle plekken waar het kan.\n\nKijk daarna bij Raster, Per partij of persoon. Daar staan alle uitwisselingen onder elkaar.\n\nMaak alleen een aparte bedreiging als de combinatie de schade voor de bronhouder groter maakt, of als de bronhouder het per uitwisseling niet kan zien."
 ],
 [
  "Bedreigingen",
  "Hier begin je. Links staan alle bedreigingen. Kies er een, of kies Nieuwe bedreiging. Rechts staan alle velden.\n\n**Transacties:** vink aan bij welke transacties de bedreiging speelt, bijvoorbeeld het ophalen van documenten. Verzoek en antwoord horen bij dezelfde transactie. Staat de transactie er niet bij, kies dan Nieuwe transactie.\n\n**Maatregelen:** koppel een maatregel die er al is, of maak een nieuwe. Kies per maatregel het effect op deze bedreiging: voorkomen, detecteren, beperken of herstellen. Met Wijzig zie je alle velden van de maatregel.\n\n**Wat blijft over:** onderaan zie je per maatregel wat er nog overblijft. Dat vul je in bij de bowtie.\n\n**Nu aan de beurt:** dit zijn de transacties die de groep nu bespreekt. Het zegt niets over hoe erg iets is. Kies links een transactie en zet hem erbij."
 ],
 [
  "Transacties en Maatregelen",
  "Je kunt ook bij een transactie of een maatregel beginnen.\n\n**Transacties:** kies links een transactie. Rechts staan de stromen en de bedreigingen. Koppel een bedreiging, of haal er een weg. Koppelen geldt voor alle stromen en patronen van de transactie.\n\n**Maatregelen:** kies links een maatregel. Rechts staan alle velden, de bedreigingen met het effect per bedreiging, en de onderdelen.\n\n**Effect:** leeg betekent: zoals de functie van de maatregel. Het effect is een soort, geen score."
 ],
 [
  "Samen werken in een spreadsheet",
  "Kies in het menu Bestand: Lijst kopiëren voor spreadsheet. Plak de lijst in een leeg tabblad. Iedereen kan daar regels aanvullen. Laat de nummers staan en laat het nummer leeg bij iets nieuws.\n\nKopieer daarna de hele lijst en kies: Lijst overnemen uit spreadsheet. Je ziet de verschillen en kiest wat je overneemt. Een regel die ontbreekt, verwijdert niets."
 ],
 [
  "STRIDE: zes vragen",
  "STRIDE is een vaste lijst met zes soorten bedreigingen. De letters komen uit het Engels.\n\n**Spoofing:** doet iemand zich voor als een ander?\n\n**Tampering:** kan iemand gegevens ongemerkt veranderen?\n\n**Repudiation:** kan iemand achteraf ontkennen wat er gebeurd is?\n\n**Information disclosure:** ziet iemand gegevens die niet voor die persoon bedoeld zijn?\n\n**Denial of service:** werkt de uitwisseling niet meer?\n\n**Elevation of privilege:** kan iemand meer dan waarvoor toestemming is?\n\nBekijk de vraag vanuit de geraakte partij."
 ],
 [
  "Bowtie",
  "Een bowtie is een tekening in de vorm van een vlinderdas. In het midden staat de bedreiging. Links staat hoe het kan beginnen en wat het voorkomt. Rechts staat wat je doet als het toch gebeurt, en wat de gevolgen zijn."
 ],
 [
  "Pre-mortem",
  "Bij een pre-mortem doe je alsof het al is misgegaan. Je vertelt terug hoe dat kwam. Zo vind je bedreigingen die een vaste lijst mist.\n\nHoe een aanvaller binnenkwam, staat in het verhaal en niet in de bedreiging."
 ],
 [
  "Samengestelde maatregelen en restrisico",
  "Een maatregel kan bestaan uit andere maatregelen. Die heet dan samengesteld. Zo groepeer je maatregelen die je samen invoert. Een samengestelde maatregel helpt tegen alles waar zijn onderdelen tegen helpen.\n\nHet restrisico is wat de bronhouder met een maatregel nog kan overkomen. Je legt het vast in de bowtie, per maatregel en bedreiging. Kies daar bovenaan de maatregel. Dat kan een samengestelde maatregel zijn, of een losse."
 ],
 [
  "Waarom staan er geen scores?",
  "Een cijfer lijkt precies, maar verbergt waar het vandaan komt. Dit model beschrijft daarom in woorden wat er kan gebeuren en bij wie. De volgorde op de schermen zegt niets over hoe erg iets is."
 ],
 [
  "Waar staat mijn werk?",
  "Je model staat in één bestand op de plek die je zelf kiest. De app stuurt niets uit je model weg. Download je de app, dan werkt die ook zonder internet. Iedereen die het bestand heeft, kan het lezen.\n\n**PDF of JSON:** een PDF is ook zonder de app te lezen. Beide bevatten het hele model.\n\n**Actualiseren:** kreeg je een nieuwere versie van een collega? Kies in het menu Bestand: Actualiseren met ander model. Je ziet alle verschillen en kiest per veld wat je overneemt.\n\n**Op de website:** andere pagina's op hetzelfde webadres kunnen in principe bij de herstelkopie. Werk je aan een gevoelig model? Download dan de app en open die vanaf je eigen computer.\n\n**Herstelkopie:** zolang je werk niet is opgeslagen, bewaart de browser een kopie. Die vind je op het startscherm. Na het opslaan verdwijnt de kopie. Na een download blijft de kopie staan, want de app kan niet zien of de download is gelukt.\n\n**Let op:** andere pagina's die je als lokaal bestand opent, kunnen een herstelkopie lezen. Sla op en wis kopieën als je op een gedeelde computer werkt."
 ],
 [
  "Samenwerken",
  "Werk niet tegelijk in hetzelfde bestand. Chrome en Edge waarschuwen als iemand anders het bestand heeft gewijzigd. Andere browsers maken steeds een nieuwe download.\n\nDe app legt niet vast wie iets besloot. Schrijf dat zelf in de toelichting."
 ],
 [
  "Meewerken met een agent",
  "Een agent is een programma, zoals Claude, dat voor jou in het model werkt. Dat kan op twee manieren.\n\n**Via het bestand.** Open het bestand in Chrome of Edge. De agent wijzigt het bestand op je computer. De app ziet dat binnen een paar seconden en laadt het opnieuw. Heb je zelf iets gewijzigd dat nog niet is opgeslagen? Dan kies je per verschil wat je overneemt. Elke overname kun je ongedaan maken.\n\n**Via de console.** Een agent die de browser bestuurt, gebruikt window.dreigingsmodel. Wat hij invoert, gaat door dezelfde controle als het formulier.\n\n**Automatisch opslaan.** In Chrome en Edge slaat de app zelf op, 2 seconden na een wijziging. Volgen en automatisch opslaan zet je uit onder Bestand.\n\nKijk altijd na wat een agent deed. De app weet niet wie een wijziging maakte."
 ]
];
UITLEG.bedreiging.door=['Welke partij of persoon veroorzaakt dit, door opzet of een vergissing?','**Waarvoor:** zo zie je onder Raster, Per partij of persoon, alles wat dezelfde partij of persoon kan doen, in alle uitwisselingen samen.\n\nLaat dit leeg als het van buiten komt, zoals een storing op het netwerk.\n\nSchrijf de bedreiging zelf nog steeds vanuit de bronhouder: wat overkomt de bronhouder? Hoe iemand binnenkwam, hoort in een verhaal.'];
UITLEG.bedreiging.el=['Vink alle transacties en systemen aan waar dit speelt. Meer uitwisselingen mag.','**Waarvoor:** zo komt de bedreiging op elke kaart te staan waar die speelt.\n\nKies de plek waar de bronhouder het merkt of had kunnen merken. Vaak is dat het verzoek aan de bronhouder, en niet alleen het scherm van de persoon.\n\nHeb je bij "Wie kan dit doen?" iemand gekozen? Dan staan de uitwisselingen waar die aan meedoet open, en hebben de eigen transacties een rand.'];
UITLEG.element.code=['Code uit een standaard, zoals ITI-67 of GF-LOC-4.','**Waarvoor:** iedereen weet dan precies welk bericht bedoeld is.\n\nGebruik bij voorkeur een code van IHE, FHIR of een implementatiegids. Een antwoord krijgt dezelfde code als het verzoek. Is er geen code? Laat het veld dan leeg.'];
const hulp=(t,f)=>UITLEG[t]?.[f]?.[0]||'';
/* alleen alinea's en vet; de tekst komt uit deze app, niet uit een bestand */
const opmaak=s=>s.split(/\n{2,}/).map(p=>`<p>${esc(p).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')}</p>`).join('');
const iKnop=(t,f,l)=>UITLEG[t]?.[f]?.[1]?`<button type="button" class="i" data-a="uitleg" data-v="${t}.${f}" data-n="${esc(l)}" aria-label="Uitleg bij ${esc(l)}">i</button>`:'';
function toonUitleg(v,b){
  const [t,f]=v.split('.'),h=$('#hulp');h.innerHTML=`<h2>${esc(b.dataset.n)}</h2>${opmaak(UITLEG[t][f][1])}<button type="button" class="knop klein" popovertarget="hulp" popovertargetaction="hide">Sluit</button>`;
  h.showPopover();const r=b.getBoundingClientRect(),w=h.offsetWidth,H=h.offsetHeight,links=($('#zij')?.contains(b)?$('#zij').getBoundingClientRect().left:r.left)-w-12,naast=links>=12,x=naast?links:Math.max(12,Math.min(r.right-w,innerWidth-w-12)),onder=r.bottom+8+H<innerHeight-8;
  h.style.left=x+'px';h.style.top=Math.max(12,naast?Math.min(r.top-12,innerHeight-H-12):onder?r.bottom+8:r.top-H-8)+'px';h.querySelector('button').focus({preventScroll:true});
}
const uitlegScherm=()=>`<div class="vlak2 breed"><main class="uitl"><h2>Uitleg</h2>${GIDS.map(([k,t])=>`<section><h3>${esc(k)}</h3>${opmaak(t)}</section>`).join('')}<p class="noot" id="dmversie">Datamodel versie ${VERSIE}. Een bestand met een oudere versie zet de app bij openen om.</p></main></div>`;
UITLEG.maatregel.el=['Bij welke transacties werkt deze maatregel?','**Waarvoor:** zo zie je per transactie welke maatregelen er gelden. Een vinkje zet de maatregel op alle stromen van die transactie.\n\n**Voorbeeld:** de controle van het token geldt bij elk tokenverzoek.'];
