const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await p.addInitScript(()=>{try{localStorage.setItem('rdk-opdate','2026-01-15')}catch(e){}}); await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort());
await p.goto('http://localhost:8793/index.html',{waitUntil:'load'}); await p.waitForTimeout(2000);
console.log(JSON.stringify(await p.evaluate(()=>{const st=document.getElementById('stage'); const cs=getComputedStyle(st); return {tag:st.tagName, cls:st.className, h:cs.height, minH:cs.minHeight, inline:st.getAttribute('style'), bodyTab:document.body.dataset.tab, mq:matchMedia('(max-width:860px)').matches, rules:[...document.styleSheets].flatMap(ss=>{try{return [...ss.cssRules]}catch(e){return []}}).flatMap(r=>r.cssRules?[...r.cssRules].map(x=>[r.conditionText,x]):[[null,r]]).filter(([c,r])=>r.selectorText&&st.matches(r.selectorText)&&(r.style.height||r.style.minHeight)).map(([c,r])=>(c||'')+' | '+r.selectorText+' {h:'+r.style.height+' min:'+r.style.minHeight+'}')}})));
await b.close();})();
