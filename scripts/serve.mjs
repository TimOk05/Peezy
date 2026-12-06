import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.env.SERVE_DIST ? 'dist' : '.');
const port = Number(process.env.PORT || 4187);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8'};
http.createServer((request,response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
  catch { response.writeHead(400);response.end('Bad request');return; }
  if (pathname === '/') {response.writeHead(302,{Location:'/Peezy/'});response.end();return;}
  if (!pathname.startsWith('/Peezy/')) {response.writeHead(404);response.end('Use /Peezy/');return;}
  const file = path.resolve(root, pathname.slice('/Peezy/'.length) || 'index.html');
  if (!file.startsWith(`${root}${path.sep}`)) {response.writeHead(403);response.end();return;}
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {response.writeHead(404);response.end('Not found');return;}
  response.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream','Cache-Control':'no-store','X-Robots-Tag':'noindex'});
  fs.createReadStream(file).pipe(response);
}).listen(port,'127.0.0.1',() => console.log(`Peezy’s Lab preview: http://127.0.0.1:${port}/Peezy/`));
