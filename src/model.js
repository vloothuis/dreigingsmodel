/* Het model: soorten, velden en relaties. */
const $=s=>document.querySelector(s);
/* Een persoon is geen systeem en geen organisatie. B ziet hem niet zelf, alleen wat het systeem over hem zegt. */
PER_TYPE.persoon='SR';TYPE_LABEL.persoon='Persoon';
const mens=x=>x?.y==='persoon';
const REIK={een_instantie:'Eén instantie',alle_instanties:'Alle instanties'},BP={een:'Eén',alle:'Alle'},BZ={een:'Eén',meerdere_of_alle:'Meerdere of alle'};
const ACTOR={raadpleger:'Raadpleger',bronhouder:'Bronhouder',leverancier:'Leverancier',voorziening:'Voorziening'};
const MERK={niet_merkbaar:'Niet merkbaar',eenmalig:'Eenmalig',periodiek:'Periodiek',bij_elke_uitwisseling:'Bij elke uitwisseling'},BEH={geen:'Geen',periodiek:'Periodiek',doorlopend:'Doorlopend'};
const KOST={verwaarloosbaar:'Verwaarloosbaar',beperkt:'Beperkt',substantieel:'Substantieel'},BLOK={nee:'Nee',ja_onjuiste_beslissing:'Ja, bij een onjuiste beslissing',ja_uitval:'Ja, bij uitval of verlopen'};
const EIG={vertrouwelijkheid:'Vertrouwelijkheid',integriteit:'Integriteit',beschikbaarheid:'Beschikbaarheid',verantwoording:'Verantwoording'},CSOORT={sector:'Sector',stelsel:'Stelsel'};
const STR=Object.fromEntries(Object.entries(STRIDE).map(([k,x])=>[k,x.n]));
const stroomJa=x=>x.y==='datastroom',stroomNee=x=>x.y!=='datastroom';
/* Veldsoorten: text, area, num, enum, multi (lijst van waarden), codes (lijst van ID's als eigenschap), ref (één ID als eigenschap), rel (relatie; uit = deze kant is het begin), bs */
const SCH={
 scenario:{l:'Scenario',lp:"Scenario's",p:'S',g:'Model',f:[['t','Titel','text',{r:1}],['initiator','Initiator','text',{h:'Wie zet de uitwisseling in gang? Noem de rol.'}],['trigger','Aanleiding','text',{h:'Welke gebeurtenis start de uitwisseling?'}],['grondslag','Grondslag voor toegang','text'],['gegevens','Gevraagde gegevens','text'],['inter','Interactiviteit','text'],['b','Beschrijving','area'],['varSc','Varianten','rel',{ref:'variant',uit:0}]]},
 variant:{l:'Variant',lp:'Varianten',p:'V',g:'Model',f:[['t','Titel','text',{r:1,h:'Hoe is de uitwisseling technisch gebouwd?'}],['b','Beschrijving','area'],['varSc',"Scenario's",'rel',{ref:'scenario',uit:1}],['inVar','Systemen, stromen en grenzen','rel',{ref:['element','grens'],uit:0}]]},
 partij:{l:'Partij',lp:'Partijen',p:'PA',g:'Model',f:[['t','Partij','text',{r:1,h:'Noem de rol, niet een bepaalde organisatie.'}],['soort','Soort','enum',{o:ACTOR}],['b','Beschrijving','area'],['bijPa','Systemen','rel',{ref:'element',uit:0,fil:stroomNee}]]},
 element:{l:'Systeem of stroom',lp:'Systemen en stromen',p:'E',g:'Model',f:[['t','Titel','text',{r:1}],['code','Transactiecode','text',{als:stroomJa}],['y','Soort','enum',{o:TYPE_LABEL,r:1}],['van','Van','rel',{ref:'element',uit:1,max:1,als:stroomJa,fil:stroomNee,h:'Mag leeg blijven tot je de stroom op de kaart zet.'}],['naar','Naar','rel',{ref:'element',uit:1,max:1,als:stroomJa,fil:stroomNee}],['over','Gaat over vertrouwensgrens','rel',{ref:'grens',uit:1,als:stroomJa}],['stap','Stap in de uitwisseling','stap',{als:stroomJa,h:'Stromen met dezelfde stap staan samen op de kaart.'}],['bijPa','Partij','rel',{ref:'partij',uit:1,max:1,als:stroomNee}],['rol','Rol','text',{als:stroomNee}],['aantal','Aantal organisaties','num',{als:stroomNee}],['b','Beschrijving','area'],['inVar','Varianten','rel',{ref:'variant',uit:1}],['inSc',"Scenario's",'rel',{ref:'scenario',uit:1}]]},
 grens:{l:'Vertrouwensgrens',lp:'Vertrouwensgrenzen',p:'TB',g:'Model',f:[['t','Titel','text',{r:1}],['b','Beschrijving','area'],['inVar','Varianten','rel',{ref:'variant',uit:1}],['over','Stromen over deze grens','rel',{ref:'element',uit:0,fil:stroomJa}]]},
 bedreiging:{l:'Bedreiging',lp:'Bedreigingen',p:'T',g:'Register',n:x=>x.k||kort(x.t),f:[['t','Wat overkomt de bronhouder?','area',{r:1,h:'De bronhouder verstrekt … of de bronhouder kan niet vaststellen … Laat weg hoe de aanvaller binnenkwam.'}],['k','Korte naam','text',{h:'Voor de kaart en de bowtie. Leeg: het begin van de tekst.'}],['door','Wie kan dit doen?','codes',{ref:['partij','element'],fil:x=>!x.y||mens(x)}],['el','Waar kan dit gebeuren?','codes',{ref:'element'}],['c','STRIDE','enum',{o:STR,half:1}],['o','Oorzaak','enum',{o:OORZAAK,half:1}],['p','Ontstaat bij','enum',{o:POSITIE,half:1}],['rw','Reikwijdte','enum',{o:REIK,half:1}],['bp','Patiënten van B','enum',{o:BP,half:1}],['bz','Zorgaanbieders','enum',{o:BZ,half:1}],['h','Herleiding van het bereik','area',{h:'Waarom dit bereik? Geen geschatte getallen.'}],['sc','Scenario','codes',{ref:'scenario'}],['va','Variant','codes',{ref:'variant'}],['gr','Overschreden grens','codes',{ref:'grens'}],['dekt','Maatregelen','rel',{ref:'maatregel',uit:0}],['terug','Verhalen die hierop uitkomen','rel',{ref:'premortem',uit:0}],['leidt','Gevolgen','rel',{ref:'gevolg',uit:1,vast:1}],['b','Uitwerking','area']]},
 maatregel:{l:'Maatregel',lp:'Maatregelen',p:'M',g:'Register',f:[['t','Maatregel','area',{r:1,h:'Wat controleert of begrenst de bronhouder dat de raadpleger niet zelf kan invullen?'}],['f','Functie','enum',{o:FUNCTIES}],['x','Wanneer werkt deze maatregel niet?','area',{h:'Dit staat in de bowtie bij wat overblijft.'}],['el','Bij welke transacties?','codes',{ref:'element',fil:stroomJa,h:'Bij welke stromen werkt de maatregel?'}],['dekt','Dekt bedreigingen','rel',{ref:'bedreiging',uit:1}],['w','Wie moet iets doen','multi',{o:ACTOR}],['kosten','Directe kosten','enum',{o:KOST,half:1}],['beheer','Terugkerend beheer','enum',{o:BEH,half:1}],['merk','Merkbaar op de werkvloer','enum',{o:MERK,half:1}],['blok','Kans op onterechte blokkering','enum',{o:BLOK,half:1}],['dep','Hangt af van','ref',{ref:'maatregel'}],['tv','Terugvaloptie','ref',{ref:'maatregel'}],['bevat','Bestaat uit','rel',{ref:'maatregel',uit:1,h:'Een maatregel met onderdelen heet samengesteld.'}],['bs','Bestaat al in','bs'],['b','Beschrijving','area']]},
 premortem:{l:'Verhaal',lp:'Verhalen (pre-mortem)',p:'PM-',g:'Register',f:[['t','Titel','text',{r:1}],['b','Wat ging er mis?','area',{h:'Wat gebeurde er, wie had er last van en hoe kwam het uit? Ook de route naar binnen hoort hier.'}],['p','Begint bij','enum',{o:POSITIE,half:1}],['o','Oorzaak','enum',{o:OORZAAK,half:1}],['terug','Komt terug als','rel',{ref:'bedreiging',uit:1}],['bev','Bevinding','area',{h:'Alleen als het verhaal nergens terugkomt. Wat ontbreekt er in het model?'}]]},
 gevolg:{l:'Gevolg',lp:'Gevolgen',p:'G',g:'Register',f:[['t','Gevolg','text',{r:1,h:'Een feitelijke toestand, zonder weging.'}],['e','Geschonden eigenschap','enum',{o:EIG,r:1}],['b','Beschrijving','area'],['leidt','Bij bedreigingen','rel',{ref:'bedreiging',uit:0}]]},
 context:{l:'Context',lp:'Contexten',p:'C',g:'Invoering',f:[['t','Context','text',{r:1}],['s','Soort','enum',{o:CSOORT}],['b','Beschrijving','area']]}
};
/* een kring in Bestaat uit: de koppelingen die je weg moet halen om er geen kring meer te hebben */
function kring(l){const nb=new Map,kl=new Map,weg=new Set;l.forEach(p=>{nb.has(p[0])?nb.get(p[0]).push(p):nb.set(p[0],[p])});
  for(const s of nb.keys()){if(kl.has(s))continue;const st=[[s,0]];kl.set(s,1);
    while(st.length){const q=st.at(-1),e=nb.get(q[0])?.[q[1]++];if(!e){kl.set(q[0],2);st.pop();continue}const c=kl.get(e[1]);if(c===1)weg.add(e);else if(!c){kl.set(e[1],1);st.push([e[1],0])}}}
  return weg}
const RELS=['dekt','terug','leidt','bevat','inVar','inSc','bijPa','van','naar','over','varSc'];
const TYPEN=Object.keys(SCH);
const kort=s=>{s=String(s||'');return s.length>52?s.slice(0,50).trim()+'…':s};
const veld=f=>({n:f[0],l:f[1],k:f[2],...(f[3]||{})});
const velden=t=>SCH[t].f.map(veld);

const leegModel=()=>{const db={naam:'',focus:[],rel:Object.fromEntries(RELS.map(x=>[x,[]])),bs:{},rest:{},eff:{}};TYPEN.forEach(t=>db[t]=[]);db.gevolg=GEVOLGEN.map(g=>({...g,b:''}));return db};
/* Een index per lijst. Hij geldt zolang de lijst dezelfde is en even lang; elke wijziging maakt een nieuwe lijst of voegt toe. */
const ix=new WeakMap();
function index(l,maak){let i=ix.get(l);if(!i||i.n!==l.length)ix.set(l,i={n:l.length,m:maak(l)});return i.m}
const perId=l=>index(l,l=>new Map(l.map(x=>[x.id,x])));
const paren=l=>index(l,l=>{const m=[new Map,new Map];l.forEach(p=>[0,1].forEach(k=>{const a=m[k].get(p[k]);a?a.push(p[1-k]):m[k].set(p[k],[p[1-k]])}));return m});
const BESLUIT={open:'Nog niet besproken',geaccepteerd:'Geaccepteerd',extra:'Extra maatregel nodig'};
/* een transactie heeft soms een code uit een standaard, zoals ITI-67 */
const tit=e=>e?.code?e.code+' '+e.t:e?.t||'';
