// capturas de «Tu menisco al doblar» en cada ángulo (final de cada paso)
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const out=process.argv[2], W=+(process.argv[3]||1280), H=+(process.argv[4]||800); const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:W,height:H},isMobile:W<600,hasTouch:W<600}); const errs=[]; p.on('pageerror',x=>errs.push(x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.goto('http://localhost:8793/index.html#operacion',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(3000);
await p.evaluate(()=>document.getElementById('bMoveTop').click()); await p.waitForTimeout(32000);
const n=await p.evaluate(()=>document.querySelectorAll('#moveHud .mh-chips button').length); console.log('chips',n,'errs',errs);
for (let i=0;i<8;i++){ await p.evaluate(i=>window.__knee.opseek(i,0.95),i); await p.waitForTimeout(1500); await p.screenshot({path:`${out}/a${i}.jpg`,type:'jpeg',quality:82}); }
console.log('hud', await p.evaluate(()=>document.getElementById('moveHud').innerText.replace(/\n/g,' | ')), 'sec', await p.evaluate(()=>document.querySelector('.sec.on').dataset.sec), 'errs', errs);
await b.close();})();
