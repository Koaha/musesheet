// Independent checks of the built page. No browser needed.
// node check.js        everything
// node check.js q|t|e|x  questions | theory tables and drills in every key | labs and ear trainers | excerpts
const fs=require('fs'),vm=require('vm');
const stub=()=>new Proxy(function(){}, {get:(t,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?undefined:k==='value'?'72':k==='querySelectorAll'?()=>[]:k==='children'?[]:k==='keys'?new Proxy({}, {get:()=>stub()}):k==='els'?[]:stub(),apply:()=>stub(),set:()=>true});
const path=require('path'),html=fs.readFileSync(path.join(__dirname,'..','theory.html'),'utf8');
const parts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const src=parts.join('\n').replace(/window\.addEventListener\('hashchange',route\);route\(\);/,'').replace("renderMap();","")+'\n;globalThis.T={EX,Q,L,CH,MAJ,MIN,KEYS,IV,midi,up,show,bare,scale,chord,invert,voice,chordsIn,CAD,drill,PD,ER,LAB,REF,EAR,MAJK,MINK,SP12,spell,fing,PATS,PROG,shift,pretty};';
// capture drills instead of drawing them
const code=src.replace('function drill(name,rh,lh,tip,beats=4){','function drill(name,rh,lh,tip,beats=4){globalThis.D.push({name,rh,lh,beats,tip});return stubEl;');
const D=[];const g={D,stubEl:stub(),document:stub(),window:stub(),location:{hash:''},localStorage:{getItem:()=>null,setItem(){}},setTimeout,clearTimeout,cancelAnimationFrame(){},requestAnimationFrame(){},console,Math,JSON,Object,Array,Set,Map,String,Number,Proxy};
g.globalThis=g;vm.createContext(g);vm.runInContext(code,g);const T=g.T;let bad=0;const fail=m=>{if(bad++<25)console.log('FAIL',m);};
const only=process.argv[2]||'all';
const PC={C:0,'C♯':1,'D♭':1,D:2,'D♯':3,'E♭':3,E:4,'F♭':4,'E♯':5,F:5,'F♯':6,'G♭':6,G:7,'G♯':8,'A♭':8,A:9,'A♯':10,'B♭':10,B:11,'C♭':11,'B♯':0,'C×':2,'D×':4,'F×':7,'G×':9,'A×':11,'B♭♭':9,'E♭♭':2,'A♭♭':7,'D♭♭':0};
if(only==='q'||only==='all'){let n=0;
 for(const id in T.Q)T.Q[id].forEach((f,k)=>{for(let i=0;i<2500;i++){n++;const q=f(),w=id+'#'+k+' '+q.ask;
  if(/undefined|NaN|null/.test(q.ask+q.why+(q.ans||'')))fail('text '+w+' | '+q.why);
  if(q.choices){if(new Set(q.choices).size!==q.choices.length)fail('dup '+w+q.choices);if(q.choices.filter(c=>c===q.ans).length!==1)fail('ans '+w+' '+q.ans+' in '+q.choices);if(q.choices.length<2)fail('few '+w+q.choices);
    const pcs=q.choices.map(c=>PC[c]).filter(x=>x!==undefined);if(pcs.length===q.choices.length&&new Set(pcs).size!==pcs.length)fail('two names for one key '+w+' '+q.choices);}
  else{const lo=q.lo||60,hi=q.hi||83;q.want.forEach(m=>{if(!Number.isInteger(m)||m<lo||m>hi)fail(`range ${w} ${m} not in ${lo}-${hi}`);});Object.keys(q.marks||{}).forEach(m=>{if(+m<lo||+m>hi)fail('mark '+w);});}
 }});console.log('questions checked',n);}
if(only==='t'||only==='all'){
 // spelling against a hand-typed table, not the page's own maths
 const M={C:'C D E F G A B',G:'G A B C D E F♯',D:'D E F♯ G A B C♯',A:'A B C♯ D E F♯ G♯',E:'E F♯ G♯ A B C♯ D♯',B:'B C♯ D♯ E F♯ G♯ A♯','F#':'F♯ G♯ A♯ B C♯ D♯ E♯',Db:'D♭ E♭ F G♭ A♭ B♭ C',Ab:'A♭ B♭ C D♭ E♭ F G',Eb:'E♭ F G A♭ B♭ C D',Bb:'B♭ C D E♭ F G A',F:'F G A B♭ C D E'};
 for(const [k,sig,rel] of T.KEYS){const s=T.scale(k+'4',T.MAJ).slice(0,7).map(T.show);if(s.join(' ')!==M[k])fail('scale '+k+s);if(s.filter(x=>x.length>1).length!==Math.abs(sig))fail('sig '+k);if(T.show(rel+'4')!==s[5])fail('rel '+k);}
 const H={A:'A B C D E F G♯',E:'E F♯ G A B C D♯',D:'D E F G A B♭ C♯',G:'G A B♭ C D E♭ F♯',C:'C D E♭ F G A♭ B',F:'F G A♭ B♭ C D♭ E',B:'B C♯ D E F♯ G A♯','F#':'F♯ G♯ A B C♯ D E♯'};
 Object.assign(H,{'C#':'C♯ D♯ E F♯ G♯ A B♯','G#':'G♯ A♯ B C♯ D♯ E F×',Eb:'E♭ F G♭ A♭ B♭ C♭ D',Bb:'B♭ C D♭ E♭ F G♭ A'});
 for(const k of T.MINK){if(!H[k])fail('no table for '+k);if(T.scale(k+'4',T.MIN.harmonic).slice(0,7).map(T.show).join(' ')!==H[k])fail('harm '+k+' '+T.scale(k+'4',T.MIN.harmonic).map(T.show));}
 const pcs=ns=>[...new Set(ns.map(n=>T.midi(n)%12))].sort((a,b)=>a-b).join(',');
 T.KEYS.forEach(([k,,rel],i)=>{const mi=T.MINK[i],nat=T.scale(mi+'4',T.MIN.natural),mel=T.scale(mi+'4',T.MIN.melodic),har=T.scale(mi+'4',T.MIN.harmonic);
  if(pcs(nat)!==pcs(T.scale(k+'4',T.MAJ)))fail('relative notes '+k+mi);if(T.midi(mi+'4')%12!==T.midi(rel+'4')%12)fail('relative name '+k+mi);
  if(T.midi(har[6])-T.midi(nat[6])!==1||T.midi(mel[5])-T.midi(nat[5])!==1||T.midi(mel[6])-T.midi(nat[6])!==1)fail('raised notes '+mi);
  [nat,har,mel,T.scale(k+'4',T.MAJ)].forEach(sc=>{if(sc.slice(0,7).map(n=>n[0]).sort().join('')!=='ABCDEFG')fail('letters '+k+mi+sc);});});
 // every interval from every note: right distance, right letter, readable name
 T.SP12.forEach((_,pc)=>T.IV.forEach(I=>[1,-1].forEach(dir=>{const f=a=>[a,T.up(a,dir*I[1],dir*I[2])],[a,b]=f(T.spell(pc,f,dir>0?4:5));
  if(T.midi(b)-T.midi(a)!==dir*I[2])fail('interval size '+a+b);if(((('CDEFGAB'.indexOf(b[0])-'CDEFGAB'.indexOf(a[0]))*dir%7)+7)%7!==I[1]%7)fail('interval letter '+a+b+I[0]);
  if(/##|bb/.test(a+b))console.log('note: double accidental in interval',I[0],a,b);if(T.midi(a)<60||T.midi(b)<60||T.midi(a)>84||T.midi(b)>84)fail('interval off the keyboard '+a+b);})));
 // every chord on every root
 const QI={major:[0,4,7],minor:[0,3,7],diminished:[0,3,6],augmented:[0,4,8],'dominant 7th':[0,4,7,10],'major 7th':[0,4,7,11],'minor 7th':[0,3,7,10],sus4:[0,5,7],sus2:[0,2,7],'6th':[0,4,7,9],'half-diminished':[0,3,6,10],add9:[0,4,7,14]};
 for(const q in T.CH){if(!QI[q])fail('no table for chord '+q);T.SP12.forEach((_,pc)=>{const r=T.spell(pc,a=>T.chord(a,q)),n=T.chord(r,q);if(T.midi(r)%12!==pc)fail('root '+q+pc);
  if(n.map(x=>T.midi(x)-T.midi(r)).join()!==QI[q].join())fail('chord shape '+q+r+n);if(/bb/.test(n.join('')))console.log('note: double flat in',q,n.join(' '));});}
 const C={Dm:'Dm Edim F Gm Am B♭ C A',Am:'Am Bdim C Dm Em F G E',Em:'Em F♯dim G Am Bm C D B',Gm:'Gm Adim B♭ Cm Dm E♭ F D',C:'C Dm Em F G Am Bdim',G:'G Am Bm C D Em F♯dim',F:'F Gm Am B♭ C Dm Edim',D:'D Em F♯m G A Bm C♯dim'};
 Object.assign(C,{Eb:'E♭ Fm Gm A♭ B♭ Cm Ddim',B:'B C♯m D♯m E F♯ G♯m A♯dim','F#':'F♯ G♯m A♯m B C♯ D♯m E♯dim',Db:'D♭ E♭m Fm G♭ A♭ B♭m Cdim','F#m':'F♯m G♯dim A Bm C♯m D E C♯',Cm:'Cm Ddim E♭ Fm Gm A♭ B♭ G',Bbm:'B♭m Cdim D♭ E♭m Fm G♭ A♭ F','G#m':'G♯m A♯dim B C♯m D♯m E F♯ D♯',Ebm:'E♭m Fdim G♭ A♭m B♭m C♭ D♭ B♭'});
 for(const k in C)if(T.chordsIn(k).map(c=>c.name).join(' ')!==C[k])fail('chords '+k+' '+T.chordsIn(k).map(c=>c.name));
 const ALL=[...T.MAJK,...T.MINK.map(k=>k+'m')];
 for(const k of ALL){const mn=/m$/.test(k),tonic=T.midi(k.replace(/m$/,'')+'4')%12,deg=mn?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],cs=T.chordsIn(k);if(cs.length!==(mn?8:7))fail('family size '+k);
  cs.forEach((c,i)=>{const want=(mn?[[0,3,7],[0,3,6],[0,4,7],[0,3,7],[0,3,7],[0,4,7],[0,4,7],[0,4,7]]:[[0,4,7],[0,3,7],[0,3,7],[0,4,7],[0,4,7],[0,3,7],[0,3,6]])[i].map(x=>(tonic+deg[i===7?4:i]+x)%12).sort((a,b)=>a-b).join(',');
   if(pcs(c.ns)!==want)fail('family '+k+c.r+c.ns);const v=T.voice(c.ns);if(pcs(v)!==want||T.midi(v[0])<48||T.midi(v[2])>79)fail('voicing '+k+c.r+v);if(T.midi(c.ns[0])-12<24)fail('bass '+k);});
  for(const [nums] of T.PROG[mn?'minor':'major'])nums.forEach(r=>{if(!cs.find(c=>c.r===r))fail('progression numeral '+r+' missing in '+k);});}
 for(const k of ALL){const mn=/m$/.test(k),root=k.replace(/m$/,''),sc=T.scale(root+'4',mn?T.MIN.natural:T.MAJ),cad=T.CAD(k);
  if(Object.keys(cad).join()!=='authentic,half,plagal,deceptive')fail('cadence kinds '+k);
  for(const [kind,c] of Object.entries(cad)){if(c.ch.length!==4||/undefined|NaN/.test(c.say))fail('cad text '+k+kind);
   const ends={authentic:['V7',mn?'i':'I'],half:[mn?'iv':'IV','V'],plagal:[mn?'iv':'IV',mn?'i':'I'],deceptive:['V7',mn?'VI':'vi']}[kind];if(c.ch[2].n!==ends[0]||c.ch[3].n!==ends[1])fail('cad ending '+k+kind);
   c.ch.forEach(x=>{const want={I:0,i:0,IV:3,iv:3,V:4,V7:4,vi:5,VI:5}[x.n],r=sc[want],q=x.n==='V7'?'dominant 7th':/^(i|iv|vi)$/.test(x.n)?'minor':'major',ok=T.chord(r,q).map(T.show);
    [...x.v,x.b].forEach(n=>{if(!ok.includes(T.show(n)))fail('cad '+k+x.n+n);});if(T.show(x.b)!==T.show(r))fail('cad bass '+k+x.n);if(x.name!==T.show(r)+T.CH[q][0])fail('cad name '+k+x.name);
    x.v.forEach(n=>{if(T.midi(n)<53||T.midi(n)>77)fail('cad off keyboard '+k+n);});if(T.midi(x.b)>=Math.min(...x.v.map(T.midi)))fail('cad bass above hand '+k);});}
  const a=cad.authentic,lead=a.ch[2].v[0],home=a.ch[3].v[0];if(T.midi(home)-T.midi(lead)!==1)fail('leading note '+k);}
 T.L.forEach(l=>{l.dr();});let steps=0,combos=0;
 // every keyed drill in every key it offers
 T.PD.forEach(pd=>{const go=(i,v)=>{if(i===pd.rows.length){combos++;try{pd.make(...v);}catch(e){fail('drill '+v+' '+e.message);}return;}pd.rows[i][1].forEach(([x])=>go(i+1,[...v,x]));};go(0,[]);});
 const blackM=m=>[1,3,6,8,10].includes(m%12);
 D.forEach(d=>{if(/undefined|NaN/.test(d.name+d.tip))fail('drill text '+d.name);
  // scales: thumbs only on white keys, and every crossing is one a hand can make
  if(/^[A-G][♭♯]? (major|(natural|harmonic|melodic) minor)$/.test(d.name))[['rh',d.rh],['lh',d.lh]].forEach(([hd,r])=>{const f=r.slice(0,8).map(x=>x.f[0]);
   for(let i=1;i<8;i++){const a=f[i-1],b=f[i],ok=hd==='rh'?(b===a+1||(b===1&&a>=2&&a<=4)):(b===a-1||(a===1&&b>=2&&b<=4));if(!ok)fail('crossing '+d.name+' '+hd+' '+f);}
   if(r.length!==15)fail('scale length '+d.name);if(T.midi(r[7].k[0])-T.midi(r[0].k[0])!==12||r[14].k[0]!==r[0].k[0])fail('scale shape '+d.name);});
  // two hands must not land on the same key at the same moment
  if(d.rh&&d.lh&&!/Write your own|Around middle C/.test(d.name)){const at=r=>{let t=0;return r.map(x=>{const o=[t,t+x.d,x.k.map(T.midi)];t+=x.d;return o;});};
   at(d.rh).forEach(a=>at(d.lh).forEach(b=>{if(a[0]<b[1]&&b[0]<a[1]&&Math.max(...b[2])>=Math.min(...a[2]))fail('hands collide '+d.name);}));}});
 D.forEach(d=>{const tot=r=>r.reduce((a,x)=>a+x.d,0);if(d.rh&&d.lh&&tot(d.rh)!==tot(d.lh))fail('hands differ '+d.name+tot(d.rh)+' '+tot(d.lh));const t=tot(d.rh||d.lh);if(t%(d.beats*4))console.log('note: not whole bars',d.name,t);
  [['rh',d.rh],['lh',d.lh]].forEach(([h,r])=>r&&r.forEach(x=>{steps++;const ms=x.k.map(T.midi);if(!x.f||x.f.length!==x.k.length||x.f.some(f=>!(f>=1&&f<=5)))fail('fingers '+d.name+x.k+x.f);
   for(let i=1;i<ms.length;i++){if(ms[i]<=ms[i-1])fail('order '+d.name+x.k);if(h==='rh'?x.f[i]<=x.f[i-1]:x.f[i]>=x.f[i-1])fail('finger order '+d.name+x.k+x.f);}
   if(ms.length===1){const p=r[r.indexOf(x)-1];if(p&&p.k.length===1&&p.k[0]!==x.k[0]&&p.f[0]===x.f[0])console.log('note: finger repeats',d.name,p.k[0],x.k[0],x.f[0]);}
   if(ms[ms.length-1]-ms[0]>12)fail('span '+d.name+x.k);if(ms.some(m=>m<28||m>96))fail('range '+d.name+x.k);if(ms.length===1&&x.f[0]===1&&blackM(ms[0])&&!r.pos)fail('thumb on black '+d.name+x.k);}));});
 console.log('drills',D.length,'from',combos,'key choices; steps',steps);}
if(only==='e'||only==='all'){let n=0,built=0;
 for(const [nm,o] of [['LAB',T.LAB],['REF',T.REF],['EAR',T.EAR]])for(const k in o){try{o[k]();built++;}catch(e){fail('build '+nm+'.'+k+' '+e.message);}}
 T.ER.forEach(e=>{for(const s in e.sets)for(let i=0;i<400;i++){n++;let q;try{q=e.make(e.sets[s]);}catch(x){fail('ear '+e.title+' '+x.message);break;}
  if(!e.sets[s].includes(q.ans))fail('ear answer not offered '+e.title+' '+q.ans);if(/undefined|NaN/.test(q.why+q.ans))fail('ear text '+e.title+q.why);if(typeof q.hear!=='function')fail('ear silent '+e.title);
  if(new Set(e.sets[s]).size!==e.sets[s].length)fail('ear dup '+e.title);}});
 // left-hand patterns fill exactly one bar and stay inside the four-note shape
 for(const k in T.PATS){const p=T.PATS[k][1],end=Math.max(...p.map(x=>x[0]+x[1]));if(end!==16)fail('pattern length '+k);p.forEach(x=>x[2].forEach(i=>{if(i<0||i>3)fail('pattern index '+k);}));}
 console.log('builders run',built,'· ear questions checked',n);}
if(only==='x'||only==='all'){let n=0;
 for(const id in T.EX){const x=T.EX[id],page=fs.readFileSync(path.join(__dirname,'..','..',decodeURIComponent(x.href.slice(3))),'utf8');const F=JSON.parse(page.match(/^const FULL=(\[.*?\]);?\s*$/m)[1]);
  const s=(x.first-(x.t==='Ye Qu'?0:1))*x.u,src=F.filter(e=>e[0]>=s&&e[0]<s+x.n*x.u);if(src.length!==x.ev.length)fail('len '+id);x.ev.forEach((e,i)=>{n++;const o=src[i];if(e[0]+s!==o[0]||e[2]!==o[2]||e.slice(3)+''!==o.slice(3)+'')fail('note '+id+i);});
  x.ch.forEach(([t,c],i)=>{const end=i+1<x.ch.length?x.ch[i+1][0]:x.n*x.u,m=c.match(/^([A-G][♭♯]?)(maj7|m7|sus4|m|6|7)?(?:\/(.*))?$/),q={maj7:[0,4,7,11],m7:[0,3,7,10],sus4:[0,5,7],m:[0,3,7],6:[0,4,7,9],7:[0,4,7,10]}[m[2]]||[0,4,7],r=PC[m[1]];
   const L=x.ev.filter(e=>e[0]>=t&&e[0]<end&&(e[2]===2||id.startsWith('tron')));const lo=Math.min(...L.flatMap(e=>e.slice(3)))%12;const out=[...new Set(L.flatMap(e=>e.slice(3)).map(p=>p%12))].filter(p=>!q.map(z=>(z+r)%12).includes(p));if(out.length)console.log('note: outside',id,c,out);if(lo!==(m[3]?PC[m[3]]:r))console.log('note: bass',id,c,lo);});}
 console.log('excerpt notes matched',n);}
console.log(only,bad?bad+' FAILURES':'all good');process.exit(bad?1:0);
