import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from '@/lib/routes.json';

const ROOT = path.resolve(__dirname, '..');

/** 11 个占位路由（含 /spaces/[slug]、/events/[id] 两个动态段）。 */
const EXPECTED_PATHS = [
  '/',
  '/about',
  '/spaces',
  '/spaces/[slug]',
  '/events',
  '/events/[id]',
  '/industries',
  '/visit',
  '/join',
  '/privacy',
  '/error-preview',
];

describe('路由清单', () => {
  it('清单里正好有 11 条页面路由', () => {
    expect(manifest.routes).toHaveLength(11);
  });

  it('路径与需求逐条一致', () => {
    expect(manifest.routes.map((r) => r.path)).toEqual(EXPECTED_PATHS);
  });

  it('每条路由都能在 app/ 下找到 page.tsx', () => {
    for (const route of manifest.routes) {
      const rel = route.path === '/' ? 'app/page.tsx' : 'app' + route.path + '/page.tsx';
      const file = path.join(ROOT, rel);
      expect(fs.existsSync(file), '缺少 ' + rel).toBe(true);
    }
  });

  it('动态路由都提供 generateStaticParams（SSG）', () => {
    for (const route of manifest.routes.filter((r) => r.path.includes('['))) {
      const rel = 'app' + route.path + '/page.tsx';
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(src, rel).toContain('generateStaticParams');
      expect(src, rel).toContain('dynamicParams = false');
    }
  });

  it('自定义 404 与 500 文件存在', () => {
    expect(fs.existsSync(path.join(ROOT, 'app/not-found.tsx'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'app/error.tsx'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'app/global-error.tsx'))).toBe(true);
  });

  it('app/ 下没有遗漏的路由（页面数 = 清单长度）', () => {
    const pages: string[] = [];
    const walk = (dir: string, prefix: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full, prefix + '/' + entry.name);
        } else if (entry.name === 'page.tsx') {
          pages.push(prefix === '' ? '/' : prefix);
        }
      }
    };
    walk(path.join(ROOT, 'app'), '');
    expect(pages.sort()).toEqual([...EXPECTED_PATHS].sort());
  });
});
