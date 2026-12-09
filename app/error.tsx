'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/components/ErrorState';

/** 路由级错误边界：App Router 中对应自定义 500 行为。 */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // 骨架期只在控制台记录，不接入任何境外监控 SDK。
    console.warn('[site-web] route error:', error.message);
  }, [error]);

  return (
    <div>
      <ErrorState
        code="500"
        title="这个页面暂时没能加载"
        detail="服务端处理请求时出错了。可以点下方按钮重试，或返回首页继续浏览。"
        {...(error.digest ? { digest: error.digest } : {})}
      />
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <button className="btn" type="button" onClick={() => reset()}>
          重试
        </button>
      </div>
    </div>
  );
}
