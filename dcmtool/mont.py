# Montaje de cortes recortados: python3 mont.py <serie> <i0> <i1> <x0> <x1> <y0> <y1> <salida> [zoom]
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFont
name,i0,i1=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); x0,x1,y0,y1=[float(v) for v in sys.argv[4:8]]; out=sys.argv[8]; zoom=float(sys.argv[9]) if len(sys.argv)>9 else 1.6
a=np.load(f'dcmtool/{name}.npy'); n,h,w=a.shape; lo,hi=np.percentile(a,1),np.percentile(a,99.7)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18); tiles=[]
for i in range(i0,i1+1):
    s=a[i][int(y0*h):int(y1*h), int(x0*w):int(x1*w)]; s=np.clip((s-lo)/(hi-lo),0,1)**0.8
    im=Image.fromarray((s*255).astype('uint8')).convert('RGB'); im=im.resize((int(im.width*zoom),int(im.height*zoom)),Image.LANCZOS)
    d=ImageDraw.Draw(im); d.rectangle([0,0,150,24],fill=(0,0,0)); d.text((4,2),f'{name[:10]} #{i+1}',font=F,fill=(255,220,80)); tiles.append(im)
cols=4 if len(tiles)>4 else len(tiles); rows=(len(tiles)+cols-1)//cols; tw,th=tiles[0].size
g=Image.new('RGB',(tw*cols,th*rows)); [g.paste(t,((k%cols)*tw,(k//cols)*th)) for k,t in enumerate(tiles)]; g.save(out,quality=90); print(g.size)
