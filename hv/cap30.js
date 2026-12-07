// Captura la animación de curación: node hv/cap.js <outdir> '[[i,t],...]' [w h]
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const out=process.argv[2], shots=JSON.parse(process.argv[3]), W=+(process.argv[4]||1280), H=+(process.argv[5]||800);
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:W,height:H},isMobile:W<500,hasTouch:W<500});
p.on('pageerror',x=>console.log('ERR',x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.goto('http://localhost:8791/index.html#operacion',{waitUntil:'load'}); await p.waitForTimeout(2500);
await p.evaluate(()=>document.querySelector('#bHeal').click()); await p.waitForTimeout(30000);
let k=0; for (const [i,t] of shots){ await p.evaluate(([i,t])=>window.__knee.opseek(i,t),[i,t]); await p.waitForTimeout(1100);
 console.log(k,i,t, await p.evaluate(()=>document.querySelector('#opTitle').textContent.slice(0,70)));
 await p.screenshot({path:`${out}/h${String(k).padStart(2,'0')}.jpg`,type:'jpeg',quality:80}); k++; }
await b.close();})();
