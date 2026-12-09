#!/usr/bin/env node
// 校验 HAR：断言所有请求的 host 只允许 127.0.0.1 / localhost。
// 用法: node scripts/validate-har.mjs [--dir reports/har]
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const DIR = path.resolve(ROOT, opt('--dir', 'reports/har'));
const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost']);
const ALLOWED_SCHEMES = new Set(['http:', 'https:', 'data:', 'blob:', 'about:']);

if (!fs.existsSync(DIR)) {
  process.stderr.write('[har-check] 目录不存在: ' + DIR + '\n');
  process.exit(2);
}

const files = fs
  .readdirSync(DIR)
  .filter((n) => n.endsWith('.har'))
  .sort();
if (files.length === 0) {
  process.stderr.write('[har-check] 没有找到 HAR 文件\n');
  process.exit(2);
}

let total = 0;
const offences = [];
const hostTally = new Map();

for (const name of files) {
  const file = path.join(DIR, name);
  const har = JSON.parse(fs.readFileSync(file, 'utf8'));
  const entries = har.log && Array.isArray(har.log.entries) ? har.log.entries : [];
  if (entries.length === 0) offences.push({ file: name, url: '(空 HAR)', reason: '没有请求记录' });
  for (const entry of entries) {
    total += 1;
    const url = String(entry.request && entry.request.url);
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      offences.push({ file: name, url, reason: '无法解析的 URL' });
      continue;
    }
    const host = parsed.host.split(':')[0];
    hostTally.set(host, (hostTally.get(host) || 0) + 1);
    if (!ALLOWED_SCHEMES.has(parsed.protocol)) {
      offences.push({ file: name, url, reason: '不允许的协议 ' + parsed.protocol });
      continue;
    }
    if (parsed.protocol === 'data:' || parsed.protocol === 'blob:') continue;
    if (!host || host === '') {
      offences.push({ file: name, url, reason: '缺少 host' });
      continue;
    }
    if (!ALLOWED_HOSTS.has(host)) {
      offences.push({ file: name, url, reason: '非本地 host: ' + host });
    }
  }
}

const report = {
  checkedAt: new Date().toISOString(),
  dir: path.relative(ROOT, DIR).split(path.sep).join('/'),
  harFiles: files.length,
  requests: total,
  allowedHosts: [...ALLOWED_HOSTS],
  hosts: [...hostTally.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([host, count]) => ({ host, count })),
  foreignRequests: offences.length,
  offences: offences.slice(0, 50),
  verdict: offences.length === 0 ? 'PASS' : 'FAIL',
};

fs.writeFileSync(path.join(DIR, 'har-check.json'), JSON.stringify(report, null, 2) + '\n');
process.stdout.write(
  '[har-check] 文件 ' + report.harFiles + ' 个，请求 ' + report.requests + ' 条\n',
);
process.stdout.write(
  '[har-check] host 分布: ' + report.hosts.map((h) => h.host + '×' + h.count).join(', ') + '\n',
);
process.stdout.write('[har-check] 非本地请求 ' + report.foreignRequests + ' 条\n');
if (report.foreignRequests > 0) {
  for (const item of offences.slice(0, 10)) {
    process.stderr.write('  ✗ ' + item.file + ' ' + item.url + ' → ' + item.reason + '\n');
  }
  process.stderr.write('[har-check] 结论 FAIL\n');
  process.exit(1);
}
process.stdout.write('[har-check] 结论 PASS：所有请求都只打到本地站点\n');
