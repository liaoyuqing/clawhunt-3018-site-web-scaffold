#!/usr/bin/env node
// 本地站点接口桩：把 content/mock/*.json 暴露成 /site/* 接口，
// 供 HAR 取证时让「客户端请求」真实发生（而不是打到一个不存在的域名）。
// 用法: node scripts/mock-site-api.mjs [--port 3211]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const PORT = Number(opt('--port', '3211'));

const read = (name) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content/mock', name), 'utf8'));

const ROUTES = {
  '/site/events': () => read('events.json'),
  '/site/spaces': () => read('spaces.json'),
  '/site/visit-slots': () => read('visit-slots.json'),
  '/site/industries': () => read('industries.json'),
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1:' + PORT);
  const handler = ROUTES[url.pathname];
  if (!handler) {
    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'not_found', path: url.pathname }));
    return;
  }
  const body = JSON.stringify(handler());
  res.writeHead(200, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'access-control-allow-origin': '*',
    'cache-control': 'no-store',
  });
  res.end(body);
});

server.listen(PORT, '127.0.0.1', () => {
  process.stdout.write(
    '[mock-api] 监听 http://127.0.0.1:' + PORT + ' 路由 ' + Object.keys(ROUTES).join(', ') + '\n',
  );
});
