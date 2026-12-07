import base64,re
r=lambda p:open(p,encoding='utf-8').read()
html=r('index.html')
logo=""
css=r('css/app.css')
html=html.replace('<link rel="stylesheet" href="css/app.css">','<style>'+css+'</style>')
html=re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?','',html)
js=''.join('<script>'+r(f'js/{n}.js').replace('</script','<\\/script')+'</script>\n' for n in ['figs-core','figs-a','figs-b','figs-c','sims','formules'])
app=r("js/app.js")
data='<script>window.MANUAL_DATA='+r('data/manual.json').replace('</','<\\/')+';</script>\n'
body=data+js+'<script>'+app+'</script>'
html=re.sub(r'<script src="js/figs-core.js"></script>.*?<script src="js/app.js"></script>',lambda m:body,html,flags=re.S)
open('/home/claude/out/Compendi-Enginyeria-Termica.html','w',encoding='utf-8').write(html)
print(len(html))
