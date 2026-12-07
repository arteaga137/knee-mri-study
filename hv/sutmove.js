// ¿se mueven los puntos al flexionar? mide la posición en el mundo de cada pieza de sutura a 0° y a 130°
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const p=await b.newPage({viewport:{width:1280,height:800}}); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.goto('http://localhost:8793/index.html#operacion',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(3000);
await p.evaluate(()=>document.getElementById('bMoveTop').click()); await p.waitForTimeout(32000);
const m=()=>p.evaluate(()=>{const k=window.__knee.dbg(), T=k.THREE; const out=[]; k.scene.traverse(o=>{ if(o.isMesh&&o.geometry.type==='TorusGeometry'&&o.visible){ o.updateWorldMatrix(true,false); const v=new T.Vector3().setFromMatrixPosition(o.matrixWorld); out.push([+v.x.toFixed(1),+v.y.toFixed(1),+v.z.toFixed(1), o.parent&&o.parent.visible]); } }); return out;});
await p.evaluate(()=>window.__knee.opseek(0,0.95)); await p.waitForTimeout(1500); const A=await m(); await p.screenshot({path:'hv/sm0.jpg',type:'jpeg',quality:90,clip:{x:40,y:200,width:520,height:330}});
await p.evaluate(()=>window.__knee.opseek(7,0.95)); await p.waitForTimeout(1500); const B=await m(); await p.screenshot({path:'hv/sm7.jpg',type:'jpeg',quality:90,clip:{x:40,y:200,width:520,height:330}});
console.log(JSON.stringify(A)); console.log(JSON.stringify(B)); await b.close();})();
