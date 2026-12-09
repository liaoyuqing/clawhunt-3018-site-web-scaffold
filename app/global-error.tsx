'use client';

import { ErrorState } from '@/components/ErrorState';

/** 根布局级兜底：layout 自身抛错时使用，因此需要自带 html/body。 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <ErrorState
          code="500"
          title="站点暂时不可用"
          detail="应用根布局加载失败。请稍后重试；问题持续存在时请联系站点管理员。"
          {...(error.digest ? { digest: error.digest } : {})}
        />
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button className="btn" type="button" onClick={() => reset()}>
            重试
          </button>
        </div>
      </body>
    </html>
  );
}
