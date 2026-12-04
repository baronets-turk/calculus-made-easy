import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, extname, normalize } from 'node:path';
import { root } from './load.mjs';

const port = Number(process.env.PORT || 8767);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.woff2': 'font/woff2' };
const clients = new Set();
const snippet = `<script>(()=>{let y=scrollY;addEventListener('scroll',()=>{y=scrollY});const k='cme.dev.scroll',s=sessionStorage.getItem(k);if(s!==null){sessionStorage.removeItem(k);addEventListener('load',()=>setTimeout(()=>scrollTo(0,+s),60))}const es=new EventSource('/__reload');es.onmessage=()=>{sessionStorage.setItem(k,y);location.reload()}})()</script>`;

let building = false, again = false;
function build() {
  if (building) { again = true; return; }
  building = true;
  const t = Date.now();
  const p = spawn(process.execPath, [join(root, 'tools', 'build.mjs')], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
  p.on('exit', code => {
    building = false;
    if (code === 0) {
      console.log(`rebuilt in ${Date.now() - t} ms, reloading ${clients.size} page(s)`);
      for (const res of clients) res.write('data: reload\n\n');
    } else console.log('build failed, page left as it was');
    if (again) { again = false; build(); }
  });
}

let timer;
for (const dir of ['src', 'lessons', 'text']) {
  watch(join(root, dir), { recursive: true }, (ev, file) => {
    if (!file || file.startsWith('.') || file.endsWith('~')) return;
    clearTimeout(timer);
    timer = setTimeout(build, 120);
  });
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/__reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.write(': ok\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  if (path.endsWith('/')) path += 'index.html';
  const file = join(root, path);
  try {
    if (!(await stat(file)).isFile()) throw 0;
    let body = await readFile(file);
    const type = types[extname(file)] || 'application/octet-stream';
    if (type.startsWith('text/html') && !url.searchParams.has('print')) body = body.toString().replace(/<\/body>(?![\s\S]*<\/body>)/, snippet + '</body>');
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Serving at http://127.0.0.1:${port}/ with auto-reload (Ctrl+C to stop)`));
