const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}); const p=await ctx.newPage(); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.addInitScript(()=>{ try{ localStorage.setItem('rdk-opdate','2026-01-15'); }catch(e){} });
await p.goto('http://localhost:8793/index.html',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(3000);
const all={}, sm={};
for (const t of ['hoy','rm','cmp','men','case','ana','op','heal','sim']){ await p.evaluate(t=>document.getElementById('tab-'+t).click(),t); await p.waitForTimeout(t==='heal'?5000:2500);
 const r=await p.evaluate(()=>{ const vis=e=>{const r=e.getBoundingClientRect(); return r.width>0&&r.height>0&&e.offsetParent!==null;}; const key=e=>e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).join('.'):'')+' < '+(e.parentElement.className||e.parentElement.id||e.parentElement.tagName).toString().split(' ')[0];
  const T={}; [...document.querySelectorAll('body *')].filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>2)&&parseFloat(getComputedStyle(e).fontSize)<12).forEach(e=>{const k=key(e)+' @'+getComputedStyle(e).fontSize; T[k]=(T[k]||0)+1;});
  const S={}; [...document.querySelectorAll('button,a[href],select,summary,[role=tab]')].filter(vis).filter(e=>{const r=e.getBoundingClientRect(); return r.height<43.5;}).forEach(e=>{const k=key(e)+' h'+Math.round(e.getBoundingClientRect().height); S[k]=(S[k]||0)+1;}); return [T,S]; });
 for (const [k,v] of Object.entries(r[0])) all[k]=(all[k]||0)+v; for (const [k,v] of Object.entries(r[1])) sm[k]=(sm[k]||0)+v; }
console.log('TINY'); Object.entries(all).sort((a,b)=>b[1]-a[1]).slice(0,30).forEach(([k,v])=>console.log(v,k)); console.log('SMALL'); Object.entries(sm).sort((a,b)=>b[1]-a[1]).slice(0,30).forEach(([k,v])=>console.log(v,k));
console.log(await p.evaluate(()=>{document.querySelector('.subsw [data-go="men"]').click(); return [...document.querySelectorAll('#viewCmp .cp > section, #viewCmp .cp > div')].map(s=>s.className+': '+[...s.children].map(c=>c.tagName+(c.className?'.'+String(c.className).split(' ')[0]:'')).slice(0,12).join(' ')).join('\n');}));
await b.close();})();
