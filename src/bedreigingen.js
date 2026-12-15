/* Bedreigingen: het eerste scherm. Links de bedreigingen, rechts het formulier met transacties en maatregelen. Zie DESIGN.md. */
let tt='',kiesT='',zoekT='';
const thuis=()=>'transacties';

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

/* --- Drie ingangen: bedreigingen, transacties en maatregelen. Links een lijst, rechts de details. --- */
let kiesM='',kiesX='',zoekM='',zoekX='';
const zoekIn=(q,s)=>!q||s.toLowerCase().includes(q.toLowerCase());
function ttLijst(L){const y=L.find(z=>z.k===tt);return (tt===' los'?ttLos():y?ttVan(y):db.bedreiging).filter(t=>zoekIn(zoekT,t.id+' '+t.t+' '+(t.k||'')))}
const mtLijst=()=>db.maatregel.filter(m=>zoekIn(zoekM,m.id+' '+m.t));
const txLijst=L=>L.filter(y=>zoekIn(zoekX,y.k+' '+y.n));
const kode=y=>y.fs[0].code||knip(y.n,24);
function rijen(soort){
  const L=ttTypen(),nu=forms[0]?.oud,knop=(a,id,kop,tekst,klein,aan)=>`<button data-a="${a}" data-v="${esc(id)}" aria-current="${aan}"><b>${esc(kop)}</b><span>${esc(tekst)}<small>${esc(klein)}</small></span></button>`;
  const l=soort==='bedreigingen'?ttLijst(L).map(t=>{const k=L.filter(y=>t.el.some(e=>y.ids.has(e))).map(kode),n=mt(t).length;return knop('ttkies',t.id,t.id,knip(plat(t.k||t.t),90),`${k.length?k.join(', '):'Geen transactie'} · ${n?aantal(n,'maatregel','maatregelen'):'geen maatregel'}`,nu===t.id)})
   :soort==='maatregelen'?mtLijst().map(m=>{const d=dektAlles(m.id),z=R('bevat',m.id).length;return knop('mtkies',m.id,m.id,knip(plat(m.t),90),`${z?`Samengesteld uit ${z}`:FUNCTIES[m.f]||'Functie nog invullen'} · ${d.length?'dekt '+d.join(', '):'dekt nog niets'}`,nu===m.id)})
   :txLijst(L).map(y=>{const n=ttVan(y).length;return knop('txkies',y.k,y.fs[0].code||'',y.fs[0].code?y.fs[0].t:y.n,`${aantal(y.fs.length,'stroom','stromen')} · ${n?aantal(n,'bedreiging','bedreigingen'):'nog geen bedreiging'}`,!F()&&kiesX===y.k)});
  const w={bedreigingen:['bedreiging','bedreigingen'],maatregelen:['maatregel','maatregelen'],transacties:['transactie','transacties']}[soort];
  return `<p class="h" id="ttaantal">${aantal(l.length,...w)}</p><div id="ttrijen">${l.join('')||'<p class="h">Niets gevonden.</p>'}</div>`;
}
const ttVervers=()=>{const x=document.createElement('div');x.innerHTML=rijen(scherm);$('#ttaantal').replaceWith(x.firstElementChild);$('#ttrijen').replaceWith(x.lastElementChild)};
const zoekVeld=(v,lab)=>`<label class="n" for="zoekt">${lab}</label><input type="search" id="zoekt" value="${esc(v)}">`;
function lijstScherm(){
  const L=ttTypen(),s=scherm;let boven='',leeg='';
  if(s==='bedreigingen'){if(tt&&tt!==' los'&&!L.some(y=>y.k===tt))tt='';
    if(!F()){const k=pak(kiesT)&&typeVan(kiesT)==='bedreiging'?kiesT:ttLijst(L)[0]?.id||db.bedreiging[0]?.id;if(k)open('bedreiging',k)}
    const fo=(db.focus||[]).map(k=>L.find(y=>y.k===k)).filter(Boolean),opt=y=>`<option value="${esc(y.k)}" ${tt===y.k?'selected':''}>${esc(knip(y.n,60))}</option>`;
    boven=`<button class="knop hoofd" data-a="ttnieuw">Nieuwe bedreiging</button><div class="tlf"><label class="n" for="ttfil">Transactie</label><select id="ttfil"><option value="">Alle transacties</option>${fo.length?`<optgroup label="Nu aan de beurt">${fo.map(opt).join('')}</optgroup><optgroup label="Andere">${L.filter(y=>!fo.includes(y)).map(opt).join('')}</optgroup>`:L.map(opt).join('')}<option value=" los" ${tt===' los'?'selected':''}>Niet bij een transactie</option></select>${zoekVeld(zoekT,'Zoek')}</div>`;
    leeg='<h2>Nog geen bedreigingen</h2><p>Kies Nieuwe bedreiging om te beginnen.</p>'}
  else if(s==='maatregelen'){
    if(!F()){const k=pak(kiesM)&&typeVan(kiesM)==='maatregel'?kiesM:mtLijst()[0]?.id||db.maatregel[0]?.id;if(k)open('maatregel',k)}
    boven=`<button class="knop hoofd" data-a="mtnieuw">Nieuwe maatregel</button><div class="tlf">${zoekVeld(zoekM,'Zoek')}</div>`;leeg='<h2>Nog geen maatregelen</h2><p>Kies Nieuwe maatregel om te beginnen.</p>'}
  else{if(!L.some(y=>y.k===kiesX))kiesX=(db.focus||[]).find(k=>L.some(y=>y.k===k))||L[0]?.k||'';
    boven=`<button class="knop hoofd" data-a="txnieuwe">Nieuwe transactie</button><p class="h tluit">Begin hier. Een transactie is een verzoek of antwoord, zoals ITI-67. Stromen met dezelfde code horen bij één transactie.</p><div class="tlf">${zoekVeld(zoekX,'Zoek')}</div>`}
  return `<div class="vlak2 breed"><div class="reg ttr"><nav class="typen tl tl-${s}" aria-label="Lijst">${boven}${rijen(s)}</nav><main class="tt" id="zij">${F()?'':leeg}</main></div></div>`;
}
/* veld Transacties in het formulier van een bedreiging. Ingeklapt als er al een transactie gekozen is, zodat de maatregelen dichtbij staan. */
function ttVeld(dr){
  const L=ttTypen(),aan=L.filter(y=>ttStand(dr,y)),f=F();if(f.txOpen===undefined)f.txOpen=!aan.length;
  return `<fieldset class="ttv"><legend>Bij welke transacties?</legend><details class="txk" data-txk ${f.txOpen?'open':''}><summary>${aan.length?esc(aan.map(y=>y.fs[0].code||y.n).join(', ')):'Nog geen transactie'}<span class="h"> · ${f.txOpen?'inklappen':'wijzigen'}</span></summary><p class="h">Een vinkje zet de bedreiging op alle stromen van die transactie, in alle patronen.</p>
  <div class="lst">${L.map(y=>{const s=ttStand(dr,y);return `<label class="vink"><input type="checkbox" data-ttk="${esc(y.k)}" ${s?'checked':''}><span>${esc(y.n)}${s===1?' <em class="deels">deels</em>':''}<small>${aantal(y.fs.length,'stroom','stromen')} in ${aantal(y.va.length,'patroon','patronen')}</small></span></label>`}).join('')||'<p class="h">Er zijn nog geen transacties.</p>'}</div>
  <div class="rijtje"><button type="button" class="knop klein" data-a="sub" data-v="element" data-n="el">Nieuwe transactie</button></div>
  <details class="precies"><summary>Precieze plekken per patroon</summary>${plekVeld(dr)}</details></details></fieldset>`;
}
/* een keuzelijst voor het effect van maatregel m op bedreiging t; w is de huidige keuze */
const effKeus=(m,sleutel,w,naam_)=>`<label class="eff"><span>Effect op ${esc(naam_)}</span><select data-eff="${esc(sleutel)}"><option value="">Zoals de functie${m.f?` (${esc(FUNCTIES[m.f].toLowerCase())})`:''}</option>${Object.entries(FUNCTIES).map(([k,l])=>`<option value="${k}" ${w===k?'selected':''}>${l}</option>`).join('')}</select></label>`;
const kwijt=(id,n)=>`<div class="mt kwijt"><b>${esc(id)}</b> bestaat niet <button type="button" class="link" data-a="chipweg" data-n="${n}" data-v="${esc(id)}">Haal weg</button></div>`;
/* veld Maatregelen in het formulier van een bedreiging */
function maatVeld(dr){
  const rest=db.maatregel.filter(m=>!dr.dekt.includes(m.id)),me=F().oud||dr.id;
  return `<fieldset class="mtv"><legend>Wat helpt ertegen?</legend><p class="h">Kies per maatregel het effect op deze bedreiging: voorkomen, detecteren, beperken of herstellen.</p>
  ${dr.dekt.map(id=>{const m=pak(id);if(!m)return kwijt(id,'dekt');const ook=R('dekt',id).filter(x=>x!==F().oud);
    return `<div class="mt"><b>${esc(id)}</b><div><p>${esc(m.t)}</p>${effKeus(m,id,dr.eff?.[id],'deze bedreiging')}${m.x?`<small>Let op: ${esc(m.x)}</small>`:''}${ook.length?`<small>Hoort ook bij ${esc(ook.join(', '))}.</small>`:''}
    <div class="rijtje"><button type="button" class="knop klein" data-a="subw" data-v="${esc(id)}" data-n="dekt" aria-label="Wijzig ${esc(id)}">Wijzig</button><button type="button" class="link" data-a="chipweg" data-n="dekt" data-v="${esc(id)}" aria-label="Haal ${esc(id)} weg bij deze bedreiging">Haal weg</button></div></div></div>`}).join('')||'<p class="geen">Nog geen maatregel.</p>'}
  <div class="selnew"><select id="f_dekt" data-f="dekt" data-add="1" aria-label="Koppel een maatregel die er al is"><option value="">${rest.length?'Koppel een maatregel die er al is …':'Geen andere maatregelen'}</option>${rest.map(m=>`<option value="${esc(m.id)}">${esc(m.id)} ${esc(kort(m.t))}</option>`).join('')}</select><button type="button" class="knop klein" data-a="sub" data-v="maatregel" data-n="dekt">Nieuwe maatregel</button></div>${restVeld(dr,me)}</fieldset>`;
}
/* per maatregel die deze bedreiging dekt, direct of via onderdelen: wat blijft over. Invullen gebeurt in de bowtie. */
function restVeld(dr,id){
  if(!F().oud)return '';const D=db.maatregel.filter(m=>[m.id,...delen(m.id)].some(x=>dr.dekt.includes(x))),M=[...D.filter(m=>samen(m.id)),...D.filter(m=>!samen(m.id))];if(!M.length)return '';
  return `<div class="pkb"><h3>Wat blijft over?</h3><p class="h">Per maatregel die deze bedreiging dekt, ook via onderdelen. Je vult dit in bij de bowtie.</p>${M.map(m=>{const r=rest(m.id,id),z=samen(m.id)?[m.id,...delen(m.id)].filter(x=>dr.dekt.includes(x)):[];
    return `<div class="pkr"><b>${esc(m.id)} ${esc(kort(m.t))}${samen(m.id)?' <em class="deels">samengesteld</em>':''}</b>${z.length?`<small>Dekt via ${esc(z.join(', '))}</small>`:''}<p>${r.t?esc(knip(r.t,140)):'Nog niet ingevuld.'} ${besl(r)}</p><button type="button" class="link" data-a="btm" data-v="${esc(id)}" data-n="${esc(m.id)}">Open bowtie</button></div>`}).join('')}</div>`;
}
/* veld Bestaat uit in het formulier van een maatregel, met de maatregelen waar deze in zit */
function delenVeld(dr,fo){
  const me=F().oud,hoger=me?new Set(db.maatregel.filter(m=>delen(m.id).includes(me)).map(m=>m.id)):new Set,rest_=db.maatregel.filter(m=>m.id!==me&&!dr.bevat.includes(m.id)&&!hoger.has(m.id)),boven=me?L('bevat',me):[],via=me?dektAlles(me).filter(t=>!R('dekt',me).includes(t)):[];
  return `<fieldset class="mtv"><legend>Bestaat uit</legend>${iKnop('maatregel','bevat','Bestaat uit')}<p class="h" id="f_bevat_h">${esc(hulp('maatregel','bevat'))}</p>
  ${dr.bevat.length?`<div class="chips">${dr.bevat.map(x=>{const y=pak(x);return `<div class="chip ${y?'':'kwijt'}"><span><b>${esc(x)}</b> ${y?esc(kort(y.t)):'bestaat niet'}</span><button type="button" class="link" data-a="chipweg" data-n="bevat" data-v="${esc(x)}" aria-label="${esc(x)} weghalen">Weg</button></div>`}).join('')}</div>`:'<p class="geen">Geen onderdelen. Deze maatregel is direct inzetbaar.</p>'}
  ${fo.bevat?`<p class="fout" id="f_bevat_e">${fo.bevat}</p>`:''}<div class="selnew"><select id="f_bevat" data-f="bevat" data-add="1" class="${fo.bevat?'mis':''}" aria-label="Voeg een maatregel toe die er al is" aria-describedby="${fo.bevat?'f_bevat_e':'f_bevat_h'}"><option value="">${rest_.length?'Voeg een maatregel toe die er al is …':'Geen andere maatregelen'}</option>${rest_.map(m=>`<option value="${esc(m.id)}">${esc(m.id)} ${esc(kort(m.t))}</option>`).join('')}</select><button type="button" class="knop klein" data-a="sub" data-v="maatregel" data-n="bevat">Nieuwe maatregel</button></div>
  ${via.length?`<p class="h">Helpt via de onderdelen ook tegen: ${esc(via.join(', '))}.</p>`:''}
  <p class="h"><b>Onderdeel van:</b> ${boven.length?boven.map(x=>`${esc(x)} ${esc(kort(pak(x)?.t||''))}`).join(', '):'geen andere maatregel'}.</p></fieldset>`;
}
/* veld Dekt bedreigingen in het formulier van een maatregel */
function dreigVeld(dr){
  const m=pak(F().oud)||dr,rest=db.bedreiging.filter(t=>!dr.dekt.includes(t.id));
  return `<fieldset class="mtv"><legend>Tegen welke bedreigingen helpt dit?</legend><p class="h">Kies per bedreiging het effect. Leeg betekent: zoals de functie hierboven.</p>
  ${dr.dekt.map(id=>{const t=pak(id);if(!t)return kwijt(id,'dekt');return `<div class="mt"><b>${esc(id)}</b><div><p>${esc(t.t)}</p>${effKeus({...m,f:dr.f},id,dr.eff?.[id],id)}<div class="rijtje"><button type="button" class="knop klein" data-a="subw" data-v="${esc(id)}" data-n="dekt" aria-label="Wijzig ${esc(id)}">Wijzig</button><button type="button" class="link" data-a="chipweg" data-n="dekt" data-v="${esc(id)}" aria-label="Haal ${esc(id)} weg bij deze maatregel">Haal weg</button></div></div></div>`}).join('')||'<p class="geen">Nog geen bedreiging.</p>'}
  <div class="selnew"><select id="f_dekt" data-f="dekt" data-add="1" aria-label="Koppel een bedreiging die er al is"><option value="">${rest.length?'Koppel een bedreiging die er al is …':'Geen andere bedreigingen'}</option>${rest.map(t=>`<option value="${esc(t.id)}">${esc(t.id)} ${esc(kort(naam(t)))}</option>`).join('')}</select><button type="button" class="knop klein" data-a="sub" data-v="bedreiging" data-n="dekt">Nieuwe bedreiging</button></div></fieldset>`;
}
/* rechts in het scherm Transacties */
function txBeeld(){
  const y=ttTypen().find(z=>z.k===kiesX);if(!y)return '<h2>Nog geen transacties</h2><p>Kies links Nieuwe transactie. Een code en een naam zijn genoeg. De kaart en de scenario\'s kunnen later.</p>';
  const ts=ttVan(y),rest=db.bedreiging.filter(t=>!ts.includes(t)),nu_=(db.focus||[]).includes(y.k),pa=e=>pak(R('bijPa',e)[0])?.t||pak(e)?.t||'?';
  const Mx=db.maatregel.filter(m=>(m.el||[]).some(e=>y.ids.has(e))),vanT=new Set(ts.flatMap(t=>mt(t).map(m=>m.id))),Mr=db.maatregel.filter(m=>!Mx.includes(m)),opt=m=>`<option value="${esc(m.id)}">${esc(m.id)} ${esc(kort(m.t))}</option>`;
  return `<h2 tabindex="-1">${esc(y.n)}</h2><div class="rijtje"><button class="knop klein" data-a="ttfocus" data-v="${esc(y.k)}" aria-pressed="${nu_}">Nu aan de beurt</button></div>
  <h3>Stromen</h3><ul class="txs">${y.fs.map(f=>{const [a,b]=eind(f),v=R('inVar',f.id).map(pak).filter(Boolean).map(x=>x.t);return `<li><b>${esc(f.id)}</b><div>${esc(tit(f))}<small>${a?`Van ${esc(pa(a))} naar ${esc(pa(b))}`:'Nog niet op de kaart'}${v.length?` · ${esc(v.join(', '))}`:' · nog geen scenario'}</small></div><button class="knop klein" data-a="wijzig" data-v="${esc(f.id)}" aria-label="Wijzig ${esc(f.id)}">Wijzig</button></li>`}).join('')}</ul>
  <h3>1. Wat kan de bronhouder hier overkomen?</h3><p class="h">Koppelen zet de bedreiging op alle stromen van deze transactie, in alle patronen. Open een bedreiging om er maatregelen bij te zetten.</p>
  ${ts.map(t=>{const s=ttStand(t,y),M=mt(t);return `<article class="txt"><h4><span>${esc(t.id)}</span> ${esc(t.t)}${s===1?' <em class="deels">deels</em>':''}</h4>${M.length?`<ul>${M.map(m=>`<li><b>${esc(m.id)}</b><div>${esc(m.t)}<small>Effect: ${esc((FUNCTIES[ef(m,t)]||'nog invullen').toLowerCase())}${(m.el||[]).some(e=>y.ids.has(e))?'':' · nog niet bij deze transactie'}</small></div></li>`).join('')}</ul>`:'<p class="geen">Nog geen maatregel.</p>'}
  <div class="rijtje"><button class="knop klein" data-a="ttopen" data-v="${esc(t.id)}" aria-label="Open ${esc(t.id)}">Open</button><button class="link" data-a="txweg" data-v="${esc(t.id)}" aria-label="Haal ${esc(t.id)} weg bij deze transactie">Haal weg</button></div></article>`}).join('')||'<p class="geen">Nog geen bedreiging.</p>'}
  <div class="selnew"><select id="txkop" aria-label="Koppel een bedreiging die er al is"><option value="">${rest.length?'Koppel een bedreiging die er al is …':'Geen andere bedreigingen'}</option>${rest.map(t=>`<option value="${esc(t.id)}">${esc(t.id)} ${esc(kort(naam(t)))}</option>`).join('')}</select><button class="knop klein" data-a="txnieuw">Nieuwe bedreiging</button></div>
  <h3>2. Welke maatregelen werken bij deze transactie?</h3><p class="h">Een maatregel bij een transactie werkt bij alle stromen ervan.</p>
  ${Mx.map(m=>`<article class="txt"><h4><span>${esc(m.id)}</span> ${esc(m.t)}</h4><small>${R('dekt',m.id).length?'Helpt tegen '+esc(R('dekt',m.id).join(', ')):'Helpt nog tegen geen bedreiging'}</small><div class="rijtje"><button class="knop klein" data-a="mtopen" data-v="${esc(m.id)}" aria-label="Open ${esc(m.id)}">Open</button><button class="link" data-a="txmweg" data-v="${esc(m.id)}" aria-label="Haal ${esc(m.id)} weg bij deze transactie">Haal weg</button></div></article>`).join('')||'<p class="geen">Nog geen maatregel bij deze transactie.</p>'}
  <div class="selnew"><select id="txmkop" aria-label="Koppel een maatregel die er al is"><option value="">${Mr.length?'Koppel een maatregel die er al is …':'Geen andere maatregelen'}</option>${Mr.some(m=>vanT.has(m.id))?`<optgroup label="Van de bedreigingen hier">${Mr.filter(m=>vanT.has(m.id)).map(opt).join('')}</optgroup><optgroup label="Andere">${Mr.filter(m=>!vanT.has(m.id)).map(opt).join('')}</optgroup>`:Mr.map(opt).join('')}</select><button class="knop klein" data-a="txmnieuw">Nieuwe maatregel</button></div>`;
}
/* veld Bij welke transacties? in het formulier van een maatregel */
function mtTxVeld(dr){
  const L=ttTypen();
  return `<fieldset class="ttv"><legend>Bij welke transacties?</legend><p class="h">Een vinkje zet de maatregel op alle stromen van die transactie.</p><div class="lst">${L.map(y=>{const n=y.fs.filter(f=>dr.el.includes(f.id)).length;return `<label class="vink"><input type="checkbox" data-mtk="${esc(y.k)}" ${n?'checked':''}><span>${esc(y.n)}${n&&n<y.fs.length?' <em class="deels">deels</em>':''}</span></label>`}).join('')||'<p class="h">Er zijn nog geen transacties.</p>'}</div></fieldset>`;
}
const kies_=(soort,v)=>{if(F()?.oud===v&&forms.length===1||!mag())return;forms=[];if(soort==='t')kiesT=v;else kiesM=v;teken();$('#zij').scrollTo(0,0);focusForm()};
Object.assign(A,{
  ttkies(v){kies_('t',v)},mtkies(v){kies_('m',v)},
  txkies(v){if(!mag())return;forms=[];kiesX=v;teken();$('#zij').scrollTo(0,0);$('#zij h2')?.focus({preventScroll:true})},
  ttnieuw(){if(!mag())return;forms=[];const y=ttTypen().find(z=>z.k===tt);open('bedreiging',null);if(y)ttPlaats(F().dr,y);teken();focusForm()},
  mtnieuw(){if(!mag())return;forms=[];open('maatregel',null);teken();focusForm()},
  txnieuw(){if(!mag())return;forms=[];const y=ttTypen().find(z=>z.k===kiesX);open('bedreiging',null);ttPlaats(F().dr,y);teken();focusForm()},
  ttopen(v){if(!mag())return;forms=[];open('bedreiging',v);teken();focusForm()},
  mtopen(v){if(!mag())return;forms=[];open('maatregel',v);teken();focusForm()},
  txnieuwe(){if(!mag())return;forms=[];open('element',null,{y:'datastroom'});teken();focusForm()},
  txmnieuw(){if(!mag())return;forms=[];const y=ttTypen().find(z=>z.k===kiesX);open('maatregel',null,{el:y.fs.map(f=>f.id)});teken();focusForm()},
  txmweg(v){const y=ttTypen().find(z=>z.k===kiesX);doe(`${v} staat niet meer bij ${y.k}.`,()=>{const m=pak(v);m.el=(m.el||[]).filter(e=>!y.ids.has(e))});teken()},
  txweg(v){const y=ttTypen().find(z=>z.k===kiesX);doe(`${v} staat niet meer bij ${y.k}.`,()=>{const t=pak(v);y.fs.forEach(f=>{if(t.el.includes(f.id))plekZet(t,'/',f.id,false)})});teken()},
  subw(v,b){open(typeVan(v),v,{},{voor:b.dataset.n});teken();focusForm()},
  ttfocus(v){const ja=(db.focus||[]).includes(v);doe(ja?'Niet meer aan de beurt.':'Staat nu bij Nu aan de beurt.',()=>{db.focus=ja?db.focus.filter(k=>k!==v):[...(db.focus||[]),v]});teken();$('[data-a=ttfocus]')?.focus()},
  lijstuit(){sluitMenu();return lijstUit()},lijstin(){sluitMenu();return lijstIn()}
});
document.addEventListener('input',e=>{if(e.target.id!=='zoekt')return;const v=e.target.value;if(scherm==='maatregelen')zoekM=v;else if(scherm==='transacties')zoekX=v;else zoekT=v;ttVervers()});
document.addEventListener('change',e=>{const x=e.target;
  if(x.id==='ttfil'){tt=x.value;teken();$('#ttfil').focus();return}
  if(x.id==='txmkop'&&x.value){const y=ttTypen().find(z=>z.k===kiesX),v=x.value;doe(`${v} staat nu bij ${y.k}.`,()=>{const m=pak(v);m.el=[...new Set([...(m.el||[]),...y.ids])]});teken();$('#txmkop')?.focus();return}
  if(x.dataset.mtk&&F()){const y=ttTypen().find(z=>z.k===x.dataset.mtk),d=F().dr;d.el=x.checked?[...new Set([...d.el,...y.ids])]:d.el.filter(e=>!y.ids.has(e));F().vuil=true;tekenZij();[...document.querySelectorAll('[data-mtk]')].find(z=>z.dataset.mtk===y.k)?.focus({preventScroll:true});return}
  if(x.id==='txkop'&&x.value){const y=ttTypen().find(z=>z.k===kiesX),v=x.value;doe(`${v} staat nu bij ${y.k}.`,()=>ttPlaats(pak(v),y));teken();$('#txkop')?.focus();return}
  if(!x.dataset.ttk||!F())return;F().txOpen=true;const y=ttTypen().find(z=>z.k===x.dataset.ttk),d=F().dr;
  if(x.checked)ttPlaats(d,y);else y.fs.forEach(f=>{if(d.el.includes(f.id))plekZet(d,'/',f.id,false)});
  F().vuil=true;tekenZij();[...document.querySelectorAll('[data-ttk]')].find(z=>z.dataset.ttk===y.k)?.focus({preventScroll:true})});

/* --- Lijst voor een spreadsheet --- */
const LIJST={kop:['Transactie','Nr bedreiging','Wat overkomt de bronhouder?','Nr maatregel','Wat helpt ertegen?'],rijen:5000};
/* een cel die begint met = + - of @ wordt in een spreadsheet een formule */
const celUit=s=>{s=String(s||'').replace(/\r\n?/g,'\n');if(/^\s*[=+\-@]/.test(s))s="'"+s;return /[\t\n"]/.test(s)?`"${s.replace(/"/g,'""')}"`:s};
const celIn=s=>s.replace(/\r\n?/g,'\n').trim().replace(/^'(?=\s*[=+\-@])/,'');
function lijstTekst(alles){
  const L=ttTypen(),fo=db.focus||[],ty=alles?L:fo.map(k=>L.find(y=>y.k===k)).filter(Boolean),r=[LIJST.kop];
  const zet=(n,t)=>{const ms=t?mt(t):[];if(!ms.length)r.push([n,t?.id,t?.t,'','']);ms.forEach(m=>r.push([n,t.id,t.t,m.id,m.t]))};
  ty.forEach(y=>{const ts=ttVan(y);ts.length?ts.forEach(t=>zet(y.n,t)):zet(y.n)});
  if(alles){ttLos().forEach(t=>zet('',t));db.maatregel.filter(m=>!dektAlles(m.id).length).forEach(m=>r.push(['','','',m.id,m.t]))}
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
  const kaal=s=>plat(s).toLowerCase().replace(/[^a-z0-9 ]/g,'').trim(),kop=rs[0].map(kaal),[iS,iT,iTt0,iM,iMt]=LIJST.kop.map(k=>kop.indexOf(kaal(k))),iTt=iTt0<0?kop.indexOf(kaal('Wat overkomt B?')):iTt0;
  if(iS<0||iTt<0)return {fout:'De kopregel ontbreekt of is veranderd. Plak de hele lijst, met de kolommen Transactie en Wat overkomt de bronhouder?.'};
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

document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&'txk' in d.dataset&&d.isConnected&&F()&&F().txOpen!==d.open){F().txOpen=d.open;const h=d.querySelector('summary .h');if(h)h.textContent=' · '+(d.open?'inklappen':'wijzigen')}},true);
