const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const res=[];
for (const [W,H,date] of [[390,844,'2026-01-15'],[1280,900,null]]){ const ctx=await b.newContext({viewport:{width:W,height:H},isMobile:W<600,hasTouch:W<600}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',x=>errs.push(x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
 if (date) await p.addInitScript(d=>{ try{ localStorage.setItem('rdk-opdate',d); }catch(e){} },date);
 await p.goto('http://localhost:8793/index.html#curacion',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(3500);
 await p.evaluate(()=>{const r=document.querySelector('.hl-graft').getBoundingClientRect(); window.scrollBy(0,r.top-70);}); await p.waitForTimeout(600); await p.screenshot({path:`mob/graft_${W}.jpg`,type:'jpeg',quality:82});
 // tocar la gráfica en el 70 % del ancho cambia el día
 const before=await p.evaluate(()=>document.getElementById('hDayLbl').textContent); const bb=await (await p.$('#hgSvg')).boundingBox(); await p.mouse.click(bb.x+bb.width*0.7, bb.y+bb.height*0.5); await p.waitForTimeout(500);
 res.push({W, before, after:await p.evaluate(()=>document.getElementById('hDayLbl').textContent), now:await p.evaluate(()=>document.getElementById('hgNow').textContent.slice(0,90)), d1:await p.evaluate(()=>document.getElementById('hgD1').textContent), sw:await p.evaluate(()=>document.documentElement.scrollWidth), errs:errs.length}); await ctx.close(); }
console.log(JSON.stringify(res,null,1)); await b.close();})();
