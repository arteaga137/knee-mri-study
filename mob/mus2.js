const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,vp] of [['m',{width:390,height:844}],['d',{width:1280,height:900}]]){
 const c=await b.newContext({viewport:vp,deviceScaleFactor:name==='m'?2:1});await c.addInitScript(()=>{try{localStorage.setItem('rdk-opdate','2026-01-15')}catch(e){}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8793/index.html#curacion');await p.waitForTimeout(3500);
 await p.evaluate(()=>document.querySelector('.hl-mus').scrollIntoView());await p.waitForTimeout(600);
 console.log(name,JSON.stringify(await p.evaluate(()=>{const r=document.querySelector('#musStage').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,sh:document.querySelector('#viewHeal').scrollHeight,ov:document.documentElement.scrollWidth-innerWidth}})));
 const shot=async f=>{const r=await p.evaluate(()=>{const e=document.querySelector('#musStage');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x,y:Math.max(0,r.y),width:r.width,height:Math.min(r.height,innerHeight-Math.max(0,r.y))}});await p.waitForTimeout(250);await p.screenshot({path:f,clip:r});};
 for(const [g,i] of [['quad',0],['glu',1],['ham',2],['calf',2]]){await p.evaluate(g=>document.querySelector(`#musGroups button[data-g="${g}"]`).click(),g);await p.waitForTimeout(300);await shot(`${__dirname}/mus_${name}_${g}.png`);}
 await p.evaluate(()=>document.querySelector('#musViews button:nth-child(4)').click());await p.waitForTimeout(300);await shot(`${__dirname}/mus_${name}_in.png`);
 await p.evaluate(()=>document.querySelector('.hl-mus').scrollIntoView());await p.screenshot({path:`${__dirname}/mus_${name}_page.png`,fullPage:false});
 console.log(name,'errores:',errs);await c.close();}
await b.close()})();
