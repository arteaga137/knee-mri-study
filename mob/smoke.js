const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const date of [true,false]){const c=await b.newContext({viewport:{width:390,height:844}});if(date)await c.addInitScript(()=>{try{localStorage.setItem('rdk-opdate','2026-01-15')}catch(e){}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 for(const h of ['','#rm','#operacion','#curacion','#simulador','#curacion','']){await p.goto('http://localhost:8793/index.html'+h);await p.reload();await p.waitForTimeout(2200);}
 await p.goto('http://localhost:8793/index.html#curacion');await p.reload();await p.waitForTimeout(3000);
 for(const d of [0,28,84,365,730]){await p.evaluate(d=>document.querySelector(`#hChips button[data-d="${d}"]`).click(),d);await p.waitForTimeout(150);}
 const t=await p.evaluate(()=>[...document.querySelectorAll('#musNow li b')].map(e=>e.textContent).join(' | '));
 console.log('fecha',date,'| errores:',errs.length,errs.slice(0,3),'|',t.slice(0,160));await c.close();}
await b.close()})();
