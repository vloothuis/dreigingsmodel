/* Van model naar tekst en terug. De app vertrouwt een bestand niet: hij bouwt een nieuw model op met alleen wat past. */
const FORMAAT='dreigingsmodel',VERSIE=2;
const GRENS={bytes:5e6,items:2000,paren:20000,tekst:20000,id:80,naam:200,stromen:200,systemen:100,partijen:30};
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const leegW=v=>v===undefined||v===null||v===''||v===false||Array.isArray(v)&&!v.length;
/* Extra eigenschappen die niet in een formulier staan */
const EXTRA={variant:['po']};

function naarTekst(db,inspring=2){
  const m={};
  TYPEN.forEach(t=>m[t]=db[t].map(x=>{const y={id:x.id};[...velden(t).filter(f=>f.k!=='rel'&&f.k!=='bs').map(f=>f.n),...(EXTRA[t]||[]),'vb'].forEach(k=>{if(!leegW(x[k]))y[k]=x[k]});return y}));
  if(db.focus?.length)m.focus=db.focus;
  m.rel=Object.fromEntries(RELS.map(r=>[r,db.rel[r]]));
  const rij=(o,ks)=>Object.fromEntries(Object.keys(o).sort().map(k=>[k,Object.fromEntries(ks.filter(q=>!leegW(o[k][q])).map(q=>[q,o[k][q]]))]));
  m.bs=rij(db.bs,['s','t']);m.rest=rij(db.rest,['t','b','n','sig']);
  const dk=new Set(db.rel.dekt.map(p=>p.join('/'))),ef_=Object.fromEntries(Object.entries(db.eff||{}).filter(([k,v])=>dk.has(k)&&v.f));if(Object.keys(ef_).length)m.eff=rij(ef_,['f']);
  return JSON.stringify({formaat:FORMAAT,versie:VERSIE,naam:db.naam||'',model:m},null,inspring)+(inspring?'\n':'');
}

/* Geeft {fout} als het bestand niet te openen is, en anders {db, weg}: het model en een lijst van wat niet past. */
function lees(tekst){
  if(tekst.length>GRENS.bytes)return {fout:'Het bestand is te groot. De grens is 5 MB.'};
  let j;try{j=JSON.parse(tekst)}catch{return {fout:'Dit is geen geldig modelbestand. De tekst is geen JSON.'}}
  if(!isObj(j)||j.formaat!==FORMAAT||!isObj(j.model))return {fout:'Dit is geen modelbestand van deze app.'};
  if(!Number.isInteger(j.versie)||j.versie<1)return {fout:'Het bestand heeft geen geldige versie.'};
  if(j.versie>VERSIE)return {fout:`Dit bestand is gemaakt met een nieuwere versie van de app (${j.versie}). Deze app kent versie ${VERSIE}.`};
  const m=j.model,db=leegModel(),weg=[],mis=s=>weg.push(s),toon=x=>knipT(typeof x==='string'?x:JSON.stringify(x)??'niets');
  const oud=j.versie<VERSIE;for(let v=j.versie;v<VERSIE;v++)MIGRATIES[v](j).forEach(mis);j.versie=VERSIE;
  const tekstW=(v,max,w)=>{if(leegW(v))return '';if(typeof v!=='string'&&typeof v!=='number'){mis(`${w}: geen tekst`);return ''}v=String(v);if(v.length>max){mis(`${w}: de tekst is langer dan ${max} tekens en wordt afgekapt`);v=v.slice(0,max)}return v};
  const idOk=(id,p)=>typeof id==='string'&&id.length<=GRENS.id&&new RegExp('^'+p+'[A-Za-z0-9-]+$').test(id);
  const verwijs=(id,t)=>[].concat(t).some(t=>t==='element'?idOk(id,'[EF]'):idOk(id,SCH[t].p));
  const lijst=(v,w)=>{if(leegW(v))return [];if(!Array.isArray(v)){mis(`${w}: geen lijst`);return []}return v};
  db.naam=tekstW(j.naam,GRENS.naam,'Naam van het model');
  Object.keys(m).filter(k=>!TYPEN.includes(k)&&!['rel','bs','rest','focus','eff'].includes(k)).forEach(k=>mis(`Onbekend onderdeel ${toon(k)}`));
  db.focus=[...new Set(lijst(m.focus,'Nu aan de beurt'))].filter(k=>typeof k==='string'&&!!k.trim()&&k.length<=GRENS.tekst||(mis(`Nu aan de beurt: ongeldige transactie ${toon(k)}`),false)).slice(0,GRENS.items);
  const soort=new Map();
  for(const t of TYPEN){
    const l=lijst(m[t],SCH[t].lp);if(l.length>GRENS.items)return {fout:`Het bestand heeft te veel items: ${SCH[t].lp.toLowerCase()} (${l.length}). De grens is ${GRENS.items}.`};
    db[t]=[];
    const vs=velden(t).filter(f=>f.k!=='rel'&&f.k!=='bs'),bekend=new Set(['id','vb',...vs.map(f=>f.n),...(EXTRA[t]||[])]);
    for(const x of l){
      if(!isObj(x)){mis(`${SCH[t].l}: geen geldig item`);continue}
      const p=t==='element'?(x.y==='datastroom'?'F':'E'):SCH[t].p;
      if(!idOk(x.id,p)){mis(`${SCH[t].l} ${toon(x.id)}: de ID past niet bij deze soort`);continue}
      if(soort.has(x.id)){mis(`${SCH[t].l} ${x.id}: deze ID komt twee keer voor`);continue}
      const y={id:x.id};
      Object.keys(x).filter(k=>!bekend.has(k)).forEach(k=>mis(`${x.id}: onbekend veld ${toon(k)}`));
      for(const f of vs){const v=Object.hasOwn(x,f.n)?x[f.n]:undefined,w=`${x.id}, ${f.l}`;
        if(f.k==='enum'){y[f.n]='';if(!leegW(v)){if(typeof v==='string'&&Object.hasOwn(f.o,v))y[f.n]=v;else mis(`${w}: onbekende keuze ${toon(v)}`)}}
        else if(f.k==='multi'){y[f.n]=[...new Set(lijst(v,w))].filter(q=>typeof q==='string'&&Object.hasOwn(f.o,q)||(mis(`${w}: onbekende keuze ${toon(q)}`),false))}
        else if(f.k==='codes'){y[f.n]=[...new Set(lijst(v,w))].filter(q=>verwijs(q,f.ref)||(mis(`${w}: ongeldige ID ${toon(q)}`),false));if(f.max===1&&y[f.n].length>1){mis(`${w}: alleen ${y[f.n][0]} blijft staan`);y[f.n]=y[f.n].slice(0,1)}}
        else if(f.k==='ref'){y[f.n]='';if(!leegW(v)){if(verwijs(v,f.ref))y[f.n]=v;else mis(`${w}: ongeldige ID ${toon(v)}`)}}
        else if(f.k==='num'){const q=tekstW(v,20,w);if(q&&!/^\d+$/.test(q))mis(`${w}: geen getal`);y[f.n]=/^\d+$/.test(q)?q:''}
        else y[f.n]=tekstW(v,GRENS.tekst,w)}
      if(t==='element'&&!y.y){mis(`${x.id}: de soort ontbreekt`);continue}
      if(x.vb===1||x.vb===true)y.vb=1;
      if(t==='variant'&&!leegW(x.po)){const po=[...new Set(lijst(x.po,`${x.id}, volgorde`))].filter(q=>idOk(q,'PA'));if(po.length)y.po=po}
      soort.set(x.id,t);db[t].push(y);
    }
  }
  const G=isObj(m.rel)?m.rel:{},E=perId(db.element),isS=id=>E.get(id)?.y==='datastroom',heeft=(id,t)=>[].concat(t).includes(soort.get(id));
  Object.keys(G).filter(k=>!RELS.includes(k)).forEach(k=>mis(`Onbekende relatie ${toon(k)}`));
  /* welke soort hoort aan welke kant: uit het formulier van de soort aan het begin */
  const KANT={};TYPEN.forEach(t=>velden(t).filter(f=>f.k==='rel').forEach(f=>{const k=KANT[f.n]??=[[],[],0];k[f.uit?0:1].push(t);k[f.uit?1:0].push(...[].concat(f.ref));if(f.uit&&f.max)k[2]=1}));
  for(const r of RELS){
    const l=lijst(G[r],`Relatie ${r}`);if(l.length>GRENS.paren)return {fout:`Het bestand heeft te veel koppelingen (${r}: ${l.length}). De grens is ${GRENS.paren}.`};
    const gezien=new Set(),eerste=new Set(),[a,b,een]=KANT[r];db.rel[r]=[];
    for(const p of l){
      if(!Array.isArray(p)||p.length!==2||!heeft(p[0],a)||!heeft(p[1],b)){mis(`Koppeling ${r} ${toon(p)}: een van de twee bestaat niet of heeft de verkeerde soort`);continue}
      const [x,y]=p,k=x+'/'+y;
      if((r==='van'||r==='naar')&&(!isS(x)||isS(y))||r==='over'&&!isS(x)||r==='bijPa'&&isS(x)){mis(`Koppeling ${r} ${toon(p)}: dit past niet bij een ${isS(x)?'stroom':'systeem'}`);continue}
      if(gezien.has(k)){mis(`Koppeling ${r} ${toon(p)}: staat er dubbel in`);continue}
      if(een&&eerste.has(x)){mis(`Koppeling ${r} ${toon(p)}: ${x} heeft er al een`);continue}
      gezien.add(k);eerste.add(x);db.rel[r].push([x,y]);
    }
  }
  /* een maatregel kan niet, ook niet via andere, uit zichzelf bestaan */
  const kr=kring(db.rel.bevat);if(kr.size){kr.forEach(p=>mis(`Koppeling bevat ${toon(p)}: dan bestaat ${p[0]} via andere maatregelen uit zichzelf. Deze koppeling valt weg.`));db.rel.bevat=db.rel.bevat.filter(p=>!kr.has(p))}
  /* een stroom heeft één begin en één eind, en dat zijn twee verschillende systemen */
  const V=new Map(db.rel.van),N=new Map(db.rel.naar),krom=new Set(db.element.filter(e=>e.y==='datastroom'&&(V.has(e.id)!==N.has(e.id)||V.has(e.id)&&V.get(e.id)===N.get(e.id))).map(e=>e.id));
  if(krom.size){krom.forEach(id=>mis(`Stroom ${id}: alleen het begin of alleen het eind is ingevuld, of beide zijn hetzelfde systeem`));db.element=db.element.filter(e=>!krom.has(e.id));RELS.forEach(r=>db.rel[r]=db.rel[r].filter(p=>!krom.has(p[0])&&!krom.has(p[1])))}
  /* grenzen per variant, zodat de kaart snel blijft */
  const tel=new Map();db.rel.inVar.forEach(([e,v])=>{const x=perId(db.element).get(e);if(x){const q=tel.get(v)||[0,0];q[x.y==='datastroom'?0:1]++;tel.set(v,q)}});
  for(const [v,[f,k]] of tel)if(f>GRENS.stromen||k>GRENS.systemen)return {fout:`Variant ${v} is te groot voor de kaart: ${f} stromen en ${k} systemen. De grens is ${GRENS.stromen} stromen en ${GRENS.systemen} systemen.`};
  if(db.partij.length>GRENS.partijen)return {fout:`Het bestand heeft ${db.partij.length} partijen. De grens is ${GRENS.partijen}.`};
  const sleutels=(o,w,a,b,fn)=>{if(o===undefined)return;if(!isObj(o)){mis(`${w}: geen geldig onderdeel`);return}Object.keys(o).forEach(k=>{const [x,y,z]=k.split('/');if(z!==undefined||!heeft(x,a)||!heeft(y,b)||!isObj(o[k])){mis(`${w} ${toon(k)}: hoort bij iets dat niet bestaat`);return}fn(k,o[k])})};
  const keus=(v,o,w)=>{if(leegW(v))return '';if(typeof v==='string'&&Object.hasOwn(o,v))return v;mis(`${w}: onbekende keuze ${toon(v)}`);return ''};
  sleutels(m.bs,'Beschikbaarheid','maatregel','context',(k,b)=>{const s=keus(b.s,STATUS,`Beschikbaarheid ${k}`);if(s)db.bs[k]={s,t:tekstW(b.t,GRENS.tekst,`Beschikbaarheid ${k}`)}});
  sleutels(m.eff,'Effect','maatregel','bedreiging',(k,r)=>{const f=keus(r.f,FUNCTIES,`Effect ${k}`);if(f)db.eff[k]={f}});
  sleutels(m.rest,'Restrisico','maatregel','bedreiging',(k,r)=>{db.rest[k]={t:tekstW(r.t,GRENS.tekst,`Restrisico ${k}`),b:keus(r.b,BESLUIT,`Restrisico ${k}`),n:tekstW(r.n,GRENS.tekst,`Restrisico ${k}`),sig:lijst(r.sig,`Restrisico ${k}`).filter(q=>verwijs(q,'maatregel'))}});
  return {db,weg,oud};
}
const knipT=s=>{s=String(s);return s.length>60?s.slice(0,58)+'…':s};
/* Migraties: stap N zet een bestand van versie N om naar N+1, voor de controle. Elke stap geeft meldingen terug.
   Wijzig je het formaat? Verhoog dan VERSIE en voeg een stap toe voor de oude versie. */
const MIGRATIES={
  /* versie 1 had pakketten. Elk pakket wordt een samengestelde maatregel met ID M + pakket-ID. Variant, keuze en reden komen in de beschrijving. */
  1:j=>{const m=j.model,uit=[],mis=s=>uit.push(s);
  const l=Array.isArray(m.pakket)?m.pakket.filter(p=>isObj(p)&&typeof p.id==='string'&&p.id):[];delete m.pakket;if(!l.length)return uit;
  const bezet=new Set(TYPEN.flatMap(t=>Array.isArray(m[t])?m[t].map(x=>isObj(x)?x.id:''):[])),nw=new Map,tekst=v=>typeof v==='string'?v.trim():'';
  const V=new Map((Array.isArray(m.variant)?m.variant:[]).filter(isObj).map(v=>[v.id,tekst(v.t)]));
  if(m.maatregel===undefined)m.maatregel=[];
  l.forEach(p=>{if(nw.has(p.id))return;let id='M'+p.id;while(bezet.has(id))id+='x';bezet.add(id);nw.set(p.id,id);
    const va=(Array.isArray(p.va)?p.va:[]).filter(v=>typeof v==='string'),b=[tekst(p.b),va.length?`Was een pakket voor ${va.length>1?'de varianten':'variant'} ${va.map(v=>v+(V.get(v)?` (${V.get(v)})`:'')).join(', ')}.`:'',p.gekozen===true?'Was gekozen.':'',tekst(p.kw)?`Waarom gekozen: ${tekst(p.kw)}`:''].filter(Boolean).join('\n\n');
    const x={id,t:tekst(p.t)||p.id};if(b)x.b=b;if(p.vb===1||p.vb===true)x.vb=1;if(Array.isArray(m.maatregel))m.maatregel.push(x)});
  if(isObj(m.rel)&&Array.isArray(m.rel.bevat))m.rel.bevat=m.rel.bevat.map(q=>Array.isArray(q)&&nw.has(q[0])?[nw.get(q[0]),q[1]]:q);
  if(isObj(m.rest))m.rest=Object.fromEntries(Object.entries(m.rest).map(([k,v])=>{const [a,...z]=k.split('/');return [nw.has(a)?[nw.get(a),...z].join('/'):k,v]}));
  mis(`Dit bestand komt uit een oudere versie van de app. Pakketten bestaan niet meer. ${nw.size===1?'Het pakket is nu een samengestelde maatregel':`De ${nw.size} pakketten zijn nu samengestelde maatregelen`}: ${[...nw].map(([a,b])=>`${a} heet nu ${b}`).join(', ')}. Wat er overblijft per bedreiging gaat mee.`);
  return uit}
};
