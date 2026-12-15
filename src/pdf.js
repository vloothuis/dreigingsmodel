/* Een PDF die mensen lezen en die de app weer kan openen. Het model zit als bijlage in het bestand; alleen die bijlage telt bij het openen. */
const PDFGRENS={bytes:25e6,bijlagen:20};
const MAAT=["278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584 0 556 600 600 600 600 1000 600 600 600 600 600 600 600 600 600 600 600 222 222 333 333 350 556 1000 600 600 600 600 600 600 600 600 278 333 556 556 556 556 260 556 333 737 370 556 584 333 737 333 400 584 333 333 333 556 537 278 333 333 365 556 834 834 834 611 667 667 667 667 667 667 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 500 556 556 556 556 278 278 278 278 556 556 556 556 556 556 556 584 611 556 556 556 556 500 556 500","278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584 0 556 600 600 600 600 1000 600 600 600 600 600 600 600 600 600 600 600 278 278 500 500 350 556 1000 600 600 600 600 600 600 600 600 278 333 556 556 556 556 280 556 333 737 370 556 584 333 737 333 400 584 333 333 333 611 556 278 333 333 365 556 834 834 834 611 722 722 722 722 722 722 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 556 556 556 556 556 278 278 278 278 611 611 611 611 611 611 611 584 611 611 611 611 611 556 611 556"].map(s=>s.split(' ').map(Number));
const WIN='€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';
/* elke byte wordt één teken, en terug */
const ruwVan=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return s};
const naarBytes=s=>{const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b};
const hex=s=>{let r='';for(let i=0;i<s.length;i++)r+=s.charCodeAt(i).toString(16).padStart(2,'0');return '<'+r+'>'};
const utf16=s=>{let r='þÿ';for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);r+=String.fromCharCode(c>>8,c&255)}return hex(r)};
/* leesbare tekst: alleen tekens die in Helvetica zitten */
const win=s=>[...String(s).replace(/→/g,'naar').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/\t/g,' ')].map(c=>{const p=x=>{const k=x.codePointAt(0);if(k>=32&&k<127||k>=160&&k<256)return x;const i=WIN.indexOf(x);return i>=0&&x.length===1&&k>255?String.fromCharCode(128+i):''};return p(c)||p(c.normalize('NFKD')[0])||(c.codePointAt(0)<32?'':'?')}).join('');
const maat=(s,g,vet)=>{let n=0;const m=MAAT[vet?1:0];for(let i=0;i<s.length;i++)n+=m[s.charCodeAt(i)-32]||0;return n*g/1000};
function regels(s,b,g,vet){
  const uit=[];
  for(const al of String(s).split(/\r?\n/)){let l='';
    for(let w of win(al).split(' ')){const p=l?l+' '+w:w;if(maat(p,g,vet)<=b){l=p;continue}
      if(l)uit.push(l);while(maat(w,g,vet)>b&&w.length>1){let n=w.length-1;while(n>1&&maat(w.slice(0,n),g,vet)>b)n=Math.min(n-1,Math.floor(n*.9));uit.push(w.slice(0,n));w=w.slice(n)}l=w}
    uit.push(l)}
  return uit;
}
const korter=(s,n=90)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s};
const vinger=s=>{const h=[0x811c9dc5,0x1b873593,0x9e3779b9,0x85ebca6b];for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);for(let k=0;k<4;k++)h[k]=Math.imul(h[k]^c^k,16777619)}return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')};

/* --- Bladzijden --- */
function pdfBlad(){
  const D={p:[],kop:[],y:0,w:595,h:842,r:48},n=x=>(+x).toFixed(1).replace(/\.0$/,'');
  const zet=s=>D.p.at(-1).s.push(s);
  D.nieuw=(w=595,h=842)=>{D.p.push({w,h,s:[]});Object.assign(D,{w,h,y:h-D.r})};
  D.plaats=b=>{if(D.y-b<D.r){D.nieuw(D.w,D.h);return true}return false};
  D.kleur=(c,lijn)=>zet(c+(lijn?' RG':' rg'));
  D.regel=(s,x,y,g=9.5,vet=0,c='.07 .19 .23')=>zet(`${c} rg BT /F${vet?2:1} ${n(g)} Tf ${n(x)} ${n(y)} Td ${hex(s)} Tj ET`);
  D.midden=(s,x,y,g,vet,c)=>D.regel(s,x-maat(s,g,vet)/2,y,g,vet,c);
  D.lijn=(x,y,x2,y2,d=.6,streep='',c='.25 .35 .37')=>zet(`${c} RG ${n(d)} w [${streep}] 0 d ${n(x)} ${n(y)} m ${n(x2)} ${n(y2)} l S`);
  D.vlak=(x,y,b,h,vul,rand)=>zet(`${vul?vul+' rg ':''}${rand?`${rand} RG .8 w [] 0 d `:''}${n(x)} ${n(y)} ${n(b)} ${n(h)} re ${vul&&rand?'B':vul?'f':'S'}`);
  D.rond=(x,y,r,vul=1)=>{const k=r*.552;zet(`.07 .19 .23 ${vul?'rg':'RG 1.2 w [] 0 d'} ${n(x+r)} ${n(y)} m ${[[x+r,y+k,x+k,y+r,x,y+r],[x-k,y+r,x-r,y+k,x-r,y],[x-r,y-k,x-k,y-r,x,y-r],[x+k,y-r,x+r,y-k,x+r,y]].map(q=>q.map(n).join(' ')+' c').join(' ')} ${vul?'f':'S'}`)};
  D.ruimte=b=>{D.y-=b};
  D.tekst=(s,{g=9.5,vet=0,x=0,b=0,c}={})=>{const h=g*1.36;for(const l of regels(s,b||D.w-2*D.r-x,g,vet)){D.plaats(h);D.y-=h;D.regel(l,D.r+x,D.y+g*.3,g,vet,c)}};
  D.kopje=(s,diep)=>{const g=[0,18,13.5,10.5][diep];if(D.p.at(-1).s.length)D.ruimte([0,10,18,9][diep]);D.plaats(g*1.4+46);if(diep<3)D.kop.push({t:String(s),diep,p:D.p.length-1,y:D.y+4});D.tekst(s,{g,vet:1});D.ruimte(diep<3?4:1)};
  D.veld=(l,v)=>{const t=String(v),b=118;D.plaats(13);const y=D.y,p=D.p.length;regels(l,b-8,9,1).forEach((r,i)=>D.regel(r,D.r,y-10-i*12,9,1));D.tekst(t,{g:9,x:b});if(D.p.length===p)D.y=Math.min(D.y,y-12*regels(l,b-8,9,1).length);D.ruimte(2)};
  D.tabel=(kol,rijen)=>{const br=D.w-2*D.r,X=kol.reduce((a,k)=>[...a,a.at(-1)+k[1]*br],[D.r]);
    const kopR=()=>{D.y-=13;kol.forEach((k,i)=>D.regel(win(k[0]),X[i],D.y+3,8,1));D.lijn(D.r,D.y,D.w-D.r,D.y,.9)};
    D.plaats(40);kopR();
    rijen.forEach(r=>{const c=r.map((v,i)=>regels(v,kol[i][1]*br-7,8.5,0));let van=0,hoog=Math.max(...c.map(q=>q.length));
      if(D.y-Math.min(hoog,6)*11.5-5<D.r){D.nieuw(D.w,D.h);kopR()}
      while(van<hoog){let k=Math.min(hoog-van,Math.floor((D.y-D.r-5)/11.5));if(k<1){D.nieuw(D.w,D.h);kopR();continue}
        c.forEach((q,i)=>q.slice(van,van+k).forEach((l,j)=>D.regel(l,X[i],D.y-10-j*11.5,8.5)));D.y-=k*11.5+4;van+=k}
      D.lijn(D.r,D.y,D.w-D.r,D.y,.3,'','.75 .8 .78')});D.ruimte(6)};
  return D;
}

/* --- Kaart van de gekozen variant, in rijen per bladzijde --- */
const LAND=['.9 .92 .9','.95 .93 .87','.92 .9 .95','.89 .91 .94','.94 .94 .92'];
function pdfKaart(D,titel){
  const {fs,ks,kol,pas,K,deel,rijen}=indeling();if(!ks.length)return;
  const RH=38,W=842,H=595,m=40,topY=H-m-62,per=Math.floor((topY-m)/RH),cw=(W-2*m)/kol.length,B=Math.min(120,cw*.6),X=i=>m+cw*i+cw/2;
  const bij=id=>db.bedreiging.filter(t=>t.el.includes(id)&&t.va.includes(va)&&t.sc.includes(sc)).map(t=>t.id);
  for(let q=0;q*per<rijen;q++){
    const a=q*per,z=Math.min(rijen,a+per)-1,ry=r=>topY-(r-a)*RH-RH/2,onder=topY-(z-a+1)*RH;
    D.nieuw(W,H);if(!q)D.kop.push({t:'Kaart',diep:3,p:D.p.length-1,y:H-m});
    D.regel(win(korter(titel,110)),m,H-m-4,12,1);if(rijen>per)D.regel(`Deel ${q+1} van ${Math.ceil(rijen/per)}`,W-m-60,H-m-4,9);
    let l=m;const randen=[];pas.forEach((p,i)=>{const n=kol.filter(c=>c.pi===i).length,b=n*cw,x=pak(p);D.vlak(l,onder-6,b,H-m-14-onder+6,LAND[{bronhouder:0,raadpleger:1,voorziening:2,leverancier:3}[x?.soort]??4]);
      regels(x?x.t+(x.soort==='bronhouder'&&!/\bB\b/.test(x.t)?' (B)':''):'Zonder partij',b-6,8,1).slice(0,3).forEach((r,j)=>D.midden(r,l+b/2,H-m-25-j*10,8,1));l+=b;
      if(i<pas.length-1)randen.push(l)});randen.forEach(l=>D.lijn(l,onder-6,l,H-m-14,1,'4 3','.4 .5 .52'));
    ks.forEach(k=>{const x=X(K[k.id]),d=deel[k.id],zicht=r=>Math.min(r[1],z)-Math.max(r[0],a),g=d.reduce((s,r,i)=>zicht(r)>zicht(d[s])?i:s,0);
      d.slice(1).forEach((r,i)=>{const y1=Math.min(topY,ry(d[i][1])),y2=Math.max(onder,ry(r[0]));if(y1>y2)[-1,1].forEach(s=>D.lijn(x+s*(B/2-8),y1,x+s*(B/2-8),y2,.8,'3 3','.6 .65 .65'))})
      d.forEach(([r1,r2],i)=>{const v=Math.max(r1,a),t=Math.min(r2,z);if(v>t)return;const y=ry(v)+RH/2-3,y2=ry(t)-RH/2+3;D.vlak(x-B/2,y2,B,y-y2,'1 1 1','.07 .19 .23');
        if(i!==g)return;const pop=mens(k)?14:0;if(pop){const px=x-B/2+9,py=y-8;D.rond(px,py,2.6,0);D.lijn(px,py-2.6,px,py-11,1.2);D.lijn(px-4.5,py-5.5,px+4.5,py-5.5,1.2);D.lijn(px,py-11,px-3.5,py-17,1.2);D.lijn(px,py-11,px+3.5,py-17,1.2)}
        const n=Math.max(1,Math.floor((y-y2-4)/8.6)),tb=bij(k.id),rr=regels(k.id+' '+k.t,B-8-pop,7.2,1).slice(0,n);rr.forEach((s,j)=>D.regel(s,x-B/2+5+pop,y-9-j*8.6,7.2,1));if(tb.length&&rr.length<n)regels(tb.join(' '),B-8-pop,6.8,0).slice(0,n-rr.length).forEach((s,j)=>D.regel(s,x-B/2+5+pop,y-10-(rr.length+j)*8.6,6.8))})});
    fs.slice(a,z+1).forEach((f,i)=>{const [p,r]=eind(f).map(e=>K[e]),s=r>p?1:-1,x1=X(p)+s*B/2,x2=X(r)-s*B/2,y=ry(a+i)-9,L=Math.min(x1,x2),M=Math.max(x1,x2);
      D.lijn(x1,y,x2-s*2,y,1.3,'','.07 .19 .23');D.lijn(x2-s*7,y+3.5,x2-s*1,y,1.3,'','.07 .19 .23');D.lijn(x2-s*7,y-3.5,x2-s*1,y,1.3,'','.07 .19 .23');
      const tb=bij(f.id),smal=M-L<70,g=smal?6.2:7.2,rr=regels(f.id+' '+tit(f),smal?M-L-1:M-L-6,g,0),t2=rr.slice(0,smal?3:2);t2.forEach((q,j)=>D.midden(q,(L+M)/2,y+(smal?8:4)+(t2.length-1-j)*(smal?6.8:8.2),g,0));
      if(tb.length)D.midden(regels(tb.join(' '),M-L-22,6.8,1)[0],(L+M)/2+s*4,y-8.5,6.8,1);
      D.rond(x1+s*8,y,6);D.midden(String(a+i+1),x1+s*8,y-2.5,7,1,'1 1 1')});
  }
}

/* --- Leesbare inhoud --- */
const metNaam=id=>{const x=pak(id);return x?`${id} ${korter(naam(x))}`:`${id} (bestaat niet)`};
function veldTekst(t,f,x){
  if(f.als&&!f.als(x))return '';
  const v=x[f.n];
  if(f.k==='rel')return (f.uit?R(f.n,x.id):L(f.n,x.id)).map(metNaam).join('\n');
  if(f.k==='codes')return (v||[]).map(metNaam).join('\n');
  if(f.k==='ref')return v?metNaam(v):'';
  if(f.k==='multi')return (v||[]).map(q=>f.o[q]).join(', ');
  if(f.k==='enum')return f.o[v]||'';
  if(f.k==='bs')return db.context.map(c=>{const b=db.bs[x.id+'/'+c.id];return b?`${c.id} ${korter(c.t)}: ${STATUS[b.s]||b.s}${b.t?'. '+b.t:''}`:''}).filter(Boolean).join('\n');
  return String(v??'');
}
function pdfInhoud(D){
  D.nieuw();D.kop.push({t:'Over dit model',diep:1,p:0,y:D.h-D.r});
  D.tekst(db.naam||'Model zonder naam',{g:24,vet:1});D.ruimte(6);
  D.tekst('Dreigingsmodel, opgeslagen op '+new Date().toLocaleString('nl-NL',{dateStyle:'long',timeStyle:'short'}));D.tekst(`Datamodel versie ${VERSIE}`);D.ruimte(10);
  D.tekst('Deze PDF is te lezen en te bewerken',{g:12,vet:1});
  D.tekst('Het hele model zit als bijlage in dit bestand. Wie de PDF heeft, heeft dus ook alle gegevens. Open de PDF in de app Dreigingsmodel om verder te werken. De bijlage is leidend: een wijziging of opmerking in deze tekst verandert het model niet.',{g:10.5});D.ruimte(10);
  D.tekst('Inhoud van het model',{g:12,vet:1});TYPEN.filter(t=>db[t].length).forEach(t=>D.tekst(`${db[t].length} ${(db[t].length===1?SCH[t].l:SCH[t].lp).toLowerCase()}`));D.ruimte(10);
  D.tekst('Hoe lees je de kaarten?',{g:12,vet:1});
  D.tekst('Elke kolom is een systeem of persoon. Elke pijl is een bericht. De nummers geven de volgorde. Een stippellijn is de overgang naar een andere partij. Onder een pijl en in een blok staan de bedreigingen op die plek.');
  db.scenario.forEach(s=>varVan(s.id).forEach(v=>in_(s.id,v.id,()=>{
    const fs=alleStromen(),ts=db.bedreiging.filter(t=>past(t)),titel=`${s.t}: ${v.t}`;
    D.nieuw();D.kopje(titel,1);
    if(v.b)D.tekst(v.b);if(s.b)D.tekst(s.b);D.ruimte(6);
    velden('scenario').filter(f=>f.k==='text'&&f.n!=='t'&&s[f.n]).forEach(f=>D.veld(f.l,s[f.n]));
    if(fs.length){D.kopje('Transacties',2);D.tabel([['Nr.',.05],['Transactie',.32],['Van',.2],['Naar',.2],['Bedreigingen',.23]],fs.map((f,i)=>[String(i+1),f.id+' '+korter(tit(f),160),...eind(f).map(e=>korter(pak(e)?.t)),ts.filter(t=>t.el.includes(f.id)).map(t=>t.id).join(', ')]))}
    if(ts.length){D.kopje('Bedreigingen en maatregelen',2);D.tabel([['Bedreiging',.5],['Maatregelen',.5]],ts.map(t=>[`${t.id} ${korter(naam(t))}`,mt(t).map(m=>`${m.id} ${korter(m.t)}`).join('\n')||'Nog geen maatregel']))}
    pdfKaart(D,titel)})));
  const rs=Object.keys(db.rest).sort();if(rs.length){D.nieuw(595,842);D.kopje('Wat blijft over',1);D.tekst('Per maatregel en bedreiging: wat de bronhouder nog kan overkomen, en het besluit daarover.');
    D.tabel([['Maatregel',.22],['Bedreiging',.22],['Wat kan de bronhouder nog overkomen?',.34],['Besluit',.22]],rs.map(k=>{const [m,t]=k.split('/'),r=db.rest[k];return [`${m} ${korter(pak(m)?.t)}`,`${t} ${korter(naam(pak(t)))}`,r.t||'',[BESLUIT[r.b||'open'],r.n].filter(Boolean).join('. ')]}))}
  TYPEN.filter(t=>db[t].length).forEach((t,i)=>{D.nieuw(595,842);D.kopje('Alle '+SCH[t].lp.toLowerCase(),1);
    db[t].forEach(x=>{D.kopje(`${x.id} ${korter(naam(x),200)}`,3);velden(t).forEach(f=>{const s=veldTekst(t,f,x);if(s&&!(f.n==='t'&&s===naam(x)))D.veld(f.l,s)})})});
}

/* --- Bestand --- */
function maakPdf(){
  /* "endstream" in de tekst zou de bijlage voor andere programma's te vroeg laten stoppen */
  const json=ruwVan(new TextEncoder().encode(naarTekst(db))).replace(/endstream|endobj/g,s=>'\\u0065'+s.slice(1));
  const D=pdfBlad();pdfInhoud(D);
  const O=[],bij=s=>O.push(s),N=D.p.length,titel=db.naam||'Dreigingsmodel',nP=i=>9+2*i,nK=9+2*N,K=D.kop,bn=bestandsnaam()+'.dreigingsmodel.json';
  /* bladwijzers: diepte 3 hangt onder de vorige van diepte 1 */
  const ouder=K.map((k,i)=>{for(let j=i-1;j>=0;j--)if(K[j].diep===1&&k.diep>1)return j;return -1}),kind=o=>K.map((_,i)=>i).filter(i=>ouder[i]===o),ref=i=>`${nK+i} 0 R`;
  const top=kind(-1);
  bij(`<</Type/Catalog/Pages 2 0 R/Lang(nl-NL)/ViewerPreferences<</DisplayDocTitle true>>/PageMode/UseOutlines/Outlines 8 0 R/Names<</EmbeddedFiles<</Names[${hex(bn)} 7 0 R]>>>>/AF[7 0 R]>>`);
  bij(`<</Type/Pages/Count ${N}/Kids[${D.p.map((_,i)=>nP(i)+' 0 R').join(' ')}]>>`);
  bij(`<</Title ${utf16(titel)}/Subject ${utf16('Datamodel versie '+VERSIE)}/Datamodelversie ${VERSIE}/Creator ${utf16('Dreigingsmodel')}/Producer ${utf16('Dreigingsmodel')}>>`);
  ['Helvetica','Helvetica-Bold'].forEach(f=>bij(`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`));
  bij(`<</Type/EmbeddedFile/Subtype/application#2Fjson/Params<</Size ${json.length}>>/Length ${json.length}>>\nstream\n${json}\nendstream`);
  bij(`<</Type/Filespec/F ${hex(bn)}/UF ${utf16(bn)}/EF<</F 6 0 R/UF 6 0 R>>/AFRelationship/Source/Desc ${utf16('Het model. Open deze PDF in de app Dreigingsmodel.')}>>`);
  bij(`<</Type/Outlines/First ${ref(top[0])}/Last ${ref(top.at(-1))}/Count ${top.length}>>`);
  D.p.forEach((p,i)=>{const v=win(korter(titel,80)),nr=`${i+1} van ${N}`,g=`.25 .35 .37 rg BT /F1 8 Tf ${40} 22 Td ${hex(v)} Tj ET BT /F1 8 Tf ${(p.w-40-maat(nr,8)).toFixed(1)} 22 Td ${hex(nr)} Tj ET`,s=p.s.join('\n')+'\n'+g;
    bij(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${p.w} ${p.h}]/Resources<</Font<</F1 4 0 R/F2 5 0 R>>>>/Contents ${nP(i)+1} 0 R>>`);bij(`<</Length ${s.length}>>\nstream\n${s}\nendstream`)});
  K.forEach((k,i)=>{const br=kind(ouder[i]),j=br.indexOf(i),ki=k.diep===1?kind(i):[];
    bij(`<</Title ${utf16(korter(k.t,150))}/Parent ${ouder[i]<0?'8 0 R':ref(ouder[i])}/Dest[${nP(k.p)} 0 R/XYZ 0 ${Math.round(k.y+12)} null]${j?'/Prev '+ref(br[j-1]):''}${j<br.length-1?'/Next '+ref(br[j+1]):''}${ki.length?`/First ${ref(ki[0])}/Last ${ref(ki.at(-1))}/Count -${ki.length}`:''}>>`)});
  const deel=['%PDF-1.7\n%âãÏÓ\n'],plek_=[];let n=deel[0].length;
  O.forEach((o,i)=>{const s=`${i+1} 0 obj\n${o}\nendobj\n`;plek_.push(n);n+=s.length;deel.push(s)});
  deel.push(`xref\n0 ${O.length+1}\n0000000000 65535 f \n${plek_.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')}`);
  const lijf=deel.join(''),id=vinger(lijf);
  return naarBytes(lijf+`trailer\n<</Size ${O.length+1}/Root 1 0 R/Info 3 0 R/ID[<${id}><${id}>]>>\nstartxref\n${n}\n%%EOF\n`);
}

/* --- Openen: alleen de bijlage telt --- */
const isPdf=s=>s.slice(0,1024).includes('%PDF-');
const pdfGaaf=s=>{const i=s.lastIndexOf('trailer\n<<'),m=i>0&&/^trailer\n<<\/Size \d+\/Root 1 0 R\/Info 3 0 R\/ID\[<([0-9a-f]{32})><\1>\]>>\nstartxref\n\d+\n%%EOF\n$/.exec(s.slice(i));return !!m&&vinger(s.slice(0,i))===m[1]};
async function uitpakken(b,max){
  const st=new DecompressionStream('deflate'),w=st.writable.getWriter(),r=st.readable.getReader(),uit=[];let n=0;
  w.write(b).catch(()=>{});w.close().catch(()=>{});
  /* een extra teken na de gegevens geeft pas aan het eind een fout; wat er al is, telt */
  try{for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel().catch(()=>{});return null}uit.push(value)}}catch{}
  const a=new Uint8Array(n);let i=0;uit.forEach(u=>{a.set(u,i);i+=u.length});return a;
}
/* Geeft {fout} of {tekst, gaaf}. gaaf: niemand heeft de PDF na het opslaan gewijzigd. */
async function leesPdf(s){
  const hulp_=' Haal in een PDF-lezer de bijlage uit het bestand en open die, of vraag om het bestand zelf.';
  const laatste=new Map();let p=0,tel=0;
  while((p=s.indexOf('/EmbeddedFile',p))>=0){
    const q=p;p+=13;if(/[A-Za-z0-9]/.test(s[p]||''))continue;
    const o=s.lastIndexOf('obj',q);if(o<0||q-o>4000)continue;
    const m=/(\d{1,10})\s+(\d{1,5})\s+$/.exec(s.slice(Math.max(0,o-24),o)),e=s.indexOf('stream',q);if(!m||e<0||e-q>4000)continue;
    if(++tel>PDFGRENS.bijlagen)return {fout:'Deze PDF heeft te veel bijlagen.'+hulp_};
    laatste.set(+m[1],{kop:s.slice(o+3,e),van:e+6+(s[e+6]==='\r'?1:0)+(s[e+6]==='\n'||s[e+7]==='\n'?1:0)});
  }
  const modellen=new Set();let over=GRENS.bytes*2,dicht=false;
  for(const {kop,van} of laatste.values()){
    let l=/\/Length\s+(\d+)(?:\s+(\d+)\s+R)?/.exec(kop),n=l?+l[1]:NaN;
    if(l?.[2]!==undefined){const i=Math.max(s.lastIndexOf(`\n${l[1]} ${l[2]} obj`),s.lastIndexOf(`\r${l[1]} ${l[2]} obj`)),x=i<0?null:/obj\s*(\d+)/.exec(s.slice(i,i+60));n=x?+x[1]:NaN}
    if(!(n>=0)||!/^\s*endstream/.test(s.slice(van+n,van+n+12))){const e=s.indexOf('endstream',van);if(e<0)continue;n=e-van}
    const f=/\/Filter\s*(?:\[\s*)?(\/\w+)?([^\]>]*)/.exec(kop);let b=naarBytes(s.slice(van,van+n));
    if(f){if(f[1]!=='/FlateDecode'||/^\s*\/(?!Length|Type|Subtype|Params|DL)\w/.test(f[2])||/\/DecodeParms/.test(kop)){dicht=true;continue}
      b=await uitpakken(b,Math.min(over,GRENS.bytes*1.5));if(!b)return {fout:'De bijlage in deze PDF is te groot.'}}
    over-=b.length;if(over<0)return {fout:'De bijlagen in deze PDF zijn samen te groot.'};
    const t=new TextDecoder().decode(b);if(/^\s*\{\s*"formaat"\s*:\s*"dreigingsmodel"/.test(t))modellen.add(t);
  }
  if(modellen.size>1)return {fout:'In deze PDF zitten verschillende modellen. De app weet niet welk model geldt.'+hulp_};
  if(modellen.size===1)return {tekst:[...modellen][0],gaaf:pdfGaaf(s)};
  if(/\/Encrypt\s+\d+\s+\d+\s+R|\/Encrypt\s*<</.test(s))return {fout:'Deze PDF is versleuteld. De app kan de bijlage niet lezen.'+hulp_};
  return {fout:dicht?'De app kan de bijlage in deze PDF niet uitpakken.'+hulp_:'In deze PDF zit geen model. Misschien heeft een ander programma de bijlage weggelaten, zoals bij afdrukken naar PDF. Vraag om het bestand zelf.'};
}
