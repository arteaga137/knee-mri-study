const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const W=+(process.argv[2]||390),H=+(process.argv[3]||844); const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const ctx=await b.newContext({viewport:{width:W,height:H},isMobile:W<600,hasTouch:W<600}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',x=>errs.push(x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.goto('http://localhost:8793/index.html#operacion',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(3000);
await p.evaluate(()=>document.getElementById('bMoveTop').click()); await p.waitForTimeout(32000);
for (const i of [0,3,4,7]){ await p.evaluate(i=>window.__knee.opseek(i,0.95),i); await p.waitForTimeout(1800); await p.evaluate(()=>window.scrollTo(0,0)); await p.screenshot({path:`mob/mv_${W}_${i}.jpg`,type:'jpeg',quality:78}); }
console.log('errs',errs); await b.close();})();
