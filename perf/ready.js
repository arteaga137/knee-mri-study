// mide 'modelo-listo' (y el modelo completo) con 4G lenta + CPU ×4, móvil medio
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const out=[];
for (let k=0;k<+process.argv[3];k++){ const ctx=await b.newContext({viewport:{width:412,height:823},isMobile:true,hasTouch:true}); const p=await ctx.newPage(); const cdp=await ctx.newCDPSession(p);
 await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6e6/8,uploadThroughput:750e3/8}); await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.abort()); await p.goto(process.argv[2],{waitUntil:'commit'});
 await p.waitForFunction(()=>performance.getEntriesByName('modelo-listo').length>0,null,{timeout:120000,polling:100});
 out.push(await p.evaluate(()=>Math.round(performance.getEntriesByName('modelo-listo')[0].startTime))); await ctx.close(); }
console.log('modelo listo (ms):',out.join(', '),'| mediana',out.sort((a,b)=>a-b)[out.length>>1]); await b.close();})();
