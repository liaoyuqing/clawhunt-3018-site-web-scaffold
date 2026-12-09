#!/usr/bin/env node
// 打开每个占位页并录制标准 HAR（Playwright recordHar），用于验收 AC2「无境外域名请求」。
// 用法: node scripts/capture-har.mjs [--base http://127.0.0.1:3210] [--out reports/har]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const BASE = opt('--base', 'http://127.0.0.1:3210').replace(/\/+$/, '');
const OUT_DIR = path.resolve(ROOT, opt('--out', 'reports/har'));
fs.mkdirSync(OUT_DIR, { recursive: true });

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/routes.json'), 'utf8'));
const pages = [
  ...manifest.routes.map((r) => ({ id: r.id, path: r.sample || r.path })),
  { id: 'not-found', path: manifest.errorPages[0].sample },
];

const browser = await chromium.launch();
const captured = [];

for (const page of pages) {
  const harFile = path.join(OUT_DIR, 'har-' + page.id + '.har');
  const context = await browser.newContext({
    viewport: { width: 1360, height: 900 },
    // content: 'omit' —— 只记录请求/响应头与 URL，不内嵌响应体（12 页合计仍 < 1MB，便于入库审阅）
    recordHar: { path: harFile, content: 'omit', mode: 'full' },
  });
  const tab = await context.newPage();
  const response = await tab.goto(BASE + page.path, {
    waitUntil: 'networkidle',
    timeout: 30000,
  });
  await tab.waitForTimeout(200);
  await context.close();

  const har = JSON.parse(fs.readFileSync(harFile, 'utf8'));
  const urls = (har.log.entries || []).map((e) => e.request.url);
  const hosts = [...new Set(urls.map((u) => new URL(u).host.split(':')[0]))].sort();
  captured.push({
    id: page.id,
    path: page.path,
    status: response ? response.status() : 0,
    har: path.relative(ROOT, harFile).split(path.sep).join('/'),
    entries: urls.length,
    hosts,
  });
  process.stdout.write(
    '[har] ' +
      page.id.padEnd(14) +
      ' ' +
      String(response && response.status()) +
      '  entries=' +
      String(urls.length).padStart(3) +
      '  hosts=' +
      hosts.join(',') +
      '\n',
  );
}

await browser.close();

const summary = {
  base: BASE,
  capturedAt: new Date().toISOString(),
  pages: captured,
  hosts: [...new Set(captured.flatMap((p) => p.hosts))].sort(),
};
fs.writeFileSync(path.join(OUT_DIR, 'hosts-summary.json'), JSON.stringify(summary, null, 2) + '\n');
process.stdout.write(
  '[har] ' + captured.length + ' 个页面，汇总 host: ' + summary.hosts.join(',') + '\n',
);
