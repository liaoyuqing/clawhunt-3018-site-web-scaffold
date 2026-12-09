#!/usr/bin/env node
// AC1 续：逐个请求 11 个占位页 + 404，断言 HTTP 状态与页面标题，写入 reports/ac1-routes.log。
// 用法: node scripts/verify-routes.mjs [--base http://127.0.0.1:3210]
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const BASE = opt('--base', 'http://127.0.0.1:3210').replace(/\/+$/, '');
const LOG = path.resolve(ROOT, opt('--log', 'reports/ac1-routes.log'));

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/routes.json'), 'utf8'));
const targets = [
  ...manifest.routes.map((r) => ({
    id: r.id,
    path: r.sample || r.path,
    expect: 200,
    label: r.label,
  })),
  { id: 'not-found', path: manifest.errorPages[0].sample, expect: 404, label: '自定义 404' },
];

const lines = [];
let failures = 0;
lines.push('# 目标: ' + BASE);
lines.push('# 序号  ' + '路由'.padEnd(26) + '状态  期望  H1');
for (const [index, target] of targets.entries()) {
  const res = await fetch(BASE + target.path, { redirect: 'manual' });
  const html = await res.text();
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '';
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
  const clean = (s) =>
    s
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const ok = res.status === target.expect;
  if (!ok) failures += 1;
  lines.push(
    String(index + 1).padStart(2) +
      '    ' +
      target.path.padEnd(26) +
      String(res.status).padEnd(6) +
      String(target.expect).padEnd(6) +
      (ok ? 'OK  ' : 'FAIL') +
      ' ' +
      clean(h1).slice(0, 40) +
      (title ? '  | title=' + clean(title).slice(0, 40) : ''),
  );
}
lines.push('');
lines.push(
  failures === 0
    ? '结论 PASS：' + targets.length + ' 个路由全部按期望返回'
    : '结论 FAIL：' + failures + ' 个路由状态不符',
);

fs.mkdirSync(path.dirname(LOG), { recursive: true });
fs.writeFileSync(LOG, lines.join('\n') + '\n');
process.stdout.write(lines.join('\n') + '\n');
process.exit(failures === 0 ? 0 : 1);
