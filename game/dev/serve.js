const http=require('http'),fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../..');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.glb':'model/gltf-binary'};
http.createServer((q,r)=>{let f=root+decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});r.end(d)})}).listen(8098);
