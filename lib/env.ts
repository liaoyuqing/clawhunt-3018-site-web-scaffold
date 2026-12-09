/**
 * 环境变量与站点基础配置的单一读取点。
 * 约定：前端任何接口地址都从本模块拿，不出现字面量域名。
 */

export const SITE_API_BASE_ENV = 'NEXT_PUBLIC_SITE_API_BASE';

export class EnvError extends Error {
  readonly variable: string;

  constructor(variable: string, message: string) {
    super(message);
    this.name = 'EnvError';
    this.variable = variable;
  }
}

/** 校验并归一化站点 API 基地址；缺失、空白、非法协议都抛出含变量名的错误。 */
export function resolveSiteApiBase(raw: string | undefined): string {
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new EnvError(
      SITE_API_BASE_ENV,
      '缺少必需环境变量 ' +
        SITE_API_BASE_ENV +
        '：请在 .env.local 或 CI 环境变量中设置站点 API 基地址（缺失时构建直接失败）',
    );
  }
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    throw new EnvError(
      SITE_API_BASE_ENV,
      '环境变量 ' + SITE_API_BASE_ENV + ' 不是合法 URL：' + raw,
    );
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new EnvError(
      SITE_API_BASE_ENV,
      '环境变量 ' + SITE_API_BASE_ENV + ' 只允许 http/https，实际为 ' + parsed.protocol,
    );
  }
  return raw.trim().replace(/\/+$/, '');
}

/** 拼接接口路径，始终产生单斜杠。 */
export function joinApiUrl(base: string, pathname: string): string {
  const suffix = pathname.startsWith('/') ? pathname : '/' + pathname;
  return base.replace(/\/+$/, '') + suffix;
}

export const SITE_NAME = '青屿汇 · 会员空间平台';
export const SITE_TAGLINE = '把场地，做成一张可被检索的产业网络';
export const SITE_LOCALE = 'zh-CN';

/** 骨架页占位联系信息（虚构值，仅用于占位展示）。 */
export const SITE_CONTACT = {
  phone: '0000-00000000',
  email: 'hello@example.internal',
  address: '示例市示例区示例路 1 号',
} as const;
