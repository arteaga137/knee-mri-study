// v69: pestañas de «Antes» y «Curación», selector interior, 3D que se encoge al leer, un botón principal en Operación
const {chromium}=require('playwright');const OUT=process.argv[2]||'/tmp';
const DATE='2026-01-15';let fail=0;const ok=(n,c,x='')=>{console.log(c?'bien ':'FALLO',n,x);if(!c)fail++};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await c.addInitScript(d=>{try{localStorage.setItem('rdk-opdate',d)}catch(e){}},DATE);
const p=await c.newPage();p.setDefaultTimeout(120000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8793/index.html#operacion',{timeout:120000});await p.waitForFunction(()=>document.querySelector('#stage.real-ready'),{timeout:90000}).catch(()=>{});await p.waitForTimeout(2500);
const go=q=>p.evaluate(q=>document.querySelector(q).click(),q);const wait=t=>p.waitForTimeout(t);
const tabs=()=>p.evaluate(()=>[...document.querySelectorAll('.tab')].filter(t=>!t.hidden).map(t=>{const r=t.getBoundingClientRect();return [t.querySelector('b').textContent,Math.round(r.left),Math.round(r.right),t.classList.contains('on')]}));
const h=()=>p.evaluate(()=>+(document.documentElement.scrollHeight/innerHeight).toFixed(1));
ok('Operación: un botón principal visible',await p.evaluate(()=>[...document.querySelectorAll('#opSec .btn.primary')].filter(e=>e.offsetParent).length)===1);
await p.screenshot({path:OUT+'/op0.png'});
const box=()=>p.evaluate(()=>{const s=document.querySelector('#stage').getBoundingClientRect(),k=document.querySelector('#c').getBoundingClientRect();return {sb:Math.round(s.bottom),st:Math.round(s.top),ct:Math.round(k.top),cb:Math.round(k.bottom)}});
const y0=await box();const H0=await h();await p.evaluate(()=>scrollTo(0,700));await wait(900);const y1=await box();
ok('3D encogido al bajar',y1.sb<y0.sb-120&&Math.abs(y1.cb-y1.sb)<3&&y1.ct>=-2,JSON.stringify([y0,y1]));ok('sin salto: la página mide igual',H0===await h());
await p.screenshot({path:OUT+'/op1.png'});await go('#tbLayers');await wait(700);await p.screenshot({path:OUT+'/op2.png'});ok('menú Capas dentro de la pantalla',await p.evaluate(()=>{const r=document.querySelector('#popLayers').getBoundingClientRect();return r.left>=0&&r.right<=390&&r.top>=0}));const y2=await box();ok('con menú abierto vuelve entero',y2.st>=-1,JSON.stringify(y2));await go('#tbLayers');
await p.evaluate(()=>scrollTo(0,0));await go('#bOpRealTop');await wait(4000);await p.evaluate(()=>scrollTo(0,400));await wait(500);ok('reproductor: lienzo sin encoger',await p.evaluate(()=>document.querySelector('#c').style.transform===''));
await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>/Salir de la cirug/.test(b.textContent)).click());await wait(800);
for(const [s,names] of [['pre',3],['heal',3]]){await go(`.sec[data-sec="${s}"]`);await wait(1500);const t=await tabs();ok(s+': 3 pestañas, todas caben',t.length===names&&t.every(x=>x[1]>=0&&x[2]<=390),JSON.stringify(t));}
for(const v of ['heal','mus','hmen']){await go(`.tab[data-tab="${v}"]`);await wait(2500);const st=await p.evaluate(()=>[document.querySelector('#hlTitle').textContent,[...document.querySelectorAll('#viewHeal section')].filter(e=>!e.hidden).map(e=>e.className).join(','),location.hash,document.documentElement.scrollWidth]);ok('Curación/'+v+' '+await h()+' pantallas',st[3]<=390,JSON.stringify(st));await p.screenshot({path:`${OUT}/h-${v}0.png`});await p.evaluate(()=>scrollTo(0,650));await wait(900);await p.screenshot({path:`${OUT}/h-${v}1.png`});}
await go('.sec[data-sec="pre"]');for(const v of ['cmp','men','case','ana']){if(v==='cmp'||v==='case')await go(`.tab[data-tab="${v}"]`);else await go(`.subsw [data-go="${v}"]`);await wait(2500);const st=await p.evaluate(()=>[document.body.dataset.tab,location.hash,document.querySelector('.tab.on').textContent,[...document.querySelectorAll('.subsw button.on')].filter(e=>e.offsetParent).map(e=>e.textContent).join()]);ok('Antes/'+v,st[0]===v&&!!st[3],JSON.stringify(st));await p.screenshot({path:`${OUT}/a-${v}.png`});}
for(const [q,t] of [['musculos','mus'],['cura-menisco','hmen'],['analisis','ana'],['meniscos','men']]){await p.goto('http://localhost:8793/index.html#'+q);await p.reload({timeout:120000});await wait(2000);ok('enlace #'+q,await p.evaluate(()=>document.body.dataset.tab)===t);}
await p.evaluate(()=>document.querySelector('.sec[data-sec="learn"]').click());await wait(2500);await p.screenshot({path:OUT+'/sim.png'});
ok('sin errores',errs.length===0,errs.slice(0,3).join(' | '));await c.close();
const d=await b.newContext({viewport:{width:1280,height:800}});const q=await d.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));q.setDefaultTimeout(120000);
for(const v of ['analisis','musculos','comparacion']){await q.goto('http://localhost:8793/index.html#'+v);await q.reload();await q.waitForTimeout(3500);await q.screenshot({path:`${OUT}/d-${v}.png`});}
ok('escritorio sin errores',!e2.length,e2.join());console.log(fail?fail+' fallos':'todo bien');await b.close()})();
