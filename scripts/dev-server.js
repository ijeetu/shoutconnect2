// Lightweight local preview server with no npm dependencies.
// Serves app/ with the same clean URLs as production (.htaccess) and BrowserSync.
// Usage: node scripts/dev-server.js [port]
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { cleanUrls } = require('./clean-urls');

const root = path.resolve(__dirname, '..', 'app');
const port = Number(process.argv[2] || process.env.PORT || 3000);
const rewrite = cleanUrls('app');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml'
};

function send(response, status, file) {
  const type = types[path.extname(file).toLowerCase()] || 'application/octet-stream';
  response.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(response);
}

http.createServer((request, response) => {
  rewrite(request, response, () => {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let file = path.join(root, pathname);
    if (!file.startsWith(root)) {
      response.writeHead(403);
      response.end();
      return;
    }
    fs.stat(file, (error, stats) => {
      if (!error && stats.isDirectory()) file = path.join(file, 'index.html');
      fs.access(file, fs.constants.R_OK, (missing) => {
        if (missing) {
          send(response, 404, path.join(root, '404.html'));
          return;
        }
        send(response, 200, file);
      });
    });
  });
}).listen(port, () => {
  console.log(`Connect site preview: http://localhost:${port}`);
});
