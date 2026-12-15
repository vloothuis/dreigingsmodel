/* Openen, opslaan en herstellen. Het bestand is de enige echte versie; de browser bewaart alleen een herstelkopie. */
const VOORBEELD="VOORBEELD",STARTMODEL="STARTMODEL";
const KOPIE='dreigingsmodel:kopie:';
const heeftFS=()=>typeof window.showOpenFilePicker==='function'&&typeof window.showSaveFilePicker==='function';
const SOORT={open:{types:[{description:'Dreigingsmodel',accept:{'application/pdf':['.pdf'],'application/json':['.json']}}]},pdf:{types:[{description:'Leesbare PDF met het model',accept:{'application/pdf':['.pdf']}}]},json:{types:[{description:'Alleen de gegevens',accept:{'application/json':['.json']}}]}};
/* handle: het bestand · tekst: wat er voor zover bekend in staat · basis: het model zoals het in het bestand staat · bron: naam van het bestand waar een herstelde kopie bij hoorde · vorm: pdf of json */
let B={id:'',vorm:'',handle:null,bestand:'',tekst:null,basis:null,down:null,bron:''},bezig=false,kopieFout=false,kopieT,losLock=null,nu='',vrij='';

const nieuwKey=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
/* Een slot per open tabblad. Zo kan een ander tabblad deze kopie niet wissen of herstellen. */
function neemSlot(id){losLock?.();losLock=null;try{navigator.locks?.request('dreigingsmodel:'+id,()=>new Promise(r=>{if(B.id===id)losLock=r;else r()})).catch(()=>{})}catch{}}
async function bezet(){try{return new Set((await navigator.locks.query()).held.map(l=>l.name.replace(/^dreigingsmodel:/,'')))}catch{return new Set(B.id?[B.id]:[])}}

const concept=()=>forms.some(f=>f.vuil)||!!$('#neet')?.value.trim();
const gewijzigd=()=>nu!==B.basis;
/* Na elke wijziging, ook na ongedaan maken: status bijwerken en herstelkopie plannen */
function naWijziging(){nu=naarTekst(db);tekenStatus();clearTimeout(kopieT);kopieT=setTimeout(schrijfKopie,300);planAuto()}
function schrijfKopie(){
  clearTimeout(kopieT);kopieT=0;if(!B.id)return;
  try{if(gewijzigd())localStorage.setItem(KOPIE+B.id,JSON.stringify({tijd:new Date().toISOString(),bestand:B.bestand||B.bron,tekst:naarTekst(db,0)}));else localStorage.removeItem(KOPIE+B.id);kopieFout=false}
  catch{kopieFout=gewijzigd()}
  tekenStatus();return !kopieFout;
}
async function kopieen(){
  const open=await bezet(),l=[];
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith(KOPIE))continue;const id=k.slice(KOPIE.length);if(open.has(id)&&id!==vrij||id===B.id)continue;
    let o=null;try{o=JSON.parse(localStorage.getItem(k))}catch{}
    let naam='';try{naam=JSON.parse(o.tekst).naam}catch{}
    l.push({id,tijd:String(o?.tijd||''),bestand:String(o?.bestand||''),naam:String(naam||''),tekst:typeof o?.tekst==='string'?o.tekst:''})}}catch{}
  return l.sort((a,b)=>a.tijd<b.tijd?1:-1);
}
const wisKopie=id=>{try{localStorage.removeItem(KOPIE+id)}catch{}};

/* Een model openen begint altijd schoon: geen ongedaan maken, formulieren of bestand van het vorige model. */
function begin(m,{handle=null,bestand='',tekst=null,bron='',vorm='',nieuw=false}={}){
  if(kopieT)schrijfKopie();
  db=m;B={id:nieuwKey(),handle,bestand,tekst,basis:null,down:null,bron,vorm,auto:false};neemSlot(B.id);kopieFout=false;volgReset();
  act=null;terugL=[];vooruit=[];forms=[];dr=null;raakAan=false;dw='uit';wie='';stap='';plek=bt=null;bm='';herkomst='kaart';verbind=null;neeL=null;heel=false;regT='bedreiging';zoek='';sc=va=undefined;$('#toast').hidden=true;
  tt='';kiesT=kiesM=kiesX=zoekT=zoekM=zoekX='';scherm=thuis();herstelKeuze();nu=naarTekst(db);if(nieuw)B.basis=nu;naWijziging();teken();
}

/* --- Vragen in een dialoog --- */
function vraag(titel,html,knoppen){return new Promise(klaar=>{
  const d=$('#vraag');d.innerHTML=`<form method="dialog"><h2 id="vraag_t">${esc(titel)}</h2>${html}<div class="rijtje">${knoppen.map(([v,l],i)=>`<button class="knop ${i?'':'hoofd'}" value="${esc(v)}">${esc(l)}</button>`).join('')}</div></form>`;
  d.returnValue='';d.onclose=()=>{d.onclose=null;klaar(d.returnValue)};d.showModal();$('#vraag input')?.select()})}
const meld=(t,h)=>vraag(t,h,[['ok','Sluit']]);
const P=s=>`<p>${s}</p>`;

function formulierKlaar(){
  const a=document.activeElement;if(a?.matches?.('[data-rest]'))a.blur();
  if($('#neet')?.value.trim()){$('#neet').focus();toastKort('Leg eerst de uitleg vast.');return false}
  if(!mag()){toastKort('Bewaar eerst het formulier, of annuleer.');return false}
  return true;
}
function toastKort(m){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>`;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,6000)}
/* Voordat een ander model opent */
async function magWeg(){
  if(scherm==='start'&&!B.id)return true;
  if(!formulierKlaar())return false;
  if(!gewijzigd()||B.down===nu)return true;
  const ok=schrijfKopie(),k=await vraag('Dit model is nog niet opgeslagen',P(ok?'Ga je verder zonder opslaan, dan blijft een herstelkopie op het startscherm staan.':'Er is geen herstelkopie. Ga je verder zonder opslaan, dan ben je het werk kwijt.'),[['op','Sla op'],['door','Verder zonder opslaan'],['','Annuleer']]);
  return k==='op'?await opslaan():k==='door';
}

/* --- Openen --- */
async function kiesBestand(){
  if(heeftFS()){const [h]=await window.showOpenFilePicker(SOORT.open);const f=await h.getFile();return {f,h}}
  return new Promise((ja,nee)=>{const i=document.createElement('input');i.type='file';i.accept='.pdf,.json,application/pdf,application/json';i.onchange=()=>i.files[0]?ja({f:i.files[0],h:null}):nee(new DOMException('','AbortError'));i.oncancel=()=>nee(new DOMException('','AbortError'));i.click()});
}
async function openen(){
  if(!await magWeg())return false;
  let k;try{k=await kiesBestand()}catch(e){if(e.name!=='AbortError')await meld('Openen lukt niet',P('De browser kon het bestand niet lezen.'));return false}
  return laad(k.f,k.h);
}
/* Leest een PDF of JSON zonder iets te vragen. Geeft {fout} als het niet lukt. */
async function leesStil(f){
  if(f.size>PDFGRENS.bytes)return {fout:'Het bestand is te groot. De grens is 25 MB voor een PDF en 5 MB voor een ander bestand.'};
  let ruw,tekst,gaaf=true,pdf;
  try{const b=new Uint8Array(await f.arrayBuffer());ruw=ruwVan(b);pdf=isPdf(ruw);if(!pdf&&f.size>GRENS.bytes)return {fout:'Het bestand is te groot. De grens is 5 MB.'};if(!pdf)tekst=new TextDecoder().decode(b)}catch{return {fout:'De browser kon het bestand niet lezen.'}}
  if(pdf){let r;try{r=await leesPdf(ruw)}catch{r={fout:'De PDF is beschadigd.'}}if(r.fout)return {fout:r.fout};({tekst,gaaf}=r)}
  return {tekst,ruw,gaaf,pdf};
}
/* Geeft niets als het niet lukt; de gebruiker weet dan al waarom. */
async function leesBestand(f){const q=await leesStil(f);if(q.fout){await meld('Openen lukt niet',P(esc(q.fout)));return null}return q}
async function laad(f,h){
  const q=await leesBestand(f);if(!q)return false;const {tekst,ruw,gaaf,pdf}=q;
  const m=await controleer(tekst);if(!m)return false;
  if(!gaaf&&await vraag('Deze PDF is buiten de app gewijzigd',P('Een ander programma heeft het bestand na het opslaan veranderd, bijvoorbeeld om opmerkingen toe te voegen. De app opent het model uit de bijlage. Controleer of dat de versie is die je verwacht.')+P('De app neemt opmerkingen niet over. Opslaan maakt daarom een nieuw bestand, en dit bestand blijft zoals het is.'),[['ja','Open het model'],['','Annuleer']])!=='ja')return false;
  const vorm=pdf?'pdf':'json';
  begin(m.db,gaaf?{handle:h,bestand:f.name,tekst:ruw,vorm}:{bron:f.name,vorm});if(!m.weg.length){B.basis=nu;naWijziging()}return true;
}
async function controleer(tekst,ander){
  let r;try{r=lees(tekst)}catch{r={fout:'Het bestand is beschadigd.'}}
  if(r.fout){await meld('Dit bestand opent niet',P(esc(r.fout)));return null}
  if(r.weg.length){const n=r.weg.length,k=await vraag(r.oud?'Dit bestand wordt omgezet':'Niet alles uit het bestand past',P(r.oud?`Dit bestand heeft een ouder datamodel. De app zet het om naar datamodel versie ${VERSIE}. Lees hieronder wat er verandert.`:`${n===1?'Dit onderdeel valt':`Deze ${n} onderdelen vallen`} weg als je het bestand opent.`)+P(ander?'Het bestand zelf verandert niet.':'Het bestand zelf verandert pas als je opslaat.')+`<ul class="wegl">${r.weg.slice(0,200).map(x=>`<li>${esc(x)}</li>`).join('')}${n>200?`<li>En nog ${n-200} andere.</li>`:''}</ul>`,[['','Annuleer'],['ja',r.oud?'Open het omgezette model':'Open zonder deze onderdelen']]);if(k!=='ja')return null}
  return r;
}
async function nieuwModel(){
  if(!await magWeg())return;
  const n=await vraag('Nieuw model','<label class="n" for="vraag_n">Naam van het model</label><input id="vraag_n" type="text" maxlength="200">',[['ja','Maak model'],['','Annuleer']]);if(n!=='ja')return;
  const m=leegModel();m.naam=$('#vraag_n').value.trim();begin(m,{nieuw:true});
}
async function openVoorbeeld(tekst=VOORBEELD){if(!await magWeg())return;const r=lees(tekst);begin(r.db,{nieuw:true})}
async function herstel(id){
  if(!await magWeg())return;
  const k=(await kopieen()).find(x=>x.id===id);if(!k){await meld('Herstellen lukt niet',P('De kopie is er niet meer, of is open in een ander tabblad.'));return naarStart()}
  const m=await controleer(k.tekst);if(!m)return;
  wisKopie(id);begin(m.db,{bron:k.bestand});if(!schrijfKopie())try{localStorage.setItem(KOPIE+id,JSON.stringify({tijd:k.tijd,bestand:k.bestand,tekst:k.tekst}))}catch{}
  toastKort(k.bestand?`Hersteld. Deze kopie hoorde bij ${k.bestand}.`:'Hersteld. Sla het model nu op.');
}
async function hernoem(){
  if(!formulierKlaar())return;
  const k=await vraag('Naam van het model',`<label class="n" for="vraag_n">Naam</label><input id="vraag_n" type="text" maxlength="200" value="${esc(db.naam||'')}">`,[['ja','Bewaar'],['','Annuleer']]),n=$('#vraag_n').value.trim();
  if(k==='ja'&&n!==(db.naam||'')){doe('De naam is gewijzigd.',()=>{db.naam=n});teken()}
}

/* --- Opslaan --- */
const bestandsnaam=()=>(db.naam||'model').normalize('NFKD').replace(/[^\w\s-]/g,'').trim().replace(/\s+/g,'-').slice(0,80).toLowerCase()||'model';
async function opslaan(){
  if(bezig||!formulierKlaar())return false;
  if(!heeftFS())return B.vorm?download(B.vorm):opslaanAls();
  if(!B.handle)return opslaanAls();
  bezig=true;tekenStatus();
  try{
    const h=B.handle;
    if(h.requestPermission&&await h.requestPermission({mode:'readwrite'})!=='granted')return await anders('De browser mag niet in dit bestand schrijven.');
    let nuIn;try{nuIn=ruwVan(new Uint8Array(await (await h.getFile()).arrayBuffer()))}catch{return await anders('Het bestand is verplaatst of verwijderd.')}
    if(nuIn!==B.tekst){
      const k=await vraag('Iemand anders heeft dit bestand gewijzigd',P(`${esc(B.bestand)} is veranderd sinds je het opende of opsloeg. Sla je nu op in hetzelfde bestand, dan verdwijnen die wijzigingen.`),[['als','Sla op als nieuw bestand'],['open','Open het andere bestand'],['over','Overschrijf toch'],['','Annuleer']]);
      if(k==='als'){bezig=false;return await opslaanAls()}
      if(k==='open'){schrijfKopie();bezig=false;await laad(await h.getFile(),h);return false}
      if(k!=='over')return false}
    return await schrijf(h,B.vorm||'json');
  }finally{bezig=false;tekenStatus()}
}
async function anders(w){const k=await vraag('Opslaan lukt niet',P(esc(w)+' Je werk is nog niet opgeslagen.'),[['als','Sla op als nieuw bestand'],['','Annuleer']]);bezig=false;return k==='als'?opslaanAls():false}
/* Maakt de inhoud van het bestand. Een PDF gaat eerst door dezelfde controle als bij openen: wat niet terug te lezen is, schrijft de app niet. */
async function inhoud(vorm){
  const tekst=naarTekst(db);if(vorm!=='pdf')return {tekst,bytes:new TextEncoder().encode(tekst)};
  let bytes,r;try{bytes=maakPdf();if(bytes.length<=PDFGRENS.bytes){r=await leesPdf(ruwVan(bytes));if(r.tekst)r=lees(r.tekst)}}catch{}
  return r?.db&&!r.weg.length&&naarTekst(r.db)===tekst?{tekst,bytes}:null;
}
const geenPdf=async()=>{const k=await vraag('Een PDF maken lukt niet',P('De app kan dit model niet uit een PDF teruglezen. Het is te groot, of een onderdeel is niet goed ingevuld. Sla het model op als JSON. Je werk is nog niet opgeslagen.'),[['json','Sla op als JSON'],['','Annuleer']]);bezig=false;return k==='json'?opslaanAls('json'):false};
async function schrijf(h,vorm,stil){
  const id=B.id,i=await inhoud(vorm);if(!i)return stil?false:geenPdf();
  const {tekst,bytes}=i;let w;
  try{w=await h.createWritable();await w.write(bytes);await w.close()}
  catch(e){try{await w?.abort()}catch{}return stil?false:anders('Het schrijven is mislukt.')}
  if(B.id!==id)return true;
  Object.assign(B,{handle:h,bestand:h.name,tekst:ruwVan(bytes),vorm,basis:tekst,down:null,bron:'',auto:!!stil});naWijziging();schrijfKopie();return true;
}
async function opslaanAls(vast){
  if(bezig||!formulierKlaar())return false;
  const fs=heeftFS(),vorm=vast||await vraag('Opslaan als',P('<b>PDF</b> is voor iedereen te lezen en in deze app weer te bewerken. <b>JSON</b> bevat alleen de gegevens en is handig voor andere programma\'s.')+(fs?P('Kies een nieuwe naam. Kies je een bestand dat al bestaat, dan maakt de browser dat bestand meteen leeg.'):'')+P('Beide bestanden bevatten het hele model. Iedereen die het bestand heeft, kan alles lezen. Bewaar het op een plek met toegangsbeheer.'),[['pdf','PDF'],['json','JSON'],['','Annuleer']]);
  if(!vorm)return false;if(!fs)return download(vorm);
  let h;try{h=await window.showSaveFilePicker({...SOORT[vorm],suggestedName:`${bestandsnaam()}.dreigingsmodel.${vorm}`})}catch(e){if(e.name!=='AbortError')await meld('Opslaan lukt niet',P('De browser kon geen bestand maken.'));return false}
  bezig=true;tekenStatus();try{return await schrijf(h,vorm)}finally{bezig=false;tekenStatus()}
}
async function download(vorm){
  const i=await inhoud(vorm);if(!i)return geenPdf();
  const {tekst,bytes}=i,u=URL.createObjectURL(new Blob([bytes],{type:'application/'+vorm})),a=document.createElement('a');
  a.href=u;a.download=`${bestandsnaam()}.dreigingsmodel.${vorm}`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
  B.down=tekst;B.vorm=vorm;naWijziging();toastKort('Het model is gedownload. Kijk of het bestand er staat.');return true;
}

/* --- Kop, status en startscherm --- */
const statusTekst=()=>bezig?'Bezig met opslaan …':!gewijzigd()?(B.bestand?`${B.auto?'Automatisch opgeslagen':'Opgeslagen'} in ${B.bestand}`:'Nog geen wijzigingen'):B.down===nu?'Gedownload':B.bestand?`Niet opgeslagen in ${B.bestand}`:'Niet opgeslagen';
function bestandMenu(){const t=navigator.platform?.startsWith('Mac')?'⌘':'Ctrl+';
  return `<details class="menu" id="menu"><summary>Bestand</summary><div>${[['opslaan',`Opslaan <kbd>${t}S</kbd>`],['opslaanals',heeftFS()?'Opslaan als …':'Download een kopie'],['hernoem','Naam wijzigen …'],['actualiseer','Actualiseren met ander model …'],['lijstuit','Lijst kopiëren voor spreadsheet …'],['lijstin','Lijst overnemen uit spreadsheet …'],['openen','Openen …'],['nieuwmodel','Nieuw model …'],['start','Naar het startscherm']].map(([a,l])=>`<button data-a="${a}">${l}</button>`).join('')}${volgMenu()}</div></details><div class="doc"><b>${esc(db.naam||'Model zonder naam')}</b><span id="status" role="status"></span></div>`}
function tekenStatus(){const s=$('#status');if(!s)return;const t=statusTekst()+(kopieFout?'. Geen herstelkopie. Sla nu op.':'');if(s.textContent!==t)s.textContent=t;s.classList.toggle('let',kopieFout);document.title=(gewijzigd()&&B.down!==nu?'• ':'')+(db.naam||'Dreigingsmodel')}
let kopL=[];
async function naarStart(){schrijfKopie();if(B.id)vrij=B.id;B.id='';losLock?.();losLock=null;kopL=await kopieen();scherm='start';forms=[];terugL=[];vooruit=[];$('#toast').hidden=true;document.title='Dreigingsmodel';teken()}
const tijdT=s=>{const d=new Date(s);return isNaN(d)?'onbekende tijd':d.toLocaleString('nl-NL',{dateStyle:'long',timeStyle:'short'})};
function startScherm(){return `<main class="start"><h1>Wat kan er misgaan bij het uitwisselen van gegevens?</h1><p>Kies een transactie, beschrijf wat de bronhouder kan overkomen en kies wat ertegen helpt. Het model staat in één bestand op je eigen computer. De app stuurt niets weg.</p>
  <div class="rijtje"><button class="knop hoofd" data-a="nieuwmodel">Nieuw model</button><button class="knop" data-a="openen">Open een bestand</button></div>
  <h2>Begin met een ingevuld model</h2><ul class="kop begin"><li><span><b>Lokalisatie en autorisatie</b><small>Acht uitwisselingen uit de conceptgids Generieke Functies, met transactiecodes, bedreigingen en maatregelen. Concept: de expertgroep heeft dit nog niet beoordeeld.</small></span><button class="knop klein" data-a="startmodel">Begin hiermee</button></li><li><span><b>Verzonnen voorbeeld</b><small>Klein model om de app te leren kennen.</small></span><button class="knop klein" data-a="voorbeeld">Bekijk het voorbeeld</button></li></ul>
  ${kopL.length?`<h2>Niet opgeslagen werk</h2><p>Deze herstelkopieën staan alleen in deze browser.</p><ul class="kop">${kopL.map(k=>`<li><span><b>${esc(k.naam||'Model zonder naam')}</b><small>${esc(tijdT(k.tijd))}${k.bestand?`, hoorde bij ${esc(k.bestand)}`:''}</small></span><button class="knop klein" data-a="herstel" data-v="${esc(k.id)}">Herstel</button><button class="knop klein weg" data-a="wiskopie" data-v="${esc(k.id)}">Wis</button></li>`).join('')}</ul>${kopL.length>1?'<button class="link" data-a="wisalle">Wis alle herstelkopieën</button>':''}`:''}
  ${heeftFS()?'':'<p class="melding">Deze browser kan niet in een bestaand bestand schrijven. Opslaan maakt daarom steeds een nieuwe download. In Chrome en Edge kan het wel.</p>'}</main>`}
const sluitMenu=()=>$('#menu')?.removeAttribute('open');
Object.assign(A,{
  opslaan(){sluitMenu();return opslaan()},opslaanals(){sluitMenu();return opslaanAls()},openen(){sluitMenu();return openen()},nieuwmodel(){sluitMenu();return nieuwModel()},voorbeeld(){return openVoorbeeld()},startmodel(){return openVoorbeeld(STARTMODEL)},hernoem(){sluitMenu();return hernoem()},
  async start(){sluitMenu();if(await magWeg())await naarStart()},
  herstel(v){return herstel(v)},
  async wiskopie(v){const k=kopL.find(x=>x.id===v);if(k&&await vraag('Herstelkopie wissen?',P(`Je raakt het niet opgeslagen werk in "${esc(k.naam||'Model zonder naam')}" kwijt. Dit kun je niet ongedaan maken.`),[['','Bewaar de kopie'],['ja','Wis']])==='ja'){if((await kopieen()).some(x=>x.id===v))wisKopie(v);await naarStart()}},
  async wisalle(){if(await vraag('Alle herstelkopieën wissen?',P(`Je raakt ${kopL.length} herstelkopieën kwijt. Dit kun je niet ongedaan maken.`),[['','Bewaar de kopieën'],['ja','Wis alles']])==='ja'){(await kopieen()).forEach(k=>wisKopie(k.id));await naarStart()}}
});
addEventListener('beforeunload',e=>{if(!B.id)return;if(kopieT)schrijfKopie();if(concept()||gewijzigd()&&B.down!==nu)e.preventDefault()});
addEventListener('pagehide',()=>{if(kopieT)schrijfKopie()});
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))sluitMenu()});
