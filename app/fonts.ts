import localFont from 'next/font/local';

/**
 * 全部字体都以本地文件形式随构建打包（next/font/local），
 * 不引用 Google Fonts / 任何境外 CDN；字体均为 SIL OFL 1.1，见 public/fonts/LICENSE-*。
 */
export const inter = localFont({
  src: [
    { path: '../public/fonts/inter-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../public/fonts/inter-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../public/fonts/inter-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'Segoe UI', 'sans-serif'],
});

export const notoSansSc = localFont({
  src: '../public/fonts/noto-sans-sc-chinese-simplified-400-normal.woff2',
  weight: '400',
  style: 'normal',
  variable: '--font-noto-sans-sc',
  display: 'swap',
  preload: true,
  fallback: ['Microsoft YaHei', 'PingFang SC', 'sans-serif'],
});
