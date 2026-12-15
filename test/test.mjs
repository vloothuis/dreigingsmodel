// Tests van de losse webapp in een echte Chromium.
// PLAYWRIGHT=<map van playwright-core> CHROMIUM=<programma> node test/test.mjs
import fs from 'node:fs';import http from 'node:http';import path from 'node:path';import os from 'node:os';import {fileURLToPath,pathToFileURL} from 'node:url';import {createRequire} from 'node:module';
const hier=path.dirname(fileURLToPath(import.meta.url)),app=path.join(hier,'..','dreigingsmodel.html'),reg=process.env.REGISTER||path.join(hier,'..','..','register','register.dreigingsmodel.json');
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright-core');
const srv=http.createServer((q,a)=>{a.setHeader('content-type','text/html');a.end(fs.readFileSync(app))}).listen(0,'127.0.0.1');await new Promise(r=>srv.once('listening',r));
const url=`http://localhost:${srv.address().port}/`,b=await chromium.launch({executablePath:process.env.CHROMIUM});
let fout=0;const ok=(n,c,x='')=>{if(!c)fout++;console.log((c?'ok   ':'FOUT ')+n+(c?'':' '+x))};
const test=async(n,fn)=>{const c=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true}),p=await c.newPage(),err=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>err.push(e.message));
  try{const r=await fn(p,c);ok(n,r!==false&&!err.length,String(err))}catch(e){ok(n,false,e.message.split('\n').slice(0,3).join(' ')+err)}await c.close()};
/* niet met waitForFunction: dat gebruikt eval, en dat verbiedt de policy van de app */
const wacht=async(p,s)=>{const t=Date.now();while(!await p.evaluate(`!!(${s})`)){if(Date.now()-t>5000)throw Error('wacht op '+s);await new Promise(r=>setTimeout(r,40))}};
const knop=(p,n)=>p.getByRole('button',{name:n,exact:true}).click();
/* kies-vensters vervangen door bestanden in de privé-opslag van de browser; de rest van de code is echt */
const kiezer=p=>p.evaluate(`(async()=>{const d=await navigator.storage.getDirectory();window.tb=async(n,t)=>{const h=await d.getFileHandle(n,{create:true});if(t!==undefined){const w=await h.createWritable();await w.write(t);await w.close()}return h};window.lb=async n=>(await (await d.getFileHandle(n)).getFile()).text();window.doel='a.json';window.showOpenFilePicker=async()=>[await tb(doel)];window.showSaveFilePicker=async o=>{window.voorstel=o.suggestedName;return tb(doel)}})()`);
const naarKaart=async p=>{await p.waitForSelector('.tt,#kaart');await p.evaluate(`A.scherm('kaart')`);await p.waitForSelector('#kaart svg')};
const voorbeeld=async p=>{await p.goto(url);await kiezer(p);await knop(p,'Bekijk het voorbeeld');await naarKaart(p)};
const opslaan=p=>p.keyboard.press('Control+s');
const wijzig=(p,t)=>p.evaluate(t=>{doe('test',()=>{db.bedreiging[0].h=t});teken()},t);

await test('schermen met testmodellen',async p=>{const modellen=JSON.parse(fs.readFileSync(path.join(hier,'modellen.json'),'utf8'));await p.goto(url);
  const uit=await p.evaluate(`(modellen=>{let start;const zaai=q=>{begin(JSON.parse(JSON.stringify(modellen[q])),{nieuw:true});start=JSON.stringify(db);return 0};zaai('vb');${fs.readFileSync(path.join(hier,'schermen.js'),'utf8')}})(${JSON.stringify(modellen)})`);
  const mis=uit.filter(x=>!x.startsWith('ok'));console.log(`     ${uit.length-mis.length} van ${uit.length} goed`);mis.forEach(x=>console.log('     '+x));return uit.length>30&&!mis.length});
await test('voorbeeld: alle schermen, elk formulier heeft uitleg',async p=>{await voorbeeld(p);
  for(const s of ['dreiging','pakket','register','controle','uitleg','kaart'])await p.click(`nav [data-v=${s}]`);
  const z=await p.evaluate(`TYPEN.flatMap(t=>{forms=[];open(t,db[t][0]?.id);const f=velden(t).filter(x=>!x.als||x.als(F().dr));return [...f.map(x=>x.n),'id'].filter(n=>!UITLEG[t]?.[n]||!(UITLEG[t][n][0]||UITLEG[t][n][1])).map(n=>t+'.'+n)})`);if(z.length)throw Error('zonder uitleg: '+z);
  await p.evaluate(`forms=[];A.wijzig('T01')`);await p.locator('#zij .i').first().click();await p.waitForSelector('#hulp:popover-open');await p.keyboard.press('Escape');return await p.locator('#hulp:popover-open').count()===0});
await test('heen en terug geeft dezelfde tekst',async p=>{await p.goto(url);return p.evaluate(`(()=>{const a=naarTekst(lees(VOORBEELD).db);return a===naarTekst(lees(a).db)&&lees(a).weg.length===0})()`)});
if(fs.existsSync(reg))await test('register opent zonder verlies, en staat niet in de app',async p=>{await p.goto(url);const t=fs.readFileSync(reg,'utf8'),r=await p.evaluate(t=>{const r=lees(t);return {f:r.fout,w:r.weg,n:r.db&&TYPEN.map(x=>r.db[x].length).join(),z:r.db&&naarTekst(r.db)}},t);if(r.f||r.w.length)throw Error(r.f||r.w.join('; '));
  const M=JSON.parse(t).model,A=JSON.parse(r.z).model;for(const k of Object.keys(M.rel))if(JSON.stringify(M.rel[k])!==JSON.stringify(A.rel[k]))throw Error(k);
  for(const ty of Object.keys(A))if(Array.isArray(A[ty]))A[ty].forEach((x,i)=>{for(const [k,v] of Object.entries(M[ty][i]))if(String(v)!==String(x[k]??''))throw Error(x.id+' '+k)});
  /* uitwisselingen mogen uit het startmodel komen; dat is openbaar. Bedreigingen, verhalen en maatregelen uit het register nooit. */
  const bron=fs.readFileSync(app,'utf8')+fs.readFileSync(path.join(hier,'modellen.json'),'utf8')+fs.readFileSync(path.join(hier,'schermen.js'),'utf8'),lek=[],open_=fs.readFileSync(new URL('../src/startmodel.dreigingsmodel.json',import.meta.url),'utf8'),mag=(ty,s)=>['scenario','variant','partij','element','grens'].includes(ty)&&open_.includes(s);Object.entries(M).forEach(([ty,l])=>{if(Array.isArray(l)&&ty!=='gevolg')l.forEach(x=>Object.entries(x).forEach(([k,v])=>{if(typeof v==='string')v.split(/[.\n]/).map(s=>s.trim()).filter(s=>s.length>24).forEach(s=>{if(bron.includes(s)&&!mag(ty,s))lek.push(s)})}))});if(lek.length)throw Error('in de app: '+lek);});
await test('kapotte en kwaadaardige bestanden',async p=>{await p.goto(url);return p.evaluate(`(()=>{
  const m=f=>{const j=JSON.parse(VOORBEELD);f(j.model,j);return lees(JSON.stringify(j))},eis=(n,c)=>{if(!c)throw Error(n)},X='<img src=x onerror=alert(1)>';
  for(const t of ['','{','null','[]','{"formaat":"x"}'])eis(t,lees(t).fout);eis('versie',m((_,j)=>j.versie=2).fout?.includes('nieuwere'));
  eis('id',m(d=>d.bedreiging[0].id=X).weg.length);eis('dubbel',m(d=>d.maatregel[0].id='C01').weg.length);eis('dubbel2',m(d=>d.maatregel[1].id='M01').weg.some(x=>x.includes('twee keer')));
  let r=m(d=>d.element[0].y='constructor');eis('proto',!r.db.element.some(e=>e.y==='constructor')&&r.weg.length);
  r=m(d=>Object.values(d.rest)[0].b=X);eis('besluit',!JSON.stringify(r.db.rest).includes('img'));
  r=m(d=>d.rel.van=d.rel.van.slice(1));eis('begin',r.weg.some(x=>x.startsWith('Stroom ')));
  r=m(d=>d.rel.naar[0][1]=d.rel.van[3][0]);eis('naar stroom',r.weg.length);
  r=m(d=>{delete d.bedreiging[0].el;delete d.bedreiging[0].va;d.bedreiging[1].t=undefined});eis('leeg',!r.fout&&r.db.bedreiging[0].el.length===0&&r.db.bedreiging[1].t==='');
  r=m(d=>d.pakket[1].gekozen=true);eis('keuze',r.db.pakket.filter(p=>p.gekozen).length===1);
  r=m(d=>d.bedreiging[0].el.push('F999'));eis('verwijzing blijft',r.db.bedreiging[0].el.includes('F999')&&!r.weg.length);
  r=m(d=>{d.bedreiging[0].el.push(X);d.variant[0].po=[X];d.x=1;d.bedreiging[0].zz=1;d.rel.raar=[]});eis('onbekend',r.weg.length===5||r.weg.length===4);
  r=m(d=>d.rel.dekt.push(d.rel.dekt[0],['__proto__','T01'],[1,2,3],null));eis('rel',r.weg.length===4);
  for(const k of ['bedreiging','element','rel','bs','rest','pakket'])for(const v of [null,1,'x',[null,1,[]],{a:1}]){const r=m(d=>d[k]=v);if(r.db){begin(r.db);for(const s of ['kaart','dreiging','pakket','register','controle'])A.scherm(s)}}
  r=m(d=>{for(const t of TYPEN)d[t].forEach(x=>{x.t=X;x.b=X;x.k=X;if(x.stap)x.stap=X})});begin(r.db);let n=0;
  for(const s of ['kaart','dreiging','pakket','register','controle']){A.scherm(s);n+=document.querySelectorAll('#app img,#top img').length}for(const t of TYPEN)for(const x of db[t]){A.scherm('register');A.wijzig(x.id);A.wegvraag();n+=document.querySelectorAll('#app img').length}
  A.scherm('kaart');A.bt('T01');A.scherm('dreiging');A.dr('T01');A.scherm('dreiging');A.dw('partij');n+=document.querySelectorAll('img').length;eis('img '+n,n===0);return true})()`)});
await test('policy blokkeert een ingevoegd script en verbindingen',async p=>{await p.goto(url);return p.evaluate(`(async()=>{window.x1=0;const s=document.createElement('script');s.textContent='window.x1=1';document.body.append(s);const d=document.createElement('div');d.innerHTML='<img src=x onerror="window.x1=2">';document.body.append(d);await new Promise(r=>setTimeout(r,200));let net=false;try{await fetch('/');net=true}catch{}return window.x1===0&&!net})()`)});
await test('opslaan als, opslaan, openen',async p=>{await voorbeeld(p);await opslaan(p);await knop(p,'JSON');await wacht(p,`statusTekst().startsWith('Opgeslagen in a.json')`);
  await wijzig(p,'Nieuw één');if(!await p.evaluate(`statusTekst().startsWith('Niet opgeslagen')`))return false;await opslaan(p);await wacht(p,`statusTekst().startsWith('Opgeslagen')`);
  if(!await p.evaluate(`lb('a.json').then(t=>t.includes('Nieuw één')&&t===naarTekst(db)&&voorstel.endsWith('.dreigingsmodel.json')&&!Object.keys(localStorage).length)`))return false;
  await p.evaluate(`A.undo()`);if(!await p.evaluate(`gewijzigd()`))throw Error('ongedaan telt niet');await p.evaluate(`A.redo()`);if(await p.evaluate(`gewijzigd()`))throw Error('opnieuw');
  await p.evaluate(`void A.openen()`);await wacht(p,`terugL.length===0&&!gewijzigd()`);return p.evaluate(`db.bedreiging[0].h==='Nieuw één'`)});
await test('ongedaan maken blijft binnen één bestand',async p=>{await voorbeeld(p);await wijzig(p,'A');await p.evaluate(`begin(leegModel(),{nieuw:true})`);await p.evaluate(`A.undo()`);return p.evaluate(`db.bedreiging.length===0`)});
const open=async(p,t)=>{await voorbeeld(p);await p.evaluate(`tb('a.json',naarTekst(db)).then(()=>{void A.openen()})`);await wacht(p,`B.bestand==='a.json'&&!gewijzigd()`);await p.evaluate(`A.scherm('kaart')`)};
await test('een ander wijzigde het bestand: annuleren, overschrijven, openen',async p=>{await open(p);await wijzig(p,'mijn');await p.evaluate(`lb('a.json').then(t=>tb('a.json',t.replace('Voorbeeld: gegevens','Ander: gegevens')))`);
  await opslaan(p);await p.waitForSelector('dialog[open]');await knop(p,'Annuleer');await wacht(p,`!bezig`);if(!await p.evaluate(`lb('a.json').then(t=>t.includes('Ander: ')&&gewijzigd())`))return false;
  await opslaan(p);await knop(p,'Open het andere bestand');await wacht(p,`db.naam.startsWith('Ander')`);if(!await p.evaluate(`Object.keys(localStorage).length===1`))throw Error('herstelkopie weg');
  await wijzig(p,'mijn2');await p.evaluate(`tb('a.json','x')`);await opslaan(p);await knop(p,'Overschrijf toch');await wacht(p,`statusTekst().startsWith('Opgeslagen')`);return p.evaluate(`lb('a.json').then(t=>t.includes('mijn2'))`)});
await test('mislukt schrijven, geen recht en een wijziging tijdens het opslaan',async p=>{await open(p);await wijzig(p,'x1');
  await p.evaluate(`window.H=B.handle;window.echt=H.createWritable.bind(H);H.createWritable=async()=>{const w=await echt();return {write:async()=>{throw Error('vol')},close(){},abort:()=>w.abort()}}`);
  await opslaan(p);await knop(p,'Annuleer');await wacht(p,`!bezig&&!kopieT`);if(!await p.evaluate(`lb('a.json').then(t=>!t.includes('x1')&&t.length>100&&gewijzigd()&&Object.keys(localStorage).length===1)`))throw Error('mislukt');
  await p.evaluate(`H.requestPermission=async()=>'denied'`);await opslaan(p);await knop(p,'Annuleer');await wacht(p,`!bezig`);
  await p.evaluate(`H.requestPermission=async()=>'granted';H.createWritable=async()=>{const w=await echt();return {write:t=>w.write(t),close:()=>new Promise(r=>window.door=()=>w.close().then(r)),abort(){}}}`);
  await opslaan(p);await wacht(p,`window.door`);await wijzig(p,'x2');await p.evaluate(`door()`);await wacht(p,`!bezig`);return p.evaluate(`lb('a.json').then(t=>t.includes('x1')&&!t.includes('x2')&&gewijzigd()&&B.tekst===ruwVan(new TextEncoder().encode(t)))`)});
await test('open formulier en los tekstveld',async p=>{await open(p);await p.evaluate(`A.wijzig('T01')`);await p.fill('#f_k','Nog niet bewaard');await opslaan(p);await p.waitForSelector('#form .melding');if(await p.evaluate(`bezig||!concept()`))return false;await p.evaluate(`A.annuleer()`);
  await p.evaluate(`A.btpk('T01',{dataset:{n:'P01'}})`);await p.fill('#r_t','Net getypt');await opslaan(p);await wacht(p,`statusTekst().startsWith('Opgeslagen')&&db.rest['P01/T01'].t==='Net getypt'`);return p.evaluate(`lb('a.json').then(t=>t.includes('Net getypt'))`)});
await test('herstellen na sluiten, niet vanuit een ander tabblad',async(p,c)=>{await voorbeeld(p);await wijzig(p,'bewaar mij');await wacht(p,`Object.keys(localStorage).length===1`);
  const q=await c.newPage();await q.goto(url);await q.waitForSelector('.start');if(await q.locator('.kop:not(.begin) li').count())throw Error('zichtbaar in ander tabblad');
  await p.close({runBeforeUnload:false});await q.reload();await q.waitForSelector('.kop:not(.begin) li');await knop(q,'Herstel');await wacht(q,`scherm==='bedreigingen'`);if(!await q.evaluate(`db.bedreiging[0].h==='bewaar mij'&&gewijzigd()&&!B.handle&&Object.keys(localStorage).length===1`))return false;
  await q.evaluate(`naarStart()`);await knop(q,'Wis');await q.locator('dialog').getByRole('button',{name:'Wis',exact:true}).click();await wacht(q,`!Object.keys(localStorage).length`)});
await test('volle opslag geeft een waarschuwing',async p=>{await voorbeeld(p);await p.evaluate(`Storage.prototype.setItem=()=>{throw new DOMException('','QuotaExceededError')}`);await wijzig(p,'z');await wacht(p,`document.querySelector('#status').textContent.includes('Geen herstelkopie')`)});
await test('waarschuwing bij sluiten',async p=>{await voorbeeld(p);await wijzig(p,'z');let d=0;p.on('dialog',x=>{d++;x.accept()});await p.click('nav [data-v=kaart]');await p.reload();return d===1});
await test('zonder schrijfrecht op bestanden: download en openen',async p=>{await p.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker});await p.goto(url);await knop(p,'Bekijk het voorbeeld');await naarKaart(p);await wijzig(p,'gedownload');await opslaan(p);await knop(p,'Annuleer');await p.evaluate(`B.vorm='json'`);
  const [d]=await Promise.all([p.waitForEvent('download'),opslaan(p)]),f=path.join(os.tmpdir(),'dm-test.json');await d.saveAs(f);if(!d.suggestedFilename().endsWith('.dreigingsmodel.json'))return false;await wacht(p,`!kopieT&&statusTekst()==='Gedownload'&&Object.keys(localStorage).length===1`);
  const [k]=await Promise.all([p.waitForEvent('filechooser'),p.evaluate(`void A.openen()`)]);await k.setFiles(f);await wacht(p,`B.bestand==='dm-test.json'`);fs.unlinkSync(f);return p.evaluate(`db.bedreiging[0].h==='gedownload'`)});
/* PDF: lezen wat de app schrijft, en wat andere programma's ervan maken */
await test('pdf: opslaan, openen, wijzigen en weer opslaan',async p=>{await voorbeeld(p);await p.evaluate(`doel='a.pdf'`);await opslaan(p);await knop(p,'PDF');await wacht(p,`statusTekst()==='Opgeslagen in a.pdf'`);
  if(!await p.evaluate(`voorstel.endsWith('.dreigingsmodel.pdf')`))throw Error('naam');
  await wijzig(p,'in de pdf: → endstream endobj € 日本 😀');await opslaan(p);await wacht(p,`statusTekst()==='Opgeslagen in a.pdf'`);
  await p.evaluate(`void A.openen()`);await wacht(p,`B.vorm==='pdf'&&!gewijzigd()&&db.bedreiging[0].h==='in de pdf: → endstream endobj € 日本 😀'`);
  await wijzig(p,'nog een keer');await opslaan(p);return wacht(p,`statusTekst()==='Opgeslagen in a.pdf'`)});
await test('pdf: opmerkingen van een ander blijven staan',async p=>{await voorbeeld(p);
  await p.evaluate(`(async()=>{doel='b.pdf';const x=ruwVan(maakPdf());window.met=x+'9999 0 obj\\n<</Type/Annot>>\\nendobj\\n';await tb(doel,naarBytes(met));void A.openen()})()`);await knop(p,'Open het model');await wacht(p,`B.bron==='b.pdf'&&!B.handle&&!gewijzigd()`);
  await p.evaluate(`doel='c.pdf'`);await wijzig(p,'x');await opslaan(p);await knop(p,'PDF');await wacht(p,`B.bestand==='c.pdf'`);return p.evaluate(`(async()=>ruwVan(new Uint8Array(await (await (await tb('b.pdf')).getFile()).arrayBuffer()))===met)()`)});
await test('pdf: bijlagen lezen en weigeren',async p=>{await voorbeeld(p);const r=await p.evaluate(`(async()=>{
  const goed=ruwVan(maakPdf()),uit=[],eis=(n,w)=>{if(!w)uit.push(n)},model=(await leesPdf(goed)).tekst,zip=async s=>{const b=s instanceof Uint8Array?s:new TextEncoder().encode(s);return ruwVan(new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()))};
  const obj=(nr,s,x='',n=s.length)=>nr+' 0 obj\\n<</Type /EmbeddedFile'+x+' /Length '+n+'>>\\nstream\\n'+s+'\\nendstream\\nendobj\\n',kop='%PDF-1.7\\n',ander=model.replace('"naam": "','"naam": "X'),ruw=s=>ruwVan(new TextEncoder().encode(s));
  eis('gaaf',(await leesPdf(goed)).gaaf&&!(await leesPdf(goed+' ')).gaaf&&!(await leesPdf(goed.replace('Tj','Tk'))).gaaf);
  const z=await zip(model),fl=' /Filter /FlateDecode';
  eis('ingepakt',(await leesPdf(kop+obj(6,z,fl))).tekst===model);eis('lijst',(await leesPdf(kop+obj(6,z,' /Filter [ /FlateDecode ]'))).tekst===model);eis('extra teken',(await leesPdf(kop+obj(6,z+'\\n',fl))).tekst===model);
  eis('losse lengte',(await leesPdf(kop+obj(6,z,fl,'7 0 R')+'7 0 obj\\n'+z.length+'\\nendobj\\n')).tekst===model);
  eis('laatste geldt',(await leesPdf(kop+obj(6,ruw(model))+obj(6,ruw(ander)))).tekst===ander);eis('twee gelijke',(await leesPdf(kop+obj(6,ruw(model))+obj(8,ruw(model)))).tekst===model);
  eis('twee verschillende',/verschillende/.test((await leesPdf(kop+obj(6,ruw(model))+obj(8,ruw(ander)))).fout));eis('geen model',/geen model/.test((await leesPdf(kop+obj(6,'hallo'))).fout));
  eis('versleuteld',/versleuteld/.test((await leesPdf(kop+obj(6,'qqq')+'trailer<</Encrypt 9 0 R>>')).fout));eis('veel',/te veel/.test((await leesPdf(kop+Array.from({length:30},(_,i)=>obj(i+1,'x')).join(''))).fout));
  eis('bom',/te groot/.test((await leesPdf(kop+obj(6,await zip(new Uint8Array(3e7)),fl))).fout));
  const t=performance.now();await leesPdf(kop+'/EmbeddedFile obj stream '.repeat(4e5));eis('traag',performance.now()-t<3000);
  const s0=maakPdf.toString;db.naam='</script>) >> /JS (x) \\u202e';const k=ruwVan(maakPdf());eis('tekst breekt niet uit',!k.replace(/stream\\n[^]*?endstream/g,'').includes('/JS')&&!/\\/(JavaScript|Launch|URI|AcroForm|OpenAction)/.test(k.replace(/stream\\n[^]*?endstream/g,'')));
  db.bedreiging[0].t='w'.repeat(20000);db.bedreiging[0].b='a b\\n'.repeat(5000);eis('lange tekst',(await inhoud('pdf'))!==null);db.bedreiging[0].t='w'.repeat(20001);eis('niet terug te lezen',(await inhoud('pdf'))===null);return uit})()`);if(r.length)throw Error(r.join(', '));return true});
await test('startmodel: past, codes, geen kleuren voor goed of fout',async p=>{await p.goto(url);await knop(p,'Begin hiermee');await naarKaart(p);return p.evaluate(`(()=>{const r=lees(STARTMODEL),t=new Set(r.db.element.map(e=>e.code));return !r.weg.length&&['ITI-67','ITI-68','ITI-78','GF-LOC-1','GF-LOC-4','GF-LOC-5','GF-PSD-1','ITI-130-NL'].every(c=>t.has(c))&&!/\\b(artikel|EHDS|AVG|Wabvpz)\\b/i.test(STARTMODEL)&&$('#kaart').textContent.includes('GF-')&&r.db.bedreiging.every(t=>t.el.length&&R('leidt',t.id).length&&mt(t).length)})()`)});
await test('bedreiging vanuit een persoon, op transacties in twee uitwisselingen',async p=>{await p.goto(url);await knop(p,'Begin hiermee');await p.evaluate(`scherm='dreiging';dw='partij';wie='el:E1';teken()`);await knop(p,'Nieuwe bedreiging vanuit deze persoon');
  await p.fill('#f_t','B verstrekt iets.');const vink=async(e,k)=>{await p.evaluate(`document.querySelector('[data-pk="${k}"]').closest('details').open=true`);await p.check(`[data-plek="${e}"][data-pk="${k}"]`)};
  const [f2,f3]=await p.evaluate(`['V2','V3'].map(v=>db.element.find(e=>e.code==='ITI-68'&&R('inVar',e.id).includes(v)).id)`);await vink(f2,'S2/V2');await vink(f3,'S3/V3');await knop(p,'Bewaar');
  const r=await p.evaluate(`(()=>{const t=db.bedreiging.at(-1);return JSON.stringify([t.door,t.el.length,t.sc,t.va,t.gr.length>0,partijBeeld().includes(t.id)])})()`);if(r!=='[["E1"],2,["S2","S3"],["V2","V3"],true,true]')throw Error(r);return p.evaluate(`(A.terug?A.terug():0,true)`)});
/* Actualiseren */
await test('actualiseren: rekenen',async p=>{await voorbeeld(p);const mis=await p.evaluate(`(()=>{
  const uit=[],eis=(n,w)=>{if(!w)uit.push(n)},kl=x=>JSON.parse(JSON.stringify(x)),basis=lees(VOORBEELD).db;
  const proef=(a,b,v)=>{db=kl(a);act={ander:kl(b),verwant:isVerwant(a,b),los:{},vast:{},kies:{},alles:{},tab:'anders',...v};return verschillen()};
  const heel=r=>{const q=lees(naarTekst(r));if(q.fout||q.weg.length)uit.push('ongeldig: '+(q.fout||q.weg.slice(0,3)));const er=new Set(TYPEN.flatMap(t=>r[t].map(x=>x.id)));r.bedreiging.forEach(t=>[...t.el,...t.va,...t.sc,...t.gr,...(t.door||[])].forEach(i=>{if(!er.has(i))uit.push('los '+t.id+' '+i)}));return r};
  const alles=D=>{D.anders.forEach(i=>i.v.forEach(v=>act.kies[kV(i,v)]='b'));D.nieuw.forEach(n=>act.kies[kN(n)]=true)};
  const norm=d=>{const m=JSON.parse(naarTekst(d)).model;Object.keys(m.rel).forEach(k=>m.rel[k].sort((a,b)=>a.join()<b.join()?-1:1));m.bedreiging.forEach(t=>PLEKVELD.forEach(k=>t[k]?.sort()));return JSON.stringify(m)};
  let D=proef(basis,basis);eis('zelfde model',!D.anders.length&&!D.nieuw.length&&!D.alleen.length&&!D.volgorde);
  const b=kl(basis),m1=b.maatregel[0],t1=b.bedreiging[0];m1.t+=' en nog iets';m1.x='';b.bedreiging.push({id:'T90',t:'B verstrekt iets nieuws',k:'Nieuw ding',el:[t1.el[0]],sc:t1.sc,va:t1.va,gr:[],door:[]});b.rel.dekt.push([m1.id,'T90']);b.rel.dekt=b.rel.dekt.filter((x,i)=>i!==0);const weg=b.premortem.pop();b.rel.terug=b.rel.terug.filter(x=>x[0]!==weg.id);
  D=proef(basis,b);eis('verwant',act.verwant);eis('nieuw',D.nieuw.map(n=>n.id).join()==='T90');eis('alleen',D.alleen.map(w=>w.x.id).join()===weg.id);
  eis('niets gekozen verandert bestaande velden niet',(()=>{act.kies['n:bedreiging:T90']=false;return norm(voegSamen(D))===norm(basis)})());
  act.kies={};let r=heel(voegSamen(D));eis('nieuwe koppeling gaat mee',r.rel.dekt.some(x=>x[0]===m1.id&&x[1]==='T90')&&r.maatregel[0].t===basis.maatregel[0].t&&r.rel.dekt.length===basis.rel.dekt.length+1);
  alles(D);r=heel(voegSamen(D));eis('alles overnemen',norm({...r,premortem:[],rel:{...r.rel,terug:[]}})===norm({...b,premortem:[],rel:{...b.rel,terug:[]}}));
  const s=kl(basis);s.rel.dekt=s.rel.dekt.filter(x=>x[0]!==m1.id);const vrijT=basis.bedreiging.find(t=>!basis.rel.dekt.some(x=>x[0]===m1.id&&x[1]===t.id)).id;s.rel.dekt.push([m1.id,vrijT]);D=proef(basis,s);const i=D.anders.find(q=>q.x.id===m1.id),v=i.v.find(q=>q.n==='dekt');act.kies[kV(i,v)]='s';r=heel(voegSamen(D));eis('lijst samenvoegen',r.rel.dekt.length===basis.rel.dekt.length+1);act.kies[kV(i,v)]='b';r=heel(voegSamen(D));eis('lijst vervangen',r.rel.dekt.filter(x=>x[0]===m1.id).map(x=>x[1]).join()===vrijT);
  /* twee mensen maakten allebei T90 */
  const a2=kl(b);a2.bedreiging.at(-1).t='Een heel ander verhaal over uitval';a2.bedreiging.at(-1).k='Uitval';D=proef(a2,b);eis('botsend nummer',D.nieuw.length===1&&D.nieuw[0].id==='T91'&&D.alleen.some(w=>w.x.id==='T90'));r=heel(voegSamen(D));eis('beide blijven',r.bedreiging.filter(t=>/^T9/.test(t.id)).length===2&&r.rel.dekt.some(x=>x[1]==='T91'));
  act.vast={T90:'T90'};D=verschillen();eis('zelf koppelen',!D.nieuw.length&&D.anders.some(q=>q.x.id==='T90'));{const n2=kl(basis),z=n2.maatregel.find(m=>(m.x||'').length>15);z.t='Iets anders';D=proef(n2,basis);eis('nieuwe titel, zelfde onderdeel',!D.nieuw.length&&D.anders.length===1);alles(D);eis('nieuwe titel terug',norm(voegSamen(D))===norm(basis));proef(a2,b)}act.vast={};act.los={[m1.id]:1};D=verschillen();eis('losmaken',D.nieuw.some(n=>n.y.id===m1.id&&n.id!==m1.id));heel(voegSamen(D));
  /* stroom midden in de rij; en niet zonder eind */
  const c=kl(basis),f0=c.element.findIndex(stroomJa),f=c.element[f0];c.element.push({id:'E90',t:'Tussenstation',y:'proces'});c.element.splice(f0+1,0,{id:'F90',t:'Tussenstap',y:'datastroom'});c.rel.van.push(['F90',c.rel.van.find(x=>x[0]===f.id)[1]]);c.rel.naar.push(['F90','E90']);c.rel.inVar.push(['F90','V1'],['E90','V1']);D=proef(basis,c);r=heel(voegSamen(D));eis('volgorde',r.element.findIndex(x=>x.id==='F90')===r.element.findIndex(x=>x.id===f.id)+1);
  act.kies['n:element:E90']=false;eis('eind ontbreekt',gaatMee(D).mist.has('F90'));r=heel(voegSamen(D));eis('stroom blijft weg',!r.element.some(x=>x.id==='F90')&&!r.rel.inVar.some(x=>x[0]==='F90'));
  /* ander model: gelijke nummers zijn toeval */
  const st=lees(STARTMODEL).db;D=proef(basis,st);eis('niet verwant',!act.verwant);alles(D);r=heel(voegSamen(D));const nT=new Set(D.nieuw.filter(n=>n.t==='bedreiging').map(n=>n.id));eis('niets overschreven',basis.bedreiging.every(t=>r.bedreiging.find(q=>q.id===t.id).t===t.t)&&nT.size===24&&r.gevolg.length===8);
  D=proef(r,st,{verwant:false});eis('tweede keer geeft geen dubbele titels',!D.nieuw.some(n=>n.t==='bedreiging'||n.t==='maatregel'));
  D=proef(lees(naarTekst(leegModel())).db,st);alles(D);r=heel(voegSamen(D));eis('leeg model vullen',norm(r)===norm(st));
  eis('kwaad',(()=>{const q=kl(basis);q.bedreiging[0].t='<img src=x onerror=window.kwaad=1>';proef(basis,q);scherm='act';teken();return !document.querySelector('.act img')})());
  act=null;return uit})()`);if(mis.length)throw Error(mis.join(', '));return true});
await test('actualiseren: scherm, overnemen en ongedaan maken',async p=>{await voorbeeld(p);
  await p.evaluate(`(async()=>{const q=lees(VOORBEELD).db;q.maatregel[0].t='B vraagt een andere bron of er een behandelrelatie is';q.maatregel[1].x='Andere tekst';q.bedreiging.push({id:'T99',t:'B verstrekt iets',k:'',el:[],sc:[],va:[],gr:[],door:[]});doel='ander.json';await tb(doel,naarTekst(q));window.voor=naarTekst(db);void A.actualiseer()})()`);
  await knop(p,'Kies een bestand');await p.waitForSelector('.act');if(await p.evaluate(`naarTekst(db)!==voor||!document.querySelector('.act mark')||B.handle!==null`))throw Error('begin');
  await p.locator('.act article',{hasText:'M01'}).first().getByRole('radio',{name:/Neem over/}).first().check();await p.click('nav [data-v=kaart]');await p.click('nav [data-v=act]');
  if(await p.evaluate(`Object.values(act.kies).join()`)!=='b')throw Error('keuze kwijt');await p.getByRole('button',{name:/^Nieuw \(1\)/}).click();await knop(p,'Neem over');
  if(!await p.evaluate(`db.maatregel[0].t.includes('andere bron')&&db.bedreiging.some(t=>t.id==='T99')&&act===null&&gewijzigd()`))throw Error('niet overgenomen');
  await knop(p,'Ongedaan');return p.evaluate(`naarTekst(db)===voor`)});
await test('actualiseren: verwijderen, en op de grens snel genoeg',async p=>{await voorbeeld(p);return p.evaluate(`(async()=>{
  const q=lees(VOORBEELD).db,e=q.element.find(stroomNee).id;q.element=q.element.filter(x=>x.id!==e&&!(stroomJa(x)&&[...q.rel.van,...q.rel.naar].some(y=>y[0]===x.id&&y[1]===e)));const er=new Set(q.element.map(x=>x.id).concat(TYPEN.filter(t=>t!=='element').flatMap(t=>q[t].map(x=>x.id))));RELS.forEach(r=>q.rel[r]=q.rel[r].filter(x=>er.has(x[0])&&er.has(x[1])));
  beginAct(q,'x');act.kies['w:'+e]=true;await pasToe();if(pak(e)||db.rel.van.some(x=>x[1]===e)||lees(naarTekst(db)).weg.length)throw Error('verwijderen');
  const g=leegModel();for(let i=0;i<2000;i++){g.bedreiging.push({id:'T'+i,t:'bedreiging nummer '+i+' '+'woord '.repeat(60),el:[],sc:[],va:[],gr:[]});g.maatregel.push({id:'M'+i,t:'maatregel '+i,w:[]});g.rel.dekt.push(['M'+i,'T'+i])}const h=JSON.parse(JSON.stringify(g));h.bedreiging.forEach(t=>t.t+=' anders');db=g;const t=performance.now();beginAct(h,'x');const ms=performance.now()-t;if(ms>3000)throw Error(ms);return true})()`)});
/* Bedreigingen */
const rijen=p=>p.locator('#ttrijen button').count();
await test('bedreigingen: opent met de lijst, nieuwe bedreiging met transactie en maatregelen',async p=>{await p.goto(url);await knop(p,'Begin hiermee');await p.waitForSelector('.tt #form');
  if((await p.locator('header nav button').allTextContents()).join()!=='Bedreigingen,Transacties,Maatregelen,Kaart,Raster,Pakketten,Alles,Controle,Uitleg')throw Error('tabs');
  if(await rijen(p)!==await p.evaluate(`db.bedreiging.length`))throw Error('niet alle bedreigingen');
  await knop(p,'Nieuwe bedreiging');await p.fill('#f_t','B geeft een token aan <img src=x onerror=window.kwaad=1>');await p.locator('[data-ttk="GF-AUTN-4"]').check();
  await p.locator('#ttrijen button').first().click();if(!await p.getByRole('alert').count()||await p.inputValue('#f_t')==='')throw Error('tekst niet beschermd');
  await p.selectOption('#f_dekt','M01');await knop(p,'Nieuwe maatregel');await p.fill('#f_t','B controleert iets nieuws');await knop(p,'Bewaar');
  if(await p.inputValue('#f_t')!=='B geeft een token aan <img src=x onerror=window.kwaad=1>')throw Error('terug naar bedreiging');await knop(p,'Bewaar');
  const t=await p.evaluate(`(()=>{const t=db.bedreiging.at(-1),y=ttTypen().find(y=>y.k==='GF-AUTN-4');return JSON.stringify([t.id,kiesT,y.fs.every(f=>t.el.includes(f.id)),y.va.every(v=>t.va.includes(v.id)),t.sc.length>0,mt(t).map(m=>m.id).join(),lees(naarTekst(db)).weg.length,document.querySelectorAll('.tt img,.tl img').length,!!window.kwaad,F().oud])})()`);
  if(t!=='["T25","T25",true,true,true,"M01,M19",0,0,false,"T25"]')throw Error(t);
  await knop(p,'Wijzig M01');if(await p.inputValue('#f_t')!==await p.evaluate(`pak('M01').t`))throw Error('maatregel openen');await knop(p,'Annuleer');
  await knop(p,'Haal M01 weg bij deze bedreiging');await knop(p,'Bewaar');if(await p.evaluate(`mt(pak('T25')).map(m=>m.id).join()+db.maatregel.some(m=>m.id==='M01')`)!=='M19true')throw Error('weghalen');
  for(let i=0;i<3;i++)await knop(p,'Ongedaan');return p.evaluate(`naarTekst(db)===naarTekst(lees(STARTMODEL).db)`)});
await test('bedreigingen: nieuwe transactie, deels, filter, zoeken en nu aan de beurt',async p=>{await p.goto(url);await knop(p,'Begin hiermee');await p.waitForSelector('.tt #form');
  await knop(p,'Nieuwe transactie');if(await p.evaluate(`F().dr.y`)!=='datastroom')throw Error('soort');await p.fill('#f_t','Proefvraag');await p.fill('#f_code','X-1');
  const [a,b]=await p.evaluate(`kies(velden('element').find(f=>f.n==='van'),F().dr).slice(0,2).map(x=>x.id)`);await p.selectOption('#f_van',a);await p.selectOption('#f_naar',b);await knop(p,'Bewaar');
  if(!await p.locator('[data-ttk="X-1"]').isChecked())throw Error('niet aangevinkt');await knop(p,'Bewaar');
  if(!await p.evaluate(`pak('T01').el.some(e=>pak(e).code==='X-1')`))throw Error('niet bewaard');
  const d=await p.evaluate(`(()=>{const L=ttTypen();for(const t of db.bedreiging)for(const y of L)if(ttStand(t,y)===1)return [t.id,y.k]})()`);
  if(d){await p.evaluate(`A.ttkies('${d[0]}')`);if(!/deels/.test(await p.locator(`[data-ttk="${d[1]}"]`).locator('xpath=..').textContent()))throw Error('deels')}
  await p.selectOption('#ttfil','ITI-78');if(await rijen(p)!==await p.evaluate(`ttVan(ttTypen().find(y=>y.k==='ITI-78')).length`))throw Error('filter');
  await p.selectOption('#ttfil','');await p.fill('#zoekt','T03');if(await rijen(p)!==1)throw Error('zoeken');
  await p.selectOption('#ttfil',' los');return await rijen(p)===await p.evaluate(`ttLos().length`)});
await test('effect per koppeling: kiezen, bewaren, bowtie en bestand',async p=>{await p.goto(url);await knop(p,'Begin hiermee');await p.waitForSelector('.tt #form');
  const [t,m]=await p.evaluate(`(()=>{const t=db.bedreiging.find(t=>mt(t).some(m=>m.f==='voorkomen'));return [t.id,mt(t).find(m=>m.f==='voorkomen').id]})()`);
  await p.evaluate(`A.ttkies('${t}')`);await p.selectOption(`[data-eff="${m}"]`,'detecteren');await knop(p,'Bewaar');
  const r=await p.evaluate(`(()=>{const t=pak('${t}'),m=pak('${m}'),q=lees(naarTekst(db));return JSON.stringify([ef(m,t),m.f,q.weg.length,q.db.eff['${m}/${t}']?.f,JSON.parse(naarTekst(db)).model.eff['${m}/${t}'].f])})()`);
  if(r!=='["detecteren","voorkomen",0,"detecteren","detecteren"]')throw Error(r);
  if(!await p.evaluate(`(()=>{const q=JSON.parse(naarTekst(db));q.model.eff['M01/T999']={f:'x'};q.model.eff['${m}/${t}']={f:'raar'};const r=lees(JSON.stringify(q));return r.weg.length===2&&!r.db.eff['${m}/${t}']})()`))throw Error('controle');
  if(!await p.evaluate(`(()=>{db.rel.dekt=db.rel.dekt.filter(x=>x.join('/')!=='${m}/${t}');return !JSON.parse(naarTekst(db)).model.eff})()`))throw Error('los effect bewaard');
  await knop(p,'Ongedaan');return p.evaluate(`naarTekst(db)===naarTekst(lees(STARTMODEL).db)`)});
await test('maatregelen: lijst, effect per bedreiging, nieuwe bedreiging en pakketten',async p=>{await p.goto(url);await knop(p,'Begin hiermee');await p.waitForSelector('.tt #form');
  await p.evaluate(`A.scherm('maatregelen')`);await p.waitForSelector('.tt #form');if(await rijen(p)!==await p.evaluate(`db.maatregel.length`)||await p.evaluate(`F().type`)!=='maatregel')throw Error('lijst');
  const m=await p.evaluate(`F().oud`),t=await p.evaluate(`F().dr.dekt[0]`);await p.selectOption(`[data-eff="${t}"]`,'herstellen');
  await knop(p,'Nieuwe bedreiging');await p.fill('#f_t','B krijgt iets nieuws');await knop(p,'Bewaar');
  if(await p.evaluate(`F().type+F().dr.dekt.includes('T25')+F().dr.eff['${t}']`)!=='maatregeltrueherstellen')throw Error('terug');await knop(p,'Bewaar');
  const r=await p.evaluate(`JSON.stringify([db.eff['${m}/${t}']?.f,R('dekt','${m}').includes('T25'),kiesM,!!document.querySelector('#f_bevat')])`);if(r!=='["herstellen",true,"'+m+'",true]')throw Error(r);
  await p.fill('#zoekt',m);return await rijen(p)===1});
await test('transacties: stromen, koppelen, weghalen en nieuwe bedreiging',async p=>{await p.goto(url);await knop(p,'Begin hiermee');await p.waitForSelector('.tt #form');
  await p.evaluate(`A.scherm('transacties')`);await p.waitForSelector('#txkop');if(await rijen(p)!==await p.evaluate(`ttTypen().length`))throw Error('lijst');
  await p.evaluate(`A.txkies('ITI-78')`);await knop(p,'Nu aan de beurt');if(!await p.evaluate(`lees(naarTekst(db)).db.focus.includes('ITI-78')`))throw Error('focus');await knop(p,'Ongedaan');await p.evaluate(`A.txkies('GF-AUTN-4')`);const v=await p.evaluate(`db.bedreiging.find(t=>!ttVan(ttTypen().find(y=>y.k==='GF-AUTN-4')).includes(t)).id`);await p.selectOption('#txkop',v);
  if(!await p.evaluate(`ttStand(pak('${v}'),ttTypen().find(y=>y.k==='GF-AUTN-4'))===2&&lees(naarTekst(db)).weg.length===0`))throw Error('koppelen');
  await knop(p,`Haal ${v} weg bij deze transactie`);if(await p.evaluate(`ttStand(pak('${v}'),ttTypen().find(y=>y.k==='GF-AUTN-4'))`)!==0)throw Error('weghalen');
  const f=await p.evaluate(`ttTypen().find(y=>y.k==='GF-AUTN-4').fs[0].id`);await knop(p,`Wijzig ${f}`);if(await p.evaluate(`F()?.oud`)!==f)throw Error('stroom');await knop(p,'Annuleer');
  await knop(p,'Nieuwe bedreiging');if(await p.evaluate(`scherm+F().type+ttStand(F().dr,ttTypen().find(y=>y.k==='GF-AUTN-4'))`)!=='bedreigingenbedreiging2')throw Error('nieuw');
  await knop(p,'Annuleer');for(let i=0;i<2;i++)await knop(p,'Ongedaan');return p.evaluate(`naarTekst(db)===naarTekst(lees(STARTMODEL).db)`)});
await test('transacties: lijst heen en terug, aanvullen en fouten melden',async p=>{await p.goto(url);await knop(p,'Begin hiermee');await p.waitForSelector('.tt');
  const r=await p.evaluate(`(()=>{const uit=[],eis=(n,w)=>{if(!w)uit.push(n)},voor=naarTekst(db),K=LIJST.kop.join('\\t')+'\\n';
    let q=leesLijst(lijstTekst(true));eis('heen en terug',naarTekst(q.ander)===voor&&!q.mis.length);q=leesLijst(lijstTekst(false));eis('alleen aan de beurt',naarTekst(q.ander)===voor&&!q.mis.length);
    q=leesLijst(lijstTekst(true).replace(/\\n/g,'\\r\\n'));eis('regeleinden',naarTekst(q.ander)===voor);
    db.bedreiging[0].t='=IMPORTXML("http://x","y")\\nregel twee\\tmet tab';const f=lijstTekst(true);eis('formule',!/(^|\\t|\\n)"?=/.test(f.replace(/\\nregel/g,''))&&f.includes("'=IMPORTXML"));q=leesLijst(f);eis('lastige tekst terug',q.ander.bedreiging[0].t===db.bedreiging[0].t&&!q.mis.length);db=lees(voor).db;
    q=leesLijst(K+'GF-AUTN-4\\t\\tB geeft iets weg\\t\\tB controleert iets\\nGF-AUTN-4\\t\\tB geeft iets weg\\tM01\\t\\nONZIN-1\\t\\tB mist iets\\t\\t\\nITI-67\\t\\t\\t\\tlosse maatregel\\n\\tT999\\t\\t\\t\\n\\tT01\\tEerste tekst\\t\\t\\n\\tT01\\tTweede tekst\\t\\t\\n');
    const a=q.ander,t=a.bedreiging.find(t=>t.t==='B geeft iets weg');eis('nieuw',a.bedreiging.length===26&&a.maatregel.length===19&&t.el.length===6&&a.rel.dekt.filter(x=>x[1]===t.id).length===2);eis('eerste telt',a.bedreiging[0].t==='Eerste tekst');eis('vier meldingen',q.mis.length===4&&/Rij 4/.test(q.mis[0])&&/Rij 5/.test(q.mis[1])&&/Rij 6/.test(q.mis[2])&&/Rij 8/.test(q.mis[3]));
    eis('eigen model blijft',naarTekst(db)===voor);eis('zonder kop',!!leesLijst('a\\tb').fout);eis('te veel',!!leesLijst(K+'x\\n'.repeat(6000)).fout);eis('open aanhalingsteken',!!leesLijst('"'.repeat(1e5)).fout);
    eis('komma',leesLijst('Transactie;Wat overkomt B?\\nITI-67;B ziet iets').ander.bedreiging.length===25);const t0=performance.now();leesLijst(K+Array.from({length:1900},(_,i)=>'ITI-67\\t\\tB mist '+i+'\\t\\tB doet '+i).join('\\n'));eis('snel',performance.now()-t0<3000);return uit})()`);if(r.length)throw Error(r.join(', '));
  const lijst=await p.evaluate(`lijstTekst(true)`);await p.evaluate(`void A.lijstin()`);await p.fill('#vraag_l',lijst.replace(/(\tT01\t)[^\t]*/g,'$1B verstrekt iets volledig anders zonder overlap')+'\nITI-67 Documenten zoeken\t\tB ziet iets nieuws\t\tB kijkt na');await knop(p,'Bekijk de verschillen');await p.waitForSelector('.act');
  if(await p.locator('.act .verw').count())throw Error('vraag hoort er niet');const g=await p.evaluate(`(()=>{const D=verschillen();return JSON.stringify([D.anders.map(i=>i.x.id),D.nieuw.map(n=>n.id),D.alleen.length])})()`);if(g!=='[["T01"],["T25","M19"],0]')throw Error(g);
  await knop(p,'Neem over');return p.evaluate(`scherm==='bedreigingen'&&db.bedreiging.length===25&&mt(pak('T25')).length===1&&db.bedreiging[0].t===lees(STARTMODEL).db.bedreiging[0].t`)});
await test('werkt als lokaal bestand',async p=>{await p.goto(pathToFileURL(app).href);await knop(p,'Nieuw model');await p.fill('#vraag_n','Proef');await knop(p,'Maak model');await knop(p,'Nieuw scenario');await p.fill('#f_t','Een scenario');await knop(p,'Bewaar');await wacht(p,`!kopieT&&Object.keys(localStorage).some(k=>k.startsWith(KOPIE))`);return p.evaluate(`db.naam==='Proef'&&db.scenario.length===1`)});
await test('snelheid op de grens',async p=>{await p.goto(url);const r=await p.evaluate(`(()=>{const uit=[];for(const [np,ns,nf,nt] of [[10,40,60,100],[20,60,120,300],[30,100,200,2000]]){const d=leegModel();d.scenario=[{id:'S1',t:'s'}];d.variant=[{id:'V1',t:'v'}];d.rel.varSc=[['V1','S1']];
  for(let i=0;i<np;i++)d.partij.push({id:'PA'+i,t:'p'+i,soort:''});for(let i=0;i<ns;i++){d.element.push({id:'E'+i,t:'e'+i,y:'proces'});d.rel.bijPa.push(['E'+i,'PA'+i%np])}
  for(let i=0;i<nf;i++){d.element.push({id:'F'+i,t:'f'+i,y:'datastroom'});d.rel.van.push(['F'+i,'E'+i*7%ns]);d.rel.naar.push(['F'+i,'E'+(i*7+1+i%5)%ns])}d.element.forEach(e=>{d.rel.inVar.push([e.id,'V1']);d.rel.inSc.push([e.id,'S1'])});
  for(let i=0;i<nt;i++)d.bedreiging.push({id:'T'+i,t:'t',el:['F'+i%nf],sc:['S1'],va:['V1'],gr:[]});const q=lees(naarTekst(d));if(q.fout||q.weg.length)throw Error(q.fout||q.weg[0]);const t=performance.now();begin(q.db);const k=performance.now()-t;const t2=performance.now();A.scherm('controle');A.scherm('dreiging');uit.push([np,ns,nf,nt,Math.round(k),Math.round(performance.now()-t2)])}return uit})()`);console.log('     partijen, systemen, stromen, bedreigingen, kaart ms, lijsten ms: '+JSON.stringify(r));return r.every(x=>x[4]<3000&&x[5]<3000)});
await b.close();srv.close();console.log(fout?`${fout} mislukt`:'Alles goed');process.exit(fout?1:0);
