"""Genera las páginas finales en dist/: cada .html lleva dentro los estilos y scripts compartidos,
así funciona aunque se abra suelto. config.js se queda aparte para poder editarlo."""
import os, re, shutil
SRC=os.path.join(os.path.dirname(__file__),'src'); DST=os.path.join(os.path.dirname(__file__),'dist')
os.makedirs(DST,exist_ok=True)
read=lambda f:open(os.path.join(SRC,f),encoding='utf-8').read()
for page in ['index.html','golpe.html']:
    s=read(page)
    s=s.replace('<link rel="stylesheet" href="hackeos.css">','<style>\n'+read('hackeos.css')+'</style>')
    for js in (['hackeos.js','cuenta.js','demo.js'] if page=='index.html' else ['hackeos.js','cuenta.js','figura.js','escena.js','chara2_data.js','chara2.js']):
        tag=f'<script src="{js}"></script>'
        assert tag in s,(page,js)
        s=s.replace(tag,'<script>\n'+read(js)+'</script>')
    s=s.replace('<script src="config.js"></script>','<!-- config.js es opcional: con Supabase configurado activa el ranking y las cuentas reales -->\n<script src="config.js"></script>')
    open(os.path.join(DST,page),'w',encoding='utf-8').write(s)
shutil.copy(os.path.join(SRC,'config.js'),DST)
print('ok')
