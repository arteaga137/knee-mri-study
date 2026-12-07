const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const out=process.argv[2]; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[]; p.on('pageerror',x=>errs.push(x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
const t0=Date.now(); await p.goto('http://localhost:8791/index.html#operacion',{waitUntil:'load'});
await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); console.log('real-ready ms',Date.now()-t0);
await p.waitForTimeout(1500); await p.evaluate(()=>document.querySelector('#bHeal').click()); await p.waitForTimeout(30000);
for (const i of [0,1,3,8]) for (const t of [0.05,0.95]){ await p.evaluate(([i,t])=>window.__knee.opseek(i,t),[i,t]); await p.waitForTimeout(1300);
  await p.screenshot({path:`${out}/c${i}_${t>0.5?'b':'a'}.jpg`,type:'jpeg',quality:80,clip:{x:0,y:40,width:880,height:560}}); }
console.log('errs',errs); await b.close();})();
