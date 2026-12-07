const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',x=>errs.push(x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.addInitScript(()=>{ try{ localStorage.setItem('rdk-opdate','2026-01-15'); }catch(e){} });
await p.goto('http://localhost:8793/index.html',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(3000);
const shots=[['ana',700],['cmp',900],['heal',1500],['op',600],['men',0]];
for (const [t,y] of shots){ await p.evaluate(t=>document.getElementById('tab-'+t).click(),t); await p.waitForTimeout(t==='heal'?6000:3000); await p.evaluate(y=>window.scrollTo(0,y),y); await p.waitForTimeout(700); await p.screenshot({path:`mob/r2_${t}.jpg`,type:'jpeg',quality:72}); }
// reproductor de la operación en móvil
await p.evaluate(()=>{document.getElementById('tab-op').click();}); await p.waitForTimeout(2000); await p.evaluate(()=>document.getElementById('bOpRealTop').click()); await p.waitForTimeout(12000); await p.evaluate(()=>window.__knee.opseek(20,0.3)); await p.waitForTimeout(2500); await p.screenshot({path:'mob/r2_play.jpg',type:'jpeg',quality:72});
console.log('errs',errs); await b.close();})();
