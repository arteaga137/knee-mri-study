// Capturas de la sección «Cómo trabaja tu menisco al apoyar»: los 7 pasos, en móvil o escritorio
const {chromium}=require('playwright');const out=process.argv[2]||__dirname,mode=process.argv[3]||'m';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const vp=mode==='m'?{width:390,height:844}:{width:1280,height:800};
 const c=await b.newContext({viewport:vp,deviceScaleFactor:1});await c.addInitScript(()=>{try{localStorage.setItem('rdk-opdate','2026-01-15')}catch(e){}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_/.test(m.text()))errs.push(m.text())});
 await p.goto('http://localhost:8793/index.html#curacion');await p.waitForTimeout(3000);
 for(let i=0;i<7;i++){await p.evaluate(i=>{document.querySelector(`#ldSteps button[data-i="${i}"]`).click();document.querySelector('.ld-grid').scrollIntoView({block:'start'})},i);await p.waitForTimeout(350);
  const r=await p.evaluate(()=>{const e=document.querySelector('.ld-grid').getBoundingClientRect();return {x:Math.max(0,e.x),y:Math.max(0,e.y),width:Math.min(e.width,innerWidth),height:Math.min(e.height,innerHeight-Math.max(0,e.y))}});
  await p.screenshot({path:`${out}/ld_${mode}_${i+1}.png`,clip:r});}
 console.log('ctl paso2/6:',await p.evaluate(()=>{const r=[];for(const i of [1,5]){document.querySelector(`#ldSteps button[data-i="${i}"]`).click();r.push(getComputedStyle(document.querySelector('#ldCtl')).display)}return r}));console.log(mode,'errores:',errs.slice(0,4),'desborde:',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await b.close()})();
