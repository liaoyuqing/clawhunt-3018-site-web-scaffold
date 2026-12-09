#!/usr/bin/env node
// 11 个占位页 + 404 + 500 的可视化截图（同时作为 AC1 的截图证据）。
// 用法: node scripts/screenshots.mjs [--base http://127.0.0.1:3210] [--out reports/screenshots]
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
const OUT_DIR = path.resolve(ROOT, opt('--out', 'reports/screenshots'));
fs.mkdirSync(OUT_DIR, { recursive: true });

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/routes.json'), 'utf8'));
const pages = [
  ...manifest.routes.map((r) => ({ id: r.id, path: r.sample || r.path, label: r.label })),
  { id: 'not-found', path: manifest.errorPages[0].sample, label: '自定义 404' },
];

const browser = await chromium.launch();
const results = [];

for (const page of pages) {
  const context = await browser.newContext({ viewport: { width: 1360, height: 900 } });
  const tab = await context.newPage();
  const response = await tab.goto(BASE + page.path, { waitUntil: 'networkidle', timeout: 30000 });
  const h1 = (await tab.locator('h1').first().textContent()) || '';
  const shot = path.join(OUT_DIR, page.id + '.png');
  await tab.screenshot({ path: shot, fullPage: true });
  const size = fs.statSync(shot).size;
  results.push({
    id: page.id,
    path: page.path,
    label: page.label,
    status: response ? response.status() : 0,
    h1: h1.trim(),
    file: path.relative(ROOT, shot).split(path.sep).join('/'),
    bytes: size,
  });
  process.stdout.write(
    '[shot] ' +
      page.id.padEnd(14) +
      ' ' +
      String(response && response.status()) +
      '  ' +
      size +
      'B  ' +
      h1.trim().slice(0, 30) +
      '\n',
  );
  await context.close();
}

await browser.close();
fs.writeFileSync(
  path.join(OUT_DIR, 'index.json'),
  JSON.stringify({ capturedAt: new Date().toISOString(), base: BASE, pages: results }, null, 2) +
    '\n',
);
process.stdout.write(
  '[shot] 共 ' + results.length + ' 张，目录 ' + path.relative(ROOT, OUT_DIR) + '\n',
);
