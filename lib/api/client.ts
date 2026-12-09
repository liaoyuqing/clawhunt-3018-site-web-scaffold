import { joinApiUrl, resolveSiteApiBase } from '@/lib/env';

/** 骨架期站点接口客户端：所有地址都经由 NEXT_PUBLIC_SITE_API_BASE 拼接。 */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; message: string };

export class SiteApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'SiteApiError';
    this.status = status;
  }
}

function baseUrl(): string {
  return resolveSiteApiBase(process.env.NEXT_PUBLIC_SITE_API_BASE);
}

export async function getJson<T>(pathname: string, init?: RequestInit): Promise<T> {
  const url = joinApiUrl(baseUrl(), pathname);
  const res = await fetch(url, {
    ...init,
    headers: { accept: 'application/json', ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    throw new SiteApiError(res.status, 'GET ' + pathname + ' 失败，HTTP ' + res.status);
  }
  return (await res.json()) as T;
}

/** 客户端安全调用：失败时返回结构化错误，页面渲染降级文案而不是抛白屏。 */
export async function tryGetJson<T>(pathname: string): Promise<ApiResult<T>> {
  try {
    return { ok: true, data: await getJson<T>(pathname) };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const status = error instanceof SiteApiError ? error.status : 0;
    return { ok: false, status, message };
  }
}
