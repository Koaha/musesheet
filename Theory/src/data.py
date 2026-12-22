"""Cut excerpts out of the practice pages and pull clef outlines, as JS constants."""
import re,json
import os
HERE=os.path.dirname(os.path.abspath(__file__))
R=os.path.join(HERE,'..','..')+'/'
FLAT='C D♭ D E♭ E F G♭ G A♭ A B♭ B'.split(); SHARP='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split()
DM='C C♯ D E♭ E F F♯ G G♯ A B♭ B'.split()
# id: page, 32nds per bar, from, to, bpm, beats per bar, names, title, chords[(bar, offset32, label, numeral)]
X={
'wukong':('Wukong/wukong-white-keys.html',32,1,2,70,4,SHARP,'Wukong',[]),
'mojitoRun':('Mojito/mojito.html',32,44,45,115,4,DM,'Mojito',[]),
'interWaltz':('Interstellar/interstellar.html',24,5,10,100,3,SHARP,'Interstellar',[]),
'celestial':('Wukong/celestial-symphony-solo.html',32,26,33,100,4,SHARP,'Celestial Symphony',[(26,0,'Dm','ii'),(28,0,'G','V'),(30,0,'G7','V7'),(32,0,'C','I')]),
'yequ':('Ye Qu/ye-qu.html',32,9,12,86,4,FLAT,'Ye Qu',[(9,0,'Fm','i'),(10,0,'Fm7','i7'),(11,0,'D♭maj7','VI'),(11,16,'A♭/C','III'),(12,0,'B♭m7','iv'),(12,16,'C','V')]),
'mojitoLead':('Mojito/mojito.html',32,9,11,115,4,SHARP,'Mojito',[(9,16,'E','V'),(10,0,'Dm','iv'),(10,16,'E','V'),(11,0,'Am','i')]),
'drive':('Hitman Legacy/legacy-drive.html',32,1,4,132,4,DM,'Legacy Drive',[(1,0,'Dm','i'),(2,0,'B♭','VI'),(3,0,'F','III'),(4,0,'Am','v')]),
'driveEnd':('Hitman Legacy/legacy-drive.html',32,29,32,132,4,DM,'Legacy Drive',[(29,0,'B♭','VI'),(30,0,'A7','V7'),(31,0,'Dm','i')]),
'tronInv':('Tron Legacy/tron-legacy.html',32,1,10,105,4,DM,'Tron Legacy',[(1,0,'Gm','i'),(3,0,'Dm/F','v'),(5,0,'Cm/E♭','iv'),(7,0,'Cm','iv'),(9,0,'Gm/B♭','i')]),
'tronSus':('Tron Legacy/tron-legacy.html',32,11,14,105,4,DM,'Tron Legacy',[(11,0,'Dsus4',''),(13,0,'D','V')]),
'gentle':('Ye Qu/ye-qu-gentle.html',16,18,24,65,2,'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(),'Ye Qu, gently',[(18,0,'Em','i'),(19,0,'D','VII'),(20,0,'C','VI'),(21,0,'G/B','III'),(22,0,'Am','iv'),(23,0,'B','V'),(24,0,'Em','i')]),
'interArp':('Interstellar/interstellar.html',24,81,88,100,3,SHARP,'Interstellar',[(81,0,'Fmaj7','VI'),(83,0,'G6','VII'),(85,0,'Am','i'),(87,0,'G6','VII')]),
}
def full(p): return json.loads(re.search(r'^const FULL=(\[.*?\]);?\s*$',open(R+p).read(),re.M).group(1))
def excerpts():
    o={}
    for k,(p,u,a,b,bpm,beats,nm,t,ch) in X.items():
        s=(a-1)*u; e=b*u
        # Ye Qu counts its pickup as bar 0 on the page
        shown=a-1 if p=='Ye Qu/ye-qu.html' else a
        ev=[[x[0]-s,min(x[1],e-x[0]),*x[2:]] for x in full(p) if s<=x[0]<e]
        o[k]=dict(t=t,href='../'+p.replace(' ','%20'),first=shown,n=b-a+1,u=u,beats=beats,bpm=bpm,names=nm,ch=[[(c[0]-a)*u+c[1],c[2],c[3]] for c in ch],ev=ev)
    return o
def glyphs():
    # the outlines are kept in glyphs.json, so the font is only needed to regenerate them
    cache=os.path.join(HERE,'glyphs.json')
    if os.path.exists(cache): return json.load(open(cache,encoding='utf-8'))
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    f=TTFont("/Applications/Android Studio.app/Contents/plugins/design-tools/resources/layoutlib/data/fonts/NotoSansSymbols-Regular-Subsetted.ttf")
    gs=f.getGlyphSet(); cm=f.getBestCmap(); o={}
    for k,u in dict(g=0x1D11E,f=0x1D122,b='♭',n='♮',s='♯').items():
        u=ord(u) if isinstance(u,str) else u
        pen=SVGPathPen(gs,ntos=lambda v:('%.0f'%v)); gs[cm[u]].draw(TransformPen(pen,(1,0,0,-1,0,0)))
        from fontTools.pens.boundsPen import BoundsPen
        bp=BoundsPen(gs); gs[cm[u]].draw(bp); x0,y0,x1,y1=bp.bounds
        o[k]=dict(d=pen.getCommands(),x=round(x0),y=round(-y1),w=round(x1-x0),h=round(y1-y0))
    return o
if __name__=='__main__':
    x=excerpts(); print({k:len(v['ev']) for k,v in x.items()}); print({k:{a:b for a,b in v.items() if a!='d'} for k,v in glyphs().items()}); print(len(json.dumps(x)))
