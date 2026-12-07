// Servidor estático con gzip (como un CDN real) para medir la carga
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const root=process.argv[2], port=+process.argv[3]||8793;
const T={'.html':'text/html; charset=utf-8','.js':'application/javascript','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.bin':'application/octet-stream','.css':'text/css'};
http.createServer((q,r)=>{ let f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0])); if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,b)=>{ if(e){r.writeHead(404);return r.end();} const ty=T[path.extname(f)]||'application/octet-stream'; const h={'Content-Type':ty,'Cache-Control':'no-cache'};
  if(/text|javascript|json|octet/.test(ty)&&/gzip/.test(q.headers['accept-encoding']||'')){ b=zlib.gzipSync(b,{level:6}); h['Content-Encoding']='gzip'; }
  r.writeHead(200,h); r.end(b); }); }).listen(port);
