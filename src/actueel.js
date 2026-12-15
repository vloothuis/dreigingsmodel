/* Actualiseren: het open model vergelijken met een ander model en per verschil kiezen. Het open model (db) verandert pas bij toepassen. */
/* ander: het andere model · verwant: gelijke nummers zijn hetzelfde onderdeel · los en vast: keuzes van de gebruiker over koppelingen · kies: keuze per verschil */
let act=null;
const EERST=['scenario','variant','partij','grens','element','gevolg','bedreiging','maatregel','premortem','pakket','context'];
const PLEKVELD=['el','sc','va','gr'];
const klein=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const actTitel=(t,x)=>t==='element'?klein(tit(x)):t==='bedreiging'?klein(x.t):klein(x.t);
function lijkt(a,b){const A=new Set(a.split(' ')),B_=new Set(b.split(' '));if(!a||!b)return 0;let n=0;A.forEach(w=>B_.has(w)&&n++);return 2*n/(A.size+B_.size)}
const actLijkt=(t,x,y)=>Math.max(lijkt(actTitel(t,x),actTitel(t,y)),x.k&&y.k?lijkt(klein(x.k),klein(y.k)):0);
/* Een nieuwe titel, maar verder een gelijke tekst: dan is het waarschijnlijk hetzelfde onderdeel */
const zelfdeTekst=(t,x,y)=>velden(t).some(f=>(f.k==='area'||f.k==='text')&&!['t','k','code','stap'].includes(f.n)&&String(x[f.n]||'').length>15&&x[f.n]===y[f.n]);
const relVan=(d,r,id)=>paren(d.rel[r])[0].get(id)||[];

function isVerwant(a,b){let n=0,g=0;for(const t of TYPEN)if(t!=='gevolg'){const m=perId(a[t]);b[t].forEach(y=>{const x=m.get(y.id);if(x){n++;if(actLijkt(t,x,y)>=.5)g++}})}return n>0&&g/n>=.5}

/* Geeft paar (ander -> eigen) en id (ander -> nummer in het resultaat) */
function koppelModellen(a,b,{verwant,los,vast}){
  const paar=new Map(),bezet=new Set(),zet=(y,x)=>{paar.set(y,x);bezet.add(x)};
  for(const t of EERST)for(const stroom of t==='element'?[false,true]:[null]){
    const past_=x=>stroom===null||stroomJa(x)===stroom,A_=a[t].filter(past_),B_=b[t].filter(past_),m=perId(a[t]);
    B_.forEach(y=>{const x=m.get(vast[y.id]);if(x&&past_(x)&&!bezet.has(x.id))zet(y.id,x.id)});
    const open=y=>!paar.has(y.id)&&!los[y.id];
    if(verwant||t==='gevolg')B_.filter(open).forEach(y=>{const x=m.get(y.id);if(x&&past_(x)&&!bezet.has(x.id)&&(actLijkt(t,x,y)>=.25||zelfdeTekst(t,x,y)))zet(y.id,x.id)});
    const eenmaal=(l,f)=>{const q=new Map();l.forEach(x=>{const k=f(x);if(k)q.set(k,q.has(k)?null:x)});return q};
    const om=(e,p)=>p?paar.get(e)||'?'+e:e,uiteind=(d,x,p)=>['van','naar'].map(r=>om(relVan(d,r,x.id)[0],p)).join('>')+'|'+relVan(d,'inVar',x.id).map(v=>om(v,p)).sort();
    const sA=x=>actTitel(t,x)&&actTitel(t,x)+(stroom?'|'+uiteind(a,x):''),sB=y=>actTitel(t,y)&&actTitel(t,y)+(stroom?'|'+uiteind(b,y,1):'');
    const qa=eenmaal(A_.filter(x=>!bezet.has(x.id)),sA),qb=eenmaal(B_.filter(open),sB);qb.forEach((y,k)=>{const x=qa.get(k);if(y&&x)zet(y.id,x.id)});
  }
  const id=new Map(paar),op=new Set(TYPEN.flatMap(t=>a[t].map(x=>x.id)));TYPEN.forEach(t=>b[t].forEach(y=>{if(!paar.has(y.id)&&!op.has(y.id)){id.set(y.id,y.id);op.add(y.id)}}));
  const hoog={};op.forEach(i=>{const m=/^(.*?)(\d+)$/.exec(i);if(m&&m[2].length<9)hoog[m[1]]=Math.max(hoog[m[1]]||0,+m[2])});
  TYPEN.forEach(t=>b[t].forEach(y=>{if(id.has(y.id))return;const m=/^(.*?)(\d+)$/.exec(y.id),v=m&&m[2].length<9?m[1]:y.id+'-',br=m?m[2].length:1;let n;do n=v+String(hoog[v]=(hoog[v]||0)+1).padStart(br,'0');while(op.has(n));op.add(n);id.set(y.id,n)}));
  return {paar,id};
}

const zelfde=(p,q)=>JSON.stringify(p)===JSON.stringify(q),opRij=l=>[...l].sort();
/* Alle verschillen, steeds opnieuw uit het open model berekend. Waarden van het andere model staan al in de nummers van het resultaat. */
function verschillen(){
  const a=db,b=act.ander,{paar,id}=koppelModellen(a,b,act),terug_=new Map([...paar].map(([y,x])=>[x,y])),naarR=l=>(l||[]).map(q=>id.get(q)||q);
  const uit={paar,id,nieuw:[],anders:[],alleen:[],gelijk:0,volgorde:false};
  TYPEN.forEach(t=>b[t].forEach(y=>{if(!paar.has(y.id))uit.nieuw.push({t,y,id:id.get(y.id)})}));
  const bekendA=new Set(paar.values());
  const veldV=(t,x,y)=>{
    const l=[],voeg=(n,lb,va_,vb_,o={})=>{if(!zelfde(va_,vb_))l.push({n,l:lb,a:va_,b:vb_,...o})};
    for(const f of velden(t)){
      if(f.k==='bs'||f.als&&!f.als(x)&&!f.als(y)||f.k==='rel'&&!f.uit)continue;
      if(t==='bedreiging'&&PLEKVELD.includes(f.n)){if(f.n!=='el')continue;
        const A_={},B_={};PLEKVELD.forEach(k=>{A_[k]=opRij((x[k]||[]).filter(q=>bekendA.has(q)));B_[k]=opRij(naarR(y[k]).filter(q=>bekendA.has(q)))});
        voeg('el',f.l,A_,B_,{k:'plek',lijst:1});continue}
      if(f.k==='rel'||f.k==='codes'){const een=f.max===1,va_=f.k==='rel'?relVan(a,f.n,x.id):x[f.n]||[],vb_=naarR(f.k==='rel'?relVan(b,f.n,y.id):y[f.n]);
        if(een)voeg(f.n,f.l,[...va_],vb_,{k:f.k,f});else voeg(f.n,f.l,opRij(va_.filter(q=>bekendA.has(q))),opRij(vb_.filter(q=>bekendA.has(q))),{k:f.k,f,lijst:1});continue}
      if(f.k==='multi'){voeg(f.n,f.l,opRij(x[f.n]||[]),opRij(y[f.n]||[]),{k:f.k,f,lijst:1});continue}
      voeg(f.n,f.l,String(x[f.n]??''),f.k==='ref'?(id.get(y[f.n])||y[f.n]||''):String(y[f.n]??''),{k:f.k,f});
    }
    if(t==='pakket')voeg('gekozen','Gekozen pakket',!!x.gekozen,!!y.gekozen,{k:'janee'});
    if(t==='variant')voeg('po','Volgorde van de partijen',x.po||[],naarR(y.po),{k:'codes'});
    return l};
  TYPEN.forEach(t=>a[t].forEach(x=>{const y=perId(b[t]).get(terug_.get(x.id));if(!y){uit.alleen.push({t,x});return}const v=veldV(t,x,y);if(v.length)uit.anders.push({t,x,y,s:y.id,v});else uit.gelijk++}));
  /* beschikbaarheid en restrisico staan apart, met twee nummers als sleutel */
  for(const [o,lb,vs] of [['bs','Beschikbaarheid',[['s','Status'],['t','Toelichting']]],['rest','Restrisico',[['t','Wat kan de bronhouder nog overkomen?'],['b','Besluit'],['n','Toelichting']]],['eff','Effect',[['f','Effect']]]])
    Object.keys(b[o]||{}).forEach(k=>{const r=k.split('/').map(q=>id.get(q)),s=r.join('/'),y=b[o][k],x=(a[o]||{})[s];
      if(!x){uit.nieuw.push({t:o,y,id:s,delen:r,sl:k});return}
      const v=vs.map(([n,l])=>({n,l,a:x[n]||'',b:y[n]||'',k:n==='b'?'besluit':n==='s'?'status':n==='f'?'functie':'area'})).filter(q=>q.a!==q.b);if(v.length)uit.anders.push({t:o,x:{id:s},y,s:k,v});else uit.gelijk++});
  if(act.verwant&&(a.naam||'')!==(b.naam||''))uit.anders.unshift({t:'model',x:{id:'naam'},y:b,s:'naam',v:[{n:'naam',l:'Naam van het model',a:a.naam||'',b:b.naam||'',k:'text'}]});
  const pa_=a.element.filter(stroomJa).filter(x=>bekendA.has(x.id)).map(x=>x.id),pb_=b.element.filter(stroomJa).filter(y=>paar.has(y.id)).map(y=>paar.get(y.id));uit.volgorde=!zelfde(pa_,pb_);
  return uit;
}
const leegA=v=>v===''||v===false||Array.isArray(v)&&!v.length||!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(q=>!q.length);
const kN=n=>'n:'+n.t+':'+(n.sl||n.y.id),kV=(i,v)=>'v:'+i.t+':'+i.s+':'+v.n,kW=w=>'w:'+w.x.id;
const keuzeN=n=>act.kies[kN(n)]??(n.t!=='gevolg'),keuzeV=(i,v)=>act.kies[kV(i,v)]??(leegA(v.a)?'b':'a');
/* Welke nieuwe onderdelen gaan echt mee? Een stroom niet zonder begin en eind, een restrisico niet zonder pakket en bedreiging. */
function gaatMee(D){
  const er=new Set(TYPEN.flatMap(t=>db[t].map(x=>x.id))),mist=new Map(),mee=new Set(D.nieuw.filter(keuzeN).map(n=>n.id));
  const heeft=i=>er.has(i)||mee.has(i);
  D.nieuw.filter(keuzeN).forEach(n=>{const nodig=n.t==='element'&&stroomJa(n.y)?['van','naar'].map(r=>D.id.get(relVan(act.ander,r,n.y.id)[0])):n.delen||[],m=nodig.filter(q=>!heeft(q));if(m.length){mist.set(n.id,m);mee.delete(n.id)}});
  D.nieuw.filter(n=>n.delen&&mee.has(n.id)&&n.delen.some(q=>!heeft(q))).forEach(n=>{mist.set(n.id,n.delen.filter(q=>!heeft(q)));mee.delete(n.id)});
  return {mee,mist};
}

/* Het nieuwe model. Verandert db niet. */
function voegSamen(D){
  const r=JSON.parse(JSON.stringify(db)),b=act.ander,{mee}=gaatMee(D),naarR=l=>(l||[]).map(q=>D.id.get(q)||q),nwB=new Set(D.nieuw.map(n=>n.id));
  if(!r.focus?.length)r.focus=[...(b.focus||[])];
  for(const t of TYPEN){
    /* nieuw komt na het onderdeel dat er in het andere model voor staat, zodat de volgorde van de stromen klopt */
    let na=-1;b[t].forEach(y=>{const i=D.id.get(y.id);if(D.paar.has(y.id)){const p=r[t].findIndex(x=>x.id===i);if(p>=0)na=Math.max(na,p);return}
      if(!mee.has(i))return;const x=JSON.parse(JSON.stringify(y));x.id=i;velden(t).forEach(f=>{if(f.k==='codes')x[f.n]=naarR(x[f.n]);if(f.k==='ref'&&x[f.n])x[f.n]=D.id.get(x[f.n])||x[f.n]});if(x.po)x.po=naarR(x.po);
      r[t].splice(++na,0,x);if(na===0&&r[t].length>1&&!b[t].some(q=>D.paar.has(q.id))){r[t].push(r[t].shift());na=r[t].length-1}});
  }
  const er=new Set(TYPEN.flatMap(t=>r[t].map(x=>x.id))),oud=new Set(TYPEN.flatMap(t=>db[t].map(x=>x.id))),plat=new Map(TYPEN.flatMap(t=>r[t].map(x=>[x.id,x]))),rp=id=>plat.get(id);
  /* velden van bestaande onderdelen */
  for(const i of D.anders)for(const v of i.v){const k=keuzeV(i,v);if(k==='a')continue;
    if(i.t==='model'){r.naam=v.b;continue}
    if(i.t==='bs'||i.t==='rest'||i.t==='eff'){r[i.t][i.x.id][v.n]=v.b;continue}
    const x=rp(i.x.id),meng=(al,va_,vb_)=>{const w=k==='s'?[...al,...vb_.filter(q=>!al.includes(q))]:[...al.filter(q=>!va_.includes(q)||vb_.includes(q)),...vb_.filter(q=>!al.includes(q))];return w.filter(q=>er.has(q)||al.includes(q))};
    if(v.k==='plek')PLEKVELD.forEach(p=>x[p]=meng(x[p]||[],v.a[p],v.b[p]));
    else if(v.k==='multi')x[v.n]=k==='s'?[...new Set([...v.a,...v.b])]:v.b;
    else if(v.n==='gekozen'){if(v.b)r.pakket.forEach(p=>{if(p.va[0]===x.va[0])delete p.gekozen});if(v.b)x.gekozen=true;else delete x.gekozen}
    else if(v.n==='po'){const l=v.b.filter(q=>er.has(q));if(l.length)x.po=l;else delete x.po}
    else if(v.k==='rel'){const al=r.rel[v.n].filter(p=>p[0]===x.id).map(p=>p[1]),nw=v.lijst?meng(al,v.a,v.b):v.b.filter(q=>er.has(q));if(!v.lijst&&!nw.length&&v.b.length)continue;r.rel[v.n]=[...r.rel[v.n].filter(p=>p[0]!==x.id),...nw.map(q=>[x.id,q])]}
    else if(v.k==='codes')x[v.n]=v.lijst?meng(x[v.n]||[],v.a,v.b):v.b.filter(q=>er.has(q));
    else if(v.k==='ref'){if(!v.b||er.has(v.b))x[v.n]=v.b}
    else x[v.n]=v.b}
  /* koppelingen met een nieuw onderdeel gaan mee als beide kanten er zijn */
  const een=new Set(TYPEN.flatMap(t=>velden(t).filter(f=>f.k==='rel'&&f.uit&&f.max===1).map(f=>f.n)));
  RELS.forEach(n=>b.rel[n].forEach(([p,q])=>{const x=D.id.get(p),y=D.id.get(q);if(!(mee.has(x)||mee.has(y)&&!een.has(n))||!er.has(x)||!er.has(y)||r.rel[n].some(z=>z[0]===x&&z[1]===y))return;r.rel[n].push([x,y])}));
  /* verwijzingen in velden: bij een nieuw onderdeel alleen naar wat bestaat, bij een bestaand onderdeel ook naar het nieuwe */
  TYPEN.forEach(t=>b[t].forEach(y=>{const x=rp(D.id.get(y.id));if(!x)return;const nw=mee.has(x.id);velden(t).forEach(f=>{
    if(f.k==='codes'){if(nw)x[f.n]=(x[f.n]||[]).filter(q=>er.has(q));else if(f.max!==1)naarR(y[f.n]).filter(q=>mee.has(q)&&nwB.has(q)&&!(x[f.n]||[]).includes(q)).forEach(q=>x[f.n]=[...(x[f.n]||[]),q])}
    if(f.k==='ref'&&nw&&x[f.n]&&!er.has(x[f.n]))x[f.n]=''});if(nw&&x.po){x.po=x.po.filter(q=>er.has(q));if(!x.po.length)delete x.po}}));
  const ja=new Set(r.pakket.filter(p=>p.gekozen&&oud.has(p.id)).map(p=>p.va[0]));r.pakket.forEach(p=>{if(p.gekozen&&!oud.has(p.id)){if(!p.va[0]||ja.has(p.va[0]))delete p.gekozen;else ja.add(p.va[0])}});
  D.nieuw.filter(n=>n.delen&&mee.has(n.id)).forEach(n=>{const o=JSON.parse(JSON.stringify(n.y));if(o.sig)o.sig=naarR(o.sig).filter(q=>er.has(q));r[n.t][n.id]=o});
  return r;
}
const teWissen=D=>D.alleen.filter(w=>act.kies[kW(w)]);

/* --- Beginnen en toepassen --- */
async function actualiseer(){
  if(!formulierKlaar())return;
  const k=await vraag('Actualiseren',P('Vergelijk dit model met een ander model. Je ziet daarna alle verschillen en kiest zelf wat je overneemt. Er verandert nog niets.'),[['best','Kies een bestand'],['start','Gebruik het startmodel'],['','Annuleer']]);if(!k)return;
  let tekst=STARTMODEL,naam_='Startmodel';
  if(k==='best'){let q;try{q=await kiesBestand()}catch(e){if(e.name!=='AbortError')await meld('Openen lukt niet',P('De browser kon het bestand niet lezen.'));return}const i=await leesBestand(q.f);if(!i)return;tekst=i.tekst;naam_=q.f.name}
  const m=await controleer(tekst,true);if(m)beginAct(m.db,naam_);
}
function beginAct(ander,bestand,{vast={},lijst=false}={}){act={ander,bestand,lijst,verwant:lijst||isVerwant(db,ander),los:{},vast,kies:{},tab:'',alles:{},open:{}};const D=verschillen();act.tab=D.anders.length?'anders':'nieuw';scherm='act';bt=null;forms=[];teken();$('.act h1')?.focus()}
async function pasToe(){
  const D=verschillen(),r=voegSamen(D),weg=teWissen(D).map(w=>w.x.id),oudDb=db;
  const proef=lees(naarTekst(r));
  if(proef.fout||proef.weg.length){await meld('Overnemen lukt niet',P('Het resultaat is geen geldig model. Er is niets veranderd.')+`<ul class="wegl">${(proef.fout?[proef.fout]:proef.weg.slice(0,20)).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`);return}
  if(db!==oudDb)return;
  const n=hoeveel(D);act=null;scherm=thuis();
  doe(n?`Overgenomen: ${n}.`:'Er is niets veranderd.',()=>{db=r;weg.forEach(i=>{if(!typeVan(i))return;[...aanhang(i).map(x=>x.id),i].forEach(x=>{const y=typeVan(x);if(!y)return;vervang(x,null);db[y]=db[y].filter(z=>z.id!==x)})})});teken();
}
function hoeveel(D){const {mee}=gaatMee(D),n=mee.size,v=D.anders.reduce((s,i)=>s+i.v.filter(q=>keuzeV(i,q)!=='a').length,0),w=teWissen(D).length;
  return [n&&`${n} ${n>1?'nieuwe onderdelen':'nieuw onderdeel'}`,v&&`${v} ${v>1?'gewijzigde velden':'gewijzigd veld'}`,w&&`${w} ${w>1?'verwijderingen':'verwijdering'}`].filter(Boolean).join(', ')}

/* --- Scherm --- */
/* Woorden die in de ander niet staan, krijgen een markering */
function markeer(a,b){
  const A_=a.split(/(\s+)/),B_=b.split(/(\s+)/);if(!a||!b||A_.length>800||B_.length>800)return [esc(a),esc(b)];
  const n=A_.length,m=B_.length,T=Array.from({length:n+1},()=>new Uint16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=A_[i]===B_[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  const ma=[],mb=[];let i=0,j=0;while(i<n||j<m){if(i<n&&j<m&&A_[i]===B_[j]){ma[i++]=0;mb[j++]=0}else if(j>=m||i<n&&T[i+1][j]>=T[i][j+1])ma[i++]=1;else mb[j++]=1}
  const bouw_=(W,q)=>{let s='',aan=false;W.forEach((w,k)=>{const x=q[k]&&w.trim();if(x&&!aan){s+='<mark>';aan=true}if(!x&&aan&&w.trim()){s+='</mark>';aan=false}s+=esc(w)});return s+(aan?'</mark>':'')};
  return [bouw_(A_,ma),bouw_(B_,mb)];
}
function actNaam(D){const m=new Map();TYPEN.forEach(t=>act.ander[t].forEach(y=>m.set(D.id.get(y.id),[y,t,D.paar.has(y.id)])));
  const nm=(x,t)=>t==='bedreiging'?SCH.bedreiging.n(x):tit(x);
  return id=>{const e=pak(id),q=m.get(id);return e?`${id} ${korter(naam(e),70)}`:q?`${id} ${korter(nm(...q),70)}${q[2]?'':' (nieuw)'}`:`${id} (bestaat niet)`}}
function actWaarde(v,w,nm){
  if(v.k==='plek'){const alleenEl=!zelfde(v.a.el,v.b.el);return (alleenEl?w.el:PLEKVELD.slice(1).flatMap(p=>w[p])).map(nm)}
  if(v.k==='janee')return w?'Ja':'Nee';if(v.k==='besluit')return BESLUIT[w]||'';if(v.k==='functie')return FUNCTIES[w]||'';if(v.k==='status')return STATUS[w]||'';
  if(v.k==='rel'||v.k==='codes')return w.map(nm);if(v.k==='ref')return w?nm(w):'';if(v.k==='multi')return w.map(q=>v.f.o[q]);if(v.k==='enum')return v.f.o[w]||'';return w}
function actVeld(i,v,nm){
  const k=keuzeV(i,v),n=esc(kV(i,v)),A_=actWaarde(v,v.a,nm),B_=actWaarde(v,v.b,nm),L=Array.isArray(A_);let [ha,hb]=L?[0,0]:markeer(String(A_),String(B_));
  if(L){const li=(l,o)=>l.length?`<ul>${l.map(q=>`<li>${o.includes(q)?esc(q):`<mark>${esc(q)}</mark>`}</li>`).join('')}</ul>`:'';ha=li(A_,B_);hb=li(B_,A_)}
  const keus=(w,l,h)=>`<label class="kz ${k===w?'aan':''}"><input type="radio" name="${n}" data-act="${n}" value="${w}" ${k===w?'checked':''}><span><b>${l}</b>${h?`<span class="wrd">${h}</span>`:'<span class="wrd leegw">Leeg</span>'}</span></label>`;
  return `<fieldset class="av"><legend>${esc(v.l)}</legend><div>${keus('a','Laat staan',ha)}${keus('b','Neem over',hb)}</div>${v.lijst?`<label class="kz beide ${k==='s'?'aan':''}"><input type="radio" name="${n}" data-act="${n}" value="s" ${k==='s'?'checked':''}><span><b>Voeg samen</b>: houd die van jou en voeg de andere toe</span></label>`:''}</fieldset>`}
const actSoort=t=>t==='bs'?'Beschikbaarheid':t==='rest'?'Restrisico’s':t==='eff'?'Effecten':t==='model'?'Model':SCH[t].lp;
function actNieuwDetail(n,D,nm){
  if(n.delen)return Object.entries({t:'Tekst',s:'Status',b:'Besluit',n:'Toelichting'}).filter(([q])=>n.y[q]).map(([q,l])=>`<dt>${l}</dt><dd>${esc(q==='s'?STATUS[n.y.s]:q==='b'?BESLUIT[n.y.b]:n.y[q])}</dd>`).join('');
  const b=act.ander,y=n.y,naarR=l=>(l||[]).map(q=>D.id.get(q)||q);
  return velden(n.t).filter(f=>f.k!=='bs'&&(!f.als||f.als(y))).map(f=>{const r=f.k==='rel',w=r?naarR((paren(b.rel[f.n])[f.uit?0:1].get(y.id))||[]):f.k==='codes'?naarR(y[f.n]):f.k==='ref'&&y[f.n]?D.id.get(y[f.n])||y[f.n]:f.k==='multi'?y[f.n]||[]:y[f.n]??'',x=actWaarde({...f,f,k:f.k},w,nm);
    return (Array.isArray(x)?x.length:x)?`<dt>${esc(f.l)}</dt><dd>${Array.isArray(x)?x.map(esc).join('<br>'):esc(x)}</dd>`:''}).join('')}
function actScherm(){
  const D=verschillen(),nm=actNaam(D),{mist}=gaatMee(D),tot=hoeveel(D);
  if(!act.verwant&&act.tab==='alleen')act.tab='anders';
  const tabs=[['anders','Gewijzigd',D.anders.length],['nieuw','Nieuw',D.nieuw.length],...(act.verwant?[['alleen','Alleen in jouw model',D.alleen.length]]:[])];
  const lijst_=D[act.tab],groepen=['model',...TYPEN,'bs','rest','eff'].map(t=>[t,lijst_.filter(i=>i.t===t)]).filter(g=>g[1].length),MAX=60;
  const knopA=(a,t,w,l)=>`<button class="link" data-a="${a}" data-v="${t}" data-n="${w}">${l}</button>`;
  const vrijeA=t=>D.alleen.filter(w=>w.t===t).map(w=>w.x);
  const itemAnders=i=>{const ander=i.s!==i.x.id&&!['bs','rest','eff','model'].includes(i.t);
    return `<article><h4>${i.t==='model'?'Naam':esc(['bs','rest','eff'].includes(i.t)?i.x.id.split('/').map(nm).join(' bij '):nm(i.x.id))}</h4>${ander?`<p class="h">In het andere model: ${esc(i.s)}.</p>`:''}${i.v.map(v=>actVeld(i,v,nm)).join('')}${TYPEN.includes(i.t)&&i.t!=='gevolg'?`<button class="link" data-a="actlos" data-v="${esc(i.s)}">Dit zijn twee verschillende onderdelen</button>`:''}</article>`};
  const itemNieuw=n=>{const k=esc(kN(n)),aan=keuzeN(n),m=mist.get(n.id),vr=TYPEN.includes(n.t)?vrijeA(n.t).filter(x=>n.t!=='element'||stroomJa(x)===stroomJa(n.y)):[],t=n.delen?n.delen.map(nm).join(' bij '):nm(n.id).replace(/ \(nieuw\)$/,'');
    return `<article class="nw"><label class="vink"><input type="checkbox" data-act="${k}" ${aan?'checked':''}><span><b>${esc(t)}</b>${n.y.id&&n.y.id!==n.id?`<small>Heet ${esc(n.y.id)} in het andere model. Dat nummer is hier al bezet${pak(n.y.id)?` door: ${esc(korter(naam(pak(n.y.id)),70))}`:''}.</small>`:''}${m?`<small class="nodig">Gaat niet mee: ${esc(m.map(nm).join(', '))} ontbreekt.</small>`:''}</span></label>${act.verwant&&vr.some(x=>x.id===n.y.id)?`<button class="link" data-a="actzelfde" data-v="${esc(n.y.id)}">Dit is hetzelfde onderdeel als ${esc(n.y.id)} van mij</button>`:''}<details data-dk="${k}" ${act.open?.[kN(n)]?'open':''}><summary>Bekijk</summary><dl>${actNieuwDetail(n,D,nm)}</dl>${vr.length?`<label class="zelfde">Hetzelfde als een onderdeel van jou? <select data-actvast="${esc(n.y.id)}"><option value="">Nee, dit is nieuw</option>${vr.slice(0,300).map(x=>`<option value="${esc(x.id)}">${esc(x.id+' '+korter(naam(x),60))}</option>`).join('')}</select></label>`:''}${act.los[n.y.id]?`<button class="link" data-a="actkoppel" data-v="${esc(n.y.id)}">Koppel weer zoals eerst</button>`:''}</details></article>`};
  const itemAlleen=w=>`<article class="nw"><label class="vink"><input type="checkbox" data-act="${esc(kW(w))}" ${act.kies[kW(w)]?'checked':''}><span>Verwijder <b>${esc(nm(w.x.id))}</b></span></label></article>`;
  const uitleg_={anders:'Kies per veld. De markering laat zien welke woorden of regels verschillen. Standaard blijft jouw tekst staan. Alleen een leeg veld vult de app aan.',nieuw:'Deze onderdelen staan alleen in het andere model. Haal het vinkje weg bij wat je niet wilt. Koppelingen met bestaande onderdelen gaan mee.',alleen:'Deze onderdelen staan niet in het andere model. De app weet niet of jij ze hebt toegevoegd of dat de ander ze heeft verwijderd. Ze blijven staan, tenzij je ze aanvinkt.'}[act.tab];
  return `<main class="drs act"><h1 tabindex="-1">Actualiseren met ${esc(act.ander.naam||act.bestand)}</h1><p>Je model verandert pas als je onderaan op de knop drukt. Daarna kun je alles nog ongedaan maken.${D.gelijk?` ${D.gelijk} ${D.gelijk>1?'onderdelen zijn':'onderdeel is'} al gelijk.`:''}</p>
  ${act.lijst?'':`<fieldset class="verw"><legend>Horen deze modellen bij elkaar?</legend>${[[1,'Ja','Onderdelen met hetzelfde nummer zijn hetzelfde. Bijvoorbeeld een kopie die een collega heeft bijgewerkt.'],[0,'Nee','Gelijke nummers zijn toeval. Alleen onderdelen met precies dezelfde titel horen bij elkaar.']].map(([w,l,h])=>`<label class="kz ${act.verwant===!!w?'aan':''}"><input type="radio" name="verwant" data-verwant="${w}" ${act.verwant===!!w?'checked':''}><span><b>${l}</b><span class="h">${h}</span></span></label>`).join('')}</fieldset>`}
  ${D.volgorde?'<p class="melding">De volgorde van de stromen verschilt. De app neemt die volgorde niet over.</p>':''}
  <div class="seg licht" role="group" aria-label="Verschillen">${tabs.map(([k,l,n])=>`<button data-a="acttab" data-v="${k}" aria-pressed="${act.tab===k}">${l} (${n})</button>`).join('')}</div>
  <p class="h">${uitleg_}</p>
  ${groepen.map(([t,l])=>{const al=act.alles[act.tab+t],zicht=al?l:l.slice(0,MAX);return `<section><div class="gk2"><h3>${esc(actSoort(t))} (${l.length})</h3>${act.tab==='anders'?knopA('actalles',t,'b','Neem alles over')+knopA('actalles',t,'a','Laat alles staan'):act.tab==='nieuw'?knopA('actalles',t,'1','Alles aan')+knopA('actalles',t,'','Alles uit'):''}</div>${zicht.map(act.tab==='anders'?itemAnders:act.tab==='nieuw'?itemNieuw:itemAlleen).join('')}${l.length>zicht.length?`<button class="knop" data-a="actmeer" data-v="${t}">Toon alle ${l.length}</button>`:''}</section>`}).join('')||`<p>${act.tab==='anders'?'Geen verschillen in onderdelen die beide modellen hebben.':'Niets in deze lijst.'}</p>`}
  <div class="voet actv"><button class="knop hoofd" data-a="actja" ${tot?'':'disabled'}>Neem over</button><button class="knop" data-a="actnee">Annuleer</button><span role="status">${tot||'Nog niets gekozen'}</span></div></main>`;
}
Object.assign(A,{
  actualiseer(){sluitMenu();return actualiseer()},actja(){return pasToe()},actnee(){act=null;scherm=thuis();teken()},
  acttab(v){act.tab=v;teken();$('.act').scrollTo(0,0)},actmeer(v){act.alles[act.tab+v]=1;teken()},
  actalles(t,b){const w=b.dataset.n,D=verschillen();if(act.tab==='anders')D.anders.filter(i=>i.t===t).forEach(i=>i.v.forEach(v=>act.kies[kV(i,v)]=w));else D.nieuw.filter(n=>n.t===t).forEach(n=>act.kies[kN(n)]=!!w);teken()},
  actlos(v){act.los[v]=1;delete act.vast[v];teken();toastKort('Het onderdeel staat nu bij Nieuw, met een eigen nummer.')},
  actzelfde(v){delete act.los[v];act.vast[v]=v;teken();toastKort('Gekoppeld. Verschillen staan bij Gewijzigd.')},
  actkoppel(v){delete act.los[v];teken()}
});
document.addEventListener('change',e=>{const x=e.target,d=x.dataset;if(!act||!(d.act||d.actvast||d.verwant))return;
  if(d.actvast){delete act.los[d.actvast];act.vast[d.actvast]=x.value;teken();toastKort('Gekoppeld. Verschillen staan bij Gewijzigd.');return}
  if(d.verwant){act.verwant=d.verwant==='1';act.los={};act.vast={};act.kies={}}else act.kies[d.act]=x.type==='checkbox'?x.checked:x.value;
  teken();[...document.querySelectorAll('.act input')].find(y=>d.act?y.dataset.act===d.act&&(y.type==='checkbox'||y.checked):y.dataset.verwant&&y.checked)?.focus({preventScroll:true})});
document.addEventListener('toggle',e=>{const k=e.target.dataset?.dk;if(act?.open&&k&&e.target.isConnected)act.open[k]=e.target.open},true);
