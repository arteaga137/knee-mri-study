// compara la piel: página vieja vs nueva, misma cámara (frente y perfil)
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch(); const out=process.argv[2];
for (const [pg,tag] of [['old53.html','a'],['index.html','b']]){ const p=await b.newPage({viewport:{width:1100,height:760}});
 p.on('pageerror',x=>console.log('ERR',x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
 await p.goto('http://localhost:8791/'+pg+'#operacion',{waitUntil:'load'}); await p.waitForTimeout(2500);
 await p.evaluate(()=>document.querySelector('#bHeal').click()); await p.waitForTimeout(2000);
 await p.evaluate(()=>window.__knee.opseek(0,0.05)); await p.waitForTimeout(1500);
 for (const [n,pos] of [['f',[0,60,720]],['s',[-720,60,0]]]){ await p.evaluate(pos=>{window.__knee.op.play(false); window.__knee.cam(pos,[0,-10,0]);},pos); await p.waitForTimeout(700);
  await p.screenshot({path:`${out}/${tag}${n}.jpg`,type:'jpeg',quality:85,clip:{x:120,y:40,width:520,height:330}}); }
 await p.close(); }
await b.close();})();
