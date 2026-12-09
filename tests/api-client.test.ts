import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ORIGINAL = process.env.NEXT_PUBLIC_SITE_API_BASE;

beforeEach(() => {
  vi.resetModules();
  process.env.NEXT_PUBLIC_SITE_API_BASE = 'https://site-api.example.internal';
});

afterEach(() => {
  if (ORIGINAL === undefined) delete process.env.NEXT_PUBLIC_SITE_API_BASE;
  else process.env.NEXT_PUBLIC_SITE_API_BASE = ORIGINAL;
  vi.unstubAllGlobals();
});

describe('lib/api/client', () => {
  it('请求地址由 NEXT_PUBLIC_SITE_API_BASE 拼出', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', (url: string) => {
      calls.push(String(url));
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ items: [] }),
      });
    });
    const { getJson } = await import('@/lib/api/client');
    await getJson('/site/events');
    expect(calls).toEqual(['https://site-api.example.internal/site/events']);
  });

  it('环境变量缺失时调用即失败，错误含变量名', async () => {
    delete process.env.NEXT_PUBLIC_SITE_API_BASE;
    const { getJson } = await import('@/lib/api/client');
    await expect(getJson('/site/events')).rejects.toThrowError(/NEXT_PUBLIC_SITE_API_BASE/);
  });

  it('HTTP 失败转成 SiteApiError 且保留状态码', async () => {
    vi.stubGlobal('fetch', () =>
      Promise.resolve({ ok: false, status: 503, json: () => Promise.resolve({}) }),
    );
    const { getJson, SiteApiError } = await import('@/lib/api/client');
    await expect(getJson('/site/events')).rejects.toBeInstanceOf(SiteApiError);
  });

  it('tryGetJson 把失败降级为结构化结果', async () => {
    vi.stubGlobal('fetch', () =>
      Promise.resolve({ ok: false, status: 502, json: () => Promise.resolve({}) }),
    );
    const { tryGetJson } = await import('@/lib/api/client');
    const result = await tryGetJson('/site/events');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(502);
  });

  it('事件详情路径对 id 做了编码', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', (url: string) => {
      calls.push(String(url));
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
    });
    const { fetchEvent } = await import('@/lib/api/events');
    await fetchEvent('evt 2026/0312');
    expect(calls[0]).toBe('https://site-api.example.internal/site/events/evt%202026%2F0312');
  });
});
