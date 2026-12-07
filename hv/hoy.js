// capturas de «Hoy»: sin fecha, y con fecha de operación de ejemplo (solo en el navegador de pruebas)
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const out=process.argv[2], date=process.argv[3]; const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for (const [vn,vp,mob] of [['d',{width:1440,height:900},false],['m',{width:390,height:844},true]]){
 const ctx=await b.newContext({viewport:vp,isMobile:mob,hasTouch:mob}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',x=>errs.push(x.message));
 await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
 if (date) await p.addInitScript(d=>{ try{localStorage.setItem('rdk-opdate',d)}catch(e){} }, date);
 await p.goto('http://localhost:8793/index.html',{waitUntil:'load'});
 await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(40000);
 await p.screenshot({path:`${out}/${vn}_${date?'fecha':'sin'}.jpg`,type:'jpeg',quality:82});
 if (vn==='m') await p.screenshot({path:`${out}/${vn}_${date?'fecha':'sin'}_full.jpg`,type:'jpeg',quality:75,fullPage:true});
 console.log(vn, date||'sin fecha', 'errores:', errs, await p.evaluate(()=>[document.body.dataset.tab, document.querySelector('.sec.on')&&document.querySelector('.sec.on').dataset.sec, document.getElementById('hoyDay').textContent]));
 await ctx.close(); }
await b.close();})();
