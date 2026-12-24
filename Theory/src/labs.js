/* ══ things to touch, one per lesson ═════════════════════ */
function labCard(title,...kids){const c=h('div','card'),t=h('div','card-top');t.append(h('span','nm',title));const b=h('div','card-body');b.append(...kids);c.append(t,b);return c;}
function choose(label,items,start,fn){ // a row of buttons, one active
  const r=h('div','row');r.append(h('span','lb',label));
  const bs=items.map(([v,t])=>{const b=btn(t,'btn ghost'+(v===start?' on':''),()=>{set(v);fn(v);});b.dataset.v=v;b.setAttribute('aria-pressed',v===start);r.append(b);return b;});
  const set=v=>bs.forEach(b=>{const on=b.dataset.v===String(v);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  r.set=set;return r;
}
const lightKeys=(kb,ns)=>ns.map(n=>kb.keys[typeof n==='number'?n:midi(n)]);

const LAB={
keys(){
  const read=h('p','read','Tap any key, then a second one, and see how far apart they are.');let a=null;
  const kb=keyboard({lo:60,hi:83,names:true,onKey(m){
    play([{t:0,d:.6,m:[m]}]);
    if(a===null||a===m){a=m;kb.paint({[m]:{c:'rh',t:SH[m%12]}});read.innerHTML=`<b>${keyName(m)}</b>. Now tap another key.`;return;}
    const n=Math.abs(m-a),marks={};for(let k=Math.min(a,m);k<=Math.max(a,m);k++)marks[k]={c:k===a||k===m?'rh':'gold',t:''};
    kb.paint(marks);
    read.innerHTML=`<b>${n} half step${n>1?'s':''}</b>`+(n===1?': neighbours, with nothing in between.':n===2?', which is one whole step: exactly one key in between.':n===12?': the same note again, an octave higher.':`. Count every key you pass, black ones too.`);a=null;}});
  return labCard('Measure the distance',kb,read);
},
values(){
  const box=h('div','vals');
  [['Whole',16,'4 beats'],['Half',8,'2 beats'],['Quarter',4,'1 beat'],['Eighth',2,'half a beat'],['Sixteenth',1,'a quarter of a beat']].forEach(([n,d,b])=>{
    const r=h('div','val'),bar=h('div','vbar'),is=Array.from({length:16/d},()=>{const i=h('i');bar.append(i);return i;});
    const go=()=>{const sp=60/bpm()/4;play([...Array.from({length:4},(_,i)=>({t:i*4*sp,d:.05,k:i?'lo':'hi'})),...is.map((el,i)=>({t:i*d*sp,d:d*sp,m:[67],el}))]);};
    const nb=btn(`${n}<span>${b}</span>`,'nv',go);r.append(nb,bar);box.append(r);});
  return labCard('One bar of 4/4, cut five ways',h('p','hint','Tap a name to hear that row against the beat.'),box);
},
tap(){
  const PAT=[['Quarters',[4,4,4,4]],['Eighths and quarters',[4,2,2,4,4]],['A dotted rhythm',[6,2,4,4]],['Off the beat',[2,4,2,4,4]],['Sixteenths',[4,1,1,1,1,4,4]],['3 + 3 + 2, from Legacy Drive',[3,3,2,3,3,2]]];
  let p=0;const stf=h('div'),read=h('p','read'),zone=h('button','tapzone','Tap here, or press the space bar');zone.type='button';
  const draw=()=>{stf.replaceChildren(staff({notes:PAT[p][1].map(d=>({n:'B4',d,cl:'treble'})),label:PAT[p][0]}));};
  const sel=choose('Rhythm',PAT.map((x,i)=>[i,x[0]]),0,v=>{p=+v;stop();draw();read.textContent='';});
  let want=null,got=[];
  const hit=e=>{if(e)e.preventDefault();if(!want)return;got.push(ac.currentTime);};
  zone.addEventListener('pointerdown',hit);
  zone.addEventListener('keydown',e=>{if((e.code==='Space'||e.key==='Enter')&&!e.repeat)hit(e);});
  const start=(b,listen)=>{const sp=60/bpm()/4,pat=[...PAT[p][1],...PAT[p][1]];let t=16;const on=pat.map(d=>{const o=t;t+=d;return o;});
    want=null;got=[];
    const notes=Array.from({length:12},(_,i)=>({t:i*4*sp,d:.05,k:i%4?'lo':'hi'}));
    const els=stf.firstChild.els;
    on.forEach((o,i)=>notes.push({t:o*sp,d:pat[i]*sp,m:listen?[67]:[],el:els[i%els.length]}));
    read.textContent=listen?'Four clicks, then the rhythm twice.':'Four clicks to count you in, then tap the rhythm twice.';
    const t0=play(notes,{btn:b,end:()=>{if(!listen&&want)judge(sp);want=null;}});
    if(!listen&&t0!==undefined){want=on.map(o=>t0+o*sp);zone.focus({preventScroll:true});}};
  function judge(sp){
    /* a steady lag from the speaker or screen is not the player's fault, so remove it first */
    const near=want.map(w=>{const c=got.map(g=>g-w).sort((a,b)=>Math.abs(a)-Math.abs(b))[0];return c;});
    const ok=near.filter(d=>d!==undefined&&Math.abs(d)<.25).sort((a,b)=>a-b),lag=ok.length?Math.max(-.12,Math.min(.12,ok[ok.length>>1])):0;
    const tol=Math.min(.09,sp*.9),good=near.filter(d=>d!==undefined&&Math.abs(d-lag)<=tol).length,extra=Math.max(0,got.length-want.length);
    const devs=ok.map(d=>d-lag),spread=devs.length?Math.round(1000*devs.reduce((a,d)=>a+Math.abs(d),0)/devs.length):0;
    read.innerHTML=!got.length?'I heard no taps. Try again, tapping in the box above.':
      `<b>${good} of ${want.length}</b> on time${extra?`, with ${extra} extra tap${extra>1?'s':''}`:''}. You were ${spread} ms off on average. `+(good===want.length&&!extra?'Solid. Try it faster.':good>want.length*.7?'Close. Count out loud and go again.':'Slow the tempo down at the top of the page and count out loud.');
  }
  const r=h('div','row');r.append(btn('Listen','btn ghost',b=>start(b,true)),btn('My turn','btn',b=>start(b,false)));r.style.margin='14px 0';
  draw();return labCard('Tap the rhythm',sel,stf,r,zone,read);
},
staff(){
  const box=h('div'),read=h('p','read');
  const kb=keyboard({lo:40,hi:81,onKey(m){pickNote(m);play([{t:0,d:.6,m:[m]}]);}});
  function pickNote(m){const n=SH[m%12].replace('♯','#')+(Math.floor(m/12)-1);
    kb.paint({[m]:{c:m>=60?'rh':'lh',t:SH[m%12]}});
    box.replaceChildren(staff({clef:'grand',width:260,notes:[{n,c:m>=60?'rh':'lh'}]}));
    const y=dia(n);const where=m===60?'on its own little line, exactly between the two staves':m>=60?place(y,30):place(y,18);
    read.innerHTML=`<b>${pretty(n)}</b> sits ${where}${n.includes('#')?'. The sharp sign moves it up one half step':''}.`;}
  const place=(y,b)=>{const k=y-b,c=b===30?'treble':'bass';return k<0?`below the ${c} staff`:k>8?`above the ${c} staff`:k%2===0?`on line ${k/2+1} of the ${c} staff, counting up`:`in space ${(k+1)/2} of the ${c} staff, counting up`;};
  pickNote(67);return labCard('From key to page',h('p','hint','Tap a key to see where it is written.'),box,kb,read);
},
interval(){
  let iv=6,pc=0,dn=false;const box=h('div'),read=h('p','read'),kb=keyboard({lo:60,hi:84,onKey(){}}),pr=h('div','pair'),tb=h('div');
  const HEAR=['Tense and close. Think of a film shark.','A simple step, like the start of a scale.','The colour of a minor chord.','The colour of a major chord.','Open and strong. Wukong’s left hand has one on top, from E to A.','Restless. It wants to move.','Hollow and stable. Wukong’s left hand has one at the bottom, from A to E.','Dark and wide.','Warm and wide.','Bluesy and unfinished.','Sharp and dreamy. It almost reaches the octave.','The same note, higher.'];
  const TUNE=['','the first two notes of Frère Jacques (Kìa con bướm vàng)','the first two notes of Greensleeves','the first two notes of Oh, When the Saints','the first two notes of Here Comes the Bride','','the jump between the first two words of Twinkle, Twinkle','','the first two notes of My Bonnie Lies over the Ocean','','','the first two notes of Somewhere over the Rainbow'];
  const pair=(i=iv)=>{const I=IV[i],f=a=>[a,dn?up(a,-I[1],-I[2]):up(a,I[1],I[2])];return f(spell(pc,f,dn?5:4));};
  const sound=b=>{const [a,c]=pair(),k=lightKeys(kb,[a,c]);play([{t:0,d:.5,m:[midi(a)],el:k[0]},{t:.5,d:.5,m:[midi(c)],el:k[1]},{t:1.1,d:1.4,m:[midi(a),midi(c)],el:k,g:.28}],{btn:b});};
  function draw(){const [a,c]=pair(),I=IV[iv];kb.paint({[midi(a)]:{c:'lh',t:show(a)},[midi(c)]:{c:'rh',t:show(c)}});
    box.replaceChildren(staff({width:220,notes:[{n:a,t:show(a)},{n:c,t:show(c)},{n:[a,c],t:'together'}]}));
    read.innerHTML=`<b>${cap(I[0])} ${dn?'down':'up'} from ${show(a)}: ${show(c)}.</b> ${I[2]} half step${I[2]>1?'s':''}. ${HEAR[iv]}${!dn&&TUNE[iv]?' Think of '+TUNE[iv]+'.':''}`;
    tb.replaceChildren(table(['Distance','Half steps',dn?'Going down':'Going up'],IV.map((x,i)=>{const [p,q]=pair(i);return{on:i===iv,cells:[cap(x[0]),x[2],`${show(p)} → ${show(q)}`],go:()=>{iv=i;c1.set(i);draw();sound(null);}};})));}
  const c0=choose('From',SP12.map((x,i)=>[i,x.map(pretty).join(' / ')]),pc,v=>{pc=+v;draw();sound(null);});
  const cd=choose('Going',[['up','Up'],['down','Down']],'up',v=>{dn=v==='down';draw();sound(null);});
  const c1=choose('Distance',IV.map((x,i)=>[i,x[3]]),iv,v=>{iv=+v;draw();sound(null);});
  const r=h('div','row');r.append(btn('Hear it','btn',sound));r.style.marginTop='12px';pr.append(box,kb);draw();
  return labCard('Twelve distances, from any note',c0,cd,c1,pr,read,r,h('p','hint sub','All twelve from this note. A black key takes whichever name keeps the letters in order.'),tb);
},
intervalAll(){
  let iv=6;const kb=keyboard({lo:60,hi:84,onKey(){}}),chips=h('div','chips'),read=h('p','read');
  const pr=i=>{const I=IV[iv],f=a=>[a,up(a,I[1],I[2])];return f(spell(i,f));};
  const show2=i=>{const [a,c]=pr(i);kb.paint({[midi(a)]:{c:'lh',t:show(a)},[midi(c)]:{c:'rh',t:show(c)}});};
  const one=(i,t=0)=>{const [a,c]=pr(i),el=chips.children[i];return[{t,d:.34,m:[midi(a)],el,on:()=>show2(i)},{t:t+.34,d:.34,m:[midi(c)],el},{t:t+.72,d:.75,m:[midi(a),midi(c)],g:.28,el}];};
  function draw(){chips.replaceChildren(...SP12.map((_,i)=>{const [a,c]=pr(i);return btn(`${show(a)} <i>→</i> ${show(c)}`,'chip',()=>play(one(i)));}));show2(0);
    read.innerHTML=`Every pair here is a <b>${IV[iv][0]}</b>, ${IV[iv][2]} half step${IV[iv][2]>1?'s':''} apart. The notes change. The sound of the distance does not.`;}
  const c=choose('Distance',IV.map((x,i)=>[i,x[3]]),iv,v=>{iv=+v;stop();draw();});
  const r=h('div','row');r.append(btn('Play all twelve','btn',b=>play(SP12.flatMap((_,i)=>one(i,i*1.7)),{btn:b})));r.style.marginTop='12px';draw();
  return labCard('One distance, from all twelve notes',c,chips,kb,read,r);
},
major(){return scaleLab('Build a major scale, in any key',MAJK,{major:MAJ},'major');},
minor(){return scaleLab('Three kinds of minor, in any key',MINK,MIN,'minor');},
circle(){
  let k=0,mn=false;const kb=keyboard({lo:54,hi:81,onKey(){}}),st=h('div'),read=h('p','read'),pr=h('div','pair');
  const PIECE={0:'Wukong and Interstellar use A minor; Mojito does too, with an added G♯.',1:'Ye Qu, gently is in E minor and G major.',6:'On the piano, D♯ minor and E♭ minor are the same keys.',10:'Tron Legacy is in G minor.',8:'Ye Qu is in F minor.',11:'Legacy Drive is in D minor.'};
  const svg=s('svg',{viewBox:'0 0 400 400',class:'cof',role:'group','aria-label':'Circle of fifths'}),gs=[];
  const P=(r,a)=>[200+r*Math.sin(a),200-r*Math.cos(a)];
  KEYS.forEach(([n,,m],i)=>{const a0=(i-.5)*Math.PI/6,a1=(i+.5)*Math.PI/6,[x1,y1]=P(192,a0),[x2,y2]=P(192,a1),[x3,y3]=P(88,a1),[x4,y4]=P(88,a0);
    const g=s('g',{tabindex:0,role:'button','aria-label':pretty(n)+' major'});
    g.append(s('path',{class:'sg',d:`M${x1} ${y1}A192 192 0 0 1 ${x2} ${y2}L${x3} ${y3}A88 88 0 0 0 ${x4} ${y4}Z`}));
    const [tx,ty]=P(158,i*Math.PI/6),[mx,my]=P(113,i*Math.PI/6);g.append(s('text',{x:tx,y:ty},pretty(n)),s('text',{x:mx,y:my,class:'mn'},pretty(m)+'m'));
    const go=()=>{k=i;draw();sound();};g.addEventListener('click',go);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});
    svg.append(g);gs.push(g);});
  const sc=()=>mn?scale(low(KEYS[k][2]),MIN.natural):scale(low(KEYS[k][0]),MAJ);
  const sound=b=>{const n=sc();play(seq(n,.26).map((x,i)=>({...x,el:kb.keys[midi(n[i])]})),b?{btn:b}:{});};
  function draw(){gs.forEach((g,i)=>g.setAttribute('class',i===k?'on':[1,11].includes((i-k+12)%12)?'near':''));
    const [n,sg,m]=KEYS[k],ns=sc(),nm=sigNames(sg);kb.paint(marksOf(ns));st.replaceChildren(staff({sig:sg,width:210,notes:[{n:ns[0],d:16,t:show(ns[0])}]}));
    read.innerHTML=(mn?`<b>${pretty(m)} minor</b>, the relative minor of ${pretty(n)} major. It has the same ${nm}, but home is ${pretty(m)}: ${ns.slice(0,7).map(show).join(' ')}.`
      :`<b>${pretty(n)} major</b>: ${nm}. The scale is ${ns.slice(0,7).map(show).join(' ')}. It shares its signature with <b>${pretty(m)} minor</b>.`)+' '+(PIECE[k]||'');}
  const side=h('div');side.append(st,kb,read);const r=h('div','row');r.append(btn('Hear the scale','btn',sound));side.append(r);
  const c=choose('Show',[['maj','Major key'],['min','Its relative minor']],'maj',v=>{mn=v==='min';draw();sound();});c.style.marginBottom='12px';
  pr.append(svg,side);draw();return labCard('Circle of fifths',h('p','hint','Tap a key. Its neighbours on the circle differ by one sharp or flat. Relative minors are on the inside.'),c,pr);
},
triad(){return chordLab('Stack a triad on any note',['major','minor','diminished','augmented']);},
invert(){return chordLab('Turn any chord upside down',['major','minor','diminished'],true);},
colour(){return chordLab('Add a colour to any chord',['sus4','sus2','dominant 7th','major 7th','minor 7th','6th','half-diminished','add9']);},
keychords(){
  let key='Dm',hist=[];const wrap=h('div','fnrow'),kb=keyboard({lo:48,hi:79,onKey(){}}),read=h('p','read'),line_=h('div','steps'),pro=h('div','row'),r=h('div','row');r.style.marginTop='10px';pro.style.marginTop='14px';
  const hear=(i,t=0,d=1.2)=>{const c=chordsIn(key)[i],v=voice(c.ns);return{t,d,m:[midi(c.ns[0])-12,...v.map(midi)],g:.32,el:[...lightKeys(kb,v),wrap.children[i]]};};
  const run=(q,b)=>{hist=q;trail();const bt=60/bpm()*2;play(q.map((i,j)=>({...hear(i,j*bt,bt*.95),on:()=>sel(i)})),{btn:b});};
  function draw(){const cs=chordsIn(key);wrap.style.gridTemplateColumns=`repeat(${cs.length},minmax(72px,1fr))`;
    wrap.replaceChildren(...cs.map((c,i)=>btn(`<b>${c.r}</b><span>${c.name}</span>`,'fn '+c.f,()=>{sel(i);hist=[...hist,i].slice(-8);trail();play([hear(i)]);})));
    pro.replaceChildren(h('span','lb','Play'),...PROG[/m$/.test(key)?'minor':'major'].map(([nums,tag])=>btn(nums.join(' – ')+(tag?` (${tag})`:''),'btn ghost',b=>run(nums.map(n=>cs.findIndex(c=>c.r===n)),b))));
    hist=[];trail();sel(0);}
  function sel(i){const c=chordsIn(key)[i];kb.paint(marksOf(voice(c.ns)));read.innerHTML=`<b>${c.r} in ${keyLong(key)} = ${c.name}</b>: ${c.ns.map(show).join(' ')}. ${{home:'It feels settled.',away:'It moves away from home.',pull:c.r===c.r.toUpperCase()?'It leans towards home.':'It leans towards home, but gently.'}[c.f]}`;}
  const trail=()=>{line_.innerHTML=hist.length?hist.map(i=>{const c=chordsIn(key)[i];return `${c.r} <i>${c.name}</i>`;}).join(' <i>→</i> '):'<i>Tap chords to build your own progression, or pick a ready-made one below.</i>';};
  const kp=keyPick(key,v=>{key=v;stop();draw();});draw();
  r.append(btn('Play my chords','btn',b=>{if(hist.length)run([...hist],b);}),btn('Clear','btn ghost',()=>{hist=[];trail();}));
  const k2=h('div','key','<span><i style="background:var(--lh)"></i>home</span><span><i style="background:var(--gold-fill)"></i>away</span><span><i style="background:var(--rh)"></i>pulls back</span>');
  kp.style.marginBottom='14px';return labCard('The chords of any key',h('p','hint','All twelve major and twelve minor keys. The same numerals work in every one. Legacy Drive lives in D minor, Interstellar in A minor, Ye Qu (gently) in E minor and Celestial Symphony in C major.'),kp,wrap,k2,line_,kb,read,pro,r);
},
cadence(){
  let t='authentic',key='C';const kb=keyboard({lo:53,hi:77,onKey(){}}),read=h('p','read'),lab=h('div','steps');
  const go=b=>{const c=CAD(key)[t],bt=.95;play(c.ch.map((x,i)=>({t:i*bt,d:i===c.ch.length-1?1.7:bt,m:[midi(x.b),...x.v.map(midi)],g:.34,el:lightKeys(kb,x.v),on:()=>paint(i)})),{btn:b});};
  const paint=i=>{const c=CAD(key)[t],x=c.ch[i],g=c.gold[i]||[];kb.paint(Object.fromEntries(x.v.map(n=>[midi(n),{c:g.includes(show(n))?'gold':'rh',t:show(n)}])));
    lab.innerHTML=c.ch.map((y,j)=>{const nm=`${y.n} <span>${y.name}</span>`;return j===i?`<b>${nm}</b>`:`<i>${nm}</i>`;}).join(' <i>→</i> ');};
  const draw=()=>{const c=CAD(key)[t];paint(c.ch.length-2);read.innerHTML=c.say;};
  const a=choose('Ending',[['authentic','Full stop'],['half','Comma'],['plagal','Amen'],['deceptive','Surprise']],t,v=>{t=v;draw();go(null);});
  const kp=keyPick(key,v=>{key=v;draw();go(null);});
  const r=h('div','row');r.append(btn('Hear it','btn',go));r.style.marginTop='12px';lab.style.margin='14px 0 8px';draw();return labCard('Four ways to end a phrase, in any key',a,kp,lab,kb,read,r);
},
pattern(){
  let p='broken',key='C';const kb=keyboard({lo:36,hi:67,onKey(){}}),read=h('p','read'),hint=h('p','hint');
  const chs=()=>{const t=shift(key);return [['A2','C3','E3','A3'],['F2','A2','C3','F3'],['C3','E3','G3','C4'],['G2','B2','D3','G3']].map(c=>c.map(t));};
  const go=b=>{const sp=60/bpm()/4,C=chs();play(C.flatMap((ns,bar)=>PATS[p][1].map(([t,d,ix])=>({t:(bar*16+t)*sp,d:d*sp,m:ix.map(i=>midi(ns[i])),g:.26,el:ix.map(i=>kb.keys[midi(ns[i])]),on:()=>kb.paint(marksOf(ns,'lh'))}))),{btn:b});};
  const draw=()=>{const C=chs();kb.paint(marksOf(C[0],'lh'));read.innerHTML=`<b>${PATS[p][0]}.</b> ${PATS[p][2]}`;
    hint.innerHTML=`The chords are always <b>${C.map((c,i)=>chName(c[0],i?'major':'minor')).join(', ')}</b>, which is vi – IV – I – V in ${pretty(key)} major. Only the pattern changes.`;};
  const c=choose('Left hand',Object.entries(PATS).map(([k,v])=>[k,v[0]]),p,v=>{p=v;draw();go(null);});
  const kc=choose('Key',MAJK.map(x=>[x,pretty(x)]),key,v=>{key=v;draw();go(null);});
  const r=h('div','row');r.append(btn('Hear it','btn',go));r.style.marginTop='12px';kc.style.marginBottom='14px';draw();return labCard('Same chords, six left hands, any key',hint,c,kc,kb,read,r);
}};

/* each pattern: [16th, length, chord-tone indexes] over one 4/4 bar of a four-note chord shape (root, 3rd, 5th, root) */
const PATS={block:['Block chords',[[0,16,[0,1,2]]],'All at once. Plain and strong.'],
  broken:['Broken chord',[0,1,2,3,2,1,2,1].map((k,i)=>[i*2,2,[k]]),'One note at a time, up and back. Tron Legacy opens with a rolling figure like this.'],
  alberti:['Alberti bass',[0,2,1,2,0,2,1,2].map((k,i)=>[i*2,2,[k]]),'Low, high, middle, high. The classical way to keep a chord moving.'],
  octave:['Bass and chord',[[0,4,[0]],[4,4,[1,2]],[8,4,[0]],[12,4,[1,2]]],'The bass on 1 and 3, the chord on 2 and 4. Steady, like a march.'],
  pulse:['Octave pulse',[0,2,4,6,8,10,12,14].map(t=>[t,2,[0,3]]),'The same octave eight times a bar. Simple, and it builds energy quickly.'],
  push:['3 + 3 + 2',[[0,3,[0,3]],[3,3,[2]],[6,2,[0,3]],[8,3,[0,3]],[11,3,[2]],[14,2,[0,3]]],'Accents land off the beat, which drives the music forward. This is Legacy Drive’s left hand.']};
const PROG={major:[[['I','IV','V','I']],[['I','V','vi','IV']],[['I','vi','IV','V']],[['ii','V','I'],'Celestial Symphony'],[['vi','IV','I','V']],[['I','V','vi','iii','IV','I','IV','V'],'Canon']],
  minor:[[['i','iv','V','i']],[['i','VI','III','VII']],[['i','VII','VI','V']],[['i','VI','III','v'],'Legacy Drive'],[['VI','VII','i','VII'],'Interstellar'],[['i','VII','VI','III','iv','V','i'],'Ye Qu, gently']]};

/* the twelve major keys and their relative minors, both clockwise round the circle */
const MAJK=KEYS.map(k=>k[0]),MINK=['A','E','B','F#','C#','G#','Eb','Bb','F','C','G','D'];
const ORD='FCGDAEB';
const sigNames=n=>n?`${sigText(n)} (${(n>0?[...ORD].slice(0,n).map(x=>x+'♯'):[...ORD].reverse().slice(0,-n).map(x=>x+'♭')).join(' ')})`:sigText(n);
/* two rows of buttons: major or minor, then which of the twelve. Calls fn with 'D' or 'Dm'. */
function keyPick(start,fn,modes=true){
  let mn=/m$/.test(start),r=start.replace(/m$/,'');const w=h('div'),pcOf=x=>midi(x+'4')%12;
  const row=(list,m)=>choose('Key',list.map(x=>[x,pretty(x)+(m?'m':'')]),list.includes(r)&&m===mn?r:list[0],v=>{r=v;fn(r+(mn?'m':''));});
  const rows=[row(MAJK,false),row(MINK,true)],sync=()=>{rows[0].hidden=mn;rows[1].hidden=!mn;};
  if(modes)w.append(choose('Mode',[['maj','Major'],['min','Minor']],mn?'min':'maj',v=>{const p=pcOf(r);mn=v==='min';r=(mn?MINK:MAJK).find(x=>pcOf(x)===p);rows[mn?1:0].set(r);sync();fn(r+(mn?'m':''));}));
  w.append(...rows);sync();return w;
}

const low=n=>n+(midi(n+'4')>=66?'3':'4');               // keep scales inside the two octaves shown
function scaleLab(title,roots,kinds,mode){
  let r=roots[0],k=Object.keys(kinds)[0];
  const kb=keyboard({lo:54,hi:81,onKey(){}}),st=h('div'),steps=h('div','steps'),fg=h('div','steps'),read=h('p','read');
  const cur=()=>scale(low(r),kinds[k]);
  const go=b=>{const n=cur();play(seq(n,.36).map((x,i)=>({...x,el:[kb.keys[midi(n[i])],st.firstChild.els[i]]})),{btn:b});};
  function draw(){const n=cur(),nat=kinds.natural&&scale(low(r),kinds.natural),diff=i=>nat&&nat[i]!==n[i],rf=fing(mode,'rh',r,k),lf=fing(mode,'lh',r,k);
    kb.paint(Object.fromEntries(n.map((x,i)=>[midi(x),{c:diff(i)?'gold':'rh',t:show(x),f:rf[i]}])));
    st.replaceChildren(staff({notes:n.map((x,i)=>({n:x,t:String(i%7+1),c:diff(i)?'gold':''})),label:`${show(r)} scale`}));
    steps.innerHTML='<i>steps:</i> '+n.slice(1).map((x,i)=>{const d=midi(x)-midi(n[i]);return d===1?'<i class="h">half</i>':d===2?'whole':'<b>1½</b>';}).join(' <i>·</i> ');
    fg.innerHTML=`<i>fingers, going up:</i> right ${rf.join(' ')} <i>·</i> left ${lf.join(' ')}`;
    read.innerHTML=nat?({natural:`<b>${show(r)} natural minor.</b> ${n.slice(0,7).map(show).join(' ')}. The 7th note, ${show(n[6])}, is a whole step below home, so it doesn’t pull very hard.`,
      harmonic:`<b>${show(r)} harmonic minor.</b> ${n.slice(0,7).map(show).join(' ')}. The 7th is raised to <b>${show(n[6])}</b>, a half step from home. Now it pulls.`,
      melodic:`<b>${show(r)} melodic minor, going up.</b> ${n.slice(0,7).map(show).join(' ')}. The 6th is raised too, which smooths out the big gap. Coming down, use the natural form.`}[k])
      :`<b>${show(r)} major.</b> ${n.slice(0,7).map(show).join(' ')}. Half steps fall between notes 3–4 and 7–8. Everything else is a whole step.`;}
  const a=choose(Object.keys(kinds).length>1?'Home':'Start on',roots.map(x=>[x,pretty(x)]),r,v=>{r=v;draw();go(null);});
  const kids=[a];if(Object.keys(kinds).length>1)kids.push(choose('Kind',Object.keys(kinds).map(x=>[x,cap(x)]),k,v=>{k=v;draw();go(null);}));
  const b=h('div','row');b.append(btn('Hear it','btn',go));b.style.marginTop='12px';draw();st.style.marginTop='14px';return labCard(title,...kids,st,kb,steps,fg,read,b);
}
const SAY={major:'Bright and settled.',minor:'Darker. Only the middle note moved, down one half step.',diminished:'Tense and small. Two minor thirds stacked.',augmented:'Unsettled and strange. Two major thirds stacked.',
 sus4:'The 3rd is pushed up to the 4th. It hangs there until you let it fall back.',sus2:'The 3rd drops to the 2nd. Open, neither major nor minor.','dominant 7th':'A major chord with a minor 7th. It pushes strongly towards the chord a 4th above.','major 7th':'A major chord with a major 7th. Soft and dreamy.','minor 7th':'A minor chord with a minor 7th. Mellow.','6th':'A major chord with the 6th added. Warm and open.',
 'half-diminished':'A diminished triad with a minor 7th. Uneasy. In a minor key it leads to V.',add9:'A major chord with the 9th on top. The 9th is the 2nd note of the scale, one octave up. Bright and wide.'};
function chordLab(title,quals,inv=false){
  let pc=0,q=quals[0],k=0;const kb=keyboard({lo:60,hi:88,onKey(){}}),st=h('div'),read=h('p','read'),pr=h('div','pair');
  const root=()=>spell(pc,x=>chord(x,q)),cur=()=>invert(chord(root(),q),k);
  const go=b=>{const n=cur(),ks=lightKeys(kb,n),x=n.map((m,i)=>({t:i*.28,d:.3,m:[midi(m)],el:ks[i]}));const t=n.length*.28+.1;x.push({t,d:1.5,m:n.map(midi),g:.32,el:ks});
    if(q==='sus4'||q==='sus2'){const r=chord(root(),'major');x.push({t:t+1.5,d:1.6,m:r.map(midi),g:.32,on:()=>kb.paint(marksOf(r,'lh'))});}
    play(x,{btn:b,end:()=>draw()});};
  function draw(){const rt=root(),n=cur(),tri=chord(rt,q),bass=n[0];
    kb.paint(Object.fromEntries(n.map(x=>[midi(x),{c:show(x)===show(rt)&&inv?'gold':'rh',t:show(x)}])));
    st.replaceChildren(staff({width:190,notes:[{n,d:16,t:chName(rt,q)+(k?'/'+show(bass):'')}]}));
    [...a.querySelectorAll('button')].forEach((b,i)=>{b.textContent=show(spell(i,x=>chord(x,q)));});
    const nm=['Root position','First inversion','Second inversion'][k];
    read.innerHTML=inv?`<b>${nm}: ${chName(rt,q)}${k?' over '+show(bass):''}.</b> From the bottom: ${n.map(show).join(' ')}. The root, ${show(rt)}, is gold.`
      :`<b>${chName(rt,q)}</b>: ${tri.map(show).join(' ')}. ${SAY[q]}`+(q.startsWith('sus')?` Listen for it settling onto ${chName(rt,'major')}.`:'');}
  const a=choose('Root',SP12.map((x,i)=>[i,pretty(x[0])]),pc,v=>{pc=+v;draw();go(null);});
  const b=choose('Kind',quals.map(x=>[x,cap(x)]),q,v=>{q=v;draw();go(null);});
  const kids=[a,b];if(inv)kids.push(choose('Shape',[[0,'Root'],[1,'1st inversion'],[2,'2nd inversion']],k,v=>{k=+v;draw();go(null);}));
  const r=h('div','row');r.append(btn('Hear it','btn',go));r.style.marginTop='12px';pr.append(st,kb);draw();return labCard(title,...kids,pr,read,r);
}
/* chords of a key, triads only; minor keys also get the borrowed major V */
function chordsIn(key){
  const mn=/m$/.test(key),root=key.replace(/m$/,'')+'3',sc=scale(root,mn?MIN.natural:MAJ);
  const Q=mn?['minor','diminished','major','minor','minor','major','major']:['major','minor','minor','major','major','minor','diminished'];
  const R=mn?['i','ii°','III','iv','v','VI','VII']:['I','ii','iii','IV','V','vi','vii°'];
  const F=mn?['home','away','home','away','pull','away','pull']:['home','away','home','away','pull','home','pull'];
  const o=Q.map((q,i)=>({r:R[i],q,name:chName(sc[i],q),ns:chord(sc[i],q),f:F[i]}));
  if(mn)o.push({r:'V',q:'major',name:chName(sc[4],'major'),ns:chord(sc[4],'major'),f:'pull'});
  return o;
}
/* put any triad in the octave around middle C so chords move by small steps */
function voice(ns){return [0,1,2].map(k=>{let v=invert(ns,k);while(midi(v[0])<59)v=v.map(n=>up(n,7,12));while(midi(v[0])>70)v=v.map(n=>up(n,-7,-12));return v;}).sort((a,b)=>Math.abs(midi(a[1])-64)-Math.abs(midi(b[1])-64))[0];}
/* move anything written in C (or C minor) to another key, by the shortest way up or down */
function shift(key){const r=key.replace(/m$/,''),sm=((midi(r+'4')-60+5)%12+12)%12-5;let l=LET.indexOf(r[0]);if(sm<0&&l)l-=7;return n=>up(n,l,sm);}
function CAD(key){
  const mn=/m$/.test(key),t=shift(key),o=(n,q,v,b)=>{const B=t(b);return{n,name:chName(B,q),v:v.map(t),b:B};};
  const I=o(mn?'i':'I',mn?'minor':'major',mn?['C4','Eb4','G4']:['C4','E4','G4'],'C3'),S=o(mn?'iv':'IV',mn?'minor':'major',mn?['C4','F4','Ab4']:['C4','F4','A4'],'F2'),
    V=o('V','major',['B3','D4','G4'],'G2'),V7=o('V7','dominant 7th',['B3','F4','G4'],'G2'),six=o(mn?'VI':'vi',mn?'major':'minor',mn?['C4','Eb4','Ab4']:['C4','E4','A4'],mn?'Ab2':'A2');
  const lead=show(t('B3')),four=show(t('F4'));
  return {authentic:{ch:[I,S,V7,I],gold:{2:[lead,four]},say:`<b>${V7.name} → ${I.name}: V7 → ${I.n}, the full stop.</b> The gold notes do the work: ${lead} climbs a half step to ${show(I.v[0])}, and ${four} falls a ${mn?'whole':'half'} step to ${show(I.v[1])}.`},
   half:{ch:[I,six,S,V],gold:{3:[lead]},say:`<b>Ending on ${V.name}: V, the comma.</b> It stops while the tension is still up, so you expect more.`},
   plagal:{ch:[I,six,S,I],gold:{},say:`<b>${S.name} → ${I.name}: ${S.n} → ${I.n}, the “Amen”.</b> It comes home softly, with no leading note.`},
   deceptive:{ch:[I,S,V7,six],gold:{2:[lead,four]},say:`<b>${V7.name} → ${six.name}: V7 → ${six.n}, the surprise.</b> Everything promises home, and then the bass steps up to the wrong chord.`}};
}
