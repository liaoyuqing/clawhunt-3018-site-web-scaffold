import type { Metadata } from 'next';
import { ErrorState } from '@/components/ErrorState';

export const metadata: Metadata = {
  title: '服务异常页',
  description: '自定义 500 错误页的可视化验收入口。',
  robots: { index: false, follow: false },
};

/**
 * 自定义 500 页的验收入口：复用 app/error.tsx 的同一个 ErrorState 版式。
 * 之所以不在这里抛异常，是因为该页参与 SSG 构建，抛错会让 npm run build 失败；
 * 真实运行时异常仍由 app/error.tsx 的 error boundary 承接。
 */
export default function ErrorPreviewPage() {
  return (
    <ErrorState
      code="500"
      title="这个页面暂时没能加载"
      detail="服务端处理请求时出错了。可以稍后重试，或返回首页继续浏览；如果反复出现，请联系站点管理员并提供下方编号。"
      digest="preview-0000"
    />
  );
}
