import json,re
from pathlib import Path
D=Path('spec');P=json.loads((D/'passages.json').read_text())
trans=str.maketrans({'z':'2','Z':'2','g':'9','q':'9','B':'8','b':'6','S':'5','s':'5','O':'0','o':'0','I':'1','l':'1','L':'1','G':'9','Q':'9','i':'1'})
pat=re.compile(r"(?:t['’]?urn|tuurn|tuirn|turning|tuming|tum|iurn|ium|lurn|hurn|furn|tumn|turm|turr|tuin|lurm|tumm|tuun|tuurn|tuirn|tuum|hurm|turming)\s*(?:now\s*)?(?:to|tu|lo|t0|l0|t>|t\)|1o)\s*([0-9zZgqBbSsOoIil]{1,4})",re.I)
E=[]
for k,p in P.items():
 text=p['text'];norm=re.sub(r'\s+',' ',text)
 for m in pat.finditer(norm):
  token=m.group(1);number=token.translate(trans);target=int(number)
  status='ocr-draft'
  if target==0:continue
  if target>440:
   # Letters beginning the next word may be fused to the reference by OCR.
   if len(token)==4 and token[-1].isalpha() and 1<=int(number[:3])<=440:
    target=int(number[:3]);status='ocr-boundary-repair'
   else:status='unresolved-digit'
  E.append({'source':int(k),'target':target,'type':'explicit','status':status,'raw':m.group(0),'context':norm[max(0,m.start()-120):m.end()+60],'pdf_page':p['pdf_page']})
# These lines use an unusually damaged 'turn' or 'to'. Kept as OCR repairs pending page checks.
repairs={6:[298],13:[350],25:[107],38:[215],39:[370,317],45:[143],67:[111],104:[318],154:[311],173:[],201:[326],238:[71],248:[143],274:[],277:[],293:[369],300:[327],323:[60],328:[237],336:[372],338:[362],345:[408],347:[362],353:[40],357:[388],378:[119],389:[362,347],395:[226],404:[65],413:[217]}
for source,targets in repairs.items():
 for t in targets:
  if not any(e['source']==source and e['target']==t for e in E):
   E.append({'source':source,'target':t,'type':'explicit','status':'ocr-repair-needs-review','raw':'OCR variant repair','context':'Recovered from the passage OCR; requires visual digit check.','pdf_page':P[str(source)]['pdf_page']})
# Remove invalid matches superseded by a targeted repair.
E=[e for e in E if not(e['status']=='unresolved-digit' and e['source'] in repairs)]
seen=set();dedup=[]
for e in E:
 key=(e['source'],e['target'])
 if key not in seen:dedup.append(e);seen.add(key)
E=sorted(dedup,key=lambda e:(e['source'],e['target']))
(D/'edges.json').write_text(json.dumps(E,ensure_ascii=False,indent=2))
print('Links',len(E),'invalid',[(e['source'],e['raw'],e['target']) for e in E if not 1<=e['target']<=440])
print('No links:',[int(n) for n in P if not any(e['source']==int(n) for e in E)])
