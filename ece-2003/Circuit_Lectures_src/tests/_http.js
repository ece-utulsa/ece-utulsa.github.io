/* Page-test helper: serve the built lectures over http instead of file:// (SH round-2 harness race).
   Headless Chromium does not reliably keep one file:// origin's localStorage across renderer processes, so a test that
   stores the theme or the worksheet in one page and reads it in the next could pass or fail by timing. Over http every
   page of a run has the same origin (http://127.0.0.1:<port>), as the site does on GitHub Pages.
   pageUrl(file) starts, once per test process, a static server on 127.0.0.1 (a free port) whose root is the parent of the
   page's Week folder, and returns the page's URL. The server is unref'd, so it never keeps a finished test alive. */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
let started = null;                       /* Promise of { root, port } once the server is listening */
const pages = new Set();                  /* the page URLs handed out: loading one of them is not a network request of the page */

/** Start the server with root folder root (once); resolves to { root, port }. */
function serve(root) {
  if (started) return started;
  started = new Promise(function (resolve, reject) {
    const server = http.createServer(function (req, res) {
      const rel = decodeURIComponent(req.url.split('?')[0]);
      const file = path.normalize(path.join(root, rel));
      const base = root.endsWith(path.sep) ? root : root + path.sep;
      if (file !== root && !file.startsWith(base)) { res.writeHead(403); res.end(); return; }
      fs.readFile(file, function (err, data) {
        if (err) { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', function () { server.unref(); resolve({ root: root, port: server.address().port }); });
  });
  return started;
}

/** The http URL of built page file (an absolute or relative path), served from the parent of its Week folder. */
async function pageUrl(file) {
  const abs = path.resolve(file), root = path.dirname(path.dirname(abs));
  const s = await serve(root);
  const rel = path.relative(s.root, abs);
  if (rel.startsWith('..')) throw new Error('page ' + abs + ' is outside the served folder ' + s.root);
  const url = 'http://127.0.0.1:' + s.port + '/' + rel.split(path.sep).map(encodeURIComponent).join('/');
  pages.add(url);
  return url;
}

/** Whether url is the address of a page this helper served (the page's own load, not a request the page made). */
function isPageUrl(url) { return pages.has(url); }

module.exports = { pageUrl: pageUrl, isPageUrl: isPageUrl };
