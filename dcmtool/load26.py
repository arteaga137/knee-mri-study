# Carga las 5 series de 2026 (DICOM multifotograma) y las guarda como matrices con la posición de cada corte
import pydicom, glob, numpy as np, json
out={}
for p in sorted(glob.glob('dcm/DICOM/DICOM/*.dcm')):
    ds=pydicom.dcmread(p, force=True); name=ds.SeriesDescription; a=ds.pixel_array.astype(np.float32)
    pf=ds.PerFrameFunctionalGroupsSequence; sh=ds.SharedFunctionalGroupsSequence[0]
    pos=[[float(x) for x in f.PlanePositionSequence[0].ImagePositionPatient] for f in pf]
    try: ori=[float(x) for x in sh.PlaneOrientationSequence[0].ImageOrientationPatient]
    except Exception: ori=[float(x) for x in pf[0].PlaneOrientationSequence[0].ImageOrientationPatient]
    try: pm=sh.PixelMeasuresSequence[0]
    except Exception: pm=pf[0].PixelMeasuresSequence[0]
    sp=[float(x) for x in pm.PixelSpacing]; th=float(pm.SliceThickness)
    np.save(f'dcmtool/{name}.npy', a); out[name]={'pos':pos,'ori':ori,'sp':sp,'th':th,'shape':list(a.shape)}
    n=np.cross(ori[:3],ori[3:]); d=[float(np.dot(q,n)) for q in pos]
    print(name, a.shape, 'px',sp,'grosor',th,'normal',np.round(n,2),'del corte 0 al último:',round(d[0],1),'→',round(d[-1],1),'mm')
json.dump(out,open('dcmtool/meta26.json','w'))
