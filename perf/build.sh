#!/bin/bash
# fuente comentada → versión publicada (dist) → copia local de pruebas (site)
S="$(cd "$(dirname "$0")/.." && pwd)"   # raíz del repositorio
cd "$S" && mkdir -p dist && node perf/dist.js rodilla-discoide.html dist/rodilla-discoide.html && S="$S" python3 - <<'PY'
import os; S=os.environ['S']
s=open(S+'/dist/rodilla-discoide.html',encoding='utf-8').read()
s=s.replace('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js','vendor/three-r128.min.js').replace('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js','vendor/OrbitControls-r128.js')
open(S+'/site/index.html','w',encoding='utf-8').write('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*,*::before,*::after{box-sizing:border-box}body{margin:0}[hidden]{display:none!important}</style></head><body>\n'+s+'</body></html>')
PY
