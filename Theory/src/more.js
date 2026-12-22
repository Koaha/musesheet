/* ══ every key: tables, grids, ear training, drills that move to any key ══ */
function table(head,rows){
  const t=h('table','ref'),hd=h('tr');head.forEach(x=>hd.append(h('th','',x)));hd.append(h('th'));t.append(hd);
  rows.forEach(r=>{const tr=h('tr',r.on?'on':'');r.cells.forEach(c=>tr.append(h('td','',String(c))));const td=h('td');if(r.go)td.append(btn('Hear','btn ghost sm',b=>r.go(b,tr)));tr.append(td);t.append(tr);});
  const w=h('div','tblwrap');w.append(t);return w;
}
/* a drill with rows of choices above it; every combination is listed in PD so the checks can walk them all */
const PD=[];
function pickDrill(rows,make){
  const w=h('div','pickd'),slot=h('div'),v=rows.map(r=>r[2]);
  rows.forEach((r,i)=>w.append(choose(r[0],r[1],r[2],x=>{v[i]=x;stop();slot.replaceChildren(make(...v));})));
  slot.append(make(...v));w.append(slot);PD.push({rows,make});return w;
}
const K12=MAJK.map(x=>[x,pretty(x)]),M12=MINK.map(x=>[x,pretty(x)+'m']),N12=SP12.map((x,i)=>[i,x.map(pretty).join(' / ')]);
const pos=r=>{r.pos=true;return r;};                    // the hand stays in one place, so a thumb may sit on a black key
const isBlack=n=>!WHITE.includes(midi(n)%12);

/* ── standard scale fingerings, one octave going up ── */
const F1=[1,2,3,1,2,3,4,5],F2=[5,4,3,2,1,3,2,1],FB=[3,2,1,4,3,2,1,3],F4=[1,2,3,4,1,2,3,4],FS=[3,4,1,2,3,1,2,3];
const FING={major:{rh:{F:F4,'F#':[2,3,4,1,2,3,1,2],Db:[2,3,1,2,3,4,1,2],Ab:FS,Eb:[3,1,2,3,4,1,2,3],Bb:[2,1,2,3,1,2,3,4]},
    lh:{B:[4,3,2,1,4,3,2,1],'F#':[4,3,2,1,3,2,1,4],Db:FB,Ab:FB,Eb:FB,Bb:FB}},
  minor:{rh:{F:F4,'F#':FS,'C#':FS,'G#':FS,Eb:[3,1,2,3,4,1,2,3],Bb:[2,1,2,3,1,2,3,4]},
    lh:{B:[4,3,2,1,4,3,2,1],'F#':[4,3,2,1,3,2,1,4],'C#':FB,'G#':[3,2,1,3,2,1,4,3],Eb:[2,1,4,3,2,1,3,2],Bb:[2,1,3,2,1,4,3,2]}}};
const MEL={'F#':[2,3,1,2,3,4,1,2],'C#':[2,3,1,2,3,4,1,2]};      // melodic minor raises the 6th onto a black key, so the thumb moves
const fing=(mode,hand,k,kind)=>(kind==='melodic'&&hand==='rh'&&MEL[k])||FING[mode][hand][k]||(hand==='rh'?F1:F2);
const patOf=(mode,kind)=>mode==='major'?MAJ:MIN[kind||'natural'];
function scaleDrill(mode,k,kind){
  const pat=patOf(mode,kind),o=+low(k).slice(-1),rf=fing(mode,'rh',k,kind),lf=fing(mode,'lh',k,kind);
  const row=(oct,f)=>{const a=scale(k+oct,pat),d=[...scale(k+oct,mode==='minor'&&kind==='melodic'?MIN.natural:pat)].reverse().slice(1);return line([...a,...d],[...f,...[...f].reverse().slice(1)],[...Array(14).fill(2),4]);};
  const n=scale(k+'4',pat),bl=n.slice(0,7).filter(isBlack).map(show),th=f=>[...new Set(n.filter((_,i)=>f[i]===1).map(show))].join(' and ');
  let tip=(bl.length?`Black keys: <b>${bl.join(' ')}</b>. `:'All white keys. ')+(rf===F1&&lf===F2?'The usual fingers: the right thumb passes under after 3, and the left hand’s 3 crosses over after the thumb.':`Thumbs stay on white keys. The right thumb plays ${th(rf)}, the left thumb plays ${th(lf)}.`);
  if(kind==='harmonic')tip+=` The raised 7th is <b>${show(n[6])}</b>: feel the wide reach before it, then the short step home.`;
  if(kind==='melodic')tip+=` Going up, the 6th and 7th are raised (${show(n[5])}, ${show(n[6])}). Coming down they go back to natural.`;
  return drill(`${pretty(k)} ${mode==='major'?'major':kind+' minor'}`,row(o,rf),row(o-1,lf),tip);
}
function fiveDrill(mode,k){
  const o=+low(k).slice(-1),mk=(oct,f)=>{const n=scale(k+oct,patOf(mode)).slice(0,5);return pos(line([...n,...[...n].reverse().slice(1)],[...f,...[...f].reverse().slice(1)],[...Array(8).fill(2),16]));};
  const n=scale(k+'4',patOf(mode)).slice(0,5);
  return drill(`${pretty(k)} ${mode}, five fingers`,mk(o,[1,2,3,4,5]),mk(o-1,[5,4,3,2,1]),`The first five notes of ${pretty(k)} ${mode}: <b>${n.map(show).join(' ')}</b>. One finger for each key, and the hand doesn’t move.${mode==='minor'?' Only the middle finger differs from the major pattern.':''}`);
}
function relDrill(i){
  const [k,,m]=KEYS[i],mi=MINK[i],a=scale(low(k),MAJ),b=scale(low(mi),MIN.natural),f=fing('major','rh',k),g=fing('minor','rh',mi),ud=(n,f_)=>[[...n,...[...n].reverse().slice(1)],[...f_,...[...f_].reverse().slice(1)]];
  const [n1,f1]=ud(a,f),[n2,f2]=ud(b,g);
  return drill(`${pretty(k)} major, then ${pretty(mi)} minor`,line([...n1,...n2],[...f1,...f2],[...Array(14).fill(2),4,...Array(14).fill(2),4]),null,`Both use ${sigNames(KEYS[i][1])}: the same keys, two different homes. ${pretty(mi)} is the 6th note of ${pretty(k)} major.${i===6?' E♭ minor is D♯ minor written with flats.':''}`);
}
/* ── intervals ── */
function growDrill(k){const o=+low(k).slice(-1),mk=(oct,f)=>{const n=scale(k+oct,MAJ);return pos(line([1,2,3,4].flatMap(i=>[n[0],n[i]]),f,2));};
  return drill(`Growing intervals from ${pretty(k)}`,mk(o,[1,2,1,3,1,4,1,5]),mk(o-1,[5,4,5,3,5,2,5,1]),'Say each one as you play it: second, third, fourth, fifth.');}
function wideDrill(k){const n=scale(low(k),MAJ);
  return drill(`Fifth to octave from ${pretty(k)}`,pos(line([4,5,6,7].flatMap(i=>[n[0],n[i],[n[0],n[i]]]),[1,5,[1,5],1,5,[1,5],1,5,[1,5],1,5,[1,5]],[2,2,4,2,2,4,2,2,4,2,2,4])),null,`Thumb and little finger only: ${[4,5,6,7].map(i=>show(n[0])+'–'+show(n[i])).join(', ')}. One note at a time, then together. Open the hand a little more each time and keep the wrist loose.`);}
function thirdsDrill(k){const o=+low(k).slice(-1),ix=[0,2,1,3,2,4,3,1,0],mk=(oct,f)=>{const n=scale(k+oct,MAJ);return pos(line(ix.map(i=>n[i]),ix.map(i=>f[i]),[...Array(8).fill(2),16]));};
  return drill(`Skipping in thirds, ${pretty(k)} major`,mk(o,[1,2,3,4,5]),mk(o-1,[5,4,3,2,1]),'Skip a key, step back, skip again. Every skip is a third: some are major and some are minor, and your ear will start to tell them apart.');}
function openDrill(pc){const r=spell(pc,a=>[a,up(a,4,7),up(a,-2,-4),up(a,2,3)],pc<=6?3:2),lo_=up(r,-2,-4),sh=x=>[x,up(x,4,7),up(x,7,12)];
  return drill(`Open fifths on ${show(r)}`,null,line([sh(r),sh(r),sh(lo_),sh(lo_)],Array(4).fill([5,2,1]),8),`${show(r)}, ${show(up(r,4,7))}, ${show(r)}: a fifth with a fourth on top, and no third. Then the same shape a major third lower, on ${show(lo_)}. This is Wukong’s left hand, moved.`);}
/* ── triads and inversions ── */
function triadDrill(pc){const r=spell(pc,a=>[...chord(a,'major'),...chord(a,'minor')]),mk=(root,f)=>line(['major','minor'].flatMap(q=>{const c=chord(root,q);return[c[0],c[1],c[2],c[1],c];}),[f[0],f[1],f[2],f[1],f,f[0],f[1],f[2],f[1],f],[2,2,2,2,8,2,2,2,2,8]);
  const M=chord(r,'major'),m=chord(r,'minor');
  return drill(`${chName(r,'major')}, then ${chName(r,'minor')}`,pos(mk(r,[1,3,5])),pos(mk(up(r,-7,-12),[5,3,1])),`Broken, then all together. Only the middle note changes: <b>${show(M[1])}</b> becomes <b>${show(m[1])}</b>, one half step lower.`);}
function scaleTriadsDrill(k){const Q=['major','minor','minor','major','major','minor','diminished'],ix=[0,1,2,3,4,3,2,1],mk=(oct,f)=>{const sc=scale(k+oct,MAJ);return pos(line(ix.map(i=>chord(sc[i],Q[i])),Array(8).fill(f),4));},o=+low(k).slice(-1),sc=scale(k+'4',MAJ);
  return drill(`Triads up the ${pretty(k)} major scale`,mk(o,[1,3,5]),mk(o-1,[5,3,1]),`Keep the hand shape and slide: <b>${[0,1,2,3,4].map(i=>chName(sc[i],Q[i])).join(', ')}</b>, then back down. Name each one as major or minor.`);}
function shapesDrill(pc,q){const o=pc>=7?3:4,r=spell(pc,a=>chord(a,q),o),mk=(root,fs)=>{const c=chord(root,q);return line([0,1,2,1,0].map(k=>invert(c,k)),[0,1,2,1,0].map(k=>fs[k]),[4,4,4,4,16]);},c=chord(r,q);
  return drill(`${chName(r,q)}, three shapes`,pos(mk(r,[[1,3,5],[1,2,5],[1,3,5]])),pos(mk(up(r,-7,-12),[[5,3,1],[5,3,1],[5,2,1]])),`${chName(r,q)}, ${chName(r,q)}/${show(c[1])}, ${chName(r,q)}/${show(c[2])}, and back. Watch the fingering: the middle finger changes with the shape.`);}
function brokenInvDrill(pc,q){const o=pc>=7?3:4,r=spell(pc,a=>chord(a,q),o),c=chord(r,q),n=[...c,...c.map(x=>up(x,7,12)),...c.map(x=>up(x,14,24))];
  return drill(`${chName(r,q)}, broken inversions`,pos(line([0,1,2,3,1,2,3,4,2,3,4,5,3].map(i=>n[i]),[1,2,3,5,1,2,4,5,1,2,4,5,2],[1,1,1,1,1,1,1,1,1,1,1,1,4])),null,'One group per beat. Each group starts one chord note higher than the last.');}
function cadTriadDrill(key){const mn=/m$/.test(key),t=shift(key),T=mn?[['C4','Eb4','G4'],['C4','F4','Ab4'],['B3','D4','G4'],['C4','Eb4','G4']]:[['C4','E4','G4'],['C4','F4','A4'],['B3','D4','G4'],['C4','E4','G4']],c=CAD(key);
  return drill(`${mn?'i – iv – V – i':'I – IV – V – I'} in ${keyLong(key)}`,pos(line(T.map(x=>x.map(t)),[[1,3,5],[1,3,5],[1,2,5],[1,3,5]],8)),pos(line(['C3','F3','G3','C3'].map(t),[5,2,1,5],8)),`<b>${[c.authentic.ch[0],c.authentic.ch[1],c.half.ch[3],c.authentic.ch[0]].map(x=>x.name).join(', ')}</b>. The right hand uses a root position, a second inversion and a first inversion, so it never has to jump.`);}
/* ── colours ── */
function susDrill(pc){const r=spell(pc,a=>[...chord(a,'sus4'),...chord(a,'major'),...chord(a,'sus2')]),b=up(r,-14,-24),M=chord(r,'major');
  return drill(`${chName(r,'sus4')} and ${chName(r,'sus2')}, released`,pos(line([chord(r,'sus4'),M,chord(r,'sus2'),M],[[1,4,5],[1,3,5],[1,2,5],[1,3,5]],8)),pos(line([[b,up(b,7,12)],[b,up(b,7,12)]],[[5,1],[5,1]],16)),`Lean on the sus chord and relax into the release. Both times the moving finger lands on <b>${show(M[1])}</b>, the 3rd of ${chName(r,'major')}.`);}
function sevenKindsDrill(pc){const Q=['major 7th','dominant 7th','minor 7th','major 7th'],r=spell(pc,a=>Q.flatMap(q=>chord(a,q))),c=Q.map(q=>chord(r,q));
  return drill(`Three sevenths on ${show(r)}`,pos(line(c,Array(4).fill([1,2,3,5]),8)),null,`<b>${Q.map(q=>chName(r,q)).join(', ')}</b>. First the top note drops a half step (${show(c[0][3])} to ${show(c[1][3])}), then the 3rd does (${show(c[1][1])} to ${show(c[2][1])}).`);}
function keySeventhsDrill(k){const sc=scale(midi(low(k))>=62?k+'3':low(k),MAJ),P=[[3,'major 7th'],[4,'dominant 7th'],[5,'minor 7th'],[1,'minor 7th']];
  return drill(`Four sevenths in ${pretty(k)} major`,pos(line(P.map(([i,q])=>chord(sc[i],q)),Array(4).fill([1,2,3,5]),8)),null,`<b>${P.map(([i,q])=>chName(sc[i],q)).join(', ')}</b>: IVmaj7, V7, vi7 and ii7. Every note belongs to ${pretty(k)} major, and you get three different colours.`);}
/* ── progressions: the right hand takes the nearest shape each time ── */
function lead(prev,ns){let best=null,bd=1e9;for(let k=0;k<3;k++)for(let o=-2;o<=2;o++){const w=invert(ns,k).map(n=>up(n,7*o,12*o));if(midi(w[0])<55||midi(w[2])>84)continue;const d=w.reduce((a,n,i)=>a+Math.abs(midi(n)-midi(prev[i])),0);if(d<bd){bd=d;best=w;}}return best;}
function voiced(key,nums){const cs=chordsIn(key);let prev=null;return nums.map(r=>{const c=cs.find(x=>x.r===r),v=prev?lead(prev,c.ns):voice(c.ns);prev=v;return{c,v};});}
const slash=({c,v})=>c.name+(show(v[0])===show(c.ns[0])?'':'/'+show(v[0]));
function progDrill(key,nums){const vs=voiced(key,nums),fg=({c,v})=>v.findIndex(n=>show(n)===show(c.ns[0]))===2?[1,2,5]:[1,3,5],d=nums.length===3?[8,8,16]:8;
  return drill(`${nums.join(' – ')} in ${keyLong(key)}`,pos(line(vs.map(x=>x.v),vs.map(fg),d)),pos(line(vs.map(({c})=>{let b=bare(c.ns[0])+'2';if(midi(b)>42)b=up(b,-7,-12);return[b,up(b,7,12)];}),vs.map(()=>[5,1]),d)),`<b>${vs.map(slash).join(', ')}</b>. The right hand takes the nearest shape each time, so most fingers move by one step or stay where they are.`);}
/* ── endings ── */
function cadDrill(key){const mn=/m$/.test(key),t=shift(key),T=mn?[['C4','Eb4','G4'],['C4','F4','Ab4'],['B3','F4','G4'],['C4','Eb4','G4']]:[['C4','E4','G4'],['C4','F4','A4'],['B3','F4','G4'],['C4','E4','G4']],c=CAD(key).authentic.ch;
  return drill(`${c.map(x=>x.n).join(' – ')} in ${keyLong(key)}`,pos(line(T.map(x=>x.map(t)),[[1,3,5],[1,3,5],[1,4,5],[1,3,5]],8)),pos(line(['C3','F3','G3','C3'].map(t),[5,2,1,5],8)),`<b>${c.map(x=>x.name).join(', ')}</b>. In the third chord, feel ${show(t('B3'))} wanting to rise and ${show(t('F4'))} wanting to fall.`);}
function squeezeDrill(key){const mn=/m$/.test(key),t=shift(key),a=['B3','F4'].map(t),b=['C4',mn?'Eb4':'E4'].map(t),c=CAD(key).authentic.ch;
  return drill(`Squeeze and release in ${keyLong(key)}`,pos(line([a,b,a,b],[[2,5],[2,4],[2,5],[2,4]],8)),pos(line(['G2','C3','G2','C3'].map(t),[4,1,4,1],8)),`${c[2].name} → ${c[3].name}. The two right-hand notes, ${a.map(show).join(' and ')}, are a tritone. They close in to ${b.map(show).join(' and ')}, each by one step.`);}
function ownDrill(key){const t=shift(key),R=[['C4','E4','A4'],['C4','F4','A4'],['C4','E4','G4'],['B3','D4','G4']],Lh=['A2','E3','A3','E3','F2','C3','F3','C3','C3','G3','C4','G3','G2','D3','G3','D3'];
  return drill(`Write your own, in ${pretty(key)} major`,pos(line(R.map(x=>x.map(t)),[[1,2,5],[1,3,5],[1,3,5],[1,2,5]],16)),pos(line(Lh.map(t),[5,2,1,2,5,2,1,2,5,2,1,2,5,2,1,2],4)),`<b>${['A2','F2','C3','G2'].map((x,i)=>chName(t(x),i?'major':'minor')).join(', ')}</b>: vi – IV – I – V. Learn it as written, then change the left hand using a pattern from the top of this lesson.`);}

/* ══ written out for all twelve ═══════════════════════════ */
function scaleRef(mode){
  let kind='natural',on=-1;const kb=keyboard({lo:54,hi:81,onKey(){}}),tb=h('div');
  const list=KEYS.map((k,i)=>mode==='major'?[k[0],k[1],'']:[MINK[i],i===6?-6:k[1],i===6?'Gb':k[0]]);
  const draw=()=>tb.replaceChildren(table(mode==='major'?['Key','Notes','Key signature']:['Key','Notes','Same signature as'],list.map(([k,sg,rel],i)=>{
    const n=scale(low(k),patOf(mode,kind)),nat=scale(low(k),patOf(mode));
    return{on:i===on,cells:[`<b>${pretty(k)} ${mode}</b>`,n.slice(0,7).map((x,j)=>x!==nat[j]?`<b class="g">${show(x)}</b>`:show(x)).join(' '),mode==='major'?sigNames(sg):`${pretty(rel)} major, ${sigText(sg)}`],
      go:()=>{on=i;draw();kb.paint(Object.fromEntries(n.map((x,j)=>[midi(x),{c:x!==nat[j]?'gold':'rh',t:show(x)}])));play(seq(n,.3).map((x,j)=>({...x,el:kb.keys[midi(n[j])]})));}};})));
  draw();const kids=[kb];
  if(mode==='minor')kids.unshift(choose('Kind',['natural','harmonic','melodic'].map(x=>[x,cap(x)]),kind,v=>{kind=v;stop();draw();}));
  return labCard(mode==='major'?'All twelve major scales':'All twelve minor scales, three kinds each',...kids,tb);
}
function chordGrid(title,quals,hi=84){
  const kb=keyboard({lo:60,hi,onKey(){}}),read=h('p','read','Tap a chord to see and hear it. Tap a column heading to hear that kind on all twelve notes.'),t=h('table','ref grid'),hd=h('tr'),cells=[];
  const ns=(pc,q)=>chord(spell(pc,a=>chord(a,q)),q);
  const shw=(pc,q)=>{const n=ns(pc,q);kb.paint(marksOf(n));read.innerHTML=`<b>${chName(n[0],q)}</b>: ${n.map(show).join(' ')}. ${SAY[q]}`;};
  const blk=(pc,q,t0,el)=>({t:t0,d:.95,m:ns(pc,q).map(midi),g:.3,el,on:()=>shw(pc,q)});
  hd.append(h('th'));quals.forEach((q,j)=>{const th=h('th');th.append(btn(cap(q),'btn ghost sm',b=>play(SP12.map((_,pc)=>blk(pc,q,pc,cells[pc][j])),{btn:b})));hd.append(th);});t.append(hd);
  SP12.forEach((x,pc)=>{const tr=h('tr');tr.append(h('th','',x.map(pretty).join(' / ')));cells.push(quals.map(q=>{const n=ns(pc,q),td=h('td'),b=btn(`<b>${chName(n[0],q)}</b><span>${n.map(show).join(' ')}</span>`,'cellb',()=>{shw(pc,q);play([...n.map((y,i)=>({t:i*.2,d:.24,m:[midi(y)]})),{...blk(pc,q,n.length*.2+.05,b),on:null}]);});td.append(b);tr.append(td);return b;}));t.append(tr);});
  const w=h('div','tblwrap');w.append(t);return labCard(title,kb,read,w);
}
const REF={
major(){return scaleRef('major');},
minor(){return scaleRef('minor');},
triads(){return chordGrid('Every triad: 12 roots, 4 kinds',['major','minor','diminished','augmented']);},
colours(){return chordGrid('Every colour chord: 12 roots, 8 kinds',['dominant 7th','major 7th','minor 7th','6th','sus4','sus2','half-diminished','add9'],88);},
sigs(){
  let on=-1;const kb=keyboard({lo:54,hi:81,onKey(){}}),g=h('div','sigs'),read=h('p','read','Tap a signature to hear its major scale, then its relative minor.');
  KEYS.forEach(([k,sg,m],i)=>{const b=h('button','sig');b.type='button';b.append(staff({sig:sg,width:112,label:sigText(sg)}),h('b','',pretty(k)+' major'),h('span','',pretty(m)+' minor'));
    b.addEventListener('click',()=>{const a=scale(low(k),MAJ),c=scale(low(m),MIN.natural);[...g.children].forEach((x,j)=>x.classList.toggle('on',j===i));
      read.innerHTML=`<b>${sigNames(sg)}</b>: ${pretty(k)} major (${a.slice(0,7).map(show).join(' ')}) and ${pretty(m)} minor (${c.slice(0,7).map(show).join(' ')}).`;
      play([...seq(a,.24).map((x,j)=>({...x,el:kb.keys[midi(a[j])],on:j?null:()=>kb.paint(marksOf(a))})),...seq(c,.24).map((x,j)=>({...x,t:x.t+2.4,el:kb.keys[midi(c[j])],on:j?null:()=>kb.paint(marksOf(c,'lh'))}))]);});g.append(b);});
  return labCard('All twelve key signatures',g,kb,read,h('p','hint sub','Sharps always arrive in the order F C G D A E B. Flats arrive in the opposite order: B E A D G C F.'));
},
inversions(){
  let q='major';const kb=keyboard({lo:60,hi:88,onKey(){}}),read=h('p','read','Tap any shape. The letter after the slash is the lowest note.'),tb=h('div');
  function draw(){const t=h('table','ref grid'),hd=h('tr');['','Root position','First inversion','Second inversion'].forEach(x=>hd.append(h('th','',x)));t.append(hd);
    SP12.forEach((_,pc)=>{const r=spell(pc,a=>chord(a,q)),c=chord(r,q),tr=h('tr');tr.append(h('th','',chName(r,q)));
      [0,1,2].forEach(k=>{const n=invert(c,k),td=h('td'),b=btn(`<b>${chName(r,q)}${k?'/'+show(n[0]):''}</b><span>${n.map(show).join(' ')}</span>`,'cellb',()=>{kb.paint(Object.fromEntries(n.map(x=>[midi(x),{c:show(x)===show(r)?'gold':'rh',t:show(x)}])));
        read.innerHTML=`<b>${chName(r,q)}${k?' over '+show(n[0]):''}</b>, ${['root position','first inversion','second inversion'][k]}: ${n.map(show).join(' ')}. The root is gold.`;play([...n.map((y,i)=>({t:i*.2,d:.24,m:[midi(y)]})),{t:.7,d:1,m:n.map(midi),g:.3,el:b}]);});td.append(b);tr.append(td);});t.append(tr);});
    const w=h('div','tblwrap');w.append(t);tb.replaceChildren(w);}
  draw();return labCard('Every major and minor triad in three shapes',choose('Kind',[['major','Major'],['minor','Minor']],q,v=>{q=v;stop();draw();}),kb,read,tb);
},
keychords(){
  let mn=false;const kb=keyboard({lo:48,hi:79,onKey(){}}),read=h('p','read','Tap a chord to hear it. Tap a key’s name to hear its whole family in order.'),tb=h('div');
  function draw(){const t=h('table','ref grid'),hd=h('tr'),keys=(mn?MINK:MAJK).map(x=>x+(mn?'m':''));['Key',...chordsIn(keys[0]).map(c=>c.r)].forEach(x=>hd.append(h('th','',x)));t.append(hd);
    keys.forEach(key=>{const cs=chordsIn(key),tr=h('tr'),th=h('th'),bs=[];
      const one=(c,t0,el)=>{const v=voice(c.ns);return{t:t0,d:.9,m:[midi(c.ns[0])-12,...v.map(midi)],g:.3,el,on:()=>{kb.paint(marksOf(v));read.innerHTML=`<b>${c.r} in ${keyLong(key)} = ${c.name}</b>: ${c.ns.map(show).join(' ')}.`;}};};
      th.append(btn(keyLong(key),'btn ghost sm',b=>play(cs.map((c,i)=>one(c,i*.95,bs[i])),{btn:b})));tr.append(th);
      cs.forEach(c=>{const td=h('td'),b=btn(`<b>${c.name}</b>`,'cellb',()=>play([one(c,0,b)]));bs.push(b);td.append(b);tr.append(td);});t.append(tr);});
    const w=h('div','tblwrap');w.append(t);tb.replaceChildren(w);}
  draw();return labCard('The chord family of every key',choose('Mode',[['maj','Major keys'],['min','Minor keys']],'maj',v=>{mn=v==='min';stop();draw();}),kb,read,tb);
},
cadences(){
  let mn=false,on=-1;const kb=keyboard({lo:53,hi:77,onKey(){}}),tb=h('div');
  const draw=()=>tb.replaceChildren(table(['Key','V7','goes to','Leading note','The 7th falls'],(mn?MINK:MAJK).map((k,i)=>{const key=k+(mn?'m':''),c=CAD(key).authentic,V=c.ch[2],I=c.ch[3],dom=chord(V.b,'dominant 7th'),t=shift(key);
    return{on:i===on,cells:[`<b>${keyLong(key)}</b>`,`<b>${V.name}</b> ${dom.map(show).join(' ')}`,`<b>${I.name}</b> ${chord(I.b,mn?'minor':'major').map(show).join(' ')}`,`${show(t('B3'))} → ${show(t('C4'))}`,`${show(t('F4'))} → ${show(t(mn?'Eb4':'E4'))}`],
      go:()=>{on=i;draw();play([V,I].map((x,j)=>({t:j*1.1,d:j?1.7:1.1,m:[midi(x.b),...x.v.map(midi)],g:.34,on:()=>kb.paint(Object.fromEntries(x.v.map(n=>[midi(n),{c:!j&&c.gold[2].includes(show(n))?'gold':'rh',t:show(n)}])))})));}};})));
  draw();return labCard('V7 going home, in every key',choose('Mode',[['maj','Major keys'],['min','Minor keys']],'maj',v=>{mn=v==='min';on=-1;stop();draw();}),kb,tb);
}};

/* ══ ear training: endless, no score kept ═════════════════ */
const ER=[];                                           // every ear trainer, so the checks can run them
function ear(title,hint,sets,make,lab=cap){
  ER.push({title,sets,make});
  const names=Object.keys(sets);let set=names[0],q=null,done=true,right=0,total=0;
  const o=h('div','opts'),fb=h('div'),tally=h('span','mt');fb.setAttribute('aria-live','polite');
  const again=btn('Hear it again','btn ghost',()=>{if(q)q.hear();});
  const next=btn('Play a sound','btn',()=>{stop();q=make(sets[set]);done=false;again.disabled=false;next.textContent='Next sound';fb.replaceChildren();[...o.children].forEach(b=>{b.disabled=false;b.className='opt';});q.hear();});
  const answer=(c,b)=>{if(done||!q)return;done=true;total++;const ok=c===q.ans;if(ok)right++;[...o.children].forEach(x=>{x.disabled=true;if(x.dataset.v===q.ans)x.classList.add('good');});if(!ok)b.classList.add('bad');
    tally.textContent=`${right} right out of ${total}`;fb.replaceChildren(h('div','fb '+(ok?'good':'bad'),(ok?'<b>Yes.</b> ':'<b>Not quite.</b> ')+q.why));if(q.view)fb.append(q.view());next.focus({preventScroll:true});};
  const build=()=>{o.replaceChildren(...sets[set].map(c=>{const b=h('button','opt',lab(c));b.type='button';b.dataset.v=c;b.disabled=true;b.addEventListener('click',()=>answer(c,b));return b;}));q=null;done=true;fb.replaceChildren();again.disabled=true;next.textContent='Play a sound';};
  const r=h('div','row');r.append(next,again,tally);r.style.marginTop='12px';build();
  const kids=[h('p','hint',hint)];if(names.length>1)kids.push(choose('Level',names.map(x=>[x,x]),set,v=>{set=v;stop();build();}));
  return labCard(title,...kids,r,o,fb);
}
const TRI4=['major','minor','diminished','augmented'];
const EAR={
interval(){return ear('Name the distance','You hear two notes one after the other, then together. The starting note changes every time.',
  {'Steps and thirds':['minor 2nd','major 2nd','minor 3rd','major 3rd'],'Fourth to octave':['perfect 4th','tritone','perfect 5th','octave'],'Sixths and sevenths':['minor 6th','major 6th','minor 7th','major 7th'],'All twelve':IV.map(x=>x[0])},
  c=>{const nm=pick(c),I=IV.find(x=>x[0]===nm),f=a=>[a,up(a,I[1],I[2])],[a,b]=f(spell(rnd(12),f));return{ans:nm,hear:()=>play([...seq([a,b],.6),...together([a,b],1.3,1.3)]),why:`${show(a)} up to ${show(b)} is a <b>${nm}</b>: ${I[2]} half step${I[2]>1?'s':''}.`,view:view([a,b],{hi:84,names:true})};});},
degree(){return ear('Which note of the scale?','First you hear a major scale going up, so your ear knows where home is. Then one note from it. Which number is it?',
  {'1, 3, 5 or 8':['1','3','5','8'],'1 to 5':['1','2','3','4','5'],'All eight':['1','2','3','4','5','6','7','8']},
  c=>{const k=pick(MAJK),n=scale(low(k),MAJ),d=+pick(c)-1;return{ans:String(d+1),hear:()=>play([...seq(n,.2),{t:2.1,d:1.4,m:[midi(n[d])],g:.26}]),why:`In ${pretty(k)} major, note ${d+1} is <b>${show(n[d])}</b>.`,view:()=>keyboard({lo:54,hi:81,still:true,marks:Object.fromEntries(n.map((x,i)=>[midi(x),{c:i===d?'gold':'rh',t:String(i+1)}]))})};});},
scale(){const P={major:MAJ,'natural minor':MIN.natural,'harmonic minor':MIN.harmonic,'melodic minor':MIN.melodic};
  return ear('Which scale?','One scale, going up. Listen to the 3rd note first, then to the last two steps.',
  {'Major or minor':['major','natural minor'],'Three minors':['natural minor','harmonic minor','melodic minor'],'All four':Object.keys(P)},
  c=>{const nm=pick(c),r=spell(rnd(12),a=>scale(a,P[nm])),n=scale(r,P[nm]);return{ans:nm,hear:()=>play(seq(n,.34)),why:`<b>${show(r)} ${nm}</b>: ${n.slice(0,7).map(show).join(' ')}. `+({major:'The 3rd is bright and the last step is a half step.','natural minor':'The 3rd is low, and the last step home is a whole step.','harmonic minor':'There is a wide gap before the 7th, then a half step home.','melodic minor':'A minor 3rd, but the top half sounds like a major scale.'})[nm],view:view(n,{hi:84,names:true})};});},
triad(){return ear('Which triad?','You hear the chord, then its notes one at a time.',{'Major or minor':['major','minor'],'All four':TRI4},
  c=>{const q=pick(c),n=chord(spell(rnd(12),a=>chord(a,q)),q);return{ans:q,hear:()=>play([...together(n,1.3),...seq(n,.3).map(x=>({...x,t:x.t+1.4}))]),why:`<b>${chName(n[0],q)}</b>: ${n.map(show).join(' ')}. ${SAY[q]}`,view:view(n,{names:true})};});},
invert(){const S=['root position','first inversion','second inversion'];
  return ear('Which note is at the bottom?','The same chord can sit three ways. Listen to the lowest note: is it the root, the 3rd or the 5th?',{all:S},
  c=>{const k=rnd(3),q=pick(['major','minor']),r=spell(rnd(12),a=>chord(a,q)),n=invert(chord(r,q),k);return{ans:S[k],hear:()=>play([...together(n,1.3),...seq(n,.32).map(x=>({...x,t:x.t+1.4}))]),why:`<b>${chName(r,q)}${k?'/'+show(n[0]):''}</b>: ${n.map(show).join(' ')}. The lowest note is the ${['root','3rd','5th'][k]}.`,view:view(n,{hi:88,names:true})};});},
colour(){return ear('Which colour?','You hear the chord, then its notes one at a time.',
  {'Three sevenths':['dominant 7th','major 7th','minor 7th'],'Plain or suspended':['major','sus4','sus2'],'Triad or seventh':['major','major 7th','dominant 7th'],'All seven':['major','sus4','sus2','dominant 7th','major 7th','minor 7th','6th']},
  c=>{const q=pick(c),n=chord(spell(rnd(12),a=>chord(a,q)),q);return{ans:q,hear:()=>play([...together(n,1.4),...seq(n,.3).map(x=>({...x,t:x.t+1.5}))]),why:`<b>${chName(n[0],q)}</b>: ${n.map(show).join(' ')}. ${SAY[q]}`,view:view(n,{hi:84,names:true})};});},
keychords(){return ear('Which chord of the key?','First you hear home, chord I. Then a second chord from the same key. Which one is it?',
  {'I, IV or V':['I','IV','V'],'I, IV, V or vi':['I','IV','V','vi'],'Six chords':['I','ii','iii','IV','V','vi']},
  c=>{const k=pick(MAJK),cs=chordsIn(k),want=pick(c),x=cs.find(y=>y.r===want),ch=(y,t)=>({t,d:1.1,m:[midi(y.ns[0])-12,...voice(y.ns).map(midi)],g:.32});return{ans:x.r,hear:()=>play([ch(cs[0],0),ch(x,1.4)]),why:`In ${pretty(k)} major, ${x.r} is <b>${x.name}</b>: ${x.ns.map(show).join(' ')}.`,view:view(voice(x.ns),{lo:55,hi:79,names:true})};},x=>x);},
cadence(){const T={authentic:'full stop',half:'comma',plagal:'amen',deceptive:'surprise'};
  return ear('How does it end?','Four chords in a key that changes every time. Is the ending a full stop, a comma, an Amen or a surprise?',{all:Object.values(T)},
  ()=>{const t=pick(Object.keys(T)),key=rnd(2)?pick(MAJK):pick(MINK)+'m',c=CAD(key)[t];return{ans:T[t],hear:()=>play(c.ch.map((x,i)=>({t:i*.85,d:i===3?1.6:.85,m:[midi(x.b),...x.v.map(midi)],g:.34}))),why:`In ${keyLong(key)}: ${c.ch.map(x=>x.name).join(' – ')}. ${c.say}`};});},
pattern(){return ear('Which left hand?','Two bars of one left-hand pattern, in a key that changes every time.',{all:Object.values(PATS).map(x=>x[0])},
  ()=>{const p=pick(Object.keys(PATS)),t=shift(pick(MAJK)),C=[['A2','C3','E3','A3'],['F2','A2','C3','F3']].map(x=>x.map(t));return{ans:PATS[p][0],hear:()=>{const sp=60/96/4;play(C.flatMap((ns,bar)=>PATS[p][1].map(([t0,d,ix])=>({t:(bar*16+t0)*sp,d:d*sp,m:ix.map(i=>midi(ns[i])),g:.26}))));},why:`<b>${PATS[p][0]}.</b> ${PATS[p][2]}`};});}
};

/* ══ more things to touch ════════════════════════════════ */
const TUNES={twinkle:['Twinkle, Twinkle',[[1,4],[1,4],[5,4],[5,4],[6,4],[6,4],[5,8],[4,4],[4,4],[3,4],[3,4],[2,4],[2,4],[1,8]]],
  jacques:['Frère Jacques (Kìa con bướm vàng)',[[1,4],[2,4],[3,4],[1,4],[1,4],[2,4],[3,4],[1,4],[3,4],[4,4],[5,8],[3,4],[4,4],[5,8]]],
  ode:['Ode to Joy',[[3,4],[3,4],[4,4],[5,4],[5,4],[4,4],[3,4],[2,4],[1,4],[1,4],[2,4],[3,4],[3,6],[2,2],[2,8]]],
  mary:['Mary Had a Little Lamb',[[3,4],[2,4],[1,4],[2,4],[3,4],[3,4],[3,8],[2,4],[2,4],[2,8],[3,4],[5,4],[5,8]]]};
function tuneLab(withMode){
  let tn='twinkle',key=withMode?'Am':'C';const kb=keyboard({lo:54,hi:81,onKey(){}}),row=h('div','degs'),read=h('p','read');
  const mn=()=>/m$/.test(key),sc=()=>scale(low(key.replace(/m$/,'')),mn()?MIN.natural:MAJ);
  const go=b=>{const n=sc(),sp=60/bpm()/4;let t=0;play(TUNES[tn][1].map(([d,len],i)=>{const o={t:t*sp,d:len*sp,m:[midi(n[d-1])],g:.24,el:[kb.keys[midi(n[d-1])],row.children[i]]};t+=len;return o;}),{btn:b});};
  function draw(){const n=sc();kb.paint(Object.fromEntries(n.slice(0,7).map((x,i)=>[midi(x),{c:i?'rh':'lh',t:show(x),f:i+1}])));
    row.replaceChildren(...TUNES[tn][1].map(([d])=>h('span','deg',`<b>${d}</b><span>${show(n[d-1])}</span>`)));
    read.innerHTML=`<b>${TUNES[tn][0]} in ${keyLong(key)}.</b> The numbers are the notes of the scale, counted from home. They stay the same in every key, and only the letters under them change.`+(mn()?' In a minor key, notes 3 and 6 sit a half step lower than in the major, and the same tune turns sad.':'');}
  const a=choose('Tune',Object.entries(TUNES).map(([k,v])=>[k,v[0]]),tn,v=>{tn=v;stop();draw();go(null);});
  const kp=keyPick(key,v=>{key=v;stop();draw();go(null);},withMode);
  const r=h('div','row');r.append(btn('Hear it','btn',go));r.style.marginTop='12px';draw();
  return labCard(withMode?'Turn a happy tune minor':'One tune, twelve keys',a,kp,row,kb,read,r);
}
Object.assign(LAB,{
tune(){return tuneLab(false);},
tuneMinor(){return tuneLab(true);},
parallel(){
  let pc=0;const kb=keyboard({lo:60,hi:84,onKey(){}}),rows=[h('div','degs'),h('div','degs')],read=h('p','read');
  const get=()=>{const r=spell(pc,a=>[...scale(a,MAJ),...scale(a,MIN.natural)]);return[scale(r,MAJ),scale(r,MIN.natural)];};
  const go=(w,b)=>{const S=get(),n=S[w];kb.paint(Object.fromEntries(n.map((x,i)=>[midi(x),{c:S[0][i]!==S[1][i]?'gold':'rh',t:show(x)}])));play(seq(n,.34).map((x,i)=>({...x,el:[kb.keys[midi(n[i])],rows[w].children[i+1]]})),{btn:b});};
  function draw(){const S=get(),df=[2,5,6];S.forEach((n,w)=>rows[w].replaceChildren(h('span','deg lab',w?'minor':'major'),...n.map((x,i)=>h('span','deg'+(S[0][i]!==S[1][i]?' g':''),`<b>${i%7+1}</b><span>${show(x)}</span>`))));
    kb.paint(marksOf(S[0]));read.innerHTML=`<b>${show(S[0][0])} major and ${show(S[0][0])} minor</b> share a home note, and are called parallel keys. Three notes drop a half step: ${df.map(i=>`${show(S[0][i])} → ${show(S[1][i])}`).join(', ')}. Those are the 3rd, 6th and 7th.`;}
  const c=choose('Home',N12,pc,v=>{pc=+v;stop();draw();});
  const r=h('div','row');r.append(btn('Hear the major','btn',b=>go(0,b)),btn('Hear the minor','btn',b=>go(1,b)),btn('Both home chords','btn ghost',b=>{const S=get(),A=[S[0][0],S[0][2],S[0][4]],B=[S[1][0],S[1][2],S[1][4]];play([...together(A,1.3),...together(B,1.6,1.4)],{btn:b});}));r.style.marginTop='12px';draw();
  return labCard('Major and minor from the same note',c,...rows,kb,read,r);
},
smooth(){
  let key='C',near=true;const kb=keyboard({lo:55,hi:88,onKey(){}}),lab=h('div','steps'),read=h('p','read'),NUM=['I','vi','IV','V','I'];
  const chs=nr=>{const cs=chordsIn(key);let prev=null;return NUM.map(r=>{const c=cs.find(x=>x.r===r),up8=c.ns.map(n=>up(n,7,12)),v=nr?(prev?lead(prev,c.ns):voice(c.ns)):up8;prev=v;return{c,v};});};
  const travel=vs=>vs.slice(1).reduce((a,x,i)=>a+x.v.reduce((s2,n,j)=>s2+Math.abs(midi(n)-midi(vs[i].v[j])),0),0);
  const paint=(vs,i)=>{kb.paint(marksOf(vs[i].v));lab.innerHTML=vs.map((x,j)=>j===i?`<b>${slash(x)}</b>`:`<i>${slash(x)}</i>`).join(' <i>→</i> ');};
  const go=b=>{const vs=chs(near),bt=60/bpm()*2;play(vs.map((x,i)=>({t:i*bt,d:bt*.95,m:[midi(x.c.ns[0])-12,...x.v.map(midi)],g:.32,on:()=>paint(vs,i)})),{btn:b});};
  function draw(){paint(chs(near),0);read.innerHTML=`<b>I – vi – IV – V – I in ${pretty(key)} major.</b> In root position every time, your three fingers travel <b>${travel(chs(false))} keys</b> in total. Taking the nearest shape, they travel <b>${travel(chs(true))}</b>. The chords are the same and so is the bass. Only the shapes changed.`;}
  const a=choose('Key',K12,key,v=>{key=v;stop();draw();go(null);}),s2=choose('Right hand',[['near','Nearest shape'],['root','Root position every time']],'near',v=>{near=v==='near';stop();draw();go(null);});
  const r=h('div','row');r.append(btn('Hear it','btn',go));r.style.marginTop='12px';lab.style.margin='14px 0 8px';draw();
  return labCard('Why inversions make playing easier',a,s2,lab,kb,read,r);
},
sevenths(){
  let key='C';const wrap=h('div','fnrow'),kb=keyboard({lo:48,hi:84,onKey(){}}),read=h('p','read');
  const Q=['major 7th','minor 7th','minor 7th','major 7th','dominant 7th','minor 7th','half-diminished'],R=['Imaj7','ii7','iii7','IVmaj7','V7','vi7','viiø7'],F=['home','away','home','away','pull','home','pull'];
  const cs=()=>{const sc=scale(key+'3',MAJ);return Q.map((q,i)=>({r:R[i],q,ns:chord(sc[i],q),name:chName(sc[i],q)}));};
  const one=(i,t=0)=>{const c=cs()[i];return{t,d:1.1,m:c.ns.map(midi),g:.32,el:wrap.children[i],on:()=>sel(i)};};
  function sel(i){const c=cs()[i];kb.paint(marksOf(c.ns));read.innerHTML=`<b>${c.r} in ${pretty(key)} major = ${c.name}</b>: ${c.ns.map(show).join(' ')}. ${SAY[c.q]}`+(i===4?' It is the only dominant 7th in the whole key, which is why it points home so clearly.':'');}
  function draw(){wrap.replaceChildren(...cs().map((c,i)=>btn(`<b>${c.r}</b><span>${c.name}</span>`,'fn '+F[i],()=>play([one(i)]))));sel(0);}
  const a=choose('Key',K12,key,v=>{key=v;stop();draw();});
  const r=h('div','row');r.append(btn('Play all seven','btn',b=>play(R.map((_,i)=>one(i,i*1.15)),{btn:b})));r.style.marginTop='12px';a.style.marginBottom='14px';draw();
  return labCard('The seventh chords that live in a key',h('p','hint','Stack four notes of the scale, every other one. You get four kinds of seventh chord without leaving the key.'),a,wrap,kb,read,r);
},
finder(){
  const sel=new Set(),read=h('p','read'),ORD_Q=['major','minor','dominant 7th','major 7th','minor 7th','diminished','augmented','sus4','sus2','6th','half-diminished','add9'];
  const kb=keyboard({lo:48,hi:84,onKey(m){play([{t:0,d:.5,m:[m]}]);sel.has(m)?sel.delete(m):sel.add(m);draw();}});
  function names(ms){const lo_=Math.min(...ms)%12,pcs=[...new Set(ms.map(m=>m%12))],out=[];
    for(const r of pcs)for(const q of ORD_Q){const iv=CH[q][1].map(x=>(r+x[1])%12);if(iv.length!==pcs.length||!iv.every(p=>pcs.includes(p)))continue;
      const root=spell(r,a=>chord(a,q)),ns=chord(root,q);out.push({name:chName(root,q)+(lo_===r?'':'/'+show(ns.find(n=>midi(n)%12===lo_))),q,ns,home:lo_===r});}
    return out.sort((a,b)=>b.home-a.home||ORD_Q.indexOf(a.q)-ORD_Q.indexOf(b.q));}
  function draw(){const ms=[...sel].sort((a,b)=>a-b),nm=ms.length>2?names(ms):[],lab=m=>{const n=nm[0]&&nm[0].ns.find(x=>midi(x)%12===m%12);return n?show(n):SH[m%12];};
    kb.paint(Object.fromEntries(ms.map(m=>[m,{c:nm[0]&&show(nm[0].ns[0])===lab(m)?'gold':'rh',t:lab(m)}])));
    if(!ms.length)read.innerHTML='Tap two, three or four keys. Tap a key again to take it away.';
    else if(ms.length===1)read.innerHTML=`<b>${keyName(ms[0])}</b>. Add another note.`;
    else if(ms.length===2){const d=ms[1]-ms[0],I=IV.find(x=>x[2]===d);read.innerHTML=I?`<b>${cap(I[0])}</b>: ${d} half step${d>1?'s':''}. Add a third note to make a chord.`:`${d} half steps: more than an octave. Add a third note to make a chord.`;}
    else read.innerHTML=nm.length?`<b>${nm[0].name}</b>, ${/^a/.test(nm[0].q)?'an':'a'} ${nm[0].q} chord${nm[0].home?'':' with '+lab(ms[0])+' at the bottom'}. The root is gold.`+(nm[1]?` The same notes can also be read as ${nm.slice(1).map(x=>x.name).join(' or ')}; the bass note and the key decide which.`:'')
      :'No common chord has exactly these notes. Try three or four notes, each a third above the last.';}
  const preset=(t,ns)=>btn(t,'btn ghost',()=>{sel.clear();ns.forEach(n=>sel.add(midi(n)));draw();play(together(ns,1.4));});
  const r=h('div','row');r.append(btn('Hear it','btn',b=>{if(sel.size)play([{t:0,d:1.5,m:[...sel],g:.3}],{btn:b});}),btn('Clear','btn ghost',()=>{sel.clear();draw();}));r.style.marginTop='12px';
  const p=h('div','row');p.append(h('span','lb','Try'),preset('Interstellar, bar 81',['F3','A3','C4','E4']),preset('Ye Qu gently, bar 21',['B3','D4','G4']),preset('Tron Legacy, bar 11',['D4','G4','A4']),preset('Legacy Drive, bar 30',['A3','C#4','E4','G4']));
  draw();return labCard('Name any chord',h('p','hint','Collect the notes of a bar from your sheet music, tap them here, and read off the chord.'),kb,read,r,p);
}});
