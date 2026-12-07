// Versión publicada: el mismo HTML con el JavaScript y el CSS minificados (el original, comentado, sigue siendo la fuente)
const fs=require('fs'), {minify}=require('terser');
(async()=>{ const [src,out]=process.argv.slice(2); let s=fs.readFileSync(src,'utf8'); const t0=s.length;
 const re=/<script>([\s\S]*?)<\/script>/g; let m, parts=[], last=0;
 while((m=re.exec(s))){ parts.push(s.slice(last,m.index)); const r=await minify(m[1],{compress:{passes:2},mangle:true,format:{comments:false}}); if(!r.code) throw new Error('terser'); parts.push('<script>'+r.code+'</script>'); last=re.lastIndex; }
 parts.push(s.slice(last)); s=parts.join('');
 s=s.replace(/<style>([\s\S]*?)<\/style>/g,(a,c)=>'<style>'+c.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').replace(/\s*([{};:,>])\s*/g,'$1').replace(/;}/g,'}').trim()+'</style>');
 s=s.replace(/<!--[\s\S]*?-->/g,'');
 fs.writeFileSync(out,s); const z=require('zlib'); console.log('fuente',(t0/1024|0),'KB → publicado',(s.length/1024|0),'KB | gz',(z.gzipSync(Buffer.from(s)).length/1024|0),'KB');
})();
