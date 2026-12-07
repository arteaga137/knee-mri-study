# Índice de las series DICOM: fecha, descripción, plano y número de cortes (no ejecuta nada de las carpetas de datos)
import pydicom, sys, os, collections, json
root=sys.argv[1]; S=collections.defaultdict(list)
for d,_,fs in os.walk(root):
    for f in fs:
        p=os.path.join(d,f)
        try: ds=pydicom.dcmread(p, stop_before_pixels=True, force=True)
        except Exception: continue
        if not hasattr(ds,'SeriesInstanceUID') or not hasattr(ds,'ImagePositionPatient'): continue
        S[ds.SeriesInstanceUID].append((float(getattr(ds,'InstanceNumber',0)),p,ds))
out={}
for uid,L in S.items():
    L.sort(key=lambda t:t[0]); ds=L[0][2]; o=[round(float(x),2) for x in ds.ImageOrientationPatient]
    import numpy as np
    n=np.cross(o[:3],o[3:]); plane=['sag','cor','ax'][int(np.argmax(np.abs(n)))]
    key=f"{getattr(ds,'StudyDate','')}_{plane}_{getattr(ds,'SeriesDescription','').replace(' ','_')}_{getattr(ds,'SeriesNumber','')}"
    out[key]=[t[1] for t in L]; print(key, len(L), ds.Rows, ds.Columns, getattr(ds,'SliceThickness',''), getattr(ds,'PixelSpacing',''))
json.dump(out,open(sys.argv[2],'w'))
