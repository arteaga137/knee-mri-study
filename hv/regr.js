// regresión: todas las secciones, sin fecha y con fecha; errores de página; operación y curación 3D arrancan
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const R={};
for (const date of [null,'2026-01-15']){ const ctx=await b.newContext({viewport:{width:1280,height:800}}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',x=>errs.push(x.message));
 await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort()); if (date) await p.addInitScript(d=>{try{localStorage.setItem('rdk-opdate',d)}catch(e){}},date);
 await p.goto("http://localhost:8793/index.html",{waitUntil:"load"}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(35000);
 const st=[]; for (const sec of ['pre','op','heal','learn','hoy']){ await p.evaluate(s=>document.querySelector(`.sec[data-sec="${s}"]`).click(),sec); await p.waitForTimeout(4000); st.push(await p.evaluate(s=>[s, document.body.dataset.tab, document.querySelector('.sec.on').dataset.sec],sec)); }
 await p.evaluate(()=>document.querySelector('.sec[data-sec="op"]').click()); await p.waitForTimeout(1500); await p.evaluate(()=>document.getElementById('bOpRealTop').click()); await p.waitForTimeout(8000);
 st.push(['op-run', await p.evaluate(()=>!document.getElementById('opBar').hidden)]);
 await p.evaluate(()=>document.querySelector('.sec[data-sec="heal"]').click()); await p.waitForTimeout(1500); await p.evaluate(()=>document.getElementById('hl3d').click()); await p.waitForTimeout(30000);
 st.push(['heal3d', await p.evaluate(()=>document.querySelector('.sec.on').dataset.sec)]);
 st.push(['full-model', await p.evaluate(()=>performance.getEntriesByName('modelo-listo').length>0)]);
 R[date||'sin fecha']={st,errs}; await ctx.close(); }
console.log(JSON.stringify(R,null,1)); await b.close();})();
