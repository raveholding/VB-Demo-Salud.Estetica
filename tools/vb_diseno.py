#!/usr/bin/env python3
"""V27.50 demos · agrega al final de index.html el rediseño de pantallas de Almacén RAVE (Inventario, Caja, Mermas, orden en celular,
secciones plegables, diseño profesional en computadora). Uso: python3 tools/vb_diseno.py index.html  (se puede repetir: reemplaza el bloque)."""
import sys,os,re
p=sys.argv[1];s=open(p,encoding='utf8').read()
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'vb_diseno.js'),encoding='utf8').read()
# p38 (historial de precios) depende del módulo de gestión de precios: sólo si la demo lo trae
if 'function giHistHTML' not in s: js=re.sub(r'/\* >>> p38-precios-secciones\.js \*/.*?(?=/\* >>> secciones)','',js,flags=re.S)
# p33 (Inventario) y p35 (Mermas) dependen de esos módulos: sólo si el sistema los trae
if 'invSortL' not in s: js=re.sub(r'/\* >>> p33-inventario\.js \*/.*?(?=/\* >>> p34)','',js,flags=re.S)
if 'A.padj' not in s: js=re.sub(r'/\* >>> p35-mermas\.js \*/.*?(?=/\* >>> p36)','',js,flags=re.S)
# bases con otro enrutador (taller de SebaChavez): la pantalla se pinta con renderView() y se llama VIEW
if 'function showPanel' not in s and 'function renderView' in s: js=js.replace('showPanel','renderView').replace('curScreen','VIEW')
# p31 (Vender con fotos): sólo si el sistema no lo trae ya y tiene la grilla de Vender
if 'function posV3After' in re.sub(r'<script id="vb-diseno">.*?</script>','',s,flags=re.S) or 'function posGrid' not in s: js=re.sub(r'/\* >>> p31-posv3\.js \*/.*?(?=/\* >>> p41)','',js,flags=re.S)
s=re.sub(r'<script id="vb-diseno">.*?</script>\n?','',s,flags=re.S)
i=s.rfind('</body>');s=s[:i]+'<script id="vb-diseno">'+js.replace('</script','<\\/script')+'</script>\n'+s[i:]
open(p,'w',encoding='utf8').write(s);print('diseño ok',p)
