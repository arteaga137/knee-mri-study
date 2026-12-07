const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const out=[];
for (const [W,H] of [[320,700],[390,844],[1280,800]]){ const ctx=await b.newContext({viewport:{width:W,height:H},isMobile:W<600,hasTouch:W<600}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',x=>errs.push(x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
 await p.goto('http://localhost:8793/index.html#caso',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(1500);
 out.push(await p.evaluate(()=>{const e=document.querySelector('.brand'), r=e.getBoundingClientRect(); return {w:innerWidth, brandW:Math.round(r.width), brandH:Math.round(r.height), right:Math.round(r.right), clipped:e.scrollWidth>e.clientWidth+1, sw:document.documentElement.scrollWidth, title:document.title};})); out[out.length-1].errs=errs.length;
 await p.screenshot({path:`mob/name_${W}.jpg`,type:'jpeg',quality:75,clip:{x:0,y:0,width:W,height:Math.min(H,140)}}); await ctx.close(); }
console.log(JSON.stringify(out)); await b.close();})();
