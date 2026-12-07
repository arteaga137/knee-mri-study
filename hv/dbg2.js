const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const p=await b.newPage({viewport:{width:1280,height:800}}); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.goto('http://localhost:8793/index.html#operacion',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(3000);
await p.evaluate(()=>document.getElementById('bMoveTop').click()); await p.waitForTimeout(32000); await p.evaluate(()=>window.__knee.opseek(4,0.95)); await p.waitForTimeout(1500);
const list=await p.evaluate(()=>{const {scene,femurPivot}=window.__knee.dbg(); const out=[]; scene.traverse(o=>{ if(!(o.isMesh||o.isLine||o.isSprite||o.isPoints)) return; let v=true; for(let n=o;n;n=n.parent) if(!n.visible) v=false; if(!v) return; const ms=[].concat(o.material); if (ms.every(m=>m.visible===false)) return; let inFem=false; for(let n=o;n;n=n.parent) if(n===femurPivot) inFem=true;
  out.push((o.type+' '+o.geometry.type+':'+(o.geometry.attributes.position?o.geometry.attributes.position.count:0)+' ro'+o.renderOrder+' '+ms.map(m=>m.type.replace('Material','')+'#'+(m.color?m.color.getHexString():'-')+'@'+(+m.opacity).toFixed(2)+(m.stencilWrite?'S':'')+(m.depthTest?'':'nD')).join('|')+(inFem?' FEM':''))); }); return out;});
const c={}; list.forEach(l=>c[l]=(c[l]||0)+1); Object.entries(c).forEach(([k,v])=>console.log(v,k));
await b.close();})();
