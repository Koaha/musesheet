import json,sys,os
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
import data
r=lambda f:open(os.path.join(D,f),encoding='utf-8').read()
j=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
ex='{\n'+',\n'.join(f'{k}:{j(v)}' for k,v in data.excerpts().items())+'}'
js='\n\n'.join(r(f).rstrip() for f in('core.js','labs.js','more.js','app.js')).replace('__GY__','40').replace('__FY__','36')
t=r('template.html').replace('__EXCERPTS__',ex).replace('__GLYPHS__',j(data.glyphs())).replace('__SCRIPT__',js)
p=os.path.join(D,'..','theory.html'); open(p,'w',encoding='utf-8').write(t); print(len(t))
