import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, OUT, SINGLE, BASE as _BASE, SAMPLE, launch_args
import base64,re
r=lambda p:open(os.path.join(ROOT,p),encoding='utf-8').read()
html=r('index.html')
# l'HTML únic porta els scripts en línia: el CSP de la web (script-src 'self') no hi té sentit
html=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n?','',html)
logo=""
css=r('css/app.css')
html=html.replace('<link rel="stylesheet" href="css/app.css">','<style>'+css+'</style>')
html=re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?','',html)
js=''.join('<script>'+r(f'js/{n}.js').replace('</script','<\\/script')+'</script>\n' for n in ['figs-core','figs-a','figs-b','figs-c','sims','formules','gen','diag','veu','audio','correu'])
app=r("js/app.js")
data='<script>window.MANUAL_DATA='+r('data/manual.json').replace('</','<\\/')+';</script>\n'
body=data+js+'<script>'+app+'</script>'
html=re.sub(r'<script src="js/figs-core.js"></script>.*?<script src="js/app.js"></script>',lambda m:body,html,flags=re.S)
open(SINGLE,'w',encoding='utf-8').write(html)
print(len(html))
