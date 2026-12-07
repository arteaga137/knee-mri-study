// Auditoría en móvil (390×844): por cada vista mide lo que un pulgar y un ojo notan, y guarda la primera pantalla.
const {chromium}=require('/opt/npm-tools/node_modules/playwright'); const fs=require('fs');
(async()=>{const out=process.argv[2]||'mob/base'; fs.mkdirSync(out,{recursive:true}); const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',x=>errs.push(x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.addInitScript(()=>{ try{ localStorage.setItem('rdk-opdate','2026-01-15'); }catch(e){} });
await p.goto('http://localhost:8793/index.html',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(4000);
const tabs=await p.evaluate(()=>[...document.querySelectorAll('.tabs .tab')].map(t=>[t.dataset.tab,t.dataset.of]));
const R={};
for (const [t,of] of tabs){ await p.evaluate(t=>document.getElementById('tab-'+t).click(),t); await p.waitForTimeout(t==='heal'?6000:3000); await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(400);
  await p.screenshot({path:`${out}/${t}.jpg`,type:'jpeg',quality:70});
  R[t]=await p.evaluate(()=>{ const vis=e=>{const r=e.getBoundingClientRect(), s=getComputedStyle(e); return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&e.offsetParent!==null;};
    const inter=[...document.querySelectorAll('button,a[href],input,select,summary,[role=tab],[role=button]')].filter(vis);
    const small=inter.filter(e=>{const r=e.getBoundingClientRect(); return r.width<44||r.height<44;});
    const texts=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>2));
    const tiny=texts.filter(e=>parseFloat(getComputedStyle(e).fontSize)<12);
    const nav=document.querySelector('.topnav').getBoundingClientRect(); const st=document.getElementById('stage').getBoundingClientRect();
    const hs=[...document.querySelectorAll('*')].filter(e=>vis(e)&&e.scrollWidth>e.clientWidth+4&&/auto|scroll/.test(getComputedStyle(e).overflowX)).map(e=>e.className||e.id).slice(0,6);
    const first=[...document.querySelectorAll('h1,h2')].filter(vis).map(e=>e.textContent.trim().slice(0,40))[0];
    return {pageH:document.documentElement.scrollHeight, screens:+(document.documentElement.scrollHeight/844).toFixed(1), overflowX:document.documentElement.scrollWidth>392, navH:Math.round(nav.height), navSticky:getComputedStyle(document.querySelector('.topnav')).position, stageTop:Math.round(st.top), stageH:Math.round(st.height), nInter:inter.length, small:small.length, smallEx:small.slice(0,5).map(e=>(e.id||e.className||e.tagName)+' '+Math.round(e.getBoundingClientRect().width)+'×'+Math.round(e.getBoundingClientRect().height)), tiny:tiny.length, hScroll:hs, h:first}; }); }
console.log(JSON.stringify(R,null,0).replace(/},/g,'},\n')); console.log('errs',errs.length);
fs.writeFileSync(out+'/metrics.json',JSON.stringify(R,null,1)); await b.close();})();
