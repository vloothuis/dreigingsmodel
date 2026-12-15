/* Schermen: kaart, bowtie, bedreigingen, pakketten, alles en controle. */
let db=leegModel(),terugL=[],vooruit=[];
let dr=null,raakAan=false,dw='uit',wie='',scherm='kaart',sc,va,stap='',plek=null,bt=null,pk='',pv='vgl',herkomst='kaart',verbind=null,neeL=null,forms=[],heel=false,schaal=1,regT='bedreiging',zoek='',toastT;
const LIJSTEN=['bedreigingen','transacties','maatregelen'];
const typeVan=id=>TYPEN.find(t=>db[t].some(x=>x.id===id));
const pak=id=>{for(const t of TYPEN){const x=perId(db[t]).get(id);if(x&&x.id===id)return x}for(const t of TYPEN){const x=db[t].find(y=>y.id===id);if(x)return x}};
const naam=x=>!x?'':typeVan(x.id)==='bedreiging'?SCH.bedreiging.n(x):tit(x);
const R=(r,id)=>[...(paren(db.rel[r])[0].get(id)||[])], L=(r,id)=>[...(paren(db.rel[r])[1].get(id)||[])];
const mt=t=>L('dekt',t.id).map(pak).filter(Boolean);
/* effect van een maatregel op één bedreiging; leeg: de functie van de maatregel */
const ef=(m,t)=>db.eff?.[m.id+'/'+t.id]?.f||m.f||'';
const varVan=s=>db.variant.filter(v=>R('varSc',v.id).includes(s));
const inBeeld=e=>R('inVar',e.id).includes(va)&&R('inSc',e.id).includes(sc);
const hier=()=>db.element.filter(inBeeld);
let idsM={};
const ids=()=>{const s=[sc,va,db.element,db.element.length,db.rel.inVar,db.rel.inVar.length,db.rel.inSc,db.rel.inSc.length];if(!idsM.s||s.some((x,i)=>x!==idsM.s[i]))idsM={s,v:new Set(hier().map(e=>e.id))};return idsM.v};
const past=(t,I=ids())=>t.sc.includes(sc)&&t.va.includes(va)&&t.el.some(e=>I.has(e));
const ingedeeld=t=>t.el.some(e=>pak(e)&&R('inVar',e).some(v=>t.va.includes(v))&&R('inSc',e).some(s=>t.sc.includes(s)));
const alleStromen=()=>{const I=ids();return hier().filter(e=>stroomJa(e)&&I.has(R('van',e.id)[0])&&I.has(R('naar',e.id)[0]))};
const stappen=()=>[...new Set(alleStromen().map(f=>f.stap).filter(Boolean))];
const stromen=()=>alleStromen().filter(f=>!stap||f.stap===stap);
const knopen=()=>stap?[...new Set(stromen().flatMap(f=>[R('van',f.id)[0],R('naar',f.id)[0]]))].map(pak):hier().filter(stroomNee);
const op=id=>db.bedreiging.filter(t=>past(t)&&t.el.includes(id));
const afgewogen=(e,l)=>(e.b||'').includes(`Geen ${STRIDE[l].n}:`);
const openL=e=>e.y?[...PER_TYPE[e.y]].filter(l=>!db.bedreiging.some(t=>t.c===l&&t.el.includes(e.id))&&!afgewogen(e,l)):[];

/* --- Wijzigen --- */
function toast(m){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span><button class="link" data-a="undo">Maak ongedaan</button>`;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,6000)}
function doe(tekst,fn){const oud=JSON.stringify(db);fn();terugL.push(oud);if(terugL.length>100)terugL.shift();vooruit=[];herstelKeuze();naWijziging();toast(tekst)}
function stapTerug(a,b){if(!a.length)return;b.push(JSON.stringify(db));db=JSON.parse(a.pop());forms=[];$('#toast').hidden=true;herstelKeuze();naWijziging();teken()}
const herDr=n=>{dr=n(dr)};
function herstelKeuze(){
  if(!db.scenario.some(s=>s.id===sc))sc=db.scenario[0]?.id;
  const vs=varVan(sc);if(!vs.some(v=>v.id===va))va=vs[0]?.id;
  if(stap&&!stappen().includes(stap))stap='';
  if(plek&&!ids().has(plek))plek=null;
  if(bt&&!db.bedreiging.some(t=>t.id===bt))bt=null;
  if(dr&&!db.bedreiging.some(t=>t.id===dr))dr=null;
}
function vervang(oud,nw){ /* nw leeg: verwijder de verwijzing */
  RELS.forEach(r=>db.rel[r]=nw?db.rel[r].map(p=>p.map(x=>x===oud?nw:x)):db.rel[r].filter(p=>!p.includes(oud)));
  const lijst=a=>nw?a.map(x=>x===oud?nw:x):a.filter(x=>x!==oud);
  db.bedreiging.forEach(t=>['el','sc','va','gr','door'].forEach(k=>t[k]=lijst(t[k]||[])));
  db.pakket.forEach(p=>p.va=lijst(p.va||[]));db.maatregel.forEach(m=>{if(m.el)m.el=lijst(m.el)});db.variant.forEach(v=>{if(v.po)v.po=lijst(v.po)});
  db.rest=Object.fromEntries(Object.entries(db.rest).filter(([k])=>nw||!k.split('/').includes(oud)).map(([k,v])=>[k.split('/').map(x=>x===oud?nw:x).join('/'),{...v,sig:nw?(v.sig||[]).map(x=>x===oud?nw:x).sort():v.sig}]));
  db.maatregel.forEach(m=>['dep','tv'].forEach(k=>{if(m[k]===oud)m[k]=nw||''}));
  db.eff=Object.fromEntries(Object.entries(db.eff||{}).filter(([k])=>nw||!k.split('/').includes(oud)).map(([k,v])=>[k.split('/').map(x=>x===oud?nw:x).join('/'),v]));
  db.bs=Object.fromEntries(Object.entries(db.bs).filter(([k])=>nw||!k.split('/').includes(oud)).map(([k,v])=>[k.split('/').map(x=>x===oud?nw:x).join('/'),v]));
}
const aanhang=id=>db.element.filter(e=>stroomJa(e)&&(R('van',e.id)[0]===id||R('naar',e.id)[0]===id));
function gevolgenVanWeg(id){
  const s=aanhang(id),weg=[id,...s.map(x=>x.id)];
  const n=RELS.reduce((a,r)=>a+db.rel[r].filter(p=>p.some(x=>weg.includes(x))).length,0)+db.bedreiging.reduce((a,t)=>a+['el','sc','va','gr','door'].reduce((b,k)=>b+(t[k]||[]).filter(x=>weg.includes(x)).length,0),0)+db.pakket.reduce((a,p)=>a+(p.va||[]).filter(x=>weg.includes(x)).length,0)+db.maatregel.filter(m=>m.dep===id||m.tv===id).length+[...Object.keys(db.bs),...Object.keys(db.rest)].filter(k=>k.split('/').includes(id)).length;
  return (s.length?`Ook ${s.length>1?`deze ${s.length} stromen verdwijnen`:'deze stroom verdwijnt'}: ${s.map(x=>x.id).join(', ')}. `:'')+(n?`${n} ${n>1?'koppelingen verdwijnen':'koppeling verdwijnt'} ook.`:'Er zijn geen koppelingen.');
}
function verwijder(id){const t=typeVan(id);doe(`${id} is verwijderd.`,()=>{[...aanhang(id).map(x=>x.id),id].forEach(x=>{vervang(x,null);const y=typeVan(x);db[y]=db[y].filter(z=>z.id!==x)})})}
function schuif(type,id,r,groep){const l=db[type],g=groep||l,i=g.findIndex(x=>x.id===id),j=i+r;if(j<0||j>=g.length)return;const a=l.indexOf(g[i]),b=l.indexOf(g[j]);doe('De volgorde is gewijzigd.',()=>{[l[a],l[b]]=[l[b],l[a]]})}

/* --- Formulieren --- */
function volgendId(type,dr){
  const p=type==='element'?(dr&&stroomJa(dr)?'F':'E'):SCH[type].p,re=new RegExp('^'+p.replace(/-$/,'')+'(-?)(\\d+)$');
  const l=db[type].map(x=>x.id.match(re)).filter(Boolean);
  if(!l.length)return p.replace(/-$/,'')+(type==='premortem'?'-001':['scenario','variant','element','grens','partij'].includes(type)?'1':'01');
  const eigen=type==='element'||type==='grens'?l.filter(m=>inVarNu(m[0])):l,b=(eigen.length?eigen:l).at(-1);
  let n=Math.max(...l.map(m=>+m[2]))+1;return p.replace(/-$/,'')+b[1]+String(n).padStart(b[2].length,'0');
}
const inVarNu=id=>R('inVar',id).includes(va);
function open(type,id,pre={},opt={}){
  const bron=id?pak(id):{},dr=JSON.parse(JSON.stringify(bron));
  velden(type).forEach(f=>{
    if(f.k==='rel')dr[f.n]=id?(f.uit?R(f.n,id):L(f.n,id)):[];
    if((f.k==='codes'||f.k==='multi')&&!dr[f.n])dr[f.n]=[];
    if(f.k==='bs'){dr.bs={};if(id)db.context.forEach(c=>{const b=db.bs[id+'/'+c.id];if(b)dr.bs[c.id]={...b}})}
  });
  if(type==='bedreiging'||type==='maatregel'){const sl=x=>type==='bedreiging'?x+'/'+id:id+'/'+x;dr.eff={};if(id)dr.dekt.forEach(x=>{const f=db.eff?.[sl(x)]?.f;if(f)dr.eff[x]=f})}
  Object.assign(dr,pre);if(!id)dr.id=volgendId(type,dr);
  forms.push({fid:++fidT,type,oud:id||null,dr,vuil:false,fout:{},weg:false,...opt});
}
const F=()=>forms.at(-1);
function mag(){const f=forms.find(x=>x.vuil);if(!f)return true;F().stop=true;tekenZij();$('#zij')?.scrollTo(0,0);return false}
const kies=(f,dr)=>[].concat(f.ref).flatMap(t=>db[t]).filter(x=>(!f.fil||f.fil(x))&&x.id!==F().oud);
/* Waar kan dit gebeuren? Alle transacties per uitwisseling, met een vinkje. Variant, scenario en grens volgen uit de keuze. */
const isPlek=(dr,s,v,e)=>dr.el.includes(e)&&dr.va.includes(v)&&dr.sc.includes(s);
const zelfVan=dr=>e=>dr.door.some(d=>d===e||R('bijPa',e)[0]===d);
function plekVeld(dr,fout){
  const f=F(),zelf=zelfVan(dr),oud=[...document.querySelectorAll(`#form details.pk[data-fid="${f.fid}"]`)];if(oud.length)f.pkOpen=new Set(oud.filter(d=>d.open).map(d=>d.dataset.k));
  const L=db.scenario.flatMap(s=>varVan(s.id).map(v=>in_(s.id,v.id,()=>({s,v,k:s.id+'/'+v.id,fs:alleStromen(),ks:hier().filter(stroomNee)})))).filter(u=>u.ks.length);
  L.forEach(u=>{u.n=[...u.fs,...u.ks].filter(e=>isPlek(dr,u.s.id,u.v.id,e.id)).length;u.mee=u.ks.some(e=>zelf(e.id))});
  if(!f.pkOpen)f.pkOpen=new Set(L.filter(u=>u.n||(dr.door.length?u.mee:u.v.id===va)).slice(0,dr.door.length?3:99).map(u=>u.k));
  const los=dr.el.filter(e=>!L.some(u=>[...u.fs,...u.ks].some(x=>isPlek(dr,u.s.id,u.v.id,x.id)&&x.id===e)));
  const vink=(u,e,nr)=>`<label class="vink ${zelf(e.id)||nr&&eind(e).some(zelf)?'zelf':''}"><input type="checkbox" data-plek="${esc(e.id)}" data-pk="${esc(u.k)}" ${isPlek(dr,u.s.id,u.v.id,e.id)?'checked':''}><span>${nr?`<i>${nr}</i>`:''}<b>${esc(e.id)}</b> ${esc(tit(e))}${nr?`<small>${esc(pak(eind(e)[0]).t)} naar ${esc(pak(eind(e)[1]).t)}</small>`:''}</span></label>`;
  return `<fieldset class="pkv"><legend>Waar kan dit gebeuren?</legend>${iKnop('bedreiging','el','Waar kan dit gebeuren?')}<p class="h">${esc(hulp('bedreiging','el'))}</p>
  ${los.length?`<div class="chips">${los.map(x=>`<div class="chip kwijt"><span><b>${esc(x)}</b> ${pak(x)?'hoort niet bij een gekozen variant':'bestaat niet'}</span><button type="button" class="link" data-a="chipweg" data-n="el" data-v="${esc(x)}" aria-label="${esc(x)} weghalen">Weg</button></div>`).join('')}</div>`:''}
  ${L.map(u=>`<details class="pk" data-fid="${f.fid}" data-k="${esc(u.k)}" ${f.pkOpen.has(u.k)?'open':''}><summary><span>${esc(u.v.t)}<small>${esc(u.s.t)}</small></span><em>${u.n?u.n+' gekozen':u.mee?'doet mee':''}</em></summary>${u.fs.map((e,i)=>vink(u,e,i+1)).join('')}<p class="h">Systemen en personen</p>${u.ks.map(e=>vink(u,e)).join('')}</details>`).join('')||'<p class="h">Teken eerst een uitwisseling op de kaart.</p>'}${dr.door.length?'<p class="h">Vet gerand: hier doet de gekozen partij of persoon zelf mee.</p>':''}</fieldset>`;
}
function plekZet(dr,k,e,aan){
  const [s,v]=k.split('/'),over=x=>R('over',x),bij=(l,x)=>{if(!l.includes(x))l.push(x)};
  if(aan){bij(dr.el,e);bij(dr.va,v);bij(dr.sc,s);over(e).forEach(g=>bij(dr.gr,g));return}
  dr.el=dr.el.filter(x=>x!==e);const weg=(r,l)=>l.filter(x=>!R(r,e).includes(x)||dr.el.some(y=>R(r,y).includes(x)));
  dr.va=weg('inVar',dr.va);dr.sc=weg('inSc',dr.sc);dr.gr=weg('over',dr.gr);
}
let fidT=0;
function veldHtml(f,dr,fo){
  if(F().type==='maatregel'&&f.n==='el'&&LIJSTEN.includes(scherm))return mtTxVeld(dr);
  if(F().type==='bedreiging'&&f.n==='el')return LIJSTEN.includes(scherm)?ttVeld(dr):plekVeld(dr);
  if(f.n==='dekt'&&LIJSTEN.includes(scherm))return F().type==='bedreiging'?maatVeld(dr):dreigVeld(dr);
  const id='f_'+f.n,v=dr[f.n]??'',mis=fo[f.n]?'mis':'',hk=hulp(F().type,f.n)||f.h||'',H=hk?`<p class="h" id="${id}_h">${esc(hk)}</p>`:'',I=iKnop(F().type,f.n,f.l),E=fo[f.n]?`<p class="fout" id="${id}_e">${fo[f.n]}</p>`:'';
  const at=`id="${id}" data-f="${f.n}" class="${mis}" ${fo[f.n]?`aria-invalid="true" aria-describedby="${id}_e"`:hk?`aria-describedby="${id}_h"`:''}`;
  const lab=`<div class="nl"><label class="n" for="${id}">${f.l}</label>${I}</div>${H}`;
  const opt=(l,leeg)=>`<option value="">${leeg}</option>${l.map(x=>`<option value="${esc(x.id)}">${esc(x.id)} ${esc(kort(naam(x)))}</option>`).join('')}`;
  const nieuw=t=>f.vast?'':`<button type="button" class="knop klein" data-a="sub" data-v="${t}" data-n="${f.n}">Nieuw</button>`;
  let c='';
  if(f.k==='text')c=`${lab}<input type="text" ${at} value="${esc(v)}">`;
  else if(f.k==='num')c=`${lab}<input type="number" min="0" ${at} value="${esc(v)}">`;
  else if(f.k==='stap')c=`${lab}<input type="text" list="stl" ${at} value="${esc(v)}"><datalist id="stl">${stappen().map(s=>`<option value="${esc(s)}">`).join('')}</datalist>`;
  else if(f.k==='area')c=`${lab}<textarea ${at}>${esc(v)}</textarea>`;
  else if(f.k==='enum'){let o=Object.entries(f.o);if(f.n==='y'&&F().oud)o=o.filter(([k])=>(k==='datastroom')===stroomJa(dr));c=`${lab}<select ${at}><option value="">Nog invullen</option>${o.map(([k,l])=>`<option value="${k}" ${v===k?'selected':''}>${l}</option>`).join('')}</select>`}
  else if(f.k==='multi')return `<fieldset><legend>${f.l}</legend>${I}${H}<div class="toggles">${Object.entries(f.o).map(([k,l])=>`<button type="button" class="knop klein" data-a="tog" data-n="${f.n}" data-v="${k}" aria-pressed="${v.includes(k)}">${l}</button>`).join('')}</div></fieldset>`;
  else if(f.k==='ref')c=`${lab}<select ${at}><option value="">Geen</option>${kies(f,dr).map(x=>`<option value="${esc(x.id)}" ${v===x.id?'selected':''}>${esc(x.id)} ${esc(kort(naam(x)))}</option>`).join('')}</select>`;
  else if((f.k==='rel'||f.k==='codes')&&f.max===1)c=`${lab}<div class="selnew"><select ${at}><option value="">Nog kiezen</option>${kies(f,dr).map(x=>`<option value="${esc(x.id)}" ${v[0]===x.id?'selected':''}>${esc(x.id)} ${esc(kort(naam(x)))}</option>`).join('')}</select>${nieuw([].concat(f.ref)[0])}</div>`;
  else if(f.k==='rel'||f.k==='codes'){const rest=kies(f,dr).filter(x=>!v.includes(x.id));
    c=`${lab}${v.length?`<div class="chips">${v.map(x=>{const y=pak(x);return `<div class="chip ${y?'':'kwijt'}"><span><b>${esc(x)}</b> ${y?esc(kort(naam(y))):'bestaat niet'}</span><button type="button" class="link" data-a="chipweg" data-n="${f.n}" data-v="${esc(x)}" aria-label="${esc(x)} weghalen">Weg</button></div>`}).join('')}</div>`:''}<div class="selnew"><select ${at} data-add="1">${opt(rest,rest.length?'Koppel …':'Niets meer om te koppelen')}</select>${[].concat(f.ref).map(nieuw)[0]}</div>`}
  else if(f.k==='bs')return `<fieldset><legend>${f.l}</legend>${I}${H}${db.context.length?db.context.map(x=>{const b=v[x.id]||{};return `<div class="bsr"><span>${esc(x.t)}</span><select data-bs="${esc(x.id)}" aria-label="Status in ${esc(x.t)}"><option value="">Onbekend</option>${Object.entries(STATUS).map(([k,l])=>`<option value="${k}" ${b.s===k?'selected':''}>${l}</option>`).join('')}</select>${b.s?`<input type="text" data-bst="${esc(x.id)}" aria-label="Toelichting voor ${esc(x.t)}" placeholder="Toelichting" value="${esc(b.t||'')}">`:''}</div>`}).join(''):'<p class="h">Er zijn nog geen contexten.</p>'}</fieldset>`;
  return `<div class="v">${c}${E}</div>`;
}
function formHtml(){
  const f=F(),s=SCH[f.type],nw=!f.oud,eerst=!LIJSTEN.includes(scherm)?[]:f.type==='bedreiging'?['t','k','el','dekt']:f.type==='maatregel'?['t','f','x','el','dekt','bevat']:stroomJa(f.dr)?['code','t','van','naar','inVar','inSc']:[];
  let fs=velden(f.type).filter(x=>(!x.als||x.als(f.dr))&&!(x.n==='y'&&stroomJa(f.dr))&&!(f.type==='bedreiging'&&['sc','va','gr'].includes(x.n)));/* een stroom is altijd een datastroom; scenario, variant en grens van een bedreiging volgen uit de transacties */if(eerst.length)fs=[...eerst.map(n=>fs.find(x=>x.n===n)),...fs.filter(x=>!eerst.includes(x.n))];
  const soort=f.type==='element'?(stroomJa(f.dr)?(scherm==='transacties'?'transactie':'stroom'):mens(f.dr)?'persoon':'systeem'):s.l.toLowerCase();
  const nieuwW=/^(scenario|systeem|verhaal|gevolg|pakket)$/.test(soort)?'Nieuw':'Nieuwe';
  let h=`<form id="form" novalidate>${forms.length>1?`<p class="sub" style="margin:0 0 8px">Hoort bij ${esc(forms.at(-2).dr.id)}. Na bewaren ga je daar verder.</p>`:''}<h2>${nw?`${nieuwW} ${soort}`:`${esc(f.oud)} wijzigen`}</h2>`;
  const ver=f.type==='bedreiging'&&eerst.length&&!nw&&ttVerschil(pak(f.oud));if(ver)h+=`<p class="melding" style="margin:12px 0 0">${esc(ver)}</p>`;
  if(f.stop)h+=`<p class="melding" role="alert" style="margin:12px 0 0">Je hebt wijzigingen die nog niet bewaard zijn. Bewaar ze of annuleer.</p>`;
  if(f.type==='gevolg')h+=`<p class="melding" style="margin:12px 0 0">De gevolgen zijn een gesloten lijst. Alleen de expertgroep besluit over een wijziging.<br><label style="display:flex;gap:9px;margin-top:6px;font-weight:600"><input type="checkbox" data-f="akk" ${f.dr.akk?'checked':''}> De expertgroep heeft dit besloten</label>${f.fout.akk?`<span class="fout">${f.fout.akk}</span>`:''}</p>`;
  let half=[];const spoel=()=>{if(half.length){h+=`<div class="twee">${half.join('')}</div>`;half=[]}};
  const kaartV=stroomJa(f.dr)&&scherm==='transacties',volgt=kaartV?['over','stap']:[];let vg='';
  fs.forEach(x=>{const c=veldHtml(x,f.dr,f.fout);if(volgt.includes(x.n)){vg+=c;if(x.n!==volgt.at(-1))return;spoel();h+=kaartV?`<details class="volgt"><summary>Voor de kaart: grens en stap</summary><p class="h">Een stap groepeert stromen op de kaart, bijvoorbeeld een verzoek en het antwoord. Mag leeg blijven.</p>${vg}</details>`:`<details class="volgt"><summary>Scenario, variant en grens</summary><p class="h">Deze volgen uit de plekken hierboven. Meestal hoef je hier niets te wijzigen.</p>${vg}</details>`;return}if(x.half)half.push(c);else{spoel();h+=c}});spoel();
  h+=veldHtml({n:'id',l:'ID',k:'text',h:nw?'':'Een nieuwe ID wijzigt ook alle verwijzingen.'},f.dr,f.fout);
  if(f.type==='partij'&&!nw&&scherm==='kaart'&&!bt&&volgorde().pas.includes(f.oud))h+=`<div class="v"><span class="n" style="font-weight:700">Plaats op de kaart</span><p class="h">Geldt alleen voor deze variant.</p><div class="rijtje" style="margin-top:4px"><button type="button" class="knop klein" data-a="schuifpa" data-v="-1">Naar links</button><button type="button" class="knop klein" data-a="schuifpa" data-v="1">Naar rechts</button>${pak(va)?.po?'<button type="button" class="knop klein" data-a="autopa">Automatisch</button>':''}</div></div>`;
  if(f.weg)h+=`<div class="melding" style="margin:20px 0 0"><b>${esc(f.oud)} verwijderen?</b> ${esc(gevolgenVanWeg(f.oud))}<div class="rijtje"><button type="button" class="knop weg" data-a="wegja">Verwijder</button><button type="button" class="knop" data-a="wegnee">Toch niet</button></div></div>`;
  return h+`<div class="voet"><button class="knop hoofd">Bewaar</button><button type="button" class="knop" data-a="annuleer">Annuleer</button>${nw||f.weg?'':'<button type="button" class="knop weg" data-a="wegvraag">Verwijder</button>'}</div></form>`;
}
function bewaar(){
  const f=F(),s=SCH[f.type],dr=f.dr,fo={};
  const fs=velden(f.type).filter(x=>!x.als||x.als(dr));
  fs.forEach(x=>{const v=dr[x.n];if(x.r&&!(Array.isArray(v)?v.length:String(v||'').trim()))fo[x.n]=['enum','rel','codes'].includes(x.k)?`Kies: ${x.l.toLowerCase()}.`:'Vul dit in.'});
  dr.id=String(dr.id||'').trim();const p=f.type==='element'?(stroomJa(dr)?'F':'E'):s.p;
  if(!new RegExp('^'+p+'[A-Za-z0-9-]*$').test(dr.id)||dr.id===p)fo.id=`Begin met ${p} en gebruik daarna letters, cijfers of streepjes.`;
  else if(dr.id!==f.oud&&typeVan(dr.id))fo.id=`${dr.id} bestaat al.`;
  if(stroomJa(dr)&&dr.van[0]&&dr.van[0]===dr.naar[0])fo.naar='Kies een ander systeem dan bij Van.';
  if(stroomJa(dr)&&!dr.van[0]!==!dr.naar[0])fo[dr.van[0]?'naar':'van']='Vul Van en Naar allebei in, of laat ze allebei leeg.';
  if(f.type==='gevolg'&&!dr.akk)fo.akk='Bevestig eerst dat de expertgroep dit heeft besloten.';
  f.fout=fo;if(Object.keys(fo).length){f.stop=false;tekenZij();($('.mis')||$('#zij')).focus?.();return}
  doe(`${dr.id} is bewaard.`,()=>{
    if(f.oud&&f.oud!==dr.id){vervang(f.oud,dr.id);pak(f.oud).id=dr.id;const n=x=>x===f.oud?dr.id:x;plek=n(plek);bt=n(bt);herDr(n);sc=n(sc);va=n(va);pk=n(pk)}
    const x=f.oud?db[f.type].find(y=>y.id===dr.id):(db[f.type].push({id:dr.id}),db[f.type].at(-1));
    velden(f.type).forEach(v=>{
      if(v.k==='rel'){const val=v.als&&!v.als(dr)?[]:dr[v.n];const oud=db.rel[v.n],i=v.uit?0:1;db.rel[v.n]=[...oud.filter(q=>q[i]!==dr.id||val.includes(q[1-i])),...val.filter(y=>!oud.some(q=>q[i]===dr.id&&q[1-i]===y)).map(y=>v.uit?[dr.id,y]:[y,dr.id])];
        const ander=velden([].concat(v.ref)[0]).find(z=>z.k==='rel'&&z.n===v.n&&z.max===1);if(ander&&!v.uit)db.rel[v.n]=db.rel[v.n].filter(q=>q[1]===dr.id||!val.includes(q[0]))}
      else if(v.k==='bs'){db.context.forEach(c=>{const k=dr.id+'/'+c.id,b=dr.bs[c.id];b?.s?db.bs[k]={s:b.s,t:b.t||''}:delete db.bs[k]})}
      else x[v.n]=typeof dr[v.n]==='string'?dr[v.n].trim():dr[v.n];
    });
    if(dr.eff){db.eff=db.eff||{};const sl=x=>f.type==='bedreiging'?x+'/'+dr.id:dr.id+'/'+x,uit=f.type==='bedreiging'?1:0;Object.keys(db.eff).filter(k=>k.split('/')[uit]===dr.id).forEach(k=>delete db.eff[k]);dr.dekt.forEach(x=>{if(dr.eff[x])db.eff[sl(x)]={f:dr.eff[x]}})}
    if(f.type==='pakket'&&x.gekozen)db.pakket.forEach(q=>{if(q!==x&&q.gekozen&&q.va[0]===x.va[0])q.gekozen=false});
    if(stroomJa(x)){db.bedreiging.filter(t=>t.el.includes(x.id)).forEach(t=>R('inVar',x.id).forEach(v=>R('inSc',x.id).filter(s=>R('varSc',v).includes(s)).forEach(s=>plekZet(t,s+'/'+v,x.id,true))))}
    if(stroomJa(x))[dr.van[0],dr.naar[0]].filter(Boolean).forEach(e=>['inVar','inSc'].forEach(r=>dr[r].forEach(w=>{if(!R(r,e).includes(w))db.rel[r].push([e,w])})));
  });
  const ouder=forms.at(-2);forms.pop();
  if(ouder){const v=velden(ouder.type).find(z=>z.n===f.voor);if(f.voor==='el'&&ouder.type==='bedreiging'){const y=ttTypen().find(z=>z.ids.has(dr.id));if(y)ttPlaats(ouder.dr,y);ouder.vuil=true}else if(v.max===1){ouder.dr[f.voor]=[dr.id];ouder.vuil=true}else if(!ouder.dr[f.voor].includes(dr.id)){ouder.dr[f.voor].push(dr.id);ouder.vuil=true}}
  else if(f.type==='bedreiging')kiesT=dr.id;else if(f.type==='maatregel')kiesM=dr.id;else if(stroomJa(dr)&&scherm==='transacties')kiesX=(dr.code||dr.t).trim();
  if(ouder?.dr.eff&&dr.eff&&dr.eff[ouder.dr.id])ouder.dr.eff[dr.id]=dr.eff[ouder.dr.id];
  else if(!f.oud&&scherm==='kaart'){
    if(f.type==='scenario'){sc=dr.id;va=null;plek=null;stap='';bt=null}
    if(f.type==='variant'&&dr.varSc.includes(sc)){va=dr.id;plek=null;stap=''}
    if(f.type==='element'&&!bt){if(stap&&dr.stap!==stap)stap='';plek=dr.id}
  }
  herstelKeuze();teken();if(F())focusForm();
}
const focusForm=()=>{const x=$('#form input[type=text],#form textarea');x?.focus({preventScroll:true});$('#zij')?.scrollTo(0,0)};

/* --- Kaart --- */
const vbT=x=>x.vb?'<em class="vb">voorbeeld</em>':'';
const IC={los:'<svg viewBox="0 0 14 14"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',ok:'<svg viewBox="0 0 14 14"><circle cx="7" cy="7" r="6" fill="currentColor"/></svg>'};
const status=t=>{const n=mk(t).length;return `<span class="st ${n?'':'los'}">${n?IC.ok:IC.los}${n?n+(n>1?' maatregelen':' maatregel'):'Geen maatregel'}</span>`};
function wrap(s,n){const r=[];let l='';s.split(' ').forEach(w=>{if((l+' '+w).trim().length>n&&l){r.push(l);l=w}else l=(l+' '+w).trim()});r.push(l);return r}
const knip=(s,n)=>s.length>n?s.slice(0,n-1).trim()+'…':s;
/* Indeling: één rij per stroom; een systeem is een blok van zijn eerste tot zijn laatste stroom.
   De volgorde van partijen en kolommen is die met de minste stromen die langs een ander systeem of door het gebied van een andere partij moeten.
   De indeling komt van de hele variant, zodat de kaart niet verspringt als je één stap bekijkt. */
const eind=f=>[R('van',f.id)[0],R('naar',f.id)[0]],paVan=k=>{const p=R('bijPa',k.id)[0];return pak(p)?p:''};
const nrVan=id=>alleStromen().findIndex(f=>f.id===id)+1;
/* kijk je vanuit een bedreiging, dan krijgen de plekken die zij raakt nadruk en de rest wordt licht */
const nadruk=id=>scherm!=='dreiging'||!dr?'':pak(dr).el.includes(id)?'raak':'dof';
const bereik=(fs,ks)=>{const s={};ks.forEach(k=>{const r=fs.map((f,i)=>eind(f).includes(k.id)?i:-1).filter(i=>i>=0);if(r.length)s[k.id]=[r[0],r.at(-1)]});return s};
function perms(a){if(a.length<2)return [a];return a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]))}
const wissels=a=>a.length<=5?perms(a):a.length>12?a.slice(1).map((_,i)=>{const b=[...a];[b[i],b[i+1]]=[b[i+1],b[i]];return b}):[a,...a.flatMap((_,i)=>a.slice(i+1).map((_,j)=>{const b=[...a];[b[i],b[i+1+j]]=[b[i+1+j],b[i]];return b}))];
function volgorde(){
  const fs=alleStromen(),ks=hier().filter(stroomNee),span=bereik(fs,ks),fe=fs.map(eind),buur=(a,b)=>fe.some(([v,n])=>v===a&&n===b||v===b&&n===a);
  const vast=(pak(va)?.po||[]),ids=[...db.partij.map(p=>p.id),''].filter(p=>ks.some(k=>paVan(k)===p));
  let pas=vast.length?[...vast.filter(p=>ids.includes(p)),...ids.filter(p=>!vast.includes(p))]:ids;
  const groep={};ids.forEach(p=>{const c=[];ks.filter(k=>paVan(k)===p).sort((a,b)=>(span[a.id]?.[0]??999)-(span[b.id]?.[0]??999)).forEach(k=>{const r=span[k.id],q=r&&c.find(q=>q.every(m=>span[m.id]&&!buur(k.id,m.id)&&(span[m.id][1]<r[0]||span[m.id][0]>r[1])));q?q.push(k):c.push([k])});groep[p]=c});
  const prijs=(pas,g)=>{const K={},C=pas.flatMap(p=>g[p]),P=pas.flatMap((p,i)=>g[p].map(()=>i));C.forEach((q,i)=>q.forEach(k=>K[k.id]=i));let n=0;fe.forEach(([v,w],r)=>{const a=Math.min(K[v],K[w]),b=Math.max(K[v],K[w]);n+=b-a+3*Math.max(0,P[b]-P[a]-1);for(let i=a+1;i<b;i++)if(C[i].some(k=>span[k.id]&&span[k.id][0]<=r&&span[k.id][1]>=r))n+=6});return n};
  let best=prijs(pas,groep);
  for(let ronde=0;ronde<3;ronde++){const voor=best;
    if(!vast.length)for(const p of wissels(pas)){const n=prijs(p,groep);if(n<best){best=n;pas=p}}
    for(const p of pas)for(const c of wissels(groep[p])){const n=prijs(pas,{...groep,[p]:c});if(n<best){best=n;groep[p]=c}}
    if(best===voor)break}
  /* bronhouder B staat altijd rechts, zodat je varianten kunt vergelijken */
  const bi=pas.findIndex(p=>pak(p)?.soort==='bronhouder');
  if(!vast.length&&bi>=0&&bi<(pas.length-1)/2){pas=[...pas].reverse();pas.forEach(p=>groep[p]=[...groep[p]].reverse())}
  return {pas,groep};
}
const KLEUR={bronhouder:0,raadpleger:1,voorziening:2,leverancier:3};
const breed=(s,per=8.3)=>s.length*per;
function indeling(){
  const fs=stromen(),ks=knopen(),span=bereik(fs,ks),{pas:pp,groep}=volgorde(),kol=[],pas=[];let rijen=fs.length;
  pp.forEach(p=>{const c=groep[p].map(q=>q.filter(k=>ks.includes(k))).filter(q=>q.length);if(c.length){pas.push(p);c.forEach(q=>kol.push({pi:pas.length-1,q}))}});
  ks.forEach(k=>{if(!span[k.id]){const c=kol.find(c=>c.q.includes(k)),n=c.q.filter(m=>m!==k&&span[m.id]).map(m=>span[m.id][1]);const r=Math.max(fs.length?fs.length:0,...n.map(x=>x+1));span[k.id]=[r,r];rijen=Math.max(rijen,r+1)}});
  const K={};kol.forEach((c,i)=>c.q.forEach(k=>K[k.id]=i));
  /* een blok wordt onderbroken waar een stroom langs moet */
  const deel={};ks.forEach(k=>{const [a,b]=span[k.id],i=K[k.id],d=[];let nu=null;
    for(let r=a;r<=b;r++){const f=fs[r],e=f&&eind(f);if(!f||e.includes(k.id)){if(nu)nu[1]=r;else d.push(nu=[r,r])}else{const x=K[e[0]],y=K[e[1]];if(Math.min(x,y)<i&&Math.max(x,y)>i)nu=null}}
    deel[k.id]=d});
  return {fs,ks,span,kol,pas,K,deel,rijen:Math.max(rijen,1)};
}
const pilTekst=id=>{const ts=op(id);if(!ts.length)return'';const z=ts.filter(t=>!mk(t).length).length;return z?(ts.length===1?'Geen maatregel':`${z} van ${ts.length} zonder maatregel`):ts.length+(ts.length>1?' bedreigingen':' bedreiging')};
function pil(id,x,y,max=999){if(scherm==='dreiging')return'';let s=pilTekst(id);if(!s)return'';const los=/zonder|Geen/.test(s);if(breed(s,7.5)+22>max)s=s.replace(' maatregel','');const w=breed(s,7.5)+22;
  return `<g class="pil ${los?'los':''}"><rect x="${x-w/2}" y="${y-13}" width="${w}" height="27" rx="6"/><text x="${x}" y="${y+6}">${s}</text></g>`}
function kaart(){
  const popje=(x,y)=>`<g class="pop" aria-hidden="true"><circle cx="${x}" cy="${y+8}" r="7"/><path d="M${x} ${y+16}V${y+34}M${x-12} ${y+22}H${x+12}M${x} ${y+34}L${x-9} ${y+48}M${x} ${y+34}L${x+9} ${y+48}"/></g>`;
  const {fs,ks,kol,pas,K,deel,rijen}=indeling(),B=186,RH=fs.length>9?88:96,top=70,X=[];
  const naamR=f=>wrap(f.id+' '+tit(f),23).slice(0,2);
  const gat=kol.map((c,i)=>i?(c.pi!==kol[i-1].pi?160:120):0);
  fs.forEach(f=>{const [a,b]=eind(f).map(e=>K[e]),i=b>a?a+1:a;if(a!==b)gat[i]=Math.max(gat[i],20+Math.max(...naamR(f).map(s=>breed(s)),breed(pilTekst(f.id),7.5)+72))});
  const rand=i=>{const q=pak(pas.at(i)),c=kol.filter(c=>c.pi===(i?pas.length-1:0)).length;return Math.max(20,c>1||!q?0:(Math.max(...(q.t+(q.soort==='bronhouder'?' (B)':'')).split(' ').map(w=>breed(w,12)))-B)/2+12)};
  let x=rand(0);kol.forEach((c,i)=>{x+=gat[i];X[i]=x;x+=B});
  const W=Math.max(x+rand(-1),B+48),H=top+rijen*RH+14,ry=i=>top+i*RH+RH/2,half=RH/2-5,midden=i=>X[i]-gat[i]/2;
  const doos=$('#kaart')||{clientWidth:innerWidth>900?innerWidth-420:innerWidth,clientHeight:innerHeight-130},ch=doos.clientHeight||500,br=doos.clientWidth||800;let cw=br,z=Math.min(cw/W,ch/H,1.15);if(z<.8&&cw/W>ch/H){cw=br-16;z=Math.min(cw/W,.8)}z=Math.max(z,.55);const vw=Math.max(W,cw/z),vh=Math.max(H,(ch-2)/z),vx=-(vw-W)/2;schaal=z;
  let s=`<svg style="width:${Math.floor(vw*z)}px;height:${Math.floor(vh*z)}px" viewBox="${vx} 0 ${vw} ${vh}" role="group" aria-label="Kaart van het scenario">`,kop='';
  const gr=[];kol.forEach((c,i)=>{if(i&&c.pi!==kol[i-1].pi){const o=fs.filter(f=>{const [a,b]=eind(f).map(e=>K[e]);return Math.min(a,b)<i&&Math.max(a,b)>=i});gr.push({x:midden(i),o:o.length,tb:[...new Set(o.filter(f=>eind(f).some(e=>[kol[i].pi,kol[i-1].pi].includes(kol[K[e]].pi))).flatMap(f=>R('over',f.id)))]})}});
  let l=vx-50;pas.forEach((p,i)=>{const r=gr[i]?.x??vx+vw+50,q=pak(p),kl=q?`var(--land${KLEUR[q.soort]??4})`:'var(--landx)';s+=`<rect x="${l}" y="-50" width="${r-l}" height="${vh+100}" fill="${kl}"/>`;kop+=`<rect x="${l}" y="-50" width="${r-l}" height="${50+top-12}" fill="${kl}"/>`;l=r});
  if(!pas.length)s+=`<rect x="${vx}" y="0" width="${vw}" height="${vh}" fill="var(--wash)"/>`;
  gr.forEach(({x:g,tb,o})=>{
    if(tb.length){let L='',Rr='';const st=Math.ceil((vh+60)/180);for(let i=0;i<=st;i++){const y=-40+i*180,d=i%2?9:-9;if(!i){L=`M${g-52+d} ${y}`;Rr=`${g+52+d} ${y}Z`}else{const y0=y-90,pd=-d;L+=`C${g-52+pd} ${y0} ${g-52+d} ${y0} ${g-52+d} ${y}`;Rr=`${g+52+d} ${y}C${g+52+d} ${y0} ${g+52+pd} ${y0} `+Rr}}
      s+=`<path d="${L}L${Rr}" fill="var(--water)"/>`;kop+=`<rect x="${g-54}" y="-50" width="108" height="${50+top-12}" fill="var(--water)"/>`+tb.slice(0,3).map((t,i)=>`<text x="${g}" y="${(tb.length>2?17:tb.length>1?26:36)+i*17}" text-anchor="middle" class="naam kopknop" data-a="wijzig" data-v="${esc(t)}" role="button" tabindex="0" style="fill:var(--waterd);font-size:14px">Grens ${esc(t)}<title>${esc(pak(t)?.t||'')}</title></text>`).join('')}
    else{s+=`<line x1="${g}" x2="${g}" y1="-50" y2="${vh+50}" stroke="var(--casing)" stroke-width="1.5"/>`;if(o)kop+=`<text x="${g}" y="36" text-anchor="middle" class="naam" style="font-size:14px;stroke:#fff;stroke-width:4;paint-order:stroke">Geen grens</text>`}});
  pas.forEach((p,i)=>{const q=pak(p),c=kol.map((r,j)=>r.pi===i?j:-1).filter(j=>j>=0),van=X[c[0]],tot=X[c.at(-1)]+B,t=q?q.t+(q.soort==='bronhouder'&&!/\bB\b/.test(q.t)?' (B)':''):'Zonder partij',n=Math.floor((tot-van+(gat[c[0]]&&gat[c.at(-1)+1]?40:60))/10.5),rg=wrap(t,n).slice(0,2);
    const m=(van+tot)/2;kop+=`<text class="partij ${q?'kopknop':''}" text-anchor="middle" ${q?`data-a="wijzig" data-v="${esc(p)}" role="button" tabindex="0"`:''}><title>${esc(t)}</title>${rg.map((r,j)=>`<tspan x="${m}" y="${(rg.length>1?25:36)+j*22}">${esc(knip(r,n+4))}</tspan>`).join('')}</text>`});
  /* waar een stroom alleen langs een partij gaat, wordt de baan een stippellijn */
  const baan=(van,tot,y,pa,pb)=>{const lijn=(k,q,w)=>`<line class="${k}" x1="${q}" x2="${w}" y1="${y}" y2="${y}"/>`,vol=[],los=[];let x=van;
    if(pb-pa>1){const q=gr[pa].x+52,w=gr[pb-1].x-52;vol.push([x,q]);los.push([q,w]);x=w}vol.push([x,tot]);
    return vol.map(v=>lijn('rand',...v)+lijn('dek',...v)).join('')+los.map(v=>lijn('langs',...v)).join('')};
  /* stippellijn tussen de delen van één systeem */
  ks.forEach(e=>{const d=deel[e.id],m=X[K[e.id]]+B/2;d.slice(1).forEach((q,i)=>s+=`<path d="M${m-B/2+14} ${ry(d[i][1])+half}V${ry(q[0])-half}M${m+B/2-14} ${ry(d[i][1])+half}V${ry(q[0])-half}" stroke="var(--casing)" stroke-width="2.5" stroke-dasharray="5 5"/>`)});
  fs.forEach((e,i)=>{const f=e.id,[a,b]=eind(e).map(q=>K[q]),r=b>a?1:-1,x1=r>0?X[a]+B:X[a],x2=r>0?X[b]:X[b]+B,y=ry(i)+12,LL=Math.min(x1,x2),M=Math.max(x1,x2),px=x2-r*12,m=r>0?midden(a+1):midden(a),n=naamR(e);
    s+=`<g class="plek ${plek===f?'nu':''} ${nadruk(f)}" data-a="plek" data-v="${esc(f)}" role="button" tabindex="0" aria-label="${esc('Stroom '+nrVan(f)+': '+f+' '+tit(e))}"><title>${esc(tit(e))}</title><rect x="${LL}" y="${y-48}" width="${M-LL}" height="66" fill="transparent"/>${baan(LL,M,y,kol[Math.min(a,b)].pi,kol[Math.max(a,b)].pi)}<path d="M${px-r*8} ${y-5}L${px} ${y}L${px-r*8} ${y+5}" fill="none" stroke="var(--ink)" stroke-width="2.6"/><text class="naam" text-anchor="middle">${n.map((t,j)=>`<tspan x="${m}" y="${y-20-(n.length-1-j)*17}">${j?esc(t):`<tspan class="c">${esc(f)}</tspan>${esc(t.slice(f.length))}`}</tspan>`).join('')}</text>${pil(f,m,y)}<g class="nr"><circle cx="${x1+r*15}" cy="${y}" r="12"/><text x="${x1+r*15}" y="${y+5}" text-anchor="middle">${nrVan(f)}</text></g></g>`});
  ks.forEach(e=>{const k=e.id,xx=X[K[k]],d=deel[k],g=d.reduce((a,q,i)=>q[1]-q[0]>d[a][1]-d[a][0]?i:a,0);
    s+=`<g class="plek ${plek===k?'nu':''} ${verbind?.van===k?'van':''} ${nadruk(k)}" data-a="plek" data-v="${esc(k)}" role="button" tabindex="0" aria-label="${esc(k+' '+e.t)}"><title>${esc(e.t)}</title>${d.map(([a,b],i)=>{const y=ry(a)-half,h=ry(b)+half-y,p=i===g&&pilTekst(k),pm_=mens(e),rg=wrap(k+' '+e.t,pm_?14:20).slice(0,h>110?4:p?2:3);
      return `<rect class="vlak" x="${xx}" y="${y}" width="${B}" height="${h}" rx="${pm_?26:8}"/>${pm_?popje(xx+29,y+11):''}<text class="naam" y="${y+(pm_?27:21)}">${rg.map((t,j)=>`<tspan x="${xx+(pm_?54:12)}" dy="${j?18:0}">${j?esc(knip(t,21)):`<tspan class="c">${esc(k)}</tspan>${esc(t.slice(k.length))}`}</tspan>`).join('')}</text>${p?pil(k,xx+B/2,y+h-18,B-8):''}`}).join('')}</g>`});
  return s+`<g id="kop">${kop}</g></svg>`;
}
function hangKop(){const k=$('#kaart');if(k&&$('#kop'))$('#kop').setAttribute('transform',`translate(0 ${k.scrollTop/schaal})`)}
/* de systemen en stromen van een bedreiging, met nummer en naam; een nummer zonder item blijft zichtbaar */
const plekken=(t,kort_)=>{const I=ids(),l=kort_?t.el.filter(i=>I.has(i)||!pak(i)):t.el,n=t.el.length-l.length;
  return `<span class="plekken">${t.el.length?l.map(i=>`<span><i>${esc(i)}</i> ${esc(pak(i)?tit(pak(i)):'bestaat niet')}</span>`).join('')+(n?`<span>En ${n} ${n>1?'plekken':'plek'} in andere uitwisselingen</span>`:''):'<span>Nog geen plek op de kaart</span>'}</span>`};
const tRij=ts=>ts.length?`<ul>${ts.map(t=>`<li><button class="rij" data-a="bt" data-v="${esc(t.id)}"><b>${esc(naam(t))}${vbT(t)}</b>${plekken(t,1)}${status(t)}</button></li>`).join('')}</ul>`:'<p>Nog geen bedreiging.</p>';
const scope=()=>{const I=new Set([...stromen(),...knopen()].map(e=>e.id));return plek?op(plek):db.bedreiging.filter(t=>past(t)&&t.el.some(e=>I.has(e)))};
const wKnop=(id,t='Wijzig')=>`<button class="knop klein" data-a="wijzig" data-v="${esc(id)}">${t}</button>`;
function zij(){
  if(F())return formHtml();
  if(scherm==='dreiging'&&dr)return dreigingZij();
  if(scherm==='transacties')return txBeeld();
  if(LIJSTEN.includes(scherm))return '<h2>Nog niets</h2><p>Kies links Nieuw om te beginnen.</p>';
  if(verbind)return `<h2>Nieuwe stroom</h2><p class="melding" style="margin-top:14px">${verbind.van?`Van ${esc(verbind.van)} ${esc(pak(verbind.van).t)}. Klik nu op het systeem waar de stroom heen gaat.`:'Klik op de kaart op het systeem waar de stroom begint.'}</p><button class="knop" data-a="verbindstop">Annuleer</button>`;
  const s=pak(sc),v=pak(va);
  if(!s)return `<h2>Nog geen scenario</h2><p class="sub">Een scenario beschrijft wat er functioneel gebeurt.</p><div class="rijtje"><button class="knop hoofd" data-a="nieuw" data-v="scenario">Nieuw scenario</button></div>`;
  const e=plek&&pak(plek);let h='';
  if(e){const o=openL(e),st=stroomJa(e);
    h=`<button class="link" data-a="plek" data-v="">Toon alles</button><h2 style="margin-top:12px">${esc(e.id)} ${esc(tit(e))}${vbT(e)}</h2><p class="sub">${TYPE_LABEL[e.y]||'Soort nog invullen'}${st?`, van ${esc(pak(R('van',e.id)[0]).t)} naar ${esc(pak(R('naar',e.id)[0]).t)}`:''}.${st?(R('over',e.id).length?` Gaat over ${esc(R('over',e.id).join(', '))}.`:' Gaat over geen grens.'):''}</p>${e.b?`<p style="margin-top:10px;white-space:pre-wrap">${esc(e.b)}</p>`:''}
    <div class="rijtje">${wKnop(e.id)}${st?'<button class="knop klein" data-a="schuifst" data-v="-1">Eerder</button><button class="knop klein" data-a="schuifst" data-v="1">Later</button>':''}</div>
    <h3>Wat de bronhouder hier kan overkomen</h3>${pkSelect()}${tRij(op(e.id))}<div class="rijtje"><button class="knop hoofd" data-a="nieuwt" data-v="">Nieuwe bedreiging</button></div>
    ${o.length?`<h3>Nog niet besproken</h3><ul class="openvr">${o.map(l=>`<li><span>${STRIDE[l].n}</span><button class="link" data-a="nieuwt" data-v="${l}">Beschrijf</button><button class="link" data-a="nee" data-v="${l}">Geen bedreiging</button></li>${neeL===l?`<li style="display:block;border:0"><label for="neet" style="font-weight:600">Waarom is er hier geen ${STRIDE[l].n.toLowerCase()}?</label><textarea id="neet" style="margin-top:5px"></textarea><p class="sub" style="font-size:14px">De uitleg komt in de beschrijving van ${esc(e.id)}.</p><button class="knop klein" style="margin-top:7px" data-a="neeja" data-v="${l}">Leg vast</button></li>`:''}`).join('')}</ul>`:''}`;
  } else {
    const rest=db.bedreiging.filter(t=>!ingedeeld(t));
    h=`<h2>${stap?esc(stap):esc(s.t)}${stap?'':vbT(s)}</h2>${stap?'':`<p class="sub">${esc(s.b||'')}</p>`}<div class="rijtje">${wKnop(s.id,'Wijzig scenario')}${v?wKnop(v.id,'Wijzig variant'):''}</div>${v?`<h3>Wat de bronhouder hier kan overkomen</h3>${pkSelect()}${tRij(scope())}<p class="noot" style="margin-top:12px">Klik op een stroom of systeem om daar een bedreiging toe te voegen.</p>`:''}
    ${rest.length?`<h3>Nog niet ingedeeld</h3><p class="h sub" style="margin:0 0 8px;font-size:14.5px">Deze bedreigingen hebben geen geldige plek, variant of scenario.</p><ul>${rest.map(t=>`<li><button class="rij" data-a="wijzig" data-v="${esc(t.id)}"><b>${esc(t.id)} ${esc(naam(t))}</b>${plekken(t)}</button></li>`).join('')}</ul>`:''}`;
  }
  return h+`${db.scenario.some(s=>s.vb)?'<p class="noot">"Voorbeeld" betekent: verzonnen.</p>':''}`;
}
const groot=()=>heel&&!plek&&!F()&&!verbind;
function kaartScherm(){
  const st=stappen(),v=pak(va),leeg=!v?`<h2>Dit scenario heeft nog geen variant</h2><p>Een variant beschrijft hoe de uitwisseling technisch gebouwd is.</p><button class="knop hoofd" data-a="nieuwvar">Nieuwe variant</button>`:!hier().some(stroomNee)?`<h2>De kaart is nog leeg</h2><p>Begin met een systeem en de partij waar het bij hoort. Maak daarna een tweede systeem en verbind ze met een stroom.</p><button class="knop hoofd" data-a="nieuwsys">Nieuw systeem</button>`:'';
  return `<div class="vlak2 ${verbind?'verbind':''} ${groot()?'breed':''}"><div class="links"><div class="stappen">${st.length?`<button class="knop" data-a="stap" data-v="" aria-pressed="${!stap}">Hele uitwisseling</button>${st.map((s,i)=>`<button class="knop" data-a="stap" data-v="${esc(s)}" aria-pressed="${stap===s}">${i+1}. ${esc(s)}</button>`).join('')}`:''}<span class="sp"></span><button class="knop" data-a="heel" aria-pressed="${groot()}" title="Verberg het paneel rechts">Groot</button>${v?`<button class="knop" data-a="nieuwsys">Nieuw systeem</button><button class="knop" data-a="nieuwpers">Nieuwe persoon</button><button class="knop" data-a="verbind" ${hier().filter(stroomNee).length<2?'disabled title="Maak eerst twee systemen"':''}>Nieuwe stroom</button>`:''}</div><div id="kaart">${leeg?`<div class="leegkaart">${leeg}</div>`:''}</div><p id="legenda" hidden><svg width="42" height="8" aria-hidden="true"><line class="langs" x1="0" x2="42" y1="4" y2="4"/></svg>De stroom gaat alleen langs deze partij, niet erdoor.</p></div>${groot()?'':'<aside id="zij"></aside>'}</div>`;
}

/* --- Pakketten: opties per variant, met per bedreiging wat er overblijft --- */
const pakVan=v=>db.pakket.filter(p=>(p.va||[]).includes(v));
const gekozen=v=>pakVan(v).find(p=>p.gekozen);
const tsVan=v=>db.bedreiging.filter(t=>t.va.includes(v)&&t.sc.some(s=>R('varSc',v).includes(s)));
const pm=(p,t)=>mt(t).filter(m=>R('bevat',p).includes(m.id));
const mistDep=p=>R('bevat',p).map(pak).filter(m=>m?.dep&&!R('bevat',p).includes(m.dep)).map(m=>`${m.id} hangt af van ${m.dep}, maar ${m.dep} zit niet in dit pakket.`);
const rest=(p,t)=>db.rest[p+'/'+t]||{};
const sig=(p,t)=>pm(p,pak(t)).map(m=>m.id).sort();
const oudeRest=(p,t)=>{const r=rest(p,t);return !!r.t&&JSON.stringify(r.sig||[])!==JSON.stringify(sig(p,t))};
const varVoor=t=>t.va.includes(va)?va:t.va.find(v=>pak(v));
/* wat je bekijkt: '0' zonder, 'alle' mogelijke, of een pakket */
function kijk(v=va){if(pk==='0'||pk==='alle')return pk;if(pakVan(v).some(p=>p.id===pk))return pk;return gekozen(v)?.id||'alle'}
const mk=t=>{const k=kijk(varVoor(t));return k==='alle'?mt(t):k==='0'?[]:pm(k,t)};
const pkSelect=()=>pakVan(va).length?`<label class="pkk">Maatregelen <select id="pksel"><option value="alle" ${kijk()==='alle'?'selected':''}>Alle mogelijke</option>${pakVan(va).map(p=>`<option value="${esc(p.id)}" ${kijk()===p.id?'selected':''}>${esc(p.id)} ${esc(kort(p.t))}${p.gekozen?' (gekozen)':''}</option>`).join('')}<option value="0" ${kijk()==='0'?'selected':''}>Zonder maatregelen</option></select></label>`:'';
const besl=r=>{const b=Object.hasOwn(BESLUIT,r.b)?r.b:'open';return `<span class="bsl ${b}">${BESLUIT[b]}</span>`};
function restBlok(t){
  const v=varVoor(t),k=kijk(v),ps=pakVan(v);
  if(k==='0')return '';
  if(k==='alle')return `<section class="rest"><h2>Wat blijft over?</h2><p>${ps.length?'Dit hangt af van het pakket. Kies hierboven een pakket om het vast te leggen.':'Dit leg je vast per pakket. Voor deze variant is er nog geen pakket.'}</p>${ps.length?'':`<button class="knop" data-a="nieuwpk">Nieuw pakket</button>`}</section>`;
  const p=pak(k),r=rest(k,t.id),M=pm(k,t),md=M.filter(m=>m.dep&&!R('bevat',k).includes(m.dep));
  return `<section class="rest"><h2>Wat blijft over met ${esc(k)} ${esc(p.t)}?</h2>
  ${oudeRest(k,t.id)?`<p class="melding">Het pakket of de dekking is gewijzigd nadat dit is ingevuld. Klopt de tekst nog? <button class="link" data-a="kloptnog">Ja, klopt nog</button></p>`:''}
  <div class="restg"><div><div class="nl"><label class="n" for="r_t">Wat kan de bronhouder nog overkomen?</label>${iKnop('rest','t','Wat kan de bronhouder nog overkomen?')}</div><p class="h" id="r_th">Beschrijf het vanuit de bronhouder. Wordt het een ander bereik of een andere oorzaak? Maak dan een aparte bedreiging.</p><textarea id="r_t" data-rest="t" aria-describedby="r_th">${esc(r.t||'')}</textarea>
  <div class="nl"><label class="n" for="r_b">Besluit</label>${iKnop('rest','b','Besluit')}</div><select id="r_b" data-rest="b">${Object.entries(BESLUIT).map(([q,l])=>`<option value="${q}" ${(r.b||'open')===q?'selected':''}>${l}</option>`).join('')}</select>
  <div class="nl"><label class="n" for="r_n">Toelichting</label>${iKnop('rest','n','Toelichting')}</div><p class="h" id="r_nh">Waarom, door wie en wanneer?</p><textarea id="r_n" data-rest="n" aria-describedby="r_nh">${esc(r.n||'')}</textarea></div>
  <div><h3>Wanneer werken deze maatregelen niet?</h3>${M.length?`<ul>${M.map(m=>`<li><b>${esc(m.id)} ${esc(m.t)}</b><br>${m.x?esc(m.x):'<span class="rood">Nog niet vastgelegd.</span>'}</li>`).join('')}</ul>`:'<p class="rood">Geen maatregel uit dit pakket raakt deze bedreiging. De bedreiging blijft dus zoals die is.</p>'}${md.map(m=>`<p class="rood">${esc(m.id)} hangt af van ${esc(m.dep)}. Die zit niet in dit pakket.</p>`).join('')}</div></div></section>`;
}
function zetRest(p,t,veld,w){const k=p+'/'+t;doe(`Wat overblijft bij ${t} is bewaard.`,()=>{const r={...db.rest[k],[veld]:w.trim?w.trim():w,sig:veld==='t'||!db.rest[k]?sig(p,t):db.rest[k].sig};if(!r.t&&!r.n&&(!r.b||r.b==='open'))delete db.rest[k];else db.rest[k]=r})}
const telling=(p,veld,o)=>{const n={};R('bevat',p).map(pak).forEach(m=>{const l=m[veld]?o[m[veld]]:'Onbekend';n[l]=(n[l]||0)+1});return Object.entries(n).map(([l,c])=>`${c}× ${esc(l.toLowerCase())}`).join('<br>')||'-'};
function vergelijk(){
  const ps=pakVan(va),ts=tsVan(va);
  if(!pak(va))return '<p>Maak eerst een variant op de kaart.</p>';
  if(!ps.length)return `<p>Een pakket is een optie: de maatregelen die je samen neemt bij deze variant. Voor deze variant is er nog geen pakket.</p><button class="knop hoofd" data-a="nieuwpk">Nieuw pakket</button>`;
  const rij=(l,fn)=>`<tr><th scope="row">${l}</th>${ps.map(p=>`<td>${fn(p)}</td>`).join('')}</tr>`,kop=t=>`<tr class="tk"><th colspan="${ps.length+1}" scope="colgroup">${t}</th></tr>`;
  return `<p>Elk pakket is een optie voor deze variant. Kies er één. Wil je pakketten combineren? Kopieer er dan een en vul die aan.</p>
  <div class="rol" tabindex="0" aria-label="Vergelijking van pakketten"><table class="vgl" style="min-width:${230+ps.length*250}px"><thead><tr><td></td>${ps.map(p=>`<th scope="col" class="${p.gekozen?'gk':''}"><span class="pn">${esc(p.id)} ${esc(p.t)}${vbT(p)}</span><button class="knop klein ${p.gekozen?'hoofd':''}" data-a="kies" data-v="${esc(p.id)}" aria-pressed="${!!p.gekozen}">${p.gekozen?'Gekozen':'Kies dit pakket'}</button><span class="lk"><button class="link" data-a="wijzig" data-v="${esc(p.id)}">Wijzig</button><button class="link" data-a="kopie" data-v="${esc(p.id)}">Kopieer</button></span></th>`).join('')}</tr></thead>
  <tbody>${kop('Wat vraagt het pakket?')}
  ${rij('Maatregelen',p=>R('bevat',p.id).map(pak).map(m=>`<button class="link mr" data-a="wijzig" data-v="${esc(m.id)}">${esc(m.id)} ${esc(kort(m.t))}</button>`).join('')||'<span class="rood">Nog geen maatregelen</span>')}
  ${rij('Wat ontbreekt er?',p=>mistDep(p.id).map(x=>`<span class="rood">${esc(x)}</span>`).join('<br>')||'Niets')}
  ${rij('Wie moet iets doen?',p=>esc([...new Set(R('bevat',p.id).map(pak).flatMap(m=>m.w||[]))].map(w=>ACTOR[w]).join(', '))||'-')}
  ${rij('Kosten',p=>telling(p.id,'kosten',KOST))}${rij('Terugkerend beheer',p=>telling(p.id,'beheer',BEH))}${rij('Merkbaar op de werkvloer',p=>telling(p.id,'merk',MERK))}
  ${rij('Al uitgerold',p=>{const m=R('bevat',p.id);return m.length?db.context.map(c=>`${esc(c.t)}: ${m.filter(x=>db.bs[x+'/'+c.id]?.s==='uitgerold').length} van ${m.length}`).join('<br>'):'-'})}
  </tbody><tbody>${kop('Wat blijft er over per bedreiging?')}
  ${ts.map(t=>rij(`${esc(t.id)} ${esc(naam(t))}`,p=>{const M=pm(p.id,t),r=rest(p.id,t.id);return `<span class="${M.length?'':'rood'}">${M.length?[...new Set(M.map(m=>FUNCTIES[ef(m,t)]||'Effect?'))].join(', ')+` (${M.map(m=>esc(m.id)).join(', ')})`:'Geen maatregel'}</span>${r.t?`<p>${esc(r.t)}</p>`:''}${oudeRest(p.id,t.id)?'<span class="rood">Opnieuw bekijken</span> ':''}<div class="rb">${r.t||r.b?besl(r):''}<button class="link" data-a="btpk" data-v="${esc(t.id)}" data-n="${esc(p.id)}">${r.t?'Open':'Vul in'}</button></div>`})).join('')||`<tr><td colspan="${ps.length+1}">Deze variant heeft nog geen bedreigingen.</td></tr>`}</tbody></table></div><button class="knop" style="margin-top:16px" data-a="nieuwpk">Nieuw pakket</button>`;
}
function overzicht(){
  const vs=db.scenario.flatMap(s=>varVan(s.id).map(v=>({s,v,p:gekozen(v.id)}))),ja=vs.filter(x=>x.p),nee=vs.filter(x=>!x.p);
  const blok=({s,v,p})=>{
    const ts=tsVan(v.id),st=t=>{const r=rest(p.id,t.id);return !r.t?'leeg':oudeRest(p.id,t.id)?'oud':r.b||'open'};
    const gr=[['extra','Extra maatregel nodig'],['open','Nog niet besproken'],['oud','Opnieuw bekijken, het pakket is gewijzigd'],['geaccepteerd','Geaccepteerd'],['leeg','Nog niet ingevuld']].map(([k,l])=>[k,l,ts.filter(t=>st(t)===k)]).filter(g=>g[2].length);
    return `<section class="ov"><h2>${esc(s.t)}, ${esc(v.t.toLowerCase()===v.t?v.t:v.t[0].toLowerCase()+v.t.slice(1))}</h2><p><b>Gekozen: ${esc(p.id)} ${esc(p.t)}</b>${vbT(p)} met ${R('bevat',p.id).length} maatregelen. <button class="link" data-a="naarvgl" data-v="${esc(v.id)}">Vergelijk de opties</button></p>
    ${mistDep(p.id).map(x=>`<p class="rood">${esc(x)}</p>`).join('')}
    <div class="nl"><label class="n" for="kw_${esc(p.id)}">Waarom dit pakket?</label>${iKnop('pakket','kw','Waarom dit pakket?')}</div><textarea id="kw_${esc(p.id)}" data-kw="${esc(p.id)}">${esc(p.kw||'')}</textarea>
    <p class="som">${ts.length} bedreigingen: ${gr.map(([,l,x])=>`${x.length} ${l.split(',')[0].toLowerCase()}`).join(', ')||'geen'}.</p>
    ${gr.map(([k,l,x])=>`<h3>${l} (${x.length})</h3><ul>${x.map(t=>{const r=rest(p.id,t.id),G=R('leidt',t.id).map(pak),n=pm(p.id,t).length;return `<li><button class="link" data-a="btpk" data-v="${esc(t.id)}" data-n="${esc(p.id)}">${esc(t.id)} ${esc(naam(t))}</button>${vbT(t)}${r.t?`<p>${esc(r.t)}</p>`:`<p>${n?`${n} ${n>1?'maatregelen':'maatregel'} in dit pakket.`:'<span class="rood">Geen maatregel in dit pakket.</span>'}</p>`}${r.t&&G.length?`<small>Kan leiden tot: ${esc(G.map(g=>g.t.toLowerCase()).join('; '))}.</small>`:''}${r.n?`<small>Toelichting: ${esc(r.n)}</small>`:''}</li>`}).join('')}</ul>`).join('')}</section>`};
  return `${ja.length?ja.map(blok).join(''):'<p>Er is nog geen pakket gekozen. Vergelijk eerst de pakketten van een variant.</p>'}
  ${nee.length?`<section class="ov"><h2>Nog geen keuze</h2><ul>${nee.map(({s,v})=>`<li class="rijz"><span>${esc(s.t)}, ${esc(v.t)}</span><span>${pakVan(v.id).length?pakVan(v.id).length+(pakVan(v.id).length>1?' opties':' optie'):'geen pakketten'}</span><button class="link" data-a="naarvgl" data-v="${esc(v.id)}">Vergelijk</button></li>`).join('')}</ul></section>`:''}`;
}
function pakketScherm(){return `<div class="vlak2 ${F()?'':'breed'}"><main class="pks"><div class="seg licht" role="group" aria-label="Pakketten"><button data-a="pv" data-v="vgl" aria-pressed="${pv==='vgl'}">Vergelijken en kiezen</button><button data-a="pv" data-v="ov" aria-pressed="${pv==='ov'}">Restrisico's na de keuze</button></div>${pv==='vgl'?vergelijk():overzicht()}</main>${F()?'<aside id="zij"></aside>':''}</div>`}

/* --- Bowtie --- */
function bowtie(t){
  const l=scope(),i=l.indexOf(t),M=mt(t),A=M.filter(m=>ef(m,t)==='voorkomen'),Z=M.filter(m=>ef(m,t)!=='voorkomen'),P=L('terug',t.id).map(pak),G=R('leidt',t.id).map(pak),nog='<span class="rood">nog invullen</span>';
  const kolom=(tt,lijst,rel,bron,leeg,nieuw)=>`<section><h3>${tt}</h3>${lijst.length?`<ul>${lijst.map(x=>`<li><button class="link" data-a="wijzig" data-v="${esc(x.id)}">${esc(x.t)}</button>${vbT(x)}${rel==='dekt'?`<small>${x.f?FUNCTIES[x.f]:'Functie nog invullen'}. ${esc(x.x||'Nog niet vastgelegd wanneer deze maatregel niet werkt.')}</small>`:''}<div><button class="link los" data-a="los" data-n="${rel}" data-v="${esc(x.id)}" aria-label="${esc(x.id)} loskoppelen">Koppel los</button>${rel==='dekt'&&pak(kijk(varVoor(t)))?` <button class="link los" style="margin-left:12px" data-a="inpk" data-v="${esc(x.id)}">${R('bevat',kijk(varVoor(t))).includes(x.id)?'Haal uit':'Zet in'} ${esc(kijk(varVoor(t)))}</button>`:''}</div></li>`).join('')}</ul>`:`<p class="rood">${leeg}</p>`}<select data-koppel="${rel}" aria-label="${tt}: koppel bestaand"><option value="">Koppel bestaand …</option>${bron.filter(x=>!lijst.includes(x)).map(x=>`<option value="${esc(x.id)}">${esc(x.id)} ${esc(kort(x.t))}</option>`).join('')}</select>${nieuw?`<button class="knop klein" data-a="nieuwbij" data-n="${nieuw[0]}" data-v="${nieuw[1]||''}">${nieuw[2]}</button>`:''}</section>`;
  const waar=t.el.map(x=>pak(x)?`${x} ${tit(pak(x))}`:`${x} (bestaat niet)`).join(', ')||'nog geen plek';
  return `<main class="bt"><div class="kop"><button class="link" data-a="terug">${herkomst==='pakket'?'Terug naar de pakketten':herkomst==='kaart'?'Terug naar de kaart':'Terug'}</button><div class="rijtje" style="margin:0">${i>=0&&l.length>1?`<button class="knop klein" data-a="bt" data-v="${esc(l[i-1]?.id||'')}" ${i?'':'disabled'}>Vorige</button><span>${i+1} van ${l.length}</span><button class="knop klein" data-a="bt" data-v="${esc(l[i+1]?.id||'')}" ${l[i+1]?'':'disabled'}>Volgende</button>`:''}${wKnop(t.id,'Wijzig bedreiging')}</div></div>
  <h1>${esc(t.id)} ${esc(naam(t))}${vbT(t)}</h1><p class="zin">${esc(t.t)}</p><div class="feit"><span><b>Plek</b> ${esc(waar)}</span><span><b>STRIDE</b> ${STR[t.c]||nog}</span><span><b>Oorzaak</b> ${OORZAAK[t.o]||nog}</span><span><b>Ontstaat bij</b> ${POSITIE[t.p]||nog}</span><span><b>Patiënten</b> ${BP[t.bp]||nog}</span><span><b>Zorgaanbieders</b> ${BZ[t.bz]||nog}</span></div>${t.b?`<details><summary>Uitwerking</summary><p>${esc(t.b)}</p></details>`:''}
  <div class="schakel"><div class="seg" role="group" aria-label="Bowtie tonen">${[['0','Zonder maatregelen'],...pakVan(varVoor(t)).map(p=>[p.id,p.id+' '+kort(p.t)+(p.gekozen?' (gekozen)':'')]),['alle','Alle mogelijke maatregelen']].map(([k,l])=>`<button data-a="kijk" data-v="${esc(k)}" aria-pressed="${kijk(varVoor(t))===k}">${esc(l)}</button>`).join('')}</div><span><i class="voor"></i>Nog geen maatregel gepasseerd</span><span><i class="na"></i>Minstens één maatregel gepasseerd</span>${pak(kijk(varVoor(t)))&&mk(t).length<M.length?'<span>Stippellijn: maatregel zit niet in dit pakket</span>':''}</div>
  <div class="rol" tabindex="0" aria-label="Bowtie"><div id="tie"></div></div>
  ${restBlok(t)}
  <div class="vier">${kolom('Zo kan het beginnen',P,'terug',db.premortem,'Nog geen verhaal.',['premortem','','Nieuw verhaal'])}${kolom('Voorkomen',A,'dekt',db.maatregel.filter(m=>m.f==='voorkomen'),'Geen maatregel voorkomt dit.',['maatregel','voorkomen','Nieuwe maatregel'])}${kolom('Als het toch gebeurt',Z,'dekt',db.maatregel.filter(m=>m.f!=='voorkomen'),'Geen maatregel voor als het toch gebeurt.',['maatregel','detecteren','Nieuwe maatregel'])}${kolom('Wat geraakt wordt',G,'leidt',db.gevolg,'Nog geen gevolg.')}</div>
  <p class="noot" style="max-width:88ch">Het register legt niet vast welke route een maatregel blokkeert, en geeft geen score. De kleur zegt alleen of er een maatregel op de lijn staat, niet hoe goed die werkt.</p></main>${F()?'<aside id="zij"></aside>':''}`;
}
function tie(t){
  const bx=$('#tie');if(!bx)return;const W=bx.clientWidth,cy=176,cx=W/2,P=L('terug',t.id).map(pak),G=R('leidt',t.id).map(pak),M=mt(t),kk=kijk(varVoor(t)),met=kk!=='0',IN=new Set(mk(t).map(m=>m.id));
  const zw=W<1000?176:226,x0=zw,x1=W-zw,kl=cx-100,kr=cx+100;let s='',h='',defs='';
  const ys=n=>[...Array(Math.max(n,1))].map((_,k)=>n<2?cy:cy-96+192*k/(n-1)),pos=(l,a,b)=>l.map((m,k)=>a+(b-a)*(k+.5)/l.length);
  const A=M.filter(m=>ef(m,t)==='voorkomen'),Z=M.filter(m=>ef(m,t)!=='voorkomen'),pa=pos(A,x0,kl),pz=pos(Z,kr,x1);
  const kant=(a,b,g,id,pd,l)=>{g=g.filter((_,i)=>IN.has(l[i].id));const k=met&&g.length?g[0]:b;defs+=`<clipPath id="${id}a"><rect x="${a-5}" y="0" width="${k-a+5}" height="400"/></clipPath><clipPath id="${id}b"><rect x="${k}" y="0" width="${Math.max(0,b-k)}" height="400"/></clipPath>`;[['a','#3f5a5f" stroke-dasharray="3 8'],['b','#13303a']].forEach(([q,c])=>s+=`<g clip-path="url(#${id}${q})" fill="none" stroke="${c}" stroke-width="${pd.length>6?4:6}">${pd.map(p=>`<path d="${p}"/>`).join('')}</g>`)};
  const c=(a,ya,b,yb)=>`M${a} ${ya}C${(a+b)/2} ${ya} ${(a+b)/2} ${yb} ${b} ${yb}`;
  kant(x0,kl,pa,'l',ys(P.length).map(y=>c(x0,y,kl,cy)),A);kant(kr,x1,pz,'r',ys(G.length).map(y=>c(kr,cy,x1,y)),Z);
  const lb=(l,left,leeg)=>ys(l.length).forEach((y,k)=>h+=`<div class="lb" style="left:${left}px;top:${y}px;width:${zw-36}px;${l.length>4?'font-size:14px':''}">${l[k]?`<button data-a="wijzig" data-v="${esc(l[k].id)}" title="${esc(l[k].t)}">${esc(knip(l[k].t,l.length>4?24:l.length>3?44:80))}</button>`:leeg}</div>`);
  lb(P,22,'Nog geen verhaal');lb(G,x1+14,'Nog geen gevolg');
  const zet=(l,p,a,b)=>l.forEach((m,k)=>{const w=Math.min(170,(b-a)/l.length-8);s+=`<rect class="poort" x="${p[k]-7}" y="${cy-108}" width="14" height="216" rx="4" ${!met||IN.has(m.id)?'fill="#13303a" stroke="#fff" stroke-width="3"':'fill="none" stroke="#3f5a5f" stroke-width="2" stroke-dasharray="5 4"'}/>`;h+=`<div class="pl ${IN.has(m.id)?'':'uit'}" style="left:${p[k]}px;top:${cy+114}px;width:${w}px"><button data-a="wijzig" data-v="${esc(m.id)}" title="${esc(m.t)}">${w<84?`<b>${esc(m.id)}</b>`:`<b>${FUNCTIES[m.f]||'Functie?'}</b>${esc(knip(m.t,w<115?42:72))}`}</button></div>`});
  zet(A,pa,x0,kl);zet(Z,pz,kr,x1);
  if(met&&!A.length)h+=`<div class="leeg" style="left:${(x0+kl)/2}px;top:${cy+114}px">Geen maatregel</div>`;
  if(met&&!Z.length)h+=`<div class="leeg" style="left:${(kr+x1)/2}px;top:${cy+114}px">Geen maatregel</div>`;
  h+=`<div class="k" style="left:22px;transform:none">Zo kan het beginnen</div><div class="k" style="left:${(x0+kl)/2+14}px">Voorkomen</div><div class="k" style="left:${cx}px">Wat de bronhouder overkomt</div><div class="k" style="left:${(kr+x1)/2}px">Als het toch gebeurt</div><div class="k" style="left:${x1+14}px;transform:none">Wat geraakt wordt</div>`;
  bx.className=met?'':'zonder';bx.innerHTML=`<svg aria-hidden="true"><defs>${defs}</defs>${s}</svg>${h}<div class="kn" style="left:${cx}px;top:${cy}px"><button data-a="wijzig" data-v="${esc(t.id)}">${esc(naam(t))}</button></div>`;
}

/* --- Vanuit de bedreiging: welke stromen en systemen raakt zij? --- */
const varMet=t=>db.variant.filter(v=>t.el.some(e=>pak(e)&&R('inVar',e).includes(v.id)));
const raakt=t=>{const fs=alleStromen().filter(f=>t.el.includes(f.id)),ks=hier().filter(e=>stroomNee(e)&&t.el.includes(e.id));return {fs,ks}};
const aantal=(n,een,meer)=>`${n} ${n===1?een:meer}`;
const raaktTekst=t=>{const {fs,ks}=raakt(t);return [fs.length&&aantal(fs.length,'stroom','stromen'),ks.length&&aantal(ks.length,'systeem','systemen')].filter(Boolean).join(' en ')||'Geen plek in deze variant'};
/* --- Vanuit een partij: wat kan er misgaan als zij zich misdraagt, in alle uitwisselingen samen? --- */
const dwKeus=()=>`<div class="seg licht" role="group" aria-label="Invalshoek"><button data-a="dw" data-v="uit" aria-pressed="${dw==='uit'}">Per uitwisseling</button><button data-a="dw" data-v="partij" aria-pressed="${dw==='partij'}">Per partij of persoon</button></div>`;
const wieLijst=()=>[...Object.keys(ACTOR).filter(k=>db.partij.some(p=>p.soort===k)).map(k=>['rol:'+k,ACTOR[k]+' (alle partijen met deze rol)']),...db.element.filter(mens).map(e=>['el:'+e.id,'Persoon: '+e.t]),...db.partij.map(p=>['pa:'+p.id,p.id+' '+p.t])];
const isWie=p=>wie.startsWith('rol:')?pak(p)?.soort===wie.slice(4):p===wie.slice(3);
const vanWie=e=>wie.startsWith('el:')?e===wie.slice(3):isWie(R('bijPa',e)[0]);
/* reken in een andere uitwisseling zonder de keuze van de gebruiker te wijzigen */
function in_(s,v,fn){const oud=[sc,va,stap];[sc,va,stap]=[s,v,''];try{return fn()}finally{[sc,va,stap]=oud}}
const uitwisselingen=()=>db.scenario.flatMap(s=>varVan(s.id).map(v=>in_(s.id,v.id,()=>{
  const fs=alleStromen().map((f,i)=>({f,nr:i+1,uit:vanWie(R('van',f.id)[0]),in:vanWie(R('naar',f.id)[0])})),ks=hier().filter(e=>stroomNee(e)&&vanWie(e.id)),eigen=new Set([...fs.filter(x=>x.uit||x.in).map(x=>x.f.id),...ks.map(k=>k.id)]);
  const pkt=gekozen(v.id),ids_=ids();return {s,v,fs,ks,eigen,pkt,raakt:t=>t.el.filter(e=>isDoor(t)?ids_.has(e):eigen.has(e)),ts:db.bedreiging.filter(t=>past(t)&&(isDoor(t)||t.el.some(e=>eigen.has(e)))),heeft:t=>pkt?pm(pkt.id,t).length:mt(t).length}}))).filter(u=>u.ks.length);
/* gekoppeld met 'Wie kan dit doen?': aan de persoon zelf, of bij een partij ook aan haar mensen */
const isDoor=t=>(t.door||[]).some(x=>wie.startsWith('el:')?x===wie.slice(3):pak(x)?.y?isWie(R('bijPa',x)[0]):isWie(x));
function partijBeeld(){
  const L_=wieLijst();if(!L_.some(x=>x[0]===wie))wie=L_[0]?.[0]||'';
  if(!wie)return `<main class="drs">${dwKeus()}<h2>Nog geen partijen</h2><p>Maak eerst een partij en koppel er een systeem aan.</p></main>`;
  const U=uitwisselingen(),ts=db.bedreiging.filter(t=>U.some(u=>u.ts.includes(t))),max=Math.max(0,...U.map(u=>u.fs.length));
  const wt=wie.startsWith('el:')?'deze persoon':wie.startsWith('rol:')?'deze rol':'deze partij';
  const G=[[`Kan ${wt} doen`,ts.filter(isDoor),'Gekoppeld met het veld "Wie kan dit doen?".'],[`Raakt een plek van ${wt}`,ts.filter(t=>!isDoor(t)),'Niet gekoppeld. Begint vaak ergens anders.']].filter(g=>g[1].length);
  const meer=G[0]?.[0].startsWith('Kan')?G[0][1].filter(t=>U.filter(u=>u.ts.includes(t)).length>1):[];
  return `<main class="drs">${dwKeus()}<h2>Wat als ${wie.startsWith('el:')?'deze persoon':'deze partij'} zich misdraagt?</h2><p>Kies een rol, persoon of partij. Je ziet alle uitwisselingen waar die aan meedoet, en wat daar kan misgaan voor de partij die zelf niet gecompromitteerd is.</p>${wie.startsWith('el:')?'<p><b>Let op:</b> De bronhouder ziet deze persoon niet zelf, alleen wat het systeem van de andere partij over de persoon zegt.</p>':''}
  <label class="pkk">Rol, persoon of partij <select id="wie">${L_.map(([k,l])=>`<option value="${esc(k)}" ${k===wie?'selected':''}>${esc(l)}</option>`).join('')}</select></label>
  <div class="rijtje"><button class="knop hoofd" data-a="nieuwdoor">Nieuwe bedreiging vanuit deze ${wie.startsWith('el:')?'persoon':wie.startsWith('rol:')?'rol':'partij'}</button></div>
  ${!U.length?'<p>Deze partij heeft nog geen systeem in een uitwisseling.</p>':`<h3>Waar doet ${wie.startsWith('el:')?'deze persoon':'zij'} mee?</h3><p class="lg"><span><i class="bol uit">1</i> stuurt</span><span><i class="bol in">2</i> ontvangt</span><span><i class="bol">3</i> doet hier niet mee</span><span>Het nummer is de volgorde in die uitwisseling.</span></p>
  <div class="rasterom"><table class="strook"><tbody>${U.map(u=>`<tr><th scope="row"><button class="link" data-a="naarkaart" data-v="${esc(u.v.id)}" data-n="${esc(u.s.id)}">${esc(u.v.t)}</button><small>${esc(u.s.t)}</small></th><td><div class="keten" style="min-width:${max*36}px">${u.fs.map(x=>`<button class="bol ${x.uit?'uit':x.in?'in':''}" data-a="naarplek" data-v="${esc(x.f.id)}" data-n="${esc(u.s.id+'/'+u.v.id)}" title="${esc(x.f.id+' '+x.f.t+(x.uit?', stuurt':x.in?', ontvangt':''))}" aria-label="${esc(`${x.nr}: ${x.f.id} ${x.f.t}${x.uit?', stuurt':x.in?', ontvangt':''}`)}">${x.nr}</button>`).join('')}</div></td><td class="tl">${aantal(u.ts.length,'bedreiging','bedreigingen')}</td></tr>`).join('')}</tbody></table></div>
  ${meer.length?`<div class="melding" style="max-width:88ch;margin:22px 0 0"><b>${aantal(meer.length,'bedreiging speelt','bedreigingen spelen')} in meer dan één uitwisseling.</b> Kan het gedrag verspreid worden, zodat de bronhouder het per uitwisseling niet ziet? Schrijf dat bij de maatregel, onder "Wanneer werkt deze maatregel niet?". Wordt de schade voor de bronhouder groter door de combinatie? Maak daar dan één aparte bedreiging van met alle plekken. Let op: varianten van hetzelfde scenario zijn soms alternatieven. Dan telt het gedrag niet bij elkaar op.</div>`:''}
  ${ts.length?`<h3>Wat kan er misgaan?</h3><p class="lg"><span><i class="vk">4</i> met maatregel</span><span><i class="vk los">4</i> zonder maatregel</span><span>Het nummer is de stroom, E is een systeem. Is er een pakket gekozen, dan tellen alleen maatregelen uit dat pakket.</span></p>
  <div class="rasterom"><table class="raster pt"><thead><tr><td></td>${U.map(u=>`<th scope="col"><button class="link" data-a="naarraster" data-v="${esc(u.v.id)}" data-n="${esc(u.s.id)}">${esc(u.v.t)}</button><small>${u.pkt?esc('Pakket '+u.pkt.id):'Geen pakket gekozen'}</small></th>`).join('')}</tr></thead>
  ${G.map(([n,l,h])=>`<tbody><tr class="gk"><th scope="rowgroup" colspan="${U.length+1}">${n}<small>${h}</small></th></tr>${l.map(t=>`<tr><th scope="row"><button class="link" data-a="dr" data-v="${esc(t.id)}">${esc(t.id)} ${esc(naam(t))}</button>${vbT(t)}${!wie.startsWith('rol:')&&!isDoor(t)?`<button class="link kd" data-a="koppeldoor" data-v="${esc(t.id)}">Koppel aan ${esc(wie.slice(3))}</button>`:''}</th>${U.map(u=>{if(!u.ts.includes(t))return'<td></td>';const los=!u.heeft(t);return `<td><button class="cel" data-a="naardr" data-v="${esc(t.id)}" data-n="${esc(u.s.id+'/'+u.v.id)}" aria-label="${esc(`${t.id} in ${u.v.t}, ${los?'zonder':'met'} maatregel`)}">${u.raakt(t).map(e=>{const x=u.fs.find(x=>x.f.id===e);return `<i class="vk ${los?'los':''}" title="${esc(e+' '+tit(pak(e)))}">${x?x.nr:esc(e)}</i>`}).join('')}</button></td>`}).join('')}</tr>`).join('')}</tbody>`).join('')}</table></div>`:'<p style="margin-top:20px">Er zijn nog geen bedreigingen op de plekken van deze partij.</p>'}`}</main>`;
}
function dreigingScherm(){return `<div class="vlak2 ${F()||dr?'':'breed'}">${dr?dreigingKaart():dw==='partij'?partijBeeld():raster()}${F()||dr?'<aside id="zij"></aside>':''}</div>`}
function raster(){
  const fs=alleStromen(),ks=hier().filter(stroomNee),kol=[...fs,...ks],ix=t=>kol.map((k,i)=>t.el.includes(k.id)?i:-1).filter(i=>i>=0);
  const ts=db.bedreiging.filter(t=>past(t)).map(t=>[t,ix(t)]).sort((a,b)=>a[1][0]-b[1][0]||a[1].length-b[1].length||a[0].id.localeCompare(b[0].id));
  const st=[];fs.forEach(f=>{const n=f.stap||'Zonder stap';st.at(-1)?.[0]===n?st.at(-1)[1]++:st.push([n,1])});
  if(!ts.length)return `<main class="drs">${dwKeus()}<h2>Wat raakt elke bedreiging?</h2><p>Deze variant heeft nog geen bedreigingen met een plek op de kaart.</p><button class="knop hoofd" data-a="scherm" data-v="kaart">Naar de kaart</button></main>`;
  const tel=k=>ts.filter(([t])=>t.el.includes(k.id)).length;
  return `<main class="drs">${dwKeus()}<h2>Wat raakt elke bedreiging?</h2><p>Elke rij is een bedreiging. Een stip betekent: zij speelt bij deze stroom of dit systeem. De lijn verbindt de plekken van één bedreiging. De rijen volgen de uitwisseling, niet hoe erg iets is.</p>${pkSelect()}
  <div class="rasterom"><table class="raster"><thead><tr class="stp"><td></td>${st.map(([n,c])=>`<th colspan="${c}" scope="colgroup">${esc(c>2?n:knip(n,c*9))}</th>`).join('')}${ks.length?`<th colspan="${ks.length}" scope="colgroup">Systemen</th>`:''}<td></td></tr>
  <tr class="kp"><td></td>${kol.map((k,i)=>`<th scope="col" class="${i===fs.length?'grensk':''}"><button data-a="opkaart" data-v="${esc(k.id)}" title="${esc(k.id+' '+tit(k))}">${i<fs.length?`<i>${i+1}</i>`:''}<span>${esc(k.id)} ${esc(knip(tit(k),28))}</span></button></th>`).join('')}<th scope="col" class="ook">Ook in</th></tr></thead>
  <tbody>${ts.map(([t,x])=>{const los=!mk(t).length,ook=varMet(t).filter(v=>v.id!==va);return `<tr class="${los?'los':''}"><th scope="row"><button class="link" data-a="dr" data-v="${esc(t.id)}">${esc(t.id)} ${esc(naam(t))}</button>${vbT(t)}${status(t)}</th>${kol.map((k,i)=>{const ja=x.includes(i),a=i>x[0]&&i<=x.at(-1),b=i>=x[0]&&i<x.at(-1);return `<td class="${i===fs.length?'grensk ':''}${a?'li ':''}${b?'re':''}">${ja?`<span class="stip" role="img" aria-label="Raakt ${esc(k.id)}"></span>`:''}</td>`}).join('')}<td class="ook">${ook.length>2?`<span title="${esc(ook.map(v=>v.t).join(', '))}">${ook.length} andere varianten</span>`:ook.map(v=>esc(v.t)).join(', ')}</td></tr>`}).join('')}</tbody>
  <tfoot><tr><th scope="row">Aantal bedreigingen</th>${kol.map((k,i)=>`<td class="${i===fs.length?'grensk':''}">${tel(k)||''}</td>`).join('')}<td></td></tr></tfoot></table></div></main>`;
}
function dreigingKaart(){
  const t=pak(dr),vs=varMet(t),lijst=raakAan?db.variant:vs.some(v=>v.id===va)||!pak(va)?vs:[pak(va),...vs];
  return `<div class="links"><div class="stappen"><button class="knop" data-a="drterug">Alle bedreigingen</button><button class="knop" data-a="drstap" data-v="-1">Vorige</button><button class="knop" data-a="drstap" data-v="1">Volgende</button><label class="drv">Variant <select id="drvar">${lijst.map(v=>`<option value="${esc(v.id)}" ${v.id===va?'selected':''}>${esc(v.t)}</option>`).join('')}</select></label><span class="sp"></span><button class="knop" data-a="raakaan" aria-pressed="${raakAan}">${raakAan?'Klaar':'Plekken wijzigen'}</button></div>${raakAan?'<p class="melding" style="margin:0;border-radius:0">Klik op een stroom of systeem om die aan of uit te zetten voor deze bedreiging.</p>':''}<div id="kaart"></div><p id="legenda" hidden></p></div>`;
}
function dreigingZij(){
  const t=pak(dr),{fs,ks}=raakt(t),vs=varMet(t),kwijt=t.el.filter(e=>!pak(e));
  const rij=e=>`<li><button class="rij" data-a="opkaart" data-v="${esc(e.id)}"><b>${stroomJa(e)?`<i class="nrk">${nrVan(e.id)}</i>`:''}${esc(e.id)} ${esc(tit(e))}</b><span class="plekken">${stroomJa(e)?`${esc(pak(R('van',e.id)[0])?.t||'?')} naar ${esc(pak(R('naar',e.id)[0])?.t||'?')}${R('over',e.id).length?`. Gaat over ${esc(R('over',e.id).join(', '))}`:''}`:esc(pak(R('bijPa',e.id)[0])?.t||'Zonder partij')}</span></button></li>`;
  return `<h2>${esc(t.id)} ${esc(naam(t))}${vbT(t)}</h2><p class="sub">${esc(t.t)}</p><div class="rijtje"><button class="knop hoofd klein" data-a="bt" data-v="${esc(t.id)}">Open bowtie</button>${wKnop(t.id)}</div>
  <h3>Raakt in deze variant</h3><p class="sub">${raaktTekst(t)}.</p>${fs.length?`<ul>${fs.map(rij).join('')}</ul>`:''}${ks.length?`<h3>Systemen</h3><ul>${ks.map(rij).join('')}</ul>`:''}
  ${kwijt.length?`<p class="melding" style="margin-top:12px">Deze plekken bestaan niet: ${esc(kwijt.join(', '))}.</p>`:''}
  ${vs.length>1?`<h3>In welke varianten?</h3><ul>${vs.map(v=>{const n=t.el.filter(e=>pak(e)&&R('inVar',e).includes(v.id));return `<li><button class="rij" data-a="drv" data-v="${esc(v.id)}" aria-current="${v.id===va}"><b>${esc(v.t)}</b><span class="plekken">${esc(n.join(', '))}</span></button></li>`}).join('')}</ul>`:''}`;
}

/* --- Register en controle --- */
const lijst=a=>a.length?esc(a.join(', ')):'<span class="rood">geen</span>';
const KOL={
 scenario:[['Initiator',x=>esc(x.initiator)],['Varianten',x=>lijst(L('varSc',x.id))]],variant:[["Scenario's",x=>lijst(R('varSc',x.id))],['Onderdelen',x=>L('inVar',x.id).length]],
 partij:[['Soort',x=>ACTOR[x.soort]||''],['Systemen',x=>lijst(L('bijPa',x.id))]],element:[['Soort',x=>TYPE_LABEL[x.y]||''],['Partij of richting',x=>stroomJa(x)?esc(`${R('van',x.id)[0]||'?'} naar ${R('naar',x.id)[0]||'?'}`):esc(pak(R('bijPa',x.id)[0])?.t||'')],['Varianten',x=>lijst(R('inVar',x.id))]],
 grens:[['Varianten',x=>lijst(R('inVar',x.id))],['Stromen',x=>lijst(L('over',x.id))]],bedreiging:[['STRIDE',x=>STR[x.c]||''],['Oorzaak',x=>OORZAAK[x.o]||''],['Plek',x=>x.el.map(e=>pak(e)?esc(e):`<span class="rood">${esc(e)} bestaat niet</span>`).join(', ')||'<span class="rood">geen</span>'],['Maatregelen',x=>lijst(L('dekt',x.id))]],
 maatregel:[['Functie',x=>FUNCTIES[x.f]||''],['Wie',x=>esc((x.w||[]).map(w=>ACTOR[w]).join(', '))],['Kosten',x=>KOST[x.kosten]||''],['Dekt',x=>lijst(R('dekt',x.id))]],premortem:[['Komt terug als',x=>lijst(R('terug',x.id))],['Bevinding',x=>esc(x.bev)]],
 gevolg:[['Eigenschap',x=>EIG[x.e]||''],['Bedreigingen',x=>lijst(L('leidt',x.id))]],pakket:[['Variant',x=>lijst(x.va||[])],['Gekozen',x=>x.gekozen?'Ja':''],['Maatregelen',x=>lijst(R('bevat',x.id))]],context:[['Soort',x=>CSOORT[x.s]||'']]
};
function tabel(){
  if(regT==='bs')return `<div class="kop"><h2>Beschikbaarheid</h2></div><p class="sub" style="margin-bottom:14px">Bestaat de maatregel al in deze sector of dit stelsel? Een toelichting zet je bij de maatregel.</p>${db.maatregel.length&&db.context.length?`<table><thead><tr><th>Maatregel</th>${db.context.map(c=>`<th>${esc(c.t)}</th>`).join('')}</tr></thead><tbody>${db.maatregel.map(m=>`<tr><td><button class="link" data-a="wijzig" data-v="${esc(m.id)}">${esc(m.id)}</button> ${esc(kort(m.t))}</td>${db.context.map(c=>{const k=m.id+'/'+c.id,b=db.bs[k];return `<td><select data-bsc="${esc(k)}" title="${esc(b?.t||'')}" aria-label="${esc(m.id)} in ${esc(c.t)}"><option value="">Onbekend</option>${Object.entries(STATUS).map(([s,l])=>`<option value="${s}" ${b?.s===s?'selected':''}>${l}</option>`).join('')}</select></td>`}).join('')}</tr>`).join('')}</tbody></table>`:'<p>Maak eerst een maatregel en een context.</p>'}`;
  const s=SCH[regT],q=zoek.toLowerCase(),l=db[regT].filter(x=>!q||JSON.stringify(x).toLowerCase().includes(q));
  return `<div class="kop"><h2>${s.lp}</h2><div class="rijtje" style="margin:0"><input type="search" id="zoek" placeholder="Zoek" aria-label="Zoek in ${s.lp.toLowerCase()}" value="${esc(zoek)}"><button class="knop hoofd" data-a="nieuw" data-v="${regT}">Toevoegen</button></div></div>
  ${l.length?`<table><thead><tr><th>ID</th><th>Naam</th>${KOL[regT].map(k=>`<th>${k[0]}</th>`).join('')}</tr></thead><tbody>${l.map(x=>`<tr class="klik ${F()?.oud===x.id?'nu':''}" data-a="wijzig" data-v="${esc(x.id)}"><td style="white-space:nowrap;font-weight:700">${esc(knip(x.id,14))}</td><td><button class="link" data-a="wijzig" data-v="${esc(x.id)}">${esc(naam(x))}</button>${vbT(x)}</td>${KOL[regT].map(k=>`<td>${k[1](x)??''}</td>`).join('')}</tr>`).join('')}</tbody></table>`:`<p>${zoek?'Niets gevonden. Pas de zoektekst aan.':'Nog niets vastgelegd. Kies Toevoegen om te beginnen.'}</p>`}`;
}
function register(){
  const g=n=>`<h3>${n}</h3>${TYPEN.filter(t=>SCH[t].g===n).map(t=>`<button data-a="regt" data-v="${t}" aria-current="${regT===t}"><span>${SCH[t].lp}</span><span>${db[t].length}</span></button>`).join('')}`;
  return `<div class="vlak2 ${F()?'':'breed'}"><div class="reg"><nav class="typen" aria-label="Soorten">${g('Register')}${g('Model')}${g('Invoering')}<button data-a="regt" data-v="bs" aria-current="${regT==='bs'}"><span>Beschikbaarheid</span><span>${Object.keys(db.bs).length}</span></button></nav><div class="tabel" id="tabel">${tabel()}</div></div>${F()?'<aside id="zij"></aside>':''}</div>`;
}
function gaten(){
  const T=db.bedreiging,E=db.element,w=(x,t)=>({id:x.id,t:t||naam(x)}),f=(t,fn)=>T.filter(x=>mt(x).some(fn));
  return [
   ['Bedreigingen zonder geldige plek',T.filter(t=>!ingedeeld(t)).map(x=>w(x)),'wijzig'],
   ['Bedreigingen zonder maatregel die ze voorkomt',T.filter(t=>!mt(t).some(m=>ef(m,t)==='voorkomen')).map(x=>w(x)),'bt'],
   ['Bedreigingen zonder maatregel voor als het toch gebeurt',T.filter(t=>!mt(t).some(m=>ef(m,t)&&ef(m,t)!=='voorkomen')).map(x=>w(x)),'bt'],
   ['Bedreigingen zonder verhaal',T.filter(t=>!L('terug',t.id).length).map(x=>w(x)),'bt'],
   ['Bedreigingen zonder gevolg',T.filter(t=>!R('leidt',t.id).length).map(x=>w(x)),'bt'],
   ['Verhalen zonder bedreiging',db.premortem.filter(p=>!R('terug',p.id).length&&!p.bev).map(x=>w(x)),'wijzig'],
   ['Maatregelen zonder bedreiging',db.maatregel.filter(m=>!R('dekt',m.id).length).map(x=>w(x)),'wijzig'],
   ['Maatregelen zonder uitleg wanneer ze niet werken',db.maatregel.filter(m=>!m.x).map(x=>w(x)),'wijzig'],
   ['Grens bij de bedreiging wijkt af van de stroom',T.filter(t=>{const s=t.el.map(pak).filter(e=>e&&stroomJa(e));if(!s.length)return false;const g=[...new Set(s.flatMap(e=>R('over',e.id)))];return g.some(x=>!t.gr.includes(x))||t.gr.some(x=>!g.includes(x))}).map(x=>w(x)),'wijzig'],
   ['Pakketten zonder variant of zonder maatregelen',db.pakket.filter(p=>!(p.va||[]).some(pak)||!R('bevat',p.id).length).map(x=>w(x)),'wijzig'],
   ['Pakketten waarin een maatregel ontbreekt',db.pakket.filter(p=>mistDep(p.id).length).map(x=>w(x,`${x.t}: ${mistDep(x.id).join(' ')}`)),'wijzig'],
   ['Gekozen pakketten waarbij nog niet overal is ingevuld wat overblijft',db.pakket.filter(p=>p.gekozen&&tsVan(p.va[0]).some(t=>!rest(p.id,t.id).t||oudeRest(p.id,t.id))).map(x=>w(x,`${x.t}: ${tsVan(x.va[0]).filter(t=>!rest(x.id,t.id).t||oudeRest(x.id,t.id)).map(t=>t.id).join(', ')}`)),'naarov'],
   ['Varianten zonder gekozen pakket',db.variant.filter(v=>!gekozen(v.id)).map(x=>w(x)),'naarvgl'],
   ['Systemen zonder partij',E.filter(e=>stroomNee(e)&&!R('bijPa',e.id).length).map(x=>w(x)),'wijzig'],
   ['Transacties die nog niet op de kaart staan',E.filter(e=>stroomJa(e)&&(!R('van',e.id).length||!R('inVar',e.id).length)).map(x=>w(x,tit(x))),'wijzig'],
   ['Systemen en stromen zonder variant of scenario',E.filter(e=>!R('inVar',e.id).length||!R('inSc',e.id).length).map(x=>w(x)),'wijzig'],
   ['Stromen met een begin of einde buiten de variant',E.filter(e=>stroomJa(e)&&R('inVar',e.id).some(v=>[...R('van',e.id),...R('naar',e.id)].some(k=>!R('inVar',k).includes(v)))).map(x=>w(x)),'wijzig'],
   ['STRIDE-vragen die nog niet besproken zijn',E.filter(e=>openL(e).length).map(x=>w(x,`${x.t}: ${openL(x).map(l=>STRIDE[l].n).join(', ')}`)),'opkaart']
  ].filter(g=>g[1].length);
}
function controle(){const g=gaten();return `<div class="vlak2 ${F()?'':'breed'}"><main class="ctl"><h2>Controle</h2><p>Deze lijst toont wat in het model ontbreekt of niet klopt. Een gat is een vraag, geen fout.</p>${g.map(([t,l,a])=>`<section><h3>${t} (${l.length})</h3><ul>${l.map(x=>`<li><b>${esc(knip(x.id,14))}</b><span>${esc(x.t)}</span><button class="link" data-a="${a}" data-v="${esc(x.id)}">${a==='bt'?'Open bowtie':a==='naarvgl'?'Vergelijk':a==='naarov'?'Toon overzicht':a==='opkaart'?'Toon op kaart':'Vul aan'}</button></li>`).join('')}</ul></section>`).join('')||'<p>Er zijn geen gaten gevonden.</p>'}</main>${F()?'<aside id="zij"></aside>':''}</div>`}

/* --- Tekenen --- */
function tekenZij(){const z=$('#zij');if(!z){teken();return}const p=z.scrollTop;z.innerHTML=zij();z.scrollTop=p}
function tekenKaart(){const k=$('#kaart');if(!k||k.querySelector('.leegkaart'))return;const l=$('#legenda');k.innerHTML=kaart();const weg=!k.querySelector('.langs');if(l.hidden!==weg){l.hidden=weg;k.innerHTML=kaart()}k.onscroll=hangKop;hangKop()}
function teken(){
  const ks=$('#kaart')?[$('#kaart').scrollLeft,$('#kaart').scrollTop]:null;
  const oud=['.links','.drs','.rasterom','.bt','.tabel','.ctl','.pks','.uitl','.tt','.typen','#zij'].map(q=>[q,$(q)?.scrollTop]);
  const K=scherm==='kaart';
  if(scherm==='start'){$('#top').innerHTML='<b class="merk">Dreigingsmodel</b>';$('#app').innerHTML=startScherm();return}
  const keus=`${K||scherm==='dreiging'&&!dr&&dw==='uit'||scherm==='pakket'&&pv==='vgl'?`<label>Scenario <select id="sc">${db.scenario.map(s=>`<option value="${esc(s.id)}" ${s.id===sc?'selected':''}>${esc(s.t)}${s.vb?' (voorbeeld)':''}</option>`).join('')}<option value="+">Nieuw scenario …</option></select></label>${pak(sc)&&varVan(sc).length>3?`<label>Variant <select id="vasel">${varVan(sc).map(x=>`<option value="${esc(x.id)}" ${x.id===va?'selected':''}>${esc(x.t)}</option>`).join('')}<option value="+">Nieuwe variant …</option></select></label>`:pak(sc)?`<div class="seg" role="group" aria-label="Variant">${varVan(sc).map(x=>`<button data-a="var" data-v="${esc(x.id)}" aria-pressed="${x.id===va}">${esc(x.t)}</button>`).join('')}<button data-a="nieuwvar">Nieuwe variant</button></div>`:''}`:''}`;
  $('#top').innerHTML=`<div class="kop1">${bestandMenu()}<nav class="seg" aria-label="Scherm">${[['transacties','Transacties'],['bedreigingen','Bedreigingen'],['maatregelen','Maatregelen'],['kaart','Kaart'],['dreiging','Raster'],['pakket','Pakketten'],['register','Alles'],['controle','Controle'],['uitleg','Uitleg'],...(act?[['act','Actualiseren']]:[])].map(([k,l])=>`<button data-a="scherm" data-v="${k}" aria-pressed="${scherm===k}">${l}</button>`).join('')}</nav><div style="display:flex;gap:6px"><button class="ghost" data-a="undo" ${terugL.length?'':'disabled'}>Ongedaan</button><button class="ghost" data-a="redo" ${vooruit.length?'':'disabled'}>Opnieuw</button></div></div>${keus.trim()?`<div class="kop2">${keus}</div>`:''}`;tekenStatus();
  const t=K&&bt&&pak(bt);
  $('#app').innerHTML=t?`<div class="vlak2 ${F()?'':'breed'}">${bowtie(t)}</div>`:K?kaartScherm():scherm==='dreiging'?dreigingScherm():scherm==='pakket'?pakketScherm():scherm==='register'?register():scherm==='uitleg'?uitlegScherm():LIJSTEN.includes(scherm)?lijstScherm():scherm==='act'&&act?actScherm():controle();
  if($('#zij'))$('#zij').innerHTML=zij();if(t)tie(t);tekenKaart();
  if(ks&&$('#kaart')){$('#kaart').scrollTo(...ks);hangKop()}
  oud.forEach(([q,p])=>{if(p&&$(q))$(q).scrollTop=p});
}
function nieuwT(l){const e=pak(plek);open('bedreiging',null,{el:[plek],sc:[sc],va:[va],c:l||'',gr:stroomJa(e)?[...R('over',plek)]:[]})}
const A={
  uitleg(v,b){toonUitleg(v,b)},
  undo(){if(mag())stapTerug(terugL,vooruit)},redo(){if(mag())stapTerug(vooruit,terugL)},
  scherm(v){if(!mag())return;forms=[];dr=null;raakAan=false;scherm=v;herkomst='kaart';bt=null;verbind=null;teken()},
  var(v){if(!mag())return;forms=[];va=v;stap='';plek=null;verbind=null;neeL=null;if(bt&&!past(pak(bt)))bt=null;teken()},
  stap(v){if(!mag())return;forms=[];stap=v;plek=null;teken();$('#kaart').scrollTo(0,0)},
  heel(){if(!groot()&&!mag())return;if(groot())heel=false;else{heel=true;plek=null;forms=[];verbind=null}teken()},
  dr(v){if(!mag())return;forms=[];dr=v;raakAan=false;stap='';plek=null;teken();$('#zij')?.scrollTo(0,0)},
  dw(v){if(!mag())return;forms=[];dw=v;teken();$('.drs')?.scrollTo(0,0)},
  naar_(n){if(!mag())return false;forms=[];const [s,v]=n.split('/');sc=s;va=v;stap='';plek=null;bt=null;return true},
  nieuwdoor(){if(!mag())return;forms=[];const w=wie.slice(wie.indexOf(':')+1),rol=wie.startsWith('rol:'),door=rol?db.partij.filter(p=>p.soort===w).map(p=>p.id):[w],pa=pak(rol?door[0]:pak(w)?.y?R('bijPa',w)[0]:w);
    open('bedreiging',null,{door,p:pa?.soort==='bronhouder'?'intern':/voorziening|leverancier/.test(pa?.soort||'')?'beheer_voorziening':'betrokken_partij',o:'opzet'});teken();focusForm()},
  koppeldoor(v){const w=wie.slice(3);doe(`${v} is gekoppeld aan ${w}.`,()=>{const t=pak(v);t.door=[...(t.door||[]),w]});teken()},
  naarkaart(v,b){if(A.naar_(b.dataset.n+'/'+v)){scherm='kaart';dr=null;teken()}},
  naarraster(v,b){if(A.naar_(b.dataset.n+'/'+v)){dw='uit';teken();$('.drs')?.scrollTo(0,0)}},
  naarplek(v,b){if(A.naar_(b.dataset.n)){scherm='kaart';dr=null;plek=v;teken()}},
  naardr(v,b){if(A.naar_(b.dataset.n))A.dr(v)},
  drterug(){if(!mag())return;forms=[];dr=null;raakAan=false;teken()},
  drv(v){if(!mag())return;forms=[];if(!varVan(sc).some(x=>x.id===v))sc=R('varSc',v)[0];va=v;teken();$('#kaart')?.scrollTo(0,0)},
  drstap(v){const l=db.bedreiging.filter(t=>past(t)),i=l.findIndex(t=>t.id===dr);if(l.length)A.dr(l[(i+ +v+l.length)%l.length].id)},
  raakaan(){if(!mag())return;forms=[];raakAan=!raakAan;const t=pak(dr);if(!raakAan&&!varMet(t).some(v=>v.id===va)&&varMet(t)[0])return A.drv(varMet(t)[0].id);teken()},
  plek(v){
    if(scherm==='dreiging'){if(!raakAan)return A.opkaart(v);const t=pak(dr),weg=t.el.includes(v);
      doe(weg?`${v} hoort niet meer bij ${dr}.`:`${v} hoort nu bij ${dr}.`,()=>{
        const hoort=e=>R('over',e),voor=new Set(t.el.flatMap(hoort));t.el=weg?t.el.filter(x=>x!==v):[...t.el,v];const na=new Set(t.el.flatMap(hoort));
        t.gr=[...new Set([...t.gr.filter(g=>na.has(g)||!voor.has(g)),...(weg?[]:hoort(v))])];
        if(!weg){if(!t.va.includes(va))t.va.push(va);if(!t.sc.includes(sc))t.sc.push(sc)}});
      teken();return}
    if(verbind){const e=pak(v);if(!e||stroomJa(e))return;if(!verbind.van){verbind.van=v;teken();return}if(verbind.van===v)return;
      const a=verbind.van;verbind=null;const pa=x=>R('bijPa',x)[0],tb=pa(a)&&pa(v)&&pa(a)!==pa(v)?[...new Set(alleStromen().filter(f=>{const q=[pa(R('van',f.id)[0]),pa(R('naar',f.id)[0])];return q.includes(pa(a))&&q.includes(pa(v))}).flatMap(f=>R('over',f.id)))]:[];
      open('element',null,{y:'datastroom',van:[a],naar:[v],over:tb,stap,inVar:[va],inSc:[sc]});teken();focusForm();return}
    if(!mag())return;forms=[];neeL=null;plek=v&&v!==plek?v:null;teken();$('#zij')?.scrollTo(0,0)},
  bt(v){if(!v||!mag())return;forms=[];if(scherm!=='kaart')herkomst=scherm;scherm='kaart';bt=v;const t=pak(v);if(!past(t)){const s=t.sc.find(x=>db.scenario.some(y=>y.id===x)),w=t.va.find(x=>varVan(s).some(y=>y.id===x));if(s&&w){sc=s;va=w;stap='';plek=null}}teken();$('.bt')?.scrollTo(0,0)},
  opkaart(v){if(!mag())return;forms=[];dr=null;raakAan=false;const s0=R('inSc',v).includes(sc)&&R('inVar',v).includes(va);if(s0){scherm='kaart';bt=null;stap='';plek=v;teken();return}const s=R('inSc',v)[0],w=R('inVar',v)[0];if(!s||!w)return A.wijzig(v);scherm='kaart';bt=null;sc=s;va=w;stap='';plek=v;herstelKeuze();teken()},
  terug(){if(!mag())return;forms=[];bt=null;scherm=herkomst;herkomst='kaart';teken()},
  kijk(v){if(!mag())return;forms=[];pk=v;teken()},
  pv(v){if(!mag())return;forms=[];pv=v;teken();$('.pks').scrollTo(0,0)},
  naarvgl(v){if(!mag())return;forms=[];sc=R('varSc',v)[0];va=v;stap='';plek=null;bt=null;pv='vgl';scherm='pakket';teken();$('.pks').scrollTo(0,0)},
  naarov(){A.scherm('pakket');A.pv('ov')},
  btpk(v,b){if(!mag())return;const p=b.dataset.n,w=pak(p).va[0],s=pak(v).sc.find(x=>R('varSc',w).includes(x));sc=s;va=w;stap='';plek=null;pk=p;A.bt(v)},
  kies(v){const p=pak(v);doe(p.gekozen?`${v} is niet meer gekozen.`:`${v} is gekozen.`,()=>{const ja=!p.gekozen;pakVan(p.va[0]).forEach(q=>q.gekozen=false);p.gekozen=ja});pk='';teken()},
  kopie(v){if(!mag())return;forms=[];const p=pak(v),id=volgendId('pakket',{});doe(`${v} is gekopieerd naar ${id}.`,()=>{db.pakket.push({...p,id,t:p.t+' (kopie)',gekozen:false,kw:''});R('bevat',v).forEach(m=>db.rel.bevat.push([id,m]));Object.entries(db.rest).filter(([k])=>k.startsWith(v+'/')).forEach(([k,r])=>db.rest[id+'/'+k.split('/')[1]]={...r,b:'open',n:''})});open('pakket',id);teken();focusForm()},
  nieuwpk(){if(!mag())return;forms=[];open('pakket',null,{va:[bt?varVoor(pak(bt)):va]});teken();focusForm()},
  inpk(v){const p=kijk(varVoor(pak(bt))),ja=R('bevat',p).includes(v);doe(ja?`${v} zit niet meer in ${p}.`:`${v} zit nu in ${p}.`,()=>{db.rel.bevat=ja?db.rel.bevat.filter(q=>!(q[0]===p&&q[1]===v)):[...db.rel.bevat,[p,v]]});if(F()&&!F().vuil)forms=[];teken()},
  kloptnog(){const p=kijk(varVoor(pak(bt)));doe('De tekst is opnieuw bekeken.',()=>db.rest[p+'/'+bt].sig=sig(p,bt));teken()},
  wijzig(v){if(F()?.oud===v||!mag())return;forms=[];verbind=null;open(typeVan(v),v);teken();focusForm()},
  nieuw(v){if(!mag())return;forms=[];open(v,null,v==='element'?{y:'proces'}:{});teken();focusForm()},
  nieuwvar(){if(!mag())return;forms=[];open('variant',null,{varSc:[sc]});teken();focusForm()},
  nieuwsys(){if(!mag())return;forms=[];verbind=null;open('element',null,{y:'proces',inVar:[va],inSc:[sc]});teken();focusForm()},
  nieuwpers(){if(!mag())return;forms=[];verbind=null;open('element',null,{y:'persoon',inVar:[va],inSc:[sc]});teken();focusForm()},
  verbind(){if(!mag())return;forms=[];plek=null;stap='';verbind={van:null};teken()},verbindstop(){verbind=null;teken()},
  nieuwt(v){if(!mag())return;forms=[];nieuwT(v);teken();focusForm()},
  nee(v){neeL=neeL===v?null:v;tekenZij();$('#neet')?.focus()},
  neeja(v){const r=$('#neet').value.trim();if(!r){$('#neet').classList.add('mis');$('#neet').focus();return}neeL=null;doe('De uitleg is vastgelegd.',()=>{const e=pak(plek);e.b=((e.b||'')+`\nGeen ${STRIDE[v].n}: ${r}`).trim()});teken()},
  nieuwbij(v,b){if(!mag())return;forms=[];const n=b.dataset.n;open(n,null,n==='maatregel'?{f:v,dekt:[bt]}:{terug:[bt]});teken();focusForm()},
  los(v,b){const r=b.dataset.n;doe(`${v} is losgekoppeld van ${bt}.`,()=>{db.rel[r]=db.rel[r].filter(p=>!(p.includes(v)&&p.includes(bt)))});if(F()&&!F().vuil)forms=[];teken()},
  sub(v,b){const n=b.dataset.n,f=F(),pre={};if(v==='element')Object.assign(pre,{y:n==='over'||n==='el'?'datastroom':'proces'});if(['element','grens'].includes(v)&&scherm==='kaart'){pre.inVar=va?[va]:[];if(v==='element')pre.inSc=sc?[sc]:[]}if(v==='variant'&&scherm==='kaart'&&sc&&f.type!=='scenario')pre.varSc=[sc];open(v,null,pre,{voor:n});teken();focusForm()},
  tog(v,b){const l=F().dr[b.dataset.n],i=l.indexOf(v);i<0?l.push(v):l.splice(i,1);F().vuil=true;tekenZij();document.querySelector(`[data-a=tog][data-v="${v}"]`)?.focus()},
  chipweg(v,b){const n=b.dataset.n;F().dr[n]=F().dr[n].filter(x=>x!==v);F().vuil=true;tekenZij();$('#f_'+n)?.focus()},
  annuleer(){forms.pop();teken();if(F())focusForm()},
  wegvraag(){F().weg=true;tekenZij();$('[data-a=wegja]').scrollIntoView({block:'center'});$('[data-a=wegnee]').focus()},wegnee(){F().weg=false;tekenZij()},
  wegja(){const f=F();if(f.type==='gevolg'&&!f.dr.akk){f.fout={akk:'Bevestig eerst dat de expertgroep dit heeft besloten.'};tekenZij();$('#zij').scrollTo(0,0);return}forms=[];verwijder(f.oud);teken()},
  schuifpa(v){const id=F().oud,l=volgorde().pas,i=l.indexOf(id),j=i+ +v;if(i<0||j<0||j>=l.length)return;[l[i],l[j]]=[l[j],l[i]];doe('De plaats op de kaart is gewijzigd.',()=>{pak(va).po=l});teken()},
  autopa(){doe('De kaart kiest weer zelf de volgorde.',()=>{delete pak(va).po});teken()},
  schuifst(v){schuif('element',plek,+v,stromen());teken()},
  regt(v){if(!mag())return;forms=[];regT=v;zoek='';teken()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset.v,b)});
document.addEventListener('submit',e=>{if(e.target.id!=='form')return;e.preventDefault();bewaar()});
document.addEventListener('input',e=>{const x=e.target,n=x.dataset.f;
  if(x.id==='zoek'){zoek=x.value;const p=x.selectionStart;$('#tabel').innerHTML=tabel();$('#zoek').focus();$('#zoek').setSelectionRange(p,p);return}
  if(!F()||x.tagName==='SELECT')return;
  if(x.dataset.bst){F().dr.bs[x.dataset.bst].t=x.value;F().vuil=true}
  else if(n){F().dr[n]=x.type==='checkbox'?x.checked:x.value;if(x.type!=='checkbox')F().vuil=true;if(n==='id')F().idZelf=true}});
document.addEventListener('change',e=>{const x=e.target,v=x.value,n=x.dataset.f;
  if(x.id==='sc'){if(!mag()){x.value=sc;return}forms=[];if(v==='+'){open('scenario',null);teken();focusForm();return}sc=v;va=varVan(v)[0]?.id;stap='';plek=null;bt=null;verbind=null;teken()}
  else if(x.id==='vasel'){if(!mag()){x.value=va;return}if(v==='+'){x.value=va;A.nieuwvar()}else A.var(v)}
  else if(x.id==='wie'){wie=v;teken()}
  else if(x.id==='drvar')A.drv(v)
  else if(x.id==='pksel'){if(!mag()){teken();return}pk=v;teken()}
  else if(x.dataset.rest){const p=kijk(varVoor(pak(bt)));zetRest(p,bt,x.dataset.rest,v);$('[data-a=undo]').disabled=false;$('[data-a=redo]').disabled=true;$('.rest .melding')?.toggleAttribute('hidden',!oudeRest(p,bt))}
  else if(x.dataset.kw){doe('De reden is bewaard.',()=>pak(x.dataset.kw).kw=v.trim());$('[data-a=undo]').disabled=false;$('[data-a=redo]').disabled=true}
  else if(x.dataset.koppel&&v){const r=x.dataset.koppel;doe(`${v} is gekoppeld aan ${bt}.`,()=>db.rel[r].push(r==='leidt'?[bt,v]:[v,bt]));if(r==='dekt'&&kijk(varVoor(pak(bt)))==='0')pk='alle';if(F()&&!F().vuil)forms=[];teken()}
  else if(x.dataset.bsc){const k=x.dataset.bsc;doe(`De status van ${k.replace('/',' in ')} is gewijzigd.`,()=>{v?db.bs[k]={s:v,t:db.bs[k]?.t||''}:delete db.bs[k]});teken()}
  else if(x.dataset.plek){const {plek:e,pk:k}=x.dataset;plekZet(F().dr,k,e,x.checked);F().vuil=true;tekenZij();[...document.querySelectorAll('[data-plek]')].find(y=>y.dataset.plek===e&&y.dataset.pk===k)?.focus({preventScroll:true})}
  else if(x.dataset.eff!==undefined&&F()?.dr.eff){v?F().dr.eff[x.dataset.eff]=v:delete F().dr.eff[x.dataset.eff];F().vuil=true}
  else if(x.dataset.bs){F().dr.bs[x.dataset.bs]={...F().dr.bs[x.dataset.bs],s:v};F().vuil=true;tekenZij()}
  else if(n&&x.tagName==='SELECT'){const f=F(),d=velden(f.type).find(y=>y.n===n);f.vuil=true;
    if(x.dataset.add){if(v)f.dr[n].push(v)}else if(d.k==='rel'||d.k==='codes')f.dr[n]=v?[v]:[];else f.dr[n]=v;
    if(n==='y'&&!f.oud&&!f.idZelf)f.dr.id=volgendId(f.type,f.dr);
    tekenZij();$('#f_'+n)?.focus()}
});
document.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('svg [role=button]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
  const veld_=e.target.matches?.('input,textarea,select');
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){e.preventDefault();if(scherm!=='start'&&!$('dialog[open]'))e.shiftKey?opslaanAls():opslaan();return}
  if(scherm==='start'||$('dialog[open]'))return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!veld_&&!forms.some(f=>f.vuil)){e.preventDefault();e.shiftKey?A.redo():A.undo()}
  if(e.key==='Escape'){if(veld_)e.target.blur();if(verbind)A.verbindstop();else if(F()&&!F().vuil)A.annuleer();else if(!F()&&bt)A.terug()}
});
addEventListener('resize',()=>{if(bt&&$('#tie'))tie(pak(bt));tekenKaart()});

