import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(__dirname, '..');
const SCAN_DIRS = ['app', 'components', 'lib'];
const TEXT_EXT = new Set(['.ts', '.tsx', '.css', '.json', '.mjs']);

/** 境外域名 / 第三方字体与统计服务的黑名单（骨架期必须完全不出现）。 */
const FORBIDDEN = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'use.typekit.net',
  'cdn.jsdelivr.net',
  'unpkg.com',
  'cdnjs.cloudflare.com',
  'google-analytics.com',
  'googletagmanager.com',
  'facebook.net',
  'hotjar.com',
  'segment.com',
  'clarity.ms',
];

function walk(dir: string, out: string[]): void {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (TEXT_EXT.has(path.extname(entry.name))) out.push(full);
  }
}

describe('不引入境外资源', () => {
  const files: string[] = [];
  for (const dir of SCAN_DIRS) walk(path.join(ROOT, dir), files);

  it('扫描到的源码文件不为空', () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it('源码里没有任何境外 CDN / 字体 / 统计服务域名', () => {
    const hits: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      for (const needle of FORBIDDEN) {
        if (text.includes(needle)) hits.push(path.relative(ROOT, file) + ' → ' + needle);
      }
    }
    expect(hits).toEqual([]);
  });

  it('源码里没有 http(s):// 开头的外链资源引用（除 schema/XML 命名空间）', () => {
    const offenders: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      const matches = text.match(/https?:\/\/[A-Za-z0-9.-]+/g) ?? [];
      for (const url of matches) {
        if (url.includes('www.w3.org')) continue;
        if (url.includes('site-api.example.internal')) continue;
        offenders.push(path.relative(ROOT, file) + ' → ' + url);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('字体只用 next/font/local，且字体文件在 public/fonts 下真实存在', () => {
    const fontsSrc = fs.readFileSync(path.join(ROOT, 'app/fonts.ts'), 'utf8');
    expect(fontsSrc).toContain("from 'next/font/local'");
    expect(fontsSrc).not.toContain('next/font/google');
    const refs = fontsSrc.match(/\.\.\/public\/fonts\/[a-z0-9.-]+\.woff2/g) ?? [];
    expect(refs.length).toBeGreaterThanOrEqual(4);
    for (const ref of refs) {
      const abs = path.join(ROOT, 'app', ref);
      expect(fs.existsSync(abs), '缺少字体文件 ' + ref).toBe(true);
    }
  });

  it('package.json 里没有任何统计/字体第三方 SDK 依赖', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const names = [
      ...Object.keys(pkg.dependencies ?? {}),
      ...Object.keys(pkg.devDependencies ?? {}),
    ];
    expect(names.filter((n) => /analytics|gtag|sentry|hotjar|mixpanel|segment/i.test(n))).toEqual(
      [],
    );
  });
});
