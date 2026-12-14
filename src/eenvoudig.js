/* Transacties: per transactietype de bedreigingen en maatregelen. En de lijst voor een spreadsheet. Zie DESIGN.md. */
const VOORKEUR='dreigingsmodel:weergave';
const leesVoorkeur=()=>{try{return localStorage.getItem(VOORKEUR)==='uitgebreid'?'uitgebreid':'eenvoudig'}catch{return 'eenvoudig'}};
let weergave=leesVoorkeur(),tt='',inv=null;
const LOS=' los';
const thuis=()=>weergave==='eenvoudig'&&db.element.some(stroomJa)?'transactie':'kaart';

/* Alle stromen met dezelfde code horen bij één transactietype; zonder code telt de titel. */
function ttTypen(){
  const m=new Map();db.element.filter(stroomJa).forEach(f=>{const k=(f.code||f.t).trim(),y=m.get(k);y?y.fs.push(f):m.set(k,{k,n:tit(f),fs:[f]})});
  return [...m.values()].map(y=>({...y,ids:new Set(y.fs.map(f=>f.id)),va:db.variant.filter(v=>y.fs.some(f=>R('inVar',f.id).includes(v.id)))}));
}
const ttVan=y=>db.bedreiging.filter(t=>t.el.some(e=>y.ids.has(e)));
const ttLos=()=>{const s=new Set(db.element.filter(stroomJa).map(f=>f.id));return db.bedreiging.filter(t=>!t.el.some(e=>s.has(e)))};
const ttWaar=(t,y)=>y.va.filter(v=>t.va.includes(v.id)&&y.fs.some(f=>t.el.includes(f.id)&&R('inVar',f.id).includes(v.id)));
const ttVar=v=>db.variant.filter(x=>x.t===v.t).length>1?`${v.t} (${R('varSc',v.id).map(s=>pak(s)?.t).filter(Boolean).join(', ')})`:v.t;
const plat=s=>String(s??'').replace(/\s+/g,' ').trim();
const gelijkT=(a,b)=>plat(a).toLowerCase()===plat(b).toLowerCase();
/* zet een bedreiging op alle stromen van een type, in de gekozen varianten */
function ttPlaats(t,y,va=y.va.map(v=>v.id)){y.fs.forEach(f=>{let n=0;R('inVar',f.id).filter(v=>va.includes(v)).forEach(v=>R('inSc',f.id).filter(s=>R('varSc',v).includes(s)).forEach(s=>{plekZet(t,s+'/'+v,f.id,true);n++}));if(!n&&!R('inVar',f.id).length&&!t.el.includes(f.id))t.el.push(f.id)})}
const leegItem=(type,id,t)=>{const x={id};velden(type).forEach(f=>{if(f.k!=='rel'&&f.k!=='bs')x[f.n]=f.k==='codes'||f.k==='multi'?[]:''});x.t=t;return x};

function ttKeuze(L){
  if(tt===LOS&&!ttLos().length||tt!==LOS&&!L.some(y=>y.k===tt))tt='';
  if(!tt)tt=(db.focus||[]).find(k=>L.some(y=>y.k===k))||L[0]?.k||(ttLos().length?LOS:'');
  if(inv?.id&&!db.bedreiging.some(t=>t.id===inv.id))inv=null;
}
function ttScherm(){
  const L=ttTypen();ttKeuze(L);
  if(!tt)return `<div class="vlak2 breed"><main class="tt"><h2>Nog geen transacties</h2><p>Teken eerst een uitwisseling, of open een model waar al transacties in staan.</p><div class="rijtje"><button class="knop hoofd" data-a="scherm" data-v="kaart">Naar de kaart</button></div></main></div>`;
  const F_=(db.focus||[]).map(k=>L.find(y=>y.k===k)).filter(Boolean),rest_=L.filter(y=>!F_.includes(y)),los=ttLos();
  const kn=y=>{const n=ttVan(y).length;return `<button data-a="tt" data-v="${esc(y.k)}" aria-current="${tt===y.k}"><span>${esc(y.n)}</span><span aria-label="${aantal(n,'bedreiging','bedreigingen')}">${n}</span></button>`};
  const losK=los.length?`<button data-a="tt" data-v="${LOS}" aria-current="${tt===LOS}"><span>Niet bij een transactie</span><span>${los.length}</span></button>`:'';
  const lijst_=F_.length?`<h3>Nu aan de beurt</h3>${F_.map(kn).join('')}${rest_.length||losK?`<details ${F_.some(y=>y.k===tt)?'':'open'}><summary>Andere transacties (${rest_.length})</summary>${rest_.map(kn).join('')}${losK}</details>`:''}`:`<h3>Transacties</h3>${L.map(kn).join('')}${losK}`;
  return `<div class="vlak2 breed"><div class="reg ttr"><nav class="typen" aria-label="Transacties">${lijst_}</nav><main class="tt">${tt===LOS?ttLosBeeld(los):ttBeeld(L.find(y=>y.k===tt))}</main></div></div>`;
}
const ttStop=()=>inv.stop?'<p class="melding" role="alert">Je hebt tekst die nog niet bewaard is. Bewaar die of annuleer.</p>':'';
const ttVoet=w=>`<div class="rijtje"><button class="knop hoofd">${w}</button><button type="button" class="knop" data-a="ttstop">Annuleer</button></div>`;
const ttFout=()=>inv.fout?`<span class="fout" id="tt_fout">${esc(inv.fout)}</span>`:'';
function ttKies(L,label,n,l,h){
  return `${L.length?`<label class="n" for="tt_k">${label}</label><select id="tt_k" class="kies" data-tt="kies"><option value="">Nee, ik schrijf een nieuwe</option>${L.map(x=>`<option value="${esc(x.id)}" ${inv.dr.kies===x.id?'selected':''}>${esc(x.id)} ${esc(knip(plat(x.t),110))}</option>`).join('')}</select>`:''}
  ${inv.dr.kies?`<p class="h">${esc(pak(inv.dr.kies).t)}</p>`:`<label class="n" for="tt_t">${l}</label><p class="h">${h}</p><textarea id="tt_t" data-tt="t" ${inv.fout?'class="mis" aria-describedby="tt_fout"':''}>${esc(inv.dr.t)}</textarea>`}${ttFout()}`;
}
function ttNieuw(y){
  const al=new Set(ttVan(y).map(t=>t.id)),L=db.bedreiging.filter(t=>!al.has(t.id)),n=inv.dr.va.length;
  return `<form id="ttform" class="ttf"><h3>Bedreiging toevoegen</h3>${ttStop()}${ttKies(L,'Staat de bedreiging al in de lijst?','t','Wat overkomt B, de bronhouder?','Begin met "B verstrekt …" of "B kan niet vaststellen …". Hoe de aanvaller binnenkwam, hoeft er niet bij.')}
  ${y.va.length>1?`<details ${inv.pat?'open':''} data-ttpat><summary>${n===y.va.length?`Speelt bij alle ${n} patronen`:`Speelt bij ${n} van de ${y.va.length} patronen`}</summary>${y.va.map(v=>`<label class="vink"><input type="checkbox" data-ttva="${esc(v.id)}" ${inv.dr.va.includes(v.id)?'checked':''}><span>${esc(ttVar(v))}</span></label>`).join('')}</details>`:''}${ttVoet('Bewaar')}</form>`;
}
function ttWijzig(t,y){
  const ook=ttTypen().filter(z=>z.k!==y?.k&&z.fs.some(f=>t.el.includes(f.id)));
  return `<form id="ttform" class="ttf"><h3>${esc(t.id)} wijzigen</h3>${ttStop()}<label class="n" for="tt_t">Wat overkomt B?</label>${ook.length?`<p class="h">Deze tekst staat ook bij ${esc(ook.map(z=>z.n).join(', '))}.</p>`:''}<textarea id="tt_t" data-tt="t" ${inv.fout?'class="mis" aria-describedby="tt_fout"':''}>${esc(inv.dr.t)}</textarea>${ttFout()}
  ${mt(t).map(m=>{const a=R('dekt',m.id).filter(x=>x!==t.id),weg=inv.dr.los.includes(m.id);return `<div class="ttm"><label class="n" for="tt_${esc(m.id)}">Maatregel ${esc(m.id)}</label>${a.length?`<p class="h">Deze tekst staat ook bij ${esc(a.join(', '))}.</p>`:''}<textarea id="tt_${esc(m.id)}" data-ttm="${esc(m.id)}" ${weg?'disabled':''}>${esc(inv.dr.m[m.id])}</textarea><label class="vink"><input type="checkbox" data-ttlos="${esc(m.id)}" ${weg?'checked':''}><span>Helpt niet tegen deze bedreiging. Haal hier weg.</span></label></div>`}).join('')}
  ${ttVoet('Bewaar')}${y?`<button type="button" class="link" data-a="ttweg" data-v="${esc(t.id)}">Haal ${esc(t.id)} weg bij deze transactie</button>`:''}</form>`;
}
const ttMaat=t=>`<form id="ttform" class="ttf"><h4>Maatregel toevoegen bij ${esc(t.id)}</h4>${ttStop()}${ttKies(db.maatregel.filter(m=>!R('dekt',m.id).includes(t.id)),'Staat de maatregel al in de lijst?','m','Wat helpt ertegen?','Wat kan B controleren of begrenzen dat de ander niet zelf kan invullen?')}${ttVoet('Bewaar')}</form>`;
/* twee bedreigingen met dezelfde tekst: noem de velden waarin ze verschillen */
function ttVerschil(t){const z=db.bedreiging.filter(x=>x!==t&&gelijkT(x.t,t.t));if(!z.length)return '';
  const v=velden('bedreiging').filter(f=>f.k==='enum'&&z.some(x=>(x[f.n]||'')!==(t[f.n]||''))).map(f=>`${f.l}: ${(f.o[t[f.n]]||'niet ingevuld').toLowerCase()}`);
  return `Zelfde tekst als ${z.map(x=>x.id).join(', ')}. ${v.length?`Verschil: ${v.join('; ')}.`:'Er is geen ander verschil ingevuld.'}`}
function ttKaartje(t,y){
  if(inv?.soort==='w'&&inv.id===t.id)return `<article>${ttWijzig(t,y)}</article>`;
  const w=y?ttWaar(t,y):[],deel=y&&w.length&&w.length<y.va.length,ms=mt(t).sort((a,b)=>a.id.localeCompare(b.id)),ver=ttVerschil(t);
  return `<article data-t="${esc(t.id)}"><h3><span>${esc(t.id)}</span> ${esc(t.t)}</h3>${vbT(t)}${ver?`<p class="pat">${esc(ver)}</p>`:''}${deel?`<p class="pat">Speelt alleen bij: ${esc(w.map(ttVar).join('; '))}.</p>`:''}
  ${ms.length?`<ul>${ms.map(m=>`<li><b>${esc(m.id)}</b><div>${esc(m.t)}${m.x?`<small>Let op: ${esc(m.x)}</small>`:''}</div></li>`).join('')}</ul>`:'<p class="geen">Nog geen maatregel.</p>'}
  ${inv?.soort==='m'&&inv.id===t.id?ttMaat(t):`<div class="rijtje"><button class="knop klein" data-a="ttm" data-v="${esc(t.id)}" aria-label="Maatregel toevoegen bij ${esc(t.id)}">Maatregel toevoegen</button><button class="knop klein" data-a="ttw" data-v="${esc(t.id)}" aria-label="Wijzig ${esc(t.id)}">Wijzig</button>${weergave==='uitgebreid'?`<button class="link" data-a="bt" data-v="${esc(t.id)}">Open bowtie</button>`:''}</div>`}</article>`;
}
function ttBeeld(y){
  const ts=ttVan(y),meer=db.maatregel.map(m=>[m,ts.filter(t=>R('dekt',m.id).includes(t.id))]).filter(x=>x[1].length>1),nu_=(db.focus||[]).includes(y.k);
  const pa=e=>pak(R('bijPa',e)[0])?.t||pak(e)?.t||'?',[a,b]=eind(y.fs[0]);
  return `<h2 tabindex="-1">${esc(y.n)}</h2><p class="sub">Van ${esc(pa(a))} naar ${esc(pa(b))}.</p>
  <details class="waar"><summary>Komt voor in ${aantal(y.va.length,'patroon','patronen')}</summary><ul>${y.va.map(v=>{const f=y.fs.find(f=>R('inVar',f.id).includes(v.id)),s=R('inSc',f.id).find(s=>R('varSc',v.id).includes(s));return `<li>${esc(ttVar(v))}${s?` <button class="link" data-a="naarplek" data-v="${esc(f.id)}" data-n="${esc(s+'/'+v.id)}" aria-label="Toon op de kaart: ${esc(ttVar(v))}">Toon op de kaart</button>`:''}</li>`}).join('')}</ul></details>
  ${weergave==='uitgebreid'?`<div class="rijtje"><button class="knop klein" data-a="ttfocus" data-v="${esc(y.k)}" aria-pressed="${nu_}">Nu aan de beurt</button></div>`:''}
  <div class="ttk"><h3>Wat kan er misgaan?</h3>${inv?.soort==='t'?'':'<button class="knop hoofd" data-a="ttnieuw">Bedreiging toevoegen</button>'}</div>
  ${inv?.soort==='t'?ttNieuw(y):''}${ts.map(t=>ttKaartje(t,y)).join('')||(inv?.soort==='t'?'':'<p class="geen">Hier staat nog niets. Wat kan de bronhouder bij deze transactie overkomen?</p>')}
  ${meer.length?`<section class="meer"><h3>Maatregelen die bij meer bedreigingen helpen</h3><p class="h">Handig als je een kleine set zoekt. De volgorde zegt niets over hoe goed ze werken.</p><ul>${meer.map(([m,l])=>`<li><b>${esc(m.id)}</b><div>${esc(m.t)}<small>Helpt bij ${esc(l.map(t=>t.id).join(', '))}</small></div></li>`).join('')}</ul></section>`:''}`;
}
const ttLosBeeld=ts=>`<h2 tabindex="-1">Niet bij een transactie</h2><p class="sub">Deze bedreigingen horen bij een systeem, of hebben nog geen plek.</p>${ts.map(t=>ttKaartje(t)).join('')}`;

const ttNa=q=>{teken();const x=$(q);x?.focus({preventScroll:true});x?.scrollIntoView({block:'nearest'})};
function ttBewaar(){
  const {soort,id,dr}=inv,y=ttTypen().find(z=>z.k===tt),t=id&&pak(id),txt=dr.t?.trim();
  if(!dr.kies&&!txt){inv.fout='Vul dit in.';inv.stop=false;ttNa('#tt_t');return}
  if(soort==='t'&&y.va.length>1&&!dr.va.length){inv.fout='Kies minstens één patroon.';inv.pat=true;teken();return}
  if(soort==='w'){
    const leeg=mt(t).find(m=>!dr.los.includes(m.id)&&!dr.m[m.id].trim());if(leeg){inv.fout=`De tekst van ${leeg.id} is leeg. Vul die in, of haal de maatregel hier weg.`;teken();$('#tt_fout').scrollIntoView({block:'center'});return}
    inv=null;doe(`${id} is bewaard.`,()=>{t.t=txt;mt(t).forEach(m=>{if(!dr.los.includes(m.id))m.t=dr.m[m.id].trim()});db.rel.dekt=db.rel.dekt.filter(([m,x])=>x!==id||!dr.los.includes(m))});ttNa(`[data-a=ttw][data-v="${id}"]`);return}
  const type=soort==='t'?'bedreiging':'maatregel',al=dr.kies||db[type].find(x=>gelijkT(x.t,txt))?.id,nw=al||volgendId(type,{});
  inv=null;doe(soort==='t'?`${nw} staat nu bij deze transactie.`:`${nw} hoort nu bij ${id}.`,()=>{
    if(!al)db[type].push(leegItem(type,nw,txt));
    if(soort==='t')ttPlaats(pak(nw),y,y.va.length>1?dr.va:undefined);else if(!R('dekt',nw).includes(id))db.rel.dekt.push([nw,id])});
  ttNa(`[data-a=ttm][data-v="${soort==='t'?nw:id}"]`);
}
Object.assign(A,{
  weergave(){if(!mag())return;weergave=weergave==='eenvoudig'?'uitgebreid':'eenvoudig';try{localStorage.setItem(VOORKEUR,weergave)}catch{}forms=[];inv=null;if(weergave==='eenvoudig'&&scherm!=='act'){scherm='transactie';bt=dr=null}teken();$('[data-a=weergave]')?.focus()},
  tt(v){if(!mag())return;inv=null;tt=v;teken();$('.tt').scrollTo(0,0);$('.tt h2').focus({preventScroll:true})},
  ttnieuw(){if(!mag())return;inv={soort:'t',dr:{kies:'',t:'',va:ttTypen().find(y=>y.k===tt).va.map(v=>v.id)}};ttNa('#tt_t')},
  ttm(v){if(!mag())return;inv={soort:'m',id:v,dr:{kies:'',t:''}};ttNa('#tt_t')},
  ttw(v){if(!mag())return;const t=pak(v);inv={soort:'w',id:v,dr:{t:t.t,m:Object.fromEntries(mt(t).map(m=>[m.id,m.t])),los:[]}};ttNa('#tt_t')},
  ttstop(){const i=inv;inv=null;ttNa(i.soort==='t'?'[data-a=ttnieuw]':`[data-a=tt${i.soort}][data-v="${i.id}"]`)},
  ttweg(v){const y=ttTypen().find(z=>z.k===tt);inv=null;doe(`${v} staat niet meer bij deze transactie.`,()=>{const t=pak(v);y.fs.forEach(f=>{if(t.el.includes(f.id))plekZet(t,'/',f.id,false)})});teken()},
  ttfocus(v){const ja=(db.focus||[]).includes(v);doe(ja?'Niet meer aan de beurt.':'Staat nu bij Nu aan de beurt.',()=>{db.focus=ja?db.focus.filter(k=>k!==v):[...(db.focus||[]),v]});teken()},
  lijstuit(){sluitMenu();return lijstUit()},lijstin(){sluitMenu();return lijstIn()}
});
document.addEventListener('submit',e=>{if(e.target.id!=='ttform')return;e.preventDefault();ttBewaar()});
document.addEventListener('input',e=>{if(!inv)return;const x=e.target,d=x.dataset;if(d.tt==='t'&&x.tagName==='TEXTAREA')inv.dr.t=x.value;else if(d.ttm)inv.dr.m[d.ttm]=x.value;else return;inv.vuil=true});
document.addEventListener('change',e=>{if(!inv)return;const x=e.target,d=x.dataset;
  if(d.tt==='kies'){inv.dr.kies=x.value;inv.fout='';inv.vuil=!!(x.value||inv.dr.t);ttNa('#tt_k')}
  else if(d.ttva){inv.dr.va=x.checked?[...inv.dr.va,d.ttva]:inv.dr.va.filter(v=>v!==d.ttva);inv.vuil=inv.pat=true;inv.fout='';ttNa(`[data-ttva="${d.ttva}"]`)}
  else if(d.ttlos){inv.dr.los=x.checked?[...inv.dr.los,d.ttlos]:inv.dr.los.filter(v=>v!==d.ttlos);inv.vuil=true;ttNa(`[data-ttlos="${d.ttlos}"]`)}});
document.addEventListener('toggle',e=>{if(inv&&'ttpat' in (e.target.dataset||{})&&e.target.isConnected)inv.pat=e.target.open},true);

/* --- Lijst voor een spreadsheet --- */
const LIJST={kop:['Transactie','Nr bedreiging','Wat overkomt B?','Nr maatregel','Wat helpt ertegen?'],rijen:5000};
/* een cel die begint met = + - of @ wordt in een spreadsheet een formule */
const celUit=s=>{s=String(s||'').replace(/\r\n?/g,'\n');if(/^\s*[=+\-@]/.test(s))s="'"+s;return /[\t\n"]/.test(s)?`"${s.replace(/"/g,'""')}"`:s};
const celIn=s=>s.replace(/\r\n?/g,'\n').trim().replace(/^'(?=\s*[=+\-@])/,'');
function lijstTekst(alles){
  const L=ttTypen(),fo=db.focus||[],ty=alles?L:fo.map(k=>L.find(y=>y.k===k)).filter(Boolean),r=[LIJST.kop];
  const zet=(n,t)=>{const ms=t?mt(t):[];if(!ms.length)r.push([n,t?.id,t?.t,'','']);ms.forEach(m=>r.push([n,t.id,t.t,m.id,m.t]))};
  ty.forEach(y=>{const ts=ttVan(y);ts.length?ts.forEach(t=>zet(y.n,t)):zet(y.n)});
  if(alles){ttLos().forEach(t=>zet('',t));db.maatregel.filter(m=>!R('dekt',m.id).length).forEach(m=>r.push(['','','',m.id,m.t]))}
  return r.map(x=>x.map(celUit).join('\t')).join('\n');
}
function rijenVan(s){
  s=s.replace(/^﻿/,'');const kop=s.split('\n',1)[0],sep=kop.includes('\t')?'\t':kop.includes(';')?';':',',uit=[];let r=[],i=0;
  while(i<=s.length){let c='';
    if(s[i]==='"'){const d=[];let j=++i;for(;;){const q=s.indexOf('"',j);if(q<0){d.push(s.slice(i));i=s.length;break}if(s[q+1]==='"'){d.push(s.slice(i,q+1));i=j=q+2;continue}d.push(s.slice(i,q));i=q+1;break}c=d.join('')}
    let j=i;while(j<s.length&&s[j]!==sep&&s[j]!=='\n')j++;c+=s.slice(i,j);r.push(celIn(c));i=j+1;
    if(j>=s.length||s[j]==='\n'){uit.push(r);r=[];if(uit.length>LIJST.rijen+1)return null;if(j>=s.length)break}}
  return uit;
}
/* Maakt een kopie van het model met wat er in de lijst staat. Het eigen model verandert niet. */
function leesLijst(tekst){
  if(tekst.length>GRENS.bytes)return {fout:'De lijst is te groot. De grens is 5 MB.'};
  const rs=rijenVan(tekst);if(!rs)return {fout:`De lijst heeft te veel rijen. De grens is ${LIJST.rijen}.`};
  const kaal=s=>plat(s).toLowerCase().replace(/[^a-z0-9 ]/g,'').trim(),kop=rs[0].map(kaal),[iS,iT,iTt,iM,iMt]=LIJST.kop.map(k=>kop.indexOf(kaal(k)));
  if(iS<0||iTt<0)return {fout:'De kopregel ontbreekt of is veranderd. Plak de hele lijst, met de kolommen Transactie en Wat overkomt B?.'};
  const an=JSON.parse(JSON.stringify(db)),L=ttTypen(),mis=[],vast={},gez=new Map(),cel=(r,i)=>i<0?'':r[i]||'';
  const ID=Object.fromEntries(['bedreiging','maatregel'].map(t=>[t,new Map(an[t].map(x=>[x.id.toUpperCase(),x]))])),TX=Object.fromEntries(['bedreiging','maatregel'].map(t=>[t,new Map(an[t].map(x=>[plat(x.t).toLowerCase(),x]))])),oud=new Map([...an.bedreiging,...an.maatregel].map(x=>[x.id,x.t]));
  const dekt=new Set(an.rel.dekt.map(p=>p.join('/')));
  const vrij=(t,p)=>{let n=0;ID[t].forEach((_,k)=>{const q=k.match(/^[A-Z]+(\d+)$/);if(q)n=Math.max(n,+q[1])});return p+String(n+1).padStart(2,'0')};
  const extra=rs[0].filter((k,i)=>k&&![iS,iT,iTt,iM,iMt].includes(i));if(extra.length)mis.push(`De app kent deze kolommen niet en slaat ze over: ${extra.map(knipT).join(', ')}.`);
  function item(type,nr,t,n){
    const p=SCH[type].p;let x=nr?ID[type].get(nr.toUpperCase()):t?TX[type].get(plat(t).toLowerCase()):null;
    if(x){if(nr){if(oud.has(x.id))vast[x.id]=x.id;const w=gez.get(x.id);if(t&&!gelijkTeken(t,oud.has(x.id)?oud.get(x.id):x.t)){if(w&&!gelijkTeken(w,t))mis.push(`Rij ${n}: ${x.id} heeft in de lijst twee verschillende teksten. De eerste telt. Niet gebruikt: "${knipT(t)}"`);else{x.t=t;gez.set(x.id,t)}}}return x}
    if(!t){if(nr)mis.push(`Rij ${n}: ${knipT(nr)} bestaat niet en heeft geen tekst.`);return null}
    let id=vrij(type,p);if(nr){if(new RegExp('^'+p+'[A-Za-z0-9-]+$').test(nr)&&nr.length<=GRENS.id&&!typeVan(nr))id=nr;else mis.push(`Rij ${n}: ${knipT(nr)} is geen goed nummer. Het wordt ${id}.`)}
    x=leegItem(type,id,t);an[type].push(x);ID[type].set(id.toUpperCase(),x);TX[type].set(plat(t).toLowerCase(),x);if(nr)gez.set(id,t);return x;
  }
  const gelijkTeken=(a,b)=>plat(a)===plat(b);
  rs.slice(1).forEach((r,i)=>{const n=i+2,s=cel(r,iS),tn=cel(r,iT),tx=cel(r,iTt),mn=cel(r,iM),mx=cel(r,iMt);if(!tn&&!tx&&!mn&&!mx)return;
    const t=item('bedreiging',tn,tx,n);
    if(!t&&!(mn&&ID.maatregel.has(mn.toUpperCase()))){if(mn||mx)mis.push(`Rij ${n}: de maatregel heeft geen bedreiging. Vul die in op dezelfde rij.`);return}
    const m=mn||mx?item('maatregel',mn,mx,n):null;
    if(t&&s){const k=plat(s).toLowerCase(),y=L.find(y=>plat(y.n).toLowerCase()===k)||L.find(y=>y.k.toLowerCase()===k)||L.find(y=>y.fs[0].code&&k.startsWith(y.k.toLowerCase()+' '))||L.find(y=>gelijkT(y.fs[0].t,s));
      if(!y)mis.push(`Rij ${n}: transactie "${knipT(s)}" staat niet in het model. ${t.id} krijgt hier geen plek.`);else if(!t.el.some(e=>y.ids.has(e)))ttPlaats(t,y)}
    if(t&&m&&!dekt.has(m.id+'/'+t.id)){dekt.add(m.id+'/'+t.id);an.rel.dekt.push([m.id,t.id])}});
  const q=lees(naarTekst(an));if(q.fout)return {fout:q.fout};
  return {ander:q.db,mis:[...mis,...q.weg],vast};
}
async function lijstUit(){
  if(!formulierKlaar())return;
  const fo=(db.focus||[]).length,k=await vraag('Lijst kopiëren voor een spreadsheet',P('Plak de lijst daarna in cel A1 van een leeg tabblad in Google Sheets of Excel. Iedereen met toegang tot die spreadsheet kan de inhoud lezen.')+P('Is de lijst aangevuld? Kies dan in het menu Bestand: Lijst overnemen uit spreadsheet.'),fo?[['nu','Kopieer wat nu aan de beurt is'],['alles','Kopieer alles'],['','Annuleer']]:[['alles','Kopieer de lijst'],['','Annuleer']]);
  if(!k)return;const t=lijstTekst(k==='alles');
  try{await navigator.clipboard.writeText(t);toastKort('De lijst is gekopieerd.')}
  catch{await vraag('Kopieer de lijst zelf',P('De browser laat kopiëren niet toe. Selecteer alle tekst hieronder en kopieer die.')+`<textarea readonly rows="10" aria-label="Lijst">${esc(t)}</textarea>`,[['','Sluit']])}
}
async function lijstIn(){
  if(!formulierKlaar())return;
  const k=await vraag('Lijst overnemen uit een spreadsheet',P('Selecteer in de spreadsheet de hele lijst, met de kopregel. Kopieer die en plak hem hieronder. Daarna zie je de verschillen en kies je wat je overneemt.')+'<label class="n" for="vraag_l">Geplakte lijst</label><textarea id="vraag_l" rows="10" spellcheck="false"></textarea>',[['ja','Bekijk de verschillen'],['','Annuleer']]);
  if(k!=='ja')return;const t=$('#vraag_l').value;if(!t.trim()){await meld('Er is niets geplakt',P('Kopieer eerst de lijst in de spreadsheet.'));return}
  const r=leesLijst(t);if(r.fout){await meld('Deze lijst past niet',P(esc(r.fout)));return}
  const gelijk=naarTekst(r.ander)===naarTekst(db);
  if(r.mis.length&&await vraag('Niet alles uit de lijst past',`<ul class="wegl">${r.mis.slice(0,200).map(x=>`<li>${esc(x)}</li>`).join('')}${r.mis.length>200?`<li>En nog ${r.mis.length-200} andere.</li>`:''}</ul>`,gelijk?[['','Sluit']]:[['ja','Ga verder met de rest'],['','Annuleer']])!=='ja')return;
  if(gelijk){await meld('Er zijn geen verschillen',P('De lijst is gelijk aan je model.'));return}
  beginAct(r.ander,'de spreadsheet',{vast:r.vast,lijst:true});
}
