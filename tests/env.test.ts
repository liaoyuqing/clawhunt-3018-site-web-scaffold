import { describe, expect, it } from 'vitest';
import { EnvError, joinApiUrl, resolveSiteApiBase, SITE_API_BASE_ENV } from '@/lib/env';

describe('resolveSiteApiBase', () => {
  it('接受合法 https 地址并去掉结尾斜杠', () => {
    expect(resolveSiteApiBase('https://site-api.example.internal/')).toBe(
      'https://site-api.example.internal',
    );
  });

  it('接受 http（内网自建）地址', () => {
    expect(resolveSiteApiBase('http://site-api.internal:8080')).toBe(
      'http://site-api.internal:8080',
    );
  });

  it('缺失时抛出含变量名的 EnvError', () => {
    let error: unknown;
    try {
      resolveSiteApiBase(undefined);
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(EnvError);
    expect((error as EnvError).variable).toBe('NEXT_PUBLIC_SITE_API_BASE');
    expect((error as Error).message).toContain(SITE_API_BASE_ENV);
  });

  it('空白字符串按缺失处理', () => {
    expect(() => resolveSiteApiBase('   ')).toThrowError(/NEXT_PUBLIC_SITE_API_BASE/);
  });

  it('非法 URL 报错且信息里带变量名', () => {
    expect(() => resolveSiteApiBase('not-a-url')).toThrowError(/NEXT_PUBLIC_SITE_API_BASE/);
  });

  it('拒绝非 http(s) 协议', () => {
    expect(() => resolveSiteApiBase('ftp://site-api.internal')).toThrowError(/只允许 http\/https/);
  });
});

describe('joinApiUrl', () => {
  it('拼接时不会出现双斜杠', () => {
    expect(joinApiUrl('https://site-api.example.internal/', '/site/events')).toBe(
      'https://site-api.example.internal/site/events',
    );
    expect(joinApiUrl('https://site-api.example.internal', 'site/events')).toBe(
      'https://site-api.example.internal/site/events',
    );
  });
});
