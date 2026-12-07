const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:800}}); p.on('pageerror',x=>console.log('ERR',x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.goto('http://localhost:8791/index.html#curacion',{waitUntil:'load'}); await p.waitForTimeout(2000);
for (const [chip,card] of [[42,5],[7,2]]){ await p.click(`#hChips button[data-d="${chip}"]`); await p.waitForTimeout(300);
 const name=await p.evaluate(c=>document.querySelectorAll('.hcard')[c-1].querySelector('h2').textContent,card);
 await p.click(`.hcard:nth-child(${card}) [data-v3d]`); await p.waitForTimeout(3500);
 console.log(chip, name, '→', await p.evaluate(()=>document.querySelector('#opTitle').textContent));
 await p.evaluate(()=>document.querySelector('[data-sec="heal"]').click()); await p.waitForTimeout(600); }
// salir de la curación restaura la cápsula y las incisiones
await p.evaluate(()=>document.querySelector('[data-sec="op"]').click()); await p.waitForTimeout(500);
await b.close();})();
