import type { Metadata } from 'next';
import { ErrorState } from '@/components/ErrorState';

export const metadata: Metadata = {
  title: '页面不存在',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <ErrorState
      code="404"
      title="没有找到这个页面"
      detail="链接可能已失效，或地址输入有误。可以返回首页，或直接预约一次到访。"
    />
  );
}
