# Dreigingsmodel

Een app om vast te leggen wat er mis kan gaan bij het uitwisselen van gegevens in de
zorg. Je tekent de uitwisseling, beschrijft per plek wat de bronhouder kan overkomen
en kiest maatregelen.

**[Open de app](https://vloothuis.github.io/dreigingsmodel/)**

De app is één HTML-bestand zonder server. Je model blijft op je eigen computer. Wil je
zonder internet werken? Download dan [dreigingsmodel.html](dreigingsmodel.html) en open
het bestand in Chrome of Edge. In andere browsers maakt opslaan steeds een download.

## Wat kun je ermee?

- Per transactie opschrijven wat er mis kan gaan en wat ertegen helpt. Dit is het beginscherm.
- De lijst met bedreigingen en maatregelen kopiëren naar een spreadsheet, en aanvullingen weer overnemen.
- Een uitwisseling tekenen met partijen, personen, systemen en stromen met transactiecodes.
- Bedreigingen toevoegen vanuit een plek op de kaart, of vanuit een partij of persoon.
- Maatregelen groeperen in samengestelde maatregelen, en per maatregel vastleggen wat er overblijft.
- Opslaan als PDF die iedereen kan lezen en die je in de app weer kunt bewerken, of als JSON.
- Een model actualiseren met een ander model. Je ziet de verschillen en kiest per veld.

De app opent met de bedreigingen. Per bedreiging kies je de transacties en koppel je maatregelen.

## Startmodel

Het startmodel beschrijft lokalisatie en de andere uitwisselingen uit de openbare
conceptgids [Generieke Functies](https://github.com/minvws/generiekefuncties-docs/blob/authz-exchangepatterns-and-transactiontypes/input/pagecontent/authorization-adrs.md).
De bedreigingen en maatregelen zijn in eigen woorden opgeschreven. Het is een concept,
geen officieel document, en nog niet beoordeeld.

## De app wijzigen

Het ontwerp en het dreigingsmodel van de app zelf staan in [DESIGN.md](DESIGN.md).
Wijzig de bestanden in `src/`, niet `dreigingsmodel.html`. Bouw daarna opnieuw:

```bash
python3 bouw.py
```

Testen kan met Node, `playwright-core` en Chromium:

```bash
PLAYWRIGHT=<map van playwright-core> CHROMIUM=<programma> node test/test.mjs
```

Plaats geen echte modellen in deze repo. `.gitignore` houdt modelbestanden tegen.

Het lettertype Overpass valt onder de [SIL Open Font License](src/lettertype/OFL.txt).
