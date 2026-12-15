/* Schermtests. `zaai` opent een testmodel; test.mjs levert die modellen. */
const out=[];const ok=(n,c)=>out.push((c?'ok   ':'FOUT ')+n);
const c=s=>{const e=document.querySelector(s);if(!e)throw Error('mist '+s);e.dispatchEvent(new MouseEvent('click',{bubbles:true}))};
const a=(x,v)=>c(`[data-a="${x}"]`+(v!==undefined?`[data-v="${v}"]`:''));
const set=(n,v)=>{const e=document.querySelector('#f_'+n);if(!e)throw Error('mist veld '+n);e.value=v;e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))};
const save=()=>document.querySelector('#form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
const chg=(q,v)=>{const e=document.querySelector(q);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};
const step=(n,fn)=>{try{ok(n,fn())}catch(e){ok(n+': '+e.message,false);forms=[]}};
step('map drawn, 6 systems 8 flows',()=>{a('scherm','kaart');return document.querySelectorAll('#kaart .plek').length===14});
step('empty model',()=>{a('scherm','register');zaai('leeg');a('scherm','kaart');return db.element.length===0&&db.gevolg.length===8});
step('new scenario',()=>{a('nieuw','scenario');save();const e=!!F()&&!!F().fout.t;set('t','Mijn <b>scenario</b>');save();return e&&sc==='S1'&&!document.querySelector('#app b b')});
step('new variant',()=>{a('nieuwvar');set('t','Direct');save();return va==='V1'});
step('system + nested party',()=>{a('nieuwsys');set('t','Systeem A');a('sub','partij');set('t','Partij A');save();const r=F().dr.bijPa[0]==='PA1';save();return r&&R('bijPa','E1')[0]==='PA1'&&plek==='E1'});
step('second system',()=>{a('nieuwsys');set('t','Systeem B');a('sub','partij');set('t','Partij B');set('soort','bronhouder');save();save();return hier().length===2});
step('connect flow by clicking',()=>{a('verbind');a('plek','E1');a('plek','E2');a('sub','grens');set('t','Grens');save();set('t','Vraag');set('stap','Vragen');save();return alleStromen().length===1&&R('over','F1')[0]==='TB1'&&document.querySelector('#kaart').innerHTML.includes('Grens TB1')});
step('second flow same boundary',()=>{a('verbind');a('plek','E2');a('plek','E1');const r=F().dr.over[0]==='TB1';set('t','Antwoord');set('stap','Antwoorden');save();return r&&stappen().length===2});
step('reorder flow',()=>{const b=stromen()[0].id;a('plek',b==='F1'?'F2':'F1');if(plek!=='F2')a('plek','F2');a('schuifst','-1');return stromen()[0].id==='F2'});
step('threat from STRIDE question',()=>{a('nieuwt','T');set('t','B verstrekt iets');save();const t=pak('T01');return t.el[0]==='F2'&&t.c==='T'&&past(t)&&t.gr[0]==='TB1'});
step('no-threat reason',()=>{a('nee','I');document.querySelector('#neet').value='versleuteld';a('neeja','I');return afgewogen(pak('F2'),'I')});
step('bowtie + new measure/story/consequence',()=>{a('bt','T01');c('[data-a=nieuwbij][data-v=voorkomen]');set('t','Controle');save();c('[data-a=nieuwbij][data-n=premortem]');set('t','Verhaal');save();chg('[data-koppel=leidt]','G03');return mt(pak('T01')).length===1&&L('terug','T01').length===1&&R('leidt','T01')[0]==='G03'});
step('unlink',()=>{c('[data-a=los][data-n=leidt]');return !R('leidt','T01').length});
step('rename id updates refs',()=>{a('wijzig','T01');set('id','T77');save();return bt==='T77'&&L('dekt','T77').length===1});
step('invalid + duplicate id',()=>{a('wijzig','T77');set('id','X1');save();const r=!!F().fout.id;a('annuleer');return r});
step('dirty guard',()=>{a('wijzig','T77');set('t','anders');a('scherm','register');const r=scherm==='kaart'&&F().stop;a('annuleer');return r&&pak('T77').t==='B verstrekt iets'});
step('every type: create, edit, delete in register',()=>{a('scherm','register');for(const t of TYPEN){const n=db[t].length;a('regt',t);a('nieuw',t);if(t==='element')set('y','proces');set('t','Test '+t);if(t==='gevolg'){set('e','integriteit');const k=document.querySelector('[data-f=akk]');k.checked=true;k.dispatchEvent(new Event('input',{bubbles:true}))}save();if(F())throw Error(t+' '+JSON.stringify(F().fout));const id=db[t].at(-1).id;a('wijzig',id);set('t','Gewijzigd');if(t==='gevolg'){const k=document.querySelector('[data-f=akk]');k.checked=true;k.dispatchEvent(new Event('input',{bubbles:true}))}save();if(pak(id).t!=='Gewijzigd')throw Error(t+' edit');a('wijzig',id);if(t==='gevolg'){const k=document.querySelector('[data-f=akk]');k.checked=true;k.dispatchEvent(new Event('input',{bubbles:true}))}a('wegvraag');a('wegja');if(db[t].length!==n)throw Error(t+' delete')}return true});
step('composite measure, context, availability',()=>{a('regt','context');a('nieuw','context');set('t','MSZ');save();a('regt','maatregel');a('nieuw','maatregel');set('t','Samen');set('bevat','M01');save();const id=db.maatregel.at(-1).id;a('regt','bs');chg('[data-bsc="M01/C01"]','uitgerold');return R('bevat',id)[0]==='M01'&&dektAlles(id).includes('T77')&&db.bs['M01/C01'].s==='uitgerold'});
step('measure form keeps availability',()=>{a('wijzig','M01');const r=F().dr.bs.C01.s==='uitgerold';chg('[data-bs=C01]','bestaat_niet');save();return r&&db.bs['M01/C01'].s==='bestaat_niet'});
step('delete system cascades flows',()=>{a('scherm','kaart');if(bt)a('terug');if(plek!=='E1')a('plek','E1');a('wijzig','E1');a('wegvraag');a('wegja');return !pak('F1')&&!pak('F2')&&!pak('E1')&&!pak('T77').el.length});
step('controle view',()=>{a('scherm','controle');return gaten().length>2});
step('undo all restores start',()=>{let n=0;while(terugL.length&&n++<200)A.undo();return JSON.stringify(db)===start});
step('redo all',()=>{while(vooruit.length)A.redo();return !pak('E1')});
step('register only: T01-T03 unplaced',()=>{a('scherm','register');zaai('reg');return db.bedreiging.filter(t=>!ingedeeld(t)).map(t=>t.id).join()==='T01,T02,T03'});
step('all forms open and save without changing data',()=>{zaai('vb');scherm='kaart';const b=JSON.stringify(db.rel,(k,v)=>Array.isArray(v)&&Array.isArray(v[0])?[...v].sort():v);for(const t of TYPEN)for(const x of [...db[t]]){forms=[];open(t,x.id);F().dr.akk=true;teken();bewaar();if(F())throw Error(x.id+JSON.stringify(F().fout))}return JSON.stringify(db.rel,(k,v)=>Array.isArray(v)&&Array.isArray(v[0])?[...v].sort():v)===b});
step('variant switch',()=>{a('scherm','kaart');chg('#sc','S1');chg('#vasel','V2');return va==='V2'&&scope().some(t=>t.id==='T03')&&document.querySelectorAll('#kaart .plek').length===15});
step('no stream behind a box, in any example or step',()=>{let n=0;for(const v of db.variant){va=v.id;sc=R('varSc',va)[0];for(const st of ['',...(stap='',stappen())]){stap=st;const {fs,kol,K,deel}=indeling();fs.forEach((f,r)=>{const [p,q]=eind(f).map(e=>K[e]);kol.forEach((c,i)=>{if(i>Math.min(p,q)&&i<Math.max(p,q)&&c.q.some(k=>deel[k.id].some(d=>d[0]<=r&&d[1]>=r)))n++})})}}stap='';teken();return n===0});
step('party order by hand and back',()=>{va='V3';sc='S1';teken();const o=volgorde().pas.join();A.wijzig(volgorde().pas[0]);a('schuifpa','1');const w=volgorde().pas.join()!==o;a('autopa');a('annuleer');return w&&volgorde().pas.join()===o});
step('platform variant',()=>{chg('#sc','S1');chg('#vasel','V7');return document.querySelectorAll('#kaart .plek').length===11&&scope().length===3&&scope().every(t=>t.id!=='T03')});
step('dashed only where a stream passes a party',()=>{const n={};for(const v of db.variant){va=v.id;sc=R('varSc',va)[0];stap='';plek=null;teken();n[va]=document.querySelectorAll('#kaart .langs').length+(document.querySelector('#legenda').hidden?'':'L')}const g=JSON.stringify(n);if(g!=='{"V-1":"0","V1":"0","V2":"0","V3":"2L","V4":"0","V5":"0","V6":"4L","V7":"0"}')throw Error(g);return true});
step('composite: nested parts cover the threats of all descendants',()=>{
 a('scherm','maatregelen');A.mtkies('MP02');set('bevat','MP06');save();if(F()&&F().fout.bevat)throw Error('bewaren');A.mtkies('MP01');set('bevat','MP02');save();
 if(!R('bevat','MP01').includes('MP02')||!delen('MP01').includes('MP06')||!delen('MP01').includes('M14'))throw Error('delen');
 const T=dektAlles('M14');if(!T.length||!T.every(t=>dektAlles('MP01').includes(t)&&dekkers(t).some(m=>m.id==='MP01')))throw Error('dekking');
 if(dekkers(T[0]).findIndex(m=>!samen(m.id))<dekkers(T[0]).findLastIndex(m=>samen(m.id)))throw Error('samengesteld eerst');
 if(!document.querySelector('#zij').textContent.includes('Onderdeel van'))throw Error('onderdeel van');A.mtkies('MP02');if(!document.querySelector('#zij').textContent.includes('MP01'))throw Error('hoort bij');return true});
step('composite: a cycle is refused on save',()=>{
 A.mtkies('MP06');F().dr.bevat.push('MP01');save();const e1=F()?.fout.bevat||'';a('annuleer');
 A.mtkies('MP06');F().dr.bevat.push('MP06');save();const e2=F()?.fout.bevat||'';a('annuleer');
 if(!/zichzelf/.test(e1)||!/zichzelf/.test(e2)||R('bevat','MP06').includes('MP01'))throw Error(e1+'|'+e2);
 A.mtkies('MP06');const o=[...document.querySelectorAll('#f_bevat option')].map(x=>x.value);a('annuleer');return !o.includes('MP01')&&!o.includes('MP02')&&!o.includes('MP06')});
step('composite: residual per measure, stale warning, bowtie selector',()=>{
 const t=dektAlles('MP01').find(t=>binnen('MP01',t).some(x=>delen('MP02').includes(x)));if(!t)throw Error('geen bedreiging');
 A.bt(t);if(!document.querySelector('#bmsel'))throw Error('keuze');const o=[...document.querySelectorAll('#bmsel option')].map(x=>x.value);if(o[0]!==''||!o.includes('MP01')||!o.includes('MP06'))throw Error('opties '+o);
 if(document.querySelector('#r_t'))throw Error('alle');chg('#bmsel','MP01');if(bmVan(pak(t))!=='MP01'||!document.querySelector('#r_t'))throw Error('kies');
 if(document.querySelectorAll('#tie .poort[stroke-dasharray]').length!==mt(pak(t)).length-binnen('MP01',t).length)throw Error('stippel');
 chg('#r_t','De bronhouder verstrekt nog iets verzonnens');chg('#r_b','extra');const r=rest('MP01',t);if(r.b!=='extra'||JSON.stringify(r.sig)!==JSON.stringify(binnen('MP01',t)))throw Error('rest');
 const y=delen('MP01').find(x=>!R('dekt',x).includes(t));doe('x',()=>db.rel.dekt.push([y,t]));teken();if(!oudeRest('MP01',t)||!document.querySelector('.rest .melding'))throw Error('oud');
 if(!gaten().some(g=>g[2]==='btm'&&g[1].some(x=>x.id==='MP01/'+t)))throw Error('controle');a('kloptnog');if(oudeRest('MP01',t))throw Error('kloptnog');
 const x=delen('MP01')[0],ander=db.maatregel.find(m=>m.id!=='MP01'&&!delen('MP01').includes(m.id)).id;doe('x',()=>pak(x).dep=ander);if(!gaten().some(g=>g[0].startsWith('Samengestelde maatregel mist')&&g[1].some(y=>y.id==='MP01')))throw Error('mist');
 A.terug();A.wijzig(t);a('scherm','bedreigingen');A.ttkies(t);if(!document.querySelector('[data-a=btm][data-n=MP01]'))throw Error('formulier');c('[data-a=btm][data-n=MP01]');if(bt!==t||bmVan(pak(t))!=='MP01')throw Error('open bowtie');
 vervang('MP01','MP66');pak('MP01').id='MP66';return rest('MP66',t).b==='extra'});
step('delete measure cleans residuals',()=>{A.terug();verwijder('MP66');teken();return !Object.keys(db.rest).some(k=>k.startsWith('MP66'))&&!db.rel.bevat.some(q=>q.includes('MP66'))});
step('threat view: matrix, focus, toggle place, undo',()=>{
 zaai('vb')===0;a('scherm','dreiging');chg('#sc','S1');chg('#vasel','V5');
 const t=db.bedreiging.find(x=>x.id==='T27');if(document.querySelectorAll('.raster tbody tr').length!==db.bedreiging.filter(x=>past(x)).length)throw Error('rijen');
 const tr=[...document.querySelectorAll('.raster tbody tr')].find(x=>x.textContent.includes('T27'));if(tr.querySelectorAll('.stip').length!==t.el.length)throw Error('stippen');
 a('dr','T27');if(document.querySelectorAll('.plek.raak').length!==t.el.length)throw Error('nadruk');
 const n=t.el.length,nieuw=alleStromen().find(f=>!t.el.includes(f.id)&&R('over',f.id).length).id,g=R('over',nieuw)[0];a('raakaan');a('plek',nieuw);
 if(pak('T27').el.length!==n+1||!pak('T27').gr.includes(g))throw Error('aan');a('plek',nieuw);if(pak('T27').el.length!==n)throw Error('uit');
 a('raakaan');a('plek',nieuw);if(scherm!=='kaart'||plek!==nieuw||pak('T27').el.length!==n)throw Error('naar kaart');
 a('scherm','dreiging');a('dr','T03');chg('#drvar','V3');if(va!=='V3'||document.querySelectorAll('.plek.raak').length!==1)throw Error('variant');
 a('wijzig','T03');if(!$('#form'))throw Error('form');a('annuleer');a('bt','T03');if(!bt)throw Error('bowtie');a('terug');if(scherm!=='dreiging')throw Error('terug');a('drterug');return !!document.querySelector('.raster')});
step('party view: every exchange, no change of choice',()=>{
 a('scherm','dreiging');a('dw','partij');const voor=[sc,va];chg('#wie','rol:raadpleger');
 if(voor.join()!==[sc,va].join())throw Error('keuze gewijzigd');
 const rij=document.querySelectorAll('.strook tbody tr').length,U=uitwisselingen();if(rij!==U.length||rij<5)throw Error('rijen '+rij);
 const t=[...document.querySelectorAll('.pt tbody tr')].find(x=>x.textContent.includes('T33'));if(t.querySelectorAll('.cel').length!==4)throw Error('cellen');
 for(const [k] of wieLijst()){chg('#wie',k);if(wie!==k)throw Error(k)}
 chg('#wie','rol:raadpleger');c('.cel[data-v=T03][data-n="S1/V5"]');if(dr!=='T03'||va!=='V5')throw Error('cel');a('drterug');if(dw!=='partij')throw Error('terug');
 c('.strook .bol');if(scherm!=='kaart'||!plek)throw Error('bol');a('scherm','dreiging');a('dw','uit');return true});
step('person: place on map, own threats',()=>{a('scherm','kaart');chg('#sc','S1');chg('#vasel','V5');a('nieuwpers');set('t','Beheerder');save();if(db.element.filter(mens).length!==2||document.querySelectorAll('.pop').length!==2)throw Error('poppetje');a('undo');a('scherm','dreiging');a('dw','partij');chg('#wie','el:E20');const ok=document.querySelectorAll('.strook tbody tr').length===4&&document.body.textContent.includes('T34');a('dw','uit');return ok});
step('all screens render',()=>{for(const q of ['vb','reg','leeg']){a('scherm','register');zaai(q);for(const z of ['kaart','dreiging','maatregelen','controle','register'])a('scherm',z);for(const t of db.bedreiging)for(const k of ['','MP05','MP01',...dekkers(t.id).map(m=>m.id)]){bm=k;A.bt(t.id)}A.terug()}return true});

return out;
