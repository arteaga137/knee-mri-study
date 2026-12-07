# Proyección ortogonal en planta (vista desde arriba) del modelo 3D.
# Cada malla se proyecta triángulo a triángulo sobre el plano horizontal y se unen todos: el contorno de esa unión es la silueta exacta.
import json, numpy as np, pickle
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union

def load(nm): return json.load(open(f'plan/{nm}.json'))
def pick(L, type=None, n=None, col=None):
    return [m for m in L if (type is None or m['type']==type) and (n is None or m['n']==n) and (col is None or m['col']==col)]
def tris(m, ymin=None):
    P=np.array(m['P']).reshape(-1,3); I=np.array(m['I']).reshape(-1,3) if m['I'] else np.arange(len(P)).reshape(-1,3)
    T=P[I]
    if ymin is not None: T=T[T[:,:,1].mean(1)>ymin]
    return T
def sil(m, ymin=None):
    # planta: X de la hoja = −x (así lo externo queda a la derecha, como una rodilla derecha vista desde arriba); Y de la hoja = z (delante arriba)
    polys=[]
    for t in tris(m, ymin):
        p=Polygon([(-t[0,0],t[0,2]),(-t[1,0],t[1,2]),(-t[2,0],t[2,2])])
        if p.area>1e-4: polys.append(p)
    return unary_union(polys).buffer(0.15).buffer(-0.15)   # cierra rendijas numéricas de 0,15 mm
def cen(m):
    P=np.array(m['P']).reshape(-1,3); c=P.mean(0); return (-c[0], c[2], c[1])
def tube_line(m, ring):
    P=np.array(m['P']).reshape(-1,3); c=P.reshape(-1,ring,3).mean(1); return LineString([(-q[0],q[2]) for q in c])

A=load('antes'); M=load('pop'); D=load('despues'); G={}
tib=pick(A,'Buffer',12002)[0]; G['tibia']=sil(tib, ymin=-9); G['cart']=sil(pick(A,'Buffer',3506)[0]); G['perone']=sil(pick(A,'Buffer',2502)[0], ymin=-22)
G['med']=sil(pick(A,'Buffer',3358)[0])
G['lat_antes']=sil(pick(A,'Buffer',8114)[0]); G['lat_limpio']=sil(pick(M,'Buffer',2874)[0]); G['lat_despues']=sil(pick(D,'Buffer',2874)[0])
G['cap_antes']=tube_line(pick(A,'Tube',1089)[0], 9)
G['hend']=[sil(m) for m in pick(D,'Buffer',36)]; G['hend_limpio']=[sil(m) for m in pick(M,'Buffer',36)]
G['pop']=sil(pick(M,'Tube',615)[0])
G['nudos']=[cen(m) for m in pick(D,'Sphere',63,'1246cd')]
G['anclajes']=[cen(m) for m in pick(D,'Cylinder',52,'cdc1a0')]
G['lazos']=[sil(m) for m in pick(D,'Torus',261)]
G['hilos']=[sil(m) for m in pick(D,'Tube',175)]
pickle.dump(G, open('plan/G.pkl','wb'))
for k in ('tibia','cart','med','lat_antes','lat_limpio','lat_despues','pop'):
    g=G[k]; b=g.bounds; print(k, g.geom_type, 'área %.0f mm²'%g.area, 'ancho %.1f  largo %.1f'%(b[2]-b[0], b[3]-b[1]), 'huecos', sum(len(p.interiors) for p in (g.geoms if g.geom_type=='MultiPolygon' else [g])))
print('desinserción (longitud) %.1f mm'%G['cap_antes'].length)
print('nudos', [(round(x,1),round(y,1)) for x,y,_ in G['nudos']]); print('anclajes', [(round(x,1),round(y,1)) for x,y,_ in G['anclajes']])
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fig,ax=plt.subplots(1,2,figsize=(14,7))
def dr(a,g,**k):
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type=='Polygon':
            a.plot(*p.exterior.xy,**k); [a.plot(*i.xy,**k) for i in p.interiors]
        else: a.plot(*p.xy,**k)
for a,lat in ((ax[0],'lat_antes'),(ax[1],'lat_despues')):
    dr(a,G['tibia'],color='k',lw=1.2); dr(a,G['cart'],color='gray',lw=.6); dr(a,G['med'],color='b',lw=1); dr(a,G[lat],color='r',lw=1.4); dr(a,G['pop'],color='orange',lw=.8); dr(a,G['perone'],color='k',lw=.5,ls='--'); a.set_aspect('equal'); a.grid(alpha=.3)
dr(ax[0],G['cap_antes'],color='m',lw=2)
for h in G['hend']: dr(ax[1],h,color='y',lw=1.5)
for x,y,_ in G['nudos']: ax[1].plot(x,y,'bo',ms=4)
for x,y,_ in G['anclajes']: ax[1].plot(x,y,'gs',ms=3)
fig.savefig('plan/prev.png',dpi=70,bbox_inches='tight')
