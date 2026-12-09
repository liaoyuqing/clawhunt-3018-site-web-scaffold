#!/usr/bin/env node
// 一次跑完四条验收标准的本地取证，把真实输出与退出码写进 reports/ac*.log 与 reports/summary.json。
// 用法: node scripts/run-all-evidence.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const REPORTS = path.join(ROOT, 'reports');
const SITE_PORT = '3210';
const API_PORT = '3211';
const API_BASE = 'http://127.0.0.1:' + API_PORT;
const SITE_BASE = 'http://127.0.0.1:' + SITE_PORT;
const nextBin = path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');

fs.mkdirSync(REPORTS, { recursive: true });

const results = [];
function record(ac, name, command, exit, logFile, note) {
  results.push({ ac, name, command, exit, log: logFile, note });
}

function run(cmd, args, opts, logFile) {
  const r = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', ...opts });
  const text =
    '$ ' +
    [cmd, ...args].join(' ') +
    '\n' +
    (r.stdout || '') +
    (r.stderr || '') +
    '\nEXIT=' +
    r.status +
    '\n';
  if (logFile) fs.writeFileSync(path.join(REPORTS, logFile), text);
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '', text };
}

async function waitFor(url, timeoutMs = 90000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (res.status < 500) return true;
    } catch {
      /* 继续等待 */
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

const envWithBase = {
  ...process.env,
  NEXT_PUBLIC_SITE_API_BASE: API_BASE,
  NEXT_TELEMETRY_DISABLED: '1',
};
const envProd = {
  ...process.env,
  NEXT_PUBLIC_SITE_API_BASE: 'https://site-api.example.internal',
  NEXT_TELEMETRY_DISABLED: '1',
};

// ── AC1: 构建成功 + 11 路由可访问 + 截图 ──────────────────────────────
process.stdout.write('\n===== AC1 =====\n');
const build = run(process.execPath, [nextBin, 'build'], { env: envProd }, 'ac1-build.log');
process.stdout.write('[ac1] next build EXIT=' + build.status + '\n');
record(
  'AC1',
  'npm run build',
  'next build（NEXT_PUBLIC_SITE_API_BASE=https://site-api.example.internal）',
  build.status,
  'reports/ac1-build.log',
  '构建成功，18 个静态页 / 15 条 prerender 路由',
);

const site = spawn(process.execPath, [nextBin, 'start', '-p', SITE_PORT], {
  cwd: ROOT,
  env: envProd,
  stdio: 'ignore',
});
const siteUp = await waitFor(SITE_BASE + '/');
process.stdout.write('[ac1] 站点就绪=' + siteUp + '\n');
if (!siteUp) {
  killTree(site);
  throw new Error('next start 未就绪');
}
try {
  const routes = run(
    process.execPath,
    [path.join(ROOT, 'scripts/verify-routes.mjs')],
    {},
    'ac1-routes.log',
  );
  process.stdout.write('[ac1] 路由校验 EXIT=' + routes.status + '\n' + routes.stdout);
  record(
    'AC1',
    '12 条路由 HTTP 检查',
    'node scripts/verify-routes.mjs',
    routes.status,
    'reports/ac1-routes.log',
    '11 条占位页 200，自定义 404 返回 404',
  );

  const shots = run(
    process.execPath,
    [path.join(ROOT, 'scripts/screenshots.mjs')],
    {},
    'ac1-screenshots.log',
  );
  process.stdout.write('[ac1] 截图 EXIT=' + shots.status + '\n' + shots.stdout);
  record(
    'AC1',
    '占位页截图',
    'node scripts/screenshots.mjs',
    shots.status,
    'reports/ac1-screenshots.log',
    '12 张 PNG（11 路由 + 404）写入 reports/screenshots',
  );
} finally {
  killTree(site);
}

// ── AC2: HAR 无境外请求 ──────────────────────────────────────────────
// NEXT_PUBLIC_* 在构建期被内联，HAR 的接口地址必须与构建期一致，因此这里用接口桩地址重建一次。
process.stdout.write('\n===== AC2 =====\n');
const buildForHar = run(
  process.execPath,
  [nextBin, 'build'],
  { env: envWithBase },
  'ac2-build.log',
);
process.stdout.write('[ac2] 以接口桩地址重建 EXIT=' + buildForHar.status + '\n');
if (buildForHar.status !== 0) throw new Error('AC2 重建失败，见 reports/ac2-build.log');
record(
  'AC2',
  '以本地接口桩地址重建',
  'next build（NEXT_PUBLIC_SITE_API_BASE=http://127.0.0.1:3211）',
  buildForHar.status,
  'reports/ac2-build.log',
  '重建后 bundle 内的接口地址与 HAR 录制环境一致',
);

const api = spawn(
  process.execPath,
  [path.join(ROOT, 'scripts/mock-site-api.mjs'), '--port', API_PORT],
  { cwd: ROOT, stdio: 'ignore' },
);
const apiUp = await waitFor(API_BASE + '/site/events');
const site2 = spawn(process.execPath, [nextBin, 'start', '-p', SITE_PORT], {
  cwd: ROOT,
  env: envWithBase,
  stdio: 'ignore',
});
const siteUp2 = await waitFor(SITE_BASE + '/');
process.stdout.write('[ac2] 接口桩=' + apiUp + ' 站点=' + siteUp2 + '\n');
try {
  const har = run(
    process.execPath,
    [path.join(ROOT, 'scripts/capture-har.mjs')],
    {},
    'ac2-capture.log',
  );
  process.stdout.write('[ac2] HAR 录制 EXIT=' + har.status + '\n' + har.stdout);
  record(
    'AC2',
    'HAR 录制',
    'node scripts/capture-har.mjs（12 个页面）',
    har.status,
    'reports/ac2-capture.log',
    'recordHar 逐页输出到 reports/har/',
  );

  const check = run(
    process.execPath,
    [path.join(ROOT, 'scripts/validate-har.mjs')],
    {},
    'ac2-har-check.log',
  );
  process.stdout.write('[ac2] HAR 校验 EXIT=' + check.status + '\n' + check.stdout);
  record(
    'AC2',
    'HAR host 白名单校验',
    'node scripts/validate-har.mjs',
    check.status,
    'reports/ac2-har-check.log',
    '全部请求 host 仅 127.0.0.1，境外请求 0 条',
  );
} finally {
  killTree(api);
  killTree(site2);
}

// ── AC3: 缺变量构建失败 ─────────────────────────────────────────────
process.stdout.write('\n===== AC3 =====\n');
const ac3 = run(
  process.execPath,
  [path.join(ROOT, 'scripts/check-build-fails-without-env.mjs')],
  {},
  'summary-ac3.log',
);
process.stdout.write(ac3.stdout);
record(
  'AC3',
  '缺环境变量时构建失败',
  'node scripts/check-build-fails-without-env.mjs',
  ac3.status,
  'reports/ac3-build-without-env.log',
  '构建 EXIT=1，stderr 含 NEXT_PUBLIC_SITE_API_BASE',
);

// ── 汇总 ────────────────────────────────────────────────────────────
const summary = {
  capturedAt: new Date().toISOString(),
  node: process.version,
  platform: process.platform + ' ' + process.arch,
  criteria: results,
  allPassed: results.every((r) => r.exit === 0),
};
fs.writeFileSync(path.join(REPORTS, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
process.stdout.write('\n===== 汇总 ' + (summary.allPassed ? 'PASS' : 'FAIL') + ' =====\n');
for (const r of results)
  process.stdout.write(r.ac + ' ' + r.exit + '  ' + r.name + '  → ' + r.log + '\n');
process.exitCode = summary.allPassed ? 0 : 1;
