// capturas de la sutura: node hv/sut.js <outdir> ; recorre el primer punto de la zona 1 y momentos de la zona 2
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const out=process.argv[2]; const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const W=+(process.argv[3]||1100), H=+(process.argv[4]||760); const p=await b.newPage({viewport:{width:W,height:H},isMobile:W<600,hasTouch:W<600}); const errs=[]; p.on('pageerror',x=>errs.push(x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.goto('http://localhost:8793/index.html#operacion',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(3000);
await p.evaluate(()=>document.getElementById('bOpRealTop').click()); await p.waitForTimeout(12000);
const idx=await p.evaluate(()=>{const n=window.__knee.op.state().n; const r=[]; for(let i=0;i<n;i++){window.__knee.op.go(i); const t=window.__knee.op.state().title; if(/^Sutura/.test(t)) r.push(i);} return r;}); console.log('idx',idx);
const shots=[[0,.05],[0,.14],[0,.2],[0,.26],[0,.3],[0,.34],[0,.5],[0,.9],[1,.12],[1,.2],[1,.28],[1,.99]];
for (let k=0;k<shots.length;k++){ const [z,t]=shots[k]; await p.evaluate(([i,t])=>window.__knee.opseek(i,t),[idx[z],t]); await p.waitForTimeout(2500); const el=W<600?p:await p.$('#stage'); await el.screenshot({path:`${out}/s${k}.jpg`,type:'jpeg',quality:82}); }
console.log('errs',errs); await b.close();})();
