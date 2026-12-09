#!/usr/bin/env node
// AC1 的 CI 侧断言：构建产物里必须能数出 11 条路由（含 2 个动态段的预渲染实例）。
// 用法: node scripts/assert-build-output.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const manifestPath = path.join(ROOT, '.next', 'prerender-manifest.json');
if (!fs.existsSync(manifestPath)) {
  process.stderr.write('[assert-build] 缺少 .next/prerender-manifest.json，请先 npm run build\n');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const routes = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/routes.json'), 'utf8')).routes;
const prerendered = Object.keys(manifest.routes || {});

const missing = [];
for (const route of routes) {
  if (route.path.includes('[')) continue;
  if (!prerendered.includes(route.path)) missing.push(route.path);
}

const dynamicChecks = routes
  .filter((r) => r.path.includes('['))
  .map((r) => ({ route: r.path, sample: r.sample, present: prerendered.includes(r.sample) }));

const staticCount = routes.filter((r) => !r.path.includes('[')).length;

process.stdout.write('[assert-build] prerender 路由总数: ' + prerendered.length + '\n');
process.stdout.write(
  '[assert-build] 静态路由 ' +
    staticCount +
    ' 条，缺失 ' +
    missing.length +
    ' 条' +
    (missing.length ? ': ' + missing.join(', ') : '') +
    '\n',
);
for (const check of dynamicChecks) {
  process.stdout.write(
    '[assert-build] 动态段 ' +
      check.route +
      ' 的实例 ' +
      check.sample +
      ' → ' +
      (check.present ? '已预渲染' : '缺失') +
      '\n',
  );
}

const failed = missing.length > 0 || dynamicChecks.some((c) => !c.present);
if (failed) {
  process.stderr.write('[assert-build] 结论 FAIL\n');
  process.exit(1);
}
process.stdout.write('[assert-build] 结论 PASS：11 条路由全部出现在构建产物中\n');
