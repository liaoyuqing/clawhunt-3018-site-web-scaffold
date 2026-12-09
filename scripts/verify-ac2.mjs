#!/usr/bin/env node
// AC2 一条命令取证：用本地接口桩重建产物 → 起站点与接口桩 → 录 HAR → 校验 host 白名单。
// 之所以重建：NEXT_PUBLIC_* 在构建期被内联，HAR 里的接口地址必须与构建时一致。
// 用法: node scripts/verify-ac2.mjs [--site-port 3210] [--api-port 3211]
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const SITE_PORT = opt('--site-port', '3210');
const API_PORT = opt('--api-port', '3211');
const API_BASE = 'http://127.0.0.1:' + API_PORT;

const nextBin = path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');
const log = [];
const say = (s) => {
  log.push(s);
  process.stdout.write(s + '\n');
};

async function waitFor(url, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (res.status < 500) return true;
    } catch {
      /* 继续等 */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

function killTree(child) {
  if (!child || child.killed) return;
  try {
    if (process.platform === 'win32')
      spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F']);
    else child.kill('SIGTERM');
  } catch {
    /* 忽略 */
  }
}

say('## 1/4 以本地接口桩地址重建产物 (NEXT_PUBLIC_SITE_API_BASE=' + API_BASE + ')');
const buildEnv = {
  ...process.env,
  NEXT_PUBLIC_SITE_API_BASE: API_BASE,
  NEXT_TELEMETRY_DISABLED: '1',
};
const build = spawnSync(process.execPath, [nextBin, 'build'], {
  cwd: ROOT,
  env: buildEnv,
  encoding: 'utf8',
});
say('   next build EXIT=' + build.status);
if (build.status !== 0) {
  say('   构建失败，中止：\n' + (build.stdout || '') + (build.stderr || ''));
  process.exit(1);
}

say('## 2/4 启动本地接口桩与站点（127.0.0.1:' + API_PORT + ' / :' + SITE_PORT + '）');
const api = spawn(
  process.execPath,
  [path.join(ROOT, 'scripts/mock-site-api.mjs'), '--port', API_PORT],
  {
    cwd: ROOT,
    stdio: 'ignore',
  },
);
const site = spawn(process.execPath, [nextBin, 'start', '-p', SITE_PORT], {
  cwd: ROOT,
  env: buildEnv,
  stdio: 'ignore',
});

const apiUp = await waitFor(API_BASE + '/site/events');
const siteUp = await waitFor('http://127.0.0.1:' + SITE_PORT + '/');
say('   接口桩就绪=' + apiUp + '  站点就绪=' + siteUp);
if (!apiUp || !siteUp) {
  killTree(api);
  killTree(site);
  say('服务未就绪，中止');
  process.exit(1);
}

try {
  say('## 3/4 录制 HAR（Playwright recordHar，逐页一个文件）');
  const cap = spawnSync(
    process.execPath,
    [
      path.join(ROOT, 'scripts/capture-har.mjs'),
      '--base',
      'http://127.0.0.1:' + SITE_PORT,
      '--out',
      'reports/har',
    ],
    { cwd: ROOT, encoding: 'utf8' },
  );
  for (const line of (cap.stdout || '').trim().split(/\r?\n/)) say('   ' + line);
  if (cap.status !== 0) say('   capture EXIT=' + cap.status + '\n' + (cap.stderr || ''));

  say('## 4/4 校验 HAR 的 host 白名单');
  const check = spawnSync(
    process.execPath,
    [path.join(ROOT, 'scripts/validate-har.mjs'), '--dir', 'reports/har'],
    {
      cwd: ROOT,
      encoding: 'utf8',
    },
  );
  for (const line of ((check.stdout || '') + (check.stderr || '')).trim().split(/\r?\n/))
    say('   ' + line);
  say('   校验 EXIT=' + check.status);
  fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
  fs.writeFileSync(
    path.join(ROOT, 'reports/ac2-har.log'),
    '# 命令: node scripts/verify-ac2.mjs\n' + log.join('\n') + '\n',
  );
  process.exitCode = check.status === 0 ? 0 : 1;
} finally {
  killTree(api);
  killTree(site);
}
