// Local copy: serves web/ and the chat/results functions on your own computer.
//   Option A (API key):   ANTHROPIC_API_KEY=sk-ant-... node local-server.mjs
//   Option B (no key, uses your installed Claude Code login):   USE_CLAUDE_CLI=1 node local-server.mjs
// Then open http://localhost:8888 and use the access code (default LIBERTY-LOCAL).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
process.env.ACCESS_CODES = process.env.ACCESS_CODES || 'LIBERTY-LOCAL';
const chat = (await import('./netlify/functions/chat.mjs')).default;
const speak = (await import('./netlify/functions/speak.mjs')).default;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon' };
const results = [];
http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (['chat', 'results', 'speak'].some(n => url.pathname === '/.netlify/functions/' + n)) {
      const chunks = []; for await (const c of req) chunks.push(c);
      if (url.pathname.endsWith('results')) { if (req.method === 'POST') results.push(JSON.parse(Buffer.concat(chunks).toString() || '{}')); res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"ok":true}'); }
      const fn = url.pathname.endsWith('speak') ? speak : chat;
      const r = await fn(new Request('http://localhost' + url.pathname, { method: req.method, headers: req.headers, body: req.method === 'GET' ? undefined : Buffer.concat(chunks) }));
      res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'application/json' }); return res.end(Buffer.from(await r.arrayBuffer()));
    }
    let p = path.normalize(path.join(root, 'web', url.pathname === '/' ? 'index.html' : url.pathname));
    if (!p.startsWith(path.join(root, 'web'))) { res.writeHead(403); return res.end(); }
    const data = await fs.promises.readFile(p);
    res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); res.end(data);
  } catch (e) { res.writeHead(e.code === 'ENOENT' ? 404 : 500); res.end(String(e.code === 'ENOENT' ? 'Not found' : e.message)); }
}).listen(process.env.PORT || 8888, () => console.log('The Client Room: http://localhost:' + (process.env.PORT || 8888) + '  (access code: ' + process.env.ACCESS_CODES + ')'));
