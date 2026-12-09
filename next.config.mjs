// @ts-check
import path from 'node:path';

/**
 * 构建期环境变量校验。
 * 需求：所有接口地址只从 NEXT_PUBLIC_SITE_API_BASE 读取，缺失时构建直接失败。
 * 校验放在 next.config 加载阶段，因此 npm run build 会在最开始就中断；
 * 错误文本同时给出变量名与修复示例，便于 CI 日志与人眼定位。
 */
const REQUIRED_ENV = 'NEXT_PUBLIC_SITE_API_BASE';

function assertSiteApiBase() {
  const raw = process.env[REQUIRED_ENV];
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new Error(
      '[site-web] 构建中止：必需环境变量 ' +
        REQUIRED_ENV +
        ' 未设置或为空。请在 .env.local 或 CI secrets 中设置，例如 ' +
        REQUIRED_ENV +
        '=https://site-api.example.internal 。',
    );
  }
  let parsed;
  try {
    parsed = new URL(raw.trim());
  } catch {
    throw new Error(
      '[site-web] 构建中止：环境变量 ' + REQUIRED_ENV + ' 不是合法 URL，实际值：' + raw,
    );
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(
      '[site-web] 构建中止：环境变量 ' +
        REQUIRED_ENV +
        ' 只允许 http/https，实际协议：' +
        parsed.protocol,
    );
  }
  return raw.trim().replace(/\/+$/, '');
}

// `next lint` 也会以 PHASE_PRODUCTION_BUILD 加载本配置（见 next/dist/cli/next-lint.js），
// 但 lint 不产出任何 bundle、不会把接口地址内联进产物，因此对 lint 子命令放行一个占位值：
// 这样「无 .env.local 的干净仓库也能跑 lint」，而 build / start 仍然在加载配置时就中断。
const IS_LINT_COMMAND = process.argv.slice(2).some((arg) => arg === 'lint');
const SITE_API_BASE = IS_LINT_COMMAND
  ? (process.env[REQUIRED_ENV] || 'https://site-api.example.internal').replace(/\/+$/, '')
  : assertSiteApiBase();

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: { NEXT_PUBLIC_SITE_API_BASE: SITE_API_BASE },
  eslint: { ignoreDuringBuilds: false, dirs: ['app', 'components', 'lib', 'tests'] },
  typescript: { ignoreBuildErrors: false },
  images: { unoptimized: true },
  webpack: (config) => {
    config.resolve = config.resolve || {};
    config.resolve.alias = Object.assign({}, config.resolve.alias, {
      '@': path.resolve(process.cwd()),
    });
    return config;
  },
};

export default nextConfig;
