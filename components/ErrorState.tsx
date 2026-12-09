import Link from 'next/link';

/**
 * 404 / 500 共用的错误版式。
 * 500 页在 App Router 里由 app/error.tsx 承担；/error-preview 用同一组件做可视化验收，
 * 这样截图与 CI 不需要真的制造一次运行时异常（真实 500 由 error.tsx 兜底）。
 */
export function ErrorState({
  code,
  title,
  detail,
  digest,
}: {
  code: string;
  title: string;
  detail: string;
  digest?: string;
}) {
  return (
    <div className="wrap">
      <div className="error-box">
        <div className="error-code" data-testid="error-code">
          {code}
        </div>
        <h1>{title}</h1>
        <p className="lede" style={{ margin: '0 auto 24px' }}>
          {detail}
        </p>
        {digest ? (
          <p style={{ fontSize: '0.82rem' }}>
            <code>digest: {digest}</code>
          </p>
        ) : null}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link className="btn btn-primary" href="/">
            返回首页
          </Link>
          <Link className="btn" href="/visit">
            预约到访
          </Link>
        </div>
      </div>
    </div>
  );
}
