#!/usr/bin/env python3
"""V27.46 · inyecta el módulo común de Vincular Business (vb_comercio.js) con la configuración de esta demo (vb_comercio_cfg.js)
al final del index.html: pie fiscal + Data Fiscal, botón de arrepentimiento, aviso de transferencias por voz y vender fraccionado.
Idempotente. Uso: python3 vb_comercio.py index.html"""
import sys,os
H=os.path.dirname(os.path.abspath(__file__))
p=sys.argv[1];s=open(p,encoding='utf8').read()
js=open(os.path.join(H,'vb_comercio_cfg.js'),encoding='utf8').read()+'\n'+open(os.path.join(H,'vb_comercio.js'),encoding='utf8').read()
js=js.replace('</script','<\\/script')
# V27.47 · sin control de edad ni horario de alcohol en las demos (solo AlmacenRAVE lo usa). Para mantenerlo: VB_EDAD=1
if os.environ.get('VB_EDAD')!='1':
    for x,y in (('enabled:!window.RAVE_NORESTR','enabled:false&&!window.RAVE_NORESTR'),('if(window.RAVE_NORESTR){','if(true||window.RAVE_NORESTR){'),('window.RAVE_NORESTR||!window.RAVE_ALC','true||window.RAVE_NORESTR||!window.RAVE_ALC')):
        if y not in s: s=s.replace(x,y)
a='<script id="vb-comercio">'
while a in s:
    i=s.find(a);j=s.find('</script>',i)+9;s=s[:i]+s[j:]
i=s.rfind('</body>');assert i>0
s=s[:i]+a+js+'</script>\n'+s[i:]
open(p,'w',encoding='utf8').write(s);print('vb_comercio ok',len(s))
