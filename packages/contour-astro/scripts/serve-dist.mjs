#!/usr/bin/env node
// Serves dist/ the way the Cloudflare Worker's static assets do (wrangler.jsonc), so that the
// headers of public/_headers, the CSP above all, can be tested before they ship:
//
//   contour-serve [port]     in a site's folder; default 4399; npm run preview:headers -w sites/<site>
//
// What it copies from the host: the rules of dist/_headers (every matching block applies),
// `html_handling: "auto-trailing-slash"` (/path/ serves /path/index.html, /path redirects to
// /path/, /path/index.html redirects to /path/) and `not_found_handling: "404-page"` (the nearest
// 404.html up the path, with status 404), and it compresses text (Brotli, else gzip) as the host
// does. Lighthouse CI runs against it (lighthouserc.js). No
// dependencies; not a production server.

import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';

const ROOT = 'dist';
const port = Number(process.argv[2] ?? process.env.PORT ?? 4399);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

/** dist/_headers as [{ pattern: RegExp, headers: [name, value | null][] }], in file order (null: detach). */
function readHeaderRules() {
  const file = join(ROOT, '_headers');
  if (!existsSync(file)) return [];
  const rules = [];
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      // A path; `*` matches anything (Cloudflare's splat).
      const source = line
        .trim()
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*');
      rules.push({ pattern: new RegExp(`^${source}$`), headers: [] });
    } else if (rules.length && line.trim().startsWith('!')) {
      // "! Name": detach a header an earlier rule set (Cloudflare's syntax).
      rules.at(-1).headers.push([line.trim().slice(1).trim(), null]);
    } else if (rules.length) {
      const at = line.indexOf(':');
      rules.at(-1).headers.push([line.slice(0, at).trim(), line.slice(at + 1).trim()]);
    }
  }
  return rules;
}

const isFile = (path) => existsSync(path) && statSync(path).isFile();

/** The file for a path, a redirect, or the nearest 404 page. */
function resolve(pathname) {
  const path = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  if (path.endsWith('/index.html')) return { redirect: path.slice(0, -'index.html'.length) };
  if (path.endsWith('/')) {
    const file = join(ROOT, path, 'index.html');
    if (isFile(file)) return { file, status: 200 };
  } else {
    if (isFile(join(ROOT, path))) return { file: join(ROOT, path), status: 200 };
    if (isFile(join(ROOT, path, 'index.html'))) return { redirect: `${path}/` };
    if (isFile(join(ROOT, `${path}.html`)))
      return { file: join(ROOT, `${path}.html`), status: 200 };
  }
  const parts = path.split('/').filter(Boolean);
  for (let depth = parts.length; depth >= 0; depth--) {
    const file = join(ROOT, ...parts.slice(0, depth), '404.html');
    if (isFile(file)) return { file, status: 404 };
  }
  return { file: undefined, status: 404 };
}

const rules = readHeaderRules();

createServer((request, response) => {
  const { pathname, search } = new URL(request.url ?? '/', 'http://localhost');
  try {
    decodeURIComponent(pathname);
  } catch {
    response.writeHead(400, { 'Content-Type': TYPES['.txt'] }).end('Bad request');
    return;
  }
  for (const rule of rules)
    if (rule.pattern.test(pathname))
      for (const [name, value] of rule.headers)
        if (value === null) response.removeHeader(name);
        else response.setHeader(name, value);
  const found = resolve(pathname);
  if (found.redirect) {
    response.writeHead(307, { Location: found.redirect + search }).end();
    return;
  }
  if (!found.file) {
    response.writeHead(404, { 'Content-Type': TYPES['.txt'] }).end('Not found');
    return;
  }
  const type = TYPES[extname(found.file)] ?? 'application/octet-stream';
  const headers = { 'Content-Type': type };
  let body = readFileSync(found.file);
  if (/^(text\/|application\/(json|xml)|image\/svg)/.test(type)) {
    const accepted = String(request.headers['accept-encoding'] ?? '');
    const encoding = /\bbr\b/.test(accepted) ? 'br' : /\bgzip\b/.test(accepted) ? 'gzip' : '';
    if (encoding) {
      body = encoding === 'br' ? brotliCompressSync(body) : gzipSync(body);
      Object.assign(headers, { 'Content-Encoding': encoding, Vary: 'Accept-Encoding' });
    }
  }
  response.writeHead(found.status, headers);
  response.end(request.method === 'HEAD' ? undefined : body);
}).listen(port, () => {
  console.log(`Serving ${ROOT}/ with public/_headers on http://localhost:${port}/`);
});
