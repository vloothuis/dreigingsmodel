/* Meewerken met een agent: het gekoppelde bestand volgen, automatisch opslaan en de console. Zie DESIGN.md. */
/* volg en auto: de schakelaars · stempel: datum en grootte bij de laatste geslaagde blik · gezien: inhoud die al verwerkt is · fout: mislukte pogingen op rij · p: blik die nu loopt · t: timer van het kijken · at: timer van automatisch opslaan · ms: wachttijd voor automatisch opslaan */
const V={volg:true,auto:true,stempel:'',gezien:null,fout:0,gemeld:false,autoFout:false,p:null,t:0,at:0,ms:2000};
const kanVolg=()=>heeftFS()&&!!B.handle&&!!B.id&&scherm!=='start';
const wachtNog=()=>bezig||!!act||concept()||!!$('#vraag')?.open;
function volgReset(){clearTimeout(V.at);Object.assign(V,{volg:true,auto:true,stempel:'',gezien:null,fout:0,gemeld:false,autoFout:false,at:0})}
const volgMenu=()=>kanVolg()?[['volg',V.volg,'Wijzigingen in het bestand volgen'],['autoop',V.auto,'Automatisch opslaan']].map(([a,aan,l])=>`<button data-a="${a}" role="menuitemcheckbox" aria-checked="${aan}">${aan?'✓ ':''}${l}</button>`).join(''):'';

/* --- Gekoppeld bestand volgen --- */
/* Eén blik op het bestand. Tests roepen dit zelf aan. `ook`: ook als volgen uit staat (na een wijziging die automatisch opslaan tegenhield). */
function volgNu(ook){return V.p||(V.p=volgStap(ook).finally(()=>V.p=null))}
async function volgStap(ook){
  if(!(V.volg||ook)||!kanVolg()||wachtNog())return;
  const h=B.handle,id=B.id,mis=w=>{V.fout++;if(V.fout>=3&&!V.gemeld){V.gemeld=true;toastKort(`Het bestand is buiten de app gewijzigd, maar de app kan het niet lezen. Je model is niet veranderd. ${w}`)}};
  let f;try{f=await h.getFile()}catch{return mis('De browser kan het bestand niet meer lezen.')}
  const st=f.lastModified+'/'+f.size;if(st===V.stempel&&!ook)return;
  const q=await leesStil(f);
  if(B.handle!==h||B.id!==id||wachtNog())return;
  if(q.fout)return mis(q.fout);
  if(q.ruw===B.tekst||q.ruw===V.gezien){V.stempel=st;V.fout=0;V.gemeld=false;return}
  let r;try{r=lees(q.tekst)}catch{r={fout:'Het bestand is beschadigd.'}}
  if(r.fout)return mis(r.fout);
  V.stempel=st;V.fout=0;V.gemeld=false;V.gezien=q.ruw;
  if(!q.gaaf){toastKort('Een ander programma heeft het bestand gewijzigd. De app neemt dat niet over. Open het bestand opnieuw om het te zien.');return}
  const t=naarTekst(r.db);
  /* hetzelfde model, alleen anders opgeschreven */
  if(!r.weg.length&&(t===nu||t===B.basis)){B.tekst=q.ruw;if(t===nu){B.basis=t;B.auto=false}naWijziging();return}
  if(!r.weg.length&&!gewijzigd()){
    const oud=forms.length===1&&!forms[0].vuil&&forms[0].oud?forms[0]:null;forms=[];
    doe('Het bestand is buiten de app gewijzigd en opnieuw geladen.',()=>{db=r.db});
    Object.assign(B,{tekst:q.ruw,basis:naarTekst(db),auto:false});naWijziging();
    if(oud&&typeVan(oud.oud)===oud.type)open(oud.type,oud.oud);teken();return}
  const m=r.weg.length?await controleer(q.tekst,true):r;
  if(!m||B.handle!==h||B.id!==id||wachtNog())return;
  beginAct(m.db,B.bestand);act.volg={h,ruw:q.ruw,basis:naarTekst(m.db)};
  toastKort('Het bestand is buiten de app gewijzigd. Kies per verschil wat je overneemt.');
}
V.t=setInterval(()=>{if(document.visibilityState==='visible')volgNu()},3000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')volgNu()});

/* --- Automatisch opslaan --- */
function planAuto(){clearTimeout(V.at);V.at=0;if(V.auto&&kanVolg()&&gewijzigd())V.at=setTimeout(bewaarAutoNu,V.ms)}
/* Slaat nu op als dat mag. Tests roepen dit zelf aan. Geeft true als het bestand nu het model bevat. */
async function bewaarAutoNu(){
  clearTimeout(V.at);V.at=0;
  if(!V.auto||!kanVolg()||!gewijzigd())return false;
  if(wachtNog()||V.p){V.at=setTimeout(bewaarAutoNu,V.ms);return false}
  const h=B.handle,id=B.id,mis=w=>{if(!V.autoFout){V.autoFout=true;toastKort(w)}return false};
  bezig=true;tekenStatus();let ok,anders_=false;
  try{
    if(h.queryPermission&&await h.queryPermission({mode:'readwrite'})!=='granted')return mis('Automatisch opslaan kan nog niet. Sla één keer zelf op, dan vraagt de browser of de app in het bestand mag schrijven.');
    let nuIn;try{nuIn=ruwVan(new Uint8Array(await (await h.getFile()).arrayBuffer()))}catch{return mis('Automatisch opslaan is mislukt. De browser kan het bestand niet lezen. Je werk is nog niet opgeslagen.')}
    if(B.id!==id||B.handle!==h)return false;
    if(nuIn!==B.tekst)anders_=true;else ok=await schrijf(h,B.vorm||'json',true);
  }finally{bezig=false;tekenStatus()}
  /* buiten de app gewijzigd: niet schrijven, maar dezelfde weg als volgen */
  if(anders_){V.stempel='';await volgNu(true);return false}
  if(!ok)return mis('Automatisch opslaan is mislukt. Je werk is nog niet opgeslagen. Er blijft een herstelkopie staan.');
  V.autoFout=false;return true;
}

Object.assign(A,{
  volg(){sluitMenu();V.volg=!V.volg;teken();toastKort(V.volg?'De app volgt wijzigingen in het bestand.':'De app volgt het bestand niet meer.');if(V.volg){V.stempel='';volgNu()}},
  autoop(){sluitMenu();V.auto=!V.auto;teken();toastKort(V.auto?'De app slaat automatisch op.':'Automatisch opslaan staat uit.');planAuto()}
});

/* --- Console --- */
const SCHERMEN=['transacties','bedreigingen','maatregelen','kaart','dreiging','register','controle','uitleg'];
const VUIL='Er staat een formulier open met wijzigingen. Bewaar of annuleer dat eerst.';
const consoleNee=()=>!B.id||scherm==='start'?'Er is geen model open.':concept()?VUIL:'';
/* Zet één veld in het formulier, met alleen waarden die het formulier ook kan geven. Geeft een fout of niets. */
function zetVeld(x,dr,v){
  const l=Array.isArray(v)?v:v===''||v==null?[]:[v],opties=()=>`Kies uit: ${Object.keys(x.o).join(', ')}.`;
  if(['text','area','stap','num'].includes(x.k)){if(v!=null&&typeof v!=='string'&&typeof v!=='number')return 'Geef tekst.';dr[x.n]=v==null?'':String(v);return}
  if(x.k==='enum'){v=v??'';if(v!==''&&!Object.hasOwn(x.o,v))return opties();if(x.n==='y'&&F().oud&&(v==='datastroom')!==stroomJa(dr))return 'Een stroom blijft een stroom en een systeem blijft een systeem.';dr[x.n]=v;return}
  if(x.k==='multi'){if(!l.every(q=>Object.hasOwn(x.o,q)))return opties();dr[x.n]=[...new Set(l)];return}
  const mag_=new Set(kies(x,dr).map(y=>y.id)),buiten=l.find(q=>!mag_.has(q));
  if(buiten!==undefined)return `${typeof buiten==='string'?buiten:'Deze waarde'} staat niet in de keuzelijst.`;
  if(x.k==='ref'){if(l.length>1)return 'Kies er één.';dr[x.n]=l[0]||'';return}
  if(x.k==='rel'||x.k==='codes'){if(x.max===1&&l.length>1)return 'Kies er één.';dr[x.n]=[...new Set(l)];return}
  return 'Dit veld kan niet via de console.';
}
function consoleZet(soort,w){
  if(!Object.hasOwn(SCH,soort))return {fout:`Onbekende soort. Kies uit: ${TYPEN.join(', ')}.`};
  if(soort==='gevolg')return {fout:'Gevolgen zijn een gesloten lijst. Alleen de expertgroep besluit over een wijziging.'};
  const nee=consoleNee();if(nee)return {fout:nee};
  if(!isObj(w))return {fout:'Geef de velden als object.'};
  const oud=typeof w.id==='string'&&typeVan(w.id)===soort?w.id:null;
  forms=[];open(soort,oud,!oud&&soort==='element'&&w.y==='datastroom'?{y:'datastroom'}:{});const f=F(),dr=f.dr,fs=velden(soort),fo=[];
  if(!oud&&w.id!==undefined)dr.id=w.id;
  for(const k of Object.keys(w).sort((a,b)=>(b==='y')-(a==='y'))){if(k==='id')continue;
    const x=fs.find(q=>q.n===k);const e=!x||x.k==='bs'?'Dit veld bestaat niet of kan niet via de console.':zetVeld(x,dr,w[k]);if(e)fo.push(`${k}: ${e}`)}
  fs.forEach(x=>{if(x.als&&!x.als(dr)&&Object.hasOwn(w,x.n))fo.push(`${x.n}: Dit veld hoort niet bij dit onderdeel.`)});
  if(soort==='bedreiging'&&Object.hasOwn(w,'el')&&!['sc','va','gr'].some(k=>Object.hasOwn(w,k))){const el=dr.el;Object.assign(dr,{el:[],sc:[],va:[],gr:[]});ttPlaats(dr,{fs:el.map(pak)},db.variant.map(v=>v.id))}
  if(fo.length){forms=[];teken();return {fout:fo.join(' ')}}
  f.vuil=true;bewaar();
  if(Object.keys(f.fout).length){const t=Object.entries(f.fout).map(([k,m])=>`${k}: ${m}`).join(' ');forms=[];teken();return {fout:t}}
  const p=lees(naarTekst(db));if(p.fout||p.weg.length){stapTerug(terugL,vooruit);vooruit.pop();return {fout:'Het resultaat is geen geldig model. Er is niets veranderd. '+(p.fout||p.weg.slice(0,5).join(' '))}}
  return {id:dr.id};
}
function consoleWeg(soort,id){
  if(!Object.hasOwn(SCH,soort))return {fout:`Onbekende soort. Kies uit: ${TYPEN.join(', ')}.`};
  const nee=consoleNee();if(nee)return {fout:nee};
  if(typeof id!=='string'||typeVan(id)!==soort)return {fout:`${typeof id==='string'?id:'Dit onderdeel'} bestaat niet.`};
  forms=[];open(soort,id);const w=wegFout(F());forms=[];if(w){teken();return {fout:w}}
  verwijder(id);teken();return {id};
}
function consoleWaar(){const f=F();return {scherm,bedreiging:bt||dr||kiesT||null,maatregel:kiesM||null,transactie:kiesX||null,formulier:f?{soort:f.type,id:f.oud||null,gewijzigd:!!f.vuil}:null,status:statusTekst()}}
function consoleGa(s,id){
  if(!SCHERMEN.includes(s))return {fout:`Kies een scherm uit: ${SCHERMEN.join(', ')}.`};
  const nee=consoleNee();if(nee)return {fout:nee};
  let t='';if(id!=null&&id!==''){t=typeof id==='string'&&typeVan(id);if(!t)return {fout:`${typeof id==='string'?id:'Dit onderdeel'} bestaat niet.`}}
  forms=[];A.scherm(s);
  if(t){const e=pak(id);
    if(s==='bedreigingen'&&t==='bedreiging')kiesT=id;else if(s==='maatregelen'&&t==='maatregel')kiesM=id;else if(s==='transacties'&&t==='element'&&stroomJa(e))kiesX=(e.code||e.t).trim();
    else if(s==='kaart'&&t==='bedreiging')A.bt(id);else if(s==='kaart'&&t==='element')A.opkaart(id);else if(s==='dreiging'&&t==='bedreiging')A.dr(id);else A.wijzig(id);
    teken()}
  return consoleWaar();
}
const kaal=x=>JSON.parse(JSON.stringify(x));
Object.defineProperty(window,'dreigingsmodel',{value:Object.freeze({
  versie:VERSIE,
  model:()=>naarTekst(db),
  waar:()=>kaal(consoleWaar()),
  ga:(s,id)=>kaal(consoleGa(s,id)),
  zet:(soort,w)=>kaal(consoleZet(soort,w)),
  weg:(soort,id)=>kaal(consoleWeg(soort,id)),
  controle:()=>gaten().map(([kop,l])=>({kop,items:l.map(x=>x.id)}))
}),enumerable:true});
