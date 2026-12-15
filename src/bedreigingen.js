/* Bedreigingen: het eerste scherm. Links de bedreigingen, rechts het formulier met transacties en maatregelen. Zie DESIGN.md. */
let tt='',kiesT='',zoekT='';
const thuis=()=>db.bedreiging.length||db.element.some(stroomJa)?'transactie':'kaart';

/* Alle stromen met dezelfde code horen bij één transactietype; zonder code telt de titel. */
function ttTypen(){
  const m=new Map();db.element.filter(stroomJa).forEach(f=>{const k=(f.code||f.t).trim(),y=m.get(k);y?y.fs.push(f):m.set(k,{k,n:tit(f),fs:[f]})});
  return [...m.values()].map(y=>({...y,ids:new Set(y.fs.map(f=>f.id)),va:db.variant.filter(v=>y.fs.some(f=>R('inVar',f.id).includes(v.id)))}));
}
const ttVan=y=>db.bedreiging.filter(t=>t.el.some(e=>y.ids.has(e)));
const ttLos=()=>{const s=new Set(db.element.filter(stroomJa).map(f=>f.id));return db.bedreiging.filter(t=>!t.el.some(e=>s.has(e)))};
const plat=s=>String(s??'').replace(/\s+/g,' ').trim();
const gelijkT=(a,b)=>plat(a).toLowerCase()===plat(b).toLowerCase();
/* zet een bedreiging op alle stromen van een type, in de gekozen varianten */
function ttPlaats(t,y,va=y.va.map(v=>v.id)){y.fs.forEach(f=>{let n=0;R('inVar',f.id).filter(v=>va.includes(v)).forEach(v=>R('inSc',f.id).filter(s=>R('varSc',v).includes(s)).forEach(s=>{plekZet(t,s+'/'+v,f.id,true);n++}));if(!n&&!R('inVar',f.id).length&&!t.el.includes(f.id))t.el.push(f.id)})}
/* een type staat bij een bedreiging: helemaal, deels of niet */
function ttStand(t,y){
  if(!y.fs.some(f=>t.el.includes(f.id)))return 0;
  return y.fs.every(f=>t.el.includes(f.id))&&y.va.every(v=>t.va.includes(v.id))?2:1;
}
const leegItem=(type,id,t)=>{const x={id};velden(type).forEach(f=>{if(f.k!=='rel'&&f.k!=='bs')x[f.n]=f.k==='codes'||f.k==='multi'?[]:''});x.t=t;return x};
/* twee bedreigingen met dezelfde tekst: noem de velden waarin ze verschillen */
function ttVerschil(t){const z=db.bedreiging.filter(x=>x.id!==t.id&&gelijkT(x.t,t.t));if(!z.length)return '';
  const v=velden('bedreiging').filter(f=>f.k==='enum'&&z.some(x=>(x[f.n]||'')!==(t[f.n]||''))).map(f=>`${f.l}: ${(f.o[t[f.n]]||'niet ingevuld').toLowerCase()}`);
  return `Zelfde tekst als ${z.map(x=>x.id).join(', ')}. ${v.length?`Verschil: ${v.join('; ')}.`:'Er is geen ander verschil ingevuld.'}`}

/* --- Het scherm --- */
function ttLijst(L){
  const q=zoekT.toLowerCase(),y=L.find(z=>z.k===tt);
  return (tt===' los'?ttLos():y?ttVan(y):db.bedreiging).filter(t=>!q||(t.id+' '+t.t+' '+(t.k||'')).toLowerCase().includes(q));
}
function ttRijen(L){
  const nu=forms[0]?.oud,ts=ttLijst(L);
  const rij=t=>{const k=L.filter(y=>t.el.some(e=>y.ids.has(e))).map(y=>y.fs[0].code||knip(y.n,24)),n=mt(t).length;
    return `<button data-a="ttkies" data-v="${esc(t.id)}" aria-current="${nu===t.id}"><b>${esc(t.id)}</b><span>${esc(knip(plat(t.k||t.t),90))}${vbT(t)}<small>${k.length?esc(k.join(', ')):'Geen transactie'} · ${n?aantal(n,'maatregel','maatregelen'):'geen maatregel'}</small></span></button>`};
  return `<p class="h" id="ttaantal">${aantal(ts.length,'bedreiging','bedreigingen')}</p><div id="ttrijen">${ts.map(rij).join('')||'<p class="h">Geen bedreigingen gevonden.</p>'}</div>`;
}
const ttVervers=()=>{const x=document.createElement('div');x.innerHTML=ttRijen(ttTypen());$('#ttaantal').replaceWith(x.firstElementChild);$('#ttrijen').replaceWith(x.lastElementChild)};
function ttScherm(){
  const L=ttTypen();if(tt&&tt!==' los'&&!L.some(y=>y.k===tt))tt='';
  if(!F()){const k=pak(kiesT)&&typeVan(kiesT)==='bedreiging'?kiesT:ttLijst(L)[0]?.id||db.bedreiging[0]?.id;if(k)open('bedreiging',k)}
  const fo=(db.focus||[]).map(k=>L.find(y=>y.k===k)).filter(Boolean);
  const opt=y=>`<option value="${esc(y.k)}" ${tt===y.k?'selected':''}>${esc(knip(y.n,60))}</option>`;
  const kies=`<label class="n" for="ttfil">Transactie</label><select id="ttfil"><option value="">Alle transacties</option>${fo.length?`<optgroup label="Nu aan de beurt">${fo.map(opt).join('')}</optgroup><optgroup label="Andere">${L.filter(y=>!fo.includes(y)).map(opt).join('')}</optgroup>`:L.map(opt).join('')}<option value=" los" ${tt===' los'?'selected':''}>Niet bij een transactie</option></select>`;
  return `<div class="vlak2 breed"><div class="reg ttr"><nav class="typen tl" aria-label="Bedreigingen"><button class="knop hoofd" data-a="ttnieuw">Nieuwe bedreiging</button>
  <div class="tlf">${kies}${tt&&tt!==' los'?`<button class="knop klein" data-a="ttfocus" data-v="${esc(tt)}" aria-pressed="${(db.focus||[]).includes(tt)}">Nu aan de beurt</button>`:''}<label class="n" for="zoekt">Zoek</label><input type="search" id="zoekt" value="${esc(zoekT)}"></div>${ttRijen(L)}</nav><main class="tt" id="zij">${F()?'':'<h2>Nog geen bedreigingen</h2><p>Kies Nieuwe bedreiging om te beginnen.</p>'}</main></div></div>`;
}
/* veld Transacties in het formulier van een bedreiging */
function ttVeld(dr){
  const L=ttTypen(),st=y=>ttStand(dr,y);
  return `<fieldset class="ttv"><legend>Bij welke transacties?</legend><p class="h">Een vinkje zet de bedreiging op alle stromen van die transactie, in alle patronen.</p>
  <div class="lst">${L.map(y=>{const s=st(y);return `<label class="vink"><input type="checkbox" data-ttk="${esc(y.k)}" ${s?'checked':''}><span>${esc(y.n)}${s===1?' <em class="deels">deels</em>':''}<small>${aantal(y.fs.length,'stroom','stromen')} in ${aantal(y.va.length,'patroon','patronen')}</small></span></label>`}).join('')||'<p class="h">Er zijn nog geen transacties.</p>'}</div>
  <div class="rijtje"><button type="button" class="knop klein" data-a="sub" data-v="element" data-n="el">Nieuwe transactie</button></div>
  <details class="precies"><summary>Precieze plekken per patroon</summary>${plekVeld(dr)}</details></fieldset>`;
}
/* veld Maatregelen in het formulier van een bedreiging */
function maatVeld(dr){
  const rest=db.maatregel.filter(m=>!dr.dekt.includes(m.id));
  return `<fieldset class="mtv"><legend>Wat helpt ertegen?</legend><p class="h">${esc(hulp('maatregel','t')||'Wat kan B controleren of begrenzen dat de ander niet zelf kan invullen?')}</p>
  ${dr.dekt.map(id=>{const m=pak(id);if(!m)return `<div class="mt kwijt"><b>${esc(id)}</b> bestaat niet <button type="button" class="link" data-a="chipweg" data-n="dekt" data-v="${esc(id)}">Haal weg</button></div>`;
    const ook=R('dekt',id).filter(x=>x!==F().oud);
    return `<div class="mt"><b>${esc(id)}</b><div><p>${esc(m.t)}</p>${m.f?`<small>Functie: ${esc(FUNCTIES[m.f]||m.f)}</small>`:''}${m.x?`<small>Let op: ${esc(m.x)}</small>`:''}${ook.length?`<small>Hoort ook bij ${esc(ook.join(', '))}.</small>`:''}
    <div class="rijtje"><button type="button" class="knop klein" data-a="subw" data-v="${esc(id)}" data-n="dekt" aria-label="Wijzig ${esc(id)}">Wijzig</button><button type="button" class="link" data-a="chipweg" data-n="dekt" data-v="${esc(id)}" aria-label="Haal ${esc(id)} weg bij deze bedreiging">Haal weg</button></div></div></div>`}).join('')||'<p class="geen">Nog geen maatregel.</p>'}
  <div class="selnew"><select id="f_dekt" data-f="dekt" data-add="1" aria-label="Koppel een maatregel die er al is"><option value="">${rest.length?'Koppel een maatregel die er al is …':'Geen andere maatregelen'}</option>${rest.map(m=>`<option value="${esc(m.id)}">${esc(m.id)} ${esc(kort(m.t))}</option>`).join('')}</select><button type="button" class="knop klein" data-a="sub" data-v="maatregel" data-n="dekt">Nieuwe maatregel</button></div></fieldset>`;
}
Object.assign(A,{
  ttkies(v){if(F()?.oud===v&&forms.length===1||!mag())return;forms=[];kiesT=v;teken();$('#zij').scrollTo(0,0);focusForm()},
  ttnieuw(){if(!mag())return;forms=[];const y=ttTypen().find(z=>z.k===tt);open('bedreiging',null);if(y)ttPlaats(F().dr,y);teken();focusForm()},
  subw(v,b){open(typeVan(v),v,{},{voor:b.dataset.n});teken();focusForm()},
  ttfocus(v){const ja=(db.focus||[]).includes(v);doe(ja?'Niet meer aan de beurt.':'Staat nu bij Nu aan de beurt.',()=>{db.focus=ja?db.focus.filter(k=>k!==v):[...(db.focus||[]),v]});teken();$('[data-a=ttfocus]')?.focus()},
  lijstuit(){sluitMenu();return lijstUit()},lijstin(){sluitMenu();return lijstIn()}
});
document.addEventListener('input',e=>{if(e.target.id!=='zoekt')return;zoekT=e.target.value;ttVervers()});
document.addEventListener('change',e=>{const x=e.target;
  if(x.id==='ttfil'){tt=x.value;teken();$('#ttfil').focus();return}
  if(!x.dataset.ttk||!F())return;const y=ttTypen().find(z=>z.k===x.dataset.ttk),d=F().dr;
  if(x.checked)ttPlaats(d,y);else y.fs.forEach(f=>{if(d.el.includes(f.id))plekZet(d,'/',f.id,false)});
  F().vuil=true;tekenZij();[...document.querySelectorAll('[data-ttk]')].find(z=>z.dataset.ttk===y.k)?.focus({preventScroll:true})});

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
