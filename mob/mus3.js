const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,vp] of [['m',{width:390,height:844}],['d',{width:1280,height:900}]]){
 const c=await b.newContext({viewport:vp,deviceScaleFactor:1});await c.addInitScript(()=>{try{localStorage.setItem('rdk-opdate','2026-01-15')}catch(e){}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8793/index.html#curacion');await p.waitForTimeout(3000);
 const H=await p.evaluate(()=>{const s=document.querySelector('.hl-mus');s.scrollIntoView();return s.getBoundingClientRect().height});
 const n=Math.ceil(H/vp.height);
 for(let i=0;i<n;i++){await p.evaluate(([i,h])=>{const v=document.querySelector('#viewHeal');const s=document.querySelector('.hl-mus');s.scrollIntoView();const sc=[v,document.scrollingElement].find(e=>e.scrollHeight>e.clientHeight+5)||v;sc.scrollTop+=i*h*0.92},[i,vp.height]);await p.waitForTimeout(300);await p.screenshot({path:`${__dirname}/mus_${name}_p${i}.png`});}
 console.log(name,'alto sección',Math.round(H),'pantallas',n,'errores:',errs);await c.close();}
await b.close()})();
