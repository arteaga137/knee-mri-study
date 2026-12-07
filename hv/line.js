const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await p.addInitScript(()=>{try{localStorage.setItem('rdk-opdate','2026-01-15')}catch(e){}}); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.goto('http://localhost:8793/index.html',{waitUntil:'load'}); await p.waitForTimeout(2500);
console.log(JSON.stringify(await p.evaluate(()=>{const sec=document.getElementById('hoySec'); const r=sec.getBoundingClientRect(); const pan=sec.parentElement; const kids=[...pan.children].filter(e=>{const s=getComputedStyle(e);return s.display!=='none'&&!e.hidden&&e.getBoundingClientRect().height>0}).slice(0,4).map(e=>[e.tagName,e.id||e.className,Math.round(e.getBoundingClientRect().top),getComputedStyle(e).borderTopWidth,getComputedStyle(e).borderBottomWidth]); return {secTop:Math.round(r.top), secBorder:getComputedStyle(sec).borderTop, kids, panelPad:getComputedStyle(pan).padding}})));
await b.close();})();
