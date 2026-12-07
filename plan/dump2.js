// Vuelca TODAS las mallas visibles (triángulos en mm, coordenadas del mundo) en tres estados de la operación.
const {chromium}=require('/opt/npm-tools/node_modules/playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const p=await b.newPage({viewport:{width:1100,height:760}}); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.goto('http://localhost:8793/index.html#operacion',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(8000);
await p.evaluate(()=>document.getElementById('bOpRealTop').click()); await p.waitForTimeout(12000);
for (const [nm,i,t] of [['antes',7,0.2],['pop',18,0.99],['despues',22,0.9]]){ await p.evaluate(([i,t])=>window.__knee.opseek(i,t),[i,t]); await p.waitForTimeout(2500);
 const L=await p.evaluate(()=>{const k=window.__knee.dbg(), T=k.THREE, r=[]; k.scene.traverse(m=>{ if(!m.isMesh) return; let vis=true; for(let q=m;q;q=q.parent) if(!q.visible) vis=false; if(!vis) return; m.updateWorldMatrix(true,false); const g=m.geometry, P=g.attributes.position; if(P.count>20000) return; const bb=new T.Box3().setFromObject(m); if(bb.max.y<-14||bb.min.y>26) return;
   const v=new T.Vector3(), a=[]; for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld); a.push(+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2)); }
   r.push({type:g.type.replace('Geometry',''), n:P.count, col:m.material.color?m.material.color.getHexString():'', op:m.material.opacity, P:a, I:g.index?Array.from(g.index.array):null}); }); return r;});
 fs.writeFileSync(`plan/${nm}.json`,JSON.stringify(L)); console.log(nm,L.length); }
await b.close();})();
