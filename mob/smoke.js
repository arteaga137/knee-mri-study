// Humo: todas las vistas, con y sin fecha; la sección de carga y el modo «al apoyar» en el modelo real
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const date of [true,false]){const c=await b.newContext({viewport:{width:390,height:844}});if(date)await c.addInitScript(()=>{try{localStorage.setItem('rdk-opdate','2026-01-15')}catch(e){}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 for(const h of ['','#rm','#operacion','#simulador','#curacion']){await p.goto('http://localhost:8793/index.html'+h);await p.reload();await p.waitForTimeout(2200);}
 const r=await p.evaluate(()=>{const o=[];for(let i=0;i<7;i++){document.querySelector(`#ldSteps button[data-i="${i}"]`).click();o.push(getComputedStyle(document.querySelector('#ldCtl')).display[0]+(document.querySelector('#ldAlt').hasAttribute('hidden')?'-':'A'))}
   document.querySelector('#ldSteps button[data-i="1"]').click();const k=document.querySelector('#ldKg');k.value='80';k.dispatchEvent(new Event('input',{bubbles:true}));return o.join(' ')+' | '+document.querySelector('#ldCard .big').textContent+' | '+document.querySelector('#ldCard .eq b').textContent});
 console.log('fecha',date,'| pasos:',r);
 await p.evaluate(()=>document.querySelector('#ldGo3d').click());await p.waitForTimeout(5000);
 const t=await p.evaluate(()=>document.querySelector('#opTitle').textContent);await p.evaluate(()=>{document.querySelector('#opNext').click()});await p.waitForTimeout(1500);
 await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>/Salir de la cirug/.test(b.textContent)).click());await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('#bMoveTop').click());await p.waitForTimeout(3000);const t2=await p.evaluate(()=>document.querySelector('#opTitle').textContent);
 console.log('  3D:',t,'→ salir → mover:',t2,'| errores:',errs.length,errs.slice(0,3));await c.close();}
await b.close()})();
