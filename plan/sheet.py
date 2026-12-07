# Lámina A3 apaisada, escala 2:1, en milímetros reales de papel. Todo lo que se dibuja sale de las siluetas calculadas en geo.py.
import pickle, numpy as np, math
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MPoly, Circle, Rectangle, FancyArrowPatch
from shapely.geometry import LineString, Polygon, box, Point
from shapely.affinity import translate
from shapely.ops import unary_union
G=pickle.load(open('plan/G.pkl','rb'))
W,H,S=420,297,2.0
fig=plt.figure(figsize=(W/25.4,H/25.4)); ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,W); ax.set_ylim(0,H); ax.set_aspect('equal'); ax.axis('off')
K='#111'; RED='#b3202a'; BLU='#1a4fb8'; GRY='#777'
LW=dict(thick=0.9, thin=0.35, mid=0.6)   # grosores de línea (pt ≈ 0,35 mm por punto de trazo)
def T(o): return lambda x,y:(o[0]+S*x, o[1]+S*y)
def geoms(g): return list(g.geoms) if hasattr(g,'geoms') else [g]
def outline(o,g,**k):
    f=T(o)
    for p in geoms(g):
        if p.geom_type=='Polygon':
            for ring in [p.exterior]+list(p.interiors):
                xy=np.array([f(x,y) for x,y in ring.coords]); ax.plot(xy[:,0],xy[:,1],solid_capstyle='round',**k)
        else:
            xy=np.array([f(x,y) for x,y in p.coords]); ax.plot(xy[:,0],xy[:,1],solid_capstyle='round',**k)
def fill(o,g,**k):
    f=T(o)
    for p in geoms(g):
        if p.geom_type=='Polygon': ax.add_patch(MPoly([f(x,y) for x,y in p.exterior.coords],closed=True,**k))
def hatch(o,g,step=1.6,ang=45,**k):
    # rayado: rectas paralelas cada «step» mm (de modelo), recortadas contra el polígono
    b=g.bounds; d=max(b[2]-b[0],b[3]-b[1])*2; c=((b[0]+b[2])/2,(b[1]+b[3])/2); a=math.radians(ang); ux,uy=math.cos(a),math.sin(a); f=T(o)
    for i in np.arange(-d,d,step):
        px,py=c[0]-uy*i,c[1]+ux*i; seg=LineString([(px-ux*d,py-uy*d),(px+ux*d,py+uy*d)]).intersection(g)
        for s in geoms(seg):
            if s.geom_type=='LineString' and s.length>0.1:
                xy=np.array([f(x,y) for x,y in s.coords]); ax.plot(xy[:,0],xy[:,1],**k)
def txt(x,y,s,size=7,**k): ax.text(x,y,s,fontsize=size,family='DejaVu Sans',color=k.pop('color',K),**k)
def balloon(o,n,p,q):
    # globo numerado con línea de referencia: p = punto señalado (modelo), q = centro del globo (modelo)
    f=T(o); a=f(*p); b=f(*q); ax.plot([a[0],b[0]],[a[1],b[1]],color=K,lw=LW['thin']); ax.add_patch(Circle(a,0.7,color=K,zorder=6)); ax.add_patch(Circle(b,3.6,fc='white',ec=K,lw=LW['mid'],zorder=7)); txt(b[0],b[1],str(n),7.5,ha='center',va='center',zorder=8,weight='bold')
def dim(o,p,q,off,label,side=1):
    # cota: dos líneas auxiliares, línea de cota con flechas y texto
    f=T(o); a=np.array(f(*p)); b=np.array(f(*q)); d=(b-a)/np.linalg.norm(b-a); n=np.array([-d[1],d[0]])*side; a2=a+n*off; b2=b+n*off
    for u,v in ((a,a2),(b,b2)): ax.plot([u[0]+n[0]*1.2,v[0]+n[0]*1.5],[u[1]+n[1]*1.2,v[1]+n[1]*1.5],color=K,lw=LW['thin'])
    ax.add_patch(FancyArrowPatch(a2,b2,arrowstyle='<|-|>',mutation_scale=5,lw=LW['thin'],color=K,shrinkA=0,shrinkB=0))
    m=(a2+b2)/2+n*2.2; rot=math.degrees(math.atan2(d[1],d[0])); rot=rot if -90<rot<=90 else rot+180
    txt(m[0],m[1],label,6.5,ha='center',va='center',rotation=rot,bbox=dict(fc='white',ec='none',pad=0.4))

# ---- magnitudes del modelo ----
la,ll,ld=G['lat_antes'],G['lat_limpio'],G['lat_despues']
dx=ld.bounds[2]-ll.bounds[2]                       # cuánto vuelve el menisco hacia la cápsula al coserlo
rec=translate(la.difference(ll),dx,0)              # tejido recortado, llevado a la posición final
bA,bD=la.bounds,ld.bounds
yb=-4.0; cut=LineString([(0,yb),(60,yb)]).intersection(ld); segs=[s for s in geoms(cut) if s.length>0.5]; rimw=max(segs,key=lambda s:s.bounds[0]); rim=rimw.length
kn=G['nudos']; d1=[math.dist(kn[i][:2],kn[i+1][:2]) for i in (0,1)]; d2=[math.dist(kn[i][:2],kn[i+1][:2]) for i in (3,4)]
pct=100*(1-ll.area/la.area)
print('dx %.1f  reborde %.1f  sep zona1 %s zona2 %s  recortado %.0f%%'%(dx,rim,[round(v,1) for v in d1],[round(v,1) for v in d2],pct))

# ---- marco y cajetín ----
ax.add_patch(Rectangle((20,10),W-30,H-20,fill=False,ec=K,lw=1.2))
OA=(118,196); OB=(308,196)
for o,tit,sub in ((OA,'PLANTA A — ANTES','menisco externo discoide, despegado y desplazado'),(OB,'PLANTA B — DESPUÉS','reborde en C, recolocado y cosido con 6 puntos')):
    f=T(o)
    # ejes (línea de trazo y punto) por el centro de la meseta
    ax.plot([f(-46,0)[0],f(50,0)[0]],[f(0,-1.5)[1]]*2,color=GRY,lw=LW['thin'],dashes=(12,2,2,2)); ax.plot([f(1,0)[0]]*2,[f(0,-36)[1],f(0,30)[1]],color=GRY,lw=LW['thin'],dashes=(12,2,2,2))
    outline(o,G['perone'],color=K,lw=LW['thin'],dashes=(4,2))                 # oculto: queda por debajo
    fill(o,G['tibia'],fc='#f4f1ea',ec='none'); outline(o,G['tibia'],color=K,lw=LW['thick'])
    outline(o,G['cart'],color=GRY,lw=LW['thin'])
    fill(o,G['med'],fc='#e6e9ec',ec='none'); outline(o,G['med'],color=K,lw=LW['mid'])
    outline(o,G['pop'],color=GRY,lw=LW['thin'],dashes=(3,1.5))
    txt(o[0],o[1]+S*30+9,tit,11,ha='center',weight='bold'); txt(o[0],o[1]+S*30+4.5,sub,7.5,ha='center',color='#333')
    # orientación
    txt(f(0,0)[0],f(0,29.5)[1],'DELANTE (anterior)',6.5,ha='center',va='bottom',color=GRY); txt(f(-8,0)[0],f(0,-38.5)[1],'DETRÁS (posterior)',6.5,ha='center',va='top',color=GRY)
    txt(f(-45.5,0)[0],f(0,-33)[1],'INTERNO\n(medial)',6.5,ha='left',va='center',color=GRY); txt(f(50,0)[0],f(0,20)[1],'EXTERNO\n(lateral)',6.5,ha='right',va='center',color=GRY)
# --- A ---
fill(OA,la,fc='#dfe7ee',ec='none'); outline(OA,la,color=K,lw=LW['thick'])
outline(OA,G['cap_antes'],color=RED,lw=1.8)
dim(OA,(bA[0],bA[3]),(bA[2],bA[3]),9,'%.0f'%(bA[2]-bA[0]),side=1)
dim(OA,(bA[0],bA[1]),(bA[0],bA[3]),7,'%.0f'%(bA[3]-bA[1]),side=1)
balloon(OA,1,(-30,22),(-40,31)); balloon(OA,2,(-25,-5),(-25,-36)); balloon(OA,3,(18,0),(14,-36)); balloon(OA,4,(41.2,-6),(50,-2)); balloon(OA,5,(27,-23),(40,-37)); balloon(OA,6,(44,-22),(51,-27))
# --- B ---
fill(OB,rec,fc='white',ec='none'); hatch(OB,rec,color='#666',lw=LW['thin']); outline(OB,translate(la,dx,0),color=K,lw=LW['thin'],dashes=(5,2))
fill(OB,ld,fc='#dfe7ee',ec='none'); outline(OB,ld,color=K,lw=LW['thick'])
for h in G['hend']: fill(OB,h,fc='#e9c24a',ec=RED,lw=LW['mid'])
f=T(OB)
for i,(x,y,_) in enumerate(G['anclajes'][::2]):
    kx,ky,_=G['nudos'][i]; a=f(x,y); b=f(kx,ky); ax.plot([a[0],b[0]],[a[1],b[1]],color=BLU,lw=0.8)
    ax.add_patch(Circle(a,1.5,fc='white',ec=BLU,lw=0.7,ls=(0,(2,1.2)),zorder=5)); ax.add_patch(Circle(b,1.0,fc=BLU,ec=BLU,zorder=6))
k0,k2=G['nudos'][0],G['nudos'][2]; dim(OB,(k2[0],k2[1]),(k0[0],k0[1]),7,('%.1f'%math.dist(k0[:2],k2[:2])).replace('.',','),side=1)
p0,p1=rimw.coords[0],rimw.coords[-1]; dim(OB,(p0[0],yb),(p1[0],yb),0,'%.0f'%rim,side=1)
balloon(OB,7,(14,-2),(6,-36)); balloon(OB,8,(33.4,-13.7),(22,-37)); balloon(OB,9,(32,2.5),(22,31)); balloon(OB,10,(42.6,-0.5),(51,6)); balloon(OB,11,(30,14),(40,31)); balloon(OB,5,(27,-23),(38,-38))
# escala gráfica
for o in (OA,OB):
    x0,y0=o[0]-S*44,o[1]-S*40
    for i in range(4): ax.add_patch(Rectangle((x0+i*S*5,y0),S*5,1.6,fc=K if i%2==0 else 'white',ec=K,lw=LW['thin']))
    for v in (0,10,20): txt(x0+S*v,y0-1,str(v),6,ha='center',va='top')
    txt(x0+S*20+3,y0+0.8,'mm',6,va='center')

# ---- parte baja: lista de marcas, procedencia, notas, cajetín ----
y0=100
ax.plot([20,W-10],[y0+6,y0+6],color=K,lw=LW['mid'])
txt(24,y0,'MARCAS',8,weight='bold')
items=[('1','Meseta de la tibia (contorno) y su cartílago (línea fina)'),('2','Menisco interno'),('3','Menisco externo discoide: disco completo, desplazado hacia el centro'),
 ('4','Borde despegado de la cápsula (línea roja gruesa)'),('5','Tendón poplíteo y su hiato (trazos: trayecto del modelo)'),('6','Cabeza del peroné (trazos: queda por debajo)'),
 ('7','Tejido recortado en la saucerización (rayado); trazos = contorno original'),('8','Zona 1, junto al hiato: 3 puntos todo-dentro'),('9','Zona 2: hendidura con interior amarillento, cruzada por 3 puntos'),
 ('10','Anclajes tras la cápsula (círculo de trazos): 2 por punto, uno sobre otro en planta'),('11','Reborde conservado, de nuevo contra la cápsula')]
for i,(n,s) in enumerate(items): txt(24,y0-6-i*5.6,n,6.8,weight='bold'); txt(31,y0-6-i*5.6,s,6.8)
x1=150; txt(x1,y0,'DE DÓNDE SALE CADA COSA',8,weight='bold')
rows=[('Contorno de tibia, cartílago y peroné','Tu resonancia (segmentación 3D)','Medido'),
 ('Forma y tamaño de los meniscos','Modelo ajustado a tu resonancia','Aproximado'),
 ('Discoide, despegado, «asa de cubo»; recorte y sutura','Informe de la operación','Hecho cierto, sin posición'),
 ('Zona 1 (hiato) y zona 2 (hendidura); 6 puntos','Vídeo de la operación','Visto; posición estimada'),
 ('Cuánto se recortó (%.0f %% en planta), reborde de %.0f mm'%(pct,rim),'Valor habitual de la técnica','Supuesto, no medido'),
 (('Retorno del menisco a la cápsula (%.1f mm)'%dx).replace('.',','),'Modelo','Supuesto'),
 (('Separación entre puntos (%.1f mm de media)'%np.mean(d1+d2)).replace('.',','),'Modelo; técnica habitual 3–5 mm','Supuesto')]
cx=[x1,x1+74,x1+120]; yy=y0-6
for h,x in zip(('Elemento','Fuente','Fiabilidad'),cx): txt(x,yy,h,6.6,weight='bold',color='#333')
ax.plot([x1,x1+162],[yy-2.2,yy-2.2],color=K,lw=LW['thin'])
for i,r in enumerate(rows):
    for s,x in zip(r,cx): txt(x,yy-6-i*5.6,s,6.5,color=(RED if 'upuesto' in s else K))
txt(x1,yy-6-len(rows)*5.6-3,'LÍMITE DEL MÉTODO. Un vídeo de artroscopia no permite medir: es una sola cámara gran angular, sin escala y sin posición conocida.\nLa geometría sale de la resonancia; el vídeo aporta qué se hizo y en qué zona. La posición de las marcas 4, 8, 9 y 10 puede\nestar desviada varios milímetros. Las cotas son del modelo, no medidas en la rodilla.\nOBSERVACIÓN DEL VÍDEO. En las últimas imágenes (hacia 16:40–17:05), con los hilos ya cortados, la hendidura de la zona 2\nse sigue viendo como un óvalo de interior amarillento. El dibujo la deja abierta por eso; qué significa, tu cirujano.',6.3,va='top',color='#333',linespacing=1.5)
# cajetín
bx,by,bw,bh=W-10-92,10,92,84; ax.add_patch(Rectangle((bx,by),bw,bh,fill=False,ec=K,lw=0.9))
for yv in (by+62,by+44,by+28,by+14): ax.plot([bx,bx+bw],[yv,yv],color=K,lw=LW['thin'])
ax.plot([bx+46,bx+46],[by+14,by+44],color=K,lw=LW['thin'])
txt(bx+3,by+78,'MENISCO EXTERNO · RODILLA DERECHA',8.5,weight='bold'); txt(bx+3,by+72,'Planta antes y después de la cirugía',7.5); txt(bx+3,by+66,'(saucerización y sutura todo-dentro)',6.8,color='#333')
txt(bx+3,by+56,'Proyección ortogonal en planta, vista desde arriba',6.5); txt(bx+3,by+51,'(desde el fémur hacia la tibia), rodilla estirada.',6.5); txt(bx+3,by+46,'Fémur, ligamentos e injerto: no dibujados.',6.5)
txt(bx+3,by+39,'ESCALA',5.5,color=GRY); txt(bx+3,by+32,'2 : 1',10,weight='bold'); txt(bx+20,by+32.5,'(A3 al 100 %)',6,color='#333')
txt(bx+49,by+39,'UNIDADES',5.5,color=GRY); txt(bx+49,by+32,'mm',10,weight='bold')
txt(bx+3,by+23,'LÍNEAS',5.5,color=GRY); txt(bx+3,by+17,'continua = visto · trazos = oculto',6); txt(bx+49,by+23,'HOJA',5.5,color=GRY); txt(bx+49,by+17,'1 / 1',8,weight='bold')
txt(bx+3,by+8,'Dibujo orientativo. No es un documento clínico:',6.2,color=RED); txt(bx+3,by+3.5,'las posiciones debe confirmarlas tu cirujano.',6.2,color=RED)
fig.savefig('plan/Planta menisco externo antes y despues.pdf',metadata={'Creator':'','Producer':'','Author':'','Title':'Planta del menisco externo'})
fig.savefig('plan/planta.png',dpi=110)
