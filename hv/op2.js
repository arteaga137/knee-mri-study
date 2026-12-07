const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}); const e=[]; p.on('pageerror',x=>e.push(x.message));
await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort()); await p.goto('http://localhost:8791/index.html#operacion',{waitUntil:'load'});
await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:60000}); await p.waitForTimeout(1500);
await p.evaluate(()=>document.getElementById('bOpRealTop').click()); await p.waitForTimeout(28000); await p.evaluate(()=>window.__knee.opseek(1,0.5)); await p.waitForTimeout(1500);
await p.screenshot({path:process.argv[2],type:'jpeg',quality:80}); console.log('errs',e); await b.close();})();
