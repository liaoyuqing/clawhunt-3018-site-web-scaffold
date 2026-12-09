#!/usr/bin/env node
// 复现 AC3：在缺少 NEXT_PUBLIC_SITE_API_BASE 的环境下执行 next build，断言构建失败且错误里带变量名。
// 用法: node scripts/check-build-fails-without-env.mjs [--log reports/ac3.log]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const LOG = path.resolve(ROOT, opt('--log', 'reports/ac3-build-without-env.log'));

const env = { ...process.env };
delete env.NEXT_PUBLIC_SITE_API_BASE;
const nextBin = path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');

const started = Date.now();
const run = spawnSync(process.execPath, [nextBin, 'build'], {
  cwd: ROOT,
  env,
  encoding: 'utf8',
  timeout: 600000,
});
const elapsed = ((Date.now() - started) / 1000).toFixed(1);
const output =
  '----- stdout -----\n' + (run.stdout || '') + '\n----- stderr -----\n' + (run.stderr || '');
fs.mkdirSync(path.dirname(LOG), { recursive: true });
fs.writeFileSync(
  LOG,
  '# 命令: (unset NEXT_PUBLIC_SITE_API_BASE) node node_modules/next/dist/bin/next build\n' +
    '# 退出码: ' +
    run.status +
    '\n# 耗时: ' +
    elapsed +
    's\n' +
    output,
);

const combined = (run.stdout || '') + (run.stderr || '');
const mentionsVar = combined.includes('NEXT_PUBLIC_SITE_API_BASE');
const failed = run.status !== 0;
const hasMarker = combined.includes('构建中止');

process.stdout.write('[ac3] EXIT=' + run.status + '  耗时=' + elapsed + 's\n');
process.stdout.write('[ac3] 错误包含变量名 NEXT_PUBLIC_SITE_API_BASE: ' + mentionsVar + '\n');
process.stdout.write('[ac3] 包含「构建中止」标记: ' + hasMarker + '\n');
const line =
  combined.split(/\r?\n/).find((l) => l.includes('NEXT_PUBLIC_SITE_API_BASE')) ||
  '(未找到含变量名的行)';
process.stdout.write('[ac3] 命中行: ' + line.trim().slice(0, 240) + '\n');
process.stdout.write('[ac3] 日志: ' + path.relative(ROOT, LOG) + '\n');

if (!failed) {
  process.stderr.write('[ac3] FAIL：缺少环境变量时构建竟然成功了\n');
  process.exit(1);
}
if (!mentionsVar) {
  process.stderr.write('[ac3] FAIL：构建失败但错误信息里没有变量名\n');
  process.exit(1);
}
process.stdout.write('[ac3] PASS：构建按预期失败，且错误信息包含变量名\n');
