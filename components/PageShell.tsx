import type { ReactNode } from 'react';

/** 统一页面外壳：眉题 + 标题 + 摘要 + 内容区。 */
export function PageShell({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  children?: ReactNode;
}) {
  return (
    <div className="wrap">
      <div className="page-head">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p className="lede">{lede}</p>
      </div>
      {children}
    </div>
  );
}
