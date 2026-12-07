// Exporta las posiciones de los huesos YA suavizadas por la app (mismo algoritmo, mismo resultado), en el orden de knee_real.json
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:800,height:600}});
await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort()); await p.goto('http://localhost:8793/index.html',{waitUntil:'load'});
await p.waitForFunction(()=>document.getElementById('stage').classList.contains('real-ready'),null,{timeout:120000});
const out=await p.evaluate(()=>{const {REAL}=window.__dbg(); return REAL.meshes.map(m=>{const a=m.geometry.attributes.position.array; return Array.from(a,x=>Math.round(x*10));});});
require('fs').writeFileSync(process.argv[2],JSON.stringify(out)); console.log(out.map(a=>a.length)); await b.close();})();
