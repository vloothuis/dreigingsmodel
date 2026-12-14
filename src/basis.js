/* Vaste lijsten en kleine hulpfuncties. */
const STRIDE = {
  S:{n:'Spoofing',k:'spoofing',v:'zich voordoet als een ander'},
  T:{n:'Tampering',k:'tampering',v:'iets wijzigt'},
  R:{n:'Repudiation',k:'repudiation',v:'achteraf iets ontkent'},
  I:{n:'Information disclosure',k:'information_disclosure',v:'iets te zien krijgt'},
  D:{n:'Denial of service',k:'denial_of_service',v:'iets onbereikbaar maakt'},
  E:{n:'Elevation of privilege',k:'elevation_of_privilege',v:'meer mag dan bedoeld'}
};
const PER_TYPE = {externe_entiteit:'SR',proces:'STRIDE',datastroom:'TID',datastore:'TID'};
const TYPE_LABEL = {externe_entiteit:'Externe entiteit',proces:'Proces',datastroom:'Datastroom',datastore:'Datastore'};
const FUNCTIES = {voorkomen:'Voorkomen',detecteren:'Detecteren',beperken:'Beperken',herstellen:'Herstellen'};
const OORZAAK = {opzet:'Opzet',vergissing:'Vergissing',storing:'Storing'};
const POSITIE = {extern:'Extern',netwerk:'Netwerk',intern:'Intern bij een partij',beheer_voorziening:'Beheer van een voorziening',betrokken_partij:'Betrokken partij'};
const STATUS = {uitgerold:'Bestaat en is uitgerold',deels_uitgerold:'Bestaat, deels uitgerold',niet_uitgerold:'Bestaat, niet uitgerold',bestaat_niet:'Bestaat nog niet'};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const van = (rel,a) => rel.filter(r=>r[0]===a).map(r=>r[1]);
const naar = (rel,b) => rel.filter(r=>r[1]===b).map(r=>r[0]);
const vind = (lijst,id) => lijst.find(x=>x.id===id);
/* Gesloten lijst. Alleen de expertgroep besluit over een wijziging. */
const GEVOLGEN=[{"id": "G01", "t": "Gegevens bij iemand zonder behandelrelatie", "e": "vertrouwelijkheid"}, {"id": "G02", "t": "Meer gegevens dan de behandeling vraagt", "e": "vertrouwelijkheid"}, {"id": "G03", "t": "Gegevens van een andere patiënt dan bedoeld", "e": "vertrouwelijkheid"}, {"id": "G04", "t": "Raadpleger ontvangt onjuiste of onvolledige gegevens", "e": "integriteit"}, {"id": "G05", "t": "Gegevens bij de bronhouder gewijzigd", "e": "integriteit"}, {"id": "G06", "t": "Gegevens niet beschikbaar wanneer nodig", "e": "beschikbaarheid"}, {"id": "G07", "t": "Niet vast te stellen wie wat opvroeg", "e": "verantwoording"}, {"id": "G08", "t": "Patiënt kan niet zien wie gegevens opvroeg", "e": "verantwoording"}];
