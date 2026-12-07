// regresión del modo «menisco al doblar»: entrar, salir y comprobar que todo vuelve a su sitio; después la operación sigue arrancando
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const p=await b.newPage({viewport:{width:1280,height:800}}); const errs=[]; p.on('pageerror',x=>errs.push(x.message)); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.goto('http://localhost:8793/index.html#operacion',{waitUntil:'load'}); await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000}); await p.waitForTimeout(3000);
await p.evaluate(()=>document.getElementById('bMoveTop').click()); await p.waitForTimeout(32000); await p.evaluate(()=>window.__knee.opseek(7,0.95)); await p.waitForTimeout(1500);
const st=()=>p.evaluate(()=>{const k=window.__knee.dbg(); let vis=0; k.scene.traverse(o=>{ if(o.isSprite&&o.visible&&o.renderOrder===61) vis++; }); return {on:window.__knee.op.state().on, n:window.__knee.op.state().n, hud:!!document.getElementById('moveHud')&&!document.getElementById('moveHud').hidden, femZ:+k.femurPivot.position.z.toFixed(2), femRot:+k.femurPivot.rotation.x.toFixed(2), tags:vis, flexMax:document.getElementById('flex').max, sutx:!document.getElementById('sutX').hidden};});
const A=await st(); await p.evaluate(()=>window.__knee.op.stop()); await p.waitForTimeout(1500); const B=await st();
await p.evaluate(()=>document.getElementById('bOpRealTop').click()); await p.waitForTimeout(9000); await p.evaluate(()=>window.__knee.opseek(20,0.3)); await p.waitForTimeout(1500); const C=await st();
await p.evaluate(()=>window.__knee.opseek(5,0.3)); await p.waitForTimeout(1000); const D=await st();
console.log(JSON.stringify({enModo:A,alSalir:B,sutura:C,otroPaso:D,errs},null,1)); await b.close();})();
