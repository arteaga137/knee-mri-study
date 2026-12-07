# Crea knee_real.json (huesos ya suavizados) y knee_lod.json (versión ligera para verse enseguida).
# La versión ligera se obtiene con simplificación cuádrica (colapsa aristas donde menos cambia la forma);
# el AO de cada vértice nuevo se copia del vértice original más cercano.
import json, sys, base64, gzip, numpy as np, fast_simplification
from scipy.spatial import cKDTree
src, keep = sys.argv[1], float(sys.argv[2])
J = json.load(open(src)); S = json.load(open('perf/smoothed.json'))
order = ['tibia', 'cart_tibia', 'perone', 'femur', 'cart_femur', 'rotula', 'cart_rotula']
for k, v in zip(order, S): assert len(J['meshes'][k]['v']) == len(v); J['meshes'][k]['v'] = v
J['smoothed'] = 1
full = json.dumps(J, separators=(',', ':')); open('site/knee_real.json', 'w').write(full)
L = {k: v for k, v in J.items() if k != 'meshes'}; L['lod'] = 1; L['meshes'] = {}
for k, m in J['meshes'].items():
    P = np.array(m['v'], float).reshape(-1, 3); F = np.array(m['f']).reshape(-1, 3)
    P2, F2 = fast_simplification.simplify(P.astype(np.float32), F.astype(np.int32), target_reduction=1 - keep, agg=6)
    d = {'v': np.round(P2).astype(int).ravel().tolist(), 'f': F2.astype(int).ravel().tolist()}
    if 'ao' in m:
        ao = np.frombuffer(base64.b64decode(m['ao']), np.uint8); _, idx = cKDTree(P).query(P2)
        d['ao'] = base64.b64encode(ao[idx].tobytes()).decode()
    L['meshes'][k] = d
    print(k, len(F), '→', len(F2))
lod = json.dumps(L, separators=(',', ':')); open('site/knee_lod.json', 'w').write(lod)
gz = lambda s: len(gzip.compress(s.encode(), 6))
print('completo %.0f KB gz | ligero %.0f KB gz (pts+men %.0f KB gz)' % (gz(full)/1024, gz(lod)/1024, gz(json.dumps({k: v for k, v in J.items() if k != 'meshes'}))/1024))
