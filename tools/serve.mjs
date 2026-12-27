// A tiny local server for the docs folder: `npm run serve`, then open http://localhost:8080/philosophy/
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../docs/', import.meta.url));
const base = '/philosophy/'; // same subfolder as on GitHub Pages
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
};

export const serve = port => new Promise(resolve => {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!path.startsWith(base)) return res.writeHead(302, { location: base }).end();
    const file = normalize(join(root, path.slice(base.length) || 'index.html'));
    try {
      if (!file.startsWith(root)) throw new Error('outside');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }).end(body);
    } catch {
      const lost = await readFile(join(root, '404.html')); // as GitHub Pages does
      res.writeHead(404, { 'content-type': types['.html'] }).end(lost);
    }
  }).listen(port, '127.0.0.1', () => resolve(server));
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await serve(8080);
  console.log('Open http://localhost:8080/philosophy/');
}
