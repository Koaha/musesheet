/* ══ notes ═══════════════════════════════════════════════ */
const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11}, LET='CDEFGAB';
const parse=n=>{const m=n.match(/^([A-G])(b*|#*)(-?\d)$/);return{l:m[1],a:m[2],o:+m[3]};};
function midi(n){const p=parse(n);return STEP[p.l]+(p.o+1)*12+(p.a[0]==='b'?-1:1)*p.a.length;}
const freqM=m=>440*Math.pow(2,(m-69)/12);
const pretty=n=>n.replace(/##/g,'×').replace(/b/g,'♭').replace(/#/g,'♯');   // × is a double sharp
const bare=n=>n.replace(/-?\d+$/,'');               // Bb3 -> Bb
const show=n=>pretty(bare(n));
/* climb by letter names AND semitones, so every note comes out spelled correctly */
function up(n,letters,semis){
  const p=parse(n), i=LET.indexOf(p.l)+letters, L=LET[((i%7)+7)%7], o=p.o+Math.floor(i/7);
  const d=midi(n)+semis-(STEP[L]+(o+1)*12);
  return L+(d>0?'#'.repeat(d):'b'.repeat(-d))+o;
}
const IV=[ // name, letters, semitones, short
 ['minor 2nd',1,1,'m2'],['major 2nd',1,2,'M2'],['minor 3rd',2,3,'m3'],['major 3rd',2,4,'M3'],
 ['perfect 4th',3,5,'P4'],['tritone',3,6,'TT'],['perfect 5th',4,7,'P5'],['minor 6th',5,8,'m6'],
 ['major 6th',5,9,'M6'],['minor 7th',6,10,'m7'],['major 7th',6,11,'M7'],['octave',7,12,'P8']];
const MAJ=[[0,0],[1,2],[2,4],[3,5],[4,7],[5,9],[6,11],[7,12]];
const MIN={natural:[[0,0],[1,2],[2,3],[3,5],[4,7],[5,8],[6,10],[7,12]],
  harmonic:[[0,0],[1,2],[2,3],[3,5],[4,7],[5,8],[6,11],[7,12]],
  melodic:[[0,0],[1,2],[2,3],[3,5],[4,7],[5,9],[6,11],[7,12]]};
const scale=(root,pat)=>pat.map(([l,s])=>up(root,l,s));
const CH={ // suffix, notes above the root
 major:['',[[0,0],[2,4],[4,7]]], minor:['m',[[0,0],[2,3],[4,7]]],
 diminished:['dim',[[0,0],[2,3],[4,6]]], augmented:['aug',[[0,0],[2,4],[4,8]]],
 'dominant 7th':['7',[[0,0],[2,4],[4,7],[6,10]]], 'major 7th':['maj7',[[0,0],[2,4],[4,7],[6,11]]],
 'minor 7th':['m7',[[0,0],[2,3],[4,7],[6,10]]], sus4:['sus4',[[0,0],[3,5],[4,7]]],
 sus2:['sus2',[[0,0],[1,2],[4,7]]], '6th':['6',[[0,0],[2,4],[4,7],[5,9]]],
 'half-diminished':['m7♭5',[[0,0],[2,3],[4,6],[6,10]]], add9:['add9',[[0,0],[2,4],[4,7],[8,14]]]};
const chord=(root,q)=>CH[q][1].map(([l,s])=>up(root,l,s));
const chName=(root,q)=>show(root)+CH[q][0];
function invert(ns,k){const a=[...ns];for(let i=0;i<k;i++)a.push(up(a.shift(),7,12));return a;}
/* keys, clockwise round the circle: name, sharps(+)/flats(-), relative minor */
const KEYS=[['C',0,'A'],['G',1,'E'],['D',2,'B'],['A',3,'F#'],['E',4,'C#'],['B',5,'G#'],['F#',6,'D#'],
  ['Db',-5,'Bb'],['Ab',-4,'F'],['Eb',-3,'C'],['Bb',-2,'G'],['F',-1,'D']];
/* each of the twelve keys under its possible names; spell() picks the name that makes whatever is built on it simplest to read */
const SP12=[['C'],['C#','Db'],['D'],['Eb','D#'],['E'],['F'],['F#','Gb'],['G'],['Ab','G#'],['A'],['Bb','A#'],['B']];
const accs=ns=>ns.reduce((a,n)=>a+parse(n).a.length,0);
const spell=(pc,build,o=4)=>SP12[pc].map(r=>r+o).sort((a,b)=>accs(build(a))-accs(build(b)))[0];
const cap=x=>x[0].toUpperCase()+x.slice(1);
const sigText=n=>n===0?'no sharps or flats':Math.abs(n)+' '+(n>0?'sharp':'flat')+(Math.abs(n)>1?'s':'');

/* ══ small helpers ═══════════════════════════════════════ */
const $=id=>document.getElementById(id);
function h(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
const NS='http://www.w3.org/2000/svg';
function s(tag,at,txt){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(txt!=null)e.textContent=txt;return e;}
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const opts=(ans,pool,n=4)=>shuffle([ans,...shuffle([...new Set(pool)].filter(x=>x!==ans)).slice(0,n-1)]);
const btn=(t,cls,fn)=>{const b=h('button',cls,t);b.type='button';b.addEventListener('click',()=>fn(b));return b;};
const bpm=()=>+$('bpm').value;

/* ══ audio ═══════════════════════════════════════════════ */
let ac=null, live=null;
function ctx(){if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();return ac;}
function ping(m,t,dur,gain,out){
  const c=ctx(),o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain();
  o.type='triangle';o.frequency.value=freqM(m);o2.type='sine';o2.frequency.value=freqM(m)*2;
  g2.gain.value=.18;o2.connect(g2);g2.connect(g);o.connect(g);g.connect(out);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(dur,.14)+.5);
  o.start(t);o2.start(t);o.stop(t+dur+.6);o2.stop(t+dur+.6);
}
function click(t,hi,out){const c=ctx(),o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=hi?1500:1000;
  o.connect(g);g.connect(out);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);o.start(t);o.stop(t+.06);}
function stop(){
  if(!live)return; const l=live; live=null;
  l.timers.forEach(clearTimeout); cancelAnimationFrame(l.raf);
  try{l.out.gain.setTargetAtTime(0,ac.currentTime,.02);setTimeout(()=>l.out.disconnect(),200);}catch(e){}
  document.querySelectorAll('.lit').forEach(e=>e.classList.remove('lit'));
  if(l.btn){l.btn.classList.remove('on');l.btn.textContent=l.label;}
  if(l.end)l.end();
}
/* notes: [{t,d,m:[midi],el:[elements to light],g,k:'click'}] in seconds */
function play(notes,{btn:b=null,end=null,frame=null,lead=.08}={}){
  const same=b&&live&&live.btn===b; stop(); if(same)return;
  const c=ctx(),out=c.createGain();out.gain.value=.55;out.connect(c.destination);
  const t0=c.currentTime+lead; live={timers:[],raf:0,out,btn:b,label:b?b.textContent:'',end};
  const me=live; if(b){b.textContent='Stop';b.classList.add('on');}
  let last=0;
  notes.forEach(n=>{
    last=Math.max(last,n.t+n.d);
    if(n.k)click(t0+n.t,n.k==='hi',out);
    else (n.m||[]).forEach(m=>ping(m,t0+n.t,n.d,(n.g||.2)/Math.sqrt(n.m.length),out));
    const els=[].concat(n.el||[]).filter(Boolean);
    if(els.length||n.on){
      me.timers.push(setTimeout(()=>{els.forEach(e=>e.classList.add('lit'));if(n.on)n.on();},(lead+n.t)*1000));
      me.timers.push(setTimeout(()=>els.forEach(e=>e.classList.remove('lit')),(lead+n.t+n.d*.94)*1000));
    }
  });
  if(frame){const f=()=>{if(live!==me)return;frame(Math.max(0,c.currentTime-t0));me.raf=requestAnimationFrame(f);};me.raf=requestAnimationFrame(f);}
  me.timers.push(setTimeout(()=>{if(live===me)stop();},(lead+last+.35)*1000));
  return t0;
}
const seq=(ns,gap=.42)=>ns.map((n,i)=>({t:i*gap,d:gap,m:[].concat(n).map(x=>typeof x==='number'?x:midi(x))}));
const together=(ns,d=1.6,t=0)=>[{t,d,m:ns.map(midi),g:.3}];

/* ══ keyboard ════════════════════════════════════════════
   marks: {midi:{c:'rh'|'lh'|'gold',t:label,f:finger}} */
const WHITE=[0,2,4,5,7,9,11];
function keyboard({lo=60,hi=84,marks={},onKey=null,names=false,still=false}={}){
  const w=h('div','kbwrap'),kb=h('div','kb'+(still?' still':''));w.append(kb);
  const whites=[];for(let m=lo;m<=hi;m++)if(WHITE.includes(m%12))whites.push(m);
  kb.style.minWidth=whites.length*30+'px';
  const keys={};
  const mk=(m,cls)=>{const b=h('button',cls);b.type='button';
    b.addEventListener('click',()=>{if(still)return;if(onKey)onKey(m,b);else play([{t:0,d:.5,m:[m]}]);});keys[m]=b;return b;};
  whites.forEach(m=>kb.append(mk(m,'wk')));
  for(let m=lo;m<=hi;m++){if(WHITE.includes(m%12))continue;
    const b=mk(m,'bk');b.style.left=whites.filter(x=>x<m).length*100/whites.length+'%';kb.append(b);}
  w.keys=keys;
  w.paint=(mk2={})=>{for(const k in keys){const m=+k,b=keys[m],u=mk2[m],W=WHITE.includes(m%12);
    b.className=(W?'wk':'bk')+(u?' on-'+(u.c||'rh'):'');
    const lab=u&&u.t!=null?u.t:(names&&W?'CDEFGAB'[WHITE.indexOf(m%12)]:(m%12===0?'C'+(m/12-1):''));
    b.innerHTML=(u&&u.f?`<span>${u.f}</span>`:'')+`<span>${lab}</span>`;
    b.setAttribute('aria-label',keyName(m)+(u?', marked':''));}
    /* on a narrow screen, bring the marked keys into view */
    const on=Object.keys(mk2).map(Number).filter(m=>keys[m]).sort((a,b)=>a-b);
    if(on.length)requestAnimationFrame(()=>{if(w.scrollWidth<=w.clientWidth+4)return;const a=keys[on[0]].offsetLeft,z=keys[on[on.length-1]].offsetLeft+34;
      if(a<w.scrollLeft||z>w.scrollLeft+w.clientWidth)w.scrollLeft=a-32;});};
  w.paint(marks);return w;
}
const SH='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' '),FL='C D♭ D E♭ E F G♭ G A♭ A B♭ B'.split(' ');
const keyName=m=>(SH[m%12]===FL[m%12]?SH[m%12]:SH[m%12]+' or '+FL[m%12])+(Math.floor(m/12)-1);
const marksOf=(ns,c='rh',lab=show)=>Object.fromEntries(ns.map(n=>[midi(n),{c,t:lab(n)}]));

/* ══ staff ═══════════════════════════════════════════════
   notes: [{n:['C4'],d:16ths,c:colour,t:label,cl:'treble'|'bass'}]  */
const SP=10, dia=n=>{const p=parse(n);return LET.indexOf(p.l)+7*p.o;};
const SIGY={s:['F5','C5','G5','D5','A4','E5','B4'],b:['B4','E5','A4','D5','G4','C5','F4']};
function glyph(k,x,y,sc){return s('path',{d:GL[k].d,transform:`translate(${x} ${y}) scale(${sc})`,class:'gl'});}
function acc(k,x,y){
  if(k==='x')return s('path',{d:`M${x+1} ${y-4}l8 8m0 -8l-8 8`,class:'dx'});
  if(k==='bb'){const g2=s('g',{});g2.append(acc('b',x-7,y),acc('b',x,y));return g2;}
  const g=GL[k],sc=k==='b'?.0205:.0165;
  return glyph(k,x-g.x*sc,y-(g.y+g.h*(k==='b'?.76:.5))*sc,sc);}
function staff({clef='treble',notes=[],sig=0,width=0,bars=[],label='Notes on the staff'}={}){
  const cl=clef==='grand'?['treble','bass']:[clef];
  const nAcc=Math.abs(sig), x0=44+nAcc*9+(nAcc?8:0), gap=notes.length>9?34:42;
  const W=Math.max(width,x0+notes.length*gap+16), top={treble:42,bass:clef==='grand'?118:42};
  const H=clef==='grand'?208:136;
  const svg=s('svg',{viewBox:`0 0 ${W} ${H}`,class:'staff',role:'img','aria-label':label});
  svg.style.width='100%';svg.style.maxWidth=W*1.25+'px';
  const base={treble:30,bass:18};                                  // E4 and G2 on the bottom line
  const Y=(n,c)=>top[c]+4*SP-(dia(n)-base[c])*SP/2;
  cl.forEach(c=>{
    for(let i=0;i<5;i++)svg.append(s('line',{x1:4,x2:W-4,y1:top[c]+i*SP,y2:top[c]+i*SP,class:'ln'}));
    if(c==='treble')svg.append(glyph('g',8,top[c]+__GY__,.0205));
    else svg.append(glyph('f',8,top[c]+__FY__,.0195));
    for(let i=0;i<nAcc;i++){const k=sig>0?'s':'b',n=SIGY[k][i],nn=c==='bass'?up(n,-14,-24):n;
      svg.append(acc(k,40+i*9,Y(nn,c)));}
  });
  if(clef==='grand')svg.append(s('line',{x1:4,x2:4,y1:top.treble,y2:top.bass+4*SP}));
  svg.els=[];
  notes.forEach((nt,i)=>{
    const x=x0+gap/2+i*gap,ns=[].concat(nt.n),d=nt.d||4;
    const g=s('g',{class:(nt.c||'')+(d>=8?' open':'')});
    const byClef={};ns.forEach(n=>{const c=nt.cl||(clef==='grand'?(midi(n)>=60?'treble':'bass'):clef);(byClef[c]=byClef[c]||[]).push(n);});
    for(const c in byClef){
      const set=byClef[c].sort((a,b)=>dia(a)-dia(b)),ys=set.map(n=>Y(n,c));
      let off=false;
      set.forEach((n,j)=>{
        const y=ys[j];off=j>0&&dia(n)-dia(set[j-1])===1?!off:false;const nx=x+(off?11:0);
        for(let ly=top[c]+5*SP;ly<=y+.1;ly+=SP)g.append(s('line',{x1:x-10,x2:x+10+(off?11:0),y1:ly,y2:ly}));
        for(let ly=top[c]-SP;ly>=y-.1;ly-=SP)g.append(s('line',{x1:x-10,x2:x+10+(off?11:0),y1:ly,y2:ly}));
        g.append(s('ellipse',{cx:nx,cy:y,rx:6.1,ry:4.4,transform:`rotate(-18 ${nx} ${y})`,class:'hd'}));
        const a=accFor(n,sig);if(a)g.append(acc(a,x-19-(j%2)*(set.length>2?9:0),y));
        if(d===12||d===6||d===3)g.append(s('circle',{cx:nx+11,cy:y-(Math.round((y-top[c])/5)%2===0?4:0),r:1.9,class:'hd'}));
      });
      if(d<16){const hiY=Math.min(...ys),loY=Math.max(...ys),mid=top[c]+2*SP,upS=(hiY+loY)/2>mid-.1;
        const sx=upS?x+5.6:x-5.6,ye=upS?hiY-32:loY+32;
        g.append(s('path',{d:`M${sx} ${upS?loY:hiY}V${ye}`,class:'stem',fill:'none'}));
        const fl=d<=1?2:d<=3?1:0;
        for(let f=0;f<fl;f++){const y=ye+(upS?1:-1)*f*7,q=upS?1:-1;
          g.append(s('path',{d:`M${sx} ${y}q1 ${6*q} 7 ${10*q}q3 ${5*q} 0 ${11*q}q0 ${-7*q} -7 ${-12*q}z`,class:'gl'}));}}
    }
    if(nt.t)g.append(s('text',{x,y:H-6},nt.t));
    svg.append(g);svg.els.push(g);
  });
  bars.forEach(i=>cl.forEach(c=>svg.append(s('line',{x1:x0+i*gap,x2:x0+i*gap,y1:top[c],y2:top[c]+4*SP}))));
  return svg;
}
/* which sign, if any, a note needs next to it in this key signature */
function accFor(n,sig){const p=parse(n),k=sig>0?'#':'b',in_=SIGY[sig>0?'s':'b'].slice(0,Math.abs(sig)).some(x=>x[0]===p.l);
  const have=in_?k:'';if(p.a===have)return null;return p.a===''?'n':p.a==='##'?'x':p.a==='bb'?'bb':p.a[0]==='#'?'s':'b';}

/* ══ piano roll of a real excerpt ════════════════════════ */
function excerpt(id,note,{gold=null}={}){
  const x=EX[id],card=h('div','card'),topb=h('div','card-top');
  const last=x.first+x.n-1;
  topb.append(h('span','nm',x.t),h('span','mt',`bars ${x.first}–${last} · ♩=${x.bpm}`));
  const two=h('div','row right');two.append(btn('Slow','btn ghost',b=>go(b,.6)),btn('Play','btn',b=>go(b,1)));topb.append(two);card.append(topb);
  const all=x.ev.flatMap(e=>e.slice(3)),lo=Math.min(...all)-1,hi=Math.max(...all)+1;
  const len=x.n*x.u,ppu=Math.max(860/len,x.u<=16?6:3.1),W=len*ppu,rh=hi-lo>40?5.4:7,top=x.ch.length?44:20,H=top+(hi-lo+1)*rh+4;
  const svg=s('svg',{viewBox:`0 0 ${W} ${H}`,class:'roll',role:'img','aria-label':`${x.t}, bars ${x.first} to ${last}, drawn as a piano roll`});
  svg.style.minWidth=Math.min(W,680)+'px';svg.style.width='100%';
  svg.append(s('rect',{x:0,y:top,width:W,height:H-top,class:'bg'}));
  for(let m=lo;m<=hi;m++)if(!WHITE.includes(((m%12)+12)%12))svg.append(s('rect',{x:0,y:top+(hi-m)*rh,width:W,height:rh,class:'blk'}));
  const beat=x.u/x.beats;
  for(let t=0;t<=len;t+=beat)svg.append(s('line',{x1:t*ppu,x2:t*ppu,y1:top,y2:H,class:t%x.u?'bt':'bar'}));
  for(let b=0;b<x.n;b++)svg.append(s('text',{x:b*x.u*ppu+3,y:11},'bar '+(x.first+b)));
  x.ch.forEach(([t,c,r])=>{svg.append(s('text',{x:t*ppu+3,y:27,class:'ch'},c));if(r)svg.append(s('text',{x:t*ppu+3,y:40,class:'rn'},r));});
  const els=x.ev.map(e=>e.slice(3).map(m=>{
    const g=gold&&gold(m,e,x);
    const r=s('rect',{x:e[0]*ppu,y:top+(hi-m)*rh,width:Math.max(2,e[1]*ppu-1),height:rh,rx:1.5,class:g?'ng':e[2]===1?'nr':'nl'});
    r.append(s('title',{},x.names[m%12]+(Math.floor(m/12)-1)));svg.append(r);return r;}));
  const head=s('line',{x1:0,x2:0,y1:top,y2:H,class:'head',visibility:'hidden'});svg.append(head);
  const rw=h('div','rollwrap');rw.append(svg);const body=h('div','card-body');body.append(rw);
  body.append(h('div','key','<span><i style="background:var(--rh)"></i>right hand</span>'+(x.ev.some(e=>e[2]===2)?'<span><i style="background:var(--lh)"></i>left hand</span>':'')
    +(gold?`<span><i style="background:var(--gold-fill)"></i>${gold.label}</span>`:'')+`<a href="${x.href}">Open the practice page</a>`));
  card.append(body,h('p','tip',note));
  function go(b,rate){
    const sp=60/(x.bpm*rate)/8;
    play(x.ev.map((e,i)=>({t:e[0]*sp,d:e[1]*sp,m:e.slice(3),g:e[2]===1?.2:.16,el:els[i]})),
      {btn:b,frame:t=>{const px=Math.min(W,t/sp*ppu);head.setAttribute('visibility','visible');head.setAttribute('x1',px);head.setAttribute('x2',px);
        const z=rw.scrollWidth/W;if(rw.scrollWidth>rw.clientWidth)rw.scrollLeft=px*z-rw.clientWidth/3;},
       end:()=>head.setAttribute('visibility','hidden')});
  }
  return card;
}

/* ══ at-the-piano drill: step={k:[notes]|null,f:[fingers],d:16ths} ══ */
function countAt(o,beats){const b=o%(beats*4),q=Math.floor(b/4)+1,r=b%4;return r===0?String(q):['','e','&','a'][r];}
function drill(name,rh,lh,tip,beats=4){
  const card=h('div','card'),topb=h('div','card-top');
  topb.append(h('span','nm',name),h('span','mt',rh&&lh?'both hands':rh?'right hand':'left hand'),btn('Play','btn right',go));card.append(topb);
  const gw=h('div','gridwrap'),notes=[];
  const tot=Math.max(...[rh,lh].filter(Boolean).map(r=>r.reduce((a,x)=>a+x.d,0)));
  const small=Math.min(...[rh,lh].filter(Boolean).flat().map(x=>x.d));
  [['rh','R',rh],['lh','L',lh]].forEach(([c,lab,row])=>{ if(!row)return;
    const r=h('div','staffrow');r.style.minWidth=Math.max(0,tot/small*36+30)+'px';r.append(h('div','rowlab',lab));
    const g=h('div','grid');g.style.gridTemplateColumns=`repeat(${tot},minmax(0,1fr))`;let t=0;
    row.forEach(st=>{const el=h('div','cell '+(st.k?c:'rest'));el.style.gridColumn=`span ${st.d}`;
      el.innerHTML=`<div class="ct">${countAt(t,beats)}</div><div class="nn">${st.k?st.k.map(n=>pretty(n)).join('<br>'):'rest'}</div>${st.f?`<div class="ff">${st.f.join(' ')}</div>`:''}`;
      g.append(el);if(st.k)notes.push({t,d:st.d,m:st.k.map(midi),el,g:c==='rh'?.22:.18});t+=st.d;});
    r.append(g);gw.append(r);});
  const body=h('div','card-body');body.append(gw);card.append(body);if(tip)card.append(h('p','tip',tip));
  function go(b){const sp=60/bpm()/4,bars=beats*4;
    const cl=Array.from({length:beats},(_,i)=>({t:i*4*sp,d:.05,k:i?'lo':'hi'}));
    play([...cl,...notes.map(n=>({...n,t:(n.t+bars)*sp,d:n.d*sp}))],{btn:b});}
  return card;
}
const line=(ns,fs,d=2)=>ns.map((n,i)=>({k:[].concat(n),f:fs?[].concat(fs[i]):null,d:Array.isArray(d)?d[i]:d}));
