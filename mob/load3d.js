// Capturas de «Tu menisco al apoyar» en el modelo real: los 5 pasos, a mitad y al final de cada uno
const {chromium}=require('playwright');const out=process.argv[2]||__dirname,mode=process.argv[3]||'d';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const vp=mode==='m'?{width:390,height:844}:{width:1280,height:800};
 const c=await b.newContext({viewport:vp,deviceScaleFactor:1});await c.addInitScript(()=>{try{localStorage.setItem('rdk-opdate','2026-01-15')}catch(e){}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8793/index.html#operacion');await p.waitForTimeout(6000);
 await p.evaluate(()=>document.querySelector('#bLoadTop').click());await p.waitForTimeout(9000);
 for(let i=0;i<5;i++){ await p.screenshot({path:`${out}/l3_${mode}_${i+1}.png`}); console.log(i+1,await p.evaluate(()=>document.querySelector('#opTitle').textContent+' | '+document.querySelector('#opTech').textContent));
  if(i<4){await p.evaluate(()=>document.querySelector('#opNext').click());await p.waitForTimeout(9000);} }
 console.log(mode,'errores:',errs.slice(0,4));await b.close()})();
