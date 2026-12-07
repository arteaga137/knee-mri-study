import pydicom, json, numpy as np
idx=json.load(open('dcmtool/idx_1.json'))
for key,name in (('20241009_sag_pd_tse_fs_sag_p4_drb_8','24_sagfs'),('20241009_cor_pd_tse_fs_cor_p4_drb_10','24_corfs'),('20241009_ax_pd_tse_fs_tra_p4_drb_12','24_axfs'),('20241009_sag_pd_tse_sag_p4_drb_9','24_sagpd')):
    L=[pydicom.dcmread('dcm/'+p,force=True) for p in idx[key]]; o=[float(x) for x in L[0].ImageOrientationPatient]; n=np.cross(o[:3],o[3:])
    L.sort(key=lambda d: float(np.dot([float(x) for x in d.ImagePositionPatient],n)), reverse=True)
    a=np.stack([d.pixel_array.astype(np.float32) for d in L]); np.save(f'dcmtool/{name}.npy',a)
    d=[float(np.dot([float(x) for x in q.ImagePositionPatient],n)) for q in L]; print(name,a.shape,np.round(n,2),round(d[0],1),'→',round(d[-1],1))
