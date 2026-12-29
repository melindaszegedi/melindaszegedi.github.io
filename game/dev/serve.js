const http=require('http'),fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../..');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.glb':'model/gltf-binary','.mp4':'video/mp4'};
http.createServer((q,r)=>{let f=root+decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}const h={'content-type':T[path.extname(f)]||'application/octet-stream','cache-control':'no-store','accept-ranges':'bytes'},m=/bytes=(\d*)-(\d*)/.exec(q.headers.range||'');
if(m){const a=m[1]?+m[1]:Math.max(0,d.length-m[2]),b=m[1]&&m[2]?Math.min(+m[2],d.length-1):d.length-1;if(a>=d.length){r.writeHead(416,{'content-range':'bytes */'+d.length});return r.end()}r.writeHead(206,{...h,'content-range':`bytes ${a}-${b}/${d.length}`});return r.end(d.subarray(a,b+1))} // Safari asks for videos piece by piece
r.writeHead(200,h);r.end(d)})}).listen(8098);
